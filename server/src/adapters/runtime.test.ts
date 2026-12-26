import assert from "node:assert/strict";
import { test } from "node:test";
import { FakeLogger } from "../testing/fakes.js";
import { FireAndForgetRunner } from "./runtime.js";

test("l'arrêt attend les tâches en cours, mais pas indéfiniment", async () => {
  const runner = new FireAndForgetRunner(new FakeLogger());
  assert.equal(await runner.settle(10), true);

  let finish = () => {};
  runner.run("lecture", () => new Promise<void>((resolve) => (finish = resolve)));
  assert.equal(await runner.settle(10), false);

  finish();
  assert.equal(await runner.settle(1000), true);
});
