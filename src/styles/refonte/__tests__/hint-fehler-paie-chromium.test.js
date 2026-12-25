// ============================================================
//  M9 (30.11.2026) — LE MESSAGE D'ERREUR `.hint.rot` SOUS LES RACINES DE controlling.js:52 QUI TOUCHAIENT LA PAIE, dans
//  Chromium (feuille de la maison entière : styles.js, qui porte la refonte — controlling.js, lohn.js, hintFehlerPaie.js — ;
//  police Inter de public/fonts, servie par une route, avec son témoin ; montage commun de la coordination :
//  .app-bg > .shell > aside.side.no-print + main.main > .content > le conteneur réel de la racine).
//  controlling.js:52 pose la note de bas de carte `R .hint{background:var(--grund);border:1px solid …;color:var(--tx-muted)}`
//  sous chacune de ses racines, sans exclure `.rot`. Hier :
//   • Finanzen (.co-finanzen, App.jsx:17267, 0,2,0) : les quatre ZahlFeld de FinanzenView (App.jsx:17001 « Betrag € netto » de
//     BstManuell, 17588 « Betrag € » du Kostenmodell, 17626 « Marge-Ziel % », 17628 « Szenario Kraftstoffpreis ») en note, en clair ;
//     en sombre `[data-theme=dark] .hint.rot` (0,3,0) gardait les couleurs, mais le cadre 1px de la note restait ;
//   • Pilotage (div.kf-lt.stk.stk[data-rf-pilotage], marque WirtschaftCockpit.jsx:71, 0,5,1) : les sept ZahlFeld de
//     WirtschaftCockpit.jsx:481/484/498/852/855/858/897 en note, clair ET sombre ;
//   • Lohn · Konditionen : la marque data-rf-form (controlling.js:33, 0,7,0) se pose AUSSI sur la racine de KonditionenTab
//     (LohnBereich.jsx:2218 ; son .st-form de :2340 n'a pas de style, stFormKette l'accepte) : les neuf ZahlFeld de
//     LohnBereich.jsx:2235/2472/2534/2538/2574/2577 et ZuschlagSaetze.jsx:72/83/88 en note, sous le Lohn, clair et sombre.
//  Le banc ROUGIT si, en clair et en sombre, au pouce 390 et au bureau 1280 :
//   ① une erreur réelle (le VRAI ZahlFeld, rolldown, amené en erreur par une vraie frappe illisible, dans le balisage exact
//      de ses lignes ; la marque posée par le VRAI useWurzelMarke) n'a pas : sous Finanzen et Pilotage, la couleur, le fond,
//      les quatre bordures et la graisse du témoin HORS racine (styles.js:5321-5322) ; sous Lohn-Konditionen, ceux de
//      l'erreur Lohn témoin (refonte/lohn.js:69 : jetons --st-gefahr(-fl), sans cadre, rayon 12) ;
//   ② une `.hint` de note voisine n'a plus le rendu de note de sa racine ;
//   ③ le Verbandbuch (le VRAI composant, Verbandbuch.jsx:38, après un refus de lecture) sous LohnBereich (segment « Büro »,
//      LohnBereich.jsx:2793) n'a pas le rendu de la règle Lohn (lohn.js:69) — mesuré : c'est le cas, il n'est pas écrasé ;
//   ④ garde statique : les lignes citées, le recensement fonction par fonction des `.hint.rot` réelles sous chaque racine de
//      controlling.js (Finanzen, Monat, Wirtschaft, sortl, kinv, form, pilotage) et sous le Lohn, la feuille (branchée après
//      controlling.js et lohn.js, avant le bloc tactile ; déclarations exactes ; spécificité strictement supérieure).
//  GARDE PAIE (coordination, 30.11) : lot CSS seul — la feuille n'importe que les jetons et ne porte que du CSS ; aucun fichier
//  de calcul ou de logique de paie n'est touché (vérifié par le grep du diff, cité au rapport).
//  BANC_BILDER=<dossier> : une capture par contexte. BANC_MESS=<fichier> : les mesures, une ligne par contexte.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { css, C } from "../../../styles.js";
import { REFONTE_CSS } from "../index.js";
import { zitateLesen } from "./_zitate.js";
import { chromiumOeffnen, einSkript } from "../../../__tests__/mod-gemeinsam-1111/_chromium.js";

