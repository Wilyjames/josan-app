// ============================================================
//  V2 · ÉCRANS · Teile.jsx — les pièces communes des ajouts V2 : la feuille, la marque « neu · V2 », le bandeau
//  « Kopie », la pastille de verdict (icône + mot + id, jamais la couleur seule) et le bloc de verdict.
// ============================================================
import { tt } from "../../../i18n.js";
import { V2E_CSS, V2E_ECHT_CSS } from "./stil.js"; import { daumenCss } from "./daumen/stil.js";   /* I154p : fix:v2_daumen_ziel_1219 (AUS : "", la feuille d'hier à l'octet) */ import { ciblesDazu } from "./tippziele1219.js"; import { feinDazu } from "./feinschliff1219.js";   /* css:v2_feinschliff_1219 (AUS : "") */   /* fix:v2_r2_cibles_1219 (AUS : "") */ import { warumDazu } from "./warum/Warum.jsx";   /* V2-MZ Lot C : « Warum? » sous chaque verdict (concept:v2_warum_1218 ; AUS : rien) */ import { stempelDazu } from "../quellen/montage.jsx";   /* QUELLEN : tampon « Stand hh:mm · Quelle » (concept:v2_quellen_1218 ; AUS : rien) */
import { seitenDazu } from "./seiten1221.js";   /* C2-CSS-PAGES-V2 : css:v2_<pages>_1221 (AUS : "", à l'octet) */ import { ohneDazu, ohneMarkeAn } from "./ohneMarke1219.js";   /* css:v2_ohne_marke_1219 (AUS : rien) */
import { kennungText, kennungTitel } from "./ohneIdNull.js"; /* K-OHNE-ID-NULL (concept:v2_ohne_id_null_1219 ; AUS : à l'octet) */ import { KOPIE_SATZ } from "./tranche172.js"; import { QuellenBand } from "../anschluss/QuellenBand.jsx"; import { v2EchteDatenAn } from "../anschluss/schalter.js";   /* V2-RACCORD LOT 4 : concept:v2_echte_daten_1217 (AUS : rien) */ import { quellenUnten } from "./quellenUnten1221Punkt.js";   /* C2-QUELLEN-UNTEN : css:v2_quellen_unten_1221 (AUS : l'élément tel quel) */

export const V2Stil = () => <style>{(v2EchteDatenAn() ? V2E_CSS + V2E_ECHT_CSS : V2E_CSS) + daumenCss() + ciblesDazu() + seitenDazu() + feinDazu() + ohneDazu()}</style>;   /* RECETTE VISUELLE 19.12 : données réelles AN → V2E_ECHT_CSS (cartes à 390) ; AUS : V2E_CSS seul, à l'octet */
export const NeuMarke = () => ohneMarkeAn() ? null : <span className="v2e-marke" data-v2-neu="">{tt("neu · V2")}</span>;

const WORT = { bereit: "bereit", zu_bestaetigen: "zu bestätigen", nicht_moeglich: "nicht möglich" };
const IKON = {
  bereit: <path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />,
  zu_bestaetigen: <><circle cx="8" cy="8" r="5.5" fill="none" stroke="currentColor" strokeWidth="1.6" /><path d="M8 5v3.2l2 1.3" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></>,
  nicht_moeglich: <path d="M4.5 4.5l7 7M11.5 4.5l-7 7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />,
};

export function KopieBand() { if (v2EchteDatenAn()) return quellenUnten(<QuellenBand />);
  return (
    <p className="v2e-kopie" role="note" data-v2-kopie="">
      <svg viewBox="0 0 16 16" aria-hidden="true"><rect x="2.5" y="4.5" width="8" height="9" rx="1.5" fill="none" stroke="currentColor" strokeWidth="1.4" /><path d="M5.5 4.5V3a.5.5 0 0 1 .5-.5h7a.5.5 0 0 1 .5.5v8.5a.5.5 0 0 1-.5.5h-2" fill="none" stroke="currentColor" strokeWidth="1.4" /></svg>
      {tt(KOPIE_SATZ)}
    </p>
  );
}

/** La pastille : `vor` (« A · ») devant le mot ; `onClick` en fait un bouton (toucher : le détail). */
export function VerdiktChip({ v, vor = "", onClick = null, offen = undefined }) {
  if (!v) return null;
  const inhalt = <><svg viewBox="0 0 16 16" aria-hidden="true">{IKON[v.zustand]}</svg>{vor}{tt(WORT[v.zustand] || v.zustand)}</>;
  const attr = { className: "v2e-vd", "data-zustand": v.zustand, "data-verdikt-id": v.id || "" };
  return onClick
    ? <button type="button" {...attr} aria-expanded={offen} onClick={onClick}>{inhalt}</button>
    : <span {...attr}>{inhalt}</span>;
}

/** Le bloc : pastille, Baustelle, id court, raisons, sources lues / non lues, et ce qu'on ajoute en dessous. */
export function VerdiktBlock({ v, titel = "", children = null }) {
  if (!v) return null;
  return (
    <div className="v2e-block" data-verdikt={v.id}>
      <div className="v2e-reihe"><VerdiktChip v={v} /><b>{titel || `${tt("Baustelle")} ${v.baustelle}`}</b><span className="v2e-id" title={kennungTitel(v.id)}>{kennungText(v.kurz)}</span></div>
      {v.gruende.length ? <ul>{v.gruende.map((g) => <li key={g}>{tt(g)}</li>)}</ul> : null}
      <div className="v2e-quellen" aria-label={tt("Quellen")}>
        {Object.entries(v.quellen).map(([k, s]) => <span key={k} className="v2e-chip" data-gelesen={s === "gelesen" ? "ja" : "nein"}>{tt(k)}: {tt(s)}</span>)}
      </div>
      {stempelDazu(v.quellen)}{children}{warumDazu(v)}
    </div>
  );
}
