// ============================================================
//  HOTFIX 15.12 — `hotfix:einsatz_ruhig_1215` (lib/hotfixEinsatzRuhig1215.js ; fiche docs/schalter/hotfix-einsatz-ruhig-1215.md).
//  La carte compacte des DEUX panneaux du Zwilling au-dessus du Wochenplan (Abdeckung, Ablauf), au même endroit :
//  UNE ligne — un point de couleur, le sur-titre, la phrase, au plus une ligne de contexte, au plus un bouton
//  (crème et or) et « Details ». Au téléphone (≤ 40 rem), le contexte se tait : il est dans le détail. Le détail d'aujourd'hui reste monté (hidden) sous « Details », replié par défaut :
//  ses ancres et ses « Warum? » sont ceux d'aujourd'hui. Rendue seulement si le Befund porte `kurz1215` (clé AN).
//  Jetons de l'app (clair et sombre), rem seulement (filets 1px), aucune liste déroulante, aucun champ de date ou d'heure.
// ============================================================
import { useEffect, useId, useState } from "react";
import { tt } from "../../../i18n.js";

export const EINSATZ_RUHIG_CSS = `
.zer{box-sizing:border-box;display:flex;flex-direction:column;min-width:0;margin:0 0 .5rem;padding:.45rem .85rem;border:1px solid var(--linie-weich);border-radius:.75rem;background:var(--flaeche);color:var(--tinte)}
.zer-z{display:flex;flex-wrap:wrap;align-items:center;gap:.25rem .75rem;min-width:0}
.zer-punkt{flex:none;width:.55rem;height:.55rem;border-radius:999rem;background:var(--st-warn)}
.zer[data-ton=rot] .zer-punkt{background:var(--st-gefahr)}.zer[data-ton=ok] .zer-punkt{background:var(--st-ok)}.zer[data-ton=neutral] .zer-punkt{background:var(--tx-muted)}
.zer-t{display:flex;flex-wrap:wrap;align-items:baseline;gap:.1rem .6rem;flex:1 1 20rem;min-width:0}
.zer-ueber{flex:none;font-size:var(--fs-xs);font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--akzent-tx);white-space:nowrap}
.zer-satz{margin:0;font-size:var(--fs-md);font-weight:650;line-height:1.4;overflow-wrap:anywhere}
.zer-kontext{font-size:var(--fs-sm);line-height:1.4;color:var(--tx-muted);overflow-wrap:anywhere;font-variant-numeric:tabular-nums}
.zer[data-ton=ok]{border-color:color-mix(in oklab,var(--st-ok) 30%,var(--linie-weich));background:color-mix(in oklab,var(--st-ok-fl) 45%,var(--flaeche))}
.zer[data-ton=ok] .zer-satz{font-weight:600;color:var(--st-ok)}
.zer-gesten{display:flex;flex-wrap:wrap;align-items:center;gap:.4rem;flex:none;margin-left:auto}
.zer-k{display:inline-flex;align-items:center;justify-content:center;gap:.35rem;min-height:2.1rem;padding:0 .85rem;box-sizing:border-box;border:1px solid color-mix(in oklab,var(--akzent) 55%,var(--linie));border-radius:999rem;background:var(--akzent-weich);color:var(--akzent-tx);font:inherit;font-size:var(--fs-sm);font-weight:700;line-height:1.2;cursor:pointer;white-space:nowrap}
.zer-k:hover{border-color:var(--akzent);background:color-mix(in oklab,var(--akzent) 22%,var(--akzent-weich))}
.zer-k[disabled]{opacity:.55;cursor:not-allowed}
.zer-k[data-leise]{border-color:var(--linie);background:transparent;color:var(--tx-body);font-weight:600}
.zer-k[data-leise]:hover{border-color:var(--akzent);background:var(--akzent-weich)}
.zer-k:focus-visible{outline:.15rem solid var(--akzent);outline-offset:.15rem}
.zer-pfeil{display:inline-block;width:.4rem;height:.4rem;border-right:.12rem solid currentColor;border-bottom:.12rem solid currentColor;transform:translateY(-.1rem) rotate(45deg)}
.zer-k[aria-expanded=true] .zer-pfeil{transform:translateY(.1rem) rotate(-135deg)}
.zer-detail{min-width:0;margin-top:.5rem}
.zer-detail>.zvh{margin:0}
.zer-sub{margin:0;font-size:var(--fs-sm);line-height:1.45;color:var(--tx-muted);overflow-wrap:anywhere}
@media(max-width:40rem){.zer{padding:.45rem .7rem}.zer-ueber,.zer-kontext{display:none}.zer-gesten{margin-left:0;width:100%}.zer-gesten>.zer-k{flex:1 1 auto;min-height:2.5rem}}
@media(pointer:coarse){.zer-k{min-height:2.6rem}}
@media print{.zer{display:none}}
`;

