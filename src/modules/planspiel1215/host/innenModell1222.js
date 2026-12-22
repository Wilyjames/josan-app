// C2-PS-INTERIEURS-3 · 22.12.2026 — L'HÔTE des bâtiments dessinés (clé planspiel:innen_modell_1222, AUS : jamais chargé). Un lieu →
// { modell1222: le contrat rempli (lesen/innen/modell1222/_vertrag.js), ort1222: son nom et ses voisins, gestern1222: la vue d'hier } ;
// null = ce lieu n'a pas de bâtiment, ou rien n'est lisible : l'intérieur d'hier. LECTURE SEULE. L'Einsatzleitung a ses propres lectures.
import { einsatzleitungModell } from "../lesen/innen/modell1222/einsatzleitung.js";
import { nachbarn, ortSchluessel } from "../lesen/innen/modell1222/register.js";
import { einsatzModellLesen } from "./innenModellEinsatz1222.js";

export async function modell1222Lesen(e, quellen, opt) {
  if (e.domaene !== "profil" || e.ziel !== "einsatzleiter" || !opt.rechte.includes("plan")) return null;
  const m = einsatzleitungModell(await einsatzModellLesen(quellen, opt)); if (!m) return null;
  return { modell1222: m, ort1222: { schluessel: ortSchluessel(e.domaene, e.ziel), titel: "Einsatzleitung", ...nachbarn(e.domaene, e.ziel) }, gestern1222: e.domaene };
}
