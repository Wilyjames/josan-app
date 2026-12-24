// ============================================================
//  Z2-STEUERUNG — CE QU'UN RÉGLAGE CHANGE, EN CLAIR (INFO-STANDARD, 23.12.2026) : quoi, pour qui, depuis quand, quand il agit, et ce qui
//  arrive si on l'éteint. Tout vient des données de l'écran (lesen.js) ; une réponse que l'app n'a pas se dit, elle n'est jamais inventée. PUR.
// ============================================================
import { BEREICH_VON } from "../../planspiel1215/host/pupitre/regeln.js";
import { DROLE_LABEL } from "../../../lib/roles.js";
import { selbstVon } from "./beginn.js";
import { satzVon } from "./namen.js";
import { gruppeVon, ablaufVon, faelleVon, nameVon, verlaufSicht } from "./modell.js";
import { wann } from "./zeit.js";

const L = (x) => (Array.isArray(x) ? x : []);
const summe = (l) => l.reduce((n, f) => n + (Number(f.n) || 0), 0);
const satz = (t) => (/[.!?]$/.test(t) ? t : `${t}.`);
export const WARTET = Object.freeze(["wartet_ja", "einspruch_frist", "faellig"]);
/** Le délai d'annonce du niveau 4 (gesten.js, einspruchStunden) ; un banc vérifie que tous les gestes portent cette valeur. */
export const EINSPRUCH_STUNDEN = 24;
/** Les gestes que le serveur mène au bout sans app ouverte (C2-STUFE4, 20261223147100), derrière leur clé. */
export const SERVER_LAUF = "vernetzung:server_lauf_1223";
export const SERVER_SCHRITTE = Object.freeze(["D4.verwaltung.psaBestand|verwaltung.psaBestellungSpeichern", "D4.datencenter.auffaelligkeitBehandeln|datencenter.auffaelligkeitZurueckholen",
  "D4.datencenter.vorschlagKlaeren|datencenter.vorschlagBestaetigen", "D4.audit.nkAbschlussTl|audit.nkSchliessen"]);
const TAKT = "planspiel:ablaeufe_takt_1221";
/** Qui fait avancer les ordres, d'après les clés ; null = clés pas lues. */
export const antrieb = (karte) => (karte ? { takt: karte[TAKT] === "an", server: karte[SERVER_LAUF] === "an" } : null);

/** « A, B und 3 weitere » */
export function aufzaehlen(namen, max = 2) {
  const l = [...new Set(namen.filter(Boolean))], rest = l.length - max;
  if (rest > 0) return `${l.slice(0, max).join(", ")} und ${rest} ${rest === 1 ? "weiterer" : "weitere"}`;
  return l.length < 2 ? l.join("") : `${l.slice(0, -1).join(", ")} und ${l[l.length - 1]}`;
}
/** Les métiers qui portent ces Abläufe (zustaendig.gen.json, la table de « Mein digitaler Zwilling »). null = table pas lue. */
export function werVon(zustaendig, ids) {
  if (!zustaendig) return null;
  if (typeof zustaendig !== "object") { const s = new Set(ids); return Object.entries(zustaendig).map(([p, l]) => [p, L(l).filter((x) => s.has(x)).length]).filter(([, n]) => n).sort((a, b) => b[1] - a[1]).map(([p]) => DROLE_LABEL[p] || p); }
  const je = werJe(zustaendig), profile = Object.keys(zustaendig), n = new Map();
  for (const id of new Set(ids)) { const e = je.get(id); if (e) for (const [i, k] of e) n.set(i, (n.get(i) || 0) + k); }
  return [...n].sort((a, b) => b[1] - a[1] || a[0] - b[0]).map(([i]) => DROLE_LABEL[profile[i]] || profile[i]);   // le plus chargé d'abord ; à égalité, l'ordre de la table
}
/** VITESSE (24.12., ordre du Chef) : la table des métiers rangée par Ablauf, une fois par table lue. */
const WER = new WeakMap();
function werJe(zustaendig) {
  let m = WER.get(zustaendig);
  if (!m) { m = new Map(); Object.values(zustaendig).forEach((l, i) => { for (const x of L(l)) { let e = m.get(x); if (!e) m.set(x, (e = new Map())); e.set(i, (e.get(i) || 0) + 1); } }); WER.set(zustaendig, m); }
  return m;
}
/** Le nombre de « Zuletzt umgestellt (n) », compté une fois par lecture (avant : toute la liste refaite à chaque question). */
const GEZEIGT = new WeakMap();
function gezeigtZahl(verlauf, pult) {
  if (!Array.isArray(verlauf)) return null;
  if (!pult || typeof pult !== "object") return verlaufSicht(verlauf, pult).length;
  let m = GEZEIGT.get(verlauf); if (!m) GEZEIGT.set(verlauf, (m = new WeakMap()));
  if (!m.has(pult)) m.set(pult, verlaufSicht(verlauf, pult).length);
  return m.get(pult);
}
/** Les cas de la semaine d'un Ablauf ; null = semaine pas lue. */
export const faelleAblauf = (woche, id) => { const l = faelleVon(woche, { ablaeufe: [{ id }] }); return l ? summe(l) : null; };