const lies = (rel) => fs.readFileSync(path.join(process.cwd(), rel), "utf8");
const zeile = (rel, n) => (lies(rel).split("\n")[n - 1] || "").trim();
const BILDER = process.env.BANC_BILDER || "";
const SCHRIFT = "html,body{margin:0;font-family:var(--jf)}";   // comme index.html:43 : la police de l'application
const SCHRIFT_HOST = "http://banc-schrift.invalid";
const INTER = lies("public/fonts/inter.css").replace(/url\('\/fonts\//g, `url('${SCHRIFT_HOST}/fonts/`);

const APP = "src/legacy/App.jsx";
const WC = "src/modules/statistik/components/WirtschaftCockpit.jsx";
const SB = "src/modules/statistik/components/StatistikBereich.jsx";
const LB = "src/modules/lohn/components/LohnBereich.jsx";
const ZS = "src/modules/lohn/components/ZuschlagSaetze.jsx";
const VBU = "src/modules/arbeitsunfall/components/Verbandbuch.jsx";
const ZF_DATEI = "src/components/ZahlFeld.jsx";
// Jede zitierte Zeile mit ihrer Nummer vom Tag der Setzung ; heute gefunden wird sie am Text (_zitate.js).
const ZITATE = [
  [APP, 882, 'function Sec({n,t,sub,children,actions,anker,ordnung,sprung,rf}){return(<section className={"sec"+(rf?" "+rf:"")}'],
  [APP, 885, '{sub&&<div className="sec-sub">{ttSatz(sub)}</div>}<div className="sec-b">{children}</div></section>);}'],
  [APP, 17267, '<div className="co-finanzen" data-anker="finanzen">'],
  [APP, 16976, "function BstManuell({r,anrArr,F,setFin,toast,"],
  [APP, 16995, 'return(<div className="bst-r">'],
  [APP, 16998, ':<span className="ist-form" style={{flexWrap:"wrap"}}>'],
  [APP, 16999, '<input className="inp cell"'],
  [APP, 17001, '<ZahlFeld className="inp cell w-betrag" aria-label={tt("Betrag € netto")} placeholder={tt("Betrag € netto")} value={m.betrag}'],
  [APP, 17280, '{tab==="baustellen"&&(()=>{'],
  [APP, 17356, "return(<>"],
  [APP, 17357, '<Sec n="🏗" t={`EINGEGANGEN JE BAUSTELLE · ${label.toUpperCase()}`}'],
  [APP, 17358, 'sub="Alles beginnt bei der Baustelle'],
  [APP, 17403, '<div className="fin-bst-liste">'],
  [APP, 17422, 'return(<div key={r.wi+"_"+r.bi} className="bst-card">'],
  [APP, 17478, "<BstManuell r={r} anrArr={anrArr}"],
  [APP, 17573, '{tab==="daten"&&<>'],
  [APP, 17582, '<Sec n="Σ" t="Kostenmodell — Pauschalen je Funktion"'],
  [APP, 17583, 'sub="Ausbildung, PSA/Kleidung'],
  [APP, 17584, '<div className="fin-form">'],
  [APP, 17588, '<ZahlFeld className="inp" placeholder={tt("Betrag €")} value={nk.betrag}'],
  [APP, 17604, '<Sec n="−€" t="Ausgaben (real)" sub='],
  [APP, 17605, '<div className="hint" data-testid="finanzen-ausgaben-nur-lesen"'],
  [APP, 17625, '<div className="fin-form" style={{marginTop:10}}>'],
  [APP, 17626, '<label className="lbl" style={{margin:0}}>{tt("Marge-Ziel %")}<ZahlFeld className="inp" style={{width:90}} value={F.margeZiel??20}'],
  [APP, 17628, '<label className="lbl" style={{margin:0}}>{tt("Szenario Kraftstoffpreis €/l")}<ZahlFeld className="inp" punktIstDezimal'],
  [WC, 71, 'export default function WirtschaftCockpit({ ctx }) { const pilotMarke = useWurzelMarke("data-rf-pilotage", unterSecKind);'],
  [WC, 353, '<div className="kf-lt stk" onPointerDownCapture='],
  [WC, 389, '<section className="sec">'],
  [WC, 396, '<div className="sec-b">'],
  [WC, 397, '<div className="hint">{tt("Rot zuerst'],
  [WC, 404, '<div className="table-scroll ts-karten"'],
  [WC, 405, '<table className="tbl tbl-karten wis-pilot"><thead><tr>'],
  [WC, 412, 'data-baustelle={r.baustelle} tabIndex={-1} ref={i === 0 ? pilotMarke : undefined}'],
  [WC, 442, "return <BaustellenDetail "],
  [WC, 451, '<SecFalte'],
  [WC, 454, '<div className="sec-b">'],
  [WC, 468, ': <div className="fgrid no-print"'],
  [WC, 469, '<label>{tt("Grün ab Marge (%)")}'],
  [WC, 470, '<ZahlFeld className="inp" value={regelForm.margeGruen}'],
  [WC, 472, '<label>{tt("Orange ab Marge (%)")}'],
  [WC, 473, '<ZahlFeld className="inp" value={regelForm.margeOrange}'],
  [WC, 486, '<label>{tt("Verwaltungs-Wert")}'],
  [WC, 487, '<ZahlFeld className="inp" min="0" value={regelForm.verwaltungWert}'],
  [WC, 657, "return ("],
  [WC, 658, "<>"],
  [WC, 730, '<section className="sec">'],
  [WC, 741, '<div className="sec-b">'],
  [WC, 828, '<div className="fgrid no-print"'],
  [WC, 840, '<label>{tt("Ersparnis-Potenzial €/Monat")}'],
  [WC, 841, '<ZahlFeld className="inp" geld value={neuForm.potenzialKosten}'],
  [WC, 843, '<label>{tt("Mehrerlös-Potenzial €")}'],
  [WC, 844, '<ZahlFeld className="inp" geld value={neuForm.potenzialErloes}'],
  [WC, 846, '<label>{tt("Aktuelle Kosten des Problems €")}'],
  [WC, 847, '<ZahlFeld className="inp" geld value={neuForm.kostenAktuell}'],
  [WC, 871, '<section className="sec" data-anker="statistiker-simulation">'],
  [WC, 874, '<div className="sec-b">'],
  [WC, 875, '<div className="uk-akt no-print"'],
  [WC, 885, '<label className="lbl">{tt("Betrag")} (€)'],
  [WC, 886, '<ZahlFeld className="inp w-betrag" geld placeholder="€"'],
  [ZS, 59, '<section className="sec" data-testid="zuschlag-saetze">'],
  [ZS, 62, '<div className="sec-b">'],
  [ZS, 63, '<div className="hint">'],
  [ZS, 65, '{darf && <div className="kf-lt-akt no-print">'],
  [ZS, 71, '<label className="fns">{tt("Satz")}{" "}'],
  [ZS, 72, '<ZahlFeld className="inp w-menge" punktIstDezimal'],
  [ZS, 82, '<label className="fns">{tt("Tagesreferenz")}{" "}'],
  [ZS, 83, '<ZahlFeld className="inp w-menge" punktIstDezimal placeholder="8"'],
  [ZS, 87, '<label className="fns">{tt("Schwelle")}{" "}'],
  [ZS, 88, '<ZahlFeld className="inp w-menge" punktIstDezimal'],
  ["src/modules/lohn/zuschlagSaetze.js", 67, "export const ZS_FS = Object.freeze({ border: 0, padding: 0, margin: 0, minWidth: 0 });"],
  [VBU, 27, '<section className="sec" data-anker="verbandbuch">'],
  [VBU, 36, '<div className="sec-b">'],
  [VBU, 37, '<div className="hint">'],
  ["src/components/ZahlFeld.jsx", 101, '{fehler && <span className="hint rot zahl-feld-fehler" role="alert">{tt(fehler)}</span>}'],
  ["src/modules/lohn/components/BueroPersonal.jsx", 198, 'data-testid="buero-personal-konfig-lesefehler"'],
  ["src/modules/lohn/components/BueroPersonal.jsx", 269, 'data-anker="lohn.buero-personal.konditionen-sperre"'],
  ["src/modules/lohn/components/NachweisTab.jsx", 331, '{!ma && <div className="hint lohn-leer"'],
  ["src/modules/lohn/components/NachweisTab.jsx", 511, '<div className="hint rot">{tt("Unterdeckung: das Konto ist im Minus.")}'],
  ["src/modules/lohn/components/NachweisTab.jsx", 554, '<div className="hint rot">'],
  ["src/modules/lohn/components/NachweisTab.jsx", 561, '<div className="hint rot">'],
  ["src/modules/lohn/components/KlaerungTab.jsx", 244, '<div className="hint rot klr-sperre">'],
  ["src/modules/lohn/components/KlaerungTab.jsx", 315, 'data-testid="klaerung-lesefehler"'],
  ["src/modules/lohn/einstellungen/LohnEinstellungen.jsx", 90, '<LeseFehlerHinweis quelle={LOHN_EINSTELLUNGEN_KEY}'],
  ["src/modules/lohn/einstellungen/LohnEinstellungen.jsx", 144, '<p className="hint rot">{vorschau.fehler'],
  ["src/modules/lohn/components/AzkEinstellungen.jsx", 97, '<LeseFehlerHinweis quelle={AZK_EINSTELLUNGEN_KEY}'],
  ["src/modules/lohn/components/AzkEinstellungen.jsx", 153, 'data-testid="azk-einstellung-fehler"'],
  ["src/modules/lohn/components/ZuschlagRegelZusatz.jsx", 85, '{fehler && <div className="hint rot" role="alert">{tt(fehler)}</div>}'],
  ["src/modules/lohn/components/LohnabzuegeTab.jsx", 473, 'data-testid="vorschuss-nicht-lesbar"'],
  ["src/modules/lohn/components/VwsZeileEingabe.jsx", 57, 'data-testid="vws-zeile-fehler"'],
  ["src/modules/lohn/components/DatevPnrUebernahme.jsx", 62, 'data-testid="pnr-uebernahme-fehler"'],
  ["src/modules/lohn/components/LohnSperreBand.jsx", 22, 'data-testid="lohn-sperre-band"'],
  ["src/modules/lohn/betragLive.jsx", 21, 'data-anker="lohn.betrag_geaendert"'],
  [ZS, 96, 'data-testid="zs-fehler"'],
  [VBU, 38, '{fehler ? <div className="hint rot" role="alert">{tt(fehler)}</div>'],
  [SB, 973, 'useWurzelMarke("data-rf-sortl"'],
  [SB, 1497, 'useWurzelMarke("data-rf-form"'],
  ["src/modules/statistik/components/KostenInventar.jsx", 225, 'useWurzelMarke("data-rf-kinv"'],
  ["src/modules/statistik/components/KundenAuswertung.jsx", 21, 'useWurzelMarke("data-rf-sortl"'],
];
const hier = zitateLesen(ZITATE, lies), an = (rel, n) => `${rel}:${hier(rel, n)}`;
const ZF = an(ZF_DATEI, 101);
// 10.12 (rot-d) — LES LIGNES DE LohnBereich.jsx SE LISENT SUR DES MARQUES, PLUS SUR DES NUMÉROS. Elles ont glissé de +12 à +33
// depuis la pose (50274fbde6) sous des commits légitimes, aucun de ce banc : 1304bed6b9 (gros-1 08.12, stamm:fix_gros1_1208 AUS —
// le SEUL à ajouter des lignes, 2807 → 2840 : `KondGarde` autour des Absenzen/Regeln et des PAUSENREGELN, AUS = les enfants tels
// quels, même HTML ; flèches du mois n°10 ; Prüfungen n°14), 0666081097 / c57f6c1e13 (audit Lohn 1208, contenu de lignes, nombre
// gardé). Chaque numéro ci-dessous est celui de la SEULE ligne qui porte sa marque (ou un écart FIXE d'une telle ligne, pour les
// balises génériques `<section className="sec">`, `.sec-b`, `.hint` — l'écart est celui de la pose, vérifié identique au 10.12) :
// un numéro qui glisse ne fait plus rougir ; un balisage changé, une marque perdue ou doublée, si.
const nr = (rel, marke) => {
  const z = lies(rel).split("\n"); const t = z.map((x, i) => (x.includes(marke) ? i : -1)).filter((i) => i >= 0);
  if (t.length !== 1) throw new Error(`${rel} : « ${marke} » ${t.length} fois (attendu : 1) — la marque d'une citation`);
  return t[0] + 1;
};
const LBN = (() => {
  const konfAuto = nr(LB, '<div className="kf-lt stk" data-anker="lohn-konfig-auto">');   // pose : 2218
  const form = nr(LB, '<div className="st-form" ref={formMarke}>');                     // pose : 2340
  const zsSaetze = nr(LB, '<section className="sec" data-anker="lohn-zuschlag-saetze">');  // pose : 2427
  const vmaSatz = nr(LB, 'data-anker="lohn.vma.satz"');                                    // pose : 2534
  const pausenTbl = nr(LB, '<div className="tbl-wrap ts-karten"><table className="tbl schmal tbl-karten lohn-tbl">');   // pose : 2570
  return {
    konditionen: nr(LB, "function KonditionenTab("),                                        // pose : 1918
    sperreRot: nr(LB, '🔒 {tt("Lohn-Freigabe gesperrt (Dokumente fehlen/abgelaufen/nicht kontrolliert):")}') - 1,   // pose : 1159
    klaerungRot: nr(LB, '⚖ {tt("Lohn-Freigabe wartet auf Klärung:")}') - 1,                // pose : 1196
    konfAuto, zs: konfAuto + 1, nachweisFs: konfAuto + 2, nachweisSecB: konfAuto + 5, nachweisHint: konfAuto + 6, nachweisForm: konfAuto + 7,
    uezLabel: nr(LB, "<label key={k}>{tt(l)}"), uezZf: nr(LB, '<span className="inp-einheit"><ZahlFeld className="inp" punktIstDezimal'),
    formSec: form - 4, formSecB: form - 1, form,
    zsSaetze, zsSecB: zsSaetze + 3, zsTbl: zsSaetze + 4, zsZf: nr(LB, '<td className="r" data-lbl={tt("Prozent")}><ZahlFeld className="inp cell w-menge" punktIstDezimal'),
    vmaFs: vmaSatz - 14, vmaSecB: vmaSatz - 11, vmaHint: vmaSatz - 10, vmaForm: vmaSatz - 9, vmaSatzLabel: vmaSatz - 1, vmaSatz,
    vmaSchwelle: nr(LB, 'data-anker="lohn.vma.schwelle"'), vmaSchwelleLabel: nr(LB, 'data-anker="lohn.vma.schwelle"') - 1,
    pausenSec: pausenTbl - 7, pausenSecB: pausenTbl - 4, pausenHint: pausenTbl - 3, pausenTbl,
    pausenAb: nr(LB, '<td className="r" data-lbl={tt("ab Std.")}><ZahlFeld'), pausenMin: nr(LB, '<td className="r" data-lbl={tt("Pause (Min.)")}><ZahlFeld'),
    lohnAuto: nr(LB, '<div className="rf-lohn-auto" data-anker="lohnauto">'),               // pose : 2764
    buero: nr(LB, '{seg === "buero" && t01SchalterAn(ARBEITSUNFALL_SCHALTER) && <Verbandbuch toast={toast} />}'),   // pose : 2793
    konditionenSeg: nr(LB, '{seg === "konditionen" && <KonditionenTab '),                    // pose : 2804
  };
})();
// Les .hint.rot posées depuis (audit Lohn 1208, c57f6c1e13 / 0666081097), sous les racines Lohn — lohn.js:69 les tient :
const LSB_ROT = an("src/modules/lohn/components/LohnSperreBand.jsx", 22);   // A5 24.12 : une lecture tombée ferme aussi la Freigabe, le bandeau dit laquelle et relit
const BL_ROT = an("src/modules/lohn/betragLive.jsx", 21);   // A6 24.12 : le montant a changé pendant la question « Lohn freigeben? »
const MA = "src/modules/abschluss/components/MonatsAbschluss.jsx";
const MA_ROT = `${MA}:${nr(MA, 'data-testid="lohn-abschluss-abzug-sperre"')}`;   // n°11 : la retenue du mois pas lue → le Monatsabschluss attend
const FPA_ROT = `src/modules/lohn/components/FuhrparkAbzuegeTeil.jsx:${nr("src/modules/lohn/components/FuhrparkAbzuegeTeil.jsx", 'data-testid="lohn-abzuege-fuhrpark-lesefehler"')}`;
const ZVA_ROT = `src/modules/lohn/components/ZuVielAbgezogenTeil.jsx:${nr("src/modules/lohn/components/ZuVielAbgezogenTeil.jsx", '{q.isError && <div className="hint rot" role="alert">')}`;   // A6 24.12 (7ab161baf08 ; lohn:abzug_erstattung_1224, éteinte) : « Zu viel abgezogen » pas lu
const LAT_KR_ROT = `src/modules/lohn/components/LohnabzuegeTab.jsx:${nr("src/modules/lohn/components/LohnabzuegeTab.jsx", 'data-testid="lohn-abzuege-kraftstoff-lesefehler"')}`;

// ---------------------------------------------------------------- la scène (balisage exact des lignes, garde ④)
const n = (tag, cls, kids = [], extra = {}) => ({ tag, cls, kids, ...extra });
const kopf = (t) => n("div", "sec-h", [n("span", "sec-n", ["▣"]), n("span", "sec-t", [t])]);
const zf = (wo) => ({ zf: wo });
const lab = (cls, text, wo) => n("label", cls, [text, zf(wo)]);
const note = (t) => n("div", "hint", [t], { m: "note" });
const FS = { border: 0, padding: 0, margin: 0, minWidth: 0 };   // ZS_FS (src/modules/lohn/zuschlagSaetze.js:67)
// Finanzen : App.jsx:17267 (racine) ; chaque Sec rend section.sec > .sec-h + .sec-sub + .sec-b (App.jsx:882-885) ;
// onglet « baustellen » (:17280, fragment :17356) : :17357-:17358 (Sec « Erlös je Baustelle », avec sub) > :17403 (.fin-bst-liste)
//   > :17422 (.bst-card) > :17478 BstManuell (:16976) > :16995 (.bst-r) > :16998 (span.ist-form) > ZahlFeld :17001 ;
// onglet « daten » (:17573) : :17582-:17583 (Sec « Kostenmodell », avec sub) > :17584 (.fin-form) > ZahlFeld :17588 (sans label) ;
//   :17604 (Sec « Ausgaben (real) », avec sub), :17605 (la note), :17625 (.fin-form), :17626/:17628 (label.lbl > ZahlFeld).
const FIN = n("div", "co-finanzen", [
  n("section", "sec", [kopf("EINGEGANGEN JE BAUSTELLE"), n("div", "sec-sub", ["Probe."]), n("div", "sec-b", [
    n("div", "fin-bst-liste", [n("div", "bst-card", [n("div", "bst-r", [n("span", "fns b", ["2 · Manuell:"]),
      n("span", "ist-form", [n("input", "inp cell"), zf(an(APP, 17001))], { style: { flexWrap: "wrap" } })])])])])]),
  n("section", "sec", [kopf("KOSTENMODELL — PAUSCHALEN JE FUNKTION"), n("div", "sec-sub", ["Probe."]), n("div", "sec-b", [
    n("div", "fin-form", [zf(an(APP, 17588))])])]),
  n("section", "sec", [kopf("AUSGABEN (REAL)"), n("div", "sec-sub", ["Probe."]), n("div", "sec-b", [
    note("Nur lesen (Probe)."),
    n("div", "fin-form", [n("label", "lbl", ["Marge-Ziel %", zf(an(APP, 17626))], { style: { margin: 0 } }),
      n("label", "lbl", ["Szenario Kraftstoffpreis €/l", zf(an(APP, 17628))], { style: { margin: 0 } })], { style: { marginTop: 10 } })])])], { anker: "finanzen" });
// Pilotage : WirtschaftCockpit.jsx:353 (racine), :389/:396 (section « BAUSTELLEN-PILOTAGE »), :397 (la note), :404-:412
// (la ligne tr[data-baustelle] qui porte la marque, WirtschaftCockpit.jsx:71 : le VRAI useWurzelMarke + unterSecKind) ;
// BaustellenDetail (rendu :442, fragment :657-:658) : :730/:741 + :828 (.fgrid) > label > ZahlFeld :841/:844/:847 ;
// :871/:874 + :875 (.uk-akt) > label.lbl > ZahlFeld :886 ; puis :451/:454 + :468 (.fgrid) > label > ZahlFeld :470/:473/:487.
const PIL = n("div", "kf-lt stk", [
  n("section", "sec", [kopf("BAUSTELLEN-PILOTAGE"), n("div", "sec-b", [note("Rot zuerst (Probe)."),
    n("div", "table-scroll ts-karten", [n("table", "tbl tbl-karten", [n("tbody", "", [n("tr", "klickbar", [n("td", "b", ["Baustelle Probe"])], { marke: "pilotage", baustelle: "Probe" })])])])])]),
  n("section", "sec", [kopf("ENTSCHEIDUNGSCENTER"), n("div", "sec-b", [
    n("div", "fgrid no-print", [lab("", "Ersparnis-Potenzial €/Monat", an(WC, 841)), lab("", "Mehrerlös-Potenzial €", an(WC, 844)), lab("", "Aktuelle Kosten des Problems €", an(WC, 847))])])]),
  n("section", "sec", [kopf("SIMULATION"), n("div", "sec-b", [n("div", "uk-akt no-print", [lab("lbl", "Betrag (€)", an(WC, 886))])])], { anker: "statistiker-simulation" }),
  n("section", "sec", [kopf("WIRTSCHAFTS-REGELN"), n("div", "sec-b", [
    n("div", "fgrid no-print", [lab("", "Grün ab Marge (%)", an(WC, 470)), lab("", "Orange ab Marge (%)", an(WC, 473)), lab("", "Verwaltungs-Wert", an(WC, 487))])])]),
]);
// Lohn · Konditionen (numéros de la POSE, 30.11 ; aujourd'hui lus sur leurs marques, LBN) : LohnBereich.jsx:2764 (.rf-lohn-auto), :2804 (KonditionenTab), :2218 (racine .kf-lt.stk), :2219 (ZuschlagSaetze :
// ZuschlagSaetze.jsx:59/:62, note :63, .kf-lt-akt :65, label.fns > ZahlFeld :72/:83/:88), :2220-:2225 (fieldset.zs-lesend > section
// > .sec-b > note + .st-form stylé) > label > span.inp-einheit > ZahlFeld :2235, :2336-:2340 (.st-form SANS style : la marque,
// le VRAI useWurzelMarke + stFormKette), :2427-:2431 (fieldset > section > .sec-b > .tbl-wrap) > td.r > ZahlFeld :2472,
// :2520-:2525 (fieldset > section > .sec-b > note + .st-form stylé) > label > ZahlFeld :2534/:2538, :2563-:2577 (section > .sec-b
// > note + .tbl-wrap > table.tbl.schmal) > td.r > ZahlFeld :2574/:2577.
const KON = n("div", "rf-lohn-auto", [n("div", "kf-lt stk", [
  n("section", "sec", [kopf("ZUSCHLAGSSÄTZE AB DATUM"), n("div", "sec-b", [note("Jeder Zuschlag (Probe)."),
    n("div", "kf-lt-akt no-print", [lab("fns", "Satz ", an(ZS, 72)), lab("fns", "Tagesreferenz ", an(ZS, 83)), lab("fns", "Schwelle ", an(ZS, 88))])])], { testid: "zuschlag-saetze" }),
  n("fieldset", "zs-lesend", [n("section", "sec", [kopf("ZUSCHLÄGE ÜZ · NZ · SZ · FZ"), n("div", "sec-b", [note("EINE Quelle (Probe)."),
    n("div", "st-form", [n("label", "", ["ÜZ (Überzeit)", n("span", "inp-einheit", [zf(`${LB}:${LBN.uezZf}`), " ", n("span", "inp-einheit-z", ["%"])])])], { style: { marginTop: 6 } })])])], { anker: "lohn-nachweis-saetze", style: FS }),
  n("section", "sec", [kopf("AUTOMATISCHER LOHN — REGELN"), n("div", "sec-b", [n("div", "st-form", [n("label", "", ["Probe"])], { marke: "form" })])]),
  n("fieldset", "zs-lesend", [n("section", "sec", [kopf("ZUSCHLAG-SÄTZE"), n("div", "sec-b", [n("div", "tbl-wrap ts-karten", [n("table", "tbl tbl-karten lohn-tbl", [n("tbody", "", [
    n("tr", "", [n("td", "r", [zf(`${LB}:${LBN.zsZf}`), " %"], { lbl: "Prozent" })])])])])])], { anker: "lohn-zuschlag-saetze" })], { style: FS }),
  n("fieldset", "zs-lesend", [n("section", "sec", [kopf("VERPFLEGUNGSMEHRAUFWAND (VMA)"), n("div", "sec-b", [note("Der VMA (Probe)."),
    n("div", "st-form", [lab("", "Satz", `${LB}:${LBN.vmaSatz}`), lab("", "Schwelle", `${LB}:${LBN.vmaSchwelle}`)], { style: { marginTop: 6 } })])])], { style: FS }),
  n("section", "sec", [kopf("PAUSENREGELN"), n("div", "sec-b", [note("Ab X Stunden (Probe)."), n("div", "tbl-wrap ts-karten", [n("table", "tbl schmal tbl-karten lohn-tbl", [n("tbody", "", [
    n("tr", "", [n("td", "r", [zf(`${LB}:${LBN.pausenAb}`)], { lbl: "ab Std." }), n("td", "r", [zf(`${LB}:${LBN.pausenMin}`)], { lbl: "Pause (Min.)" })])])])])])]),
], { anker: "lohn-konfig-auto" })], { anker: "lohnauto", id: "lohn-konditionen" });
// Lohn · Büro : LohnBereich.jsx:2764 (.rf-lohn-auto) > :2793 le VRAI Verbandbuch (enfant direct de la racine), puis un TÉMOIN Lohn hors
// racine marquée (un ZahlFeld dans une carte du Lohn, comme BueroTab.jsx:574) et une sonde des jetons de lohn.js:69.
const BUERO = n("div", "rf-lohn-auto", [{ vb: true },
  n("section", "sec", [kopf("BÜRO (TÉMOIN)"), n("div", "sec-b", [lab("lbl", "Betrag", "lohn-zeuge")])]),
  n("span", "", ["Jeton"], { id: "lohn-jeton", style: { background: "var(--st-gefahr-fl)", color: "var(--st-gefahr)" } })], { anker: "lohnauto", id: "lohn-buero" });
const ZEUGEN = n("div", "hors", [n("div", "hint rot", ["Zeuge"], { id: "ref-rot" }), n("div", "hint", ["Zeuge"], { id: "ref-note" }), n("label", "lbl", ["Zeuge", zf("zeuge")])]);
const WURZELN = [
  { name: "finanzen", baum: FIN, sel: ".co-finanzen", ziel: "maison", pfad: /^div\.app-bg > div\.shell > main\.main > div\.content > div\.co-finanzen > section\.sec > div\.sec-b > (div\.fin-form( > label\.lbl)?|div\.fin-bst-liste > div\.bst-card > div\.bst-r > span\.ist-form) > span\.hint\.rot\.zahl-feld-fehler$/ },
  { name: "pilotage", baum: PIL, sel: "[data-rf-pilotage]", ziel: "maison", pfad: /^div\.app-bg > div\.shell > main\.main > div\.content > div\.kf-lt\.stk > section\.sec > div\.sec-b > div\.(fgrid\.no-print > label|uk-akt\.no-print > label\.lbl) > span\.hint\.rot\.zahl-feld-fehler$/ },
  { name: "lohn-konditionen", baum: KON, sel: "#lohn-konditionen", ziel: "lohn", pfad: /^div\.app-bg > div\.shell > main\.main > div\.content > div\.rf-lohn-auto > div\.kf-lt\.stk > (fieldset\.zs-lesend > )?section\.sec > div\.sec-b > (div\.kf-lt-akt\.no-print > label\.fns|div\.st-form > label( > span\.inp-einheit)?|div\.tbl-wrap\.ts-karten > table\.tbl\.(schmal\.)?tbl-karten\.lohn-tbl > tbody > tr > td\.r) > span\.hint\.rot\.zahl-feld-fehler$/ },
];
const PROBEN = (() => { const out = []; const gehen = (x, w) => { if (x && x.zf) out.push({ wo: x.zf, wurzel: w }); if (x && x.kids) x.kids.forEach((k) => gehen(k, w)); };
  WURZELN.forEach((w) => gehen(w.baum, w)); return out; })();

const BUEHNE = `
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import ZahlFeld from "src/components/ZahlFeld.jsx";
import Verbandbuch from "src/modules/arbeitsunfall/components/Verbandbuch.jsx";
import { _bancClientSetzen } from "src/modules/arbeitsunfall/repository.js";
import { useWurzelMarke, unterSecKind, stFormKette } from "src/modules/gemeinsam/wurzelMarke.js";
// la marque de la racine, posée par le VRAI témoin (WirtschaftCockpit.jsx:71 et :412 ; LohnBereich.jsx:1918 et :2340)
function Pilot(p) { const m = useWurzelMarke("data-rf-pilotage", unterSecKind); return h("tr", { ...p, ref: m }); }
function Form(p) { const m = useWurzelMarke("data-rf-form", stFormKette); return h("div", { ...p, ref: m }); }
const bauen = (x, k) => {
  if (typeof x === "string") return x;
  if (x.vb) return h(Verbandbuch, { key: k });
  if (x.zf) return h(ZahlFeld, { key: k, className: "inp", defaultValue: "", "data-probe": x.zf });
  const props = { key: k, className: x.cls || undefined, id: x.id, style: x.style, "data-m": x.m, "data-anker": x.anker, "data-testid": x.testid, "data-lbl": x.lbl, "data-baustelle": x.baustelle };
  const kids = (x.kids || []).map(bauen);
  if (x.marke === "pilotage") return h(Pilot, props, ...kids);
  if (x.marke === "form") return h(Form, props, ...kids);
  return h(x.tag, props, ...kids);
};
window.__zeigen = (baeume) => {
  // le serveur refuse la lecture du Verbandbuch (pas 42501 : l'erreur s'affiche) — client du banc, aucune donnée
  _bancClientSetzen({ rpc: async () => ({ data: null, error: { message: "Verbandbuch nicht lesbar", code: "XX000" } }) });
  createRoot(document.querySelector(".content")).render(baeume.map(bauen));
};
`;

async function buendeln(q) {
  const { rolldown } = await import("rolldown");
  const dir = fs.mkdtempSync(path.join(process.cwd(), ".banc-hint-paie-"));   // dans le dépôt : react se résout par node_modules
  const eingang = path.join(dir, "eingang.jsx");
  fs.writeFileSync(eingang, q.replace(/from "src\//g, `from "${process.cwd().split("\\").join("/")}/src/`));
  try {
    return await einSkript((zusatz) => rolldown({   // LOT 3d : un seul morceau (mod-gemeinsam-1111/_chromium.js einSkript)
      input: eingang,
      transform: { jsx: "react-jsx", define: { "process.env.NODE_ENV": '"production"', "import.meta.env.DEV": "false", "import.meta.env.PROD": "true", "import.meta.env.MODE": '"production"' } },
      plugins: [...zusatz, { name: "leer", resolveId(id, _von, extra) { return extra && extra.kind === "dynamic-import" ? { id, external: true } : null; },
        load(id) { return /\.(?:css|webp|svg)$/.test(id) ? { code: "export default ''", moduleType: "js" } : null; } }],
      logLevel: "silent",
    }));
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}

const KONTEXTE = [
  { name: "pouce", breite: 390, hoehe: 844, pouce: true },
  { name: "bureau", breite: 1280, hoehe: 1000, pouce: false },
  { name: "pouce-sombre", breite: 390, hoehe: 844, pouce: true, dunkel: true },
  { name: "bureau-sombre", breite: 1280, hoehe: 1000, pouce: false, dunkel: true },
];
let c, skript;
beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) skript = await buendeln(BUEHNE); }, 120000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });
const rgb = (hex) => { const h = hex.replace("#", ""); return `rgb(${[0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)).join(", ")})`; };

async function messen(k) {
  const ctx = await c.browser.newContext({ viewport: { width: k.breite, height: k.hoehe }, hasTouch: k.pouce, isMobile: k.pouce });
  await ctx.route(/^https?:\/\//, (x) => x.abort());
  await ctx.route((u) => u.href.startsWith(SCHRIFT_HOST + "/fonts/"), (x) => x.fulfill({ contentType: "font/woff2",
    body: fs.readFileSync(path.join(process.cwd(), "public/fonts", path.basename(new URL(x.request().url()).pathname))) }));
  const page = await ctx.newPage();
  const fehler = [];
  page.on("pageerror", (e) => fehler.push(String(e && e.message)));
  await page.setContent(`<!doctype html><html data-theme="${k.dunkel ? "dark" : "light"}"><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${INTER}\n${css}\n${SCHRIFT}</style></head>`
    + `<body><div class="app-bg"><div class="shell"><aside class="side no-print"></aside><main class="main"><div class="content"></div></main></div></div></body></html>`);
  await page.evaluate(async () => { await document.fonts.load("600 16px Inter"); await document.fonts.ready; });
  await page.addScriptTag({ content: skript });
  await page.evaluate((b) => window.__zeigen(b), [ZEUGEN, ...WURZELN.map((w) => w.baum), BUERO]);
  await page.locator('[data-probe="zeuge"]').waitFor();
  await page.locator('[data-anker="verbandbuch"] [role="alert"]').waitFor();
  // la vraie frappe illisible : ZahlFeld se marque aria-invalid et dit pourquoi (span.hint.rot.zahl-feld-fehler)
  const alle = ["zeuge", "lohn-zeuge", ...PROBEN.map((x) => x.wo)];
  for (const p of alle) await page.locator(`[data-probe="${p}"]`).fill("abc");
  await page.locator(".zahl-feld-fehler").nth(alle.length - 1).waitFor();
  const m = await page.evaluate(({ wurzeln }) => {
    const lesen = (x) => { const cs = getComputedStyle(x);
      return { farbe: cs.color, fond: cs.backgroundColor, gras: cs.fontWeight, radius: cs.borderTopLeftRadius, klasse: x.className, tag: x.tagName.toLowerCase(), text: x.textContent,
        rand: ["Top", "Right", "Bottom", "Left"].map((s) => `${cs[`border${s}Width`]} ${cs[`border${s}Style`]}${cs[`border${s}Style`] === "none" ? "" : " " + cs[`border${s}Color`]}`) }; };
    const pfad = (el) => { const p = []; for (let x = el; x && x !== document.body; x = x.parentElement) p.unshift(x.tagName.toLowerCase() + (x.className ? "." + String(x.className).trim().split(/\s+/).join(".") : "")); return p.join(" > "); };
    const fehlerVon = (inp) => { const s = inp.nextElementSibling; return s && s.matches(".zahl-feld-fehler") ? s : null; };
    const probe = (fam) => { const sp = document.createElement("span"); sp.textContent = "Keine gültige Zahl"; sp.style.cssText = `font:600 16px ${fam};position:absolute;white-space:nowrap`; document.body.append(sp); const w = sp.getBoundingClientRect().width; sp.remove(); return w; };
    const zeuge = fehlerVon(document.querySelector('[data-probe="zeuge"]'));
    const lohnZeuge = fehlerVon(document.querySelector('[data-probe="lohn-zeuge"]'));
    const vb = document.querySelector('#lohn-buero [data-anker="verbandbuch"] [role="alert"]');
    return {
      inter: { geladen: [...document.fonts].some((f) => f.family.replace(/['"]/g, "") === "Inter" && f.status === "loaded"), check: document.fonts.check("600 16px Inter"),
        familie: getComputedStyle(zeuge).fontFamily, breiteInter: probe("Inter, monospace"), breiteRepli: probe("monospace") },
      ref: lesen(document.getElementById("ref-rot")), zeuge: { ...lesen(zeuge), pfad: pfad(zeuge) },
      lohnJeton: lesen(document.getElementById("lohn-jeton")), lohnZeuge: { ...lesen(lohnZeuge), pfad: pfad(lohnZeuge) },
      vb: { ...lesen(vb), pfad: pfad(vb) }, vbNote: lesen(document.querySelector('#lohn-buero [data-anker="verbandbuch"] .sec-b > .hint:not(.rot)')),
      marken: { pilotage: document.querySelectorAll(".content div.kf-lt.stk[data-rf-pilotage]").length, form: document.querySelectorAll("#lohn-konditionen > .kf-lt.stk[data-rf-form]").length,
        formUeberall: document.querySelectorAll("[data-rf-form]").length, pilotageUeberall: document.querySelectorAll("[data-rf-pilotage]").length },
      rot: Object.fromEntries([...document.querySelectorAll(".content [data-probe]")].filter((i) => !/zeuge$/.test(i.dataset.probe)).map((i) => {
        const s = fehlerVon(i); return [i.dataset.probe, s ? { ...lesen(s), pfad: pfad(s), invalid: i.getAttribute("aria-invalid") } : null]; })),
      noten: Object.fromEntries(wurzeln.map((w) => [w.name, [...document.querySelectorAll(`.content ${w.sel} [data-m="note"]`)].map((x) => ({ ...lesen(x), pfad: pfad(x) }))])),
    };
  }, { wurzeln: WURZELN.map((w) => ({ name: w.name, sel: w.sel })) });
  if (process.env.BANC_MESS) fs.appendFileSync(process.env.BANC_MESS, `${k.name} ${k.breite} ${JSON.stringify({ ref: m.ref, lohnZeuge: m.lohnZeuge, vb: m.vb, rot: m.rot, noten: m.noten, marken: m.marken })}\n`);
  if (BILDER) { fs.mkdirSync(BILDER, { recursive: true }); await page.locator(".content").screenshot({ path: path.join(BILDER, `hint-fehler-paie-${k.name}-${k.breite}.png`) }); }
  await ctx.close();
  return { ...m, fehler };
}
const MESSUNGEN = new Map();
const gemessen = (k) => { if (!MESSUNGEN.has(k.name)) MESSUNGEN.set(k.name, messen(k)); return MESSUNGEN.get(k.name); };
const KEIN_RAND = ["0px none", "0px none", "0px none", "0px none"];

describe("①②③ .hint.rot = l'erreur voulue sous Finanzen, Pilotage, Lohn-Konditionen ; le Verbandbuch sous Lohn ; la note voisine reste la note", () => {
  for (const k of KONTEXTE) {
    it(`témoins ${k.name} ${k.breite} : Inter appliquée ; maison (styles.js:5321-5322) et Lohn (lohn.js:69) ; les marques posées par le vrai useWurzelMarke`, async (ctx) => {
      if (!c.browser) return ctx.skip(c.grund);
      const m = await gemessen(k);
      expect(m.fehler).toEqual([]);
      expect(m.inter.geladen && m.inter.check, "Inter chargée depuis public/fonts").toBe(true);
      expect(m.inter.familie, "l'erreur hérite de var(--jf)").toMatch(/^"?'?Inter/);
      expect(Math.abs(m.inter.breiteInter - m.inter.breiteRepli), "Inter rendue (largeur différente du repli)").toBeGreaterThan(5);
      expect(m.ref.farbe, "témoin maison : couleur").toBe(k.dunkel ? rgb("#E39A96") : rgb(C.red));
      expect(m.ref.fond, "témoin maison : fond").toBe(k.dunkel ? rgb("#2E1616") : rgb(C.redSoft));
      expect(m.ref.rand, "témoin maison : seule la barre gauche").toEqual(["0px none", "0px none", "0px none", `3px solid ${k.dunkel ? rgb("#E39A96") : rgb(C.red)}`]);
      expect(m.ref.gras).toBe("600");
      expect(m.zeuge.pfad).toBe("div.app-bg > div.shell > main.main > div.content > div.hors > label.lbl > span.hint.rot.zahl-feld-fehler");
      for (const p of ["farbe", "fond", "rand", "gras"]) expect(m.zeuge[p], `ZahlFeld hors racine : ${p} = la .hint.rot témoin`).toEqual(m.ref[p]);
      // le témoin Lohn : un ZahlFeld dans une carte du Lohn, hors racine marquée — la règle de lohn.js:69
      expect(m.lohnZeuge.pfad).toBe("div.app-bg > div.shell > main.main > div.content > div.rf-lohn-auto > section.sec > div.sec-b > label.lbl > span.hint.rot.zahl-feld-fehler");
      expect(m.lohnZeuge.farbe, "témoin Lohn : var(--st-gefahr)").toBe(m.lohnJeton.farbe);
      expect(m.lohnZeuge.fond, "témoin Lohn : var(--st-gefahr-fl)").toBe(m.lohnJeton.fond);
      expect(m.lohnZeuge.rand, "témoin Lohn : sans cadre (border:0)").toEqual(KEIN_RAND);
      expect(m.lohnZeuge.radius).toBe("12px");
      expect(m.lohnZeuge.gras).toBe("600");
      expect(m.marken, "la marque de chaque racine, posée par le vrai témoin, et nulle part ailleurs").toEqual({ pilotage: 1, form: 1, formUeberall: 1, pilotageUeberall: 1 });
    }, 90000);
    for (const p of PROBEN) {
      it(`① ${p.wurzel.name} ${p.wo} ${k.name} ${k.breite} : l'erreur n'est pas écrasée par controlling.js:52`, async (ctx) => {
        if (!c.browser) return ctx.skip(c.grund);
        const m = await gemessen(k);
        const x = m.rot[p.wo];
        expect(x, `${p.wo} : ZahlFeld rend son erreur après une frappe illisible`).toBeTruthy();
        expect(x.invalid).toBe("true");
        expect(x.text).toMatch(/Keine gültige Zahl/);
        expect(x.pfad, "le montage commun et la chaîne de la racine").toMatch(p.wurzel.pfad);
        const soll = p.wurzel.ziel === "lohn" ? m.lohnZeuge : m.ref;
        const w = `${p.wo} (${k.name} ${k.breite}) — attendu : ${p.wurzel.ziel === "lohn" ? "l'erreur Lohn (lohn.js:69)" : "l'erreur de la maison (styles.js:5321-5322)"}`;
        expect(x.farbe, `${w} : couleur`).toBe(soll.farbe);
        expect(x.fond, `${w} : fond`).toBe(soll.fond);
        expect(x.rand, `${w} : bordures`).toEqual(soll.rand);
        expect(x.gras, `${w} : graisse`).toBe(soll.gras);
        if (p.wurzel.ziel === "lohn") expect(x.radius, `${w} : rayon`).toBe(soll.radius);
      }, 90000);
    }
    for (const w of WURZELN) {
      // la note telle qu'elle est (cette feuille n'y touche pas) : celle de controlling.js:52 (1px solid, fond papier) ; sous
      // Lohn-Konditionen en SOMBRE, `[data-theme=dark] .rf-lohn-auto .sec-b>.hint:not(.rot)…` (lohn.js:68, 0,7,0, posée après)
      // égale controlling.js:52 (0,7,0) et l'emporte : la note pointillée du Lohn, fond transparent (incohérence de note relevée).
      const lohnSombre = w.ziel === "lohn" && k.dunkel;
      it(`② ${w.name} ${k.name} ${k.breite} : la .hint voisine garde son rendu de note (${lohnSombre ? "lohn.js:68" : "controlling.js:52"})`, async (ctx) => {
        if (!c.browser) return ctx.skip(c.grund);
        const m = await gemessen(k);
        const noten = m.noten[w.name];
        expect(noten.length, "une note voisine dans la racine").toBeGreaterThan(0);
        for (const x of noten) {
          expect(x.pfad).toMatch(/> div\.sec-b > div\.hint$/);
          for (const seite of x.rand) expect(seite, `${w.name} : cadre de note`).toMatch(k.pouce ? /^0px / : lohnSombre ? /^1px dashed / : /^1px solid /);   // 25.12.2026, ordre du Chef : au téléphone une note est un texte calme, sans cadre ni fond (telefonBuero1225.js)
          expect(x.fond, `${w.name} : fond de note (pas l'erreur)`).not.toBe(m.ref.fond);
          if (lohnSombre || k.pouce) expect(x.fond, `${w.name} : fond de la note Lohn`).toBe("rgba(0, 0, 0, 0)");
          else expect(x.fond, `${w.name} : fond papier de la note`).not.toBe("rgba(0, 0, 0, 0)");
          expect(x.farbe, `${w.name} : couleur de note (pas l'erreur)`).not.toBe(m.ref.farbe);
          expect(x.farbe, `${w.name} : couleur de note (pas l'erreur Lohn)`).not.toBe(m.lohnJeton.farbe);
        }
      }, 90000);
    }
    it(`③ Verbandbuch sous LohnBereich (« Büro ») ${k.name} ${k.breite} : la règle Lohn (lohn.js:69), ni la note ni l'erreur de la maison`, async (ctx) => {
      if (!c.browser) return ctx.skip(c.grund);
      const m = await gemessen(k);
      expect(m.vb.pfad).toBe("div.app-bg > div.shell > main.main > div.content > div.rf-lohn-auto > section.sec > div.sec-b > div.hint.rot");
      expect(m.vb.farbe, "couleur : var(--st-gefahr)").toBe(m.lohnJeton.farbe);
      expect(m.vb.fond, "fond : var(--st-gefahr-fl)").toBe(m.lohnJeton.fond);
      expect(m.vb.rand, "sans cadre ni pointillé (lohn.js:69 border:0)").toEqual(KEIN_RAND);
      expect(m.vb.radius).toBe("12px");
      expect(m.vb.gras).toBe("600");
      expect(m.vb.rand, "pas la barre de la maison : c'est la règle Lohn").not.toEqual(m.ref.rand);
      // sa note « Vertraulich » garde la note Lohn (lohn.js:68, pointillée)
      for (const seite of m.vbNote.rand) expect(seite).toMatch(k.pouce ? /^0px / : /^1px dashed /);
    }, 90000);
  }
});

