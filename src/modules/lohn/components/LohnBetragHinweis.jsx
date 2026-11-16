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
import { tt } from "../../../i18n.js";
import "../lohnAutoZiele.css"; // M3.css-fuhrpark-kw 12.11 : flèches du mois ≥ 44 px (feuille chargée avec l'app, LohnBereich est pris)

export const LOHN_BETRAG_HINWEIS = "Beträge je Person nur für Lohn, Geschäftsführung und Administrator — diese Ansicht zeigt sie Ihnen nicht.";

export default function LohnBetragHinweis({ drole }) {
  if (hatRecht("lohn.betraege_lesen", drole) && hatRecht("lohn.select", drole)) return null;
  return (
    <div className="hint rf-lohn-betrag-hinweis" role="note" data-anker="lohn.betrag_hinweis" style={{ marginBottom: 10 }}>
      🔒 {tt(LOHN_BETRAG_HINWEIS)}
    </div>
  );
}
