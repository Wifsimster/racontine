import type {
  AdminConsole,
  AttachmentRef,
  Billing,
  BillingOffer,
  BatchEntrySummary,
  Child,
  Entry,
  JournalMonth,
  Member,
  MemberRole,
  PendingInvitation,
  InvitationPreview,
  Notification,
  Subscriber,
  SubscriptionCadence,
  SubscriptionStatus,
  TimelinePage,
  Me,
  AppSettings,
  SettingsResponse,
  PublicSettings,
  McpToken,
  CreatedMcpToken,
  UserLlm,
  CaptureReminder,
  ErasurePreview,
  TrendPeriod,
  TrendsResponse,
  BookResponse,
} from "./types";

async function req<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(path, {
      credentials: "include",
      ...init,
      headers: {
        ...(init?.body && !(init.body instanceof FormData)
          ? { "Content-Type": "application/json" }
          : {}),
        ...init?.headers,
      },
    });
  } catch (e) {
    if (e instanceof DOMException && e.name === "AbortError") throw e;
    throw new Error(
      "Connexion interrompue. Vérifiez votre réseau et réessayez.",
    );
  }
  if (!res.ok) {
    let message =
      res.status === 413
        ? "Ces photos sont trop lourdes pour partir ensemble. Envoyez-en moins à la fois."
        : `Erreur ${res.status}`;
    try {
      const body = await res.json();
      if (typeof body?.message === "string" && body.message) message = body.message;
      else if (typeof body?.error === "string" && body.error) message = body.error;
    } catch {
    }
    throw new Error(message);
  }
  if (res.status === 204) return undefined as T;
  return res.json();
}

