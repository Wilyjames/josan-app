// C2-PS-INTERIEURS-3 · 22.12.2026 — L'HÔTE des bâtiments dessinés (clé planspiel:innen_modell_1222, AUS : jamais chargé). Le modèle d'un lieu
// (celui d'aujourd'hui, entier) → le même avec `modell1222` (le contrat, lesen/innen/modell1222/_vertrag.js) et, dedans, `ort` : la clé du
// lieu, son nom, ses voisins. L'Einsatzleitung a ses propres lectures ; les autres lieux ont déjà reçu leur bâtiment de innenW1/W2/W3Modell1222.
// Pas de bâtiment, ou rien de lisible : le modèle reçu lui-même, donc l'intérieur d'hier. LECTURE SEULE.
import { einsatzleitungModell } from "../lesen/innen/modell1222/einsatzleitung.js";
import { ortVon } from "../lesen/innen/modell1222/uebernehmen.js";
import { einsatzModellLesen } from "./innenModellEinsatz1222.js";

export async function modell1222Fertig(e, modell, quellen, opt) {
  let M = modell.modell1222 || null;
  if (!M && e.domaene === "profil" && e.ziel === "einsatzleiter" && opt.rechte.includes("plan")) { M = einsatzleitungModell(await einsatzModellLesen(quellen, opt)); if (M) M = { ...M, titel: "Einsatzleitung" }; }
  if (!M || M.verweigert) return modell;
  return { ...modell, modell1222: { ...M, kw: M.kw || (modell.stand && modell.stand.kw) || opt.kw || null, ort: ortVon(e, M, modell.titel) } };
}
