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
import { abwesendListe, abwesendZaehlung } from "../../../lib/hotfixEcranRegeln1219.js"; /* I162 (hotfix:ecran_abwesend_1219, AUS = octet) */ import { tagesberichtZieleAn, tagesberichtDesignAn } from "../schalter.js";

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
// design3c (retour GF : « 12 colonnes serrées ») : sous la clé, « erfasste Tage » et « offene Tage » quittent le Spiegel — le tableau
// « Erfasste Tage je Monat » juste au-dessus les montre déjà (Erfasst, Offen) ; le Spiegel tient alors dans sa carte, sans défilement.
const DOPPELT = new Set(["erfasst", "offen"]);
const mitDesign = (liste) => Object.freeze(liste.filter((e) => !DOPPELT.has(e.key)).map((e) => (DESIGN_LABEL[e.key] ? Object.freeze({ ...e, label: DESIGN_LABEL[e.key] }) : e)));
const EXTRA_D = mitDesign(EXTRA), EXTRA_OHNE_ZIEL_D = mitDesign(EXTRA_OHNE_ZIEL);
const extraSpalten = () => {
  const d = tagesberichtDesignAn() === true;
  try { return tagesberichtZieleAn() === true ? (d ? EXTRA_OHNE_ZIEL_D : EXTRA_OHNE_ZIEL) : (d ? EXTRA_D : EXTRA); } catch { return d ? EXTRA_D : EXTRA; }
};

/** Les segments de la barre : un par statut présent, en part du total des jours à statut. */
export function balkenTeile(status) {
  const s = abwesendZaehlung(status || {}); const L = abwesendListe(STATUS);
  const summe = L.reduce((a, x) => a + (Number(s[x.key]) || 0), 0);
  if (!summe) return [];
  return L.filter((x) => (Number(s[x.key]) || 0) > 0)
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

/** train10 (clé design seule) : la charte écarte les mini-barres — la colonne « Verteilung » dit la part DOMINANTE en
 *  texte (« 78 % Büro »), le reste de la répartition pour le lecteur d'écran seulement ; aucun statut : un tiret muted. */
export function dominanz(status) {
  const teile = balkenTeile(status);
  if (!teile.length) return null;
  const d = teile.reduce((a, t) => (t.n > a.n ? t : a), teile[0]);
  const pz = (t) => Math.round(t.anteil * 100) + " %";
  return { key: d.key, text: pz(d) + " " + tt(d.label), rest: teile.filter((t) => t !== d).map((t) => tt(t.label) + " " + pz(t)).join(", ") };
}

function Anteil({ status }) {
  const d = dominanz(status);
  if (!d) return <span className="tb-cp-sp-anteil" data-leer="ja">—<span className="tb-cp-sp-sr">{tt("Kein Status erfasst")}</span></span>;
  return (
    <span className="tb-cp-sp-anteil" data-status={d.key}>
      {d.text}{d.rest ? <span className="tb-cp-sp-sr">{", " + d.rest}</span> : null}
    </span>
  );
}

function Zeile({ id, name, k, summe, extra = EXTRA, design = false }) {
  const kz = k || {};
  const st = abwesendZaehlung(kz.status || {});
  // design3c : un zéro se lit en muted, les vraies valeurs ressortent (attribut absent hors clé : AUS au même octet)
  const null0 = (n) => (design && !(Number(n) || 0) ? "ja" : undefined);
  return (
    <tr className={summe ? "tb-matrix-zeile tb-matrix-summe" : "tb-matrix-zeile"} data-person={id}>
      <th scope="row">{name}</th>
      {abwesendListe(STATUS).map((s) => <td key={s.key} className="tb-matrix-zelle" data-status={s.key} data-null={null0(st[s.key])}>{z(st[s.key])}</td>)}
      {extra.map((e) => <td key={e.key} className="tb-matrix-summe" data-wert={e.key} data-null={null0(kz[e.key])}>{z(kz[e.key])}</td>)}
      <td>{design ? <Anteil status={st} /> : <Balken status={st} />}</td>
    </tr>
  );
}

/**
 * @param {{ zeilen: { profil_id:string, name:string, k:object }[], summe?: object }} props
 */
/** design3c : les trois familles de colonnes en surtitre (Präsenz, Abwesenheit, Einträge) ; Person et Verteilung sur deux rangées. */
const PRAESENZ = 6;
/** design3c : en-têtes sur deux lignes aux bonnes césures (traits d'union conditionnels), en allemand seulement ; sous le surtitre
 *  « Einträge », « Aufgaben » et « geplant » suffisent. Le libellé entier reste le nom accessible de la colonne (aria-label). */
const TRENNUNG = Object.freeze({ aussendienst: "Außen\u00addienst", bereitschaft: "Bereit\u00adschaft", schulung: "Schu\u00adlung",
  homeoffice: "Home\u00adoffice", feiertag: "Feier\u00adtag", themen: "Auf\u00adgaben", geplant: "geplant", ziel: "Ziel\u00adbezüge",
  verteilung: "Ver\u00adteilung" });
function Kopf({ k, label, className }) {
  const text = tt(label);
  const getrennt = text === label && TRENNUNG[k] ? TRENNUNG[k] : null;
  return <th scope="col" rowSpan={k === "verteilung" ? 2 : undefined} className={className} aria-label={getrennt ? text : undefined}>{getrennt ? <span aria-hidden="true">{getrennt}</span> : text}</th>;
}

export default function StatusSpiegel({ zeilen = [], summe }) {
  const extra = extraSpalten();
  const design = tagesberichtDesignAn() === true;
  if (design) return (
    <div className="tb-spiegel" role="region" aria-label={tt("Status-Spiegel")} tabIndex={0}>
      <table>
        <thead className="tb-matrix-kopf">
          <tr className="tb-cp-sp-gruppen">
            <th scope="col" rowSpan={2}>{tt("Person")}</th>
            <th scope="colgroup" colSpan={PRAESENZ} className="tb-cp-sp-gruppe">{tt("Präsenz")}</th>
            <th scope="colgroup" colSpan={abwesendListe(STATUS).length - PRAESENZ} className="tb-cp-sp-gruppe">{tt("Abwesenheit")}</th>
            {extra.length ? <th scope="colgroup" colSpan={extra.length} className="tb-cp-sp-gruppe">{tt("Einträge")}</th> : null}
            <Kopf k="verteilung" label="Verteilung" />
          </tr>
          <tr>
            {abwesendListe(STATUS).map((s) => <Kopf key={s.key} k={s.key} label={s.label} />)}
            {extra.map((e) => <Kopf key={e.key} k={e.key} label={e.label} className="tb-matrix-summe" />)}
          </tr>
        </thead>
        <tbody>
          {zeilen.map((r) => <Zeile key={r.profil_id} id={r.profil_id} name={r.name} k={r.k} extra={extra} design />)}
          {summe ? <Zeile id="TEAM" name={tt("TEAM GESAMT")} k={summe} summe extra={extra} design /> : null}
        </tbody>
      </table>
    </div>
  );
  return (
    // le défilement dans le cadre (téléphone) vient de la feuille : .tb-spiegel{overflow-x:auto;max-width:100%}
    <div className="tb-spiegel" role="region" aria-label={tt("Status-Spiegel")} tabIndex={0}>
      <table>
        <thead className="tb-matrix-kopf">
          <tr>
            <th scope="col">{tt("Person")}</th>
            {abwesendListe(STATUS).map((s) => <th key={s.key} scope="col">{tt(s.label)}</th>)}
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
