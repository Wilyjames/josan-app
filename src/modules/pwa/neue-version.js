// Registry of forms that currently contain an unfinished entry.
//
// Since the decision of 06.09.2026, this registry no longer delays a real
// Service Worker update: public/sw.js activates and reloads automatically.
// It remains useful for chunk-error fallbacks that happen before a new worker
// has taken control.

const laufende = new Set();
const hoerer = new Set();

function melde() {
  const laeuft = laufende.size > 0;
  for (const h of Array.from(hoerer)) {
    try { h(laeuft); } catch { /* one listener must not block the others */ }
  }
}

/** Register a screen with an unfinished entry. Returns its release function. */
export function eingabeBeginnt(id) {
  if (!id) return () => {};
  const vorher = laufende.size;
  laufende.add(id);
  if (laufende.size !== vorher) melde();
  return () => eingabeEndet(id);
}

/** Mark a registered entry as completed or abandoned. */
export function eingabeEndet(id) {
  if (laufende.delete(id)) melde();
}

export function eingabeLaeuft() {
  return laufende.size > 0;
}

/** M9 (04.12) : vrai si CETTE saisie est inscrite (ex. « plan:schreiben:<tag> » tant que la semaine attend ou vole). */
export function eingabeLaeuftFuer(id) {
  return !!id && laufende.has(id);
}

export function beobachteEingaben(fn) {
  if (typeof fn !== "function") return () => {};
  hoerer.add(fn);
  return () => { hoerer.delete(fn); };
}

/** Test-only reset of the in-memory registry. */
export function eingabenVergessen() {
  const hatte = laufende.size > 0;
  laufende.clear();
  if (hatte) melde();
}

/** A focused text field with a value counts as an unfinished entry. A SELECT
 *  does not: its choice is complete the moment it is made, and the week
 *  selector of the Wochenplan, always focused with a value after a change,
 *  held every chunk reload back (02.10.2026). */
export function eingabeImDom(dokument) {
  const d = dokument || (typeof document === "undefined" ? null : document);
  const el = d && d.activeElement;
  if (!el) return false;
  const tag = String(el.tagName || "").toUpperCase();
  if (el.isContentEditable) return String(el.textContent || "").trim() !== "";
  if (tag !== "INPUT" && tag !== "TEXTAREA") return false;
  const typ = String(el.type || "").toLowerCase();
  if (typ === "checkbox" || typ === "radio" || typ === "file" || typ === "submit" || typ === "button" || typ === "range" || typ === "color" || el.readOnly === true || el.disabled === true) return false;   // 11.11. rev-pwa : ein Regler/Farbwähler hat IMMER einen Wert, ein Feld nur zum Lesen nimmt keine Eingabe — sie hielten das Update, solange der Fokus blieb
  return String(el.value || "").trim() !== "";
}

