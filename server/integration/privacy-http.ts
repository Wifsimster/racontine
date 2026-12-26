import assert from "node:assert/strict";
import { buildApp } from "../src/app.js";
import { db } from "../src/db/index.js";
import { children, mcpTokens, memberships, user } from "../src/db/schema.js";
import { eq } from "drizzle-orm";
import yauzl from "yauzl";

const app = await buildApp();
const ok = (l: string) => console.log("  ok —", l);

const email = `parent-${Date.now()}@example.test`;
const password = "un-mot-de-passe-assez-long";

const signup = await app.inject({
  method: "POST",
  url: "/api/auth/sign-up/email",
  headers: { "content-type": "application/json" },
  payload: JSON.stringify({ email, password, name: "Parent" }),
});
assert.equal(signup.statusCode, 200, signup.body);
const cookie = (signup.headers["set-cookie"] as string[] | string) ?? "";
const jar = (Array.isArray(cookie) ? cookie : [cookie])
  .map((c) => c.split(";")[0])
  .join("; ");
assert.ok(jar.length, "pas de cookie de session");
ok("compte créé, session ouverte");

const me = await app.inject({ method: "GET", url: "/api/me", headers: { cookie: jar } });
const userId = JSON.parse(me.body).id as string;

for (const [method, url] of [
  ["GET", "/api/me/export"],
  ["GET", "/api/me/erasure"],
  ["DELETE", "/api/me"],
] as const) {
  const res = await app.inject({ method, url });
  assert.equal(res.statusCode, 401, `${method} ${url} → ${res.statusCode}`);
}
ok("sans session, les quatre routes répondent 401");

const created = await app.inject({
  method: "POST",
  url: "/api/children",
  headers: { cookie: jar, "content-type": "application/json" },
  payload: JSON.stringify({ name: "Léa", birthdate: "2024-03-11" }),
});
assert.equal(created.statusCode, 201, created.body);
const childId = JSON.parse(created.body).id as string;

const exported = await app.inject({
  method: "GET",
  url: "/api/me/export",
  headers: { cookie: jar },
});
assert.equal(exported.statusCode, 200);
assert.match(exported.headers["content-disposition"] as string, /attachment; filename="racontine-export-\d{4}-\d{2}-\d{2}\.zip"/);
assert.equal(exported.headers["content-type"], "application/zip");
assert.equal(exported.headers["cache-control"], "no-store");
const zip = await yauzl.fromBufferPromise(exported.rawPayload, { lazyEntries: true });
const names: string[] = [];
let json = "";
await new Promise<void>((resolve, reject) => {
  zip.on("entry", async (entry: yauzl.Entry) => {
    names.push(entry.fileName);
    if (entry.fileName === "racontine-export.json") {
      const chunks: Buffer[] = [];
      for await (const c of await zip.openReadStreamPromise(entry)) chunks.push(c);
      json = Buffer.concat(chunks).toString();
    }
    zip.readEntry();
  });
  zip.on("end", resolve);
  zip.on("error", reject);
  zip.readEntry();
});
assert.deepEqual(names, ["racontine-export.json", "LISEZ-MOI.txt"]);
const archive = JSON.parse(json);
assert.equal(archive.format, "racontine.export.v1");
assert.equal(archive.account.email, email);
assert.equal(archive.carnets[0].name, "Léa");
ok("l'export descend en zip, nommé et hors cache, et se rouvre");

const preview = await app.inject({
  method: "GET",
  url: "/api/me/erasure",
  headers: { cookie: jar },
});
assert.equal(preview.statusCode, 200, preview.body);
assert.deepEqual(JSON.parse(preview.body).deletes, [{ id: childId, name: "Léa" }]);
ok("l'aperçu annonce le carnet qui partirait");

const refused = await app.inject({
  method: "DELETE",
  url: `/api/children/${childId}`,
  headers: { cookie: jar, "content-type": "application/json" },
  payload: JSON.stringify({ confirmation: "Lou" }),
});
assert.equal(refused.statusCode, 400, refused.body);
assert.equal(JSON.parse(refused.body).code, "confirmation");
assert.equal((await db.select().from(children).where(eq(children.id, childId))).length, 1);
ok("un prénom recopié de travers ne supprime rien (400)");