/** Depuis quand le réglage vaut : la dernière ligne du Verlauf qui le touche. */
export function seitWann(verlauf, ziele, jetzt, was = "diesen Bereich", gezeigt = null) {
  if (!Array.isArray(verlauf)) return { am: null, text: "Nicht gelesen." };
  const n = Number.isInteger(gezeigt) ? gezeigt : Array.isArray(gezeigt) ? gezeigt.length : verlauf.length;   // le même nombre que « Zuletzt umgestellt (n) » en bas de la page
  let z; for (const v of verlauf) if (v && ziele.includes(v.ziel) && (!z || String(v.am).localeCompare(String(z.am)) > 0)) z = v;   // la plus récente ; à égalité, la première de la liste (comme le tri d'avant)
  if (!z) return { am: null, text: n ? `Nicht bekannt: Unter den letzten ${n} Umstellungen ist keine für ${was}.` : "Nicht bekannt: Im Verlauf steht noch keine Umstellung." };
  const vor = z.vorher && z.vorher.stufe, wer = DROLE_LABEL[z.von_profil];
  return { am: z.am, text: [`Seit ${wann(z.am, jetzt)} Uhr`, wer ? `, umgestellt von: ${wer}` : "", ".", Number.isInteger(vor) ? ` Vorher: „${satzVon(vor)}“.` : "", z.grund ? ` Grund: ${satz(z.grund)}` : ""].join("") };
}
const bereichZiele = (id) => (BEREICH_VON[id] ? [`bereich:${BEREICH_VON[id]}`, "bereich:global"] : []);

/** Quand il agit vraiment : l'annonce de 24 heures, et ce qui doit être ouvert pour que quelque chose avance (C2-STUFE4 : qui exécute quoi). */
function wannTut(a, hoechste, schritte) {
  const s = [];
  if (hoechste >= 4) s.push(`Was er allein tut, kündigt er ${EINSPRUCH_STUNDEN} Stunden vorher an.`);
  if (!a) return [...s, "Ob er gerade arbeiten kann, ist nicht gelesen."].join(" ");
  s.push(a.takt ? "Er arbeitet nur, solange im Büro jemand die App offen hat." : "Er arbeitet nur, wenn jemand im Büro „Mein digitaler Zwilling“ öffnet.");
  const n = a.server ? schritte.filter((k) => SERVER_SCHRITTE.includes(k)).length : 0;
  if (n) s.push(n === 1 ? "Einen Schritt erledigt der Server auch ohne offene App." : `${n} Schritte erledigt der Server auch ohne offene App.`);
  return s.join(" ");
}
const zurueckText = (n, von) => (!n ? "Danach lässt sich nichts davon zurücknehmen." : n === von ? "Danach kannst du es zurücknehmen." : `Danach zurücknehmen geht bei ${n} von ${von}.`);

