import { eq } from "drizzle-orm";
import { db } from "./db/index.js";
import { mcpTokens, pushSubscriptions } from "./db/schema.js";

export async function revokeAgentAccess(userId: string): Promise<void> {
  await db.delete(mcpTokens).where(eq(mcpTokens.userId, userId));
}

export async function resetUnprovenAccount(userId: string): Promise<void> {
  await db.transaction(async (tx) => {
    await tx.delete(mcpTokens).where(eq(mcpTokens.userId, userId));
    await tx.delete(pushSubscriptions).where(eq(pushSubscriptions.userId, userId));
  });
}