// ============================================================
//  16.10.2026 · ORDRE DE PROPRIETAIRE — « l'application se déconnecte trop vite…
//  ça se déconnecte brutalement à cause d'un update ou de je ne sais quoi ».
//  La garde ne voyait que la SAISIE : un formulaire inscrit, ou un champ
//  texte en focus avec une valeur. Qui travaillait SANS taper — lire le
//  plan, ouvrir un tiroir, cocher, glisser — comptait « libre », et la page
//  se rechargeait sous ses doigts. Le travail, c'est l'ACTIVITÉ : tant que
//  la main a touché la page il y a moins de RUHE_MS, le rechargement
//  attend. L'update reste automatique (Wortlaut 371) : il part à la
//  première accalmie, jamais pendant le geste.
// ============================================================
export const RUHE_MS = 45_000;
let letzteAktivitaet = 0;
let bewacht = false;
let dateiWahlOffen = false;
let letzteDateiRueckkehr = 0;   // HOTFIX 13.11 MAJ-OUVERTURE
export function aktivitaetBewachen(ziel) {
  const w = ziel || (typeof window === "undefined" ? null : window);
  if (!w || bewacht) return;
  bewacht = true;
  const jetzt = () => { letzteAktivitaet = Date.now(); dateiWahlOffen = false; };
  for (const ev of ["pointerdown", "keydown", "touchstart", "wheel"])
    w.addEventListener(ev, jetzt, { passive: true, capture: true });
  // 11.11.2026 · MOD-PWA — DIE KAMERA IST AUCH ARBEIT. Wer ein Foto aufnimmt
  // oder eine Datei wählt, berührt die SEITE nicht mehr : nach RUHE_MS galt er
  // als « frei », die wartende neue Version lud die Seite hinter der Kamera
  // neu, und das Foto samt Formular war weg. Der Klick auf ein Dateifeld
  // öffnet die Wahl ; sie endet mit `change`/`cancel`, mit der Rückkehr ins
  // Fenster oder mit der nächsten Berührung (oben) — und die Uhr läuft neu an.
  const istDatei = (e) => { const t = e && e.target; return !!t && String(t.tagName || "").toUpperCase() === "INPUT" && String(t.type || "").toLowerCase() === "file"; };
  w.addEventListener("click", (e) => { if (istDatei(e)) dateiWahlOffen = true; }, { passive: true, capture: true });
  const zurueck = () => { if (dateiWahlOffen) { letzteDateiRueckkehr = Date.now(); jetzt(); } };   // HOTFIX 13.11 MAJ-OUVERTURE : die Rückkehr von der Kamera merkt sich die Zeit (saisieOhneHandLaeuft)
  for (const ev of ["change", "cancel"])
    w.addEventListener(ev, (e) => { if (istDatei(e)) zurueck(); }, { passive: true, capture: true });
  w.addEventListener("focus", (e) => { if (e && e.target === w) zurueck(); }, { passive: true, capture: true });
  w.addEventListener("input", (e) => { const t = e && e.target; if (t && e.isTrusted !== false && entwurfText(t) != null) getippt.set(t, Date.now()); }, { passive: true, capture: true });   // rev-pwa 2 (D1)
  const d = w.document;
  if (d && typeof d.addEventListener === "function")
    d.addEventListener("visibilitychange", () => { if (d.visibilityState === "visible") zurueck(); });
}
// 11.11.2026 · rev-pwa 2 — D1 TRANCHÉ : ein Feld, in das die HAND getippt hat und das sie dann verließ (Fokus
// woanders, Wert noch da), hält das Update ENTWURF_MS ab dem letzten Tastendruck — vorher lud die Seite nach
// 45 s Ruhe neu und der Text war weg. Gedeckelt, damit ein liegengebliebenes Suchfeld das Update nie einfriert.
export const ENTWURF_MS = 10 * 60_000;
const getippt = new Map();
function entwurfText(el) {
  if (el.isContentEditable) return String(el.textContent || "");
  const tag = String(el.tagName || "").toUpperCase(), typ = String(el.type || "").toLowerCase();
  if (tag === "TEXTAREA" || (tag === "INPUT" && ["", "text", "number", "email", "tel", "url", "date", "time", "datetime-local", "month", "week", "password"].includes(typ))) return String(el.value || "");
  return null;
}
export function entwurfLiegt(now = Date.now()) {
  for (const [el, t] of Array.from(getippt)) {
    if (el.isConnected === false || !(now - t < ENTWURF_MS)) { getippt.delete(el); continue; }
    if (String(entwurfText(el) || "").trim() !== "") return true;
  }
  return false;
}
/** Vrai tant qu'une prise de photo / un choix de fichier est ouvert. */
export function dateiWahlLaeuft() { return dateiWahlOffen; }
export function handWarGeradeDa(now = Date.now()) {
  return letzteAktivitaet > 0 && now - letzteAktivitaet < RUHE_MS;
}
/** Test-only reset of the activity memory. */
export function aktivitaetVergessen() { letzteAktivitaet = 0; dateiWahlOffen = false; getippt.clear(); letzteDateiRueckkehr = 0; }

// ============================================================
//  13.11.2026 · MAJ-OUVERTURE (Inhaber : « un update doit directement toucher
//  l'app »). GEMESSEN : beim Öffnen/Zurückkehren hält `handWarGeradeDa` jedes
//  Update — der erste Fingertipp nach der Rückkehr setzt die 45-s-Uhr, wer die
//  App benutzt, hat nie 45 s Ruhe, die alte Fassung blieb stundenlang. Im
//  AUGENBLICK des Öffnens/Zurückkehrens zählt nur ECHTE Arbeit : ein Feld mit
//  Fokus, eine laufende Eingabe, ein getippter Entwurf, eine offene oder eben
//  beendete Datei-/Kamerawahl. Die Hand allein hält dort nicht.
// ============================================================
export function saisieOhneHandLaeuft(dokument, now = Date.now()) {
  return eingabeLaeuft() || eingabeImDom(dokument) || dateiWahlOffen || entwurfLiegt(now)
    || (letzteDateiRueckkehr > 0 && now - letzteDateiRueckkehr < RUHE_MS);
}
export function saisieLaeuftIrgendwo(dokument, opt) {
  if (opt && opt.ohneHand) return saisieOhneHandLaeuft(dokument);   // MAJ-OUVERTURE : der Augenblick des Öffnens/Zurückkehrens
  return eingabeLaeuft() || eingabeImDom(dokument) || handWarGeradeDa() || dateiWahlOffen || entwurfLiegt();
}
