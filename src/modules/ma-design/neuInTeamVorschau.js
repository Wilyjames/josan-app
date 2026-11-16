// ============================================================
//  MA-13 · 09.11.2026 — « NEU IN TEAM » (Heute) : LE GROUPAGE ET L'APERÇU COURT.
//  Tâche (a) de A : « le bloc [data-anker="heute.neu-in-team"] doit lire le texte comme Team
//  (gras, italique, liens courts), montrer un aperçu court et élégant — titre en gras = première
//  ligne, deux ou trois lignes au plus, puis « Im Team lesen › » qui ouvre le fil — et grouper
//  plusieurs messages du même expéditeur. »
//
//  Deux fonctions pures, sans React et sans DOM, pour que le banc les juge sans monter de page.
//   · buendeln()  : des entrées VOISINES du même expéditeur deviennent UNE ligne. Voisines, et non
//     « toutes celles du même nom » : la liste est rangée du plus récent au plus ancien, regrouper
//     par-dessus un autre expéditeur ferait remonter un vieux message au-dessus d'un neuf. Le
//     groupe garde l'horodatage de SON message le plus récent et le texte de celui-là : c'est ce
//     que l'on vient lire.
//   · vorschau() : la première ligne devient le titre, les suivantes le corps, trois lignes en
//     tout au plus. Un message d'une seule ligne très longue est coupé au mot, jamais au milieu.
//     `gekuerzt` dit s'il reste quelque chose à lire — c'est lui qui fait apparaître « Im Team
//     lesen › », qui n'a donc jamais l'air d'un bouton pour rien.
// ============================================================
import { normalisieren } from "../maTeamB1/nachrichtText.js";

export const VORSCHAU_ZEILEN = 3;
export const VORSCHAU_TITEL = 72;
export const VORSCHAU_ZEICHEN = 190;

const schluessel = (m) => [m && m.art, m && m.wer, m && m.wo].join("\u0001");
const zeit = (m) => String((m && m.ts) || "");

/**
 * Des entrées voisines du même expéditeur deviennent un seul groupe.
 * @returns {Array<{id,art,wer,wo,ts,text,anzahl,eintraege}>} l'ordre d'entrée est gardé.
 */
export function buendeln(eintraege) {
  const aus = [];
  for (const m of eintraege || []) {
    if (!m) continue;
    const letzte = aus[aus.length - 1];
    if (letzte && schluessel(letzte.eintraege[0]) === schluessel(m)) {
      letzte.eintraege.push(m);
      letzte.anzahl = letzte.eintraege.length;
      if (zeit(m) > zeit(letzte)) { letzte.ts = m.ts; letzte.text = m.text; }
      continue;
    }
    aus.push({ id: m.id, art: m.art, wer: m.wer, wo: m.wo, ts: m.ts, text: m.text, anzahl: 1, eintraege: [m] });
  }
  return aus;
}

/** Coupe au dernier mot entier avant `max`, sans jamais rendre une chaîne vide si le mot est plus long. */
const amWort = (s, max) => {
  if (s.length <= max) return { wert: s, gekuerzt: false };
  const schnitt = s.slice(0, max);
  const leer = schnitt.lastIndexOf(" ");
  return { wert: (leer > max * 0.5 ? schnitt.slice(0, leer) : schnitt).replace(/[\s.,;:–-]+$/, ""), gekuerzt: true };
};

/**
 * L'aperçu d'un message : un titre, un corps court, et le fait qu'il reste à lire.
 * @returns {{titel:string, rest:string, gekuerzt:boolean}}
 */
export function vorschau(text, { zeilen = VORSCHAU_ZEILEN, titel: maxT = VORSCHAU_TITEL, zeichen: maxC = VORSCHAU_ZEICHEN } = {}) {
  const alle = normalisieren(text).split("\n").map((z) => z.trim());
  const zeile = alle.filter(Boolean);
  if (!zeile.length) return { titel: "", rest: "", gekuerzt: false };
  const t = amWort(zeile[0], maxT);
  const rest = [];
  let platz = maxC;
  let gekuerzt = t.gekuerzt || zeile.length > zeilen;
  for (const z of zeile.slice(1, Math.max(1, zeilen))) {
    if (platz <= 0) { gekuerzt = true; break; }
    const k = amWort(z, platz);
    if (k.wert) rest.push(k.wert);
    platz -= k.wert.length + 1;
    if (k.gekuerzt) { gekuerzt = true; break; }
  }
  // le signe que l'on a coupé : il se pose sur la DERNIÈRE partie montrée, jamais au milieu. Sans lui,
  // une phrase tranchée (« … Gleis 4 bleibt befahren, Posten bitte ») a l'air d'un message complet.
  if (gekuerzt && rest.length) rest[rest.length - 1] += "\u2026";
  return { titel: t.wert + (gekuerzt && !rest.length ? "\u2026" : ""), rest: rest.join("\n"), gekuerzt };
}
