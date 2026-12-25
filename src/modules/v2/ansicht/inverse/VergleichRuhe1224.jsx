// ============================================================
//  JUMEAU-3 · 24.12.2026 — « RUHE » de l'onglet « Vergleich » : Strategie et Zielsuche (ordre du Chef, 14:32 : « trop d'informations en
//  einmal »). Clé commune `zwilling:ruhe_1224`, exactement « an » ; AUS (défaut) : l'onglet d'hier, à l'octet (toutes les cartes l'une sous l'autre).
//  AN : une seule carte en haut dit l'objectif, l'écart et le meilleur pas (les mêmes calculs que les cartes : zielEcht, strategieReal) ;
//  toutes les cartes d'hier sont dessous, entières et OUVERTES (Chef, 25.12.) ; « Alle Modelle und Rechnungen » les replie. Rien n'est supprimé, rien n'est recalculé
//  autrement. Plan non chargé, clé de la Zielsuche éteinte ou profil sans droit : pas de carte calme, l'onglet d'hier (on ne cache pas ce qu'on
//  ne sait pas résumer).
// ============================================================
import { useMemo, useState } from "react";
import { neuUntenAn } from "../../../../lib/neuUnten1221.jsx"; import { tt } from "../../../../i18n.js";
import { schalterAn } from "../../../../lib/schalterKarte.js";
import { V2Stil } from "../Teile.jsx";
import { useAppStand } from "../../anschluss/QuellenBand.jsx";
import { aktuellerLeser } from "../../anschluss/sicht.js";
import { v2InverseReelAn, betragRolle, v2InverseSichtAn } from "./reelSchalter.js";
import { v2InverseAn, istGeschaeftsfuehrung } from "./schalter.js";
import { v2AbwaegungRangAn } from "../rang/schalter.js";
import { ZielOben } from "./zielOben1225.js"; import { ZielPlanHost } from "../../../zielPlan1224/ZielPlanHost.jsx"; import { dreiPlaeneAn } from "../../../zielPlan1224/dreiPlaene.js";
import { zielEcht, strategieReal, echtOptionen, datumText } from "./reelWelt.js";

export const RUHE_SCHALTER = "zwilling:ruhe_1224";
export const vergleichRuheAn = (an = schalterAn) => { try { return an(RUHE_SCHALTER) === true; } catch { return false; } };
const heuteBerlin = () => new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
const ZUSTAND = { bereit: "bereit", zu_bestaetigen: "zu bestätigen", nicht_moeglich: "nicht möglich" };
const zahl = (n, eins, viele) => `${n} ${n === 1 ? eins : viele}`;

/**
 * Les trois lignes, PURES, depuis ce que les cartes calculent déjà. → null si la Zielsuche n'a rien lu.
 * @param z zielEcht(...)   @param s strategieReal(...) ou null (pas la Geschäftsführung)   @param t traduction
 */
export function dreiZeilen(z, s = null, t = (x) => x) {
  if (!z || !z.gelesen) return null;
  const st = z.stand || {}, alle = st.kaesten || 0, offen = st.offen || 0, posten = st.offenePosten || 0;
  const ziel = alle ? `${t("Jede Schicht der nächsten 7 Tage ist voll besetzt")} (${zahl(alle, t("Schicht"), t("Schichten"))}).` : t("Keine Schicht in den nächsten 7 Tagen.");
  const abstand = !alle ? "" : offen ? `${offen} ${t("von")} ${zahl(alle, t("Schicht"), t("Schichten"))} ${t(offen === 1 ? "hat offene Posten" : "haben offene Posten")} (${zahl(posten, t("Posten"), t("Posten"))}).`
    : `${t("Kein offener Posten")}: ${alle} ${t("von")} ${zahl(alle, t("Schicht ist"), t("Schichten sind"))} ${t("voll besetzt")}.`;
  //  le meilleur pas : la variante que la phrase du moteur nomme (« „Sparsam“ ») ; sinon la première de sa liste
  const v = (z.varianten || []).find((x) => x && String(z.satz || "").includes(`„${x.titel}“`)) || (z.varianten || [])[0] || null;
  const schritt = !offen ? t("Kein Schritt nötig.") : v ? `${t(v.titel)}: ${v.stunden} ${t("möglich, wenn bestätigt")} · ${t(ZUSTAND[v.zustand] || v.zustand)}.` : t("Keine Variante gefunden.");
  let strategie = null;
  if (s && s.gelesen && s.ergebnis) {
    const o = (s.ergebnis.optionen || [])[0] || null, tage = s.ergebnis.horizontTage;
    strategie = { titel: `${t("Strategie")} · ${tage} ${t("Tage")} · ${t("Funktion")} ${s.funktion || t("nicht gelesen")}`,
      text: o && o.gewonnenMinuten > 0 ? `${t(o.label)} ${t("ab")} ${datumText(o.verfuegbarAb)}: ${o.text.split(" mehr")[0]} ${t("mehr Dienst")}.` : `${t("Keine der Optionen bringt in diesem Zeitraum mehr Dienst")} (${t("ohne Option")}: ${s.ergebnis.basisText}).` };
  }
  return { ziel, abstand, schritt, nacht: z.nacht && z.nacht.angespannt ? t(z.nacht.text) : "", strategie };
}

