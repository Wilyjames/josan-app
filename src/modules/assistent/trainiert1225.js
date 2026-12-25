// ============================================================
//  DER PLATZ DES TRAINIERTEN LESERS (S1, 25.12.2026 ; Schlüssel `josan:wily_trainiert_1225`, aus = kein Laden, kein Aufruf, der Schirm wie heute).
//
//  Er kommt nach allen genauen Regeln und vor « Das habe ich nicht verstanden ». Er antwortet nie selbst : er sagt nur, wie der Satz in Schriftdeutsch
//  heißen könnte. Jede Lesart geht danach durch dieselben Türen wie ein getippter Satz : Rechte des Profils, Wache der Karten, « Ja » vor dem Schreiben.
//   ① Eine Zahl, ein Name, ein Ort, die nicht im Satz stehen : die Lesart fällt.
//   ② Eine Lesart, die Wily selbst nicht liest, fällt.
//   ③ Die sichere Lesart ist für das Profil verboten : Wily sagt das, keine zweite antwortet an ihrer Stelle.
//   ④ Sicher : sie gilt, und « Verstanden als » steht darüber. Weniger sicher : « Meinst du … oder … ? » mit Knöpfen.
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";
import { schriftdeutsch } from "./voll1224/klartextWorte.js";

export const TRAINIERT_SCHALTER = "josan:wily_trainiert_1225";
export const trainiertAn = () => { try { return schalterAn(TRAINIERT_SCHALTER) === true; } catch { return false; } };
/** Ab hier gilt die beste allein ; ab hier wird sie angeboten. Der Leser darf eigene Werte mitbringen (`SCHWELLEN`). */
const SCHWELLEN = Object.freeze({ gilt: 0.8, abstand: 0.15, knopf: 0.3 });
let leser = null, laedt = null;
/** Lädt den Leser samt Gewichten einmal, nur wenn der Schlüssel an ist. Eine Panne schweigt : Wily antwortet wie ohne ihn. */
export function trainiertLaden() {
  if (!trainiertAn()) return Promise.resolve(null);
  laedt = laedt || import("../../lib/assistent/trainiert/leser1225.js").then(async (m) => { if (typeof m.laden === "function") await m.laden(); leser = m; return m; }).catch(() => { laedt = null; return null; });
  return laedt;
}
/** Nur für Prüfungen. */
export const leserSetzen = (m) => { leser = m; laedt = null; };

const klein = (x) => String(x || "").toLowerCase(), zahlenIn = (x) => String(x).match(/\d+/gu) || [];
const teile = (n) => klein(n).split(/[^\p{L}\p{N}]+/u).filter((w) => w.length > 2);
/** ① Nichts erfunden : jede Zahl steht im Satz (auch als Wort : « fünfe », « übermorgen »), von jedem Namen steht ein Teil darin. */
export function nichtsErfunden(lesart, roh, { woerter = null, jetzt = new Date() } = {}) {
  const quelle = `${klein(roh)} ${klein(schriftdeutsch(roh, jetzt))}`, da = new Set(zahlenIn(quelle).map(Number)), l = klein(lesart);
  if (zahlenIn(lesart).some((z) => !da.has(Number(z)))) return false;
  const W = woerter || {}, namen = [...(W.personen || []), ...(W.baustellen || []), ...(W.kunden || [])].filter(Boolean);
  return !namen.some((n) => l.includes(klein(n)) && !teile(n).some((t) => quelle.includes(t)));
}

/** Die Lesarten für einen Satz, den niemand las : `{ satz }`, `{ auswahl: [ … ] }` oder `null`. `lies(satz)` → "ja" | "recht" | null (die Türen des Schirms). */
export function trainiertLesen(roh, { drole = null, jetzt = new Date(), woerter = null, lies }) {
  if (!trainiertAn() || typeof lies !== "function") return null; if (!leser) { trainiertLaden(); return null; }   // noch nicht da : beim nächsten Satz
  let l; try { l = leser.trainiert(String(roh), { drole, jetzt }); } catch { return null; }
  const S = { ...SCHWELLEN, ...(leser.SCHWELLEN || {}) }, gesehen = new Set([klein(roh)]);
  const gut = (Array.isArray(l) ? l : []).slice(0, 3).filter((x) => x && x.satz && x.sicher >= S.knopf && nichtsErfunden(x.satz, roh, { woerter, jetzt })).filter((x) => !gesehen.has(klein(x.satz)) && gesehen.add(klein(x.satz))).map((x) => ({ ...x, tuer: lies(x.satz) })).filter((x) => x.tuer);
  if (!gut.length) return null; const [a, b] = gut;
  if (a.sicher >= S.gilt && (!b || a.sicher - b.sicher >= S.abstand)) return { satz: a.satz };
  if (a.tuer === "recht" && gut.every((x) => x.tuer === "recht")) return { satz: a.satz };
  return { auswahl: gut.filter((x) => x.tuer === "ja").map((x) => x.satz) };
}
