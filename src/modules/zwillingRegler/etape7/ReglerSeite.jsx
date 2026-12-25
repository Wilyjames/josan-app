// ============================================================
//  Z1 · ÉTAPE 7 (13.12.2026) — « REGLER » : un objectif, tous ses paramètres ; le simulateur commun ; l'autonomie ;
//  le paramétrage sur une page (clé zwilling:regler_1213 ; AUS : jamais rendu).
//
//  Une carte dans « Mein digitaler Zwilling » (tout le bureau : lire et s'entraîner ; la Leitung règle) ouvre un panneau
//  plein écran (portail vers <body>, enveloppe tb-modul[data-design] : jetons du design, clair et sombre) :
//    · Ziele              — chaque objectif « Schritte fristgerecht » : Ist (4 semaines), Soll et son origine, atteignable,
//                           12 semaines, chaque Frist d'étape et l'effet REJOUÉ de ses variantes ; on coche, on simule,
//                           la Leitung applique (exactement ce qui a été simulé) ;
//    · Szenarien          — l'Ersatz-Simulation sur tout le catalogue (absences + Vertretung), en Übung ou en Entwurf ;
//    · Selbstständigkeit  — le niveau 1–5 de chaque ligne du catalogue, sa limite et son historique (Geschäftsführung) ;
//    · Übersicht          — la matrice : profil, comptes, absent, Vertretung, Fristen propres, lignes, niveaux ;
//    · Verlauf            — les derniers réglages.
//  Aucun <select>, aucun champ date ; les refus en allemand simple (REFUS), jamais le message brut.
//  LE PORTAIL (n°301) : le cadre de « Mein digitaler Zwilling » porte `container-type`, bloc conteneur des position:fixed ;
//  sur place, le voile se recadrerait sur la carte. Il va donc au corps du document, après un clic, une seule fois. La page
//  du menu « Regler » (ReglerAnsicht, 13.12) n'en a pas : elle est posée dans la vue, sans voile.
// ============================================================
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";   // LE PORTAIL (n°301) : le panneau plein écran du Regler va au corps, après un clic — sur place, un parent à container-type/backdrop-filter recadrerait le voile.
import { tt } from "../../../i18n.js";
import { BUERO_PROFILE } from "../stand.js"; import { listeSoll1219, listeSollText1219, kachelOhneSoll1219 } from "./zieleSoll1219.js";   // AUDIT-SELBST D5 (fix:ziele_soll_1219 ; AUS : à l'octet)
import { profilName } from "../components/VerteilungRegler.jsx";
import { reglerPorten, refusText, STUFEN, rejeuText, reglerAn } from "./stand.js"; import { einstellungNachlesen } from "../leitstand/einstellungSofort1225.js";
import ReglerMatrixZiele from "../conceptReste/ReglerMatrixZiele.jsx"; import { conceptResteAn } from "../conceptReste/schalter.js"; import { Titulare, DossierWahl, ReglerBreit } from "../conceptReste/ReglerReste.jsx";   // Z1 C16 (13.12) : zwilling:concept_reste_1213 — AUS : rien
import KettenZiele from "./KettenZiele.jsx";   // Z1 (13.12) : les objectifs de la chaîne de l'heure (étape 3) ; sa clé éteinte : null
import { Wahl, ZielePremium, SzenarienPremium, AutonomiePremium, UebersichtPremium, VerlaufPremium, GliederPremium, FristenPremium, VergleichPremium, LadenPremium, LadenHeute, FehlerPremium, FehlerHeute } from "../reglerPremium/index.jsx"; import { tiefDarf, simulierenDarf } from "../../../lib/planspielRecht1223.js"; import NurAnsehen from "../NurAnsehen.jsx";   // HOTFIX 3 (13.12) : zwilling:regler_premium_1213 (AUS : les onglets d'aujourd'hui)