/** Ce qui arrive si on l'éteint : le travail de la semaine revient aux personnes, ce qui attend reste. */
function ohneIhn({ faelle, wer, steht, einzeln = false }) {
  const s = [], macht = wer && wer.length ? `Dann ${wer.length === 1 ? "macht" : "machen"} das Menschen: ${aufzaehlen(wer, 3)}.`.replace("macht das Menschen", "macht das ein Mensch") : "Dann macht das ein Mensch.";
  if (faelle == null) s.push(`${macht} Wie viele Fälle das sind, ist nicht gelesen.`);
  else {
    const n = summe(faelle), w = summe(faelle.filter((f) => WARTET.includes(f.status)));
    s.push(n ? `${macht} Diese Woche ${n === 1 ? "war das 1 Fall" : `waren das ${n} Fälle`}.` : `${macht} Diese Woche gab es noch keinen.`);
    if (w) s.push(steht ? `${w} ${w === 1 ? "liegt" : "liegen"} still, bis du wieder startest.` : `${w} davon ${w === 1 ? "wartet" : "warten"} noch und ${w === 1 ? "bleibt" : "bleiben"} dann liegen.`);
  }
  if (!einzeln) s.push(steht ? "Mit „Wieder starten“ gilt wieder die Einstellung von vorher." : "Die Einstellung bleibt gespeichert.");
  return s.join(" ");
}

/** Les réponses d'un Bereich : [{ id, frage, zeilen }], dans l'ordre de l'écran. */
export function bereichAuskunft(d, b, jetzt) {
  const g = gruppeVon(d.pult, b.id), aus = b.zustand === "aus", steht = b.zustand === "gestoppt"; if (!g) return [];
  const faelle = faelleVon(d.woche, g), seit = b.stufe == null && !steht ? null : seitWann(d.verlauf, bereichZiele(b.id), jetzt, undefined, gezeigtZahl(d.verlauf, d.pult));
  const zeile = (id, frage, ...z) => ({ id, frage, zeilen: z.filter(Boolean) });
  if (aus) return [zeile("was", "Was er tut", "Er meldet hier nur. Kein Schalter auf dieser Seite ändert das."), zeile("ohne", "Wer es macht", (() => { const w = werVon(d.zustaendig, g.ablaeufe.map((a) => a.id)); return w ? `${aufzaehlen(w, 4)}.` : "Nicht gelesen."; })())];
  const alle = g.ablaeufe.map((a) => ({ a, n: selbstVon(a, d.pult.schluessel, false), f: faelleAblauf(d.woche, a.id) || 0 }));
  const auf = (n) => alle.filter((x) => x.n === n).sort((x, y) => y.f - x.f), vier = auf(4), drei = auf(3), zwei = auf(2), namen = (l) => aufzaehlen(l.map((x) => `„${nameVon(x.a)}“`));
  const rueck = vier.filter((x) => x.a.schritte.some((s) => s.deckel >= 4 && s.rueckweg)).length, ja = werVon(d.zustaendig, [...drei, ...vier].map((x) => x.a.id)), alleWer = werVon(d.zustaendig, alle.filter((x) => x.n).map((x) => x.a.id));
  return [
    zeile("was", steht ? "Was gerade still steht" : "Was er hier tut", vier.length ? `Allein: ${namen(vier)}.` : "", drei.length ? `Nach einem Ja: ${namen(drei)}.` : "", zwei.length ? `Als Vorschlag: ${namen(zwei)}.` : "", b.ungelesen ? "Ein Teil ist nicht gelesen." : !vier.length && !drei.length && !zwei.length ? "Er meldet nur, ein Mensch handelt." : ""),
    zeile("wen", "Für wen", "Gilt für die ganze Firma, nicht nur für dich.", drei.length || vier.length ? (ja ? (ja.length ? `${drei.length ? (ja.length === 1 ? "Das Ja gibt" : "Das Ja geben") : ja.length === 1 ? "Widersprechen kann" : "Widersprechen können"}: ${aufzaehlen(ja, 4)}.` : "Wer das Ja gibt, ist nicht eingetragen.") : "Wer das Ja gibt, ist nicht gelesen.") : ""),
    steht ? zeile("seit", "Seit wann", b.seit ? `Angehalten seit ${wann(b.seit, jetzt)} Uhr.` : "Seit wann er steht, ist nicht gelesen.") : seit ? zeile("seit", "Seit wann", seit.text) : null,
    steht || !(vier.length + drei.length + zwei.length) ? null : zeile("wann", "Wann er handelt", wannTut(d.antrieb, vier.length ? 4 : 0, alle.filter((x) => x.n >= 2).flatMap((x) => x.a.schritte.map((s) => `${x.a.id}|${s.id}`))), vier.length ? zurueckText(rueck, vier.length) : ""),
    zeile("ohne", steht ? "Solange er steht" : "Wenn du ihn anhältst", ohneIhn({ faelle, wer: alleWer, steht })),
  ].filter(Boolean);
}

