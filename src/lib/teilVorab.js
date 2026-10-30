// ============================================================
//  W2-k · 01-B6 (Audit 30.10.2026) — DIE TEILE DES MITARBEITERS STARTEN MIT DER ZEILE.
//
//  Befund (scripts/k4/boot-messung.mjs, mitarbeiter/390) : jede Lesung eines
//  geteilten Schlüssels (lib/kvEigen.js#EIGEN_SCHLUESSEL) lief für den MA in
//  ZWEI Wellen — erst die Zeile (die RLS gibt sie ihm leer zurück), DANACH
//  seine Projektion (`app_state_eigen_(viele_)lesen`). Beim Boot hängt die
//  Woche daran : GET plan:week:* 3281–3611 ms, dann die Teile 3631–3851 ms.
//
//  Hier steht nur der HINWEIS « dieses Konto liest Teile » (gelesenes Profil
//  `mitarbeiter`, lib/maStartVorladen.js). Mit ihm startet die Speicher-Tür
//  (supabase.js, get/getViele) die Projektion GLEICHZEITIG mit der Zeile.
//  Die ENTSCHEIDUNG bleibt die von heute, Wort für Wort : ist die Zeile da,
//  gilt die Zeile (auch für ein Profil mit mehr Leserecht, Rechte je Profil) ;
//  fehlt sie, gilt der Teil ; schlägt die Vorab-Lesung fehl, wird der Teil
//  wie bisher danach gelesen. Kein Recht, kein Schlüssel, kein Speicher.
//  Falscher Hinweis kostet nur eine überflüssige Lesung, nie einen Wert.
//  Bank : src/__tests__/k3-ma-teil-vorab.test.js
// ============================================================
let an = false;

/** Vom gelesenen Profil : liest dieses Konto geteilte Schlüssel als Teil ? */
export function teileVorabMelden(role) { an = role === "mitarbeiter"; return an; }

export function teileVorab() { return an; }

/** Startet `lies()` vorab, wenn der Hinweis steht ; nie eine unbehandelte Ablehnung. */
export function vorabStarten(lies) {
  if (!an) return null;
  return Promise.resolve().then(lies).then((v) => ({ v }), (e) => ({ e }));
}

/** Nimmt das Vorab-Ergebnis, sonst (keins, oder Fehler) liest es wie bisher danach. */
export async function vorabNehmen(vorab, lies) {
  if (vorab) { const r = await vorab; if (!r.e) return r.v; }
  return lies();
}

/** Für supabase.js#getViele : eine Lesung der Teile (`echt` = kvEigen.js#eigenVieleLesen), die für
 *  `liste` JETZT startet (mit den Zeilen). Gerufen mit `offen ⊆ liste` nimmt sie das Vorab-Ergebnis,
 *  sonst (kein Hinweis, andere Liste, Fehler) liest sie wie bisher. Gleiche Unterschrift wie `echt`. */
export function vorabLeser(echt, client, liste, opts) {
  const vorab = liste.length ? vorabStarten(() => echt(client, liste, opts)) : null;
  return (c, offen, o) => vorabNehmen(vorab && offen.every((k) => liste.includes(k)) ? vorab : null, () => echt(c, offen, o));
}