// ---------------------------------------------------------------- ④ la garde statique
// la spécificité (a,b,c) d'un sélecteur simple (:not(.x) compte .x ; ni :is ni :where)
const spez = (sel) => {
  const s = sel.replace(/::?[a-z-]+(\([^)]*\))?/g, (p) => (p.startsWith("::") ? " " : ".x"));
  return [(s.match(/#[\w-]+/g) || []).length, (s.match(/\.[\w-]+|\[[^\]]+\]/g) || []).length, (s.replace(/\[[^\]]+\]/g, "").match(/(^|[\s>+~])[a-z][\w-]*/gi) || []).length];
};
const groesser = (a, b) => a[0] !== b[0] ? a[0] > b[0] : a[1] !== b[1] ? a[1] > b[1] : a[2] > b[2];
const regeln = (feuille) => [...feuille.replace(/\/\*[\s\S]*?\*\//g, "").replace(/@media[^{]*\{/g, "").matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((x) => ({ sel: x[1].split(",").map((s) => s.trim()), dekl: x[2].trim() }));

// Le recensement FONCTION PAR FONCTION : depuis « fichier#Fonction », chaque balise <X du corps mène à la fonction X (même
// fichier, ou import / import() paresseux), puis chaque className portant `hint` ET `rot` et chaque appel <ZahlFeld des
// fonctions atteintes (ZahlFeld.jsx:101 rend `span.hint.rot.zahl-feld-fehler` en frère de l'input).
const CACHE = new Map();
const quelle = (rel) => { if (!CACHE.has(rel)) CACHE.set(rel, lies(rel)); return CACHE.get(rel); };
const DEFS = new Map();
const defs = (rel) => { if (!DEFS.has(rel)) { const L = quelle(rel).split("\n"); const d = [];
  L.forEach((l, i) => { const m = l.match(/^(?:export\s+)?(?:default\s+)?(?:async\s+)?(?:function\s+([A-Za-z_]\w*)|const\s+([A-Za-z_]\w*)\s*=)/); if (m) d.push({ name: m[1] || m[2], von: i + 1, def: /^export\s+default/.test(l) }); });
  d.forEach((x, i) => { x.bis = i + 1 < d.length ? d[i + 1].von - 1 : L.length; }); DEFS.set(rel, d); } return DEFS.get(rel); };
const aufloesen = (von, spec) => { if (!spec.startsWith(".")) return null; const p = path.posix.normalize(path.posix.join(path.posix.dirname(von), spec));
  for (const k of [p, p + ".jsx", p + ".js", p + "/index.jsx", p + "/index.js"]) if (/\.(jsx?|mjs)$/.test(k) && fs.existsSync(path.join(process.cwd(), k)) && fs.statSync(path.join(process.cwd(), k)).isFile()) return k; return null; };
const IMP = new Map();
const importe = (rel) => { if (!IMP.has(rel)) { const s = quelle(rel); const m = new Map();
  for (const x of s.matchAll(/import\s+([^;]*?)\s+from\s*["']([^"']+)["']/g)) { const z = aufloesen(rel, x[2]); if (!z) continue;
    const d = x[1].match(/^\s*([A-Za-z_]\w*)/); if (d && !x[1].trim().startsWith("{")) m.set(d[1], { z, name: "default" });
    for (const t of ((x[1].match(/\{([^}]*)\}/) || [])[1] || "").split(",").map((y) => y.trim()).filter(Boolean)) { const [a, b] = t.split(/\s+as\s+/); m.set((b || a).trim(), { z, name: a.trim() }); } }
  for (const x of s.matchAll(/const\s+([A-Z]\w*)\s*=\s*[\w.]+\(\s*\(\)\s*=>\s*import\(\s*["']([^"']+)["']\s*\)/g)) { const z = aufloesen(rel, x[2]); if (z) m.set(x[1], { z, name: "default" }); }
  IMP.set(rel, m); } return IMP.get(rel); };
const findeDef = (rel, name) => (name === "default" ? defs(rel).find((x) => x.def) : defs(rel).find((x) => x.name === name)) || null;
function erreichbar(starts) {
  const gesehen = new Set(); const q = [...starts]; const fns = [];
  while (q.length) { const k = q.shift(); if (gesehen.has(k)) continue; gesehen.add(k);
    const [rel, name] = k.split("#"); const d = findeDef(rel, name);
    if (!d) continue;
    const body = quelle(rel).split("\n").slice(d.von - 1, d.bis).join("\n");
    if (/=\s*[\w.]+\(\s*\(\)\s*=>\s*import\(/.test(body) && importe(rel).has(d.name)) { const x = importe(rel).get(d.name); q.push(`${x.z}#${x.name}`); continue; }   // const X = faul(() => import(…))
    fns.push({ rel, ...d });
    for (const t of body.matchAll(/<([A-Z]\w*)[\s/>.]/g)) { const nm = t[1];
      if (findeDef(rel, nm)) q.push(`${rel}#${nm}`); else if (importe(rel).has(nm)) { const x = importe(rel).get(nm); q.push(`${x.z}#${x.name}`); } } }
  return fns;
}
const jeton = (t) => new RegExp(`(^|[\\s"'\`{(+])${t.replace(/[-.]/g, "\\$&")}(?=$|[\\s"'\`$])`);
/** Chaque className="…" / className={…} d'une fonction : { zeile, wert }. */
function klassen(f) {
  const s = quelle(f.rel); const L = s.split("\n"); const start = L.slice(0, f.von - 1).join("\n").length; const ende = L.slice(0, f.bis).join("\n").length;
  const out = [];
  for (const m of s.slice(start, ende).matchAll(/className\s*=\s*/g)) {
    const i = start + m.index + m[0].length; let wert = null;
    if (s[i] === '"' || s[i] === "'") wert = s.slice(i, s.indexOf(s[i], i + 1) + 1);
    else if (s[i] === "{") { let d = 0, j = i; for (; j < s.length; j++) { if (s[j] === "{") d++; else if (s[j] === "}" && !--d) break; } wert = s.slice(i, j + 1); }
    if (wert) out.push({ zeile: s.slice(0, start + m.index).split("\n").length, wert });
  }
  return out;
}
function befund(starts) {
  const fns = erreichbar(starts); const rot = new Set(); const zahl = []; const marken = new Set(); const kl = new Set();
  for (const f of fns) {
    for (const k of klassen(f)) { if (jeton("hint").test(k.wert) && jeton("rot").test(k.wert)) rot.add(`${f.rel}:${k.zeile}`); for (const t of k.wert.match(/[a-z][\w-]*/gi) || []) kl.add(t); }
    quelle(f.rel).split("\n").slice(f.von - 1, f.bis).forEach((l, i) => { if (/<ZahlFeld\b/.test(l)) zahl.push(`${f.rel}:${f.von + i}`); for (const x of l.matchAll(/useWurzelMarke\("([^"]+)"/g)) marken.add(x[1]); });
  }
  return { fns, rot: [...rot].sort(), zahl: zahl.sort(), marken: [...marken].sort(), klassen: kl };
}
const RECENSEMENT = [   // controlling.js:28-34 : chaque racine, ses points de départ, ses .hint.rot réelles (figées) · M9 (30.11) : + ZuschlagSaetze.jsx:96 et ZuschlagRegelZusatz.jsx:85 (hier `hint err`, sans règle), mesurés dans hint-err-warn-paie-chromium ①② ; + LohnabzuegeTab.jsx:473 sous .rf-lohn-auto (hier `hint warn`, sans règle), mesuré là ③
  { name: ".co-finanzen (App.jsx:17267)", starts: [`${APP}#FinanzenView`], rot: [ZF], zahl: [17001, 17588, 17626, 17628].map((z) => an(APP, z)), fix: "maison" },
  // 10.12 (rot-d) : .co-monat atteint MonatsAbschluss (App.jsx#MonatView, `mode==="monat"`), qui porte depuis c57f6c1e13 (audit Lohn
  // n°11) un `hint rot` sous `abzugSperre`. MonatView ne le lui passe JAMAIS (`nurZustand`, aucun abzugSperre : garde ④bis) :
  // la ligne est atteinte par le recensement (fonction par fonction), jamais rendue sous .co-monat. Racine toujours latente.
  { name: ".co-monat (MonatView)", starts: [`${APP}#MonatView`], rot: [MA_ROT], zahl: [] },
  { name: ".wis / .wis ~ .sec (Wirtschaft, Erlös je Schicht)", starts: ["src/modules/statistik/components/Wirtschaft.jsx#default", "src/modules/ln/components/ErloesSchirm.jsx#default"], rot: [], zahl: [] },
  { name: "[data-rf-pilotage] (WirtschaftCockpit.jsx:71)", starts: [`${WC}#default`], rot: [ZF], zahl: [470, 473, 487, 841, 844, 847, 886].map((z) => an(WC, z)), fix: "maison" },
  { name: "[data-rf-sortl] (StatistikBereich.jsx:973, KundenAuswertung.jsx:21)", starts: [`${SB}#RentabilitaetTab`, "src/modules/statistik/components/KundenAuswertung.jsx#default"], rot: [], zahl: [] },
  { name: "[data-rf-kinv] (KostenInventar.jsx:225, dans statzuord StatistikBereich.jsx:2115)", starts: ["src/modules/statistik/components/KostenInventar.jsx#default", `${SB}#ZuordnungTab`], rot: [], zahl: [] },
  { name: "[data-rf-form] Kostenmodell (StatistikBereich.jsx:1497)", starts: [`${SB}#KostenTab`], rot: [], zahl: [] },
  { name: "[data-rf-form] Lohn-Konditionen (LohnBereich.jsx#KonditionenTab)", starts: [`${LB}#KonditionenTab`], rot: [ZF, an(ZS, 96)], zahl: [...[LBN.uezZf, LBN.zsZf, LBN.vmaSatz, LBN.vmaSchwelle, LBN.pausenAb, LBN.pausenMin].map((z) => `${LB}:${z}`), ...[72, 83, 88].map((z) => an(ZS, z))], fix: "lohn" },
];
// Le Lohn (refonte/lohn.js:4-8) : ses quatre racines, et ce qu'on y trouve.
const LOHN = [
  { name: ".rf-lohn-auto (LohnBereich.jsx, racine lohnauto)", starts: [`${LB}#default`], marken: ["data-rf-form"],
    rot: [`${LB}:${LBN.sperreRot}`, `${LB}:${LBN.klaerungRot}`, LSB_ROT, BL_ROT, MA_ROT, FPA_ROT, LAT_KR_ROT, ZVA_ROT, an(VBU, 38), ZF, ...[198, 269].map((z) => an("src/modules/lohn/components/BueroPersonal.jsx", z)), an("src/modules/lohn/components/NachweisTab.jsx", 331), an("src/modules/lohn/components/NachweisTab.jsx", 511),
      an("src/modules/lohn/components/NachweisTab.jsx", 554), an("src/modules/lohn/components/NachweisTab.jsx", 561), an("src/modules/lohn/components/KlaerungTab.jsx", 244), an("src/modules/lohn/components/KlaerungTab.jsx", 315),
      ...[90, 144].map((z) => an("src/modules/lohn/einstellungen/LohnEinstellungen.jsx", z)), ...[97, 153].map((z) => an("src/modules/lohn/components/AzkEinstellungen.jsx", z)) /* P7-LOHN 23.12 : + 90 et 97, le refus d'enregistrer se dit sur place */, an(ZS, 96), an("src/modules/lohn/components/LohnabzuegeTab.jsx", 473), "src/modules/lohn/components/PfaendungTeil.jsx:113" /* 25.12 (K7), 106adf3a97e : « Pfändungen nicht geladen » se dit en rouge dans sa carte, comme les autres du Lohn */] },
  { name: ".rf-lohn-monat (LohnBereich.jsx#MonatTab, App.jsx#LohnMonatView)", starts: [`${LB}#MonatTab`, `${APP}#LohnMonatView`], marken: [], rot: [`${LB}:${LBN.sperreRot}`, `${LB}:${LBN.klaerungRot}`, LSB_ROT, BL_ROT, MA_ROT, ZF, an("src/modules/lohn/components/ZuschlagRegelZusatz.jsx", 85)] },
  { name: ".rf-lohnabr (App.jsx:13884)", starts: [`${APP}#LohnView`], marken: [], rot: [] },
  { name: "div.rf-lohn-zustaendig-loehne ~ (App.jsx:14246)", starts: [`${APP}#LohnSaetzeView`], marken: [], rot: [ZF, an("src/modules/lohn/components/VwsZeileEingabe.jsx", 57), an("src/modules/lohn/components/DatevPnrUebernahme.jsx", 62)] },
];
// Les racines d'AUTRES feuilles dont la note bat la règle Lohn (spécificité ≥ (0,3,0), sans exclure .rot) : aucune ne vit sous le Lohn.
const FREMDE_WURZELN = ["co-finanzen", "co-monat", "wis", "ko-schirm", "aufg", "rf-komm", "rf-log", "rf-personal-root", "rf-personal-med", "mat-mod", "mat-verf", "rf-kraft", "diagnose", "rf-verwaltung-konto", "rf-verwaltung-speicher", "ln-mgmt", "stamm-schirm"];

describe("④ garde statique", () => {
  for (const r of RECENSEMENT) {
    it(`④ ${r.name} : les .hint.rot réelles sont ${r.rot.length ? r.rot.join(", ") : "AUCUNE (racine latente, non visée)"}`, () => {
      const b = befund(r.starts);
      expect(b.fns.length, "le parcours atteint bien quelque chose").toBeGreaterThan(1);
      expect(b.rot, `${r.name} : un .hint.rot de plus ou de moins — le mesurer dans ①`).toEqual([...r.rot].sort());
      expect(b.zahl, `${r.name} : les appels de ZahlFeld (chacun mesuré dans ①)`).toEqual([...r.zahl].sort());
      const gemessen_ = PROBEN.filter((p) => r.zahl.includes(p.wo)).length;
      expect(gemessen_, "chaque appel réel est mesuré dans ①").toBe(r.zahl.length);
    });
  }
  it("④bis .co-monat : MonatView monte MonatsAbschluss en état seul (nurZustand), sans abzugSperre — sa .hint.rot n'y est jamais rendue", () => {
    const a = quelle(APP); const d = findeDef(APP, "MonatView"); expect(d).toBeTruthy();
    const body = a.split("\n").slice(d.von - 1, d.bis).join("\n");
    const montages = [...body.matchAll(/<MonatsAbschluss\b[\s\S]*?\/>/g)].map((m) => m[0]);
    expect(montages.length, "un seul montage de MonatsAbschluss sous .co-monat").toBe(1);
    expect(montages[0]).toMatch(/\bnurZustand\b/);
    expect(montages[0], "aucune abzugSperre : la ligne MA_ROT reste muette sous .co-monat").not.toMatch(/abzugSperre/);
    const ma = quelle(MA).split("\n")[Number(MA_ROT.split(":").pop()) - 1];
    expect(ma, "la .hint.rot de MonatsAbschluss ne s'affiche que sous abzugSperre").toMatch(/\{abzugSperre && <span className=\{abzugSperre\.art === "fehler" \? "hint rot" : "fns"\}/);
  });
  it("④ les marques de racine : six appels de useWurzelMarke(\"data-rf-…\") dans tout src, dont un seul sous le Lohn (KonditionenTab)", () => {
    const out = []; const gehen = (d) => { for (const e of fs.readdirSync(path.join(process.cwd(), d), { withFileTypes: true })) { const p = `${d}/${e.name}`;
      if (e.isDirectory()) { if (!/^(__tests__|__vorschau__)$/.test(e.name)) gehen(p); } else if (/\.jsx?$/.test(e.name)) quelle(p).split("\n").forEach((l, i) => { for (const x of l.matchAll(/useWurzelMarke\("(data-rf-[\w-]+)"/g)) out.push(`${p}:${i + 1} ${x[1]}`); }); } };
    gehen("src");
    expect(out.sort()).toEqual([
      `${LB}:${LBN.konditionen} data-rf-form`, `${an(SB, 1497)} data-rf-form`, `${an(SB, 973)} data-rf-sortl`, `${an("src/modules/statistik/components/KostenInventar.jsx", 225)} data-rf-kinv`,
      `${an("src/modules/statistik/components/KundenAuswertung.jsx", 21)} data-rf-sortl`, `${an(WC, 71)} data-rf-pilotage`].sort());
  });
  for (const r of LOHN) {
    it(`④ Lohn ${r.name} : les .hint.rot réelles, les marques atteintes, aucune racine étrangère qui batte lohn.js:69`, () => {
      const b = befund(r.starts);
      expect(b.fns.length).toBeGreaterThan(5);
      expect(b.rot, `${r.name} : les .hint.rot réelles sous le Lohn`).toEqual([...r.rot].sort());
      expect(b.marken, `${r.name} : seule la marque data-rf-form (KonditionenTab) atteint le Lohn — corrigée par hintFehlerPaie.js`).toEqual(r.marken);
      for (const w of FREMDE_WURZELN) expect(b.klassen.has(w), `${r.name} : la racine .${w} n'est pas montée sous le Lohn`).toBe(false);
    });
  }

  it("les lignes citées portent toujours le balisage reproduit dans ①", () => {
    const L = (rel, z, s) => expect(zeile(rel, z), `${rel}:${z}`).toContain(s);
    for (const [rel, n, t] of ZITATE) L(rel, hier(rel, n), t);
    L(LB, LBN.konditionen, 'function KonditionenTab({ sd, setStammdaten, kf, toast, drole = null, goto = null }) { const formMarke = useWurzelMarke("data-rf-form", stFormKette);');
    L(LB, LBN.konfAuto, '<div className="kf-lt stk" data-anker="lohn-konfig-auto">'); L(LB, LBN.zs, "<ZuschlagSaetze ");
    L(LB, LBN.nachweisFs, '<fieldset data-anker="lohn-nachweis-saetze" className="zs-lesend" disabled={!darfZ} style={ZS_FS}>{!darfZ && <div className="hint">{tt(ZS_NUR_LESEN)}</div>}<section className="sec">');
    L(LB, LBN.nachweisSecB, '<div className="sec-b">'); L(LB, LBN.nachweisHint, '<div className="hint">'); L(LB, LBN.nachweisForm, '<div className="st-form" style={{ marginTop: 6 }}>'); L(LB, LBN.uezLabel, "<label key={k}>{tt(l)}");
    L(LB, LBN.uezZf, '<span className="inp-einheit"><ZahlFeld className="inp" punktIstDezimal'); L(LB, LBN.formSec, '<section className="sec">'); L(LB, LBN.formSecB, '<div className="sec-b">');
    L(LB, LBN.form, '<div className="st-form" ref={formMarke}>');
    L(LB, LBN.zsSaetze, '<fieldset className="zs-lesend" disabled={!darfZ} style={ZS_FS}>{!darfZ && <div className="hint">{tt(ZS_NUR_LESEN)}</div>}<section className="sec" data-anker="lohn-zuschlag-saetze">');
    L(LB, LBN.zsSecB, '<div className="sec-b">'); L(LB, LBN.zsTbl, '<div className="tbl-wrap ts-karten"><table className="tbl tbl-karten lohn-tbl">');
    L(LB, LBN.zsZf, '<td className="r" data-lbl={tt("Prozent")}><ZahlFeld className="inp cell w-menge" punktIstDezimal');
    L(LB, LBN.vmaFs, '<fieldset className="zs-lesend" disabled={!darfZ} style={ZS_FS}>{!darfZ && <div className="hint">{tt(ZS_NUR_LESEN)}</div>}<section className="sec">');
    L(LB, LBN.vmaSecB, '<div className="sec-b">'); L(LB, LBN.vmaHint, '<div className="hint">'); L(LB, LBN.vmaForm, '<div className="st-form" style={{ marginTop: 6 }}>');
    L(LB, LBN.vmaSatzLabel, '<label>{tt("Satz")}'); L(LB, LBN.vmaSatz, '<ZahlFeld className="inp" punktIstDezimal data-anker="lohn.vma.satz"'); L(LB, LBN.vmaSchwelleLabel, '<label>{tt("Schwelle")}');
    L(LB, LBN.vmaSchwelle, '<ZahlFeld className="inp" punktIstDezimal data-anker="lohn.vma.schwelle"');
    L(LB, LBN.pausenSec, '<section className="sec">'); L(LB, LBN.pausenSecB, '<div className="sec-b">'); L(LB, LBN.pausenHint, '<div className="hint">');
    L(LB, LBN.pausenTbl, '<div className="tbl-wrap ts-karten"><table className="tbl schmal tbl-karten lohn-tbl">');
    L(LB, LBN.pausenAb, '<td className="r" data-lbl={tt("ab Std.")}><ZahlFeld className="inp cell w-menge" punktIstDezimal'); L(LB, LBN.pausenMin, '<td className="r" data-lbl={tt("Pause (Min.)")}><ZahlFeld className="inp cell w-menge" nachkomma={0}');
    L(LB, LBN.lohnAuto, '<div className="rf-lohn-auto" data-anker="lohnauto">');
    L(LB, LBN.buero, '{seg === "buero" && t01SchalterAn(ARBEITSUNFALL_SCHALTER) && <Verbandbuch toast={toast} />}');
    L(LB, LBN.konditionenSeg, '{seg === "konditionen" && <KonditionenTab ');
    expect(zeile(VBU, hier(VBU, 38)), "Verbandbuch.jsx:38 : l'erreur porte `hint rot`").toMatch(/^\{fehler \? <div className="hint rot" role="alert">\{tt\(fehler\)\}<\/div>/);

  });

  it("controlling.js:52 et lohn.js:69 : les règles en jeu existent toujours, avec la spécificité recensée", async () => {
    const { REFONTE_CONTROLLING_CSS: K } = await import("../controlling.js");
    const { REFONTE_LOHN_CSS: L } = await import("../lohn.js");
    expect(zeile("src/styles/refonte/controlling.js", 52)).toContain('r(".hint", "background:var(--grund);border:1px solid var(--linie-weich);color:var(--tx-muted)")');
    const note = regeln(K).find((x) => x.sel.includes(".co-finanzen .hint"));
    expect(note.dekl).toBe("background:var(--grund);border:1px solid var(--linie-weich);color:var(--tx-muted)");
    for (const [s, sp] of [[".co-finanzen .hint", [0, 2, 0]], ["div.kf-lt.stk.stk[data-rf-pilotage] .hint", [0, 5, 1]], [".kf-lt.stk.stk.stk.stk[data-rf-form] .hint", [0, 7, 0]]]) {
      expect(note.sel.includes(s) || regeln(K).some((x) => x.sel.includes(s) && x.dekl === note.dekl), `${s} dans controlling.js:52`).toBe(true);
      expect(spez(s)).toEqual(sp);
    }
    expect(zeile("src/styles/refonte/lohn.js", 69)).toBe('${k(".hint.rot")}{background:var(--st-gefahr-fl);color:var(--st-gefahr);border:0;border-radius:12px;font-size:12.5px;font-weight:600}');
    const lr = regeln(L).find((x) => x.sel.includes(".rf-lohn-auto .hint.rot"));
    expect(lr.sel).toContain("[data-theme=dark] .rf-lohn-auto .hint.rot");
    expect(lr.dekl).toBe("background:var(--st-gefahr-fl);color:var(--st-gefahr);border:0;border-radius:12px;font-size:12.5px;font-weight:600");
    expect(L.trim().startsWith("@media screen{"), "lohn.js : tout sous @media screen").toBe(true);
  });

  it("hintFehlerPaie.js : du CSS seul (garde PAIE), branché après controlling.js et lohn.js et avant le bloc tactile, déclarations exactes, plus fort que controlling.js:52", async () => {
    const rel = "src/styles/refonte/hintFehlerPaie.js";
    expect(fs.existsSync(path.join(process.cwd(), rel)), `${rel} existe`).toBe(true);
    const src = lies(rel);
    expect([...src.matchAll(/^import .* from "([^"]+)";$/gm)].map((x) => x[1]), "garde PAIE : n'importe que les jetons").toEqual(["../tokens.js"]);
    expect(src, "garde PAIE : aucune logique, aucun calcul, aucune lecture").not.toMatch(/\bfunction\b|=>\s*\{|supabase|rpc\(|useQuery|lohn\.js"|from "\.\.\/\.\.\/(modules|lib)/);
    const { REFONTE_HINT_FEHLER_PAIE_CSS: F } = await import("../hintFehlerPaie.js");
    const R = regeln(F);
    const quelleHell = css.match(/(?:^|[}\n])\.hint\.rot\{([^}]*)\}/)[1];
    const quelleDunkel = css.match(/\[data-theme=dark\] \.hint\.rot\{([^}]*)\}/)[1];
    expect(quelleHell).toBe(`background:${C.redSoft};color:${C.red};border-left:3px solid ${C.red};font-weight:600`);
    for (const x of R) for (const s of x.sel) expect(s).toMatch(/ \.hint\.rot$/);
    expect(R.length).toBe(3);
    const [hell, dunkel, lohn] = R;
    expect(hell.sel).toEqual([".shell .co-finanzen .hint.rot", ".shell div.kf-lt.stk.stk[data-rf-pilotage] .hint.rot"]);
    expect(dunkel.sel).toEqual(hell.sel.map((s) => `[data-theme=dark] ${s}`));
    expect(hell.dekl, "border:0 (le cadre de la note) puis les déclarations de styles.js:5321").toBe(`border:0;${quelleHell}`);
    expect(dunkel.dekl, "sombre : styles.js:5322").toBe(quelleDunkel);
    expect(lohn.sel).toEqual([".rf-lohn-auto .kf-lt.stk.stk.stk.stk[data-rf-form] .hint.rot", "[data-theme=dark] .rf-lohn-auto .kf-lt.stk.stk.stk.stk[data-rf-form] .hint.rot"]);
    expect(lohn.dekl, "les déclarations de lohn.js:69").toBe("background:var(--st-gefahr-fl);color:var(--st-gefahr);border:0;border-radius:12px;font-size:12.5px;font-weight:600");
    expect(F, "la règle Lohn, sous @media screen comme lohn.js").toMatch(/@media screen\{\n\.rf-lohn-auto \.kf-lt/);
    for (const [fautive, h, d] of [[".co-finanzen .hint", hell.sel[0], dunkel.sel[0]], ["div.kf-lt.stk.stk[data-rf-pilotage] .hint", hell.sel[1], dunkel.sel[1]], [".kf-lt.stk.stk.stk.stk[data-rf-form] .hint", lohn.sel[0], lohn.sel[1]]]) {
      expect(groesser(spez(h), spez(fautive)), `clair ${h} ${spez(h)} > ${fautive} ${spez(fautive)}`).toBe(true);
      expect(groesser(spez(d), spez(fautive)) && groesser(spez(d), spez(h)), `sombre ${d} ${spez(d)}`).toBe(true);
    }
    expect(groesser(spez(lohn.sel[0]), spez("[data-theme=dark] .rf-lohn-auto .hint.rot")), "la règle Lohn corrigée ne perd pas contre lohn.js:69 sombre").toBe(true);
    // branchée APRÈS controlling.js et lohn.js, et avant le bloc tactile, qui reste le dernier
    const stelle = (sel) => REFONTE_CSS.search(new RegExp(`(^|[,}\\n])${sel.replace(/[.[\]=()>]/g, "\\$&")}[,{]`));
    for (const s of [".co-finanzen .hint", "div.kf-lt.stk.stk[data-rf-pilotage] .hint", ".kf-lt.stk.stk.stk.stk[data-rf-form] .hint", ".rf-lohn-auto .hint.rot"]) {
      expect(stelle(s), `${s} dans REFONTE_CSS`).toBeGreaterThan(-1);
      for (const x of R) for (const t of x.sel) expect(stelle(t), `${t} après ${s}`).toBeGreaterThan(stelle(s));
    }
    expect(lies("src/styles/refonte/index.js")).toMatch(/REFONTE_MAAPP_CSS \+ REFONTE_HINT_FEHLER_PAIE_CSS \+ REFONTE_TELEFON_KLEBEND_CSS \+ REFONTE_HINT_FEHLER_VERWALTUNG_CSS \+ REFONTE_TELEFON_ZIEL_CSS\)\);/);
    expect(lies("src/styles.js"), "styles.js ne connaît pas hintFehlerPaie").not.toMatch(/hintFehlerPaie|HINT_FEHLER_PAIE/);
  });
});
