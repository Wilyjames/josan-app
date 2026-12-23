// ============================================================
//  V2 · §4.2 (22.12.2026, clé concept:v2_parcours_1222, AUS) — LA LISTE FERMÉE des lignes complétées dans les fichiers que
//  d'autres bancs figent à l'octet. Paires exactes [aujourd'hui, avant], chacune trouvée EXACTEMENT une fois, sinon erreur.
//  Les gardes restent entières : elles comparent le fichier SANS ces ajouts. Aucune ligne ajoutée (sauf ZwillingModulBand.jsx : son enveloppe, 7 lignes, retirée mot pour mot).
//  Les autres lots du 22.12 posés sur les mêmes fichiers figés sont nommés ici aussi ; dans App.jsx, « Übernehmen » et le Lesejournal ont leur liste dans ohneReiterEmoji (à composer).
// ============================================================
/** C2-JAHRESWECHSEL (23.12.2026) : le passage 2026 → 2027 dans App.jsx, 16 lignes complétées, aucune ajoutée. */
const C2_JAHRESWECHSEL = [
  ["eekTag, nachWoche, jahrOhneAngabe, week", "eekTag, week"],
  ["tragWirksam, ", "tragGueltig, "],
  ["iRoh]=useState(0);const setWi=useCallback((i,wochen)=>{if(wochen)verankerRef.current=wochen;setWiRoh(i);},[]);   /* 23.12 : `wochen` = la liste où `i` est compté ; l'effet qui ré-ancre ne le relit alors plus dans l'ancienne (KW 1 copiée, KW 52 affichée) */", "i]=useState(0);"],
  ["==w.tag),weeks);re", "==w.tag));re"],
  ["tag===tag),weeks);", "tag===tag));"],
  ["i(t>=0?t:0,nd.weeks);", "i(t>=0?t:0);"],
  ["la plus proche", "celle du lundi"],
  ["jahrOhneAngabe(Number(m[1]),Number(m[2]),week&&week.monday);   // C2 23.12 : « 02.01. » in der KW 53 ist 2027, nicht der (geschlossene) Januar 2026", "(()=>{const mo=week&&week.monday?revDate(week.monday):null;return mo?mo.getFullYear():null;})();"],
  ["nachWoche(b.tag,a.tag", "String(montagVonWeekTag(b.tag)||b.tag).localeCompare(String(montagVonWeekTag(a.tag)||a.tag)"],
  ["berlinDatum(mon)+\" – \"+berlinDatum(new Date(mon.getFullYear(),mon.getMonth(),mon.getDate()+6,12", "mon.toLocaleDateString(activeLocale())+\" – \"+new Date(mon.getTime()+6*86400000).toLocaleDateString(activeLocale("],
  ["    +\"<div class=foot>Erstellt am \"+berlinDatum(now)+\" · Josan-Bahnbetrieb · D", "    +\"<div class=foot>Erstellt am \"+now+\" · Josan-Bahnbetrieb · D"],
  [",std:stdJ}=urlaubMaKonto(kontoRoh,now,{standard:std,belegt:belegtU,ma", "}=urlaubMaKonto(kontoRoh,now,{standard:std,belegt:belegtU"],
  ["(konto,stdJ);", "(konto,std);"],
  ["Wirksam(konto,now,belegtU);const uebTx=(uebertrag>0?\"+\":\"\")+uebertrag+\" \"+tt(\"Tage\")", "Gueltig(konto,now)?(+konto.uebertrag||0):0"],
  [",now,stdJ,bel", ",now,std,bel"],
  ["!!uebertrag&&<div className=\"drow\"><span className=\"grow b\">{tt(\"Übertrag aus\")} {yr-1} <span className=\"fns\">({uebertrag<0?tt(\"im Voraus genommen\"):tt(\"gilt bis\")+\" 31.03.\"+yr})</span></span><span className=\"mono\" style={{color:kvFarbe(C.amber)}}>{uebTx", "uebertrag>0&&<div className=\"drow\"><span className=\"grow b\">{tt(\"Übertrag aus\")} {yr-1} <span className=\"fns\">({tt(\"gilt bis\")} 31.03.{yr})</span></span><span className=\"mono\" style={{color:kvFarbe(C.amber)}}>+{uebertrag} {tt(\"Tage\")"],
];
export const PARCOURS_KOMPLEMENTE = Object.freeze({
  "src/legacy/App.jsx": Object.freeze([
    ...C2_JAHRESWECHSEL,
    // A3-PERSONAL (23.12.2026) : le motif d'une demande ne part dans la cloche que chez qui peut le lire.
    ["import { antragGlockenMotiv, antragGlockenEmpfaenger, antragGlockeAuch,", "import { antragGlockenEmpfaenger, antragGlockeAuch,"],
    ["+antragGlockenMotiv(an,typ,payload.grund)+glockeNz,", "+(payload.grund?` — ${payload.grund}`:\"\")+glockeNz,"],
    [" import WirkungAuswahl from \"../modules/zwillingRegler/vorSpeichern/WirkungAuswahl.jsx\"; import { frischDann } from \"../modules/zwillingRegler/vorSpeichern/wirkungAuswahl1222.js\";", ""],
    ["frischDann(week,()=>uebAusfuehren(bg),(t)=>toast(tt(t),\"warn\"))", "uebAusfuehren(bg)"],
    ["frischDann(week,()=>dupAusfuehren(bg),(t)=>toast(tt(t),\"warn\"))", "dupAusfuehren(bg)"],
    ["<WirkungAuswahl week={week} bogen={bg} art=\"ueb\" gesperrt={(d)=>!!monatUrteil(d)}/>", ""],
    ["<WirkungAuswahl week={week} bogen={bg} art=\"dup\" gesperrt={(d)=>!!monatSperrt(d)}/>", ""],
  ].map((p) => Object.freeze(p))),
  // PLAN 1222 T11 (6b81a9ad37d, « Im Planspiel zeigen » ; planLinkAn AUS : <Band/> seule, la bande d'avant) : l'import, le nom de la bande, l'enveloppe.
  // fix:planspiel_stand_heute_1222 (AUS : heuteLaden rend null) et PLAN 1222 T11 (plan_konzept AUS : planZielDa rend false, l'onglet « zwilling »).
  "src/modules/planspiel1215/host/PlanspielTor.jsx": Object.freeze([
    ["import { planZielDa } from \"./plan1222/profile/planZiel.js\"; ", ""],
    ["import { heuteLaden } from \"./plan1222/heute/platz.js\"; ", ""],
    [", heuteLaden(datenLaden)]).then(([gen, alt, heute]) => {", "]).then(([gen, alt]) => {"],
    [" if (heute && !app.heute) app.heute = heute;   // PLAN 1222 (fix:planspiel_stand_heute_1222 ; AUS : null, rien)", ""],
    ["useState(() => (planZielDa() ? \"planspiel\" : \"zwilling\"));   // PLAN 22.12 : « Im Planspiel zeigen » d'un écran ; AUS : toujours « zwilling »", "useState(\"zwilling\");"],
  ].map((p) => Object.freeze(p))),
  "src/modules/zwillingRegler/etape5/ZwillingModulBand.jsx": Object.freeze([
    ["import { planLinkAn } from \"../../planspiel1215/host/plan1222/profile/planZiel.js\"; import PlanLink from \"../../planspiel1215/host/plan1222/profile/PlanLink.jsx\"; import { MODUL_KARTE } from \"./modulKarte.js\";   // PLAN 22.12 (planspiel:plan_konzept_1222 ; AUS : la bande seule)\n", ""],
    ["\nfunction Band({ view", "\nexport default function ZwillingModulBand({ view"],
    ["\n/** La bande, puis « Im Planspiel zeigen » (PLAN 22.12, T11) : chaque écran connaît son lieu dans la ville. Clé AUS : la bande d'hier. */\nexport default function ZwillingModulBand(p = {}) {\n  const link = !!MODUL_KARTE[p.view] && p.view !== \"mein_zwilling\" && (p.an === undefined ? modulBandAn() : !!p.an) && planLinkAn(p.drole);\n  return link ? <><Band {...p} /><PlanLink view={p.view} /></> : <Band {...p} />;\n}\n", ""],
  ].map((p) => Object.freeze(p))),
  "src/modules/ln/components/LnManagementView.jsx": Object.freeze([
    [" import ZeitbefundZumLn from \"./ZeitbefundZumLn.jsx\";   // V2 §4.2 [T10] concept:v2_parcours_1222 (AUS : null)", ""],
    ["<ZeitbefundZumLn weeks={data && data.weeks} ist={props.ist} lnState={props.lnState} wi={wi} setWi={props.setWi} setSeg={setSeg} zumLn={(k) => { setSeg(\"offen\"); if (k) zuSchirm(\"ln\", \"tag:\" + k, { extra: { seg: \"offen\" }, aktuelleView: \"ln\" }); }} />", ""],
  ].map((p) => Object.freeze(p))),
  "src/modules/zwillingRegler/leitstandPremium/LeitstandPremium.jsx": Object.freeze([
    [" import GliedHerkunft from \"../leitstand/GliedHerkunft.jsx\"; import { parcoursAn } from \"../../../lib/parcours1222.js\";   // V2 §4.2 [T11] concept:v2_parcours_1222 (AUS : rien)", ""],
    ["{parcoursAn() ? <GliedHerkunft offen={offen} setOffen={setOffen} zeitraum={zeitraum} setZeitraum={setZeitraum} glieder={kette.glieder} zeitraumName={(k) => (ZEITRAEUME.find((x) => x.key === k) || freiZeitraum(k, heute) || { label: \"anderer Zeitraum\" }).label} /> : null}", ""],
  ].map((p) => Object.freeze(p))),
  "src/modules/zwillingRegler/premium/LeitstandPremium.jsx": Object.freeze([
    [" import GliedHerkunft from \"../leitstand/GliedHerkunft.jsx\"; import { parcoursAn } from \"../../../lib/parcours1222.js\";   // V2 §4.2 [T11] concept:v2_parcours_1222 (AUS : rien)", ""],
    ["{parcoursAn() ? <GliedHerkunft offen={offen} setOffen={setOffen} zeitraum={zeitraum} setZeitraum={setZeitraum} glieder={kette.glieder} zeitraumName={(k) => (ZEITRAEUME.find((x) => x.key === k) || freiZeitraum(k, heute) || { label: \"anderer Zeitraum\" }).label} /> : null}", ""],
  ].map((p) => Object.freeze(p))),
});

