// ============================================================
//  Z1 · ÉTAPE 1 (13.12.2026) — « ZWILLING · VERTEILUNG » : le réglage du catalogue (clé zwilling:katalog_verteilung_1213).
//
//  LE PORTAIL (n°301) : le cadre de « Mein digitaler Zwilling » porte `container-type`, bloc conteneur des position:fixed ;
//  sur place, le voile se recadrerait sur la carte. Il va donc au corps du document, après un clic, une seule fois.
//  Une carte dans « Mein digitaler Zwilling », pour la Geschäftsführung et le Administrator : elle ouvre un panneau plein
//  écran (portail vers <body>, enveloppe tb-modul[data-design] : les jetons du design, clair et sombre) avec trois onglets :
//    · Zeilen     — les 1535 lignes, recherche, filtres par sorte et par domaine (puces, aucun <select>), les profils de
//                   chaque ligne ; « Ändern » : 15 profils, Mitarbeitende, SAKRA ou « Ganzes Cockpit », un motif, Speichern ;
//    · Vertretung — pour chaque profil : combien de comptes, absent aujourd'hui, et sa Vertretung (liste à puces) ;
//    · Verlauf    — les 40 derniers changements (qui, quand, avant, après).
//  Le serveur juge tout (zwilling_katalog_lesen / _setzen / zwilling_vertretung_setzen) ; un refus s'affiche en allemand
//  simple, jamais le message brut. Clé AUS : ce composant n'est jamais rendu.
// ============================================================
import { useCallback, useEffect, useMemo, useRef, useState } from "react"; import { useTabellenRuf } from "../../../lib/useTabellenRunde.js";
import { createPortal } from "react-dom";
import { tt } from "../../../i18n.js";
import { DROLE_LABEL } from "../../../lib/roles.js";
import { BUERO_PROFILE } from "../stand.js";
import { katalogLesen, zeileSetzen, vertretungSetzen, refusText, REFUS_SONST } from "../laden.js";
import { nurHauptprofilAn, traegerLesen, traegerSetzen, traegerOrdnung, QUELLE } from "../traeger.js";   // Z1 HOTFIX 2 : fix:nur_hauptprofil_1213 (AUS : pas d'onglet)
import { premiumUeberallAn } from "../premium/schalter.js"; import { VerteilungKartePremium, VerteilungZahlenPremium, VertretungGruppen } from "../premium/VerteilungPremium.jsx";   // Z1 D1 (13.12) : zwilling:premium_ueberall_1213 (AUS : rien d'ici)
import { ueberallAn } from "../ueberall.js";   // correctif audit 13.12 (zwilling:katalog_ueberall_1213) : la Vertretung proposée
import { vorschlagFuer, offeneVorschlaege } from "../vertretungVorschlag.js"; import { duSatz } from "../../../lib/kohaerenz1216.js"; /* C4 (hotfix:du_std_1216) : le « du » ; AUS : tel quel */
import { traegerKonten, traegerWahlGesperrt, TRAEGER_LOHN_HINWEIS, TRAEGER_KEIN_KONTO } from "../../../lib/fixTraegerProfil1217.js";   // FIX-PROFILS lot 3 (fix:traeger_profil_1217, serveur ; AUS : la liste d'hier)

export const VR_TITEL = "Verteilung nach Katalog";
export const VR_SATZ = "Wer welche Entscheidung, Aktion und Meldung der App bekommt — eine Tabelle für alle Module.";
export const LEITUNG = Object.freeze(["chefin", "master"]);

const ART = Object.freeze({ entscheidung: "Entscheidung", aktion: "Aktion", meldung: "Meldung" });
const BEREICH = Object.freeze({ kommunikation: "Kommunikation", ablaeufe: "Abläufe", planung: "Planung", konformitaet: "Konformität",
  leistung: "Leistung", ressourcen: "Ressourcen", terrain: "Terrain", geld: "Geld", zentral: "Zentral" });
const HERKUNFT = Object.freeze({ inhaberin: "Entscheidung der Inhaberin", administrator: "Vom Administrator geändert", vorschlag: "Vorschlag" });   // correctif 13.12 (audit A) : la marque se lit sur chaque ligne
const NUR_INHABERIN = "Entscheidung der Inhaberin: nur die Geschäftsführung kann diese Zeile ändern.";
const EXTRA = Object.freeze({ mitarbeiter: "Mitarbeitende", sakra: "SAKRA", cockpit: "Ganzes Cockpit", zwilling: "Zwilling (Stufe 5)" });   // Z1 A5 (13.12) : l'auteur des ajustements de Stufe 5 au Verlauf (zwilling:stufe5_1213 ; sans la clé, aucune ligne ne porte ce profil)
export const profilName = (p) => DROLE_LABEL[p] || EXTRA[p] || p;
const SEITE = 40;

const zeit = (iso) => {
  try { return new Date(iso).toLocaleString("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" }); }
  catch { return ""; }
};
const norm = (s) => String(s || "").toLocaleLowerCase("de").normalize("NFD").replace(/[̀-ͯ]/g, "");

