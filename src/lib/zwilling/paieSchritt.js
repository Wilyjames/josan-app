// ============================================================
//  ZWILLING · LA CLASSE PAR ÉTAPE, LUE AU SERVEUR (M10, 04.12, lot T14 ; clé serveur netz:paie_schritt_1204).
//  netz_paie_schritt_klassen() (20261204200300 ⑥, Leitung) rend, pour chaque étape vivante, la classe EFFECTIVE du juge du
//  serveur (frei, paie, geld, kunde, plan, person, signatur, irreversibel, extra, neu) et son plafond. Sous la clé AN, les
//  gardes du client (zwillingLernen, entlastung) jugent avec CETTE classe — comme le moteur —, au lieu de leurs listes
//  statiques. Réponse { aus: true }, une erreur, une forme inconnue : null → le client d'hier, à l'octet.
//  PUR : ni React, ni I/O. Aucun nom, aucune donnée de paie.
// ============================================================
const istObj = (x) => !!x && typeof x === "object" && !Array.isArray(x);
const KLASSEN = new Set(["frei", "paie", "geld", "kunde", "plan", "person", "signatur", "irreversibel", "extra", "neu"]);

/** La réponse de netz_paie_schritt_klassen → Map « ablauf#nr » → { klasse, deckel, ganz } ; null si AUS / illisible. */
export function schrittKlassenVon(antwort) {
  if (!istObj(antwort) || antwort.an !== true || !Array.isArray(antwort.schritte)) return null;
  const m = new Map();
  for (const s of antwort.schritte) {
    if (!istObj(s) || typeof s.ablauf_id !== "string" || !Number.isInteger(s.nr) || !KLASSEN.has(s.klasse)) continue;
    m.set(`${s.ablauf_id}#${s.nr}`, { klasse: s.klasse, deckel: Number.isInteger(s.deckel) ? s.deckel : 1, ganz: s.ganz === true });
  }
  return m;
}

/** La classe du serveur en garde-fous du client (le vocabulaire de katalog.js : paie, geld, person, signatur, kunde,
 *  unumkehrbar, plan) : « frei » = aucun ; « extra », « neu » = une garde (le client ne touche pas) ; null si l'étape manque. */
export function schutzAusKlasse(klassen, ablaufId, nr) {
  if (!(klassen instanceof Map)) return null;
  const e = klassen.get(`${ablaufId}#${nr}`);
  if (!e) return null;
  if (e.klasse === "frei") return [];
  return [e.klasse === "irreversibel" ? "unumkehrbar" : e.klasse];
}