/** Le geste existant « + Woche » du Wochenplan : le champ de la barre d'outils (aucune création d'ici). */
function anlegenZiel() {
  if (typeof document === "undefined") return null;
  return document.querySelector(".plan-toolbar .addweek input, .plan-toolbar .addweek button") || null;
}

function Aktion({ a }) {
  const [ziel, setZiel] = useState(false);
  const wohin = a && a.wohin;
  useEffect(() => { if (wohin === "anlegen") setZiel(!!anlegenZiel()); }, [wohin]);
  if (!a || !a.text) return null;
  const kann = wohin === "anlegen" ? ziel : typeof a.los === "function";
  const title = kann ? (a.title || "") : "Auf diesem Schirm nicht verfügbar.";
  const los = () => {
    if (!kann) return;
    if (wohin === "anlegen") { const el = anlegenZiel(); if (el) { try { el.scrollIntoView({ block: "center", behavior: "smooth" }); } catch { /* ancien navigateur */ } try { el.focus({ preventScroll: true }); } catch { el.focus(); } } return; }
    try { const r = a.los(); if (r && typeof r.catch === "function") r.catch(() => {}); } catch { /* le geste hôte dit lui-même son échec */ }
  };
  return <button type="button" className="zer-k" data-anker={a.anker || "zwilling.befund-aktion"} disabled={!kann} title={tt(title)} onClick={los}>{tt(a.text)}</button>;
}

/** `b` : le Befund (avec `kurz1215`) ; `voll` : le panneau d'aujourd'hui (sans son bouton, déjà sur la ligne). */
export default function EinsatzRuhig({ b, anker, voll = null }) {
  const [offen, setOffen] = useState(false);
  const id = useId();
  const k = b.kurz1215;
  const ueber = String(b.ueber || "Zwilling").replace(/^Zwilling\s*·\s*/, "");
  return (
    <section className="zer no-print" data-anker={anker} data-ruhig1215="" data-ton={k.ton || "orange"} aria-label={tt(b.ueber || "Zwilling")}>
      <style>{EINSATZ_RUHIG_CSS}</style>
      <div className="zer-z">
        <span className="zer-punkt" aria-hidden="true" />
        <div className="zer-t">
          <span className="zer-ueber">{tt(ueber)}</span>
          <p className="zer-satz">{tt(k.satz)}</p>
          {k.kontext ? <span className="zer-kontext">{tt(k.kontext)}</span> : null}
        </div>
        <div className="zer-gesten">
          <Aktion a={k.aktion} />
          {voll ? <button type="button" className="zer-k" data-leise="" data-anker={`${anker}-details`} aria-expanded={offen} aria-controls={id} onClick={() => setOffen(!offen)}>{tt("Details")}<span className="zer-pfeil" aria-hidden="true" /></button> : null}
        </div>
      </div>
      {voll ? <div className="zer-detail" id={id} hidden={!offen}>{typeof voll === "string" ? <p className="zer-sub">{voll}</p> : voll}</div> : null}
    </section>
  );
}
