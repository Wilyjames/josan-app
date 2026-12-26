// ============================================================
//  A5 · 26.12.2026 — ERST DIE LAGE, DANN DER REST (« l'app n'est pas utilisable », Chef, 25.12.).
//  Gemessen bei 400 kbit/s, erster Besuch im Büro (scripts/netz-schwach-1225) : in dem Augenblick, in dem die Lage ihren Code holt, holten
//  fünf Stücke, die sie nicht braucht, 2,4 MB mit (Scheine, Mein Zwilling, Ausnahmen der Stadt, Kraftstoff) ; die Lage kam erst nach 180 s.
//  `nachDerLage(fn)` : `fn` läuft, sobald die Lage ihre Zahlen zeigt, eins nach dem anderen (gibt `fn` ein Versprechen, wartet das nächste
//  darauf). Gezeigt = die Zahlen des Leitstands sind da (lageZeigt), oder ihr Kompass ist gelesen (Profile ohne Leitstand). Bleibt
//  beides aus (Lesung gescheitert) : STEHT_MS nach ihrem Erscheinen, an schwacher Leitung doppelt so lange, wie sie bis dahin gebraucht hat ;
//  mit festen 9 s kamen die 2,4 MB bei 400 kbit/s doch wieder mitten hinein (gemessen). Kommt die Lage gar nicht, geht es nach HOECHSTENS_MS trotzdem los : verschoben, nie weggelassen. Danach : sofort.
//  26.12., echte Karte der Produktion : die erste Seite ist « Start » von Wily, nicht die Lage. Sie galt als « andere Adresse » : 5 MB liefen neben Wilys Code (2,4 MB) her, das Feld kam nach 258 s.
//  Nicht weiter verschieben : fast jeder Schirm des Büros braucht geteilt-spaet. Gemessen (400 kbit/s) mit « erst, wenn der Mensch rollt » : der erste
//  Tipp auf Unterkunft wartete 48 s statt 34 s.
// ============================================================
import { useEffect, useState } from "react";

export const STEHT_MS = 9000, HOECHSTENS_MS = 240000;
const OHNE_SCHIRM = typeof window === "undefined";   // ohne Fenster (Bänke, Serverbild) wartet niemand
let offen = OHNE_SCHIRM, laeuft = false, uhr = 0, kappe = 0; const reihe = [];
async function weiter() {
  if (laeuft) return; laeuft = true;
  while (reihe.length) { try { await reihe.shift()(); } catch { /* ein Stück hält die anderen nicht auf */ } await new Promise((r) => setTimeout(r, 0)); }
  laeuft = false;
}
/** Die Lage zeigt ihre Zahlen. */
export function lageZeigt() { if (offen) return; offen = true; clearTimeout(uhr); clearTimeout(kappe); weiter(); }
const seitStart = () => { try { return performance.now(); } catch { return 0; } };
/** Die Lage ist auf dem Schirm (ihre Zahlen vielleicht noch nicht). `gebraucht` : ms von der Öffnung der Seite bis hierher. */
export function lageSteht(gebraucht = seitStart()) { if (!offen && !uhr) uhr = setTimeout(lageZeigt, Math.min(HOECHSTENS_MS, Math.max(STEHT_MS, 2 * gebraucht))); }
/** `fn` nach der Lage, an seiner Stelle in der Reihe ; gibt das Abbestellen zurück. */
export function nachDerLage(fn, { zuerst = false } = {}) {
  if (zuerst) reihe.unshift(fn); else reihe.push(fn); if (offen) weiter(); else if (!kappe) kappe = setTimeout(lageZeigt, HOECHSTENS_MS);
  return () => { const i = reihe.indexOf(fn); if (i >= 0) reihe.splice(i, 1); };
}
/** Die Seite öffnet auf dem ersten Schirm des Büros : der Lage oder « Start » von Wily (josan:wily_startseite_1224 ; dort steht gleich /assistent in der Adresse), oder auf « / », das dorthin führt.
 *  Auf jeder anderen Adresse gibt es nichts abzuwarten. Wilys Tor (wilyPlattform1224/index.js) meldet sich selbst mit lageZeigt, sobald sein Schirm steht oder verlassen wird. */
