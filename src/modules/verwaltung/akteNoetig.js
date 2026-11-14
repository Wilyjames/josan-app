import { DEMO } from "../../lib/storage.js";
import { hatRecht, rechteGeladen } from "../../lib/rechte.js";
import { verlaufAkteur } from "../../lib/akteurKarte.js";
import { perfSchalterAn, PERF_AKTE_RECHT_SCHALTER } from "../../lib/imLeerlauf.js";
// ============================================================
//  H7 (train 42) · K3 audit 04-13 — LE DÉMARRAGE DU SALARIÉ NE DEMANDE PLUS LA
//  PERSONALAKTE QU'IL N'A PAS LE DROIT DE LIRE.
//
//  `kv.uebersicht()` (modules/verwaltung/repository.js) lit la Personalakte à
//  chaque passage, en parallèle du reste. Pour un compte `mitarbeiter`, la base
//  ne rend rien — la politique juge cette lecture par `personal.akte_lesen` /
//  `personal.select` : c'est une requête perdue à chaque démarrage.
//
//  QUI POUSSE LA PORTE : l'ACTEUR DE SESSION, lu par `lib/akteurKarte.js` —
//  la même porte que `lib/torwache.js` (l.67), et sans tirer le journal. C'est
//  son `drole` qui est jugé, JAMAIS `hatRecht(name)` tout court : sans profil,
//  `hatRecht` juge `AKTUELL`, que rien dans src/ ne pose, donc il serait
//  toujours FAUX et fermerait la lecture à tout le monde (règle A2-droits-01,
//  banc src/__tests__/m2-a2-droits/a2-droits-01-adresse-ohne-profil.rouge.test.js).
//  Les AUTRES rôles du compte comptent aussi (`droles`) : le serveur juge sur
//  leur UNION (A03, lib/verlauf.js l.198).
//
//  LA PRUDENCE D'ABORD. On ne saute la lecture QUE quand on SAIT que le droit
//  manque : droits chargés ET un acteur de session avec son profil ET aucun des
//  deux droits, sous aucun de ses rôles. Hors session la garde SE TAIT et on lit
//  — exactement comme torwache rend `null` sans `drole`. Au démarrage, en
//  démonstration, droits pas encore arrivés, table fâchée : on lit COMME HIER.
//  Un doute fait lire. Jamais une donnée perdue pour gagner une requête.
//
//  Aucun droit n'est écrit ni inventé ici : la table vivante répond (`hatRecht`).
//  AUS (défaut) : on lit toujours, au bit près comme aujourd'hui.
//  Interrupteur : perf:akte_nur_mit_recht (docs/schalter/perf-akte-nur-mit-recht.md)
//  Banc : src/__tests__/perf-h7-1114/h7-boot-ma-sans-personalakte.test.js
// ============================================================
export function akteNoetig() {
  try {
    if (!perfSchalterAn(PERF_AKTE_RECHT_SCHALTER)) return true;   // AUS : la lecture d'avant
    if (DEMO || !rechteGeladen()) return true;
    const a = verlaufAkteur();
    const drole = a && a.drole ? String(a.drole).trim() : "";
    if (!drole) return true;   // hors session : on se tait, donc on lit
    const alle = [drole, ...(Array.isArray(a.droles) ? a.droles.map((d) => String(d).trim()).filter(Boolean) : [])];
    return alle.some((d) => hatRecht("personal.akte_lesen", d) || hatRecht("personal.select", d));
  } catch { return true; }
}
