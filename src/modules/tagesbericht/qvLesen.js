// ============================================================
//  ZWILLING · QV-2 « MEIN TEIL DES NETZES » EN MOTS (M10, 03.12 ; clé client zwilling:qv2_entlastung_1203). PUR.
//  La réponse de netz_leitstand (20261201002000 ; le SERVEUR filtre : Einsatzleitung la partie planning, chaque Abteilung
//  ses fonctions) → une phrase, trois nombres, « Probleme », « Läuft gerade », les propositions qui attendent la
//  Geschäftsführung. EN LECTURE : rien à cliquer, rien à décider. Une réponse illisible → null (« nicht gelesen »).
//  Aucun identifiant technique ni nom de personne : les Abläufe en mots (lesbarerName), les fonctions par leur nom du Stamm.
// ============================================================
import { lesbarerName } from "./netzCockpit.js";
import { MOTIV_TEXT } from "./netzLeitstand.js";

/** Le profil, tutoyé comme le Cockpit (revue M3 n°8, 04.12) ; PROFIL_TEXT de netzLeitstand.js (vouvoyé, écran d'hier) n'est pas touché. */
export const QV_PROFIL_TEXT = Object.freeze({
  gf: "Du siehst das ganze Netz.",
  einsatzleitung: "Du siehst den Planungsteil: jeden Ablauf, in dem die Einsatzleitung einen Schritt hat.",
  abteilung: "Du siehst die Schritte der Funktionen deiner Abteilung.",
});

export const QV_LISTE = 8;
export const QV_TEXT = Object.freeze({
  titel: "Mein Teil des Netzes",
  nur_lesen: "Nur zum Lesen — entscheiden und steuern tut die Geschäftsführung.",
  nicht_gelesen: "Mein Teil des Netzes: nicht gelesen.",
  unvollstaendig: "Abläufe oder Aufgaben konnten nicht gelesen werden — der Stand ist unvollständig.",
  probleme: "Probleme",
  laufen: "Läuft gerade",
  weitere: "und weitere",
});

const txt = (v) => (v == null ? "" : String(v).trim());
const ganz = (v) => (typeof v === "number" && Number.isFinite(v) && v >= 0 ? Math.floor(v) : 0);
const liste = (v) => (Array.isArray(v) ? v.filter((x) => x && typeof x === "object") : []);
const datum = (iso) => (/^\d{4}-\d{2}-\d{2}$/.test(txt(iso)) ? `${iso.slice(8, 10)}.${iso.slice(5, 7)}.` : "");
const mz = (n, eins, viele) => `${n} ${n === 1 ? eins : viele}`;

/** → { satz, farbe, zahlen: { laufend, verspaetet, blockiert }, profil, gelesen, probleme, laufen, mehrProbleme, mehrLaufen,
 *      vorschlaege, imSoll } | null */
export function qvSicht(r, { funktionen = [] } = {}) {
  if (!r || typeof r !== "object" || Array.isArray(r) || typeof r.fehler === "string" || !r.netz || typeof r.netz !== "object"
    || !Array.isArray(r.netz.laeufe)) return null;
  const fname = (id) => txt((liste(funktionen).find((f) => f.id === id) || {}).name) || lesbarerName(id);
  const g = ganz(r.netz.gruen); const o = ganz(r.netz.orange); const b = ganz(r.netz.rot);
  const n = g + o + b;
  const zeile = (l) => ({ key: txt(l.dossier) || `${txt(l.ablauf_id)}#${l.nr}`, farbe: ["gruen", "orange", "rot"].includes(l.farbe) ? l.farbe : "gruen",
    text: `${lesbarerName(l.ablauf_id)} · Schritt ${ganz(l.nr)} · ${fname(l.funktion_id)}`
      + (l.motiv && MOTIV_TEXT[l.motiv] ? ` — ${MOTIV_TEXT[l.motiv]}` : "") + (datum(l.frist) ? ` · Frist ${datum(l.frist)}` : "") });
  const alle = liste(r.netz.laeufe).map(zeile);
  const prob = alle.filter((x) => x.farbe !== "gruen"); const lauf = alle.filter((x) => x.farbe === "gruen");
  const satz = !n ? "In deinem Teil des Netzes läuft gerade kein Ablauf."
    : `In deinem Teil des Netzes ${n === 1 ? "läuft 1 Ablauf" : `laufen ${n} Abläufe`}: ${g} ${g === 1 ? "läuft" : "laufen"} gut, ${o} verspätet, ${b} blockiert.`;
  const M = r.masse && typeof r.masse === "object" ? r.masse : {};
  const offen = M.signale && typeof M.signale === "object" ? ganz(M.signale.offen) : 0;
  const anteil = typeof M.im_soll_anteil === "number" && Number.isFinite(M.im_soll_anteil) ? Math.round(M.im_soll_anteil * 100) : null;
  return Object.freeze({
    satz, farbe: b ? "rot" : o ? "orange" : "gruen", zahlen: { laufend: n, verspaetet: o, blockiert: b },
    profil: QV_PROFIL_TEXT[r.profil] || "",
    gelesen: !(r.gelesen && (r.gelesen.dossiers === false || r.gelesen.aufgaben === false)),
    probleme: prob.slice(0, QV_LISTE), mehrProbleme: Math.max(0, prob.length - QV_LISTE),
    laufen: lauf.slice(0, QV_LISTE), mehrLaufen: Math.max(0, lauf.length - QV_LISTE),
    vorschlaege: offen ? `${mz(offen, "Vorschlag", "Vorschläge")} des Netzes ${offen === 1 ? "wartet" : "warten"} auf die Geschäftsführung.` : "",
    imSoll: anteil === null ? "" : `In der Frist erledigt (${ganz(M.fenster_tage) || 90} Tage): ${anteil} %`,
  });
}
