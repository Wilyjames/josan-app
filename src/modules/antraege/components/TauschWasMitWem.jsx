// MA-TELEFON 23.12.2026 (vu par A1) — « Meine Tauschanträge » : la carte ne disait ni la Schicht ni le collègue ; deux demandes
// ouvertes se ressemblaient. La Schicht est celle gardée au dépôt (schichtRef.label), le nom vient de la liste du personnel.
import { tt } from "../../../i18n.js";
export default function TauschWasMitWem({ a, mitarbeiter }) {
  if (!a || a.typ !== "tausch") return null;
  const id = a.zielMitarbeiterId, ziel = id ? (Array.isArray(mitarbeiter) ? mitarbeiter : []).find((m) => m && m.id === id) : null;
  const was = a.schichtRef && a.schichtRef.label, wem = ziel ? ziel.name : id ? tt("Name nicht geladen") : "";
  if (!was && !wem) return null;
  return <div className="kf-item-g" data-anker="ma-tausch-was-mit-wem">{was && <b>{was}</b>}{was && wem ? " · " : ""}{wem && <>{tt("mit")} {wem}</>}</div>;
}
