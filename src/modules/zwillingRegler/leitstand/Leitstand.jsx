// ============================================================
//  Z1 · CORRECTIONS APRÈS L'AUDIT (13.12.2026) — LE LEITSTAND COMPLET (clé zwilling:leitstand_voll_1213 ; concept ch. 15).
//  L'écran de la Geschäftsführung et de l'Administrator, en tête de la Lage, à la place de « Kette der Stunde » quand la
//  clé est allumée (éteinte : jamais rendu, « Kette der Stunde » d'hier reste). Dans l'ordre du concept :
//   · le curseur de temps : Vorwoche (rejouée) · diese Woche · nächste Woche (prévision) ;
//   · quatre tuiles d'état : Lücke, Engpass, Bedingungen, Ausnahmen — chacune avec sa fraîcheur ;
//   · la chaîne de l'heure complète (maillon 1 depuis le LV, 6 depuis le statut de Freigabe, 7 depuis les Abrufe) ; un clic
//     sur un maillon : pertes par projet, par profil, par règle ; le Soll avec son origine, l'atteignable, la proposition
//     de resserrer, le signal « nie erreicht » ; un Soll seulement sur un maillon mesuré ;
//   · le poids de chaque profil dans la boucle générale (Soll descendu du Soll général) ;
//   · les exceptions classées par HEURES, chacune avec ses profils touchés et deux ou trois options ; choisir l'option du
//     Zwilling ou une autre écrit l'historique d'autonomie de la ligne du catalogue.
//  Aucun <select>, aucun champ date ; textes allemands ; refus sans mot technique. Enveloppe tb-modul[data-design].
// ============================================================
import { zrHotfix } from "../../../lib/hotfixAnzeige1214.js"; import { useMemo, useState } from "react";   // HOTFIX 14.12 ③
import { tt } from "../../../i18n.js";
import { DROLE_LABEL } from "../../../lib/roles.js";
import { dayDate, isoDay } from "../../../lib/dates.js";
import { SOLL_QUELLEN, bedingungenMessen, bedingungsEinsaetze, sollJeGlied, frische, frischeText } from "../stundenKette.js";
import { REGEL_ANKER } from "../anker.js"; import { autonomieKlickMelden } from "./autonomieBeleg.js";   // VERNETZUNG V6.netz.3 (LOT 32) : clé vernetzung:autonomie_beleg_1217 ; AUS = !lesbarAn(), comme avant
import { katalogProfileFuerRegel } from "../stand.js";
import { ketteVoll, verlusteJeGlied, anteileAusHistorie, sollJeGliederVoll, profilSollAusGesamt, gliedAnzeige } from "./kette.js";
import { wahrheitAn } from "../kettePremium/wahrheit.js";
import { ausnahmen, zustandKacheln, ZEITRAEUME, zeitraumFenster, ausnahmenDeckel } from "./ausnahmen.js";
import { leitstandPorten, refusText, useLeitstandDaten } from "./laden.js";
import { leitstandAn } from "./schalter.js"; import WocheNachspielen from "../q2/WocheNachspielen.jsx"; import { freiZeitraum } from "../q2/wocheNachspielen.js"; import { q2An } from "../q2/schalter.js"; import { hauptursache, hauptursacheText } from "../q2/hauptursache.js"; import { sollDatum, sollDatumText } from "../q2/sollDatum.js";   // Z1 Q2 ligne 80 (AUS : rien) · Z1 Q2 ligne 63 (AUS : rien)
import { premiumUeberallAn } from "../premium/schalter.js"; import LeitstandPremium from "../premium/LeitstandPremium.jsx"; import { VorwocheUebungTor } from "../uebung/VorwocheUebung.jsx"; import EntlastenFalte, { EntlastenGruppe } from "../../../components/EntlastenFalte.jsx";   // Z1 D1 (13.12)
import { wirkungText } from "../q1Konzept/wirkung.js";   // Q1 #48 (zwilling:q1_konzept_1213) : l'effet de chaque geste ; AUS : aucune option ne porte d'effet

export const LS_TITEL = "Leitstand";
const nf = (x, d = 1) => new Intl.NumberFormat("de-DE", { maximumFractionDigits: d }).format(x);
const fmt = (h) => std(h);   // PORTE-3 13.12 : durées en « Std. »
const pz = (a) => `${nf(a * 100)} %`;
const profilName = (p) => DROLE_LABEL[p] || p;
const isoVonWoche = (w) => { const m = w && w.monday ? dayDate(w.monday, 0) : null; return m ? isoDay(m) : ""; };

