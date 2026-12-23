// ============================================================
//  V2 · §4.2 (22.12.2026, clé concept:v2_parcours_1222, AUS) — LA LISTE FERMÉE des lignes complétées dans les fichiers que
//  d'autres bancs figent à l'octet. Paires exactes [aujourd'hui, avant], chacune trouvée EXACTEMENT une fois, sinon erreur.
//  Les gardes restent entières : elles comparent le fichier SANS ces ajouts. Aucune ligne ajoutée (sauf ZwillingModulBand.jsx : son enveloppe, 7 lignes, retirée mot pour mot).
//  Les autres lots du 22.12 posés sur les mêmes fichiers figés sont nommés ici aussi ; dans App.jsx, « Übernehmen » et le Lesejournal ont leur liste dans ohneReiterEmoji (à composer).
// ============================================================
export const PARCOURS_KOMPLEMENTE = Object.freeze({
  "src/legacy/App.jsx": Object.freeze([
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
export const A3_KOMPLEMENTE = PARCOURS_KOMPLEMENTE["src/legacy/App.jsx"].filter(([neu]) => A3_MARKE.test(neu));
export function mitA3(t) {
  for (const [neu, alt] of A3_KOMPLEMENTE) if (!t.includes(neu)) {
    // Le catch du mot de passe existe en plusieurs endroits : la ligne qui suit nomme le bon.
    const anker = neu.includes("passwortUnsicher({") ? 'setBusyK("");};\n  const openPw=' : "";
    if (t.split(alt + anker).length !== 2) throw new Error(`NON PROUVÉ : forme d'avant A3 trouvée ${t.split(alt + anker).length - 1} fois : ${alt.slice(0, 80)}`);
    t = t.replace(alt + anker, () => neu + anker);
  }
  return t;
}

/** MA-3 · MEINE SACHEN (23.12.2026, c4/ma-sachen-1223) : corrections SANS clé des écrans du Mitarbeiter, prouvées par ma-profil/__tests__/ma-sachen-1223.
 *  Absente (révision d'avant), une paire ne retire rien ; trouvée deux fois, elle lève. */
export const MA3_APP = Object.freeze([
  Object.freeze([" import MaSonstigeKurz from \"../modules/antraege/components/MaSonstigeKurz.jsx\";", ""]),
  Object.freeze([":null}<MaSonstigeKurz me={me} mitarbeiter={data.stammdaten.mitarbeiter} onOeffnen={setBereich} leer={meine.length?null:<Empty quelle={[\"state:antraege\",\"state:sonstige_antraege\"]}>{tt(\"Noch keine Anträge.\")}</Empty>}/>", ":<Empty quelle={[\"state:antraege\",\"state:sonstige_antraege\"]}>{tt(\"Noch keine Anträge.\")}</Empty>}"]),
  Object.freeze(["useEffect(()=>{setFehler(\"\");},[von,bis,detail,betrag]);", ""]),
  Object.freeze(["if(zielTab===\"antr\"&&z&&(z.bereich||(z.modal&&!nurLesen)))setAntrOeffne({...z,t:Date.now()});", ""]),
]);

/** MA-3 (même lot) : ProfilMaquette.jsx, mot pour mot. */
export const MA3_PROFIL = Object.freeze([
  Object.freeze([", DOK_UNLESBAR", ""]),
  Object.freeze([" import { NICHTS_GEAENDERT_TEXT, pushGrundText, meldungTag } from \"./profilTexte1223.js\";   // MA-3 (23.12)", ""]),
  Object.freeze(["{ fehlerZeigen: true }", ""]),
  Object.freeze(["const nichtsGeaendert = () => (nurLesen ? sperrHinweis() : toast(tt(NICHTS_GEAENDERT_TEXT)));   // MA-3 : « Speichern » répond toujours, même sans changement\n  ", ""]),
  Object.freeze(["=== (me.start", "!== (me.start"]),
  Object.freeze([" return nichtsGeaendert(); speichern({ start", " speichern({ start"]),
  Object.freeze(["=== (me.tel |", "!== (me.tel |"]),
  Object.freeze([" return nichtsGeaendert(); speichern({ tel", " speichern({ tel"]),
  Object.freeze(["=== (me.geburtstag", "!== (me.geburtstag"]),
  Object.freeze([" return nichtsGeaendert(); speichern({ geburtstag", " speichern({ geburtstag"]),
  Object.freeze(["=== (me.notfallName", "!== (me.notfallName"]),
  Object.freeze(["&& t === (me.", "|| t !== (me."]),
  Object.freeze([" return nichtsGeaendert(); speichern({ notfallName", " speichern({ notfallName"]),
  Object.freeze(["pushGrundText(push)), \"warn\");   // MA-3 : la cause, et ce qu'on peut faire", "\"Aktivierung fehlgeschlagen\"), \"warn\");"]),
  Object.freeze(["pushGrundText(r.grund)", "\"Aktivierung fehlgeschlagen\""]),
  Object.freeze(["!viewAs && meineDok === DOK_UNLESBAR ? <div className=\"mx-none\" data-wert=\"unlesbar\">{tt(\"Deine Dokumente von der Verwaltung konnten gerade nicht gelesen werden — es können also welche da sein.\")}</div> : ", ""]),
  Object.freeze(["{tt(\"Dir ist gerade kein Fahrzeug zugeordnet.\")}", "— kein Fahrzeug —"]),
  Object.freeze(["meldungTag(x.", "dateLabel(x."]),
  Object.freeze(["{tt(\"Zeitraum\")}", "📆"]),
  Object.freeze(["{tt(\"Adresse\")}", "📍"]),
  Object.freeze(["{tt(\"Kontakt\")}", "☎"]),
  Object.freeze(["{tt(\"Baustelle\")}", "🏗"]),
  Object.freeze(["Diese Seite erklären", "Ersteinrichtung ansehen (erste Anmeldung)"]),
]);

/** 23.12.2026 (C2-BAUSTELLE-GANZ) : A-Nr. / Projekt-Nr. füllt leere Felder, Marken « Übertragen » vidées, Abwesenheiten für « Dein Stand » — nos fragments exacts d'App.jsx, retirés avant de comparer à la base. */
export const BAUSTELLE_GANZ_APP = Object.freeze([
  ["erledigteMarken, ", ""],
  ["{ planAusProjekt } from \"../modules/projekte/planFelder1223.js\"; import ", ""],
  ["/* 23.12.2026 : alle anderen geplanten Tage haben es, die Marke « geändert » ist erledigt */ const uebMk=`${week.tag}|${bi}|${von}`,uebAlt=uebGeaendert.current.get(uebMk);const uebWeg=uebAlt&&uebZielTage(week.blocks[bi],von,\"alle\").every(d=>ziele.includes(d))?erledigteMarken(uebAlt,posten,vorher||week.blocks[bi]):[];uebWeg.forEach(x=>uebAlt.delete(x)); ", ""],
  [",marken:uebWeg.length?[uebMk,uebWeg]:null", ""],
  ["marken){const m=uebGeaendert.current.get(u.marken[0])||new Set();u.marken[1].forEach(x=>m.add(x));uebGeaendert.current.set(u.marken[0],m);} if(u.", ""],
  ["/* 23.12.2026 : A-Nr. / Projekt-Nr. saisie, les champs vides viennent du projet (planFelder1223.js) */ const setNummer=async(bi,d,f,v)=>{await setDay(bi,d,f,v);if(nurLesen||!clean(v))return;const tg=week.blocks[bi]&&week.blocks[bi].days[d];await planAusProjekt({tag:tg,feld:f,wert:v,tt,melden:(t)=>toast(t),schreiben:(neu)=>{mut(w=>{const D=w.blocks[bi]&&w.blocks[bi].days[d];if(!D||clean(D[f])!==clean(v))return;for(const k of Object.keys(neu))if(!clean(D[k]))D[k]=neu[k];});Object.keys(neu).forEach(k=>uebMerken(bi,d,\"info:\"+k));}});}; ", ""],
  ["(v)=>setNummer(bi,d,\"a", "(v)=>setDay(bi,d,\"a"],
  ["(v)=>setNummer(bi,d,\"p", "(v)=>setDay(bi,d,\"p"],
  ["olve(setNummer(zDetail", "olve(setDay(zDetail"],
  ["oUnread,abs,istSakra", "oUnread,istSakra"],
  [" import { useRechnregEineQuelle } from \"../modules/ln/useRechnregEineQuelle1213.js\";", ""],
  ["const regZ=useRechnregEineQuelle(rechnreg);/* 23.12.2026 : Zahlungseingang aus dem LN-Management zählt auch hier */", ""],
  ["fuelwk,rechnreg:regZ,ist", "fuelwk,rechnreg,ist"],
  ["fuelwk,regZ,ist", "fuelwk,rechnreg,ist"],
  ["nr?(((regZ&&regZ.rows)", "nr?(((rechnreg&&rechnreg.rows)"],
  ["const rows=((regZ&&regZ.rows)", "const rows=((rechnreg&&rechnreg.rows)"],
  ["},[regZ,selM]", "},[rechnreg,selM]"],
  ["regRows=((regZ&&regZ.rows)", "regRows=((rechnreg&&rechnreg.rows)"],
  ["regAll={};((regZ&&regZ.rows)", "regAll={};((rechnreg&&rechnreg.rows)"],
  ["const regBez=useRechnregEineQuelle(rechnreg);", ""],
  ["rechnreg:regBez,anrs", "rechnreg,anrs"],
  [".filter(x=>!istGutschrift(x)).filter(x=>(x.anr", ".filter(x=>(x.anr"],
  ["{+v0.eingNetto>0?euro(v0.eingNetto):`${euro(v0.netto)} ${tt(\"netto, offen\")}`}", "{euro(v0.eingNetto)}"],
  ["if(z.view===\"projekte\"&&z.projektId)import(\"../modules/projekte/projektZiel1223.js\").then((m)=>m.projektZielMerken(z.projektId),()=>{});", ""],
]);

/** Le fichier sans les ajouts de ce lot. Un fichier hors de la liste est rendu tel quel. */
export function vorParcours(pfad, quelle) {
  let s = quelle;
  for (const [neu, alt] of PARCOURS_KOMPLEMENTE[pfad] || []) {
    const n = s.split(neu).length - 1;
    if (n !== 1) throw new Error(`NON PROUVÉ : ${pfad} : complément trouvé ${n} fois : ${neu.slice(0, 80)}`);
    s = s.replace(neu, () => alt);
  }
  for (const [neu, alt] of pfad === "src/legacy/App.jsx" ? [...BAUSTELLE_GANZ_APP, ...MA3_APP] : pfad === "src/modules/ma-profil/ProfilMaquette.jsx" ? MA3_PROFIL : []) {
    const n = s.split(neu).length - 1;
    if (n > 1) throw new Error(`NON PROUVÉ : ${pfad} : complément MA-3 trouvé ${n} fois : ${neu.slice(0, 80)}`);
    s = s.replace(neu, () => alt);
  }
  return s;
}
