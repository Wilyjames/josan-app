// ============================================================
//  MESURE (Z1, 13.12.2026) — LA PLUS PETITE SAISIE (clé zwilling:messung_alles_1213) : un geste par cas ouvert, sous son
//  objectif dans « Mein Regelkreis ». « Belegung angepasst » (Unterkunft, après une Planänderung), « Wirtschaftlichkeit
//  geprüft » (Statistiker, par chantier actif). Un clic, rien d'autre à saisir ; le serveur date et garde le geste
//  (zwilling_messung_geste_setzen, profil principal seulement), puis la mesure se relit.
//  Monté seulement quand l'objectif porte des gestes (jamais AUS).
// ============================================================
import { useState } from "react";
import { tt } from "../../../i18n.js";
import { messungPorten, gesteRefusText } from "./laden.js";

const CSS = `
.zmg{grid-column:1/-1;display:flex;flex-direction:column;gap:6px;margin:6px 0 0;padding:0;list-style:none;min-width:0}
.zmg li{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px 12px;min-width:0;padding:8px 10px;border:1px solid var(--tbd-line-weich,rgba(120,120,120,.25));border-radius:var(--tbd-r-l,12px);background:var(--tbd-card,transparent)}
.zmg-text{flex:1 1 12rem;min-width:0;font-size:var(--fs-sm,.875rem);line-height:1.4;color:var(--tbd-ink,inherit);overflow-wrap:anywhere}
.zmg-knopf{flex:0 0 auto;display:inline-flex;align-items:center;justify-content:center;min-height:36px;max-width:100%;padding:6px 14px;border:1px solid var(--tbd-gold,currentColor);border-radius:999px;background:transparent;color:var(--tbd-gold-tief,inherit);font:inherit;font-size:var(--fs-sm,.875rem);font-weight:650;cursor:pointer;white-space:normal;text-align:center}
.zmg-knopf:hover:not(:disabled){background:color-mix(in oklab,var(--tbd-gold,currentColor) 10%,transparent)}
.zmg-knopf:focus-visible{outline:2px solid var(--tbd-ring,var(--tbd-gold,currentColor));outline-offset:2px}
.zmg-knopf:disabled{opacity:.6;cursor:default}
.zmg-paar{display:inline-flex;flex-wrap:wrap;gap:6px;max-width:100%}
.zmg-knopf[data-leise]{border-color:var(--tbd-line,currentColor);color:var(--tbd-body,inherit)}
.zmg-fehler{width:100%;margin:0;font-size:var(--fs-xs,.75rem);color:var(--tbd-gefahr,inherit)}
@media(pointer:coarse){.zmg-knopf{min-height:var(--tap,48px)}}
`;

const punkte = (d) => { const n = Number(d); return `${n > 0 ? "+" : n < 0 ? "−" : ""}${Math.abs(n).toLocaleString("de-DE")} ${Math.abs(n) === 1 ? "Punkt" : "Punkte"}`; };

/** gesten : [{ art, ref, text, knopf, vorschlag? }] — vorschlag (Notation, ligne 124) : deux gestes, Annehmen / Ablehnen ; onNeu : relire la mesure. `porten` : bancs. */
export default function MessungGesten({ gesten = [], onNeu = null, porten = null }) {
  const [laeuft, setLaeuft] = useState(null);
  const [fehler, setFehler] = useState({});
  if (!Array.isArray(gesten) || !gesten.length) return null;
  const P = porten || messungPorten();
  const klick = async (g, wahl = null) => {
    const k = `${g.art}|${g.ref}`;
    if (laeuft) return;
    setLaeuft(k);
    const r = wahl === "an" ? await P.punktBuchen(g.vorschlag) : await P.gesteSetzen(wahl === "ab" ? "notenpunkt_abgelehnt" : g.art, g.ref);
    setLaeuft(null);
    if (r && r.fehler) { setFehler((f) => ({ ...f, [k]: gesteRefusText(r) })); return; }
    setFehler((f) => { const n = { ...f }; delete n[k]; return n; });
    if (typeof onNeu === "function") onNeu();
  };
  return (
    <ul className="zmg" data-anker="zwilling.messung.gesten">
      <style>{CSS}</style>
      {gesten.map((g) => {
        const k = `${g.art}|${g.ref}`;
        return (
          <li key={k} data-geste={g.art}>
            <span className="zmg-text">{tt(g.text)}</span>
            {g.vorschlag ? (
              <span className="zmg-paar">
                <button type="button" className="zmg-knopf" data-geste="messung-geste" data-wahl="an" onClick={() => klick(g, "an")} disabled={!!laeuft} aria-busy={laeuft === k ? "true" : undefined}>
                  {tt("Annehmen")} ({punkte(g.vorschlag.delta)})
                </button>
                <button type="button" className="zmg-knopf" data-geste="messung-geste" data-wahl="ab" data-leise="" onClick={() => klick(g, "ab")} disabled={!!laeuft}>
                  {tt("Ablehnen")}
                </button>
              </span>
            ) : (
              <button type="button" className="zmg-knopf" data-geste="messung-geste" onClick={() => klick(g)} disabled={!!laeuft} aria-busy={laeuft === k ? "true" : undefined}>
                {tt(g.knopf)}
              </button>
            )}
            {fehler[k] ? <p className="zmg-fehler" role="alert">{tt(fehler[k])}</p> : null}
          </li>
        );
      })}
    </ul>
  );
}