export const lageKommt = () => { try { return /^\/((lage|assistent)\/?)?$/.test(location.pathname); } catch { return true; } };
/** Dasselbe als Versprechen : `await ladenNachDerLage(() => import(…))`. */
export const ladenNachDerLage = (laden, wie) => new Promise((gut, schlecht) => { nachDerLage(() => Promise.resolve().then(laden).then(gut, schlecht), wie); });
/** Die erste Seite ist « Start » von Wily : sein Tor sagt es, noch bevor die App ihren ersten Schirm zeichnet (wilyStartVorab ; die Adresse sagt es erst danach). */
let wily = false; export const wilyKommt = () => { wily = true; };
export const wilyWartet = () => wily && !offen;
/** Hintergrund, der seine eigene Reihe hat und lange laufen darf : `await wilySteht()`, dann weiter ; niemand in der Reihe hier wartet auf ihn. */
export const wilySteht = () => (wilyWartet() ? ladenNachDerLage(() => null) : Promise.resolve());
/** Dasselbe für Hintergrund, der schon VOR der App fragt (Anmeldung, 12 s nach dem Laden) : da weiß noch niemand, ob Wily die erste Seite ist, und wilySteht hieß sofort los. `buero` : kein Mitarbeiter-Konto.
 *  Danach hinten an die Reihe : was schon wartet (die Schirme des Büros), kommt vorher. */
export const ersteSeiteSteht = (buero = true) => (buero && lageKommt() ? ladenNachDerLage(() => null).then(() => ladenNachDerLage(() => null)) : Promise.resolve());
/** Was die Lage selbst braucht (die berechneten Fälle), « Start » von Wily aber erst, wenn er steht : dann als Erstes. Sonst sofort. */
export const ladenNachWily = (laden) => (wilyWartet() ? ladenNachDerLage(laden, { zuerst: true }) : laden());
/** Für ein Stück IN Wilys Seite, das seine erste Antwort nicht braucht, aber die Schirme des Büros mitzieht : wahr, sobald Wily antworten kann ; ist er nicht die erste Seite, sofort. */
export function useNachWily() {
  const [da, setDa] = useState(() => !wilyWartet());
  useEffect(() => { if (da) return undefined; let lebt = true; wilySteht().then(() => { if (lebt) setDa(true); }); return () => { lebt = false; }; }, [da]);
  return da;
}
/** Für einen Schirm : wahr, sobald die Lage steht. `laden` : der Code, der vorher geholt wird (so kommt ein Stück nach dem anderen). */
export function useNachDerLage(laden = null, an = true, zuerst = false) {
  const [da, setDa] = useState(() => !an || offen);
  useEffect(() => (da ? undefined : nachDerLage(() => { setDa(true); return laden ? laden() : null; }, { zuerst })), [da, laden, zuerst]);
  return da || !an;
}
/** `zuerst` : eine Karte, deren Platz schon frei gehalten wird (PlatzHalter.jsx) ; hinter 3,4 MB späten Schirmen kam sie 35 s nach der Lage (1,6 Mbit/s, gemessen). */
export function NachDerLage({ children, laden = null, an = true, zuerst = false }) { return useNachDerLage(laden, an, zuerst) ? children : null; }
/** Für die Lage selbst : `fertig`, sobald ihre Zahlen auf dem Schirm sind. */
export function useLageSteht(fertig) { useEffect(() => { if (fertig) lageZeigt(); else lageSteht(); }, [fertig]); useEffect(() => () => lageZeigt(), []); }   // ein anderer Schirm ist offen : niemand wartet mehr auf sie
/** Nur für Bänke. */
export function _lageVergessen() { offen = false; wily = false; laeuft = false; reihe.length = 0; clearTimeout(uhr); clearTimeout(kappe); uhr = kappe = 0; }