const CSS = `
.zvr-karte{display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:var(--tbd-s4);padding:var(--tbd-s4) var(--tbd-s5);border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r-l);background:linear-gradient(135deg,color-mix(in oklab,var(--tbd-gold) 7%,var(--tbd-card)),var(--tbd-card) 60%);box-shadow:var(--tbd-schatten);min-width:0}
.zvr-karte-ikon{display:inline-flex;align-items:center;justify-content:center;width:44px;height:44px;border-radius:12px;background:var(--tbd-gold-blass);color:var(--tbd-gold-tief)}
.zvr-karte h3{margin:0;font-size:var(--tbd-t-md);font-weight:650;color:var(--tbd-ink)}
.zvr-karte p{margin:2px 0 0;font-size:var(--tbd-t-sm);line-height:1.45;color:var(--tbd-body)}
@media(max-width:640px){.zvr-karte{grid-template-columns:auto minmax(0,1fr)}.zvr-karte>.zvr-knopf{grid-column:1/-1;justify-self:stretch}}
.zvr-knopf{display:inline-flex;align-items:center;justify-content:center;gap:var(--tbd-s2);min-height:40px;padding:0 var(--tbd-s4);box-sizing:border-box;border:1px solid var(--tbd-line);border-radius:999px;background:var(--tbd-card);color:var(--tbd-ink);font:inherit;font-size:var(--tbd-t-sm);font-weight:600;cursor:pointer;white-space:nowrap;transition:background var(--tbd-tr),border-color var(--tbd-tr)}
.zvr-knopf:hover:not(:disabled){border-color:var(--tbd-gold);background:var(--tbd-gold-blass)}
.zvr-knopf[data-haupt]{border-color:transparent;background:var(--tbd-ink);color:var(--tbd-card)}
.zvr-knopf[data-haupt]:hover:not(:disabled){background:color-mix(in oklab,var(--tbd-ink) 86%,var(--tbd-gold));color:var(--tbd-card)}
.zvr-knopf:disabled{opacity:.5;cursor:default}
.zvr-knopf:focus-visible,.zvr-chip:focus-visible,.zvr-tab:focus-visible,.zvr-zu:focus-visible,.zvr-suche input:focus-visible{outline:2px solid var(--tbd-ring);outline-offset:2px}
.zvr-ueber.tb-modul[data-design]{position:fixed;inset:0;z-index:2000;display:flex;justify-content:center;align-items:stretch;max-width:none;margin:0;padding:0;background:color-mix(in oklab,var(--tbd-ink) 38%,transparent);backdrop-filter:blur(3px)}
.zvr-panel{display:flex;flex-direction:column;width:min(1180px,100%);height:100%;box-sizing:border-box;background:var(--tbd-bg);color:var(--tbd-ink);font-family:inherit;box-shadow:var(--tbd-schatten-hoch);overflow:hidden}
@media(min-width:900px){.zvr-panel{height:calc(100% - 48px);margin:24px auto;border-radius:var(--tbd-r-xl);border:1px solid var(--tbd-line-weich)}}
.zvr-kopf{display:flex;flex-direction:column;gap:var(--tbd-s3);padding:var(--tbd-s5) var(--tbd-s5) 0;border-bottom:1px solid var(--tbd-line-weich);background:var(--tbd-card)}
.zvr-kopf-zeile{display:flex;align-items:flex-start;justify-content:space-between;gap:var(--tbd-s3);min-width:0}
.zvr-kopf h2{margin:0;font-size:var(--tbd-t-xl);font-weight:700;letter-spacing:-.01em;color:var(--tbd-ink)}
.zvr-kopf p{margin:4px 0 0;font-size:var(--tbd-t-sm);line-height:1.45;color:var(--tbd-body)}
.zvr-zu{flex:none;display:inline-flex;align-items:center;justify-content:center;width:40px;height:40px;border:1px solid var(--tbd-line);border-radius:999px;background:var(--tbd-card);color:var(--tbd-ink);font-size:var(--fs-2xl);line-height:1;cursor:pointer}
.zvr-zu:hover{background:var(--tbd-bg)}
.zvr-zahlen{display:flex;flex-wrap:wrap;gap:var(--tbd-s2) var(--tbd-s5);margin:0;padding:0;list-style:none;font-size:var(--tbd-t-xs);color:var(--tbd-muted)}
.zvr-zahlen strong{font-size:var(--tbd-t-md);color:var(--tbd-ink);font-variant-numeric:tabular-nums;margin-right:4px}
.zvr-tabs{display:flex;gap:var(--tbd-s1);margin:0 calc(-1 * var(--tbd-s2));overflow-x:auto;scrollbar-width:none}
.zvr-tab{position:relative;min-height:44px;padding:0 var(--tbd-s3);border:0;background:transparent;color:var(--tbd-body);font:inherit;font-size:var(--tbd-t-sm);font-weight:600;cursor:pointer;white-space:nowrap}
.zvr-tab[aria-selected=true]{color:var(--tbd-ink)}
.zvr-tab[aria-selected=true]::after{content:"";position:absolute;left:var(--tbd-s3);right:var(--tbd-s3);bottom:-1px;height:2px;border-radius:2px;background:var(--tbd-gold)}
.zvr-koerper{flex:1 1 auto;overflow-y:auto;overscroll-behavior:contain;padding:var(--tbd-s5);display:flex;flex-direction:column;gap:var(--tbd-s4);min-width:0}
.zvr-filter{display:flex;flex-direction:column;gap:var(--tbd-s3);min-width:0}
.zvr-suche{display:flex;align-items:center;gap:var(--tbd-s2);min-height:44px;padding:0 var(--tbd-s3);border:1px solid var(--tbd-line);border-radius:var(--tbd-r);background:var(--tbd-card)}
.zvr-suche input{flex:1 1 auto;min-width:0;border:0;background:transparent;color:var(--tbd-ink);font:inherit;font-size:var(--tbd-t-sm);outline:none}
.zvr-suche svg{flex:none;color:var(--tbd-muted)}
.zvr-chips{display:flex;flex-wrap:wrap;gap:var(--tbd-s2);margin:0;padding:0;list-style:none;min-width:0}
.zvr-chip{display:inline-flex;align-items:center;gap:6px;min-height:34px;padding:0 var(--tbd-s3);border:1px solid var(--tbd-line);border-radius:999px;background:var(--tbd-card);color:var(--tbd-body);font:inherit;font-size:var(--tbd-t-xs);font-weight:600;cursor:pointer;white-space:nowrap}
.zvr-chip[aria-pressed=true]{border-color:var(--tbd-ink);background:var(--tbd-ink);color:var(--tbd-card)}
.zvr-chip:disabled{opacity:.5;cursor:default}
.zvr-chip small{font-weight:500;opacity:.75;font-variant-numeric:tabular-nums}
@media(pointer:coarse){.zvr-chip{min-height:40px}}
.zvr-liste{display:flex;flex-direction:column;gap:var(--tbd-s3);margin:0;padding:0;list-style:none;min-width:0}
.zvr-zeile{display:flex;flex-direction:column;gap:var(--tbd-s2);padding:var(--tbd-s4);border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r-l);background:var(--tbd-card);min-width:0}
.zvr-zeile[data-offen]{border-color:var(--tbd-gold);box-shadow:var(--tbd-schatten-hoch)}
.zvr-zeile-oben{display:flex;flex-wrap:wrap;align-items:center;gap:var(--tbd-s2);min-width:0;font-size:var(--tbd-t-xs);color:var(--tbd-muted)}
.zvr-marke{display:inline-flex;align-items:center;min-height:22px;padding:0 8px;border-radius:999px;background:var(--tbd-bg);border:1px solid var(--tbd-line-weich);color:var(--tbd-body);font-size:var(--tbd-t-xs);font-weight:600;white-space:nowrap}
.zvr-marke[data-art=entscheidung]{background:var(--tbd-info-fl);border-color:transparent;color:var(--tbd-info)}
.zvr-marke[data-art=meldung]{background:var(--tbd-warn-fl);border-color:transparent;color:var(--tbd-warn)}
.zvr-marke[data-art=aktion]{background:var(--tbd-ok-fl);border-color:transparent;color:var(--tbd-ok)}
.zvr-marke[data-herkunft=inhaberin]{background:var(--tbd-gold-blass);border-color:transparent;color:var(--tbd-gold-tief)}
.zvr-wo{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.zvr-zeile h4{margin:0;font-size:var(--tbd-t-md);font-weight:650;line-height:1.4;color:var(--tbd-ink);overflow-wrap:anywhere}
.zvr-zeile-unten{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:var(--tbd-s2) var(--tbd-s3);min-width:0}
.zvr-profile{display:flex;flex-wrap:wrap;gap:6px;margin:0;padding:0;list-style:none;min-width:0}
.zvr-profile li{display:inline-flex;align-items:center;min-height:26px;padding:0 10px;border-radius:999px;background:var(--tbd-bg);border:1px solid var(--tbd-line-weich);color:var(--tbd-ink);font-size:var(--tbd-t-xs);font-weight:600}
.zvr-mehr{font-size:var(--tbd-t-xs);color:var(--tbd-muted)}
.zvr-editor{display:flex;flex-direction:column;gap:var(--tbd-s3);padding-top:var(--tbd-s3);border-top:1px solid var(--tbd-line-weich)}
.zvr-editor label{display:flex;flex-direction:column;gap:6px;font-size:var(--tbd-t-xs);font-weight:600;color:var(--tbd-body)}
.zvr-editor input[type=text]{min-height:44px;padding:0 var(--tbd-s3);border:1px solid var(--tbd-line);border-radius:var(--tbd-r);background:var(--tbd-bg);color:var(--tbd-ink);font:inherit;font-size:var(--tbd-t-sm)}
.zvr-editor input[type=text]:focus-visible{outline:2px solid var(--tbd-ring);outline-offset:1px}
.zvr-reihe{display:flex;flex-wrap:wrap;justify-content:flex-end;gap:var(--tbd-s2)}
.zvr-meldung{margin:0;padding:var(--tbd-s3) var(--tbd-s4);border-radius:var(--tbd-r);font-size:var(--tbd-t-sm)}
.zvr-meldung[data-ton=ok]{background:var(--tbd-ok-fl);color:var(--tbd-ok)}
.zvr-meldung[data-ton=fehler]{background:var(--tbd-gefahr-fl);color:var(--tbd-gefahr)}
.zvr-leer{margin:0;padding:var(--tbd-s6) var(--tbd-s4);text-align:center;color:var(--tbd-body);font-size:var(--tbd-t-sm)}
.zvr-vertretung{display:grid;grid-template-columns:minmax(0,1fr);gap:var(--tbd-s3);margin:0;padding:0;list-style:none}
@media(min-width:900px){.zvr-vertretung{grid-template-columns:repeat(2,minmax(0,1fr))}}
.zvr-v-karte{display:flex;flex-direction:column;gap:var(--tbd-s2);padding:var(--tbd-s4);border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r-l);background:var(--tbd-card);min-width:0}
.zvr-v-kopf{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:var(--tbd-s2)}
.zvr-v-kopf strong{font-size:var(--tbd-t-md);color:var(--tbd-ink)}
.zvr-v-stand{display:flex;flex-wrap:wrap;gap:6px}
.zvr-marke[data-ton=abwesend]{background:var(--tbd-warn-fl);border-color:transparent;color:var(--tbd-warn)}
.zvr-marke[data-ton=frei]{background:var(--tbd-gefahr-fl);border-color:transparent;color:var(--tbd-gefahr)}
.zvr-v-wahl{font-size:var(--tbd-t-sm);color:var(--tbd-body)}
.zvr-v-wahl b{color:var(--tbd-ink)}
.zvr-verlauf{display:flex;flex-direction:column;margin:0;padding:0;list-style:none;border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r-l);background:var(--tbd-card)}
.zvr-verlauf li{display:flex;flex-direction:column;gap:4px;padding:var(--tbd-s3) var(--tbd-s4);border-top:1px solid var(--tbd-line-weich);font-size:var(--tbd-t-sm);color:var(--tbd-ink);min-width:0;overflow-wrap:anywhere}
.zvr-verlauf li:first-child{border-top:0}
.zvr-verlauf span{font-size:var(--tbd-t-xs);color:var(--tbd-muted)}
@media(max-width:640px){.zvr-kopf{padding:var(--tbd-s4) var(--tbd-s4) 0}.zvr-koerper{padding:var(--tbd-s4)}.zvr-zeile{padding:var(--tbd-s3) var(--tbd-s4)}
.zvr-filter .zvr-chips{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;margin-inline:calc(-1 * var(--tbd-s4));padding-inline:var(--tbd-s4);scroll-padding-inline:var(--tbd-s4)}
.zvr-filter .zvr-chips::-webkit-scrollbar{display:none}.zvr-filter .zvr-chips>li{flex:none}.zvr-zahlen{gap:var(--tbd-s1) var(--tbd-s4)}}
.zvr-ueber .zvr-panel:focus,.zvr-ueber .zvr-panel:focus-visible{outline:none !important;box-shadow:var(--tbd-schatten-hoch)}
`;

