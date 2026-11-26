// ============================================================
//  TAGESBERICHT · COCKPIT — LE MIROIR DES STATUTS (lot A6).
//  Par personne : le nombre de jours à chacun des 10 statuts (STATUS, konstanten.js), puis
//  Themeneinträge, geplante Einträge, Zielbezüge, erfasste et offene Tage, et une barre
//  empilée (tb-spiegel-balken, un segment tb-status-<key> par statut présent).
//  Composant PUR : les chiffres viennent de teamKennzahlen (logic.js) via TeamCockpit.
//  La largeur d'un segment est posée en ligne (mise en page) ; sa couleur vient de la classe.
// ============================================================
/* eslint-disable react-refresh/only-export-components -- les segments de la barre sont exportés pour le banc */
import { tt } from "../../../i18n.js";
import { STATUS } from "../konstanten.js";
// E3 (25.11.2026) : sous la clé tagesbericht:ziele, la colonne « Zielbezüge » PAR PERSONNE disparaît (les Zielbezüge
// se lisent par fonction dans l'onglet « Ziele »). Clé AUS : EXTRA d'hier, le même objet.
import { tagesberichtZieleAn, tagesberichtDesignAn } from "../schalter.js";

const ZAHL = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 1 });
const z = (n) => ZAHL.format(Number(n) || 0);

const EXTRA = [
  { key: "themen", label: "Themeneinträge" },
  { key: "geplant", label: "geplante Einträge" },
  { key: "ziel", label: "Zielbezüge" },
  { key: "erfasst", label: "erfasste Tage" },
  { key: "offen", label: "offene Tage" },
];
const EXTRA_OHNE_ZIEL = EXTRA.filter((e) => e.key !== "ziel");
// Design TB.2 n° 9 (clé tagesbericht:design) : « Aufgabe » plutôt que « Thema » dans le libellé visible (la clé `themen`
//  des données ne change pas). AUS : EXTRA / EXTRA_OHNE_ZIEL d'hier, les mêmes objets.
const DESIGN_LABEL = Object.freeze({ themen: "Aufgabeneinträge" });
const mitDesign = (liste) => Object.freeze(liste.map((e) => (DESIGN_LABEL[e.key] ? Object.freeze({ ...e, label: DESIGN_LABEL[e.key] }) : e)));
const EXTRA_D = mitDesign(EXTRA), EXTRA_OHNE_ZIEL_D = mitDesign(EXTRA_OHNE_ZIEL);
const extraSpalten = () => {
  const d = tagesberichtDesignAn() === true;
  try { return tagesberichtZieleAn() === true ? (d ? EXTRA_OHNE_ZIEL_D : EXTRA_OHNE_ZIEL) : (d ? EXTRA_D : EXTRA); } catch { return d ? EXTRA_D : EXTRA; }
};

/** Les segments de la barre : un par statut présent, en part du total des jours à statut. */
export function balkenTeile(status) {
  const s = status || {};
  const summe = STATUS.reduce((a, x) => a + (Number(s[x.key]) || 0), 0);
  if (!summe) return [];
  return STATUS.filter((x) => (Number(s[x.key]) || 0) > 0)
    .map((x) => ({ key: x.key, label: x.label, n: Number(s[x.key]), anteil: Number(s[x.key]) / summe }));
}

function Balken({ status }) {
  const teile = balkenTeile(status);
  const text = teile.length ? teile.map((t) => tt(t.label) + " " + z(t.n)).join(", ") : tt("Kein Status erfasst");
  return (
    <div className="tb-spiegel-balken" role="img" aria-label={text} title={text}>
      {teile.map((t) => (
        <span key={t.key} className={"tb-status-" + t.key} data-status={t.key} style={{ width: (Math.round(t.anteil * 1000) / 10) + "%" }} />
      ))}
    </div>
  );
}

function Zeile({ id, name, k, summe, extra = EXTRA }) {
  const kz = k || {};
  const st = kz.status || {};
  return (
    <tr className={summe ? "tb-matrix-zeile tb-matrix-summe" : "tb-matrix-zeile"} data-person={id}>
      <th scope="row">{name}</th>
      {STATUS.map((s) => <td key={s.key} className="tb-matrix-zelle" data-status={s.key}>{z(st[s.key])}</td>)}
      {extra.map((e) => <td key={e.key} className="tb-matrix-summe" data-wert={e.key}>{z(kz[e.key])}</td>)}
      <td><Balken status={st} /></td>
    </tr>
  );
}

/**
 * @param {{ zeilen: { profil_id:string, name:string, k:object }[], summe?: object }} props
 */
export default function StatusSpiegel({ zeilen = [], summe }) {
  const extra = extraSpalten();
  return (
    // le défilement dans le cadre (téléphone) vient de la feuille : .tb-spiegel{overflow-x:auto;max-width:100%}
    <div className="tb-spiegel" role="region" aria-label={tt("Status-Spiegel")} tabIndex={0}>
      <table>
        <thead className="tb-matrix-kopf">
          <tr>
            <th scope="col">{tt("Person")}</th>
            {STATUS.map((s) => <th key={s.key} scope="col">{tt(s.label)}</th>)}
            {extra.map((e) => <th key={e.key} scope="col" className="tb-matrix-summe">{tt(e.label)}</th>)}
            <th scope="col">{tt("Verteilung")}</th>
          </tr>
        </thead>
        <tbody>
          {zeilen.map((r) => <Zeile key={r.profil_id} id={r.profil_id} name={r.name} k={r.k} extra={extra} />)}
          {summe ? <Zeile id="TEAM" name={tt("TEAM GESAMT")} k={summe} summe extra={extra} /> : null}
        </tbody>
      </table>
    </div>
  );
}
