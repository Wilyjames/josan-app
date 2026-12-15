// ============================================================
//  HOTFIX 15.12.2026 (REPRISE, lot H3) — « Deine Schritte nach Profil », clé client `hotfix:meine_schritte_v2_1215`.
//  Monté par MeinZwilling.jsx dans « Meine Schritte » (toutes les variantes), seulement sous la clé : AUS → null, rien.
//  Ce que la personne porte selon la répartition v2 (profilVerteilungV2.json), compté par profil ou par teile, les étapes
//  sans profil fixe (9 nicht_anwendbar : Lohn, vier Augen) comptées à part, jamais dans un total. Logique : ../meineSchritteV2.js. Affichage seul.
//  Classes des cartes Abläufe (la feuille du module) ; aucun style propre, aucun nom de personne.
// ============================================================
import { useState } from "react";
import { tt } from "../../../i18n.js";
import { meineSchritteSicht } from "../meineSchritteV2.js";

/** @param {{ drole?: string }} props  le profil de la personne connectée (verlaufAkteur().drole). */
export default function MeineSchritteV2({ drole = "" } = {}) {
  const [offen, setOffen] = useState(false);
  const s = meineSchritteSicht(drole);
  if (!s) return null;
  const zeilen = s.gf ? s.zeilen : s.eintraege;
  return (
    <section className="tb-ablauf" data-anker="mein-zwilling.schritte-v2" aria-label={tt("Deine Schritte nach Profil")}>
      <div className="tb-ablauf-kopf"><h3>{tt("Deine Schritte nach Profil")}</h3>
        <button type="button" className="tb-knopf" aria-expanded={offen} data-geste="ms2-details" onClick={() => setOffen(!offen)}>{tt(s.gf ? "Profile zeigen" : "Abläufe zeigen")}</button></div>
      <p className="tb-hinweis">{tt(s.satz)} {tt("Nach der Profil-Verteilung v2.")}</p>
      {offen ? <ul className="tb-ablauf-schritte">{zeilen.map((x) => <li key={x.key} className="tb-ablauf-schritt">{x.text}</li>)}</ul> : null}
    </section>
  );
}