// Z1 HF2 (13.12) : l'écran large (2560 × 1080) — feuille posée seulement clé fix:nur_hauptprofil_1213 AN (AUS : l'écran d'hier au caractère près)
const CSS_HF2 = `
.zvr-ueber[data-hf2] .zvr-panel{width:min(2400px,100%);container-type:inline-size;container-name:zvrp}
@media(min-width:900px){.zvr-ueber[data-hf2] .zvr-panel{width:min(2400px,calc(100% - 48px))}}
.zvr-ueber[data-hf2] .zvr-vertretung{grid-template-columns:minmax(0,1fr)}
@container zvrp (min-width:1100px){.zvr-ueber[data-hf2] .zvr-vertretung{grid-template-columns:repeat(3,minmax(0,1fr))}}
@container zvrp (min-width:1700px){.zvr-ueber[data-hf2] .zvr-vertretung{grid-template-columns:repeat(5,minmax(0,1fr))}}
@container zvrp (min-width:1600px){.zvr-ueber[data-hf2] .zvr-liste{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));align-items:stretch}}
@container zvrp (min-width:2200px){.zvr-ueber[data-hf2] .zvr-liste{grid-template-columns:repeat(3,minmax(0,1fr))}}
`;

const Lupe = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
);
const Verteiler = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="5" cy="12" r="2.2" /><circle cx="19" cy="5" r="2.2" /><circle cx="19" cy="12" r="2.2" /><circle cx="19" cy="19" r="2.2" /><path d="M7.2 12h9.6M7 11l10-5M7 13l10 5" />
  </svg>
);