/** Les réponses d'un seul Ablauf. `selbst` : ce qu'il fait de lui-même (beginn.js). */
export function ablaufAuskunft(d, id, selbst, jetzt) {
  const a = ablaufVon(d.pult, id); if (!a) return [];
  const wer = werVon(d.zustaendig, [id]), faelle = faelleVon(d.woche, { ablaeufe: [{ id }] }), eigen = a.quelle && !["domaene", "standard"].includes(a.quelle);
  const rueck = a.schritte.some((s) => s.deckel >= 4 && s.rueckweg), b = seitWann(d.verlauf, eigen ? [`ablauf:${id}`] : bereichZiele(a.domaene), jetzt, eigen ? "diesen Ablauf" : "seinen Bereich", gezeigtZahl(d.verlauf, d.pult));
  const melden = a.signal ? aufzaehlen([...a.signal.an, a.signal.mitarbeiter ? "die Mitarbeiter, die es betrifft" : ""], 4) : "";
  return [
    { id: "wen", frage: "Für wen", zeilen: [wer ? (wer.length ? `Zuständig: ${aufzaehlen(wer, 4)}.` : "Wer zuständig ist, ist nicht eingetragen.") : "Wer zuständig ist, ist nicht gelesen.", melden ? `Nachricht bekommt: ${melden}.` : ""].filter(Boolean) },
    { id: "seit", frage: "Seit wann", zeilen: [eigen ? "Einzeln eingestellt." : "Wie sein Bereich.", b.text] },
    ...(selbst >= 2 ? [{ id: "wann", frage: "Wann er handelt", zeilen: [wannTut(d.antrieb, selbst, a.schritte.map((s) => `${id}|${s.id}`)), selbst >= 4 ? (rueck ? "Danach kannst du es zurücknehmen." : "Danach lässt es sich nicht zurücknehmen.") : ""].filter(Boolean) }] : []),
    ...(selbst ? [{ id: "ohne", frage: "Ohne den Zwilling", zeilen: [ohneIhn({ faelle, wer, steht: false, einzeln: true })] }] : []),
  ];
}

const FEHLER = Object.freeze({ unklar: "Unklar, ob es geschrieben wurde: bitte nachsehen.", ohne_ausfuehrer: "Diesen Schritt kann die App nicht selbst ausführen.", ausfuehren: "Die App hat das Speichern abgelehnt." });
/** Pourquoi un ordre n'a pas abouti : le texte noté par l'exécuteur, sinon le mot de sa raison ; rien noté : dit. */
export function fehlerGrund(auftrag) {
  const e = (auftrag && auftrag.ergebnis) || {};
  return typeof e.text === "string" && e.text.trim() ? satz(e.text.trim()) : FEHLER[e.fehler] || "Grund nicht eingetragen.";
}
/** La date seule, pour la ligne fermée ; null = pas connue. */
export const seitVon = (d, id) => seitWann(d.verlauf, bereichZiele(id), "").am;
