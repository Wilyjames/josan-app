// ============================================================
//  R8 / R13 (23.12.2026) — POURQUOI IL N'Y A PAS DE NOMBRE.
//  La prévision de la Deckung a besoin des Nachweise de chacun. Un profil qui n'y a pas droit comptait chaque personne
//  comme manquante (−33 là où la direction lit −5). Le nombre se tait, et l'écran dit la raison ; les droits ne changent pas.
//  `grund` : abdeckung4Wochen().grund, machbarkeitJeKw().grund ← medizinLage() (verwaltung/medizinUrteil.js).
// ============================================================
export const NICHT_LESBAR = Object.freeze({
  gesperrt: Object.freeze({ kurz: "nur für Einsatzleitung und Verwaltung", satz: "Die Deckung braucht Pflichtnachweise. Die sieht dein Profil nicht; Einsatzleitung und Verwaltung wissen es." }),
  laedt: Object.freeze({ kurz: "wird geladen …", satz: "Die Nachweise werden gerade geprüft." }),
  fehler: Object.freeze({ kurz: "nicht gemessen", satz: "Die Nachweise konnten nicht geprüft werden." }),
});
/** La raison d'un résultat sans nombre, ou null (alors l'écran garde sa phrase d'avant). */
export const nichtLesbar = (x) => { const n = (x && x.grund && NICHT_LESBAR[x.grund]) || null; return n && x.quelle && QUELLE_SATZ[x.quelle] ? { ...n, satz: QUELLE_SATZ[x.quelle] } : n; };
/** R24 : quelle source manque (bedarfsprognose().stand.fehlendeQuellen). */
const QUELLE_SATZ = Object.freeze({ stammdaten: "Die Stammdaten (Personen) sind nicht gelesen.", qualis: "Die Nachweise sind nicht geladen.", antraege: "Die Anträge sind nicht geladen.",
  verf: "Die Verfügbarkeiten sind nicht geladen.", schulungen: "Die Schulungen sind nicht geladen." });
/** « Nicht lesbar für dein Profil » : la même, en tête de phrase. */
export const gross = (s) => String(s || "").replace(/^./, (c) => c.toUpperCase());