/** A3-PERSONAL (23.12.2026) : ses compléments d'App.jsx sont arrivés en trois commits. Pour juger un commit de l'histoire, ceux qui n'y sont
 *  pas encore se posent d'abord (la forme d'avant exigée UNE fois), comme HAND_ERST. Aucun mot hors de la liste n'est excusé. */
const A3_MARKE = /antragGlockenMotiv|passwortUnsicher|kontoFristText|kontenMitStand|statusUnbekannt|ok===false\)setText\(extern\)/;
export const A3_KOMPLEMENTE = PARCOURS_KOMPLEMENTE["src/legacy/App.jsx"].filter((p) => A3_MARKE.test(p[0]) || C2_JAHRESWECHSEL.includes(p));   // + C2-JAHRESWECHSEL : mêmes commits de l'histoire
export function mitA3(t) {
  for (const [neu, alt] of A3_KOMPLEMENTE) if (!t.includes(neu)) {
    // Le catch du mot de passe existe en plusieurs endroits : la ligne qui suit nomme le bon.
    const anker = neu.includes("passwortUnsicher({") ? 'setBusyK("");};\n  const openPw=' : "";
    if (t.split(alt + anker).length !== 2) throw new Error(`NON PROUVÉ : forme d'avant A3 trouvée ${t.split(alt + anker).length - 1} fois : ${alt.slice(0, 80)}`);
    t = t.replace(alt + anker, () => neu + anker);
  }
  return t;
}

/** Le fichier sans les ajouts de ce lot. Un fichier hors de la liste est rendu tel quel. */
export function vorParcours(pfad, quelle) {
  let s = quelle;
  for (const [neu, alt] of PARCOURS_KOMPLEMENTE[pfad] || []) {
    const n = s.split(neu).length - 1;
    if (n !== 1) throw new Error(`NON PROUVÉ : ${pfad} : complément trouvé ${n} fois : ${neu.slice(0, 80)}`);
    s = s.replace(neu, () => alt);
  }
  return s;
}
