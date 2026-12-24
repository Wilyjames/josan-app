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
import { jumeauAn, kontoProfile } from "../../../lib/zwilling/katalogTor.js";   // ADAPT JUMEAU 16.12 (AUS : rien ne change)
import { verlaufAkteur } from "../../../lib/verlauf.js";
import { zwillingNeuAn } from "../../zwillingNeu/kern/schalter.js";   // Z0 23.12 : sous zwilling:nach_planspiel_1223, tout en bas de Mein Überblick (« Alle Funktionen und Abläufe »), fermé : son titre et son bouton, le texte seulement une fois ouvert (ordres du Chef, 23.12 22:27 et 24.12 ; AUS : comme hier)

// ADAPT JUMEAU : clé AN, tous les profils du compte (drole + droles de la session) ; AUS : le profil reçu, à l'octet
function profileVon(drole) {
  if (!jumeauAn()) return drole;
  let a = null;
  try { a = verlaufAkteur(); } catch { a = null; }
  const alle = kontoProfile(drole, a && a.drole === drole ? a.droles : []);
  return alle.length > 1 ? alle : drole;
}

/** @param {{ drole?: string }} props  le profil de la personne connectée (verlaufAkteur().drole). */
export default function MeineSchritteV2({ drole = "" } = {}) {
  const [offen, setOffen] = useState(false);
  const zu = zwillingNeuAn() && !offen, s = meineSchritteSicht(profileVon(drole));
  if (!s) return null;
  const zeilen = s.gf ? s.zeilen : s.eintraege;
  return (
    <section className="tb-ablauf" data-anker="mein-zwilling.schritte-v2" aria-label={tt("Deine Schritte nach Profil")}>
      <div className="tb-ablauf-kopf"><h3>{tt("Deine Schritte nach Profil")}</h3>
        <button type="button" className="tb-knopf" aria-expanded={offen} data-geste="ms2-details" onClick={() => setOffen(!offen)}>{tt(s.gf ? "Profile zeigen" : "Abläufe zeigen")}</button></div>
      {zu ? null : <p className="tb-hinweis">{tt(s.satz)} {tt(jumeauAn() ? "Nach den Abläufen aus dem Code." : "Nach der Profil-Verteilung v2.")}</p>}
      {offen ? <ul className="tb-ablauf-schritte">{zeilen.map((x) => <li key={x.key} className="tb-ablauf-schritt">{x.text}</li>)}</ul> : null}
    </section>
  );
}
