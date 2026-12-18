// ============================================================
//  V2 · QUELLEN · LOT H (version VUE) · umfang/modell.js — « Umfang: alle Baustellen / diese Baustellen » (§10.2).
//  Un filtre d'AFFICHAGE, jamais un droit : il s'applique APRÈS le filtre des droits (sicht.js) et ne fait que retirer des
//  lignes ; un chantier mémorisé que le profil ne voit plus est ignoré (jamais plus qu'aujourd'hui).
//  Mémoire : par PROFIL (drole), jamais par personne, dans la porte de stockage du navigateur déjà employée par la V2
//  (localStorage, try/catch : cf. ansicht/zwilling besuchSchluessel) ; aucune table, aucune migration.
//  Mitarbeiter (mitarbeiter, ma) et profil inconnu : aucun choix, rien de mémorisé (aucun lieu montré à un Mitarbeiter).
//  « Sites masqués » au sens des DROITS : hors lot (décision du Chef).
//  PUR : aucun import.
// ============================================================

export const UMFANG_ALLE = "alle Baustellen";
export const UMFANG_DIESE = "diese Baustellen";
const OHNE_WAHL = Object.freeze(["mitarbeiter", "ma"]);
const txt = (v) => (v == null ? "" : String(v)).trim();

/** Vrai si ce profil peut choisir un Umfang (profil du bureau connu). */
export const umfangErlaubt = (profil) => { const p = txt(profil); return !!p && !OHNE_WAHL.includes(p); };
/** La clé de stockage, par profil. */
export const umfangSchluessel = (profil) => `v2:lage_umfang_1218:${txt(profil)}`;

/** Lit le choix mémorisé → liste de chantiers ([] = alle). Illisible ou absent → []. */
export function umfangLesen(speicher, profil) {
  if (!umfangErlaubt(profil) || !speicher) return [];
  try {
    const roh = speicher.getItem(umfangSchluessel(profil));
    const w = roh ? JSON.parse(roh) : null;
    return w && Array.isArray(w.orte) ? [...new Set(w.orte.map(txt).filter(Boolean))].sort() : [];
  } catch { return []; }
}

/** Écrit le choix ([] = alle : la clé est retirée). Stockage indisponible : rien. Rend vrai si écrit. */
export function umfangSchreiben(speicher, profil, orte = []) {
  if (!umfangErlaubt(profil) || !speicher) return false;
  const liste = [...new Set((orte || []).map(txt).filter(Boolean))].sort();
  try {
    if (liste.length) speicher.setItem(umfangSchluessel(profil), JSON.stringify({ orte: liste }));
    else speicher.removeItem(umfangSchluessel(profil));
    return true;
  } catch { return false; }
}

/** Le choix effectif : seulement les chantiers encore visibles ; aucun → alle. */
export function umfangWirksam(gemerkt = [], sichtbar = []) {
  const s = new Set((sichtbar || []).map(String));
  const orte = (gemerkt || []).filter((o) => s.has(String(o)));
  return { alle: orte.length === 0, orte, ignoriert: (gemerkt || []).length - orte.length };
}

/** Applique le choix à une source de la Lage : une COPIE dont `verdikte` est filtrée (jamais une ligne de plus). */
export function umfangQuelle(quelle, wirksam) {
  if (!quelle || !wirksam || wirksam.alle || !Array.isArray(quelle.verdikte)) return quelle;
  const s = new Set(wirksam.orte);
  return { ...quelle, verdikte: quelle.verdikte.filter((v) => v && s.has(String(v.baustelle || "—"))) };
}

/** Le libellé de l'en-tête : « alle Baustellen » ou « diese Baustellen (n) ». */
export const umfangText = (wirksam) => (!wirksam || wirksam.alle ? UMFANG_ALLE : `${UMFANG_DIESE} (${wirksam.orte.length})`);

/** Bascule un chantier dans la liste. */
export function umfangUmschalten(orte = [], ort) {
  const o = String(ort);
  return orte.includes(o) ? orte.filter((x) => x !== o) : [...orte, o].sort();
}
