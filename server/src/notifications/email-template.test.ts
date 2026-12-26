import { test } from "node:test";
import assert from "node:assert/strict";
import {
  DIGEST_LIST_LIMIT,
  renderDigestEmail,
  renderEntryEmail,
  renderLinkEmail,
} from "./email-template.js";
import type { DayChip } from "../domain/day-glance.js";

const JOURNEE = {
  greeting: "Bonjour Mamie,",
  body: "La journée du mardi 8 septembre vient d'être publiée dans le journal de Léa.",
  link: "https://racontine.test/entries/abc-123",
  childName: "Léa",
  dateLabel: "mardi 8 septembre",
  chips: [
    { label: "2 repas", tone: "meal" },
    { label: "sieste 2 h 05", tone: "nap" },
    { label: "joyeuse", tone: "mood" },
  ] as DayChip[],
};

test("l'e-mail porte les couleurs du carnet, et aucune autre", () => {
  const { html } = renderEntryEmail(JOURNEE);

  assert.match(html, /#F9F7F2/);
  assert.match(html, /#242846/);
  assert.match(html, /#B8284D/);

  assert.match(html, /#7D4A1E/);
  assert.match(html, /#3F4E97/);

  assert.doesNotMatch(html, /#4f46e5/i);
  assert.doesNotMatch(html, /#1f2937/i);
  assert.doesNotMatch(html, /#6b7280/i);
});

test("l'humeur n'emprunte le feutre d'aucun type de moment", () => {
  const { html } = renderEntryEmail(JOURNEE);
  assert.doesNotMatch(html, /#7C3B8B|#F8E8FB/);
  assert.doesNotMatch(html, /#0E653F|#D9F5E3/);
  assert.doesNotMatch(html, /#A52B1E|#FFE7E0/);
  assert.match(html, /#EBECF2/);
});

test("le titre tombe sur le repli sérif déclaré du produit, pas sur une webfont", () => {
  const { html } = renderEntryEmail(JOURNEE);
  assert.doesNotMatch(html, /Fraunces|fonts\.googleapis|@font-face/);
  assert.match(html, /font-family:Georgia/);
});

test("l'e-mail montre la journée qu'il annonce — la même bande qu'à l'écran", () => {
  const { html, text } = renderEntryEmail(JOURNEE);
  for (const chip of JOURNEE.chips) {
    assert.ok(html.includes(chip.label), `la pastille « ${chip.label} » manque au HTML`);
  }
  assert.match(text, /2 repas · sieste 2 h 05 · joyeuse/);
  assert.match(text, /Propulsé par Racontine/);
});

test("une journée sans moment lisible n'affiche pas de bande vide", () => {
  const { html, text } = renderEntryEmail({ ...JOURNEE, chips: [] });
  assert.doesNotMatch(html, /border-radius:999px;padding:4px 10px/);
  assert.doesNotMatch(text, /\n\n\n/);
});

test("la signature ne dépend d'aucun réglage d'instance", () => {
  const { html } = renderEntryEmail(JOURNEE);
  assert.match(html, /Propulsé par Racontine/);
});

test("le prénom de l'enfant est échappé avant d'entrer dans le HTML", () => {
  const { html } = renderEntryEmail({
    ...JOURNEE,
    childName: '<img src=x onerror="alert(1)">',
  });
  assert.doesNotMatch(html, /<img src=x/);
  assert.match(html, /&lt;img src=x/);
});

test("le texte d'une pastille est échappé lui aussi", () => {
  const { html } = renderEntryEmail({
    ...JOURNEE,
    chips: [{ label: '<b>joyeuse</b>', tone: "mood" }],
  });
  assert.doesNotMatch(html, /<b>joyeuse<\/b>/);
  assert.match(html, /&lt;b&gt;joyeuse/);
});

test("le lien d'ouverture est celui qu'on a passé, et il est encodé", () => {
  const { html } = renderEntryEmail(JOURNEE);
  assert.match(html, /href="https:\/\/racontine\.test\/entries\/abc-123"/);
});

const LIEN = "https://racontine.test/api/auth/magic-link/verify?token=abc-123";
const GENRES = ["connexion", "mot-de-passe", "invitation"] as const;

test("les trois liens portent la coquille du carnet, et aucune autre couleur", () => {
  for (const kind of GENRES) {
    const { html } = renderLinkEmail({ kind, url: LIEN });
    assert.match(html, /#F9F7F2/, kind);
    assert.match(html, /#242846/, kind);
    assert.match(html, /#B8284D/, kind);
    assert.match(html, /Carnet de liaison/, kind);
    assert.match(html, /Propulsé par Racontine/, kind);
    assert.doesNotMatch(html, /#4f46e5/i, kind);
  }
});

test("chaque lien dit ce qu'il fait — un objet nu ne suffit pas", () => {
  const connexion = renderLinkEmail({ kind: "connexion", url: LIEN });
  assert.match(connexion.html, /Votre lien de connexion/);
  assert.match(connexion.html, /Ouvrir le carnet/);

  const motDePasse = renderLinkEmail({ kind: "mot-de-passe", url: LIEN });
  assert.match(motDePasse.html, /Choisir un nouveau mot de passe/);
  assert.match(motDePasse.html, /ignorez ce message/);

  const invitation = renderLinkEmail({ kind: "invitation", url: LIEN });
  assert.match(invitation.html, /invité·e à suivre un enfant/);
  assert.match(invitation.html, /Voir le journal/);
});

test("les deux versions sortent de la même source et portent le même lien", () => {
  for (const kind of GENRES) {
    const { text, html } = renderLinkEmail({ kind, url: LIEN });
    assert.ok(text.includes(LIEN), kind);
    assert.match(html, /href="https:\/\/racontine\.test/, kind);
    assert.ok(text.includes("Ce lien est personnel"), kind);
    assert.match(html, /Ce lien est personnel/, kind);
  }
});

test("aucune image distante, aucun pixel de suivi", () => {
  for (const kind of GENRES) {
    const { html } = renderLinkEmail({ kind, url: LIEN });
    assert.doesNotMatch(html, /<img/i, kind);
    assert.doesNotMatch(html, /background-image/i, kind);
  }
});

test("une URL à paramètres reste intacte et encodée dans le bouton", () => {
  const url = "https://racontine.test/verify?token=1&callbackURL=%2Finvite%2Fjeton";
  const { html, text } = renderLinkEmail({ kind: "invitation", url });
  assert.ok(html.includes(`href="${url.replace("&", "&amp;")}"`));
  assert.doesNotMatch(html, /%252F/);
  assert.ok(text.includes(url));
});

const SEMAINE = {
  kind: "hebdo" as const,
  greeting: "Bonjour Mamie,",
  body: "3 journées ont été publiées cette semaine dans le journal de Léon.",
  link: "https://racontine.test/",
  childName: "Léon",
  entries: [
    { dateLabel: "lundi 2 novembre", title: "Le toboggan", highlight: "Il a glissé seul." },
    { dateLabel: "mardi 3 novembre", title: null, highlight: null },
    { dateLabel: "jeudi 5 novembre", title: "<b>Pâte à sel</b>", highlight: null },
  ],
};

test("le résumé de la semaine liste chaque journée, titre et temps fort", () => {
  const { html, text } = renderDigestEmail(SEMAINE);
  assert.match(html, /La semaine de Léon/);
  assert.match(html, /Le toboggan/);
  assert.match(html, /Il a glissé seul\./);
  assert.match(html, /mardi 3 novembre/);
  assert.match(text, /lundi 2 novembre — Le toboggan\n {2}Il a glissé seul\./);
  assert.match(html, /href="https:\/\/racontine\.test\/"/);
  assert.match(html, /Propulsé par Racontine/);
  assert.doesNotMatch(html, /<b>Pâte/);
});

test("une rafale trop longue est résumée, pas déroulée en entier", () => {
  const entries = Array.from({ length: DIGEST_LIST_LIMIT + 3 }, (_, i) => ({
    dateLabel: `jour ${i + 1}`,
    title: `Journée ${i + 1}`,
    highlight: null,
  }));
  const { html, text } = renderDigestEmail({
    ...SEMAINE,
    kind: "publications",
    entries,
  });
  assert.match(html, /Les journées de Léon/);
  assert.match(html, /et 3 autres journées/);
  assert.doesNotMatch(html, new RegExp(`Journée ${DIGEST_LIST_LIMIT + 1}<`));
  assert.match(text, /et 3 autres journées/);
});
