// ============================================================
//  W4 · RECHTE-EINHEIT (27.10.2026) — A12 : LES MENUS DE PAIE SANS MONTANTS.
//
//  Coordination (Inhaber : « QM sieht alle Menüs », « ohne € », comme
//  l'Akte) : le QM ouvre Lohn, Lohn-Monat, Löhne et Lohn automatisch, mais
//  le serveur lui refuse les montants par personne (lohn.select,
//  lohn.betraege_lesen, taux). Sans phrase, l'écran paraît vide ou cassé.
//  Ce bandeau le DIT, en tête de l'écran, à quiconque n'a pas le droit des
//  montants. Pas de projection masquée de la paie en 3.2.
//  Fichier à part : App.jsx est cité par numéro de ligne (zeilenneutral).
// ============================================================
import { hatRecht } from "../../../lib/rechte.js";
import { saetzeLesbar } from "../../../lib/lohnsaetze.js";
import { siehtLohnJePerson } from "../../../lib/roles.js";
import { tt } from "../../../i18n.js";
import { NUR_SUIVI_ROLLEN } from "../rechte.js";
import "../lohnAutoZiele.css"; // M3.css-fuhrpark-kw 12.11 : flèches du mois ≥ 44 px (feuille chargée avec l'app, LohnBereich est pris)

export const LOHN_BETRAG_HINWEIS = "Beträge je Person nur für Lohn, Geschäftsführung und Administrator — diese Ansicht zeigt sie Ihnen nicht.";

/** 24.12.2026 — ce que l'écran montre vraiment, par les mêmes juges que lui. Sans les taux, aucun montant n'est calculé. « Lohn (automatisch) » (LohnBereich)
 *  ne cache rien à qui a ses onglets ; sa liste Büro et les autres écrans suivent « Verdienst je Person ». Rend "nein" | "ja" | "ohne_buero". */
function zeigtBetraege(drole, schirm) {
  if (!drole || !hatRecht("lohn.select", drole) || !saetzeLesbar(drole)) return "nein";
  if (siehtLohnJePerson(drole)) return "ja";
  return schirm === "lohnauto" && !NUR_SUIVI_ROLLEN.includes(drole) ? "ohne_buero" : "nein";
}

export default function LohnBetragHinweis({ drole, schirm = null }) {
  if (hatRecht("lohn.betraege_lesen", drole) && hatRecht("lohn.select", drole)) return null;
  const zeigt = zeigtBetraege(drole, schirm);
  if (schirm === "abrechnungen" && zeigt !== "nein") return null;   // « Lohnabrechnungen » : des fichiers, aucun montant ; la phrase « zeigt dir die Beträge » y serait fausse
  return (
    <div className="hint rf-lohn-betrag-hinweis" role="note" data-anker="lohn.betrag_hinweis" style={{ marginBottom: 10 }}>
      {zeigt === "nein" ? <>🔒 {tt(LOHN_BETRAG_HINWEIS)}</> : <>{tt("Diese Ansicht zeigt dir die Beträge je Person.")}{zeigt === "ohne_buero" ? ` ${tt("In der Liste unter „Büro“ steht dafür ein Strich.")}` : ""}</>}
    </div>
  );
}
