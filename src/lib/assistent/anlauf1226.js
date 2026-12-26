// Z2 26.12.2026 (Chef : « Wily und sein Motor müssen optimiert werden ») — DER ANLAUF.
// Wily kennt Tausende Satzregeln. Der Browser übersetzt jede erst, wenn sie zum ersten Mal gebraucht wird : alle zusammen beim ersten Satz, und so lange stand die Seite still.
// Jede große Liste meldet sich hier an (`anlauf(liste)` gibt sie unverändert zurück). Ist die Seite in Ruhe, werden die Regeln in kleinen Stücken vorbereitet. Kein Ergebnis ändert sich, nichts wird gelesen oder geschrieben.
import { anfaenge, stellen } from "./anfang1226.js";

const LISTEN = [];
/** Eine Liste (Felder, verschachtelte Listen, einfache Bündel) mit Regeln darin. `wer` : « ma » nur in der App des Mitarbeiters, « buero » nur im Büro. */
export const anlauf = (liste, wer = null) => { LISTEN.push([liste, wer]); return liste; };
const sammeln = (x, aus, tief = 0) => {
  if (x instanceof RegExp) aus.add(x); else if (Array.isArray(x)) for (const y of x) sammeln(y, aus, tief + 1);
  else if (x && typeof x === "object" && tief < 4) { const p = Object.getPrototypeOf(x); if (p === Object.prototype || p === null) for (const k of Object.keys(x)) sammeln(x[k], aus, tief + 1); }
  return aus;
};
/** Alle angemeldeten Regeln, jede einmal ; `wer` : nur die für ihn. */
export const regeln = (wer = null) => [...LISTEN.filter(([, w]) => !w || !wer || w === wer).reduce((a, [l]) => sammeln(l, a), new Set())];
/** Einmal an einem Wort. Der Stand der Regel (`lastIndex`) bleibt, wie er war. */
const bereit = (re) => { const i = re.lastIndex; re.lastIndex = 0; re.test("Wily"); re.lastIndex = i; };
/** Was zu tun ist, das Nützlichste zuerst : von jeder Regel lesen, womit sie beginnt (anfang1226.js) ; dann die Regeln, die jeden Satz prüfen, zweimal (beim ersten Mal liest der Browser sie, beim zweiten Mal übersetzt er sie).
 *  Die anderen werden nicht übersetzt : zu einem Satz kommen nur wenige von ihnen dran. */
const arbeit = (wer) => { const l = regeln(wer), offen = []; let i = 0, runde = 0, n = 0; return () => {
  if (i < l.length) { const re = l[i++]; if (!anfaenge(re) && !stellen(re)) offen.push(re); return true; }
  if (n >= offen.length) { n = 0; runde += 1; } if (runde > 1 || !offen.length) return false; bereit(offen[n++]); return true; }; };
export const STUECK_MS = 8, LANG_MS = 40, SPAETESTENS_MS = 150, TIPPT_MS = 600, WIEDER_MS = 120000, WARTEN_MS = 300, WARTEN_MAL = 100;
let laeuft = false, zuletzt = -Infinity, gelesen = 0;
/** In Ruhe vorbereiten, in Stücken : so lange, wie der Browser Ruhe meldet (höchstens LANG_MS). Am Telefon meldet er nach dem Öffnen lange keine : dann kommt nach SPAETESTENS_MS trotzdem ein Stück dran, beim Schreiben nach TIPPT_MS. Nach einer Weile wirft der Browser unbenutzte Regeln weg : der nächste Aufruf bereitet sie dann neu vor.
 *  `schritte` : danach die Leser (anlaufLeser1226.js), je Ruhe einer, jeder nur einmal, solange die Seite offen ist. `darf()` falsch (der Schirm ist zu) : hier hört es auf, der nächste Aufruf macht dort weiter ; « leicht » (jemand schreibt gerade) : nur die kleinen Schritte, zwischen zwei Buchstaben, die mit `schwer` warten ; « warte » (die Daten sind noch unterwegs) : kein Schritt wird verbraucht, höchstens WARTEN_MAL mal. → fertig (Versprechen) */
export function anlaufen({ wer = null, schritte = null, darf = () => true, ruhe = null, jetzt = () => performance.now() } = {}) {
  const neu = jetzt() - zuletzt >= WIEDER_MS; if (laeuft || (!neu && (!schritte || gelesen >= schritte.length))) return Promise.resolve(false);
  const w = typeof window === "undefined" ? null : window, frei = w && typeof w.requestIdleCallback === "function", bald = ruhe || (frei ? (f) => w.requestIdleCallback(f, { timeout: SPAETESTENS_MS }) : (f) => setTimeout(f, 16)), still = ruhe || (frei ? (f) => w.requestIdleCallback(f, { timeout: darf() === true ? SPAETESTENS_MS : TIPPT_MS }) : (f) => setTimeout(f, 60));
  laeuft = true;
  return new Promise((ok) => { let tun = null, warten = 0; const ende = (ganz) => { laeuft = false; ok(ganz); };
    const lesen = () => { if (!schritte || gelesen >= schritte.length) return ende(true); const d = darf(), spaeter = d === "warte" || (d === "leicht" && schritte[gelesen].schwer); if (spaeter && warten++ < WARTEN_MAL) return void setTimeout(() => still(lesen), WARTEN_MS); if (!d || spaeter) return ende(false); const f = schritte[gelesen++]; try { f(); } catch { /* gelesen wird erst, wenn ein Mensch schreibt */ } return still(lesen); };
    const stueck = (d) => { const lang = d && typeof d.timeRemaining === "function" ? (d.didTimeout ? LANG_MS : Math.min(LANG_MS, d.timeRemaining())) : 0, bis = jetzt() + Math.max(STUECK_MS, lang); let mehr = true;
      if (!tun) tun = arbeit(wer); else while (mehr && jetzt() < bis) { try { mehr = tun(); } catch { /* die nächste Regel */ } }
      if (mehr) bald(stueck); else { zuletzt = jetzt(); still(lesen); } };
    if (neu) bald(stueck); else still(lesen); });
}
