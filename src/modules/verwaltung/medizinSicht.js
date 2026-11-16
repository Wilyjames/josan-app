// ============================================================
//  27.10.2026 · r33 — LE MASQUE QM1 ÉTAIT ÉCRIT, ET BRANCHÉ NULLE PART.
//
//  `medizinmaske.js` (QM1, 01.10.2026) dit exactement ce qu'il faut cacher :
//  le NOM d'une visite médicale posé à côté du nom d'une personne. Mais aucun
//  écran ne l'appelait. Mesuré au navigateur sous le profil
//  Qualitätsmanagement, « Dokumente & Befähigungen » : la matrice montrait
//  « 🔒 G25-Untersuchung … », « 🔒 Bahnarzt-Untersuchung » en colonnes, une
//  ligne par homme avec sa date — une donnée de santé par personne nommée,
//  pour un profil qui, par décision du Inhaber, voit tout SANS la santé.
//
//  QUI REÇOIT LE MASQUE : qui ne porte PAS `personal.gesundheit_lesen`
//  (role_permissions, lu par `hatRecht` — la seule source). Le repli, tant
//  que la table n'est pas lue, est la liste de la migration 040770 :
//  Administrator, Geschäftsführung, Verwaltung. Un profil inconnu ou vide est
//  masqué : se tromper ici coûte une donnée de santé, pas un affichage.
//
//  CE QUI CHANGE : le nom des types de catégorie médicale devient
//  « Pflichtuntersuchung » pour tout l'écran (matrice, radars, Kasten,
//  registre). La DATE reste — c'est elle dont le QM a besoin (concept §19).
//  Les identifiants restent : l'écran ne fait que lire, et ce profil n'a pas
//  l'écriture de la Verwaltung (la garde d'écriture refuse avant toute
//  écriture).
//
//  STABLE PAR RÉFÉRENCE : la même liste de types rend la même liste masquée.
//  L'écran met ses calculs sous `useMemo([vw.dokumentTypen])` ; une liste
//  neuve à chaque rendu les relancerait tous, à chaque rendu.
// ============================================================
import { hatRecht } from "../../lib/rechte.js";
import { istMedizinisch, DOKUMENT_KATEGORIEN } from "./logic.js";
import { MEDIZIN_MASKE_TEXT } from "./medizinmaske.js"; import { merkeOriginal } from "./medizinOriginal.js";   // AV-08

export const GESUNDHEIT_REPLI = Object.freeze(["master", "chefin", "verwaltung"]);

/** Ce profil lit-il les données de santé en clair ? */
export function liestGesundheit(drole) {
  const d = String(drole || "").trim();
  return !!d && hatRecht("personal.gesundheit_lesen", d, GESUNDHEIT_REPLI);
}

const sensibel = (kat) => !kat || !DOKUMENT_KATEGORIEN.includes(kat) || istMedizinisch(kat);

const CACHE = new WeakMap();
/** La liste des types, noms médicaux remplacés — même entrée, même sortie. */
export function typenMaskiert(typen) {
  if (!Array.isArray(typen)) return typen;
  let aus = CACHE.get(typen);
  if (!aus) {
    aus = typen.map((t) => (t && sensibel(t.kategorie)
      ? merkeOriginal({ ...t, name: MEDIZIN_MASKE_TEXT, maskiert: true }, t) : t));
    CACHE.set(typen, aus);
  }
  return aus;
}

/** La vue Verwaltung telle que ce profil a le droit de la lire. */
export function medizinSicht(vw, drole) {
  if (!vw || liestGesundheit(drole)) return vw;
  return { ...vw, dokumentTypen: typenMaskiert(vw.dokumentTypen) };
}

// ============================================================
//  r33 · Etappe 3 (Koordinator, Befund 2) — « Medizin. Unterlagen » PRÜFT
//  SELBST. Der Menüpunkt hing nur an der Menü-Liste des Profils (role
//  menu.medizinisch). Wird `personal.gesundheit_lesen` einem Profil entzogen
//  (z. B. der Verwaltung über role_permissions), blieb der Punkt stehen und
//  der Reiter öffnete — die Dateien sperrte erst der Server (040700). Jetzt
//  zeigt der Reiter selbst ohne das Recht nur einen Hinweis. Der Menüpunkt
//  bleibt (Inhaber 3.2 : QM sieht alle Menüs lesend, rollen-16-pglite). Keine Rechte-Änderung: dasselbe hatRecht, dieselbe Saat.
// ============================================================
export const MEDIZIN_GESPERRT_TEXT = "Medizinische Unterlagen sind nur mit dem Recht „Gesundheitsdaten lesen“ sichtbar.";