function Blick({ stand, heute, rolle, gf }) {
  const rang = v2AbwaegungRangAn();
  const z = useMemo(() => zielEcht(stand, { heute, mitStoerung: true, rolle, rang }), [stand, heute, rolle, rang]);
  const s = useMemo(() => (gf && z.gelesen ? strategieReal(stand, { heute, horizontTage: 30, optionen: echtOptionen(), funktion: z.nacht && z.nacht.angespannt ? z.nacht.angespannt.engpass : null, rolle }) : null), [gf, z, stand, heute, rolle]);
  const d = dreiZeilen(z, s, tt);
  if (!d) return null;
  return (
    <div className="v2e-karte" data-anker="v2.vergleich.ruhe" data-ruhe-blick="">
      <p className="v2e-ueber">{tt("Ziel suchen · echter Plan")}</p>
      <dl className="v2r-drei">
        <div data-zeile="ziel"><dt>{tt("Ziel")}</dt><dd>{d.ziel}</dd></div>
        {d.abstand ? <div data-zeile="abstand"><dt>{tt("Abstand")}</dt><dd>{d.abstand}</dd></div> : null}
        {dreiPlaeneAn() && z.stand && z.stand.offen ? null : <div data-zeile="schritt"><dt>{tt("Bester Schritt")}</dt><dd><b>{d.schritt}</b></dd></div>}
        {d.strategie ? <div data-zeile="strategie"><dt>{d.strategie.titel}</dt><dd>{d.strategie.text}</dd></div> : null}
      </dl>
      {d.nacht ? <p className="v2e-leise">{d.nacht}</p> : null}
    </div>
  );
}
const RUHE_CSS = ".v2e .v2r-drei{display:grid;gap:.625rem;margin:0}.v2e .v2r-drei>div{display:grid;grid-template-columns:minmax(7rem,11rem) minmax(0,1fr);gap:.125rem 1rem;align-items:baseline}"
  + ".v2e .v2r-drei dt{font-size:var(--fs-sm);font-weight:550;color:var(--tinte-leise,var(--muted))}.v2e .v2r-drei dd{margin:0;font-size:var(--fs-md);line-height:1.45;overflow-wrap:anywhere}"
  + ".v2e .v2r-drei>div+div{padding-top:.625rem;border-top:1px solid color-mix(in srgb,currentColor 10%,transparent)}"
  + ".v2r-alle>summary{display:flex;align-items:baseline;flex-wrap:wrap;gap:.25rem .75rem;min-height:2.75rem;padding:.625rem .25rem;cursor:pointer;font-size:var(--fs-md);font-weight:600;list-style:none}"
  + ".v2r-alle>summary::-webkit-details-marker{display:none}.v2r-alle>summary::before{content:\"\";align-self:center;flex:none;width:.375rem;height:.375rem;border:solid currentColor;border-width:0 .09375rem .09375rem 0;transform:rotate(-45deg);transition:transform .18s;opacity:.7}"
  + ".v2r-alle[open]>summary::before{transform:rotate(45deg)}.v2r-alle>summary>small{font-size:var(--fs-sm);font-weight:400;opacity:.75}.v2r-alle>summary:focus-visible{outline:.125rem solid currentColor;outline-offset:.125rem;border-radius:.5rem}"
  + ".v2r-alle .v2e .v2e-karte[data-varianten] .v2e-satz{font-size:var(--fs-md);font-weight:500;line-height:1.5;letter-spacing:0}"   // la décision est dans la carte du haut : la longue phrase n'a plus à crier
  + "@container (max-width:34rem){.v2e .v2r-drei>div{grid-template-columns:minmax(0,1fr)}}@media(max-width:34rem){.v2e .v2r-drei>div{grid-template-columns:minmax(0,1fr)}}@media(prefers-reduced-motion:reduce){.v2r-alle>summary::before{transition:none}}";

function Ruhe({ kinder }) {
  const stand = useAppStand(), heute = heuteBerlin(), rolle = betragRolle(), gf = v2InverseAn() && istGeschaeftsfuehrung();
  const [auf, setAuf] = useState(true), [war, setWar] = useState(true);   // ordre du Chef, 25.12.2026 (ECRANS-REVENIR-1225.md, cause 4) : les deux Szenarien côte à côte se voient à l'ouverture, sans un clic de plus qu'avant
  const lesbar = !!stand && Array.isArray(stand.weeks) && stand.weeks.length > 0;
  if (!lesbar) return <>{kinder}</>;   // plan non chargé : rien à résumer, l'onglet d'hier
  return (
    <>
      <section className="v2e" aria-label={tt("Ziel, Abstand, bester Schritt")}><V2Stil /><style>{RUHE_CSS}</style><Blick stand={stand} heute={heute} rolle={rolle} gf={gf} /></section>
      <ZielPlanHost offene />
      <details className="v2r-alle" data-anker="v2.vergleich.alle" open={auf} onToggle={(e) => { setAuf(e.currentTarget.open); if (e.currentTarget.open) setWar(true); }}>
        <summary>{tt("Alle Modelle und Rechnungen")}<small>{neuUntenAn() ? tt("Vergleich der echten Woche, engste Nacht, Varianten, Strategie, Gewissheit und Abwägung") : tt("Vergleich der echten Woche, engste Nacht, Varianten, Strategie, Gewissheit und Abwägung, Szenarien A und B")}</small></summary>
        {auf || war ? <ZielOben.Provider value={true}>{kinder}</ZielOben.Provider> : null}
      </details>
    </>
  );
}

/** Le raccord dans l'hôte de l'onglet (ReglerSeite) : `kinder` = ce que l'onglet rend, `aktiv` = l'onglet est ouvert.
 *  Clé AUS, autre onglet, Zielsuche éteinte ou profil sans droit plan : `kinder`, le même élément. */
export function vergleichRuhe(kinder, aktiv = true) {
  if (!aktiv || !vergleichRuheAn() || !v2InverseReelAn() || (v2InverseSichtAn() && !aktuellerLeser().darf.plan)) return kinder;
  return <Ruhe kinder={kinder} />;
}
