// ZWILLING NEU — SIND ALLE QUELLEN DIESER ÖFFNUNG DA ? (23.12.2026) Die App misst ihre Regeln, sobald eine Quelle kommt : erst sechs, dann dreizehn, dann zweiunddreißig.
// Mitten darin stand eine Zahl (« 19 offen »), die gleich darauf eine andere war. Ganz ist sie erst, wenn keine erste Lesung mehr unterwegs ist und die Rechnung ruht.
// Einmal ganz bleibt es für dieses Profil : eine spätere Lesung ändert die Zahl, sie nimmt sie nicht weg. Liest nur mit, was die App ohnehin fragt.
import { spaeterOffen } from "../../../lib/start1223/schlange.js";

/** So lange nach der letzten Antwort : die App hat sie gezeichnet und neu gemessen. */
export const RUHE_MS = 400;
/** Länger wartet die Zahl nicht auf eine Lesung, die nicht kommt (ohne Netz). */
export const LAENGSTENS_MS = 20000;
/** Speist keine Regel der Liste. */
const OHNE = /^(chat|notifications|smart|lehren|foto|zwilling|josan|planspiel)/;

let STAND = { wer: null, fertig: true };
/** Ohne Beobachter (Bank, Worker, andere Schirme) : nichts steht im Weg. */
export const quellenFertig = (profil) => STAND.wer !== profil || STAND.fertig;

/** Vor dem ersten Bild : ab jetzt wird gewartet (außer es war für dieses Profil schon ganz). */
export function quellenErwarten(profil) { if (STAND.wer !== profil) STAND = { wer: profil, fertig: false }; }
/** Ruft `dann` einmal, wenn keine erste Lesung mehr unterwegs ist und die Rechnung ruht (oder nach LAENGSTENS_MS). @returns stopp() */
export function ruheAbwarten(cache, dann, { jetzt = Date.now, offen = spaeterOffen, uhr = setTimeout, halt = clearTimeout, abStart = false } = {}) {   // abStart : auch der Anfang selbst ist eine Bewegung (ganz am Start fragt noch niemand etwas)
  const seit = jetzt(); let t = null, zu = false;
  const erste = () => cache.getAll().filter((q) => !OHNE.test(String(q.queryKey[0]))), letzte = (l) => l.reduce((m, q) => Math.max(m, q.state.dataUpdatedAt || 0, q.state.errorUpdatedAt || 0), 0);
  const sieh = () => {
    t = null; if (zu) return;
    const l = erste(), warte = l.some((q) => q.state.status === "pending" && q.state.fetchStatus !== "idle"), n = jetzt(), ruht = n - Math.max(letzte(l), abStart ? seit : 0);
    if (n - seit < LAENGSTENS_MS && (warte || ruht < RUHE_MS || offen())) { t = uhr(sieh, warte ? RUHE_MS : Math.max(50, RUHE_MS - ruht)); return; }
    zu = true; dann();
  };
  sieh();
  return () => { zu = true; if (t) halt(t); t = null; };
}
/** @returns stopp() ; `melden` einmal, sobald alles da ist. */
export function quellenBeobachten(profil, cache, melden, opt) {
  quellenErwarten(profil); if (STAND.fertig) return () => {};
  const st = STAND, halt = ruheAbwarten(cache, () => { if (st.fertig) return; st.fertig = true; melden(); }, opt);
  return () => { halt(); if (!st.fertig && STAND === st) STAND = { wer: null, fertig: true }; };
}
export function _quellenVergessen() { STAND = { wer: null, fertig: true }; }