const CSS = `
.zlv.tb-modul[data-design]{display:flex;flex-direction:column;gap:var(--tbd-s4);margin:0;max-width:none;min-width:0;padding:var(--tbd-s5);border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r-xl);background:var(--tbd-card);box-shadow:var(--tbd-schatten);container-type:inline-size;container-name:zlv;box-sizing:border-box}
.zlv *{box-sizing:border-box}
.zlv-kopf{display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:var(--tbd-s3) var(--tbd-s5);min-width:0}
.zlv-kopf>div{min-width:0;flex:1 1 16rem}
.zlv-ueber{margin:0;font-size:var(--tbd-t-xs);font-weight:650;letter-spacing:.06em;text-transform:uppercase;color:var(--tbd-gold-tief)}
.zlv h2{margin:2px 0 0;font-size:var(--tbd-t-xl);font-weight:700;letter-spacing:-.01em;color:var(--tbd-ink)}
.zlv-kopf p{margin:4px 0 0;font-size:var(--tbd-t-sm);line-height:1.45;color:var(--tbd-body)}
.zlv-zeit{display:inline-flex;flex-wrap:wrap;gap:4px;padding:4px;border:1px solid var(--tbd-line-weich);border-radius:999px;background:var(--tbd-bg);max-width:100%}
.zlv-zeit button{min-height:36px;padding:0 var(--tbd-s3);border:0;border-radius:999px;background:transparent;color:var(--tbd-body);font:inherit;font-size:var(--tbd-t-sm);font-weight:600;cursor:pointer;white-space:nowrap}
.zlv-zeit button[aria-pressed=true]{background:var(--tbd-ink);color:var(--tbd-card)}
.zlv-zeit button:focus-visible,.zlv-glied:focus-visible,.zlv-knopf:focus-visible,.zlv-feld input:focus-visible{outline:2px solid var(--tbd-ring);outline-offset:2px}
.zlv-satz{margin:0;font-size:var(--tbd-t-xs);color:var(--tbd-muted)}
.zlv-kacheln{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--tbd-s2);margin:0;padding:0;list-style:none}
@container zlv (min-width:760px){.zlv-kacheln{grid-template-columns:repeat(4,minmax(0,1fr));gap:var(--tbd-s3)}}
.zlv-kachel{display:flex;flex-direction:column;gap:2px;min-width:0;padding:var(--tbd-s3) var(--tbd-s4);border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r-l);background:var(--tbd-bg)}
.zlv-kachel>span{font-size:var(--tbd-t-xs);font-weight:650;color:var(--tbd-muted);overflow-wrap:anywhere}
.zlv-kachel>b{font-size:var(--tbd-t-xl);font-weight:700;line-height:1.15;font-variant-numeric:tabular-nums;color:var(--tbd-ink);overflow-wrap:break-word;hyphens:auto;-webkit-hyphens:auto}@container zlv (max-width:559px){.zlv-kachel>b{font-size:var(--fs-xl)}}
.zlv-kachel>small{font-size:var(--fs-xs);line-height:1.35;color:var(--tbd-muted);overflow-wrap:anywhere}
.zlv-kachel[data-ton=gefahr]{border-color:color-mix(in oklab,var(--tbd-gefahr) 40%,var(--tbd-line-weich))}.zlv-kachel[data-ton=gefahr]>b{color:var(--tbd-gefahr)}
.zlv-kachel[data-ton=warn]>b{color:var(--tbd-warn)}.zlv-kachel[data-ton=ok]>b{color:var(--tbd-ok)}
.zlv-kette{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--tbd-s2);margin:0;padding:0;list-style:none;min-width:0}
@container zlv (min-width:860px){.zlv-kette{grid-template-columns:repeat(4,minmax(0,1fr))}}
@container zlv (min-width:1100px){.zlv-kette{grid-template-columns:repeat(7,minmax(0,1fr))}}
.zlv-kette>li{display:flex;min-width:0}
.zlv-glied{display:flex;flex-direction:column;gap:6px;width:100%;min-width:0;padding:var(--tbd-s3);border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r-l);background:var(--tbd-bg);color:inherit;font:inherit;text-align:left;cursor:pointer}
.zlv-glied:hover{border-color:var(--tbd-line)}
.zlv-glied[aria-pressed=true]{border-color:var(--tbd-ink);box-shadow:var(--tbd-schatten-hoch)}
.zlv-glied[data-engpass]{border-color:color-mix(in oklab,var(--tbd-gefahr) 55%,var(--tbd-line));background:var(--tbd-gefahr-fl)}
.zlv-gk{display:flex;align-items:center;justify-content:space-between;gap:6px;min-width:0;font-size:var(--tbd-t-xs);font-weight:650;color:var(--tbd-muted)}
.zlv-gk span:first-child{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.zlv-nr{display:inline-flex;align-items:center;justify-content:center;flex:none;width:20px;height:20px;border-radius:999px;border:1px solid var(--tbd-line-weich);background:var(--tbd-card);font-size:var(--fs-xs)}
.zlv-ist{font-size:var(--tbd-t-lg);font-weight:700;font-variant-numeric:tabular-nums;color:var(--tbd-ink)}
.zlv-ist[data-leer]{font-size:var(--tbd-t-sm);font-weight:600;color:var(--tbd-muted)}
.zlv-verl{font-size:var(--tbd-t-xs);font-weight:650;color:var(--tbd-gefahr);font-variant-numeric:tabular-nums}.zlv-verl[data-null]{color:var(--tbd-ok)}
.zlv-meta{display:flex;flex-wrap:wrap;gap:4px 6px;min-width:0}
.zlv-marke{display:inline-flex;align-items:center;min-height:24px;max-width:100%;padding:0 9px;border-radius:999px;border:1px solid var(--tbd-line-weich);background:var(--tbd-card);font-size:var(--fs-sm);font-weight:600;color:var(--tbd-body);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.zlv-marke[data-ton=engpass]{background:var(--tbd-gefahr);border-color:transparent;color:var(--tbd-card,#fff)}
.zlv-marke[data-ton=info]{background:var(--tbd-info-fl);border-color:transparent;color:var(--tbd-info)}
.zlv-marke[data-ton=warn]{background:var(--tbd-warn-fl);border-color:transparent;color:var(--tbd-warn)}
.zlv-marke[data-ton=leitung]{background:var(--tbd-gold-blass);border-color:transparent;color:var(--tbd-gold-tief)}
.zlv-detail{display:flex;flex-direction:column;gap:var(--tbd-s3);padding:var(--tbd-s4);border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r-l);background:var(--tbd-bg);min-width:0}
.zlv-detail h3,.zlv h3{margin:0;font-size:var(--tbd-t-md);font-weight:650;color:var(--tbd-ink)}
.zlv-detail p{margin:0;font-size:var(--tbd-t-sm);line-height:1.45;color:var(--tbd-body);overflow-wrap:anywhere}
.zlv-drei{display:grid;grid-template-columns:minmax(0,1fr);gap:var(--tbd-s3);min-width:0}
@container zlv (min-width:860px){.zlv-drei{grid-template-columns:repeat(3,minmax(0,1fr))}}
.zlv h4{margin:0 0 4px;font-size:var(--tbd-t-sm);font-weight:650;color:var(--tbd-body)}
.zlv-liste{display:flex;flex-direction:column;margin:0;padding:0;list-style:none;min-width:0}
.zlv-liste li{display:flex;align-items:baseline;justify-content:space-between;gap:var(--tbd-s3);padding:6px 0;border-top:1px solid var(--tbd-line-weich);font-size:var(--tbd-t-sm);color:var(--tbd-ink);min-width:0}
.zlv-liste li:first-child{border-top:0}
.zlv-liste li>span{min-width:0;overflow-wrap:anywhere}
.zlv-liste b{white-space:nowrap;font-variant-numeric:tabular-nums}
.zlv-leer{font-size:var(--tbd-t-sm);color:var(--tbd-muted)}
.zlv-reihe{display:flex;flex-wrap:wrap;align-items:center;gap:var(--tbd-s2)}
.zlv-knopf{display:inline-flex;align-items:center;justify-content:center;min-height:38px;max-width:100%;padding:0 var(--tbd-s4);border:1px solid var(--tbd-line);border-radius:999px;background:var(--tbd-card);color:var(--tbd-ink);font:inherit;font-size:var(--tbd-t-sm);font-weight:600;cursor:pointer;text-align:center}
.zlv-knopf:hover:not(:disabled){border-color:var(--tbd-gold);background:var(--tbd-gold-blass)}
.zlv-knopf[data-haupt]{border-color:transparent;background:var(--tbd-ink);color:var(--tbd-card)}
.zlv-knopf:disabled{opacity:.5;cursor:default}
.zlv-feld{display:inline-flex;align-items:center;gap:6px;min-height:38px;padding:0 var(--tbd-s3);border:1px solid var(--tbd-line);border-radius:999px;background:var(--tbd-card);font-size:var(--tbd-t-sm);color:var(--tbd-body)}
.zlv-feld input{width:4rem;border:0;background:transparent;color:var(--tbd-ink);font:inherit;text-align:right;outline:none}
.zlv-hinweis{margin:0;padding:var(--tbd-s2) var(--tbd-s3);border-radius:var(--tbd-r);font-size:var(--tbd-t-sm);background:var(--tbd-warn-fl);color:var(--tbd-warn)}
.zlv-hinweis[data-ton=info]{background:var(--tbd-info-fl);color:var(--tbd-info)}
.zlv-meldung{margin:0;padding:var(--tbd-s2) var(--tbd-s3);border-radius:var(--tbd-r);font-size:var(--tbd-t-sm)}
.zlv-meldung[data-ton=ok]{background:var(--tbd-ok-fl);color:var(--tbd-ok)}.zlv-meldung[data-ton=fehler]{background:var(--tbd-gefahr-fl);color:var(--tbd-gefahr)}
.zlv-raster{display:grid;grid-template-columns:minmax(0,1fr);gap:var(--tbd-s4);min-width:0}
@container zlv (min-width:900px){.zlv-raster{grid-template-columns:minmax(0,1.4fr) minmax(0,1fr)}}
.zlv-aus{display:flex;flex-direction:column;gap:var(--tbd-s2);margin:0;padding:0;list-style:none;min-width:0}
.zlv-aus>li{display:flex;flex-direction:column;gap:var(--tbd-s2);padding:var(--tbd-s3) var(--tbd-s4);border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r-l);background:var(--tbd-bg);min-width:0}
.zlv-aus-kopf{display:flex;align-items:baseline;justify-content:space-between;gap:var(--tbd-s3);min-width:0}
.zlv-aus-kopf b{font-size:var(--tbd-t-sm);font-weight:650;color:var(--tbd-ink);overflow-wrap:anywhere;min-width:0}
.zlv-aus-kopf span{white-space:nowrap;font-size:var(--tbd-t-sm);font-weight:700;font-variant-numeric:tabular-nums;color:var(--tbd-gefahr)}
.zlv-aus-kopf span[data-art=faelle]{color:var(--tbd-muted)}
.zlv-bed{display:grid;grid-template-columns:minmax(0,1fr);gap:var(--tbd-s2);margin:0;padding:0;list-style:none}
@container zlv (min-width:620px){.zlv-bed{grid-template-columns:repeat(2,minmax(0,1fr))}}
.zlv-bed li{display:flex;align-items:center;justify-content:space-between;gap:var(--tbd-s2);padding:var(--tbd-s2) var(--tbd-s3);border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r);background:var(--tbd-bg);font-size:var(--tbd-t-sm);color:var(--tbd-ink);min-width:0}
.zlv-bed li>span{display:flex;flex-direction:column;min-width:0}
.zlv-bed small{font-size:var(--fs-xs);color:var(--tbd-muted)}
.zlv-bed b{white-space:nowrap;font-variant-numeric:tabular-nums}
.zlv-bed li[data-rot] b{color:var(--tbd-gefahr)}.zlv-bed li[data-leer] b{color:var(--tbd-muted);font-weight:600}
.zlv-balken{position:relative;height:6px;border-radius:999px;background:var(--tbd-line-weich);overflow:hidden;margin-top:4px}
.zlv-balken>i{position:absolute;inset:0 auto 0 0;border-radius:999px;background:var(--tbd-gold)}
@media(max-width:640px){.zlv.tb-modul[data-design]{padding:var(--tbd-s4)}.zlv-kachel>b{font-size:var(--tbd-t-lg)}.zlv-glied{padding:10px;gap:4px}.zlv-ist{font-size:var(--tbd-t-md)}}
@media(pointer:coarse){.zlv-knopf,.zlv-feld,.zlv-zeit button{min-height:44px}}
`;