/** La carte d'entrée (Geschäftsführung, Administrator). `offenStart` : bancs et captures. */
export function VerteilungKarte({ lesen = katalogLesen, setzen = zeileSetzen, vSetzen = vertretungSetzen, offenStart = false } = {}) {
  const [offen, setOffen] = useState(offenStart);
  const prem = premiumUeberallAn();   // Z1 D1 : zwilling:premium_ueberall_1213 — AUS : la carte d'hier, même portail (n°301)
  return (
    <section className={prem ? undefined : "zvr-karte"} data-anker="zwilling.verteilung.karte" aria-label={tt(VR_TITEL)}>
      <style>{CSS}</style>
      {prem ? <VerteilungKartePremium titel={tt(VR_TITEL)} satz={tt("Entscheidungen, Aktionen und Meldungen den Profilen zuordnen — und die Vertretung jedes Profils festlegen.")} oeffnen={() => setOffen(true)} /> : <>
      <span className="zvr-karte-ikon"><Verteiler /></span>
      <div><h3>{tt(VR_TITEL)}</h3><p>{tt("Entscheidungen, Aktionen und Meldungen den Profilen zuordnen — und die Vertretung jedes Profils festlegen.")}</p></div>
      <button type="button" className="zvr-knopf" data-haupt="" data-geste="verteilung-oeffnen" onClick={() => setOffen(true)}>{tt("Verteilung öffnen")}</button>
      </>}
      {offen && typeof document !== "undefined"
        ? createPortal(<VerteilungPanel lesen={lesen} setzen={setzen} vSetzen={vSetzen} schliessen={() => setOffen(false)} />, document.body) : null}
    </section>
  );
}

/** Le panneau plein écran. */
export function VerteilungPanel({ lesen = katalogLesen, setzen = zeileSetzen, vSetzen = vertretungSetzen, schliessen = () => {}, start = null,
  traegerAn = nurHauptprofilAn(), tLesen = traegerLesen, tSetzen = traegerSetzen, tStart = null } = {}) {
  const [daten, setDaten] = useState(start);
  const [tab, setTab] = useState("zeilen");
  const [meldung, setMeldung] = useState(null);
  const zu = useRef(null);
  const laden = useCallback(async () => { const r = await lesen(); setDaten(r); return r; }, [lesen]); useTabellenRuf(/^zwilling_(katalog|vertretung|profil_traeger)$/, laden, !start && !!daten);
  useEffect(() => { if (!start) laden(); }, [laden, start]);
  useEffect(() => {
    const vorher = typeof document !== "undefined" ? document.activeElement : null;
    try { zu.current && zu.current.focus(); } catch { /* rien */ }
    const taste = (e) => { if (e.key === "Escape") schliessen(); };
    document.addEventListener("keydown", taste);
    const ueber = document.body.style.overflow; document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", taste); document.body.style.overflow = ueber; try { vorher && vorher.focus && vorher.focus(); } catch { /* rien */ } };
  }, [schliessen]);

  const ok = daten && !daten.fehler;
  const zeilen = ok ? daten.zeilen : [];
  const darf = ok && daten.darf_regeln === true;
  const zahlen = useMemo(() => ({
    gesamt: zeilen.length,
    inhaberin: zeilen.filter((z) => z.herkunft === "inhaberin").length,
    geaendert: zeilen.filter((z) => z.geaendert_am).length,
  }), [zeilen]);

  return (
    <div className="tb-modul zvr-ueber" data-design="ja" data-anker="zwilling.verteilung" {...(traegerAn ? { "data-hf2": "ja" } : {})} onMouseDown={(e) => { if (e.target === e.currentTarget) schliessen(); }}>
      <style>{CSS}</style>{traegerAn ? <style>{CSS_HF2}</style> : null}
      <div className="zvr-panel" role="dialog" aria-modal="true" aria-labelledby="zvr-titel" tabIndex={-1} ref={zu}>
        <header className="zvr-kopf">
          <div className="zvr-kopf-zeile">
            <div><h2 id="zvr-titel">{tt(VR_TITEL)}</h2><p>{tt(VR_SATZ)}</p></div>
            <button type="button" className="zvr-zu" aria-label={tt("Schließen")} data-geste="verteilung-schliessen" onClick={schliessen}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
            </button>
          </div>
          {ok && premiumUeberallAn() ? <VerteilungZahlenPremium zahlen={zahlen} darf={darf} vertretungen={daten.vertretungen || []} /> : ok ? (   /* Z1 D1 : AUS → la ligne d'hier */
            <ul className="zvr-zahlen" aria-label={tt("Überblick")}>
              <li><strong>{zahlen.gesamt}</strong>{tt("Zeilen")}</li>
              <li><strong>{zahlen.inhaberin}</strong>{tt("von der Geschäftsführung gewählt")}</li>
              <li><strong>{zahlen.geaendert}</strong>{tt("geändert")}</li>
              {!darf ? <li>{tt("Nur lesen")}</li> : null}
            </ul>
          ) : null}
          <div className="zvr-tabs" role="tablist" aria-label={tt("Bereiche")}>
            {[["zeilen", "Zeilen"], ...(traegerAn ? [["traeger", "Träger"]] : []), ["vertretung", "Vertretung"], ["verlauf", "Verlauf"]].map(([k, l]) => (
              <button key={k} type="button" role="tab" className="zvr-tab" aria-selected={tab === k} data-tab={k} onClick={() => { setTab(k); setMeldung(null); }}>{tt(l)}</button>
            ))}
          </div>
        </header>
        <div className="zvr-koerper" role="tabpanel">
          {meldung ? <p className="zvr-meldung" data-ton={meldung.fehler ? "fehler" : "ok"} role={meldung.fehler ? "alert" : "status"}>{meldung.text}</p> : null}
          {!daten ? <p className="zvr-leer" role="status">{tt("Wird geladen …")}</p> : null}
          {daten && daten.fehler ? (
            <div className="zvr-leer">
              <p className="zvr-meldung" data-ton="fehler" role="alert">{tt(daten.code && daten.code !== "42501" && refusText(daten) !== REFUS_SONST ? refusText(daten) : "Die Verteilung konnte nicht gelesen werden.")}</p>
              <p><button type="button" className="zvr-knopf" onClick={laden}>{tt("Erneut laden")}</button></p>
            </div>
          ) : null}
          {ok && tab === "zeilen" ? <Zeilen zeilen={zeilen} darf={darf} chefin={ok && Array.isArray(daten.ich) && daten.ich.includes("chefin")} setzen={setzen} melden={setMeldung} neu={laden} /> : null}
          {ok && tab === "vertretung" ? (premiumUeberallAn() ? <><p className="zvr-mehr">{tt("Ist an einem Tag niemand des Profils da (Abwesenheit im Tagesbericht), bekommt die Vertretung, was das Profil bekommen hätte.")}</p><VertretungGruppen liste={daten.vertretungen || []} karten={(l) => <Vertretungen liste={l} darf={darf} vSetzen={vSetzen} melden={setMeldung} neu={laden} />} /></> : <Vertretungen liste={daten.vertretungen || []} darf={darf} vSetzen={vSetzen} melden={setMeldung} neu={laden} />) : null}
          {ok && tab === "verlauf" ? <Verlauf liste={daten.verlauf || []} zeilen={zeilen} /> : null}
          {ok && traegerAn && tab === "traeger" ? <TraegerTab lesen={tLesen} setzen={tSetzen} melden={setMeldung} start={tStart} /> : null}
        </div>
      </div>
    </div>
  );
}

