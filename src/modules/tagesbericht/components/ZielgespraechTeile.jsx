// ============================================================
//  TAGESBERICHT · E4 · pièces communes du Zielgespräch (25.11.2026) : la lecture du protocole (texte brut, jamais
//  du HTML ; structure fermée : Rückblick, Unterstützung, Entwicklungsziele, Vereinbarungen) et la date allemande.
//  Aucune échelle, aucune note : il n'y a rien de tel à montrer.
// ============================================================
import { tt } from "../../../i18n.js";
import { WER_WERTE, EZ_MESSARTEN, datumDe } from "../zielgespraech.js";

const werLabel = (k) => (WER_WERTE.find((w) => w.key === k) || { label: k }).label;
const messLabel = (k) => (EZ_MESSARTEN.find((w) => w.key === k) || { label: k }).label;

/** @param {{ protokoll:object, titel?:Map<string,string> }} props — titel : ziel_id → titre (sinon « Ziel »). */
export function ProtokollAnsicht({ protokoll, titel = new Map() }) {
  const p = protokoll && typeof protokoll === "object" ? protokoll : {};
  const rb = Array.isArray(p.rueckblick) ? p.rueckblick : [];
  const us = Array.isArray(p.unterstuetzung) ? p.unterstuetzung : [];
  const ez = Array.isArray(p.entwicklungsziele) ? p.entwicklungsziele : [];
  return (
    <div className="tb-zg-teil" data-anker="tagesbericht.zg-protokoll">
      {rb.length ? (
        <div className="tb-zg-teil"><h5>{tt("Rückblick")}</h5>
          <ul className="tb-zg-punkte">{rb.map((e, i) => <li key={i}><strong>{titel.get(e.ziel_id) || tt("Ziel")}</strong>: {e.text}</li>)}</ul>
        </div>
      ) : null}
      {us.length ? (
        <div className="tb-zg-teil"><h5>{tt("Hindernisse & Unterstützung")}</h5>
          <ul className="tb-zg-punkte">{us.map((e, i) => (
            <li key={i}>{e.text} · {tt("wer")}: {tt(werLabel(e.wer))}{e.bis ? " · " + tt("bis") + " " + datumDe(e.bis) : ""}</li>
          ))}</ul>
        </div>
      ) : null}
      {ez.length ? (
        <div className="tb-zg-teil"><h5>{tt("Entwicklungsziele (vereinbart mit der Bestätigung)")}</h5>
          <ul className="tb-zg-punkte">{ez.map((e, i) => (
            <li key={i}>
              <strong>{e.titel}</strong> · {tt(messLabel(e.messart))} · {tt("bis")} {datumDe(e.bis)}
              {e.beschreibung ? <><br />{e.beschreibung}</> : null}
              {Array.isArray(e.schritte) && e.schritte.length ? <><br />{e.schritte.join(" · ")}</> : null}
            </li>
          ))}</ul>
        </div>
      ) : null}
      {p.vereinbarungen ? (
        <div className="tb-zg-teil"><h5>{tt("Vereinbarungen")}</h5><p className="tb-zg-text">{p.vereinbarungen}</p></div>
      ) : null}
    </div>
  );
}
