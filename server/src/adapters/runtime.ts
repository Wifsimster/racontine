import type { BackgroundRunner, Logger } from "../ports.js";
import { errorText } from "../log.js";

export class FireAndForgetRunner implements BackgroundRunner {
  private readonly running = new Set<Promise<void>>();

  constructor(private readonly logger: Logger) {}

  async settle(timeoutMs: number): Promise<boolean> {
    if (!this.running.size) return true;
    let timer: NodeJS.Timeout | undefined;
    const expired = new Promise<false>((resolve) => {
      timer = setTimeout(() => resolve(false), timeoutMs);
    });
    const done = Promise.all(this.running).then(() => true);
    return Promise.race([done, expired]).finally(() => clearTimeout(timer));
  }

  run(label: string, task: () => Promise<void>): void {
    const job = task().catch((err) => {
      this.logger.error(`${label} — échec inattendu`, {
        err: errorText(err),
      });
    });
    this.running.add(job);
    void job.finally(() => this.running.delete(job));
  }
}

export class ConsoleLogger implements Logger {
  info(message: string, meta?: Record<string, unknown>): void {
    console.log(message, meta ?? "");
  }
  warn(message: string, meta?: Record<string, unknown>): void {
    console.warn(message, meta ?? "");
  }
  error(message: string, meta?: Record<string, unknown>): void {
    console.error(message, meta ?? "");
  }
}
