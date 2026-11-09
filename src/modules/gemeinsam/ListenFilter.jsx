// ============================================================
//  09.11.2026 · LAUF 4, FUHRPARK-SUCHE (lot 2) — <ListenFilter>, LE FILTRE
//  LOCAL D'UN ÉCRAN DE LISTE. Même barre que la recherche du module
//  (`.fsearch-bar`), même grammaire (`useListenFilter`). Un seul par écran :
//  il filtre toutes les listes de l'écran.
//
//    <ListenFilter lf={lf} label="Fahrzeuge filtern" platzhalter="Kennzeichen, Modell, Fahrer …"
//      einheit={["Fahrzeug", "Fahrzeuge"]} Eingabe={LeseFeld} Knopf={LeseKnopf} />
//
//  `Eingabe` et `Knopf` : sous un `<fieldset disabled>` (lecture seule) un
//  `<input>` est gris ; l'écran passe alors ses propres échappements (le
//  filtre n'écrit rien). Par défaut : `input` et `button`.
//  Échap vide le filtre. Le compte « n von m » est un statut poli.
// ============================================================
import { useInsertionEffect } from "react";
import { tt } from "../../i18n.js";
import { stilEinsetzen } from "./modulSucheStil.js";

export default function ListenFilter({ lf, label, platzhalter, einheit = ["Eintrag", "Einträge"], Eingabe = "input", Knopf = "button" }) {
  useInsertionEffect(() => { stilEinsetzen(); }, []);
  if (!lf) return null;
  const leeren = () => lf.setQ("");
  const wort = (n) => tt(n === 1 ? einheit[0] : einheit[1]);
  return (
    <div className="fsearch lfilter no-print" data-listenfilter="">
      <div className="fsearch-bar" role="search" aria-label={label}>
        <span className="fsearch-ic" aria-hidden="true">🔍</span>
        <Eingabe className="lfilter-feld" aria-label={label} placeholder={platzhalter || tt("Filtern …")} title={platzhalter}
          value={lf.q} onChange={(e) => lf.setQ(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Escape" && lf.q) { e.preventDefault(); e.stopPropagation(); leeren(); } }} />
        {lf.aktiv && <span className="lfilter-n">{lf.treffer} / {lf.gesamt}</span>}
        {lf.aktiv && <Knopf {...(Knopf === "button" ? { type: "button" } : {})} className="fsearch-x" aria-label={tt("Filter leeren")} title={tt("Leeren")} onClick={leeren}>×</Knopf>}
      </div>
      <span className="msuche-sr" role="status" aria-live="polite">
        {lf.aktiv ? `${lf.treffer} ${tt("von")} ${lf.gesamt} ${wort(lf.gesamt)}` : ""}
      </span>
      {lf.aktiv && lf.treffer === 0 && <div className="hint lfilter-leer">{tt("Keine Treffer für")} „{String(lf.q).trim()}“</div>}
    </div>
  );
}
