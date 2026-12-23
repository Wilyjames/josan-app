// C2-PS-INTERIEURS-3 · 22.12.2026 — QUI A UN BÂTIMENT DESSINÉ (clé planspiel:innen_modell_1222). Un domaine = un fichier domaenen/<domaene>.js
// qui exporte `modell` : il est trouvé tout seul, personne n'écrit ici pour l'ajouter. Le registre ne dit que le voisinage dans la ville
// (d'où l'on vient, où l'on sort) ; sans ligne, le bâtiment n'a pas de voisin nommé.
const DATEIEN = import.meta.glob("./domaenen/*.js");
const N = (titel, ziel) => Object.freeze({ titel, ziel });
/** La sortie d'un bâtiment mène au suivant, dans l'ordre de la chaîne de l'heure. */
export const NACHBARN = Object.freeze({
  "profil:einsatzleiter": { von: N("Projekte", "innen:projekte"), nach: N("Berichte und Nachweise", "innen:berichte") },
  wochenplan: { von: N("Projekte", "innen:projekte"), nach: N("Berichte und Nachweise", "innen:berichte") },
  projekte: { von: null, nach: N("Einsatzleitung", "profil:einsatzleiter") },
  berichte: { von: N("Einsatzleitung", "profil:einsatzleiter"), nach: N("Finanzen", "innen:finanzen") },
  fahrgemeinschaft: { von: N("Fuhrpark", "innen:fuhrpark"), nach: N("Einsatzleitung", "profil:einsatzleiter") },
  fuhrpark: { von: null, nach: N("Fahrgemeinschaft", "innen:fahrgemeinschaft") },
  unterkunft: { von: null, nach: N("Einsatzleitung", "profil:einsatzleiter") },
  material: { von: null, nach: N("Einsatzleitung", "profil:einsatzleiter") },
  antraege: { von: null, nach: N("Einsatzleitung", "profil:einsatzleiter") },
  kommunikation: { von: N("Anträge", "innen:antraege"), nach: N("Signale", "innen:signale") },   // AU-4.2j : le bâtiment Anträge n'est pas un lieu de la ville, on y entre par ici
});
export const ortSchluessel = (domaene, ziel = null) => (domaene === "profil" ? `profil:${ziel}` : domaene);
export const nachbarn = (domaene, ziel) => NACHBARN[ortSchluessel(domaene, ziel)] || { von: null, nach: null };
/** Le module d'un domaine, ou null s'il n'a pas (encore) de bâtiment. */
export async function domaeneLaden(name) {
  const f = DATEIEN[`./domaenen/${name}.js`]; if (!f || String(name).startsWith("_")) return null;
  const m = await f(); return typeof m.modell === "function" ? m : null;
}
