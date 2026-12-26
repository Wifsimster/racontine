import { config } from "./config.js";
import { errorText } from "./log.js";
import { mailEnabled, sendMail } from "./mailer.js";
import { renderLinkEmail, type LinkKind } from "./notifications/email-template.js";

export function queueLink(...args: Parameters<typeof deliverLink>): void {
  void deliverLink(...args).catch((err) =>
    console.error("[racontine] envoi du lien en échec :", errorText(err)),
  );
}

export async function deliverLink(
  to: string,
  subject: string,
  url: string,
  kind: LinkKind,
): Promise<void> {
  const isProd = process.env.NODE_ENV === "production";
  let delivered = false;

  if (mailEnabled()) {
    const { text, html } = renderLinkEmail({ kind, url });
    delivered = await sendMail({ to, subject, text, html });
  }

  if (config.notifyWebhookUrl) {
    try {
      const res = await fetch(config.notifyWebhookUrl, {
        method: "POST",
        headers: { "Content-Type": "text/plain", Title: subject },
        body: `${to} : ${url}`,
        signal: AbortSignal.timeout(10_000),
      });
      if (!res.ok) throw new Error(`réponse HTTP ${res.status}`);
      delivered = true;
    } catch (err) {
      console.error(
        "[racontine] échec de la notification webhook :",
        errorText(err),
      );
    }
  }

  if (!isProd) {
    console.log(`[racontine] ${subject} → ${to}\n  ${url}`);
    return;
  }

  if (delivered) {
    console.log(`[racontine] ${subject} (lien remis)`);
    return;
  }

  console.error(
    `[racontine] ${subject} : le lien n'a pas été envoyé. ` +
      (mailEnabled() || config.notifyWebhookUrl
        ? "Le canal configuré a échoué (voir l'erreur précédente). "
        : "AUCUN CANAL DE LIVRAISON CONFIGURÉ : renseignez SMTP_HOST (e-mail) ou NOTIFY_WEBHOOK_URL. ") +
      "Le lien n'est volontairement pas journalisé : " +
      "c'est un identifiant de connexion.",
  );
}
