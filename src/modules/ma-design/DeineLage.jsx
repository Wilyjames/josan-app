// ============================================================
//  09.11.2026 · FIX-TEAM — PARITÉ HEUTE (b), lot repris à 2c (A 01:46Z) : le panneau « Deine Lage » de l'ancien accueil
//  (smart/components/LageMitarbeiter.jsx l.262-290 : trois horizons Heute / 7 / 30 Tage, sept dimensions cliquables) avait
//  disparu de Heute palette. Rétabli sous les cartes, au dessin palette. NE CALCULE RIEN : `lage` vient de lageMitarbeiter
//  (même prop que l'ancien composant), la table des dimensions (mot, signe, phrase) de l'hôte ; mêmes règles qu'avant :
//  horizon non lu → « nicht gemessen », vide → « Nichts offen » ; une dimension SANS SOURCE MA ne se montre pas ; une
//  dimension mesurée s'ouvre par onDimension (comme avant).
//  DÉCISION A 09.11 02:55Z : REPLIÉE par défaut (téléphone et bureau) — ouverte, elle ajoutait ~256 px et faisait passer la
//  porte Heute 390 au rouge. En-tête « Deine Lage » + résumé d'une ligne ; ouverture au toucher, mémorisée par appareil
//  (localStorage « ma.heute.lage » = « auf » ; illisible → repliée).
//  25.12 (ordre du Chef : ce qui était ouvert le 02.11. est de nouveau ouvert, au téléphone aussi) : OUVERTE d'emblée ; repliée à la
//  main, elle le reste sur cet appareil (« zu »).
// ============================================================
import { useState } from "react";
import { tt } from "../../i18n.js";
import { LAGE_STAND, OHNE_QUELLE } from "../../lib/smart/lageMitarbeiter.js";

function Horizont({ h }) {
  const offen = h.stand === LAGE_STAND.OFFEN;
  const n = offen ? (h.offen ?? (h.kompass && h.kompass.gelesen ? h.kompass.punkte.length : 0)) : 0;
  const nw = offen && h.nachweise && h.nachweise.gelesen ? h.nachweise.liste.length : 0;
  return (
    <div className={"mx-lage-h" + (offen && (n || nw) ? " mx-lage-auf" : "")} data-anker="heute.lage.horizont" data-horizont={h.id}>
      <small>{tt(h.wort)}</small>
      {h.stand === LAGE_STAND.NICHT_GELESEN ? <em>{tt("nicht gemessen")}</em>
        : h.stand === LAGE_STAND.LEER ? <b className="mx-lage-ruhig">{tt("Nichts offen")}</b>
          : (<>
            <b>{h.schichten} <span>{tt(h.schichten === 1 ? "Schicht" : "Schichten")}</span></b>
            {n ? <span className="mx-lage-z" data-anker="heute.lage.offen">{n} {tt("offen")}</span> : null}
            {nw ? <span className="mx-lage-z" data-anker="heute.lage.nachweise">{nw} {tt(nw === 1 ? "Nachweis läuft ab" : "Nachweise laufen ab")}</span> : null}
          </>)}
    </div>
  );
}

const SPEICHER = "ma.heute.lage";
const KURZ = { heute: "Heute", woche: "7 Tage", monat: "30 Tage" };
export function lageOffenGemerkt() { try { return !globalThis.localStorage || globalThis.localStorage.getItem(SPEICHER) !== "zu"; } catch { return true; } } // eslint-disable-line react-refresh/only-export-components
function merke(auf) { try { if (globalThis.localStorage) { if (auf) globalThis.localStorage.removeItem(SPEICHER); else globalThis.localStorage.setItem(SPEICHER, "zu"); } } catch { /* rien */ } }

/** Le résumé d'une ligne de l'en-tête replié : « Heute: nichts offen · 7 Tage: 2 offen · 30 Tage: nicht gemessen ». */
export function lageKurz(lage) { // eslint-disable-line react-refresh/only-export-components
  return ((lage && lage.horizonte) || []).map((h) => {
    const offen = h.stand === LAGE_STAND.OFFEN;
    const n = offen ? (h.offen ?? (h.kompass && h.kompass.gelesen ? h.kompass.punkte.length : 0)) : 0;
    const wert = h.stand === LAGE_STAND.NICHT_GELESEN ? tt("nicht gemessen") : h.stand === LAGE_STAND.LEER ? tt("nichts offen")
      : n ? `${n} ${tt("offen")}` : `${h.schichten} ${tt(h.schichten === 1 ? "Schicht" : "Schichten")}`;
    return `${tt(KURZ[h.id] || h.wort)}: ${wert}`;
  }).join(" · ");
}

export default function DeineLageKarte({ lage = null, dimensionen = [], onDimension = null, offen = null }) {
  // `offen` (feuille du menu, téléphone) : ouverte d'emblée, sans toucher au souvenir de l'appareil.
  const [auf, setAuf] = useState(offen === null ? lageOffenGemerkt : !!offen);
  if (!lage) {
    return (<section className="mx-card mx-lage" data-anker="heute.lage">
      <div className="mx-sec-h"><h3>{tt("Deine Lage")}</h3></div>
      <p className="mx-lage-leer" data-anker="heute.lage.stumm">{tt("nicht gemessen")}</p></section>);
  }
  const tabelle = new Map((Array.isArray(dimensionen) ? dimensionen : []).map((d) => [d && d.id, d]));
  const dims = (lage.dimensionen || []).filter((d) => d && (d.gemessen || d.grund !== OHNE_QUELLE));
  return (
    <details className="mx-card mx-lage" data-anker="heute.lage" open={auf} onToggle={(e) => { const o = !!e.currentTarget.open; if (o !== auf) { setAuf(o); if (offen === null) merke(o); } }}>
      <summary className="mx-lage-kopf"><b>{tt("Deine Lage")}</b><small data-anker="heute.lage.kurz">{lageKurz(lage)}</small></summary>
      <div className="mx-lage-hz">{(lage.horizonte || []).map((h) => <Horizont key={h.id} h={h} />)}</div>
      {dims.length ? (
        <div className="mx-lage-dims" aria-label={tt("Deine Lage")}>
          {dims.map((d) => {
            const t = tabelle.get(d.id) || null;
            const inhalt = (<>
              <span aria-hidden="true">{(t && t.ic) || "•"}</span>
              <span>{t && t.wort ? tt(t.wort) : d.id}</span>
              {d.gemessen ? <b>{d.anzahl}</b> : <em>{tt("nicht gemessen")}</em>}
            </>);
            const titel = d.gemessen ? (t && t.satz ? tt(t.satz) : "") : tt(d.grund || "");
            return typeof onDimension === "function" && d.gemessen
              ? <button type="button" key={d.id} className="mx-lage-d" data-anker="heute.lage.dimension" data-dimension={d.id} title={titel} onClick={() => onDimension(d.id)}>{inhalt}</button>
              : <span key={d.id} className="mx-lage-d mx-lage-stumm" data-anker="heute.lage.dimension" data-dimension={d.id} title={titel}>{inhalt}</span>;
          })}
        </div>) : null}
    </details>
  );
}