export const api = {
  listChildren: () => req<Child[]>("/api/children"),

  createChild: (name: string, birthdate?: string) =>
    req<Child>("/api/children", {
      method: "POST",
      body: JSON.stringify({ name, birthdate }),
    }),

  ingest: (files: File[], opts: { childId?: string; source?: string; date?: string }) => {
    const fd = new FormData();
    for (const f of files) fd.append("photos", f);
    if (opts.childId) fd.append("childId", opts.childId);
    if (opts.source) fd.append("source", opts.source);
    if (opts.date) fd.append("date", opts.date);
    return req<{ id: string; status: string }>("/api/entries/ingest", {
      method: "POST",
      body: fd,
    });
  },

  timeline: (
    opts: {
      childId?: string | null;
      cursor?: string | null;
      from?: string | null;
      limit?: number;
      asReader?: boolean;
      pending?: boolean;
    } = {},
  ) => {
    const p = new URLSearchParams();
    if (opts.childId) p.set("childId", opts.childId);
    if (opts.asReader) p.set("view", "reader");
    if (opts.pending) p.set("pending", "1");
    if (opts.cursor) p.set("cursor", opts.cursor);
    if (opts.from) p.set("from", opts.from);
    if (opts.limit) p.set("limit", String(opts.limit));
    const qs = p.toString();
    return req<TimelinePage>(`/api/entries${qs ? `?${qs}` : ""}`);
  },

  timelineMonths: (
    childId?: string | null,
    asReader = false,
    pending = false,
  ) => {
    const p = new URLSearchParams();
    if (childId) p.set("childId", childId);
    if (asReader) p.set("view", "reader");
    if (pending) p.set("pending", "1");
    const qs = p.toString();
    return req<{ months: JournalMonth[] }>(
      `/api/entries/months${qs ? `?${qs}` : ""}`,
    );
  },

  trends: (childId: string, period: TrendPeriod) =>
    req<TrendsResponse>(
      `/api/trends?${new URLSearchParams({ childId, period })}`,
    ),

  yearBook: (childId: string, year: number | null) =>
    req<BookResponse>(
      `/api/book?${new URLSearchParams(year ? { childId, annee: String(year) } : { childId })}`,
    ),

  setEntryRead: (id: string, read: boolean) =>
    req<{ read: boolean; readAt: string | null }>(`/api/entries/${id}/read`, {
      method: read ? "POST" : "DELETE",
    }),

  markAllRead: (childId?: string | null) =>
    req<{ marked: number }>("/api/entries/read-all", {
      method: "POST",
      body: JSON.stringify(childId ? { childId } : {}),
    }),

  getEntry: (id: string) => req<Entry>(`/api/entries/${id}`),

  getEntryBatch: (batchId: string) =>
    req<{ entries: BatchEntrySummary[] }>(`/api/entries/batch/${batchId}`),

  updateEntry: (
    id: string,
    patch: Partial<{
      mood: string | null;
      title: string | null;
      story: string | null;
      highlight: string | null;
      transcription: string | null;
      source: string;
      date: string;
      items: { type: string; data: unknown; position?: number }[];
      publish: boolean;
    }>,
    signal?: AbortSignal,
  ) =>
    req<Entry>(`/api/entries/${id}`, {
      method: "PATCH",
      body: JSON.stringify(patch),
      signal,
    }),

  deleteEntry: (id: string) =>
    req<void>(`/api/entries/${id}`, { method: "DELETE" }),

  retryEntryRead: (id: string) =>
    req<{ id: string; status: string }>(`/api/entries/${id}/retry`, {
      method: "POST",
    }),

  resolveUncertainty: (id: string, index: number, value: string) =>
    req<Entry>(`/api/entries/${id}/uncertainties/${index}`, {
      method: "PATCH",
      body: JSON.stringify({ value }),
    }),

  rotateAttachment: (id: string, quarter = 1) =>
    req<AttachmentRef>(`/api/attachments/${id}/rotate`, {
      method: "POST",
      body: JSON.stringify({ quarter }),
    }),

  addSouvenirs: (entryId: string, files: File[]) => {
    const fd = new FormData();
    for (const f of files) fd.append("photos", f);
    return req<{ souvenirs: AttachmentRef[]; total: number }>(
      `/api/entries/${entryId}/souvenirs`,
      { method: "POST", body: fd },
    );
  },

  deleteAttachment: (id: string) =>
    req<void>(`/api/attachments/${id}`, { method: "DELETE" }),

  listMembers: (childId: string) =>
    req<{ members: Member[]; invitations: PendingInvitation[] }>(
      `/api/children/${childId}/members`,
    ),

  invite: (childId: string, email: string, role: MemberRole) =>
    req<PendingInvitation>(`/api/children/${childId}/invitations`, {
      method: "POST",
      body: JSON.stringify({ email, role }),
    }),

  revokeInvitation: (id: string) =>
    req<void>(`/api/invitations/${id}`, { method: "DELETE" }),

  setMemberRole: (childId: string, userId: string, role: MemberRole) =>
    req<void>(`/api/children/${childId}/members/${userId}`, {
      method: "PATCH",
      body: JSON.stringify({ role }),
    }),

  setMemberName: (childId: string, userId: string, name: string) =>
    req<{ name: string }>(`/api/children/${childId}/members/${userId}/name`, {
      method: "PUT",
      body: JSON.stringify({ name }),
    }),

  removeMember: (childId: string, userId: string) =>
    req<void>(`/api/children/${childId}/members/${userId}`, {
      method: "DELETE",
    }),

  getInvitation: (token: string) =>
    req<InvitationPreview>(`/api/invitations/token/${token}`),

  acceptInvitation: (token: string) =>
    req<{ childId: string; role: MemberRole }>(
      `/api/invitations/token/${token}/accept`,
      { method: "POST" },
    ),

  getSubscription: (childId: string) =>
    req<SubscriptionStatus>(`/api/children/${childId}/subscription`),

  subscribe: (
    childId: string,
    changes: { emailEnabled?: boolean; cadence?: SubscriptionCadence } = {},
  ) =>
    req<SubscriptionStatus>(`/api/children/${childId}/subscription`, {
      method: "PUT",
      body: JSON.stringify(changes),
    }),

  unsubscribe: (childId: string) =>
    req<void>(`/api/children/${childId}/subscription`, { method: "DELETE" }),

  listSubscribers: (childId: string) =>
    req<{ subscribers: Subscriber[] }>(
      `/api/children/${childId}/subscribers`,
    ),

  listNotifications: (limit = 30) =>
    req<{ notifications: Notification[]; unread: number }>(
      `/api/notifications?limit=${limit}`,
    ),

  markNotificationRead: (id: string) =>
    req<void>(`/api/notifications/${id}/read`, { method: "POST" }),

  markAllNotificationsRead: () =>
    req<void>("/api/notifications/read-all", { method: "POST" }),

  listCaptureReminders: () =>
    req<{ reminders: CaptureReminder[] }>("/api/me/capture-reminders"),

  saveCaptureReminder: (
    childId: string,
    changes: { enabled?: boolean; time?: string; days?: number[] },
  ) =>
    req<Omit<CaptureReminder, "childName">>(
      `/api/me/capture-reminders/${childId}`,
      { method: "PUT", body: JSON.stringify(changes) },
    ),

  getPushPublicKey: () =>
    req<{ publicKey: string | null }>("/api/push/public-key"),

  subscribePush: (sub: {
    endpoint: string;
    keys: { p256dh: string; auth: string };
  }) =>
    req<void>("/api/push/subscribe", {
      method: "POST",
      body: JSON.stringify(sub),
    }),

  unsubscribePush: (endpoint: string) =>
    req<void>("/api/push/unsubscribe", {
      method: "POST",
      body: JSON.stringify({ endpoint }),
    }),

  me: () => req<Me>("/api/me"),

  getLlmKey: () => req<UserLlm>("/api/me/llm"),

  setLlmKey: (anthropicApiKey: string) =>
    req<UserLlm>("/api/me/llm", {
      method: "PUT",
      body: JSON.stringify({ anthropicApiKey }),
    }),

  clearLlmKey: () => req<UserLlm>("/api/me/llm", { method: "DELETE" }),

  publicSettings: () => req<PublicSettings>("/api/settings/public"),

  getSettings: () => req<SettingsResponse>("/api/settings"),

  updateSettings: (patch: Partial<AppSettings>) =>
    req<SettingsResponse>("/api/settings", {
      method: "PATCH",
      body: JSON.stringify(patch),
    }),

  adminConsole: () => req<AdminConsole>("/api/admin/console"),

  billing: () => req<Billing>("/api/billing"),

  billingOffer: () => req<BillingOffer>("/api/billing/offer"),

  startCheckout: () =>
    req<{ url: string }>("/api/billing/checkout", { method: "POST" }),

  openBillingPortal: () =>
    req<{ url: string }>("/api/billing/portal", { method: "POST" }),

  syncBilling: (session: string) =>
    req<Billing & { synced: boolean }>("/api/billing/sync", {
      method: "POST",
      body: JSON.stringify({ session }),
    }),

  listMcpTokens: () => req<{ tokens: McpToken[] }>("/api/mcp/tokens"),

  createMcpToken: (name: string) =>
    req<CreatedMcpToken>("/api/mcp/tokens", {
      method: "POST",
      body: JSON.stringify({ name }),
    }),

  revokeMcpToken: (id: string) =>
    req<void>(`/api/mcp/tokens/${id}`, { method: "DELETE" }),

  exportUrl: "/api/me/export",

  erasurePreview: () => req<ErasurePreview>("/api/me/erasure"),

  deleteMyAccount: (confirmation: string) =>
    req<{ deleted: true; carnets: { id: string; name: string }[] }>("/api/me", {
      method: "DELETE",
      body: JSON.stringify({ confirmation }),
    }),

  deleteChild: (childId: string, confirmation: string) =>
    req<{ deleted: true; name: string }>(`/api/children/${childId}`, {
      method: "DELETE",
      body: JSON.stringify({ confirmation }),
    }),
};
