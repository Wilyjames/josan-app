// ============================================================
//  HOTFIX 14.12 — clé `hotfix:abdeckung_1214` : les tuiles et les fonctions d'un Befund deviennent des BOUTONS.
//  ZwillingBefund n'appelle ces composants que si une tuile porte `los` ou `liste`, ou une ligne `knoepfe` — ce que
//  seul abdeckungBefund1214 (sous la clé) produit. AUS : jamais rendus, le panneau d'aujourd'hui à l'octet.
//  Chaque tuile = un <button> entier : focus visible, `title` qui dit où il mène ou pourquoi il refuse, cible ≥ --tap.
// ============================================================
import { useId, useState } from "react";
import { tt } from "../../../i18n.js";

export const BEFUND_KNOEPFE_CSS = `
.zvh-zahl[data-knopf]{padding:0}
@media(max-width:40rem){.zvh .zvh-zahlen.zvh-zahlen-k{grid-auto-flow:row;grid-template-columns:minmax(0,1fr)}.zvh-zahlen-k .zvh-zahl-k{flex-direction:row;flex-wrap:wrap;align-items:baseline;gap:.25rem .625rem}}
.zvh .zvh-zahlen-k .zvh-zahl-k span{overflow-wrap:normal;hyphens:manual}
.zvh-zahl-k{display:flex;flex-direction:column;gap:.125rem;width:100%;height:100%;min-height:var(--tap,2.75rem);padding:.625rem .875rem;border:0;border-radius:.75rem;background:none;color:inherit;font:inherit;text-align:left;cursor:pointer}
.zvh-zahl-k:hover:not(:disabled) span{text-decoration:underline}
.zvh-zahl-k:focus-visible,.zvh-fn-k:focus-visible{outline:.125rem solid var(--st-info);outline-offset:.125rem}
.zvh-zahl-k:disabled{cursor:default}
.zvh-zahl-k[aria-expanded=true]{box-shadow:inset 0 0 0 1px var(--linie)}
.zvh-personen{margin:0;padding:.5rem .875rem;list-style:none;display:grid;grid-template-columns:repeat(auto-fill,minmax(14rem,1fr));gap:.25rem .75rem;border-radius:.75rem;background:var(--grund)}
.zvh-personen li{display:flex;flex-wrap:wrap;gap:0 .5rem;align-items:baseline;min-width:0;overflow-wrap:anywhere}
.zvh-personen small{color:var(--tx-body)}
.zvh-fn{display:inline-flex;flex-wrap:wrap;align-items:center;gap:.25rem .375rem}
.zvh-fn-b{display:flex;margin:.5rem 0;gap:.375rem .625rem;color:var(--tinte)}
.zvh-fn-k{display:inline-flex;align-items:center;min-height:var(--tap,2.75rem);padding:0 .625rem;border:1px solid currentColor;border-radius:999rem;background:none;color:inherit;font:inherit;font-weight:650;cursor:pointer;text-align:left}
.zvh-fn-k:hover:not(:disabled){text-decoration:underline}
.zvh-fn-k:disabled{cursor:default}
`;

function ZahlKnopf({ z, offen, umschalten, listeId }) {
  const liste = Array.isArray(z.liste) ? z.liste : null;
  const kann = liste ? liste.length > 0 : typeof z.los === "function";
  return (
    <li className="zvh-zahl" data-knopf="" data-ton={z.ton || (z.n ? "orange" : "ok")}>
      <button type="button" className="zvh-zahl-k" data-anker={z.anker || "zwilling.befund-zahl"} disabled={!kann} title={tt(z.title || "")}
        {...(liste ? { "aria-expanded": kann && offen ? "true" : "false", "aria-controls": listeId } : {})}
        onClick={() => { if (!kann) return; if (liste) umschalten(); else z.los(); }}>
        <b>{z.n}</b><span>{tt(z.text)}</span>
      </button>
    </li>
  );
}

/** Les tuiles cliquables (une seule liste dépliée à la fois, sous les tuiles). */
export function ZahlenKnoepfe({ zahlen }) {
  const [offen, setOffen] = useState(-1);
  const id = useId();
  const z = offen >= 0 ? zahlen[offen] : null;
  return (
    <>
      <style>{BEFUND_KNOEPFE_CSS}</style>
      <ul className="zvh-zahlen zvh-zahlen-k" aria-label={tt("Kennzahlen")}>
        {zahlen.map((x, i) => (x && (x.los || x.liste || x.title)
          ? <ZahlKnopf key={i} z={x} offen={offen === i} listeId={`${id}-${i}`} umschalten={() => setOffen(offen === i ? -1 : i)} />
          : <li key={i} className="zvh-zahl" data-ton={x.ton || (x.n ? "orange" : "ok")}><b>{x.n}</b><span>{tt(x.text)}</span></li>))}
      </ul>
      {z && Array.isArray(z.liste) && z.liste.length ? (
        <ul className="zvh-personen" id={`${id}-${offen}`} aria-label={tt(z.listeLabel || z.text)}>
          {z.liste.map((p, j) => <li key={p.key || j}><b>{p.text}</b>{p.klein ? <small>{tt(p.klein)}</small> : null}</li>)}
        </ul>
      ) : null}
    </>
  );
}

/** « Es fehlen: [121 × Sicherungsposten (SI)] [55 × Sakra (SA)] — dazu … » : chaque fonction est un bouton. */
export function GrundKnoepfe({ knoepfe }) {
  if (!knoepfe) return null;
  const liste = Array.isArray(knoepfe.liste) ? knoepfe.liste : [];
  return (
    <span className={knoepfe.zeile ? "zvh-fn zvh-fn-b" : "zvh-fn"}>
      <style>{BEFUND_KNOEPFE_CSS}</style>
      {knoepfe.vor ? <span>{tt(knoepfe.vor)}</span> : null}
      {liste.map((k, i) => (
        <button key={i} type="button" className="zvh-fn-k" data-anker={k.anker || "zwilling.befund-knopf"} disabled={typeof k.los !== "function"}
          title={tt(k.title || (typeof k.los === "function" ? "" : "Auf diesem Schirm nicht verfügbar."))} onClick={() => { if (typeof k.los === "function") k.los(); }}>{tt(k.text)}</button>
      ))}
      {knoepfe.nach ? <span>{tt(knoepfe.nach)}</span> : null}
    </span>
  );
}