function Zeilen({ zeilen, darf, chefin = false, setzen, melden, neu }) {
  const [suche, setSuche] = useState("");
  const [art, setArt] = useState("");
  const [bereich, setBereich] = useState("");
  const [nurMein, setNurMein] = useState(false);
  const [anzahl, setAnzahl] = useState(SEITE);
  const [offen, setOffen] = useState(null);
  const proBereich = useMemo(() => { const m = {}; for (const z of zeilen) m[z.d] = (m[z.d] || 0) + 1; return m; }, [zeilen]);
  const gefiltert = useMemo(() => {
    const q = norm(suche).trim();
    return zeilen.filter((z) => (!art || z.art === art) && (!bereich || z.d === bereich) && (!nurMein || z.herkunft !== "vorschlag")
      && (!q || norm(`${z.e} ${z.b} ${z.m} ${z.fr}`).includes(q)));
  }, [zeilen, suche, art, bereich, nurMein]);
  useEffect(() => { setAnzahl(SEITE); }, [suche, art, bereich, nurMein]);
  const sicht = gefiltert.slice(0, anzahl);
  return (
    <>
      <div className="zvr-filter">
        <label className="zvr-suche"><Lupe /><input type="text" inputMode="search" value={suche} onChange={(e) => setSuche(e.target.value)} placeholder={tt("Suchen: Eintrag, Bildschirm, Modul …")} aria-label={tt("Suchen")} /></label>
        <ul className="zvr-chips" aria-label={tt("Art")}>
          {[["", "Alle"], ...Object.entries(ART)].map(([k, l]) => (
            <li key={k || "alle"}><button type="button" className="zvr-chip" aria-pressed={art === k} onClick={() => setArt(k)}>{tt(l)}</button></li>
          ))}
          <li><button type="button" className="zvr-chip" aria-pressed={nurMein} onClick={() => setNurMein(!nurMein)}>{tt("Nur gewählte und geänderte")}</button></li>
        </ul>
        <ul className="zvr-chips" aria-label={tt("Bereich")}>
          <li><button type="button" className="zvr-chip" aria-pressed={bereich === ""} onClick={() => setBereich("")}>{tt("Alle Bereiche")}</button></li>
          {Object.entries(BEREICH).filter(([k]) => proBereich[k]).map(([k, l]) => (
            <li key={k}><button type="button" className="zvr-chip" aria-pressed={bereich === k} onClick={() => setBereich(k)}>{tt(l)} <small>{proBereich[k]}</small></button></li>
          ))}
        </ul>
      </div>
      <p className="zvr-mehr" role="status">{gefiltert.length} {tt(gefiltert.length === 1 ? "Zeile" : "Zeilen")}</p>
      {!gefiltert.length ? <p className="zvr-leer">{tt("Keine Zeile passt zu dieser Suche.")}</p> : null}
      <ul className="zvr-liste">
        {sicht.map((z) => (
          <Zeile key={z.id} z={z} darf={darf} gesperrt={z.herkunft === "inhaberin" && !chefin} offen={offen === z.id} oeffnen={() => setOffen(offen === z.id ? null : z.id)}
            speichern={async (profile, grund) => {
              const r = await setzen({ id: z.id, profile, grund });
              if (r && r.fehler) { melden({ fehler: true, text: tt(refusText(r)) }); return false; }
              melden({ fehler: false, text: `${tt("Gespeichert")}: ${z.e}` }); setOffen(null); await neu(); return true;
            }} />
        ))}
      </ul>
      {gefiltert.length > anzahl ? (
        <div className="zvr-reihe" style={{ justifyContent: "center" }}>
          <button type="button" className="zvr-knopf" data-geste="mehr-zeilen" onClick={() => setAnzahl(anzahl + SEITE)}>{tt("Weitere Zeilen zeigen")} ({gefiltert.length - anzahl})</button>
        </div>
      ) : null}
    </>
  );
}

function Zeile({ z, darf, gesperrt = false, offen, oeffnen, speichern }) {
  const [wahl, setWahl] = useState(() => new Set(z.v));
  const [grund, setGrund] = useState("");
  const [laeuft, setLaeuft] = useState(false);
  useEffect(() => { if (offen) { setWahl(new Set(z.v)); setGrund(""); } }, [offen, z.v]);
  const cockpit = wahl.has("cockpit");
  const kippen = (p) => {
    const n = new Set(wahl);
    if (p === "cockpit") { if (n.has("cockpit")) n.delete("cockpit"); else { BUERO_PROFILE.forEach((b) => n.delete(b)); n.add("cockpit"); } }
    else { n.delete("cockpit"); if (n.has(p)) n.delete(p); else n.add(p); }
    setWahl(n);
  };
  const gleich = wahl.size === z.v.length && z.v.every((p) => wahl.has(p));
  return (
    <li className="zvr-zeile" data-zeile={z.id} {...(offen ? { "data-offen": "" } : {})}>
      <div className="zvr-zeile-oben">
        <span className="zvr-marke" data-art={z.art}>{tt(ART[z.art] || z.art)}</span>
        {HERKUNFT[z.herkunft] ? <span className="zvr-marke" data-herkunft={z.herkunft}>{tt(HERKUNFT[z.herkunft])}</span> : null}
        <span className="zvr-wo" title={`${BEREICH[z.d] || z.d} · ${z.b || z.m}`}>{BEREICH[z.d] || z.d} · {z.b || z.m}</span>
      </div>
      <h4>{z.e}</h4>
      <div className="zvr-zeile-unten">
        <ul className="zvr-profile" aria-label={tt("Bekommt")}>{z.v.map((p) => <li key={p}>{tt(profilName(p))}</li>)}</ul>
        {darf ? <button type="button" className="zvr-knopf" aria-expanded={offen && !gesperrt} data-geste="zeile-aendern" onClick={gesperrt ? undefined : oeffnen} disabled={gesperrt} title={gesperrt ? tt(NUR_INHABERIN) : undefined}>{tt(offen && !gesperrt ? "Schließen" : "Ändern")}</button> : null}
      </div>
      {offen && !gesperrt ? (
        <div className="zvr-editor">
          <ul className="zvr-chips" aria-label={tt("Profile")}>
            <li><button type="button" className="zvr-chip" aria-pressed={cockpit} onClick={() => kippen("cockpit")}>{tt(EXTRA.cockpit)}</button></li>
            {BUERO_PROFILE.map((p) => (
              <li key={p}><button type="button" className="zvr-chip" aria-pressed={cockpit || wahl.has(p)} disabled={cockpit} title={cockpit ? tt("Diese Zeile geht an das ganze Büro (Cockpit): einzelne Profile sind schon enthalten.") : undefined} onClick={() => kippen(p)}>{tt(profilName(p))}</button></li>
            ))}
            {["mitarbeiter", "sakra"].map((p) => (
              <li key={p}><button type="button" className="zvr-chip" aria-pressed={wahl.has(p)} onClick={() => kippen(p)}>{tt(profilName(p))}</button></li>
            ))}
          </ul>
          <label>{tt("Grund (freiwillig)")}<input type="text" value={grund} maxLength={200} onChange={(e) => setGrund(e.target.value)} placeholder={tt("z. B. gehört zur Disposition")} /></label>
          <div className="zvr-reihe">
            <button type="button" className="zvr-knopf" onClick={oeffnen} disabled={laeuft}>{tt("Abbrechen")}</button>
            <button type="button" className="zvr-knopf" data-haupt="" data-geste="zeile-speichern" disabled={laeuft || !wahl.size || gleich} title={laeuft ? undefined : !wahl.size ? tt("Mindestens ein Profil wählen.") : gleich ? tt("Nichts geändert.") : undefined}
              onClick={async () => { setLaeuft(true); try { await speichern([...wahl], grund.trim()); } finally { setLaeuft(false); } }}>{tt(laeuft ? "Wird gespeichert …" : "Speichern")}</button>
          </div>
        </div>
      ) : null}
    </li>
  );
}