const gueltig = (s) => { const n = Number(String(s || "").replace(",", ".")); return s !== "" && Number.isFinite(n) && n >= 0 && n <= 100; };

/** La vue pure (bancs, scène). */
export function LeitstandAnsicht({ daten, faelle = [], heute, jetzt = new Date(), darf = false, porten = null, neu = () => {}, onGehZu = null, zeitraumStart = "woche", offenStart = null }) {
  const P = useMemo(() => porten || leitstandPorten(), [porten]);
  const [zeitraum, setZeitraum] = useState(zeitraumStart);
  const [offen, setOffen] = useState(offenStart);
  const [entwurf, setEntwurf] = useState("");
  const [laeuft, setLaeuft] = useState(false);
  const [meldung, setMeldung] = useState(null);
  const fenster = zeitraumFenster(zeitraum, heute);
  const r = useMemo(() => {
    if (!daten || !Array.isArray(daten.weeks)) return null;
    const w = daten.weeks.filter((x) => isoVonWoche(x) === fenster.montag);
    const v = ketteVoll(w, { lnState: daten.lnState, istState: daten.istState, projekte: daten.projekte, bis: fenster.bis, stand: daten.stand, vorschau: fenster.vorschau, wahr: daten.wahr || null, historie: daten.historie });   // MESURE · ligne 53
    const q1 = q1Rechnen(daten, faelle, v, heute);   // Q1 (zwilling:q1_konzept_1213) : System, rang 3, goulot, bilan ; AUS : null
    const fq = q1 ? q1.faelle : faelle;
    // fix:stundenkette_wahrheit_1213 : la file pas lue (faelle null) → « nicht gemessen », jamais « in Ordnung » ; AUS : comme hier
    const ungelesen = faelle == null && wahrheitAn();
    // HF1 ligne C #34 (fix:stundenkette_wahrheit_1213) : une condition bloque des heures À VENIR — les 4 semaines qui suivent,
    // comme la Kette der Stunde (hier : les jours échus de la période). La Vorwoche reste la semaine rejouée.
    const bedPlan = wahrheitAn() && zeitraum !== "vorwoche" ? bedingungsEinsaetze(daten.weeks, heute, { lnState: daten.lnState, stand: daten.stand || null }) : v.einsaetze;
    const bed = ungelesen ? bedingungenMessen([], bedPlan).map((b) => ({ ...b, faelle: null, stunden: null, ungelesen: true })) : bedingungenMessen(fq || [], bedPlan);
    const soll = sollJeGliederVoll(daten.soll ? daten.soll.soll : [], anteileAusHistorie(daten.historie ? daten.historie.zeilen : []), { gemessen: v.gemessen, ...(q1 ? { fristen: q1.fristen, vertrag: q1.vertrag } : {}) });
    const kq = q1 ? ketteMitSollEngpass(v.kette, soll) : v.kette;   // Q1 #47 (décision Z1) : goulot = plus grand écart au Soll ; AUS : la chaîne d'hier
    const aus = ausnahmen(fq, { einsaetze: v.einsaetze, fenster: { montag: fenster.montag, bis: fenster.bis }, deckel: ausnahmenDeckel(v.kette), katalogProfile: (regel) => katalogProfileFuerRegel(regel), engpass: q1 ? kq.engpass : null, kette: q1 ? kq : null });
    const gewichte = profilSollAusGesamt(kq, soll, q1 ? [...bed, q1.organisation] : bed, { leitung: daten.soll ? daten.soll.soll : null });   // HF1 ligne 13 : Soll des conditions
    return { ...v, bed, soll, aus, gewichte, kacheln: zustandKacheln({ kette: kq, bed, aus, faelleGelesen: !ungelesen }), ...(q1 ? { kette: kq, bilanz: q1.bilanz } : {}) };
  }, [daten, faelle, fenster.montag, fenster.bis, fenster.vorschau, heute, zeitraum]); useEngpassMelden(r && r.kette);   // Z1 N3 ligne 24 : le goulot du Soll (Q1 #47) commande aussi les listes des Abläufe ; clé n3 AUS : rien
  const schnell1216 = zwillingSchnell1216An(); const verl1216 = useMemo(() => (schnell1216 && offen && r ? verlusteJeGlied(offen, r.einsaetze, faelle, r.gemessen) : undefined), [schnell1216, offen, r, faelle]); if (premiumUeberallAn()) return <LeitstandPremium s={{ daten, r, faelle, jetzt, darf, P, neu, onGehZu, heute, zeitraum, setZeitraum, offen, setOffen, entwurf, setEntwurf, laeuft, setLaeuft, meldung, setMeldung, ...(verl1216 !== undefined ? { verl1216 } : {}) }} />;   // Z1 D1 : zwilling:premium_ueberall_1213 — AUS : la suite, d'hier · FIX-VITESSE 1216 (perf:zwilling_schnell_1216) : les pertes du maillon ouvert, pas à chaque frappe ; AUS : undefined, le calcul d'hier

  const huelle = (kind) => (
    <section className="tb-modul zlv" data-design="ja" data-anker="zwilling.leitstand" aria-label={tt(LS_TITEL)}>
      <style>{CSS}</style>
      <header className="zlv-kopf"><div><p className="zlv-ueber">{tt("Gesamter Regelkreis")}</p><h2>{tt(LS_TITEL)}</h2>{kind}</div></header>
    </section>
  );
  if (!daten) return huelle(<p role="status">{tt("Der Leitstand wird gemessen …")}</p>);
  if (!r) return huelle(<p role="alert">{tt("Der Wochenplan ist nicht gelesen.")} {tt("Keine Zahl wird geschätzt, solange der Plan fehlt.")}</p>);

  const { kette, bed, soll, aus, gewichte, kacheln, einsaetze, gemessen } = r;
  const basis = kette.glieder[0].gemessen ? kette.glieder[0].wirksam : null;
  const f = frische(daten.stand, jetzt);
  const sel = offen ? kette.glieder[offen - 1] : null;
  const selSoll = offen ? soll[offen] : null;
  const verl = offen ? (verl1216 !== undefined ? verl1216 : verlusteJeGlied(offen, einsaetze, faelle, gemessen)) : null;
  const geste = async (ziel, g, wert) => {
    setLaeuft(true); setMeldung(null);
    try {
      const x = await P.sollSetzen({ ziel, geste: g, wert, einheit: wert == null ? null : "anteil", abgeleitet: selSoll ? { wert: selSoll.wert, quelle: selSoll.quelle } : null });
      if (x && x.fehler) setMeldung({ fehler: true, text: tt(refusText(x)) });
      else { setMeldung({ fehler: false, text: tt(g === "zuruecksetzen" ? "Wieder der abgeleitete Wert." : "Soll gespeichert.") }); setEntwurf(""); neu(); }
    } finally { setLaeuft(false); }
  };
  const option = (a, o, i) => {
    const anker = REGEL_ANKER[a.regel];
    if (anker && a.erste && a.erste.id != null && autonomieKlickMelden()) { try { P.autonomieMelden(anker.id, String(a.erste.id), i === 0 ? "ausgefuehrt" : "korrigiert"); } catch { /* la mesure n'empêche jamais le geste */ } }
    if (onGehZu) onGehZu({ view: o.view, anker: o.anker || null });
  };
  const gewListe = Object.entries(gewichte).map(([p, g]) => ({ p, ...g })).filter((g) => g.gewicht > 0).sort((a, b) => b.gewicht - a.gewicht);
  const ZR = zrHotfix(ZEITRAEUME.find((z) => z.key === zeitraum) || freiZeitraum(zeitraum, heute) || ZEITRAEUME[1]);   // HOTFIX 14.12 ③

  return (
    <section className="tb-modul zlv" data-design="ja" data-anker="zwilling.leitstand" data-zeitraum={zeitraum} aria-label={tt(LS_TITEL)}>
      <style>{CSS}</style>
      <header className="zlv-kopf">
        <div>
          <p className="zlv-ueber">{tt("Gesamter Regelkreis")} · {tt(frischeText(f))}</p>
          <h2>{tt(LS_TITEL)}</h2>
          <p>{tt("Jede beauftragte Stunde bis in die Bilanz — gemessen, nie eingetippt. Darunter nur, was Stunden kostet und eine Handlung hat.")}</p>
        </div>
        <div className="zlv-zeit" role="group" aria-label={tt("Zeitraum")}>
          {ZEITRAEUME.map((z) => <button key={z.key} type="button" aria-pressed={zeitraum === z.key} data-zeitraum={z.key} onClick={() => { setZeitraum(z.key); setOffen(null); setMeldung(null); }}>{tt(z.label)}</button>)}
        </div>
      </header>
      <p className="zlv-satz">{tt(ZR.satz)}</p><WocheNachspielen zeitraum={zeitraum} heute={heute} daten={daten} kette={kette} waehlen={(k) => { setZeitraum(k); setOffen(null); setMeldung(null); }} />
      <ul className="zlv-kacheln" aria-label={tt("Zustand")}>
        {kacheln.map((k) => (
          <li key={k.key} className="zlv-kachel" data-kachel={k.key} data-ton={k.ton}>
            <span>{tt(k.titel)}</span>
            <b>{k.wert == null ? tt("nicht gemessen") : k.einheit ? fmt(k.wert) : tt(k.wert)}</b>
            <small>{tt(k.unter)}</small>
          </li>
        ))}
      </ul>
      {r.bilanz ? <BilanzSchluss bilanz={r.bilanz} /> : null}{/* Q1 #33 (zwilling:q1_konzept_1213) — AUS : rien */}{r.bilanz ? <RegelSchleife kette={kette} aus={aus} onGehZu={onGehZu} jetzt={jetzt} /> : null}{/* Q1 #3 : la boucle agit jusqu'à écart 0 — AUS : rien */}
      <ol className="zlv-kette" aria-label={tt("Die sieben Glieder")}>
        {kette.glieder.map((g) => {
          const s = soll[g.nr];
          const sollH = s && basis != null ? sollJeGlied(basis, s.wert) : null;
          return (
            <li key={g.nr}>
              <button type="button" className="zlv-glied" aria-pressed={offen === g.nr} data-glied={g.key} {...(kette.engpass === g.nr ? { "data-engpass": "" } : {})}
                onClick={() => { setOffen(offen === g.nr ? null : g.nr); setEntwurf(""); setMeldung(null); }}>
                <span className="zlv-gk"><span>{tt(g.label)}</span><span className="zlv-nr">{g.nr}</span></span>
                {g.offen > 0 ? <span className="zlv-ist">{fmt(g.ist)}</span> : g.gemessen ? <span className="zlv-ist">{fmt(g.wirksam)}</span> : <span className="zlv-ist" data-leer="">{tt("nicht gemessen")}</span>}
                {g.offen > 0 && g.nr > 1 ? <span className="zlv-verl" data-offen="" {...(g.verlust ? {} : { "data-null": "" })}>{tt(gliedAnzeige(g, fmt).fuss)}</span>
                  : g.gemessen && g.nr > 1 ? <span className="zlv-verl" {...(g.verlust ? {} : { "data-null": "" })}>{g.verlust ? `− ${fmt(g.verlust)}` : tt("ohne Verlust")}</span> : null}
                <span className="zlv-meta">
                  {kette.engpass === g.nr ? <span className="zlv-marke" data-ton="engpass">{tt("Engpass")}</span> : null}
                  {g.geschaetzt ? <span className="zlv-marke" data-ton="info">{tt("geschätzt")}</span> : null}
                  {s && g.nr > 1 ? <span className="zlv-marke" {...(s.quelle === "leitung" ? { "data-ton": "leitung" } : {})}>{tt("Soll")} {pz(s.wert)}{sollH != null ? ` · ${fmt(sollH)}` : ""}</span> : null}
                  {s && s.nieErreicht && g.gemessen ? <span className="zlv-marke" data-ton="warn">{tt("nie erreicht")}</span> : null}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
      {sel ? (
        <div className="zlv-detail" data-anker="zwilling.leitstand.detail" data-glied={sel.key}>
          <h3>{sel.nr}. {tt(sel.label)} · {tt(sel.modul)} · {tt(profilName(sel.profil))}</h3>
          {sel.gemessen
            ? <p>{tt("Ist")}: <b>{fmt(sel.offen > 0 ? sel.ist : sel.wirksam)}</b>{sel.offen > 0 ? ` · ${tt("noch offen")}: ${fmt(sel.offen)}` : ""}{sel.quelle ? ` · ${tt("Quelle")}: ${tt(sel.quelle)}` : ""}{sel.nr > 1 ? ` · ${tt("Verlust")}: ${fmt(sel.verlust)}` : ""}</p>
            : <p>{tt("Dieses Glied wird in diesem Zeitraum nicht gemessen — es zählt weder als Verlust noch als erfüllt.")}</p>}
          <div className="zlv-drei">
            <div>
              <h4>{tt("Verlust je Projekt")}</h4>
              {sel.jeProjekt && sel.jeProjekt.length
                ? <ul className="zlv-liste">{sel.jeProjekt.slice(0, 8).map((p) => <li key={p.projekt}><span>{p.projekt}</span><b>− {fmt(p.verlust)}</b></li>)}</ul>
                : <p className="zlv-leer">{tt("Kein Verlust an diesem Glied.")}</p>}
            </div>
            <div>
              <h4>{tt("Verlust je Profil")}</h4>
              {verl && verl.jeProfil.length
                ? <ul className="zlv-liste">{verl.jeProfil.slice(0, 6).map((p) => <li key={p.profil}><span>{tt(profilName(p.profil))}</span><b>− {fmt(p.stunden)}</b></li>)}</ul>
                : <p className="zlv-leer">{tt(verl ? "Kein Verlust an diesem Glied." : "Für dieses Glied gibt es keine Zuordnung je Schicht.")}</p>}
            </div>
            <div>
              <h4>{tt("Verlust je Ursache")}</h4>
              {verl && verl.jeRegel.length
                ? <ul className="zlv-liste">{verl.jeRegel.slice(0, 6).map((x) => <li key={x.regel}><span>{tt(x.text)}</span><b>− {fmt(x.stunden)}</b></li>)}</ul>
                : <p className="zlv-leer">{tt(verl ? "Kein Verlust an diesem Glied." : "Für dieses Glied gibt es keine Zuordnung je Schicht.")}</p>}
            </div>
          </div>
          {selSoll && sel.nr > 1 ? (
            <>
              <h4>{tt("Soll")}</h4>
              <p>{pz(selSoll.wert)} {tt("der beauftragten Stunden")} · {tt(SOLL_QUELLEN.find((q) => q.key === selSoll.quelle).label)}{q2An() ? <span data-zwilling="zwilling.leitstand.soll-datum"> · {sollDatumText(sollDatum(selSoll, { zeilen: daten && daten.historie ? daten.historie.zeilen : [], nr: sel.nr }), tt)}</span> : null}
                {selSoll.erreichbar != null ? ` · ${tt("erreichbar")}: ${pz(selSoll.erreichbar)}${selSoll.wochen >= 2 && selSoll.wochen < 4 ? ` (${tt("aus")} ${selSoll.wochen} ${tt("Wochen")})` : ""}` : ` · ${tt("erreichbar: noch zu wenig Verlauf")}`}</p>
              {selSoll.nieErreicht ? <p className="zlv-hinweis">{tt(selSoll.wochen >= 2 && selSoll.wochen < 8 ? `In den letzten ${selSoll.wochen} Wochen nie erreicht — Soll prüfen oder die Ursache beheben.` : "In den letzten Wochen nie erreicht — Soll prüfen oder die Ursache beheben.")}</p> : null}{q2An() && selSoll.nieErreicht ? <p className="zlv-hinweis" data-zwilling="zwilling.leitstand.hauptursache">{hauptursacheText(hauptursache(selSoll, verl), { fmt, tt })}</p> : null}
              {selSoll.vorschlag != null ? <p className="zlv-hinweis" data-ton="info">{tt(`${["", "", "Zwei", "Drei"][selSoll.gehaltenWochen] || "Vier"} Wochen gehalten — Vorschlag: enger stellen auf`)} {pz(selSoll.vorschlag)}.</p> : null}
              {darf ? (
                <div className="zlv-reihe">
                  {selSoll.vorschlag != null ? <button type="button" className="zlv-knopf" data-geste="soll-enger" disabled={laeuft || !selSoll.messbar} title={!selSoll.messbar ? tt("Dieses Glied wird noch nicht gemessen.") : undefined} onClick={() => geste(`glied:${sel.nr}`, "ersetzen", selSoll.vorschlag)}>{tt("Vorschlag übernehmen")}</button> : null}
                  {selSoll.quelle !== "leitung"
                    ? <button type="button" className="zlv-knopf" data-geste="soll-bestaetigen" disabled={laeuft || !selSoll.messbar} title={!selSoll.messbar ? tt("Dieses Glied wird noch nicht gemessen.") : undefined} onClick={() => geste(`glied:${sel.nr}`, "bestaetigen", selSoll.wert)}>{tt("Übernehmen")}</button>
                    : <button type="button" className="zlv-knopf" data-geste="soll-zuruecksetzen" disabled={laeuft} onClick={() => geste(`glied:${sel.nr}`, "zuruecksetzen", null)}>{tt("Abgeleiteten Wert nehmen")}</button>}
                  <label className="zlv-feld">{tt("Neues Soll")}<input type="text" inputMode="decimal" value={entwurf} aria-label={tt("Neues Soll in Prozent")} placeholder={nf(selSoll.wert * 100)} onChange={(e) => setEntwurf(e.target.value.replace(/[^0-9.,]/g, ""))} />%</label>
                  <button type="button" className="zlv-knopf" data-haupt="" data-geste="soll-ersetzen" disabled={laeuft || !gueltig(entwurf) || !selSoll.messbar}
                    title={!selSoll.messbar ? tt("Dieses Glied wird noch nicht gemessen.") : !laeuft && !gueltig(entwurf) ? tt("Bitte einen Wert zwischen 0 und 100 % eingeben.") : undefined}
                    onClick={() => geste(`glied:${sel.nr}`, "ersetzen", Number(entwurf.replace(",", ".")) / 100)}>{tt("Ersetzen")}</button>
                </div>
              ) : null}
            </>
          ) : sel.nr === 1 ? <p>{tt("Das Soll der beauftragten Stunden kommt aus dem Vertrag (LV-Hülle des Projekts), sonst aus dem Plan.")}</p> : null}
          {meldung ? <p className="zlv-meldung" data-ton={meldung.fehler ? "fehler" : "ok"} role={meldung.fehler ? "alert" : "status"}>{meldung.text}</p> : null}
        </div>
      ) : null}
      <div className="zlv-raster">
        <section aria-label={tt("Ausnahmen")}>
          <h3>{tt("Ausnahmen")} · {tt("nach Stunden")}</h3>
          {aus.length ? (
            <ul className="zlv-aus" data-anker="zwilling.leitstand.ausnahmen">
              {aus.map((a) => (
                <li key={a.regel} data-regel={a.regel}>
                  <div className="zlv-aus-kopf">
                    <b>{tt(a.text)}{a.faelle > 1 ? ` (${a.faelle})` : ""}</b>
                    {a.stunden != null ? <span>{a.gedeckelt ? "≤ " : a.stundenArt === "geschaetzt" ? "≈ " : ""}{fmt(a.stunden)}</span> : <span data-art="faelle">{a.faelle} {tt(a.faelle === 1 ? "Fall" : "Fälle")}</span>}
                  </div>
                  <span className="zlv-meta">{a.profile.map((p) => <span key={p} className="zlv-marke">{tt(profilName(p))}</span>)}<AusnahmeAlter faelle={faelle} regel={a.regel} heute={heute} /></span>
                  <div className="zlv-reihe">
                    {a.optionen.map((o, i) => (
                      <button key={`${o.text}:${i}`} type="button" className="zlv-knopf" {...(i === 0 ? { "data-haupt": "" } : {})} data-geste="leitstand-option"
                        disabled={!onGehZu} title={!onGehZu ? tt("Für diesen Schritt gibt es kein Ziel-Fenster in deinem Menü.") : undefined} onClick={() => option(a, o, i)}>{tt(o.text)}</button>
                    ))}
                  </div>
                  {a.optionen.slice(1).filter((o) => o.wirkung).map((o) => <span key={`w:${o.text}`} className="zlv-meta" data-wirkung="" style={{ fontSize: "var(--fs-xs)", color: "var(--tx-muted)", lineHeight: 1.4, overflowWrap: "anywhere" }}>{tt(o.text)} — {wirkungText(o.wirkung)}</span>)}{/* Q1 #48 : AUS → rien */}
                </li>
              ))}
            </ul>
          ) : <p className="zlv-leer" role="status">{tt(faelle == null && wahrheitAn() ? "Die Fälle sind nicht gelesen — keine Ausnahme wird geschätzt." : "Keine Ausnahme mit Handlung offen.")}</p>}
        </section>
        <section aria-label={tt("Gewicht der Profile")}>
          <h3>{tt("Gewicht der Profile")}</h3>
          {gewListe.length ? (
            <ul className="zlv-liste" data-anker="zwilling.leitstand.gewichte">
              {gewListe.slice(0, 8).map((g) => (
                <li key={g.p} data-profil={g.p} style={{ flexDirection: "column", alignItems: "stretch" }}>
                  <span style={{ display: "flex", justifyContent: "space-between", gap: 8 }}><span>{tt(profilName(g.p))}</span><b>{pz(g.gewicht)}</b></span>
                  <span className="zlv-balken" aria-hidden="true"><i style={{ width: `${Math.round(g.gewicht * 100)}%` }} /></span>
                  <small className="zlv-leer">{[g.soll_h ? `${tt("Soll")} ${fmt(g.soll_h)}` : "", g.verlust_h ? `${tt("Verlust")} ${fmt(g.verlust_h)}${g.geschaetzt ? ` (${tt("geschätzt")})` : ""}` : "", g.blockiert_h ? `${tt("blockiert")} ${fmt(g.blockiert_h)}${g.blockiert_soll_quelle === "leitung" ? ` (${tt("erlaubt")} ${fmt(g.blockiert_soll_h)})` : ""}` : ""].filter(Boolean).join(" · ")}</small>
                </li>
              ))}
            </ul>
          ) : <p className="zlv-leer">{tt("Noch kein Verlust zu verteilen.")}</p>}
          <h3 style={{ marginTop: "var(--tbd-s4)" }}>{tt("Bedingungen")}</h3>{bedingungenLibellDazu(bed)}{/* QUELLEN L4 (concept:v2_bedingungen_libell_1218 ; AUS : rien) */}
          <ul className="zlv-bed" aria-label={tt("Bedingungen")}>
            {bed.map((b) => {
              const ohneRegel = b.key === "system" || b.ungelesen === true;
              return (
                <li key={b.key} data-bedingung={b.key} {...(b.faelle ? { "data-rot": "" } : ohneRegel ? { "data-leer": "" } : {})}>
                  <span>{tt(b.label)}{tt(profilName(b.profil)) !== tt(b.label) ? <small>{tt(profilName(b.profil))}</small> : null}</span>
                  <b>{ohneRegel && !b.faelle ? tt("nicht gemessen") : !b.faelle ? tt("in Ordnung") : b.stunden != null ? `${fmt(b.stunden)} ${tt("blockiert")}` : `${b.faelle} ${tt(b.faelle === 1 ? "Fall" : "Fälle")}`}</b>
                </li>
              );
            })}
          </ul>
        </section>
      </div>
    </section>
  );
}

/** L'écran monté (Lage de la Geschäftsführung et de l'Administrator). Clé éteinte : null. */
export default function Leitstand({ faelle = [], heute = "", darf = false, drole = "chefin", onGehZu = null, lesen = null, teil = null } = {}) {
  const an = leitstandAn();
  const { daten, neu } = useLeitstandDaten(heute, { lesen, profil: drole, zuerst: teil === "oben" }); faelle = useStabilNachInhalt(faelle, leitstandSchnellAn()); const zuerst = useZuerst(heute, drole, !!daten || teil !== "oben");
  if (!an) return null;
  const Ansicht = leitstandPremiumAn() ? LeitstandPremiumAnsicht : LeitstandAnsicht;   // Z1 (13.12) : zwilling:leitstand_premium_1213 — AUS : la vue d'hier
  const darfR = darf && !!(daten && daten.soll && daten.soll.darf_regeln); if (teil === "oben") return <Ansicht teil={teil} zuerst={zuerst} daten={daten} faelle={faelle} heute={heute} darf={darfR} neu={neu} onGehZu={kachelGehZu(onGehZu, { heute })} zeitraumStart={kachelRueckZeitraum() || undefined} />;   /* S5-LAGE 23.12 : en haut de la Lage, la Kette et ses tuiles ; « rest » : dans « Mehr zur Lage » ; null : l'écran entier */
  return <><V2LageKopf daten={daten} faelle={faelle} heute={heute} lage={lageErgebnis(daten, faelle, heute)} onGehZu={onGehZu} />{teil === "rest" && !leitstandPremiumAn() ? null : <Ansicht teil={teil} daten={daten} faelle={faelle} heute={heute} darf={darfR} neu={neu} onGehZu={kachelGehZu(onGehZu, { heute })} zeitraumStart={kachelRueckZeitraum() || undefined} />}{vuesAn() ? <BeiSicht><PlanspielAusnahmen daten={daten} drole={drole} heute={heute} onGehZu={onGehZu} /></BeiSicht> : null}<EntlastenGruppe><EntlastenFalte id="lage.vorwoche-uebung" titel={tt("Übung mit der Vorwoche")}><VorwocheUebungTor daten={daten} faelle={faelle} heute={heute} /></EntlastenFalte><EntlastenFalte id="lage.langsame-takte" titel={tt("Die langsamen Takte")}><TempoKarte daten={daten} heute={heute} darf={darfR} neu={neu} /></EntlastenFalte></EntlastenGruppe></>;   // J2 13.12 (tableau C l. 82) : Übung mit der Vorwoche — zwilling:vorwoche_uebung_1213 (AUS : rien)   // t7 · Q5 332/336/337 : zwilling:q5_t7_1213 — AUS : null
}
import { AusnahmeAlter } from "../q6/Frische.jsx"; import { std } from "../premium/zahlen.js";   // Z1 · Q6 (13.12) : l'âge de chaque exception (zwilling:q6_konzept_1213 ; AUS : rien)
import { leitstandPremiumAn } from "../leitstandPremium/schalter.js"; import { LeitstandPremiumAnsicht } from "../leitstandPremium/LeitstandPremium.jsx"; import { vuesAn } from "../../planspiel1215/host/vues/schalter.js"; import { PlanspielAusnahmen } from "../../planspiel1215/host/vues/PlanspielVues.jsx";   import { BeiSicht } from "../../../lib/startSchlank.jsx";   /* VITESSE 3 (perf:start_schlank_1218 ; AUS : les enfants tels quels) */   // Z1 · Leitstand ultra premium (13.12) · PLANSPIEL 1215 O6 : « Ausnahmen » (concept:planspiel_1215 ; AUS : rien)
import { q1Rechnen } from "../q1Konzept/rechnen.js"; import { BilanzSchluss } from "../q1Konzept/BilanzSchluss.jsx"; import { ketteMitSollEngpass } from "../q1Konzept/q1Konzept.js"; import { lageErgebnis } from "../leitstandPremium/lageErgebnis.js";   // Q1 (zwilling:q1_konzept_1213)
import { RegelSchleife } from "../q1Konzept/RegelSchleife.jsx"; import { kachelGehZu, kachelRueckZeitraum } from "../../v2/ansicht/warum/kachelWeg.js";   // Q1 #3 (zwilling:q1_konzept_1213)
import TempoKarte from "../q5t7/TempoKarte.jsx"; import { leitstandSchnellAn, useStabilNachInhalt } from "./schnell.js"; /* HOTFIX 14.12 hotfix:leitstand_schnell_1214 (AUS : rien) */   // t7 · Q5 (13.12) : Monat · Soll-Kaskade · Monatsschleife (zwilling:q5_t7_1213 ; AUS : rien)
import { V2LageKopf } from "../../v2/ansicht/V2LageKopf.jsx"; import { bedingungenLibellDazu } from "../../v2/ansicht/bedingungen/BedingungenLibell.jsx";   /* V2 · écrans (concept:v2_ecran_lage_1217 ; AUS : rien) */ import { useZuerst } from "./zuerst1223.js"; import { useEngpassMelden } from "../q2rest/engpassFuehrt.js"; import { zwillingSchnell1216An } from "../perfVitesse1216.js";   // Z1 N3 (13.12) ligne 24 (n3:q2_reste_1213) · FIX-VITESSE 1216 (perf:zwilling_schnell_1216 ; AUS : rien)
