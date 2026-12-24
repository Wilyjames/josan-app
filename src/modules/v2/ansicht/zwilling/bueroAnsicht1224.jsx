// ============================================================
//  JUMEAU-3 (24.12.2026) · zwilling:buero_frage_1224 — LA PRÉSENTATION de « Wer fehlt im Büro? », relue par CSS-BUERO (1440) et
//  MA-TELEFON (390). Mêmes données, mêmes phrases que BueroEcht.jsx, qui calcule et passe tout ici ; sans la clé, l'écran d'hier.
//  Colonnes sans boîte (un trait fin entre elles), une liste vide se montre à 1440 (« keine ») et se tait au téléphone ; plus de quatre
//  comptes : la liste de la maison sur une ligne, les choisis en dessous.
// ============================================================
import { useState } from "react"; import { tt } from "../../../../i18n.js"; import { buendeln } from "./bueroBuendel1224.js";
import { zeitText } from "./bueroKapazitaet1224.js"; import { bueroJaAn } from "./bueroVorschlag1224.jsx"; import JosanWahl from "../../../gemeinsam/JosanWahl.jsx"; import { BueroPunktKnopf } from "./bueroGeben1224.jsx";

const VIELE = 4;
const uhr = (d) => new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit" }).format(d);

const A = '.v2e [data-buero-neu]';
export const BUERO_CSS = `

${A} .bn-kopf{display:flex;align-items:center;justify-content:space-between;gap:.75rem;margin:0}
${A} .bn-kopf button{appearance:none;background:none;border:0;padding:0;margin:0;min-height:2.75rem;font:inherit;font-size:var(--fs-sm);color:inherit;text-decoration:underline;text-underline-offset:.1875rem;cursor:pointer;white-space:nowrap;box-shadow:none}
${A} .bn-konten{display:flex;flex-wrap:wrap;gap:.5rem}
${A} .bn-konten button{appearance:none;min-height:2.25rem;padding:0 .75rem;border:1px solid var(--linie);border-radius:.5rem;background:var(--flaeche);color:var(--tinte);font:inherit;font-size:var(--fs-md);font-weight:500;cursor:pointer;box-shadow:none}
${A} .bn-konten button[aria-pressed="true"]{border-color:var(--akzent);background:color-mix(in oklab,var(--akzent) 12%,var(--flaeche));font-weight:600}
${A} .bn-spalten{display:grid;gap:1rem;min-width:0}
.v2e .v2e-karte[data-buero-neu]>details{border:0;border-top:1px solid var(--linie-weich);border-radius:0;background:none;box-shadow:none}
${A} .bn-spalte{min-width:0;font-size:var(--fs-md);line-height:1.3125rem}
${A} .bn-spalte h3{margin:0 0 .25rem;font-size:var(--fs-sm);line-height:1.125rem;font-weight:600;color:var(--tx-muted)}
${A} .bn-spalte p{margin:0;color:var(--tx-muted)}
${A} .bn-punkt{padding:.375rem 0;overflow-wrap:anywhere}
${A} .bn-punkt b{font-weight:600}
${A} .bn-frist{white-space:nowrap}
${A} .bn-wer .bn-frist{font-size:var(--fs-md);color:var(--tinte)}
${A} .bn-wer{display:block;font-size:var(--fs-sm);line-height:1.125rem;color:var(--tx-muted)}
@container v2e (max-width:33.99rem){${A} .bn-spalte[data-leer]{display:none}${A} .bn-konten button{min-height:2.75rem}}
@container v2e (min-width:34rem){${A} .bn-kopf{justify-content:flex-start;gap:.375rem}${A} .bn-kopf span::after{content:" ·"}${A} .bn-kopf button{min-height:0}${A} .bn-spalten{grid-template-columns:1fr 1fr;gap:1rem 0}${A} .bn-spalte{padding-inline:1rem;border-inline-start:1px solid var(--linie-weich)}${A} .bn-spalte:nth-child(2n+1){padding-inline-start:0;border-inline-start:0}}
@container v2e (min-width:60rem){${A} .bn-spalten{grid-template-columns:repeat(4,minmax(0,1fr))}${A} .bn-spalte:nth-child(n+2){padding-inline-start:1rem;border-inline-start:1px solid var(--linie-weich)}}
`;

const KURZ = 6;
function Spalte({ titel, zeilen, anker, profilName, fristText, durch = false, zusatz = "", zeitBis = null, geben = null }) {
  const [alle, setAlle] = useState(false), an = bueroJaAn(), reihen = an ? buendeln(zeilen) : zeilen, zeigt = an && !alle ? reihen.slice(0, KURZ) : reihen;
  return (
    <div className="bn-spalte" data-buero-liste={anker} data-leer={zeilen.length ? undefined : ""}>
      <h3>{tt(titel)}{zeilen.length ? ` · ${zeilen.length}` : ""}</h3>
      {zeilen.length ? zeigt.map((z) => (
        <div key={z.id} className="bn-punkt"><b>{z.anzahl > 1 ? `${z.anzahl} × ` : ""}{z.titel}</b>
          <span className="bn-wer">{z.anzahl > 1 && z.frist ? `${tt("ab")} ` : ""}<span className="bn-frist">{tt(fristText(z.frist))}</span> · {durch && z.durch ? `${tt(profilName(z.anProfil))}: ${z.durch.join(", ")}`.replace(/: (?:—(?:, —)*)?$/, "") : z.grund ? tt(z.grund) : z.profile.map((p) => tt(profilName(p))).join(", ")}{zusatz ? ` · ${tt(zeitBis && zeitBis(z) ? zeitText(zeitBis(z), fristText) : zusatz)}` : ""}</span>{geben ? <BueroPunktKnopf g={geben} zeilen={z.dinge || [z]} profilName={profilName} /> : null}</div>
      )) : <p>{tt("keine")}</p>}
      {an && reihen.length > KURZ ? <button type="button" className="bn-mehr" data-geste="v2-buero-mehr" aria-expanded={alle} onClick={() => setAlle(!alle)}>{alle ? tt("Weniger zeigen") : `${reihen.length - KURZ} ${tt("weitere zeigen")}`}</button> : null}
    </div>
  );
}