const erased = await app.inject({
  method: "DELETE",
  url: `/api/children/${childId}`,
  headers: { cookie: jar, "content-type": "application/json" },
  payload: JSON.stringify({ confirmation: "  lea " }),
});
assert.equal(erased.statusCode, 200, erased.body);
assert.equal((await db.select().from(children).where(eq(children.id, childId))).length, 0);
ok("le prénom recopié efface le carnet (accents et espaces tolérés)");

const badEmail = await app.inject({
  method: "DELETE",
  url: "/api/me",
  headers: { cookie: jar, "content-type": "application/json" },
  payload: JSON.stringify({ confirmation: "SUPPRIMER" }),
});
assert.equal(badEmail.statusCode, 400, badEmail.body);
assert.equal((await db.select().from(user).where(eq(user.id, userId))).length, 1);
ok("« SUPPRIMER » n'efface pas un compte : il faut son adresse");

const gone = await app.inject({
  method: "DELETE",
  url: "/api/me",
  headers: { cookie: jar, "content-type": "application/json" },
  payload: JSON.stringify({ confirmation: email.toUpperCase() }),
});
assert.equal(gone.statusCode, 200, gone.body);
assert.equal((await db.select().from(user).where(eq(user.id, userId))).length, 0);
assert.equal((await db.select().from(memberships).where(eq(memberships.userId, userId))).length, 0);
ok("le compte part, et ses adhésions avec lui");

const after = await app.inject({ method: "GET", url: "/api/me", headers: { cookie: jar } });
assert.equal(after.statusCode, 401);
ok("le cookie survivant ne rouvre rien (401)");

const linksSent: string[] = [];
const print = console.log;
console.log = (...args: unknown[]) => {
  const link = String(args[0]).match(/https?:\/\/\S+/)?.[0];
  if (link) linksSent.push(link);
  else print(...args);
};
async function nextLink(): Promise<URL> {
  for (let i = 0; i < 100 && !linksSent.length; i++)
    await new Promise((resolve) => setTimeout(resolve, 50));
  assert.ok(linksSent.length, "aucun lien envoyé");
  return new URL(linksSent.shift()!);
}
const post = (url: string, payload: object) =>
  app.inject({
    method: "POST",
    url,
    headers: { "content-type": "application/json" },
    payload: JSON.stringify(payload),
  });
const tokensOf = async (id: string) =>
  (await db.select().from(mcpTokens).where(eq(mcpTokens.userId, id))).length;
const plantToken = (id: string) =>
  db.insert(mcpTokens).values({
    userId: id,
    name: "agent",
    tokenHash: `hash-${id}-${Date.now()}`,
    tokenPrefix: "rct_",
  });

const claimed = `mamie-${Date.now()}@example.test`;
const squat = await post("/api/auth/sign-up/email", {
  email: claimed,
  password,
  name: "Inconnu",
});
assert.equal(squat.statusCode, 200, squat.body);
const claimedId = JSON.parse(squat.body).user.id as string;
await plantToken(claimedId);

assert.equal((await post("/api/auth/sign-in/magic-link", { email: claimed })).statusCode, 200);
const magic = await nextLink();
await app.inject({ method: "GET", url: magic.pathname + magic.search });
assert.equal(await tokensOf(claimedId), 0);
ok("prouver son adresse évince les accès posés avant par quelqu'un d'autre");

await plantToken(claimedId);
assert.equal((await post("/api/auth/sign-in/magic-link", { email: claimed })).statusCode, 200);
const again = await nextLink();
await app.inject({ method: "GET", url: again.pathname + again.search });
assert.equal(await tokensOf(claimedId), 1);
ok("se reconnecter par lien ne débranche pas ses propres agents");

const asked = await post("/api/auth/request-password-reset", {
  email: claimed,
  redirectTo: "/reset-password",
});
assert.equal(asked.statusCode, 200, asked.body);
const resetLink = await nextLink();
const token =
  resetLink.searchParams.get("token") ?? resetLink.pathname.split("/").pop()!;
const reset = await post("/api/auth/reset-password", {
  token,
  newPassword: "un-tout-autre-mot-de-passe",
});
assert.equal(reset.statusCode, 200, reset.body);
assert.equal(await tokensOf(claimedId), 0);
ok("réinitialiser son mot de passe révoque aussi les agents");

await db.delete(user).where(eq(user.id, claimedId));
console.log = print;

await app.close();
console.log("\nLes routes tiennent, de la session au 401 final.");
process.exit(0);
