import { buildApp } from "./app.js";
import { config } from "./config.js";
import { reclaimStuckEntries } from "./ingest.js";
import {
  background,
  captureReminders,
  notificationDispatcher,
} from "./composition.js";
import { client } from "./db/index.js";
import { STALLED_READING_AFTER_MS } from "./domain/ops-status.js";

const DRAIN_MS = 50_000;

const app = await buildApp();

try {
  const reclaimed = await reclaimStuckEntries();
  if (reclaimed)
    app.log.warn(
      { reclaimed },
      "Lectures interrompues par un redémarrage, repassées en échec (relançables depuis la journée)",
    );
} catch (err) {
  app.log.error({ err }, "Échec de la récupération des lectures interrompues");
}

try {
  await app.listen({ port: config.port, host: config.host });
} catch (err) {
  app.log.error(err);
  process.exit(1);
}

const stopDispatcher = notificationDispatcher.start();
const stopReminders = captureReminders.start();

const reclaimStalled = setInterval(() => {
  reclaimStuckEntries(new Date(Date.now() - STALLED_READING_AFTER_MS))
    .then((reclaimed) => {
      if (reclaimed)
        app.log.warn({ reclaimed }, "Lectures bloquées, repassées en échec");
    })
    .catch((err) =>
      app.log.error({ err }, "Échec de la reprise des lectures bloquées"),
    );
}, 60_000);
reclaimStalled.unref();

let closing = false;
for (const signal of ["SIGTERM", "SIGINT"] as const) {
  process.on(signal, () => {
    if (closing) return;
    closing = true;
    stopDispatcher();
    stopReminders();
    clearInterval(reclaimStalled);
    app.log.info({ signal }, "Arrêt demandé — fermeture du serveur");
    app
      .close()
      .then(() => background.settle(DRAIN_MS))
      .then((settled) => {
        if (!settled)
          app.log.warn("Des lectures étaient encore en cours à l'arrêt");
        return client.end({ timeout: 5 });
      })
      .then(() => process.exit(0))
      .catch((err) => {
        app.log.error({ err }, "Échec de la fermeture propre");
        process.exit(1);
      });
  });
}
