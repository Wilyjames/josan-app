// ============================================================
//  UK-11 côté Verwaltung (reprise 19.11 de fa6e9e4230, train 41 ; audit M6 :
//  livré, jamais posé). Le départ d'un Mitarbeiter (mitarbeiterEntfernt) compte
//  aussi les lits GARDÉS (mois clos) que l'Unterkunft refuse de libérer
//  (`gesperrt`, déjà rendu par unterkunft/repository.js#mitarbeiterEntfernt).
//  Interrupteur NEUF, ÉTEINT : read_from["verwaltung:uk11_betten_gesperrt_1119"] = "an".
//  AUS (absent, autre valeur, carte illisible) : le compte rendu et le journal
//  exactement comme aujourd'hui (pas de champ `bettenGesperrt`).
//  Fiche : docs/schalter/verwaltung-uk11-betten-gesperrt-1119.md
// ============================================================
import { readFromKarte } from "../../lib/schalterKarte.js";

export const BETTEN_GESPERRT_SCHALTER = "verwaltung:uk11_betten_gesperrt_1119";
export function bettenGesperrtZaehlenAn() {
  try { return readFromKarte()[BETTEN_GESPERRT_SCHALTER] === "an"; } catch { return false; }
}