// Correctif audit (13.12, clé zwilling:katalog_ueberall_1213) : la feuille de la proposition, rendue SEULEMENT clé
// allumée (clé éteinte, la feuille d'hier reste au caractère près).
const CSS_VORSCHLAG = `
.zvr-vorschlag-kopf{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:var(--tbd-s3);padding:var(--tbd-s4);border:1px solid color-mix(in oklab,var(--tbd-gold) 45%,var(--tbd-line-weich));border-radius:var(--tbd-r-l);background:linear-gradient(135deg,color-mix(in oklab,var(--tbd-gold) 9%,var(--tbd-card)),var(--tbd-card) 70%);min-width:0}
.zvr-vorschlag-kopf p{margin:0;flex:1 1 260px;min-width:0;font-size:var(--tbd-t-sm);line-height:1.45;color:var(--tbd-body)}
.zvr-vorschlag-kopf strong{color:var(--tbd-ink)}
.zvr-kennzahlen{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:var(--tbd-s3);margin:0;padding:0;list-style:none;min-width:0}
.zvr-kennzahl{display:flex;flex-direction:column;gap:2px;padding:var(--tbd-s3) var(--tbd-s4);border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r-l);background:var(--tbd-card);min-width:0}
.zvr-kennzahl b{font-size:var(--fs-4xl);line-height:1.1;font-weight:700;letter-spacing:-.02em;color:var(--tbd-ink);font-variant-numeric:tabular-nums}
.zvr-kennzahl small{font-size:var(--tbd-t-sm);font-weight:600;color:var(--tbd-muted)}
.zvr-kennzahl span{font-size:var(--tbd-t-xs);font-weight:600;color:var(--tbd-muted);overflow-wrap:anywhere}
.zvr-kennzahl[data-ton=vorschlag]{border-color:color-mix(in oklab,var(--tbd-gold) 50%,var(--tbd-line-weich));background:color-mix(in oklab,var(--tbd-gold) 8%,var(--tbd-card))}
.zvr-kennzahl[data-ton=vorschlag] b{color:var(--tbd-gold-tief)}
.zvr-kennzahl[data-ton=frei] b{color:var(--tbd-gefahr)}
@media(max-width:640px){.zvr-kennzahlen{grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--tbd-s2)}.zvr-kennzahl b{font-size:var(--fs-3xl)}}
.zvr-marke[data-ton=vorschlag]{background:var(--tbd-gold-blass);border-color:transparent;color:var(--tbd-gold-tief)}
.zvr-v-vorschlag{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:var(--tbd-s2);padding:var(--tbd-s2) var(--tbd-s3);border:1px dashed color-mix(in oklab,var(--tbd-gold) 55%,var(--tbd-line));border-radius:var(--tbd-r);background:color-mix(in oklab,var(--tbd-gold) 5%,var(--tbd-card));min-width:0}
.zvr-v-vorschlag span{min-width:0;font-size:var(--tbd-t-sm);color:var(--tbd-body);overflow-wrap:anywhere}
.zvr-v-vorschlag b{color:var(--tbd-ink)}
@media(max-width:640px){.zvr-vorschlag-kopf>.zvr-knopf,.zvr-v-vorschlag>.zvr-knopf{flex:1 1 100%}}
`;