export function BueroAnsicht1224({ konten, bild: b, weg, setWeg, um, erneut, profilName, fristText, fuss = null, vorschlag = null, zeitBis = null, geben = null }) {
  const um_ = (id) => setWeg(weg.includes(id) ? weg.filter((x) => x !== id) : [...weg, id]);
  const viele = konten.length > VIELE, frei = konten.filter((k) => !weg.includes(k.id));
  const knoepfe = viele ? konten.filter((k) => weg.includes(k.id)) : konten, mit = b.mitPerson || [], P = { profilName, fristText };
  const vorn = b.risiko && b.risiko.liste === "kapazitaet" ? b.kapazitaet.find((z) => z.frist === b.risiko.frist) : null, gemessen = vorn && zeitBis ? zeitBis(vorn) : null;
  const ruf = (k) => (bueroJaAn() && k.name === "—" ? `${tt("Ohne Namen")} (${(k.profile || []).map((p) => tt(profilName(p))).join(", ")})` : k.name);
  return (
    <div className="v2e-karte" data-anker="v2.szenarien.buero" data-buero-neu="">
      <h3>{tt("Wer fehlt im Büro?")}</h3>
      <p className="v2e-leise">{tt(bueroJaAn() ? "Echte offene Punkte des Büros; die Abwesenheit ist nur angenommen." : "Echte offene Punkte des Büros; die Abwesenheit ist nur angenommen, nichts wird eingetragen.")}</p>
      {um && erneut ? <p className="v2e-leise bn-kopf" data-gelesen-um=""><span>{tt("Gelesen um")} {uhr(um)}</span><button type="button" data-geste="v2-buero-erneut" onClick={erneut}>{tt("Erneut lesen")}</button></p> : null}
      {viele && frei.length ? <JosanWahl className="inp" aria-label={tt("Wer fehlt")} value="" data-geste="v2-buero-wer" onChange={(e) => e.target.value && um_(e.target.value)}>
        <option value="">{tt(weg.length ? "Noch jemand fehlt …" : "Wer fehlt?")}</option>{frei.map((k) => <option key={k.id} value={k.id}>{ruf(k)}</option>)}</JosanWahl> : null}
      {knoepfe.length ? <div className="bn-konten" role="group" aria-label={tt("Wer fehlt")}>
        {knoepfe.map((k) => <button key={k.id} type="button" aria-pressed={weg.includes(k.id)} data-konto={k.id} title={viele ? tt("Nicht mehr annehmen") : undefined} onClick={() => um_(k.id)}>{viele ? <><span>{ruf(k)}</span>{" "}<span aria-hidden="true">×</span></> : ruf(k)}</button>)}
      </div> : null}
      {mit.length ? <p className="v2e-leise" data-mit-person-satz="">{tt(mit.length === 1 ? "Dieselbe Person hat noch ein Konto, es fehlt mit" : `Dieselbe Person hat noch ${mit.length} Konten, sie fehlen mit`)}: <b>{mit.map(ruf).join(", ")}</b></p> : null}
      {weg.length ? <>
        <p data-buero-text=""><b>{tt(b.text)}</b></p>
        {b.ersteFrist ? <p className="v2e-leise" data-erste-frist="">{tt("Erste Frist ohne Empfänger")}: <b className="bn-frist">{tt(fristText(b.ersteFrist))}</b></p> : null}{b.risiko && b.risiko.liste === "kapazitaet" ? <p className="v2e-leise" data-risiko-frist="">{tt("Erste Frist in Gefahr")}: <b className="bn-frist">{tt(fristText(b.risiko.frist))}</b> · {tt(gemessen ? `die Vertretung ist da, ${zeitText(gemessen, fristText)}` : "die Vertretung ist da, ihre Kapazität ist nicht gemessen")}</p> : null}
      </> : null}
      {vorschlag}
      {weg.length ? <>
        <div className="bn-spalten">
          <Spalte {...P} titel="Fällig" zeilen={b.faellig} anker="faellig" />
          <Spalte {...P} titel="Übernommen" zeilen={b.uebernommen} anker="uebernommen" durch />
          <Spalte {...P} titel="Vertretung da" zeilen={b.kapazitaet} anker="kapazitaet" durch zusatz="Kapazität offen" zeitBis={zeitBis} />
          <Spalte {...P} titel="Ohne Empfänger" zeilen={b.ohneEmpfaenger} anker="ohne" geben={geben} />
        </div>
      </> : <p className="v2e-leise">{tt("Wähle, wer fehlen soll.")}</p>}
      {fuss}
    </div>
  );
}
