// 25.12.2026 (FONCTIONS-2) — EINE FRAGE AUS DER STADT AN DAS FENSTER « WILY » (Lade.jsx). Was die Stadt selbst nicht weiß, führte bisher aus ihr hinaus,
// auf den Bildschirm « Wily », und die Frage lag dort ungesendet im Feld. Unter zwilling:stadt_stimme_1225 öffnet sich das Fenster über der Stadt und fragt.
// Nur im Speicher. Ist kein Fenster da (Profil ohne Wily, Plattform aus, noch nicht geladen), sagt `stadtFrageStellen` false : der Weg von vorher.
let frage = null, nr = 0, da = 0; const hoerer = new Set(), ruf = () => { for (const f of [...hoerer]) f(); };
export const stadtFrage = () => frage;
export const stadtFrageAbo = (f) => { hoerer.add(f); return () => { hoerer.delete(f); }; };
/** Das Fenster ist geladen und kann aufgehen ; rend le geste qui dit qu'il ne l'est plus. */
export function stadtFensterMelden() { let hier = true; da += 1; ruf(); return () => { if (!hier) return; hier = false; da -= 1; if (!da && frage) { frage = null; } ruf(); }; }
/** Kann das Fenster gerade aufgehen ? (zwilling:team_1225 zeigt « Auftrag an Wily » nur dann) */
export const stadtFensterDa = () => da > 0;
export function stadtFrageStellen(text, gesprochen = false) { const t = String(text || "").trim(); if (!da || !t) return false; frage = { text: t, gesprochen: gesprochen === true, t: (nr += 1) }; ruf(); return true; }
/** « Zurück zu Wily » (zwilling:vier_apps_1226) : das Fenster geht wieder auf seinem Gespräch auf, gefragt wird nichts. */
export function stadtFensterAuf() { if (!da) return false; frage = { text: "", gesprochen: false, t: (nr += 1) }; ruf(); return true; }
export function stadtFrageWeg() { if (!frage) return; frage = null; ruf(); }