export function Vertretungen({ liste, darf, vSetzen, melden, neu }) {
  const [offen, setOffen] = useState(null);
  const [laeuft, setLaeuft] = useState(false);
  const vor = ueberallAn();
  const offeneV = vor ? offeneVorschlaege(liste) : [];
  const alleUebernehmen = async () => {
    setLaeuft(true);
    try {
      let n = 0;
      for (const x of offeneV) {
        const r = await vSetzen({ profil: x.profil, vertretung: x.vorschlag });
        if (r && r.fehler) { melden({ fehler: true, text: tt(refusText(r)) }); await neu(); return; }
        n += 1;
      }
      melden({ fehler: false, text: `${tt("Vorschläge übernommen")}: ${n}` });
      setOffen(null); await neu();
    } finally { setLaeuft(false); }
  };
  const setze = async (profil, v) => {
    setLaeuft(true);
    try {
      const r = await vSetzen({ profil, vertretung: v });
      if (r && r.fehler) { melden({ fehler: true, text: tt(refusText(r)) }); return; }
      melden({ fehler: false, text: v ? `${tt("Vertretung gespeichert")}: ${tt(profilName(profil))} → ${tt(profilName(v))}` : `${tt("Keine Vertretung mehr")}: ${tt(profilName(profil))}` });
      setOffen(null); await neu();
    } finally { setLaeuft(false); }
  };
  return (
    <>
      {vor ? <style>{CSS_VORSCHLAG}</style> : null}
      <p className="zvr-mehr">{tt(vor ? "Ist an einem Tag niemand des Profils da (Abwesenheit im Tagesbericht oder genehmigte Abwesenheit), bekommt die Vertretung, was das Profil bekommen hätte. Der Grund einer Abwesenheit wird nie gezeigt." : "Ist an einem Tag niemand des Profils da (Abwesenheit im Tagesbericht), bekommt die Vertretung, was das Profil bekommen hätte.")}</p>
      {vor ? (
        <ul className="zvr-kennzahlen" aria-label={tt("Vertretung auf einen Blick")} data-anker="zwilling.verteilung.kennzahlen">
          <li className="zvr-kennzahl"><b>{liste.filter((x) => x.vertretung).length}<small> / {liste.length}</small></b><span>{tt("Profile mit Vertretung")}</span></li>
          <li className="zvr-kennzahl" data-ton="vorschlag"><b>{offeneV.length}</b><span>{tt(offeneV.length === 1 ? "Vorschlag offen" : "Vorschläge offen")}</span></li>
          <li className="zvr-kennzahl"><b>{liste.filter((x) => x.abwesend).length}</b><span>{tt("heute abwesend")}</span></li>
          <li className="zvr-kennzahl" {...(liste.some((x) => x.abwesend && !x.vertretung) ? { "data-ton": "frei" } : {})}><b>{liste.filter((x) => x.abwesend && !x.vertretung).length}</b><span>{tt("abwesend ohne Vertretung")}</span></li>
        </ul>
      ) : null}
      {vor && offeneV.length ? (
        <div className="zvr-vorschlag-kopf" data-anker="zwilling.verteilung.vorschlag">
          <p><strong>{offeneV.length} {tt(offeneV.length === 1 ? "Vorschlag" : "Vorschläge")}</strong> — {tt("für Profile ohne Vertretung: das Nachbarprofil desselben Bereichs. Gespeichert wird erst nach Bestätigung.")}</p>
          {darf ? <button type="button" className="zvr-knopf" data-haupt="" data-geste="vorschlaege-uebernehmen" disabled={laeuft} title={laeuft ? tt("Wird gespeichert …") : undefined} onClick={alleUebernehmen}>{tt("Alle Vorschläge übernehmen")}</button> : null}
        </div>
      ) : null}
      <ul className="zvr-vertretung">
        {liste.map((x) => (
          <li key={x.profil} className="zvr-v-karte" data-vertretung-profil={x.profil}>
            <div className="zvr-v-kopf">
              <strong>{tt(profilName(x.profil))}</strong>
              <span className="zvr-v-stand">
                <span className="zvr-marke">{x.konten} {tt(x.konten === 1 ? "Konto" : "Konten")}</span>
                {x.abwesend ? <span className="zvr-marke" data-ton="abwesend">{tt("heute abwesend")}</span> : null}
                {x.abwesend && !x.vertretung ? <span className="zvr-marke" data-ton="frei">{tt("ohne Vertretung")}</span> : null}
              </span>
            </div>
            <p className="zvr-v-wahl">{tt("Vertretung")}: <b>{x.vertretung ? tt(profilName(x.vertretung)) : tt("keine")}</b></p>
            {vor && vorschlagFuer(x) ? (
              <div className="zvr-v-vorschlag" data-vorschlag={vorschlagFuer(x)}>
                <span><span className="zvr-marke" data-ton="vorschlag">{tt("Vorschlag")}</span> <b>{tt(profilName(vorschlagFuer(x)))}</b></span>
                {darf ? <button type="button" className="zvr-knopf" data-geste="vorschlag-uebernehmen" disabled={laeuft} title={laeuft ? tt("Wird gespeichert …") : undefined} onClick={() => setze(x.profil, vorschlagFuer(x))}>{tt("Übernehmen")}</button> : null}
              </div>
            ) : null}
            {darf ? (
              offen === x.profil ? (
                <ul className="zvr-chips" aria-label={tt("Vertretung wählen")}>
                  <li><button type="button" className="zvr-chip" aria-pressed={!x.vertretung} disabled={laeuft} onClick={() => setze(x.profil, null)}>{tt("Keine")}</button></li>
                  {BUERO_PROFILE.filter((p) => p !== x.profil).map((p) => (
                    <li key={p}><button type="button" className="zvr-chip" aria-pressed={x.vertretung === p} disabled={laeuft} onClick={() => setze(x.profil, p)}>{tt(profilName(p))}</button></li>
                  ))}
                </ul>
              ) : (
                <div className="zvr-reihe" style={{ justifyContent: "flex-start" }}>
                  <button type="button" className="zvr-knopf" data-geste="vertretung-aendern" onClick={() => setOffen(x.profil)}>{tt("Vertretung wählen")}</button>
                </div>
              )
            ) : null}
          </li>
        ))}
      </ul>
    </>
  );
}

function Verlauf({ liste, zeilen }) {
  const titel = useMemo(() => new Map(zeilen.map((z) => [z.id, z.e])), [zeilen]);
  if (!liste.length) return <p className="zvr-leer">{tt("Noch keine Änderung. Jede Änderung erscheint hier — wer, wann, vorher, nachher.")}</p>;
  const profile = (v) => (Array.isArray(v) ? v.map((p) => tt(profilName(p))).join(", ") : "");
  return (
    <ul className="zvr-verlauf">
      {liste.map((h, i) => (
        <li key={`${h.am}:${i}`}>
          {h.art === "zeile" ? (
            <><b>{titel.get(h.ziel) || h.ziel}</b><div>{profile(h.vorher && h.vorher.v)} → {profile(h.nachher && h.nachher.v)}</div></>
          ) : (
            <><b>{tt("Vertretung")} · {tt(profilName(h.ziel))}</b><div>{(h.vorher && h.vorher.vertretung) ? tt(profilName(h.vorher.vertretung)) : tt("keine")} → {(h.nachher && h.nachher.vertretung) ? tt(profilName(h.nachher.vertretung)) : tt("keine")}</div></>
          )}
          <span>{zeit(h.am)} · {tt(profilName(h.von_profil))}{h.grund ? ` · ${h.grund}` : ""}</span>
        </li>
      ))}
    </ul>
  );
}

// ------------------------------------------------------------
//  Z1 HOTFIX 2 (13.12.2026) — L'ONGLET « TRÄGER » (clé fix:nur_hauptprofil_1213 ; AUS : jamais rendu). Ici, à côté de la
//  feuille zvr-* qu'il emploie. Pour chaque profil : qui le porte, d'où (von der Inhaberin gewählt / Hauptprofil / über
//  Zweitprofil), l'alerte « Ohne Hauptträger » (ces profils en tête, un bandeau les nomme) ; la Leitung choisit les comptes
//  par puces (jamais un <select>) ; « Wahl aufheben » rend le profil à la règle du profil principal. Le serveur juge tout.
// ------------------------------------------------------------
const TON = Object.freeze({ inhaberin: { "data-herkunft": "inhaberin" }, haupt: { "data-art": "aktion" }, neben: { "data-art": "entscheidung" }, ohne: { "data-ton": "frei" } });

