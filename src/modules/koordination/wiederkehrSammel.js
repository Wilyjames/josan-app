// ============================================================
//  K7 (24.12.2026) — EINE Aufgabe für alles, was wiederkommt. PUR, ohne Speicher und ohne Netz.
//  Vorher : am dritten Tag eine Aufgabe je Art von Problem. Im Übungsbetrieb waren das 22 auf einmal.
//  Jetzt (nur für den Morgen-Digest, `koordination:wiederkehr_melden_1223`) :
//   · höchstens EINE neue Aufgabe am Tag und je Empfänger ; der Empfänger ist der Teamleiter, wie bisher (K23.7) ;
//   · sie nennt die Arten und ihre Zahl ; ist sie offen, kommt eine neue Art in dieselbe Aufgabe ;
//   · eine Art, die nicht mehr da ist, geht hinaus ; ist keine mehr da, schließt sich die Aufgabe selbst ;
//   · was nicht gelesen ist, gilt nie als weg.
//  Die Regel selbst (zwei Tage in vier Wochen (24.12 ; vorher drei), danach neu zählen) bleibt in faktenVerlauf.js.
// ============================================================
import { clean } from "../../lib/format.js";
import { berlinTag } from "../../lib/dates.js";
import { istEndzustand, WIEDERKEHR_REF_TABELLE, WIEDERKEHR_MAL, WIEDERKEHR_TAGE } from "./logic.js";
import { faktenVerlaufLauf } from "./faktenVerlauf.js";

export const SAMMEL_EMPFAENGER = "teamleiter";
const SAMMEL_ID = /^sammel:/, NAMEN = 3;
const arr = (x) => (Array.isArray(x) ? x : []);
const tagDe = (t) => clean(t).split("-").reverse().join(".");
const istSammel = (t) => !!t && t.refTabelle === WIEDERKEHR_REF_TABELLE && SAMMEL_ID.test(String(t.refId || "")) && t.besitzerRolle === SAMMEL_EMPFAENGER;
const istOffen = (t) => !istEndzustand(t) && t.status !== "erledigt";

/** Titel und Text aus den Arten `{ text, tage, n }`. */
export function sammelText(arten, tag) {
  const namen = arten.map((a) => a.text), rest = namen.length - NAMEN;
  const titel = arten.length === 1 ? `Organisatorisches Problem klären: ${namen[0]}`
    : `${arten.length} organisatorische Probleme klären: ${namen.slice(0, NAMEN).join(", ")}${rest > 0 ? ` und ${rest} weitere` : ""}`;
  return { titel, beschreibung: [`Diese Punkte kommen immer wieder: jeder an mindestens ${WIEDERKEHR_MAL} Tagen in ${WIEDERKEHR_TAGE / 7} Wochen. Stand ${tagDe(tag)}:`,
    ...arten.map((a) => `· ${a.text}${a.n > 0 ? `: ${a.n}` : ""}`), "Die Aufgabe schließt sich selbst, wenn keiner mehr da ist."].join("\n") };
}

/** Ein Lauf. `fakten` : jede Art, die heute zu sehen ist ; `ungelesen` : die Kennungen der nicht gelesenen Arten, oder `true` (noch nicht alles gelesen).
 *  → { verlauf, anlegen, aendern, schliessen, zuordnen(id) } ; nichts davon ist schon geschrieben. */
export function sammelLauf({ todos = [], verlauf = [], fakten = [], ungelesen = [], heute = "", jetzt } = {}) {
  const alle = arr(todos).filter(istSammel), offen = alle.find(istOffen) || null;
  const heuteSchon = alle.some((t) => t.refId === `sammel:${heute}` || (t.createdAt && berlinTag(new Date(t.createdAt)) === heute));
  const lauf = faktenVerlaufLauf({ verlauf, fakten, heute, jetzt }), zahl = new Map(arr(fakten).map((f) => [clean(f && f.id), Number(f && f.anzahl) || 0]));
  const faellig = new Map(lauf.faellig.map((e) => [e.faktId, e]));
  const darfNeu = !!offen || !heuteSchon;   // heute schon eine, und sie ist zu : die Tage bleiben stehen, morgen ist wieder Platz
  let v = darfNeu ? lauf.verlauf : lauf.verlauf.map((e) => (faellig.has(e.faktId) ? { ...faellig.get(e.faktId), gemeldet: arr(e.gemeldet).slice(0, -1) } : e));
  const weg = (e) => ungelesen !== true && !zahl.has(e.faktId) && !arr(ungelesen).includes(e.faktId);
  const drin = offen ? v.filter((e) => e && e.aufgabe === offen.id) : [], bleiben = drin.filter((e) => !weg(e));
  const neu = darfNeu ? v.filter((e) => faellig.has(e.faktId) && !bleiben.some((b) => b.faktId === e.faktId)) : [];
  const arten = [...bleiben, ...neu].map((e) => { const n = zahl.has(e.faktId) ? zahl.get(e.faktId) : Number(e.anzahl) || 0; return { faktId: e.faktId, text: clean(e.text) || e.faktId, n }; })
    .sort((a, b) => b.n - a.n || a.text.localeCompare(b.text, "de"));
  const ids = new Set(arten.map((a) => a.faktId)), je = new Map(arten.map((a) => [a.faktId, a.n]));
  const zuordnen = (id) => v.map((e) => { if (!e || (!ids.has(e.faktId) && !(offen && e.aufgabe === offen.id))) return e; const rest = { ...e }; delete rest.aufgabe; delete rest.anzahl; return ids.has(e.faktId) ? { ...rest, aufgabe: id, anzahl: je.get(e.faktId) } : rest; });
  const leer = { verlauf: v, anlegen: null, aendern: null, schliessen: null, zuordnen };
  if (!offen) return arten.length ? { ...leer, anlegen: { ...sammelText(arten, heute), besitzerRolle: SAMMEL_EMPFAENGER, prioritaet: "wichtig", quelle: "auto_vorschlag", refTabelle: WIEDERKEHR_REF_TABELLE, refId: `sammel:${heute}`, clientRequestId: `sammel:${heute}` } } : leer;
  if (!arten.length) return drin.length ? { ...leer, schliessen: offen.id } : leer;   // ohne Zuordnung ist nichts bewiesen : die Aufgabe bleibt
  const t = sammelText(arten, heute), anders = neu.length || bleiben.length !== drin.length || arten.some((a) => a.n !== (Number((drin.find((e) => e.faktId === a.faktId) || {}).anzahl) || 0));
  return anders ? { ...leer, aendern: { id: offen.id, ...t } } : leer;
}

/** Die geschlossene Aufgabe : der Verlauf sagt, dass kein Mensch sie geschlossen hat. */
export function sammelGeschlossen(t, ts) {
  return { ...t, status: "erledigt", updatedAt: ts, erledigtAm: ts, blockGrund: null, blockiertAm: null, nachweis: "Keiner der genannten Punkte ist mehr da.",
    statusVerlauf: [...arr(t.statusVerlauf), { von: t.status || "offen", nach: "erledigt", wer: "Automatisch", rolle: null, ts }] };
}
