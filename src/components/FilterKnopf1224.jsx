// MA-TELEFON 24.12.2026 — au téléphone, une rangée de neuf filtres repoussait la liste de 1 000 px. Le champ « Suche » reste visible, les autres
//  s'ouvrent d'un doigt ; le bouton dit combien sont posés. Au bureau, rien ne change (CSS : styles/langeTexte1223.js ⑪).
import { tt } from "../i18n.js";

export default function FilterKnopf({ auf, setAuf, gesetzt = 0, anker }) {
  return (
    <button type="button" className="btn-ghost tel-filter-knopf no-print" aria-expanded={!!auf} data-anker={anker} onClick={() => setAuf(!auf)}>
      <span>{tt("Filter")}{gesetzt ? ` · ${gesetzt}` : ""}</span>
    </button>
  );
}