export function TraegerTab({ lesen = traegerLesen, setzen = traegerSetzen, melden = () => {}, start = null } = {}) {
  const [daten, setDaten] = useState(start);
  const [offen, setOffen] = useState(null);
  const [wahl, setWahl] = useState(() => new Set());
  const [laeuft, setLaeuft] = useState(false);
  const laden = useCallback(async () => { const r = await lesen(); setDaten(r); return r; }, [lesen]); useTabellenRuf(/^zwilling_(katalog|vertretung|profil_traeger)$/, laden, !start && !!daten);
  useEffect(() => {
    if (start) return undefined;
    let lebt = true;
    lesen().then((r) => { if (lebt) setDaten(r); });
    return () => { lebt = false; };
  }, [lesen, start]);

  const ok = daten && !daten.fehler;
  const darf = ok && daten.darf_regeln === true;
  const namen = useMemo(() => new Map((ok ? daten.konten : []).map((k) => [k.id, k.name || tt("Konto")])), [ok, daten]);
  const profile = ok ? traegerOrdnung(daten.profile) : [];
  const ohne = profile.filter((p) => p.quelle === "ohne");
  const gewaehlt = profile.filter((p) => p.quelle === "inhaberin").length;

  if (!daten) return <p className="zvr-leer" role="status">{tt("Wird geladen …")}</p>;
  if (!ok) {
    return (
      <div className="zvr-leer">
        <p className="zvr-meldung" data-ton="fehler" role="alert">{tt("Die Träger konnten nicht gelesen werden.")}</p>
        <p><button type="button" className="zvr-knopf" onClick={laden}>{tt("Erneut laden")}</button></p>
      </div>
    );
  }

  const oeffnen = (p) => { setOffen(p.profil); setWahl(new Set(p.gewaehlt.map((g) => g.konto))); };
  const speichern = async (profil, konten) => {
    setLaeuft(true);
    try {
      const r = await setzen({ profil, konten });
      if (r && r.fehler) { melden({ fehler: true, text: tt(refusText(r)) }); return; }
      melden({ fehler: false, text: konten.length ? `${tt("Träger gespeichert")}: ${tt(profilName(profil))}` : `${tt("Wahl aufgehoben")}: ${tt(profilName(profil))}` });
      setOffen(null); await laden();
    } finally { setLaeuft(false); }
  };

  return (
    <>
      {ohne.length ? (
        <p className="zvr-meldung" data-ton="fehler" role="alert" data-anker="zwilling.traeger.ohne">
          <b>{ohne.length} {tt(ohne.length === 1 ? "Profil ohne Hauptträger" : "Profile ohne Hauptträger")}:</b> {ohne.map((p) => tt(profilName(p.profil))).join(", ")}.
          {" "}{tt(duSatz("Ihre Aufgaben bleiben beim Profil, bis jemand gewählt ist."))}
        </p>
      ) : (
        <p className="zvr-meldung" data-ton="ok" role="status">{tt("Jedes Profil hat einen Träger.")}</p>
      )}
      <ul className="zvr-zahlen" aria-label={tt("Träger")}>
        <li><strong>{profile.length}</strong>{tt("Profile")}</li>
        <li><strong>{gewaehlt}</strong>{tt("von der Inhaberin gewählt")}</li>
        <li><strong>{ohne.length}</strong>{tt("ohne Hauptträger")}</li>
      </ul>
      <p className="zvr-mehr">{tt("Aufgaben gehen nur an das Hauptprofil eines Kontos. Hat ein Profil niemanden als Hauptprofil, tragen es die Konten mit diesem Zweitprofil — außer Geschäftsführung und Administrator. Eine Wahl der Inhaberin geht immer vor.")}</p>
      <ul className="zvr-vertretung" data-anker="zwilling.traeger">
        {profile.map((p) => (
          <li key={p.profil} className="zvr-v-karte" data-traeger-profil={p.profil} data-quelle={p.quelle}>
            <div className="zvr-v-kopf">
              <strong>{tt(profilName(p.profil))}</strong>
              <span className="zvr-v-stand"><span className="zvr-marke" {...TON[p.quelle]}>{tt(QUELLE[p.quelle] || p.quelle)}</span></span>
            </div>
            {p.konten.length ? (
              <ul className="zvr-profile" aria-label={tt("Träger")}>{p.konten.map((k) => <li key={k}>{namen.get(k) || tt("Konto")}</li>)}</ul>
            ) : (
              <p className="zvr-v-wahl">{tt("Niemand trägt dieses Profil.")}</p>
            )}
            <p className="zvr-mehr">{p.haupt} {tt("mit Hauptprofil")} · {p.neben} {tt("mit Zweitprofil")}</p>
            {darf ? (
              offen === p.profil ? (
                <div className="zvr-editor">
                  <ul className="zvr-chips" aria-label={tt("Träger wählen")}>
                    {traegerKonten(daten, p.profil).map((k) => (
                      <li key={k.id}><button type="button" className="zvr-chip" aria-pressed={wahl.has(k.id)} disabled={laeuft}
                        onClick={() => { const n = new Set(wahl); if (n.has(k.id)) n.delete(k.id); else n.add(k.id); setWahl(n); }}>
                        {k.name || tt("Konto")} <small>{tt(profilName(k.drole))}</small></button></li>
                    ))}
                  </ul>
                  {daten.nur_eigene === true && !traegerKonten(daten, p.profil).length ? <p className="zvr-v-wahl">{tt(TRAEGER_KEIN_KONTO)}</p> : null}
                  <div className="zvr-reihe">
                    <button type="button" className="zvr-knopf" disabled={laeuft} onClick={() => setOffen(null)}>{tt("Abbrechen")}</button>
                    {p.gewaehlt.length ? <button type="button" className="zvr-knopf" disabled={laeuft} data-geste="traeger-aufheben" onClick={() => speichern(p.profil, [])}>{tt("Wahl aufheben")}</button> : null}
                    <button type="button" className="zvr-knopf" data-haupt="" data-geste="traeger-speichern" disabled={laeuft || !wahl.size}
                      title={!wahl.size ? tt("Mindestens ein Konto wählen.") : undefined} onClick={() => speichern(p.profil, [...wahl])}>{tt(laeuft ? "Wird gespeichert …" : "Speichern")}</button>
                  </div>
                </div>
              ) : traegerWahlGesperrt(daten, p.profil) ? <p className="zvr-mehr" data-anker="zwilling.traeger.lohn">{tt(TRAEGER_LOHN_HINWEIS)}</p> : (
                <div className="zvr-reihe" style={{ justifyContent: "flex-start" }}>
                  <button type="button" className="zvr-knopf" {...(p.quelle === "ohne" ? { "data-haupt": "" } : {})} data-geste="traeger-waehlen" onClick={() => oeffnen(p)}>{tt("Träger wählen")}</button>
                </div>
              )
            ) : null}
          </li>
        ))}
      </ul>
    </>
  );
}

/** Le composant par défaut : la carte d'entrée (l'audit de rendu le peint sans props ; clé AUS : jamais monté dans l'app). */
export default VerteilungKarte;
