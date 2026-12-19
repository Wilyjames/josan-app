// ============================================================
//  V2 · ANSCHLUSS · namenRest1219.js — HOTFIX UUID (19.12.2026, ordre COORD 08:03Z, relecture SELBST de I165 (b)).
//  Défaut : avec la clé fix:v2_namen_verdikt_1219 AN, namenSicht.namenErsetzen ne remplaçait un UUID que si l'état n'était PAS
//  lu (nichtGelesen). Un état lu mais vide ({} sans sd), ou un UUID absent de la table des noms, restait VISIBLE.
//  RÈGLE : aucun identifiant technique visible, nulle part. Tout UUID que la table ne résout pas est remplacé, que l'état soit
//  lu ou non, selon le contexte :
//    · id d'un objet de l'état chargé qui n'est pas une personne (véhicule, Zuordnung, logement, article, Antrag, document…)
//      → « ein Eintrag » ;
//    · UUID précédé, dans la même proposition, d'un mot d'objet (Fahrzeug, Unterkunft, Artikel, Antrag, Dokument…) → « ein Eintrag » ;
//    · sinon → « eine Person » (les seuls ids affichés comme nom sont ceux des personnes : anzeige = kuerzel || id).
//  PUR : aucune lecture hors de l'état déjà chargé, aucune horloge, aucun réseau, aucune paie. Aucun lookbehind (iOS 15).
//  Appelé par namenSicht.js (lignes existantes complétées), donc seulement clé fix:v2_namen_verdikt_1219 AN : AUS = octet.
// ============================================================
export const EIN_EINTRAG = "ein Eintrag";
const UUID = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/giu;
const WORT = /[\p{L}\p{N}_-]/u;   // = namenSicht.js WORT
const IST_UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/iu;
const DING_WORT = /(fahrzeug|kennzeichen|wagen|unterkunft|unterkünfte|zimmer|bett|haus|artikel|material|eintrag|antrag|dokument|datei|zuordnung|schulung|katalog|vorlage|vertretungsplan)[^\p{L}\p{N}.;!?]{0,3}$/iu;
/** Les parts de l'état qui portent des objets (jamais sd.mitarbeiter : ce sont des personnes). */
const DING_TEILE = ["fuhrpark", "material", "unterkuenfte", "katalog", "schulungen", "maDokumente", "dokumentTypen", "antraege"];

/** Les ids (minuscules) des objets non-personnes de l'état chargé ; toute erreur → ce qui a été lu jusque-là. */
export function dingeAus(stand) {
  const dinge = new Set();
  const nimm = (o) => { if (o && typeof o === "object" && typeof o.id === "string" && IST_UUID.test(o.id.trim())) dinge.add(o.id.trim().toLowerCase()); };
  const gehe = (v, tiefe) => {
    if (!v || typeof v !== "object" || tiefe > 2) return;
    if (Array.isArray(v)) { for (const x of v) { nimm(x); gehe(x, tiefe + 1); } return; }
    for (const k of Object.keys(v)) if (k !== "mitarbeiterId" && k !== "maId") gehe(v[k], tiefe + 1);
  };
  try { if (stand && typeof stand === "object") for (const t of DING_TEILE) gehe(stand[t], 0); } catch { /* ce qui est lu reste */ }
  return dinge;
}

/** Remplace chaque UUID restant d'un texte (déjà passé par la table des noms). Jamais d'id en sortie. */
export function restIdsErsetzen(text, dinge = null, person = "eine Person") {
  if (text == null) return text;
  const d = dinge instanceof Set ? dinge : new Set();
  return String(text).replace(UUID, (m, off, s) => {
    const vor = off > 0 ? s[off - 1] : "", nach = s[off + m.length] || "";
    if ((vor && WORT.test(vor)) || (nach && WORT.test(nach))) return m;   // morceau d'un mot plus long : pas un id (même règle que namenSicht)
    if (d.has(m.toLowerCase())) return EIN_EINTRAG;
    return DING_WORT.test(s.slice(Math.max(0, off - 28), off)) ? EIN_EINTRAG : person;
  });
}
