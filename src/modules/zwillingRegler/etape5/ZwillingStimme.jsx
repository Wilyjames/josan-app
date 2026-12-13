// ============================================================
//  Z1 · ÉTAPE 5b (13.12.2026) — RACCORDEMENT 7, « UNE SEULE VOIX » : le Josan-Knopf porte la bande Zwilling.
//  (Concept ch. 7 : « Le Josan-Knopf porte la bande Zwilling sur chaque écran. ») Clé zwilling:modul_band_1213.
//
//  Dans le tiroir du Josan-Knopf, une section lit le stand que la bande de CET écran a déposé (zwillingStand.js) :
//  même compte, même pire, même meilleure action, même « Warum? ». Rien n'est recalculé et aucune seconde bande n'est
//  montée : c'est la bande, dite par Josan. AUS, ou écran sans bande (vues du Zwilling elles-mêmes) : rien rendu.
// ============================================================
import { tt } from "../../../i18n.js";
import { modulBandAn } from "./schalter.js";
import { useZwillingStand } from "./zwillingStand.js";
import { warumKette } from "./gesten.js";

const CSS = `
.zst{display:flex;flex-direction:column;gap:8px;min-width:0}
.zst-satz{margin:0;font-size:13.5px;font-weight:600;line-height:1.45;overflow-wrap:anywhere}
.zst-satz small{display:block;font-size:12px;font-weight:500;color:var(--tx-muted)}
.zst-k{display:inline-flex;align-items:center;gap:6px;align-self:flex-start;max-width:100%;min-height:36px;padding:0 12px;box-sizing:border-box;border:1px solid transparent;border-radius:999px;background:var(--tinte);color:var(--flaeche);font:inherit;font-size:13px;font-weight:600;cursor:pointer;text-align:left;overflow-wrap:anywhere}
.zst-k:focus-visible{outline:2px solid var(--akzent);outline-offset:2px}
.zst-warum{margin:0;padding:0 0 0 14px;border-left:2px solid var(--linie);list-style:none;display:flex;flex-direction:column;gap:3px}
.zst-warum li{font-size:12px;line-height:1.45;color:var(--tx-body);overflow-wrap:anywhere}
@media(pointer:coarse){.zst-k{min-height:44px}}
`;

/** @param {{ onGehZu?: Function, an?: boolean, stand?: object }} p — `an`, `stand` : bancs et scènes. */
export default function ZwillingStimme({ onGehZu = null, an = undefined, stand = undefined } = {}) {
  const ein = an === undefined ? modulBandAn() : !!an;
  const geteilt = useZwillingStand();
  const st = stand !== undefined ? stand : geteilt;
  const s = ein && st && st.band ? st.band : null;
  if (!s) return null;
  const satz = s.anzahl
    ? `${s.anzahl} ${tt(s.anzahl === 1 ? "Punkt wartet hier" : "Punkte warten hier")}${s.stunden != null ? ` · ${s.stunden} ${tt("Std. im Spiel")}` : ""}`
    : tt(s.ungemessen ? "Noch nicht alles gemessen" : "Hier ist alles im grünen Bereich");
  const kette = s.beste ? warumKette(s.beste, { schutz: s.schutz }).slice(1).filter((k) => k.text && k.text !== s.beste.text).slice(0, 2) : [];
  return (
    <section className="jt-zwilling zst" data-anker="josan-tiroir-zwilling" aria-label={tt("Zwilling auf diesem Schirm")}>
      <style>{CSS}</style>
      <h3 className="jt-h">{tt("Zwilling auf diesem Schirm")}</h3>
      <p className="zst-satz">{satz}<small>{tt(s.modul)} · {tt(s.satz)}{s.geplant ? ` (${tt("geplant")})` : ""}</small></p>
      {s.beste && typeof onGehZu === "function" ? (
        <button type="button" className="zst-k" data-geste="beste-aktion"
          onClick={() => onGehZu({ view: st.view, anker: s.beste.anker || null })}>{tt("Zuerst")}: {tt(s.beste.text)}</button>
      ) : null}
      {kette.length ? <ul className="zst-warum" aria-label={tt("Warum?")}>{kette.map((k, i) => <li key={i}>{tt(k.text)}</li>)}</ul> : null}
    </section>
  );
}
