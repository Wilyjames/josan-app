// ============================================================
//  HOTFIX 20.12. · fix:regler_ketten_einzeln_1220 (ordres n°68, n°72, n°73 ; ORDRE DU CHEF : Projekte n'est jamais automatisé).
//  Le serveur pose la Stufe d'une Kette ENTIÈRE, membres compris (zwilling_kette_stufe_setzen), sans garde pour Projekte.
//  Ce fichier est la garde côté client des appelants HORS du Steuerpult du Planspiel : l'écran « Ketten » du Regler (KettenRegler.jsx)
//  et la porte `kette` de pultPorten.js. Une Kette qui compte au moins un Ablauf (hors paie) du Bereich Projekte n'est jamais posée en bloc ;
//  ses Abläufe se règlent un par un (zwilling_ablauf_stufe_setzen), ce que cette garde ne touche pas.
//  Le Bereich se lit dans le fichier généré du Steuerpult (pupitre.gen.json), même règle que host/pupitre/motor.js#istProjekteAblauf :
//  un Ablauf inconnu compte comme Projekte (fermé par défaut). Clé absente, illisible ou ≠ "an" = AUS : rien ne change, à l'octet.
//  Fiche : docs/schalter/fix-regler-ketten-einzeln-1220.md. PUR : ni React, ni réseau.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { pupitreGen } from "../../planspiel1215/lesen/katalogD1Schalter1222.js";   // fix:planspiel_katalog_d1_1222 (AUS) : le pupitre d'hier, à l'octet ; AN : D1 réassemblé

export const KETTE_EINZELN_SCHALTER = "fix:regler_ketten_einzeln_1220";
export const KETTE_EINZELN_TEXT = "Enthält Projekte-Abläufe: einzeln einstellen";
const BEREICH = "projekte";   // = PROJEKTE_DOMAENE (host/pupitre/regeln.js), recopié pour ne rien importer du Planspiel hors du fichier généré

/** La clé, lue comme toutes les autres (read_from). Seul « an » allume. */
export function ketteEinzelnAn(an = schalterAn) {
  try { return an(KETTE_EINZELN_SCHALTER) === true; } catch { return false; }
}

/** Un Ablauf est de Projekte d'après GEN ; inconnu de GEN = Projekte (même règle que motor.js#istProjekteAblauf). */
export function istProjekteAblauf(id, gen = pupitreGen()) {
  const a = gen && gen.ablaeufe && typeof gen.ablaeufe === "object" && Object.prototype.hasOwnProperty.call(gen.ablaeufe, id) ? gen.ablaeufe[id] : null;
  return !(a && typeof a === "object" && typeof a.d === "string" && a.d !== BEREICH);
}

/** Les membres d'une Kette (hors paie, le serveur ne les règle pas) : au moins un de Projekte ? */
export function ketteHatProjekte(glieder, gen = pupitreGen()) {
  if (!Array.isArray(glieder)) return true;   // Kette illisible : fermée
  return glieder.some((g) => !(g && g.paie) && istProjekteAblauf(g && g.id, gen));
}

/** Clé AN : cette Kette (par son id) est-elle interdite en bloc ? Une Kette inconnue du catalogue est fermée. */
export function ketteGesperrt(id, ketten, gen = pupitreGen()) {   // `ketten` : le catalogue (ketten.gen.js), donné par l'appelant ; absent = tout fermé
  const g = ketten && Object.prototype.hasOwnProperty.call(ketten, id) ? ketten[id] : null;
  return ketteHatProjekte(g, gen);
}

/**
 * TOUT appel de la porte « Kette » passe ici. Clé AN et Kette gesperrt : { fehler: true, code: "einzeln" }, la porte n'est PAS appelée.
 * Clé AUS : la porte, telle quelle (même valeur de retour, même appel).
 */
export function ketteSetzenGeschuetzt(porte, kette, args, { gate = ketteEinzelnAn, ketten = null, gen = pupitreGen() } = {}) {
  if (gate() === true && ketteGesperrt(kette, ketten, gen)) return Promise.resolve({ fehler: true, code: "einzeln" });
  return porte(args);
}
