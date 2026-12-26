// ============================================================
//  27.10.2026 — L'IA DU JOSAN-ASSISTENT (choix de Proprietaire : « Cloudflare
//  Workers AI », « Répondre + proposer »). CE QUI SORT DE LA MAISON.
//
//  La décision 56 (« aucune donnée ne sort de la maison ») cède sur UN point,
//  et un seul : la PHRASE de l'utilisateur, quand le moteur local ne l'a pas
//  comprise, part au modèle pour être REFORMULÉE. Elle part pseudonymisée :
//  chaque nom connu de la maison (personne, Baustelle, client) devient un
//  jeton « ⟦P1⟧ », « ⟦B1⟧ », « ⟦K1⟧ » ; une adresse e-mail, un numéro de
//  téléphone, un IBAN, un montant deviennent « ⟦E1⟧ », « ⟦T1⟧ », « ⟦I1⟧ »,
//  « ⟦G1⟧ ». La table qui les relie ne quitte jamais l'appareil.
//
//  Rien d'autre ne part : ni faits, ni plan, ni Lohn. Le modèle ne répond
//  jamais lui-même — il rend une phrase que le moteur local relit, avec ses
//  droits et son « oui » (lib/assistent, inchangé).
//
//  Pur : aucune importation, aucun effet.
// ============================================================

import { anlauf } from "../assistent/anlauf1226.js"; const JETON = (art, n) => `⟦${art}${n}⟧`;
const JETON_RE = /⟦([A-Z])(\d{1,3})⟧/g;

const ersetzbar = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\s+/g, "\\s+");

const ORT_WORT = /^(?:bahnhof\w*|haupt\w*|strecke\w*|gleis\w*|tunnel\w*|br(?:ü|ue)cke\w*|baustelle\w*|baugebiet\w*|projekt\w*|umbau\w*|neubau\w*|ausbau\w*|weiche\w*|lager\w*|stra(?:ß|ss)e\w*|nacht\w*|schicht\w*|montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag|urlaub|krank|morgen|heute)$/i;

/** Les motifs des données qui ne sont pas des noms. L'ordre compte : l'IBAN
 *  avant le téléphone (il porte des chiffres), le montant avant le téléphone. */
const MUSTER = [
  ["E", /[\p{L}\d._%+-]+@[\p{L}\d.-]+\.[\p{L}]{2,}/gu],
  ["I", /\b[A-Z]{2}\d{2}(?:\s?[A-Z\d]{4}){3,7}(?:\s?[A-Z\d]{1,4})?\b/g],
  ["G", /(?:€\s?\d[\d.,]*|\d[\d.,]*\s?(?:€|(?:EUR|Euro)\b))/giu],
  ["T", /(?:\+\d{1,3}[\s/-]?)?(?:\(?0\d{2,5}\)?[\s/-]?)\d{3,}(?:[\s/-]?\d{2,})+/g],
];

/** S5 24.12.2026 : « Cleo kriegt ab Januar 19,50 » : deux chiffres après la virgule, sans unité, c'est un montant. */
const BETRAG_OHNE = /(^|\s)(\d{1,5},\d{2})(?![\d.,:])(?!\s*(?:%|uhr|std|stunden?|h\b|km|kilometer|liter|l\b|meter|m\b|t\b|tonnen|kg|tage?|prozent|mann))(?=$|[\s?!.;])/giu;

/** A5 25.12.2026 : « Jan von der Probe » machte aus « wo ist der Bus » « wo ist ⟦P1⟧ Bus » : diese Wörter stehen in jedem Satz und nennen niemanden. */
const NAMENS_WORT = /^(?:der|die|das|den|dem|des|von|vom|van|zum|zur|und|auf|aus|ter|ten|del|dos)$/iu;
const EINFACH = /^[\t\n\r -\u017E⟦⟧„“”‚‘’–—…€]*$/u;
/**
 *  La phrase, sans ce qui est à la maison.
 *  @param text    la phrase de l'utilisateur
 *  @param woerter `{ personen, baustellen, kunden }` (woerterDerWelt)
 *  @returns `{ text, karte }` — `karte` : jeton → texte d'origine.
 */