export const RG_TITEL = "Regler & Simulation";
export const RG_SATZ = "Ein Ziel, alle Stellschrauben — vorher auf den letzten vier Wochen durchgespielt.";
const SEITE = 40;
const wt = (n) => `${String(Math.round(Number(n) * 10) / 10).replace(".", ",")} ${Number(n) === 1 ? "Werktag" : "Werktage"}`;
const zahl = (x) => (x == null ? "–" : String(Math.round(Number(x) * 10) / 10).replace(".", ","));
const zeit = (iso) => { try { return new Date(iso).toLocaleString("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }); } catch { return ""; } };
const norm = (s) => String(s || "").toLocaleLowerCase("de").normalize("NFD").replace(/[̀-ͯ]/g, "");
const HERKUNFT = Object.freeze({ leitung: "von der Leitung", verlauf: "aus dem Verlauf (beste Wochen)", ausgangswert: "Ausgangswert", abgeleitet: "aus dem Ablauf-Modell", vertrag: "aus dem Vertrag" });

const CSS = `
.zrg-karte{display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:var(--tbd-s4);padding:var(--tbd-s4) var(--tbd-s5);border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r-l);background:linear-gradient(135deg,color-mix(in oklab,var(--tbd-info) 7%,var(--tbd-card)),var(--tbd-card) 60%);box-shadow:var(--tbd-schatten);min-width:0}
.zrg-karte-ikon{display:inline-flex;align-items:center;justify-content:center;width:44px;height:44px;border-radius:12px;background:var(--tbd-info-fl);color:var(--tbd-info)}
.zrg-karte h3{margin:0;font-size:var(--tbd-t-md);font-weight:650;color:var(--tbd-ink)}
.zrg-karte p{margin:2px 0 0;font-size:var(--tbd-t-sm);line-height:1.45;color:var(--tbd-body)}
@media(max-width:640px){.zrg-karte{grid-template-columns:auto minmax(0,1fr)}.zrg-karte>.zrg-knopf{grid-column:1/-1;justify-self:stretch}}
.zrg-knopf{display:inline-flex;align-items:center;justify-content:center;gap:var(--tbd-s2);min-height:40px;padding:0 var(--tbd-s4);box-sizing:border-box;border:1px solid var(--tbd-line);border-radius:999px;background:var(--tbd-card);color:var(--tbd-ink);font:inherit;font-size:var(--tbd-t-sm);font-weight:600;cursor:pointer;white-space:nowrap;transition:background var(--tbd-tr),border-color var(--tbd-tr)}
.zrg-knopf:hover:not(:disabled){border-color:var(--tbd-gold);background:var(--tbd-gold-blass)}
.zrg-knopf[data-haupt]{border-color:transparent;background:var(--tbd-ink);color:var(--tbd-card)}
.zrg-knopf[data-haupt]:hover:not(:disabled){background:color-mix(in oklab,var(--tbd-ink) 86%,var(--tbd-gold));color:var(--tbd-card)}
.zrg-knopf:disabled{opacity:.5;cursor:default}
.zrg-knopf:focus-visible,.zrg-chip:focus-visible,.zrg-tab:focus-visible,.zrg-zu:focus-visible,.zrg-ziel:focus-visible,.zrg-eingabe:focus-visible{outline:2px solid var(--tbd-ring);outline-offset:2px}
.zrg-ueber.tb-modul[data-design]{position:fixed;inset:0;z-index:2000;display:flex;justify-content:center;align-items:stretch;max-width:none;margin:0;padding:0;background:color-mix(in oklab,var(--tbd-ink) 38%,transparent);backdrop-filter:blur(3px)}
.zrg-panel{display:flex;flex-direction:column;width:min(1180px,100%);height:100%;box-sizing:border-box;background:var(--tbd-bg);color:var(--tbd-ink);box-shadow:var(--tbd-schatten-hoch);overflow:hidden}
.zrg-ueber .zrg-panel:focus,.zrg-ueber .zrg-panel:focus-visible{outline:none !important}
@media(min-width:900px){.zrg-panel{height:calc(100% - 48px);margin:24px auto;border-radius:var(--tbd-r-xl);border:1px solid var(--tbd-line-weich)}}
.zrg-kopf{display:flex;flex-direction:column;gap:var(--tbd-s3);padding:var(--tbd-s5) var(--tbd-s5) 0;border-bottom:1px solid var(--tbd-line-weich);background:var(--tbd-card)}
.zrg-kopf-zeile{display:flex;align-items:flex-start;justify-content:space-between;gap:var(--tbd-s3);min-width:0}
.zrg-kopf h2{margin:0;font-size:var(--tbd-t-xl);font-weight:700;letter-spacing:-.01em}
.zrg-kopf p{margin:4px 0 0;font-size:var(--tbd-t-sm);line-height:1.45;color:var(--tbd-body)}
.zrg-zu{flex:none;display:inline-flex;align-items:center;justify-content:center;width:40px;height:40px;border:1px solid var(--tbd-line);border-radius:999px;background:var(--tbd-card);color:var(--tbd-ink);cursor:pointer}
.zrg-tabs{display:flex;gap:var(--tbd-s1);margin:0 calc(-1 * var(--tbd-s2));overflow-x:auto;scrollbar-width:none}
.zrg-tabs::-webkit-scrollbar{display:none}
.zrg-tab{position:relative;flex:none;min-height:44px;padding:0 var(--tbd-s3);border:0;background:transparent;color:var(--tbd-body);font:inherit;font-size:var(--tbd-t-sm);font-weight:600;cursor:pointer;white-space:nowrap}
.zrg-tab[aria-selected=true]{color:var(--tbd-ink)}
.zrg-tab[aria-selected=true]::after{content:"";position:absolute;left:var(--tbd-s3);right:var(--tbd-s3);bottom:-1px;height:2px;border-radius:2px;background:var(--tbd-gold)}
.zrg-koerper{flex:1 1 auto;overflow-y:auto;overscroll-behavior:contain;padding:var(--tbd-s5);display:flex;flex-direction:column;gap:var(--tbd-s4);min-width:0}
.zrg-meldung{margin:0;padding:var(--tbd-s3) var(--tbd-s4);border-radius:var(--tbd-r);font-size:var(--tbd-t-sm)}
.zrg-meldung[data-ton=ok]{background:var(--tbd-ok-fl);color:var(--tbd-ok)}
.zrg-meldung[data-ton=fehler]{background:var(--tbd-gefahr-fl);color:var(--tbd-gefahr)}
.zrg-leer{margin:0;padding:var(--tbd-s6) var(--tbd-s4);text-align:center;color:var(--tbd-body);font-size:var(--tbd-t-sm)}
.zrg-hinweis{margin:0;font-size:var(--tbd-t-xs);line-height:1.5;color:var(--tbd-muted)}
.zrg-raster{display:grid;grid-template-columns:minmax(0,1fr);gap:var(--tbd-s3);margin:0;padding:0;list-style:none;min-width:0}
@media(min-width:760px){.zrg-raster{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(min-width:1100px){.zrg-raster{grid-template-columns:repeat(3,minmax(0,1fr))}}
.zrg-ziel{display:flex;flex-direction:column;gap:var(--tbd-s2);width:100%;box-sizing:border-box;padding:var(--tbd-s4);border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r-l);background:var(--tbd-card);color:var(--tbd-ink);font:inherit;text-align:left;cursor:pointer;transition:border-color var(--tbd-tr),box-shadow var(--tbd-tr)}
.zrg-ziel:hover{border-color:var(--tbd-line);box-shadow:var(--tbd-schatten-hoch)}
.zrg-ziel b{font-size:var(--tbd-t-md);font-weight:650;overflow-wrap:anywhere}
.zrg-ziel span{font-size:var(--tbd-t-xs);color:var(--tbd-muted)}
.zrg-balken{height:6px;border-radius:999px;background:var(--tbd-line-weich);overflow:hidden}
.zrg-balken>i{display:block;height:100%;border-radius:999px;background:var(--tbd-ok)}
.zrg-balken[data-ton=warn]>i{background:var(--tbd-warn)}
.zrg-balken[data-ton=gefahr]>i{background:var(--tbd-gefahr)}
.zrg-zurueck{align-self:flex-start}
.zrg-kacheln{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--tbd-s3);margin:0;padding:0;list-style:none}
@media(min-width:760px){.zrg-kacheln{grid-template-columns:repeat(4,minmax(0,1fr))}}
.zrg-kachel{display:flex;flex-direction:column;gap:2px;min-width:0;padding:var(--tbd-s3) var(--tbd-s4);border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r);background:var(--tbd-card);box-shadow:var(--tbd-schatten)}
.zrg-kachel strong{font-size:var(--tbd-t-xxl);font-weight:700;line-height:1.1;font-variant-numeric:tabular-nums}
.zrg-kachel span{font-size:var(--tbd-t-xs);font-weight:600;color:var(--tbd-muted)}
.zrg-kachel small{font-size:var(--tbd-t-xs);color:var(--tbd-body)}
.zrg-wochen{display:flex;align-items:flex-end;justify-content:space-between;gap:6px;box-sizing:border-box;height:88px;padding:var(--tbd-s3) var(--tbd-s4);border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r);background:var(--tbd-card)}
.zrg-wochen>.zrg-saeule{display:block;flex:1 1 0;min-width:0;max-width:30px;border-radius:6px 6px 2px 2px;background:color-mix(in oklab,var(--tbd-info) 45%,var(--tbd-card))}
.zrg-wochen>.zrg-saeule[data-ton=unter]{background:color-mix(in oklab,var(--tbd-warn) 45%,var(--tbd-card))}
.zrg-block{display:flex;flex-direction:column;gap:var(--tbd-s3);padding:var(--tbd-s4);border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r-l);background:var(--tbd-card);min-width:0}
.zrg-block>h3{margin:0;font-size:var(--tbd-t-md);font-weight:650}
.zrg-block-kopf{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:var(--tbd-s2)}
.zrg-meta{font-size:var(--tbd-t-xs);color:var(--tbd-muted);overflow-wrap:anywhere}
.zrg-chips{display:flex;flex-wrap:wrap;gap:var(--tbd-s2);margin:0;padding:0;list-style:none;min-width:0}
.zrg-chip{display:inline-flex;flex-direction:column;align-items:flex-start;justify-content:center;gap:1px;min-height:36px;padding:4px var(--tbd-s3);border:1px solid var(--tbd-line);border-radius:14px;background:var(--tbd-card);color:var(--tbd-body);font:inherit;font-size:var(--tbd-t-xs);font-weight:600;cursor:pointer;text-align:left}
.zrg-chip small{font-weight:500;opacity:.8;font-variant-numeric:tabular-nums}
.zrg-chip[aria-pressed=true]{border-color:var(--tbd-ink);background:var(--tbd-ink);color:var(--tbd-card)}
.zrg-chip:disabled{opacity:.45;cursor:default}
.zrg-stufen .zrg-chip{min-width:46px;align-items:center;text-align:center}
@media(pointer:coarse){.zrg-chip{min-height:42px}}
.zrg-reihe{display:flex;flex-wrap:wrap;align-items:center;justify-content:flex-end;gap:var(--tbd-s2)}
.zrg-eingabe{min-height:44px;padding:0 var(--tbd-s3);box-sizing:border-box;border:1px solid var(--tbd-line);border-radius:var(--tbd-r);background:var(--tbd-bg);color:var(--tbd-ink);font:inherit;font-size:var(--tbd-t-sm);min-width:0}
.zrg-soll{display:flex;flex-wrap:wrap;align-items:center;gap:var(--tbd-s2)}
.zrg-soll .zrg-eingabe{width:6.5rem}
.zrg-ergebnis{display:flex;flex-direction:column;gap:6px;margin:0;padding:0;list-style:none}
.zrg-ergebnis li{display:flex;flex-wrap:wrap;justify-content:space-between;gap:var(--tbd-s1) var(--tbd-s3);padding:var(--tbd-s2) 0;border-top:1px solid var(--tbd-line-weich);font-size:var(--tbd-t-sm)}
.zrg-ergebnis li:first-child{border-top:0}
.zrg-delta[data-ton=gut]{color:var(--tbd-ok);font-weight:650}
.zrg-delta[data-ton=schlecht]{color:var(--tbd-gefahr);font-weight:650}
.zrg-marke{display:inline-flex;align-items:center;min-height:22px;padding:0 8px;border-radius:999px;background:var(--tbd-bg);border:1px solid var(--tbd-line-weich);color:var(--tbd-body);font-size:var(--tbd-t-xs);font-weight:600;white-space:nowrap}
.zrg-marke[data-ton=info]{background:var(--tbd-info-fl);border-color:transparent;color:var(--tbd-info)}
.zrg-marke[data-ton=warn]{background:var(--tbd-warn-fl);border-color:transparent;color:var(--tbd-warn)}
.zrg-marke[data-ton=ok]{background:var(--tbd-ok-fl);border-color:transparent;color:var(--tbd-ok)}
.zrg-liste{display:flex;flex-direction:column;gap:var(--tbd-s3);margin:0;padding:0;list-style:none}
.zrg-zeile{display:flex;flex-direction:column;gap:var(--tbd-s2);padding:var(--tbd-s4);border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r-l);background:var(--tbd-card);min-width:0}
.zrg-zeile h4{margin:0;font-size:var(--tbd-t-sm);font-weight:650;line-height:1.4;overflow-wrap:anywhere}
.zrg-oben{display:flex;flex-wrap:wrap;align-items:center;gap:var(--tbd-s2)}
.zrg-matrix{display:grid;grid-template-columns:minmax(0,1fr);gap:var(--tbd-s3);margin:0;padding:0;list-style:none}
@media(min-width:900px){.zrg-matrix{grid-template-columns:repeat(3,minmax(0,1fr))}}
.zrg-m-karte{display:flex;flex-direction:column;gap:var(--tbd-s2);padding:var(--tbd-s4);border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r-l);background:var(--tbd-card);min-width:0}
.zrg-m-karte dl{display:grid;grid-template-columns:auto 1fr;gap:4px var(--tbd-s3);margin:0;font-size:var(--tbd-t-sm)}
.zrg-m-karte dt{color:var(--tbd-muted)}
.zrg-m-karte dd{margin:0;color:var(--tbd-ink);text-align:right;font-variant-numeric:tabular-nums}
.zrg-verlauf{display:flex;flex-direction:column;margin:0;padding:0;list-style:none;border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r-l);background:var(--tbd-card)}
.zrg-verlauf li{display:flex;flex-direction:column;gap:3px;padding:var(--tbd-s3) var(--tbd-s4);border-top:1px solid var(--tbd-line-weich);font-size:var(--tbd-t-sm);overflow-wrap:anywhere}
.zrg-verlauf li:first-child{border-top:0}
.zrg-verlauf span{font-size:var(--tbd-t-xs);color:var(--tbd-muted)}
.zrg-ueber.tb-modul[data-seite]{position:static;inset:auto;z-index:auto;display:block;background:none;backdrop-filter:none}
.zrg-ueber[data-seite] .zrg-panel{width:100%;max-width:1180px;height:auto;margin:0 auto;border-radius:var(--tbd-r-xl);border:1px solid var(--tbd-line-weich);overflow:visible}
.zrg-ueber[data-seite] .zrg-koerper{overflow:visible}
@media(max-width:640px){.zrg-kopf{padding:var(--tbd-s4) var(--tbd-s4) 0}.zrg-koerper{padding:var(--tbd-s4)}}
`;

const Ikon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
    <path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0" /><circle cx="16" cy="6" r="2" /><circle cx="10" cy="12" r="2" /><circle cx="18" cy="18" r="2" />
  </svg>
);
const ton = (q, soll) => (q == null ? null : q >= soll ? null : q >= soll - 10 ? "warn" : "gefahr");

/** La carte d'entrée : tout le bureau (lire, s'entraîner) ; la Leitung règle. */
export function ReglerKarte({ porten = null, offenStart = false } = {}) {
  const [offen, setOffen] = useState(offenStart);
  return (
    <section className="zrg-karte" data-anker="zwilling.regler.karte" aria-label={tt(glossarWort(RG_TITEL))}>
      <style>{CSS}</style>
      <span className="zrg-karte-ikon"><Ikon /></span>
      <div><h3>{tt(glossarWort(RG_TITEL))}</h3><p>{tt("Ziele mit Ist und Soll, jede Frist mit ihrer Wirkung, Szenarien und Selbstständigkeit — auf einer Seite.")}</p></div>
      <button type="button" className="zrg-knopf" data-haupt="" data-geste="regler-oeffnen" onClick={() => setOffen(true)}>{tt("Regler öffnen")}</button>
      {offen && typeof document !== "undefined" ? createPortal(<ReglerPanel porten={porten} schliessen={() => setOffen(false)} />, document.body) : null}
    </section>
  );
}

/** Le panneau plein écran. `start` / `tabStart` : bancs et captures. */
export function ReglerPanel({ porten = null, schliessen = () => {}, start = null, tabStart = "ziele", zielStart = null, autonomieStart = null, seite = false, kette = null } = {}) {
  const P = useMemo(() => uebungsPorten(porten || reglerPorten()), [porten]);   // Q10 : dans l'Übungswelt du tutoriel, rien n'est annehmbar (leitstand/uebungswelt.js ; clé éteinte : P lui-même)
  const [daten, setDaten] = useState(() => (P.uebung ? ohneRechte(start) : start));
  const [tab, setTab] = useState(tabStart);
  const [meldung, setMeldung] = useState(null);
  const [fristStart, setFristStart] = useState(null);   // Z1 (13.12) : « Frist einstellen » depuis l'onglet Glieder
  const ref = useRef(null);
  const laden = useCallback(async () => { const r = await P.lesen(); setDaten(r); return r; }, [P]);
  useEffect(() => { if (!start) laden(); }, [laden, start]); useEffect(() => (P.uebung ? undefined : einstellungNachlesen(() => P.lesen(), setDaten)), [P]);   // REGLER-100 (25.12.) : réglé ailleurs → relu ici
  useEffect(() => {
    if (seite || typeof document === "undefined") return undefined;   // page du menu : ni voile, ni Échap, ni défilement bloqué
    const vorher = document.activeElement;
    try { ref.current && ref.current.focus(); } catch { /* rien */ }
    const taste = (e) => { if (e.key === "Escape") schliessen(); };
    document.addEventListener("keydown", taste);
    const ueber = document.body.style.overflow; document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", taste); document.body.style.overflow = ueber; try { vorher && vorher.focus && vorher.focus(); } catch { /* rien */ } };
  }, [schliessen, seite]);
  const ok = daten && !daten.fehler;
  const melden = (r, gutText) => setMeldung(r && r.fehler ? { fehler: true, text: tt(refusText(r)) } : { fehler: false, text: tt(gutText) });
  const TABS = [...(seite ? [["einstellungen", "Einstellungen"]] : []), ["ziele", "Ziele"], ...(leitstandAn() ? [["glieder", "Glieder"]] : []), ...(fristenWirkenAn() ? [["fristen", "Fristen"]] : []), ["szenarien", "Szenarien"], ...(leitstandAn() ? [["vergleich", "Vergleich"]] : []), ["autonomie", "Selbstständigkeit"], ["uebersicht", "Übersicht"], ["verlauf", conceptResteAn() ? "Dossier" : "Verlauf"], ...(q6An() ? [["einstellen", "Einstellen"]] : []), ...(schwellenAn() ? [["schwellen", "Schwellen"]] : []), ...(vuesAn() ? [["planspiel", "Digitaler Zwilling"]] : [])];   // Q6 (13.12) : « Einstellen » sous zwilling:q6_konzept_1213   // Z1 (13.12) : Glieder et Vergleich sous zwilling:leitstand_voll_1213, Fristen sous zwilling:fristen_wirken_1213 (AUS : les cinq onglets d'hier)
  return (
    <div className="tb-modul zrg-ueber" data-design="ja" data-anker="zwilling.regler" {...(seite ? { "data-seite": "" } : {})} onMouseDown={(e) => { if (!seite && e.target === e.currentTarget) schliessen(); }}>{conceptResteAn() ? <ReglerBreit /> : null}
      <style>{CSS}</style>
      <div className="zrg-panel" {...(seite && (tab === "einstellungen" || ((tab === "glieder" || tab === "vergleich") && leitstandAn())) ? { "data-breit": "", style: { maxWidth: "none" } } : {})} {...(seite ? { role: "region" } : { role: "dialog", "aria-modal": "true" })} aria-labelledby="zrg-titel" tabIndex={-1} ref={ref}>
        <header className="zrg-kopf">
          <div className="zrg-kopf-zeile">
            <div><h2 id="zrg-titel">{tt(seite && navOrdnungAn() ? EINTRAG_NEU.zwilling_regler : glossarWort(RG_TITEL))}</h2><p>{tt(RG_SATZ)}</p></div>
            {seite ? null : <button type="button" className="zrg-zu" aria-label={tt("Schließen")} data-geste="regler-schliessen" onClick={schliessen}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
            </button>}
          </div>
          {ruheAn() ? <style>{"@media(min-width:44rem){.zrg-tabs[data-ruhe]{flex-wrap:wrap;overflow:visible}}"}</style> : null}<div className="zrg-tabs" role="tablist" aria-label={tt("Bereiche")} data-ruhe={ruheAn() ? "" : undefined}>
            {TABS.map(([k, l]) => <button key={k} type="button" role="tab" className="zrg-tab" aria-selected={tab === k} data-tab={k} onClick={() => { setTab(k); setMeldung(null); }}>{tt(l)}</button>)}
          </div>
        </header>
        <div className="zrg-koerper" role="tabpanel">
          {meldung ? <p className="zrg-meldung" data-ton={meldung.fehler ? "fehler" : "ok"} role={meldung.fehler ? "alert" : "status"}>{meldung.text}</p> : null}
          {tab === "einstellungen" ? <EinstellungenThemen nurLesen={!!P.uebung} gespeichert={laden} /> : null}{/* REGLER-100 n° 4 (Chef, 25.12.) : tous les réglages par sujet, le même catalogue et les mêmes portes que la ville */}{tab === "einstellungen" ? null : !daten ? <Wahl p={LadenPremium} a={LadenHeute} /> : null}
          {tab !== "einstellungen" && daten && daten.fehler ? <Wahl p={FehlerPremium} a={FehlerHeute} daten={daten} laden={laden} /> : null}
          {ok && tab === "ziele" ? <V2Steuerung tabs={TABS} zuTab={(k) => { setTab(k); setMeldung(null); }} /> : null}{ok && tab === "ziele" ? <Wahl p={ZielePremium} a={Ziele} daten={daten} P={P} melden={melden} neu={laden} zielStart={zielStart} kette={kette} /> : null}
          {ok && tab === "szenarien" ? <V2Szenarien zuTab={TABS.some(([t]) => t === "vergleich") ? (k) => { setTab(k); setMeldung(null); } : null} /> : null}{ok && tab === "szenarien" ? <V2Krise /> : null}{ok && tab === "szenarien" ? <Wahl p={SzenarienPremium} a={Szenarien} daten={daten} P={P} melden={melden} neu={laden} /> : null}
          {ok && tab === "autonomie" && selbstAn() ? <SelbstWahl nurLesen={!!P.uebung} melden={melden} /> : null}{ok && tab === "autonomie" ? <V2Selbst nurLesen={!!P.uebung} /> : null}{ok && tab === "autonomie" ? (selbstAn() ? <details className="zsw-experte" style={{ marginTop: "1rem" }} data-anker="zwilling.selbststaendigkeit.experte"><summary>{tt(SELBST_TEXT.experte)}</summary><Wahl p={AutonomiePremium} a={Autonomie} P={P} melden={melden} start={P.uebung ? ohneRechte(autonomieStart) : autonomieStart} /></details> : <Wahl p={AutonomiePremium} a={Autonomie} P={P} melden={melden} start={P.uebung ? ohneRechte(autonomieStart) : autonomieStart} />) : null}
          {ok && tab === "uebersicht" ? <Wahl p={UebersichtPremium} a={Uebersicht} daten={daten} /> : null}{ok && tab === "uebersicht" && eineSeiteAn() && selbstAn() ? <SelbstWahl nurLesen={!!P.uebung} melden={melden} /> : null}{ok && tab === "uebersicht" && eineSeiteAn() ? <EineSeite daten={daten} P={P} melden={melden} neu={laden} zuTab={(k) => { setTab(k); setMeldung(null); }} /> : null}{ok && tab === "uebersicht" && eineSeiteAn() ? <SollZiele daten={daten} melden={melden} /> : null}{ok && tab === "uebersicht" && erweitertAn() ? <NetzErweitert /> : null}{/* Z1 E8 (13.12) : « Erweitert », les réglages du Netz (zwilling:eine_seite_rueckbau_1213 ; AUS : rien) */}{ok && tab === "uebersicht" ? <V2PilotTor /> : null}{/* C2-PILOT : concept:v2_pilot_1219 (AUS : null, rien chargé) */}
          {ok && tab === "schwellen" && schwellenAn() ? <SchwellenVorschlaege daten={daten} P={P} melden={melden} neu={laden} /> : null}{/* N3 · Q2 reste (13.12), point 3 : n3:q2_reste_1213 — AUS : ni onglet ni lecture */}
          {ok && tab === "einstellen" && q6An() ? <EinstellenPremium daten={daten} P={P} melden={melden} neu={laden} zuTab={(k) => { setTab(k); setMeldung(null); }} /> : null}{ok && tab === "planspiel" && vuesAn() ? <PlanspielEinstellen daten={daten} profil={(verlaufAkteur() || {}).drole || null} zuTab={(k) => { setTab(TABS.some(([t]) => t === k) ? k : "ziele"); setMeldung(null); }} /> : null}
          {ok && tab === "verlauf" ? (conceptResteAn() ? <DossierWahl ersatz={daten.verlauf || []} ziele={daten.ziele || []} heute={daten.tag || null} /> : <Wahl p={VerlaufPremium} a={Verlauf} liste={daten.verlauf || []} ziele={daten.ziele || []} heute={daten.tag || null} />) : null}{ok && tab === "verlauf" ? <TagVorbei profil={(verlaufAkteur() || {}).drole || null} /> : null}
          {ok && tab === "glieder" && leitstandAn() ? <Wahl p={GliederPremium} a={GliederTab} daten={daten} zuFrist={(f) => { setFristStart(f); setTab(fristenWirkenAn() ? "fristen" : "glieder"); }} /> : null}{ok && tab === "fristen" && fristenWirkenAn() ? <Wahl p={FristenPremium} a={FristenTab} key={fristStart ? `${fristStart.art}:${fristStart.element}` : "f"} daten={daten} P={P} melden={melden} neu={laden} start={fristStart} /> : null}{neuUntenAn() && ok && tab === "vergleich" && leitstandAn() ? <Wahl p={VergleichPremium} a={VergleichTab} daten={daten} P={P} neu={laden} /> : null}{/* css:neu_unten_1221 : les deux Szenarien d'origine en haut, comme le 17.12. ; les ajouts dessous */}{vergleichRuhe(<>{ok && tab === "vergleich" && leitstandAn() ? <V2Vergleich /> : null}{!neuUntenAn() && ok && tab === "vergleich" && leitstandAn() ? <Wahl p={VergleichPremium} a={VergleichTab} daten={daten} P={P} neu={laden} /> : null}</>, ok && tab === "vergleich" && leitstandAn())}
        </div>
      </div>
    </div>
  );
}

function Ziele({ daten, P, melden, neu, zielStart, kette = null }) {
  const [modell, setModell] = useState(zielStart ? zielStart.modell : null);
  const ziele = daten.ziele || [];
  if (modell) return <Ziel modell={modell} P={P} darf={daten.darf_regeln === true} melden={melden} neu={neu} zurueck={() => setModell(null)} start={zielStart && zielStart.modell === modell ? zielStart : null} />;
  const ketteZiele = <KettenZiele {...(kette || {})} />;   // clé de l'étape 3 éteinte : null
  if (!ziele.length) return <>{ketteZiele}<p className="zrg-leer">{tt("Noch kein Ablauf-Modell — sobald ein Ablauf läuft, erscheint hier sein Ziel.")}</p></>;
  return (
    <>
      {ketteZiele}
      <p className="zrg-hinweis">{tt("Jedes Ziel: der Anteil der Schritte eines Ablaufs, die in ihrer Frist erledigt wurden — gemessen, nie eingetragen.")}</p>
      <ul className="zrg-raster">
        {ziele.map((z) => {
          const q = z.ist && z.ist.quote;
          const soll = listeSoll1219(z);
          return (
            <li key={z.modell}>
              <button type="button" className="zrg-ziel" data-ziel={z.modell} onClick={() => setModell(z.modell)}>
                <b>{z.name}</b>
                <div className="zrg-balken" {...(ton(q, soll) ? { "data-ton": ton(q, soll) } : {})}><i style={{ width: `${Math.max(0, Math.min(100, q || 0))}%` }} /></div>
                <span>{q == null ? tt("Keine Schritte in den letzten 4 Wochen") : `${tt("Ist")} ${zahl(q)} % · ${listeSollText1219(z, soll, zahl, tt)}`}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </>
  );
}

function Ziel({ modell, P, darf, melden, neu, zurueck, start }) {
  const darfSoll = tiefDarf(darf), darfSim = simulierenDarf(darf);   // RECHTE-1223
  const [z, setZ] = useState(start);
  const [wahl, setWahl] = useState({});
  const [sim, setSim] = useState(null);
  const [soll, setSoll] = useState("");
  const [laeuft, setLaeuft] = useState(false);
  const holen = useCallback(async () => { const r = await P.ziel(modell); setZ(r); }, [P, modell]);
  useEffect(() => { if (!start) holen(); }, [holen, start]);
  if (!z) return <p className="zrg-leer" role="status">{tt("Wird geladen …")}</p>;
  if (z.fehler) return <p className="zrg-meldung" data-ton="fehler" role="alert">{tt(refusText(z))}</p>;
  const gewaehlt = Object.entries(wahl).map(([nr, wert]) => ({ modell, nr: Number(nr), wert }));
  const simulieren = async () => {
    setLaeuft(true);
    try { const r = await P.vorschau("frist", { fristen: gewaehlt }); if (r.fehler) melden(r); else setSim(r.modelle && r.modelle[0]); } finally { setLaeuft(false); }
  };
  const speichern = async (modus, anwenden) => {
    setLaeuft(true);
    try {
      const s = await P.speichern({ titel: `${z.name}: ${gewaehlt.map((g) => `${tt("Schritt")} ${g.nr} → ${zahl(g.wert)}`).join(", ")}`, art: "frist", modus, eingaben: { fristen: gewaehlt } });
      if (s.fehler) { melden(s); return; }
      if (anwenden) {
        const a = await P.annehmen(s.id);
        melden(a, "Übernommen — genau wie durchgespielt.");
        if (!a.fehler) { setWahl({}); setSim(null); await holen(); await neu(); }
      } else melden(s, modus === "training" ? "Als Übung gespeichert — sie ändert nichts." : "Als Entwurf gespeichert.");
    } finally { setLaeuft(false); }
  };
  const sollSetzen = async (wert) => {
    setLaeuft(true);
    try { const r = await P.sollSetzen({ objektiv: z.objektiv, wert }); melden(r, wert == null ? "Soll wieder abgeleitet." : "Soll gespeichert."); if (!r.fehler) { setSoll(""); await holen(); } } finally { setLaeuft(false); }
  };
  const sollWert = z.soll ? Number(z.soll.wert) : null;
  const lo = Math.max(0, Math.min(100, ...((z.wochen || []).map((w) => Number(w.quote) || 0))) - 10);   // l'échelle part un peu sous la pire semaine
  return (
    <>
      <button type="button" className="zrg-knopf zrg-zurueck" onClick={zurueck}>← {tt("Alle Ziele")}</button>
      <div className="zrg-block-kopf"><h3 style={{ margin: 0, fontSize: "var(--tbd-t-lg)" }}>{z.name}</h3><span className="zrg-meta">{tt("Schritte fristgerecht · letzte 4 Wochen")}</span></div>
      <ul className="zrg-kacheln" aria-label={tt("Ziel")}>
        <li className="zrg-kachel" data-kachel="ist"><strong>{z.ist && z.ist.quote != null ? `${zahl(z.ist.quote)} %` : "–"}</strong><span>{tt("Ist")}</span><small>{z.ist && z.ist.anzahl ? `${z.ist.spaet} ${tt("von")} ${z.ist.anzahl} ${tt("zu spät")}` : tt("Keine Messung")}</small></li>
        <li className="zrg-kachel" data-kachel="soll"><strong>{sollWert != null ? `${zahl(sollWert)} %` : kachelOhneSoll1219(tt)}</strong><span>{tt("Soll")}</span><small>{tt(HERKUNFT[z.soll && z.soll.herkunft] || "")}</small></li>
        <li className="zrg-kachel" data-kachel="erreichbar"><strong>{z.erreichbar != null ? `${zahl(z.erreichbar)} %` : "–"}</strong><span>{tt("Erreichbar")}</span><small>{tt(z.erreichbar == null ? "Zu wenig Verlauf" : z.erreichbar_aus >= 2 && z.erreichbar_aus < 4 ? `aus ${z.erreichbar_aus} Wochen` : "Mittel der 4 besten Wochen")}</small></li>
        <li className="zrg-kachel" data-kachel="schritte"><strong>{(z.parameter || []).length}</strong><span>{tt("Stellschrauben")}</span><small>{tt("Fristen der Schritte")}</small></li>
      </ul>
      {(z.wochen || []).length ? (
        <div className="zrg-wochen" role="img" aria-label={tt("Zwölf Wochen, fristgerecht in Prozent")}>
          {z.wochen.map((w) => <span key={w.woche} className="zrg-saeule" title={`${w.woche}: ${zahl(w.quote)} % (${w.anzahl})`} {...(sollWert != null && Number(w.quote) < sollWert ? { "data-ton": "unter" } : {})}
            style={{ height: `${Math.round(6 + Math.max(0, (Number(w.quote) - lo) / Math.max(1, 100 - lo)) * 56)}px` }} />)}
        </div>
      ) : null}
      {darfSoll ? (
        <div className="zrg-soll">
          <span className="zrg-meta">{tt("Soll setzen (%)")}</span>
          <input className="zrg-eingabe" type="text" inputMode="decimal" value={soll} onChange={(e) => setSoll(e.target.value.replace(/[^\d,.]/g, ""))} aria-label={tt("Soll in Prozent")} placeholder={zahl(sollWert)} />
          <button type="button" className="zrg-knopf" disabled={laeuft || soll === "" || !(Number(soll.replace(",", ".")) >= 0 && Number(soll.replace(",", ".")) <= 100)} title={!laeuft && soll !== "" && !(Number(soll.replace(",", ".")) >= 0 && Number(soll.replace(",", ".")) <= 100) ? tt("Bitte einen Wert zwischen 0 und 100 % eingeben.") : undefined} onClick={() => sollSetzen(Number(soll.replace(",", ".")))}>{tt("Speichern")}</button>
          {z.soll && z.soll.herkunft === "leitung" ? <button type="button" className="zrg-knopf" disabled={laeuft} onClick={() => sollSetzen(null)}>{tt("Wieder ableiten")}</button> : null}
        </div>
      ) : <NurAnsehen klasse="zrg-hinweis" />}
      {(z.parameter || []).map((p) => (
        <section key={p.element} className="zrg-block" data-parameter={p.element}>
          <div className="zrg-block-kopf"><h3>{tt("Schritt")} {p.nr}{p.titel ? ` · ${p.titel}` : ""}</h3>
            <span className="zrg-meta">{tt("Frist")} {tt(wt(p.frist.wert))} · {tt(HERKUNFT[p.frist.herkunft] || "")}</span></div>
          <ul className="zrg-chips" aria-label={tt("Varianten")}>
            {(p.varianten || []).map((v) => (
              <li key={v.wert}>
                <button type="button" className="zrg-chip" aria-pressed={wahl[p.nr] === v.wert} onClick={() => { setSim(null); setWahl((w) => { const n = { ...w }; if (n[p.nr] === v.wert) delete n[p.nr]; else n[p.nr] = v.wert; return n; }); }}>
                  {tt(wt(v.wert))}<small>{v.rejeu && v.rejeu.anzahl ? `${v.rejeu.spaet} ${tt("zu spät")} · ${zahl(v.rejeu.quote)} %` : tt("keine Messung")}</small>
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}
      {!(z.parameter || []).length ? <p className="zrg-leer">{tt("Dieses Ziel hat noch keine einstellbare Frist.")}</p> : null}
      {gewaehlt.length ? (
        <section className="zrg-block" data-anker="zwilling.regler.simulation">
          <h3>{tt("Durchspielen")}</h3>
          {sim ? (
            <ul className="zrg-ergebnis">
              <li><span>{tt("Heute")}</span><span>{rejeuText(sim.heute)}</span></li>
              <li><span>{tt("Mit der Auswahl")}</span><span className="zrg-delta" data-ton={sim.simuliert.spaet < sim.heute.spaet ? "gut" : sim.simuliert.spaet > sim.heute.spaet ? "schlecht" : ""}>{rejeuText(sim.simuliert)}</span></li>
            </ul>
          ) : <p className="zrg-hinweis">{tt("Die Auswahl wird auf den echten Schritten der letzten vier Wochen nachgespielt.")}</p>}
          <div className="zrg-reihe">
            <button type="button" className="zrg-knopf" disabled={laeuft} data-geste="simulieren" onClick={simulieren}>{tt("Durchspielen")}</button>
            {sim ? <button type="button" className="zrg-knopf" disabled={laeuft} onClick={() => speichern("training", false)}>{tt("Als Übung speichern")}</button> : null}
            {sim && darfSim ? <button type="button" className="zrg-knopf" data-haupt="" disabled={laeuft} data-geste="uebernehmen" onClick={() => speichern("entwurf", true)}>{tt("Übernehmen")}</button> : null}
          </div>
        </section>
      ) : null}
    </>
  );
}

function Szenarien({ daten, P, melden, neu }) {
  const darf = simulierenDarf(daten.darf_regeln === true);
  const [abw, setAbw] = useState([]);
  const [vt, setVt] = useState({});
  const [offen, setOffen] = useState(null);
  const [sim, setSim] = useState(null);
  const [laeuft, setLaeuft] = useState(false);
  const eingaben = { abwesend: abw, vertretung: Object.fromEntries(abw.filter((p) => vt[p] !== undefined).map((p) => [p, vt[p]])) };
  const kippen = (p) => { setSim(null); setAbw((a) => (a.includes(p) ? a.filter((x) => x !== p) : [...a, p])); };
  const rechnen = async () => { setLaeuft(true); try { const r = await P.vorschau("vertretung", eingaben); if (r.fehler) melden(r); else setSim(r); } finally { setLaeuft(false); } };
  const speichern = async (modus) => {
    setLaeuft(true);
    try { const r = await P.speichern({ titel: `${tt("Abwesend")}: ${abw.map((p) => tt(profilName(p))).join(", ")}`, art: "vertretung", modus, eingaben });
      melden(r, modus === "training" ? "Als Übung gespeichert — sie ändert nichts." : "Als Entwurf gespeichert."); if (!r.fehler) await neu(); } finally { setLaeuft(false); }
  };
  const geaendert = sim ? BUERO_PROFILE.filter((p) => sim.heute.je_profil[p] !== sim.simuliert.je_profil[p]) : [];
  const liste = daten.szenarien || [];
  return (
    <>
      <section className="zrg-block" data-anker="zwilling.regler.ersatz">
        <h3>{tt("Ersatz-Simulation")}</h3>
        <p className="zrg-hinweis">{tt("Wer fehlt? Der Zwilling verteilt den ganzen Katalog neu — über die eingestellte oder die hier gewählte Vertretung.")}</p>
        <ul className="zrg-chips" aria-label={tt("Abwesend")}>
          {BUERO_PROFILE.map((p) => <li key={p}><button type="button" className="zrg-chip" aria-pressed={abw.includes(p)} onClick={() => kippen(p)}>{tt(profilName(p))}</button></li>)}
        </ul>
        {abw.map((p) => (
          <div key={p} className="zrg-reihe" style={{ justifyContent: "flex-start" }}>
            <span className="zrg-meta">{tt(profilName(p))} → {vt[p] === undefined ? tt("eingestellte Vertretung") : vt[p] ? tt(profilName(vt[p])) : tt("keine")}</span>
            <button type="button" className="zrg-knopf" aria-expanded={offen === p} onClick={() => setOffen(offen === p ? null : p)}>{tt("Vertretung wählen")}</button>
            {offen === p ? (
              <ul className="zrg-chips" aria-label={tt("Vertretung")}>
                <li><button type="button" className="zrg-chip" aria-pressed={vt[p] === null} onClick={() => { setSim(null); setVt((v) => ({ ...v, [p]: null })); setOffen(null); }}>{tt("Keine")}</button></li>
                {BUERO_PROFILE.filter((q) => q !== p).map((q) => (
                  <li key={q}><button type="button" className="zrg-chip" aria-pressed={vt[p] === q} onClick={() => { setSim(null); setVt((v) => ({ ...v, [p]: q })); setOffen(null); }}>{tt(profilName(q))}</button></li>
                ))}
              </ul>
            ) : null}
          </div>
        ))}
        {sim ? (
          <ul className="zrg-ergebnis" data-anker="zwilling.regler.ersatz.ergebnis">
            <li><span>{tt("Zeilen ohne Empfänger")}</span><span className="zrg-delta" data-ton={sim.simuliert.ohne_empfaenger < sim.heute.ohne_empfaenger ? "gut" : sim.simuliert.ohne_empfaenger > sim.heute.ohne_empfaenger ? "schlecht" : ""}>{sim.heute.ohne_empfaenger} → {sim.simuliert.ohne_empfaenger}</span></li>
            {geaendert.map((p) => <li key={p}><span>{tt(profilName(p))}</span><span>{sim.heute.je_profil[p]} → {sim.simuliert.je_profil[p]} {tt("Zeilen")}</span></li>)}
          </ul>
        ) : null}
        <div className="zrg-reihe">
          <button type="button" className="zrg-knopf" disabled={laeuft || !abw.length} title={!laeuft && !abw.length ? tt("Zuerst mindestens eine abwesende Person wählen.") : undefined} data-geste="ersatz-simulieren" onClick={rechnen}>{tt("Durchspielen")}</button>
          {sim ? <button type="button" className="zrg-knopf" disabled={laeuft} onClick={() => speichern("training")}>{tt("Als Übung speichern")}</button> : null}
          {sim && darf ? <button type="button" className="zrg-knopf" data-haupt="" disabled={laeuft} onClick={() => speichern("entwurf")}>{tt("Als Entwurf speichern")}</button> : null}
        </div>
      </section>
      <section className="zrg-block">
        <h3>{tt("Gespeicherte Szenarien")}</h3>
        {!liste.length ? <p className="zrg-hinweis">{tt("Noch keines. Eine Übung ändert nie etwas; ein Entwurf wird erst mit „Übernehmen“ wirksam.")}</p> : (
          <ul className="zrg-liste">
            {liste.map((s) => (
              <li key={s.id} className="zrg-zeile" data-szenario={s.id}>
                <div className="zrg-oben">
                  <span className="zrg-marke" data-ton={s.modus === "training" ? "info" : "warn"}>{tt(s.modus === "training" ? "Übung" : "Entwurf")}</span>
                  {s.angenommen_am ? <span className="zrg-marke" data-ton="ok">{tt("übernommen")}</span> : null}
                  {s.verworfen_am ? <span className="zrg-marke">{tt("verworfen")}</span> : null}
                  <span className="zrg-meta">{zeit(s.erstellt_am)}</span>
                </div>
                <h4>{s.titel}</h4>
                {!s.angenommen_am && !s.verworfen_am ? (
                  <div className="zrg-reihe">
                    {(s.meins || darf) ? <button type="button" className="zrg-knopf" disabled={laeuft} onClick={async () => { const r = await P.verwerfen(s.id); melden(r, "Verworfen."); if (!r.fehler) await neu(); }}>{tt("Verwerfen")}</button> : null}
                    {darf && s.modus === "entwurf" && !q6UebernehmenArt(s.art) ? <button type="button" className="zrg-knopf" data-haupt="" disabled={laeuft} onClick={async () => { const r = await P.annehmen(s.id); melden(r, "Übernommen — genau wie durchgespielt."); if (!r.fehler) await neu(); }}>{tt("Übernehmen")}</button> : null}
                  </div>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}

function Autonomie({ P, melden, start }) {
  const [d, setD] = useState(start);
  const [suche, setSuche] = useState("");
  const [stufe, setStufe] = useState(0);
  const [anzahl, setAnzahl] = useState(SEITE);
  const [laeuft, setLaeuft] = useState(null);
  const holen = useCallback(async () => setD(await P.autonomieLesen()), [P]);
  const netz = useNetzStufen();   // Z1 (13.12) : zwilling:leitstand_voll_1213 — l'échelle du Netz reprise (AUS : null, rien ne change)
  const s5 = useStufe5();   // Z1 A5 (13.12) : zwilling:stufe5_1213 — les lignes à seuil (AUS : null, rien n'est lu)
  useEffect(() => { if (!start) holen(); }, [holen, start]);
  const zeilen = useMemo(() => (d && !d.fehler ? d.zeilen : []), [d]);
  const gefiltert = useMemo(() => { const q = norm(suche).trim(); return zeilen.filter((z) => (!stufe || z.stufe === stufe) && (!q || norm(`${z.e} ${z.b} ${z.m}`).includes(q))); }, [zeilen, suche, stufe]);
  useEffect(() => { setAnzahl(SEITE); }, [suche, stufe]);
  if (!d) return <p className="zrg-leer" role="status">{tt("Wird geladen …")}</p>;
  if (d.fehler) return <p className="zrg-meldung" data-ton="fehler" role="alert">{tt(refusText(d))}</p>;
  const darf = d.darf_autonomie === true;
  const setze = async (z, n) => {
    setLaeuft(z.id);
    try { const r = await P.autonomieSetzen({ id: z.id, stufe: n }); melden(r, `Stufe ${n}: ${z.e}`); if (!r.fehler) { await holen(); autopilotNachReglung(); } } finally { setLaeuft(null); }
  };
  return (
    <>
      <p className="zrg-hinweis">{tt("Jede Zeile des Katalogs hat eine Stufe. Alles beginnt bei 1 oder 2; höher erst nach gemessenem Verlauf. Lohn bleibt bei 1. Nichts läuft von allein ohne diese Einstellung.")}</p>
      <NurAnsehen darf={darf} klasse="zrg-hinweis" />
      {schutzReglerAn() ? <SchutzRegler /> : null}
      {ketteAn() ? <KettenRegler /> : null}
      <ul className="zrg-chips" aria-label={tt("Stufen")}>
        {STUFEN.map((s) => <li key={s.n}><span className="zrg-marke" title={tt(s.rolle)}>{s.n} · {tt(s.name)}</span></li>)}
      </ul>
      <input className="zrg-eingabe" type="text" inputMode="search" value={suche} onChange={(e) => setSuche(e.target.value)} placeholder={tt("Suchen: Eintrag, Bildschirm, Modul …")} aria-label={tt("Suchen")} />
      <ul className="zrg-chips" aria-label={tt("Filter")}>
        {[0, 1, 2, 3, 4, ...(s5 ? [5] : [])].map((n) => <li key={n}><button type="button" className="zrg-chip" aria-pressed={stufe === n} onClick={() => setStufe(n)}>{n ? `${tt("Stufe")} ${n}` : tt("Alle")}<small>{n ? zeilen.filter((z) => z.stufe === n).length : zeilen.length}</small></button></li>)}
      </ul>
      <ul className="zrg-liste">
        {gefiltert.slice(0, anzahl).map((z) => (
          <li key={z.id} className="zrg-zeile" data-autonomie={z.id}>
            <div className="zrg-oben">
              <span className="zrg-marke" data-ton="info">{s5 && z.stufe === 5 ? tt(STUFE5_MARKE) : <>{tt("Stufe")} {z.stufe} · {tt(STUFEN[z.stufe - 1].name)}</>}</span>
              {z.grenze < 4 ? <span className="zrg-marke" data-ton="warn">{tt("Grenze")} {z.grenze}</span> : null}
              {leserAn() ? <span className="zrg-marke" data-ton="info" data-vernetzung="quelle">{tt(zeileWirksamText(z))}</span> : null}
              <span className="zrg-meta">{z.m}{z.b ? ` · ${z.b}` : ""}</span>
            </div>
            <h4>{z.e}</h4>
            <span className="zrg-meta">{tt("Verlauf 4 Wochen")}: {z.verlauf.ausgefuehrt} {tt("ausgeführt")} · {z.verlauf.korrigiert} {tt("korrigiert")} · {z.verlauf.fehler} {tt("Fehler")}</span>
            {netz && netz[z.id] ? <NetzStufe e={netz[z.id]} /> : null}
            <Stufe5Zeile z={z} s5={s5} melden={melden} nachher={holen} nurLesen={!!P.uebung} />
            {darf ? (
              <ul className="zrg-chips zrg-stufen" aria-label={tt("Stufe wählen")}>
                {[1, 2, 3, 4, 5].map((n) => (
                  <li key={n}><button type="button" className="zrg-chip" aria-pressed={z.stufe === n} disabled={laeuft === z.id || (n === 5 ? !stufe5Frei(s5, z) : n > z.grenze || (n > 2 && n > z.stufe && n > z.verlauf.erlaubt))} title={laeuft === z.id ? undefined : n === 5 ? tt(stufe5Frei(s5, z) || (s5 && z.stufe === 5) ? STUFE5_MARKE : s5 && s5.je[z.id] ? "Erst Stufe 4 mit ausreichend Verlauf, dann die Grenzen festlegen." : "Stufe 5 kommt später.") : n > z.grenze ? tt("Für diese Zeile ist die Obergrenze erreicht.") : (n > 2 && n > z.stufe && n > z.verlauf.erlaubt) ? tt("Erst nach ausreichend Verlauf auf der Stufe darunter.") : undefined}
                    onClick={() => setze(z, n)}>{n}{n === 5 && !(s5 && s5.je[z.id]) ? <small>{tt("bald")}</small> : null}</button></li>
                ))}
              </ul>
            ) : null}
          </li>
        ))}
      </ul>
      {gefiltert.length > anzahl ? <div className="zrg-reihe" style={{ justifyContent: "center" }}><button type="button" className="zrg-knopf" onClick={() => setAnzahl(anzahl + SEITE)}>{tt("Weitere Zeilen zeigen")} ({gefiltert.length - anzahl})</button></div> : null}
      {!gefiltert.length ? <p className="zrg-leer">{tt("Keine Zeile passt zu dieser Suche.")}</p> : null}
    </>
  );
}

function Uebersicht({ daten }) {
  return (
    <>
      <p className="zrg-hinweis">{tt("Die ganze Einstellung auf einer Seite: wer das Profil trägt, wer es vertritt, eigene Fristen, wie viele Zeilen es bekommt und auf welcher Stufe.")}</p>
      <ul className="zrg-matrix">
        {(daten.matrix || []).map((m) => (
          <li key={m.profil} className="zrg-m-karte" data-matrix={m.profil}>
            <div className="zrg-oben"><b>{tt(profilName(m.profil))}</b>{m.abwesend ? <span className="zrg-marke" data-ton="warn">{tt("heute abwesend")}</span> : null}</div>
            <dl>
              <dt>{tt(conceptResteAn() ? "Getragen von" : "Konten")}</dt><dd>{conceptResteAn() ? <Titulare profil={m.profil} konten={m.konten} /> : m.konten}</dd>
              <dt>{tt("Vertretung")}</dt><dd>{m.vertretung ? tt(profilName(m.vertretung)) : tt("keine")}</dd>
              <dt>{tt("Eigene Fristen")}</dt><dd>{m.fristen}</dd>
              <dt>{tt("Zeilen")}</dt><dd>{m.zeilen}</dd>
              <dt>{tt("Stufen")}</dt><dd>{m.stufen ? Object.entries(m.stufen).map(([s, n]) => `${s}: ${n}`).join(" · ") : "–"}</dd>
            </dl>
            {conceptResteAn() ? <ReglerMatrixZiele profil={m.profil} /> : null}
          </li>
        ))}
      </ul>
    </>
  );
}

function Verlauf({ liste }) {
  if (!liste.length) return <p className="zrg-leer">{tt("Noch keine Einstellung. Jede Änderung erscheint hier — wer, wann, vorher, nachher.")}</p>;
  const ART = { frist: "Frist", soll: "Soll", autonomie: "Selbstständigkeit", szenario: "Szenario übernommen" };
  const wert = (x) => (!x ? tt("–") : x.wert != null ? `${zahl(x.wert)}${x.einheit ? ` ${tt(x.einheit === "werktage" ? "Werktage" : x.einheit === "tage" ? "Tage" : "Stunden")}` : " %"}` : x.stufe != null ? `${tt("Stufe")} ${x.stufe}` : x.titel || "");
  return (
    <ul className="zrg-verlauf">
      {liste.map((h, i) => (
        <li key={`${h.am}:${i}`}><b>{tt(ART[h.art] || h.art)}</b><div>{wert(h.vorher)} → {wert(h.nachher)}</div>
          <span>{zeit(h.am)} · {tt(profilName(h.von_profil))}{h.grund ? ` · ${h.grund}` : ""}</span></li>
      ))}
    </ul>
  );
}

export default ReglerKarte;

/** L'entrée de menu « Regler » (Geschäftsführung, Administrator) : la même page, posée dans la vue au lieu d'un voile.
 *  Clé zwilling:regler_1213 éteinte : null. Le serveur garde ses propres portes (zwilling_regler_garde). */
export function ReglerAnsicht(props = {}) {
  if (!reglerAn()) return null;
  return <><WarumStau /><ReglerPanel {...simAbsichtNehmen()} {...props} seite /></>;   /* Q6 l.87 : « Et si ? » depuis un écran ouvre « Szenarien » (AUS : {}) */
}
import { faul } from "../../../components/FaulerBildschirm.jsx"; const EinstellungenThemen = faul(() => import("../einstellungen1225/EinstellungenThemen.jsx")); import WarumStau from "../stau/WarumStau.jsx"; import { navOrdnungAn, EINTRAG_NEU } from "../../../lib/navOrdnungPremium1214.js";   // hotfix 14.12 : la page du menu porte le nom du menu, « Zwilling-Steuerung » (AUS : « Regler & Simulation »)
import { V2Vergleich } from "../../v2/ansicht/V2Vergleich.jsx"; import { vergleichRuhe } from "../../v2/ansicht/inverse/VergleichRuhe1224.jsx"; import { ruheAn } from "../../../lib/zwillingRuhe1224.js"; import { neuUntenAn } from "../../../lib/neuUnten1221.jsx"; import { V2Krise } from "../../v2/ansicht/V2Krise.jsx"; import { V2Selbst } from "../../v2/ansicht/V2Selbst.jsx"; import { V2Steuerung, V2Szenarien } from "../../v2/ansicht/zwilling/V2Zwilling.jsx";   /* V2 · écrans (concept:v2_ecran_vergleich_1217 ; AUS : rien) */ import { leitstandAn, fristenWirkenAn } from "../leitstand/schalter.js"; import { uebungsPorten, ohneRechte } from "../leitstand/uebungswelt.js"; import { FristenTab, GliederTab, VergleichTab } from "../leitstand/ReglerVoll.jsx"; import { useNetzStufen, NetzStufe } from "../leitstand/NetzStufe.jsx";   import { V2PilotTor } from "../../v2/ansicht/pilot/pilotHost.jsx";   // Z1 corrections après l'audit (13.12) — import en bas ; C2-PILOT (concept 17.3, 17.4) : V2PilotTor
import TagVorbei from "./TagVorbei.jsx"; import { vuesAn } from "../../planspiel1215/host/vues/schalter.js"; import { PlanspielEinstellen } from "../../planspiel1215/host/vues/PlanspielVues.jsx"; import { verlaufAkteur } from "../../../lib/verlauf.js"; import { q6An } from "../q6/schalter.js"; import EinstellenPremium from "../q6/Einstellen.jsx"; import { simAbsichtNehmen } from "../q6/simAbsicht.js"; import { q6UebernehmenArt } from "../q6/weitere.js"; import { eineSeiteAn } from "../eineSeite/eineSeite.js"; import EineSeite from "../eineSeite/EineSeite.jsx"; import SollZiele from "../eineSeite/SollZiele.jsx"; import { erweitertAn } from "../eineSeiteRueckbau/schalter.js"; import NetzErweitert from "../eineSeiteRueckbau/Erweitert.jsx"; import SelbstWahl from "../selbst/SelbstWahl.jsx"; import { selbstAn, SELBST_TEXT } from "../selbst/selbst.js";   // AUTO-1214 (14.12) : la Selbstständigkeit 1–5 sous zwilling:autopilot_1214 (AUS : rien) · HF1 ligne 13 (13.12) : Soll des objectifs de profil et des conditions, même clé   // Z1 · Q6 (13.12) : l'onglet « Einstellen » (≤ 3 réglages par profil)
import { schwellenAn } from "../q2rest/schwellenVorschlag.js"; import SchwellenVorschlaege from "../q2rest/SchwellenVorschlaege.jsx";   // N3 · Q2 reste (13.12), point 3 : « Vorgeschlagene Schwellen » (clé n3:q2_reste_1213)
import { Stufe5Zeile } from "../stufe5/Stufe5Zeile.jsx"; import { useStufe5, stufe5Frei } from "../stufe5/useStufe5.js"; import { STUFE5_MARKE } from "../stufe5/stand.js"; import { glossarWort } from "../../../lib/kohaerenz1216.js"; /* C4 (hotfix:glossar_1216) : « Zwilling-Steuerung » ; AUS : tel quel */   // Z1 A5 (13.12) : Stufe 5 sous zwilling:stufe5_1213 (AUS : rien de lu, la marche 5 « bald » comme hier) — import en bas
import { leserAn, zeileWirksamText, schutzReglerAn, ketteAn } from "../../../lib/vernetzung/leser.js"; import SchutzRegler from "../vernetzung/SchutzRegler.jsx"; import KettenRegler from "../vernetzung/KettenRegler.jsx"; import { autopilotNachReglung } from "../../../lib/autopilot/autopilot.js";   // VERNETZUNG V2 (17.12) : clé vernetzung:leser_1217 — AUS : rien affiché, rien relu · V3 : vernetzung:schutz_regler_1217 — AUS : SchutzRegler non monté · V4 : vernetzung:kette_1217 — AUS : KettenRegler non monté
