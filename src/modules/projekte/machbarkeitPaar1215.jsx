// ============================================================
//  HOTFIX 15.12 — clé `hotfix:machbarkeit_paar_1215` (lib/zwilling/paar1215.js). Machbarkeit :
//   · `UkNaechte1215` — le logement nuit par nuit : réservations, occupants, lits face aux personnes, nuits manquantes,
//     arrivée et départ ;
//   · `MaterialDoppelt1215` — à la saisie, les lignes de matériel en double, et la fusion proposée AVANT la validation.
//  N'est rendu que sous la clé (la ligne porte `naechte1215`, ou l'écran appelle `paarAn()`) : AUS, jamais.
// ============================================================
import { tt } from "../../i18n.js";
import { anzeigeTag } from "../../lib/dates.js";
import { doppelteMaterialZeilen, materialZusammenfuehren } from "../../lib/zwilling/paar1215.js";

export function UkNaechte1215({ z }) {
  const n = z && Array.isArray(z.naechte1215) ? z.naechte1215 : null;
  if (!n) return null;
  return (
    <div className="kf-liste" data-anker="machbarkeit.unterkunft-naechte">
      <div><b>{z.gedeckteNaechte} {tt("von")} {z.naechteGesamt} {tt("Nächten gebucht")}</b>
        {z.fehlendeNaechte.length ? <> · <span className="kf-chip rot">{z.fehlendeNaechte.length} {tt(z.fehlendeNaechte.length === 1 ? "Nacht offen" : "Nächte offen")}</span></> : null}</div>
      <div>{tt("Anreise")} {anzeigeTag(z.anreise.iso)}: {tt(z.anreise.gedeckt ? "gebucht" : "nicht gebucht")}</div>
      <div>{tt("Abreise")} {anzeigeTag(z.abreise.iso)}: {tt(z.abreise.gedeckt ? "gebucht" : "nicht gebucht")}</div>
      {n.map((x) => (
        <div key={x.iso} data-anker="machbarkeit.unterkunft-nacht">
          {anzeigeTag(x.iso)}: {x.gedeckt
            ? <>{x.betten} {tt(x.betten === 1 ? "Bett" : "Betten")} {tt("für")} {x.benoetigt} {tt(x.benoetigt === 1 ? "Person" : "Personen")}{x.belegt.length ? ` (${x.belegt.join(", ")})` : ""}{x.zugeordnet != null ? ` · ${tt("namentlich zugeordnet")}: ${x.zugeordnet}` : ""}{x.doppelt ? x.doppelt.map((d) => ` · ${tt("ein Bett, mehrere Namen")}: ${d.join(", ")}`).join("") : ""}</>
            : <span className="kf-chip rot">{tt("nicht gebucht")}</span>}
        </div>))}
    </div>
  );
}

export function MaterialDoppelt1215({ material, onZusammen }) {
  const d = doppelteMaterialZeilen(material);
  if (!d.length) return null;
  return (
    <div className="fns" data-anker="machbarkeit.material-doppelt">
      {d.map((x) => <div key={x.name}><b>{x.name}</b> {tt("steht")} {x.zeilen}× {tt("in der Liste")} ({x.mengen.map((m) => (m == null ? "?" : String(m).replace(".", ","))).join(" + ")})</div>)}
      <button type="button" className="btn-ghost sm" data-anker="machbarkeit.material-zusammen"
        title={tt("Fasst gleiche Artikel zu einer Zeile zusammen; die Mengen werden addiert.")}
        onClick={() => onZusammen(materialZusammenfuehren(material))}>{tt("Zeilen zusammenführen")}</button>
    </div>
  );
}