export function pseudonymisieren(text, woerter = null) {
  let t = String(text == null ? "" : text);
  const karte = {};
  const zaehler = {};
  const vergeben = new Map();
  const jetonFuer = (art, original) => {
    const k = art + "\u0000" + original.toLowerCase();
    if (vergeben.has(k)) return vergeben.get(k);
    zaehler[art] = (zaehler[art] || 0) + 1;
    const j = JETON(art, zaehler[art]);
    vergeben.set(k, j);
    karte[j] = original;
    return j;
  };
  for (const [art, re] of MUSTER) t = t.replace(re, (m) => jetonFuer(art, m));
  t = t.replace(BETRAG_OHNE, (_m, vor, zahl) => vor + jetonFuer("G", `${zahl} €`));

  const w = woerter || {};
  const namen = [];
  const dazu = (liste, art, mitTeilen) => {
    for (const n of Array.isArray(liste) ? liste : []) {
      const s = String(n || "").trim();
      if (s.length < 2) continue;
      namen.push({ s, art });
      // Un prénom ou un nom seul désigne aussi la personne (« Jonas »).
      if (mitTeilen) for (const teil of s.split(/\s+/)) if (teil.length >= 3 && teil !== s && !NAMENS_WORT.test(teil)) namen.push({ s: teil, art });
    }
  };
  dazu(w.personen, "P", true);
  dazu(w.baustellen, "B", false);
  //  S5 24.12.2026 : on dit « Musterstadt », pas « Musterstadt Gbf » ; le premier mot d'une Baustelle part aussi en jeton, sauf un mot de tous les jours.
  for (const n of Array.isArray(w.baustellen) ? w.baustellen : []) { const kopf = String(n || "").trim().split(/[\s,/(-]+/)[0]; if (kopf.length >= 5 && kopf !== String(n).trim() && !ORT_WORT.test(kopf)) namen.push({ s: kopf, art: "B" }); }
  dazu(w.kunden, "K", false);
  // Le plus long d'abord : « Musterstadt Hbf » avant « Musterstadt ».
  namen.sort((a, b) => b.s.length - a.s.length);
  // Z2 26.12 (Tempo) : je Satz wurden 600 Suchmuster gebaut, fast alle ohne Treffer. Steht das erste Wort des Namens nicht im Satz, kann das Muster nicht treffen.
  //  Nur bei Buchstaben, deren Klein- und Großform eins zu eins gehören ; sonst (« ſ », Griechisch, Kyrillisch) sucht das Muster wie bisher : ein Name geht nie durch, weil schneller gesucht wurde.
  const klar = EINFACH.test(t); let klein = t.toLowerCase();
  for (const { s, art } of namen) {
    if (klar && EINFACH.test(s) && !klein.includes(s.toLowerCase().split(/\s+/)[0])) continue;
    const re = new RegExp(`(^|[^\\p{L}\\d⟦])(${ersetzbar(s)})(?=$|[^\\p{L}\\d])`, "giu");
    t = t.replace(re, (_m, vor, hit) => vor + jetonFuer(art, hit)); klein = t.toLowerCase();
  }
  return { text: t, karte };
}

/** Les jetons d'un texte, dans l'ordre. */
export const jetonsVon = (text) => [...String(text == null ? "" : text).matchAll(JETON_RE)].map((m) => m[0]);

/** Le texte avec ses noms rendus. Un jeton inconnu reste un jeton : il se
 *  verra, il ne se devinera pas. */
export function zuruecksetzen(text, karte = {}) {
  return String(text == null ? "" : text).replace(JETON_RE, (j) => (Object.prototype.hasOwnProperty.call(karte, j) ? karte[j] : j));
}
anlauf([MUSTER]);   // Z2 26.12 : in Ruhe vorbereitet, nicht erst beim ersten Satz (anlauf1226.js)
