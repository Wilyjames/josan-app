// ============================================================
//  V2 · §4.2 (22.12.2026, clé concept:v2_parcours_1222, AUS) — LA LISTE FERMÉE des lignes complétées dans les fichiers que
//  d'autres bancs figent à l'octet. Paires exactes [aujourd'hui, avant], chacune trouvée EXACTEMENT une fois, sinon erreur.
//  Les gardes restent entières : elles comparent le fichier SANS ces ajouts. Aucune ligne ajoutée (sauf ZwillingModulBand.jsx : son enveloppe, 7 lignes, retirée mot pour mot).
//  Les autres lots du 22.12 posés sur les mêmes fichiers figés sont nommés ici aussi ; dans App.jsx, « Übernehmen » et le Lesejournal ont leur liste dans ohneReiterEmoji (à composer).
// ============================================================
export const PARCOURS_KOMPLEMENTE = Object.freeze({
  "src/legacy/App.jsx": Object.freeze([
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

/** P7-LOHN (23.12.2026) : « Meine Lohnabrechnungen » pas lues ≠ aucune ; l'import du Rechnungsausgang attend la réponse du serveur ;
 *  lohn:vertrag_ab_datum_1223 (AUS : le jour du clic). Même règle que ci-dessus : paires exactes, une fois chacune. */
export const P7_KOMPLEMENTE = Object.freeze({
  "src/legacy/App.jsx": Object.freeze([
    ["abrechnungenAnzeigen, abrechnungenUngelesen, ABRECHNUNGEN_UNGELESEN_TEXT }", "abrechnungenAnzeigen }"],
    ["{setRechnregS(v);return spiegelSchreiben(\"state:rechnreg\",v);}", "{setRechnregS(v);spiegelSchreiben(\"state:rechnreg\",v);}"],
    ["const[lohnGefragt,setLohnGefragt]=useState(false);", ""],
    ["if(lebt){setVomServer(r);setLohnGefragt(true);}}).catch(()=>{if(lebt)setLohnGefragt(true);});", "if(lebt)setVomServer(r);}).catch(()=>{});"],
    ["abrechnungenUngelesen({gefragt:lohnGefragt,vomServer,anzahl:meine.length})?tt(ABRECHNUNGEN_UNGELESEN_TEXT):", ""],
    ["vertragWechsel, vertragsart } from \"../lib/vertrag.js\"; import { vertragAbFragen } from \"../modules/lohn/vertragAbFrage.js\"; import { vertragNochBis } from \"../modules/lohn/vertragAbDatum.js\";", "vertragWechsel } from \"../lib/vertrag.js\";"],
    ["onChange={async e=>{const v3=e.target.value,alt3=m.vertrag;const vab=await vertragAbFragen({ma:m,neuLabel:(vertragsart(v3)||{}).label,heute:ft3Heute(ft3()),frage});if(!vab.ab){if(vab.fehler)toast(vab.fehler,\"warn\");return;}if(!ft3())journal(\"vertragsart_geaendert\",{mitarbeiter:m.name},m.vertrag,v3);", "onChange={e=>{const v3=e.target.value,alt3=m.vertrag;if(!ft3())journal(\"vertragsart_geaendert\",{mitarbeiter:m.name},m.vertrag,e.target.value);"],
    ["vertragWechsel(m,v3,vab.ab)", "vertragWechsel(m,e.target.value,ft3Heute(ft3()))"],
    ["{(()=>{const nb=vertragNochBis(m,heuteIso());return nb?<small className=\"hint\">{tt(\"bis\")} {nb.text}: {(vertragsart(nb.vertrag)||{}).label||nb.vertrag}</small>:null;})()}", ""],
  ].map((p) => Object.freeze(p))),
  "src/modules/ma-profil/ProfilMaquette.jsx": Object.freeze([
    ["abrechnungenAnzeigen, abrechnungenUngelesen, ABRECHNUNGEN_UNGELESEN_TEXT }", "abrechnungenAnzeigen }"],
    [" const [lohnGefragt, setLohnGefragt] = useState(false);", ""],
    ["if (lebt) { setVomServer(r); setLohnGefragt(true); } }).catch(() => { if (lebt) setLohnGefragt(true); });", "if (lebt) setVomServer(r); }).catch(() => {});"],
    ["!viewAs && abrechnungenUngelesen({ gefragt: lohnGefragt, vomServer, anzahl: meine.length }) ? tt(ABRECHNUNGEN_UNGELESEN_TEXT) : ", ""],
  ].map((p) => Object.freeze(p))),
});
/** Une révision d'avant ou au milieu du lot P7 : les ajouts présents (une fois) sont retirés, les absents ignorés. */
export const ohneP7Vorhandene = (pfad, quelle) => (P7_KOMPLEMENTE[pfad] || []).reduce((t, [neu, alt]) => { const x = t.split(neu); return x.length === 2 ? x.join(alt) : t; }, quelle);

// A1-WOCHENPLAN (23.12, c4/app-a1-wochenplan-1223) : corrections SANS clé du Wochenplan, prouvées par einsatzsteuerung/__tests__/a1-wochenplan-1223.test.jsx.
// À part : un commit d'avant n'en porte qu'une partie. Une paire absente ne retire rien ; trouvée deux fois, elle lève ; un mot hors de la liste reste un écart.
const A1_APP = Object.freeze([
  Object.freeze(["filter(m=>m&&(+(m.tag??0))===d).map(m=>m.name)].map(x=>clean(x)).join(\" \").toLowerCase();   // A1 23.12 : le matériel du JOUR, comme la carte le montre", "map(m=>m.name)].map(x=>clean(x)).join(\" \").toLowerCase();"]),
  Object.freeze([" role=\"status\">{nurLuecken&&!hasFilter?tt(\"Keine unvollständige Schicht in dieser Woche.\"):tt(\"Keine Schicht dieser Woche passt zu Suche und Filter.\")}", ">—"]),
  Object.freeze(["tp:\"\",ap:\"\",pnr:\"\",shareId:\"\",sap:\"\"});delete z", "tp:\"\",ap:\"\"});delete z"]),
  Object.freeze(["tp:\"\",ap:\"\",pnr:\"\",shareId:\"\",sap:\"\"});delete D", "tp:\"\",ap:\"\"});delete D"]),
  Object.freeze(["lk.length===1?tt(\"fehlt\"):", ""]),
  Object.freeze(["const ohneSatz=new Set(EV.filter(x=>x.net>0&&statusWirkung(x.status).lohn&&!(rateFor(data.stammdaten,personDerZelle(data.stammdaten,{gemeldet:x.name,maId:x.maId}).ma?.id,x.funktion,dayDate(week.monday,x.tag))>0)).map(x=>namensSchluessel(x.name))).size;   /* A1 23.12 : une personne sans Stundensatz compte 0 € dans l estimation ; le montant ne change pas, le bandeau le DIT */", ""]),
  Object.freeze(["ohneSatz?<span data-anker=\"wochenplan.lohn-ohne-satz\" style={{color:\"var(--st-warn)\"}}> {tt(\"· nicht vollständig: Stundensatz fehlt bei\")} {ohneSatz} {ohneSatz===1?tt(\"Person\"):tt(\"Personen\")}</span>:null}{", ""]),
  Object.freeze(["ebene+\"|\"+z.code+\"|\"+z.text", "code"]),
  Object.freeze(["f>0)", "f)"]),
]);
// A1 ENDE
// MA-TELEFON (23.12, c4/app-ma-1223) : corrections SANS clé des demandes du Mitarbeiter (« wartet auf Netz », période), prouvées par antraege/__tests__/ma-telefon-status-warten-1223
// et abwesenheit/__tests__/ma-telefon-antraege-1223. Même règle que A1 : absente, rien ; deux fois, elle lève.
const MA_APP = Object.freeze([
  Object.freeze(["import WartetAufNetz from \"../components/WartetAufNetz.jsx\"; import { zeitraumZusatz } from \"../modules/abwesenheit/zeitraumZusatz.js\"; ", ""]),
  Object.freeze(["{zeitraumZusatz(a)}{a.fileId?tt(\" · 📎 AU\"):\"\"}", "{a.von?` · ${berlinDatum(a.von)}→${berlinDatum(a.bis||a.von)}`:\"\"}{a.fileId?tt(\"· 📎 AU\"):\"\"}"]),
  Object.freeze(["<WartetAufNetz schluessel=\"state:antraege\" id={a.id}><span className={\"st-chip \"+a.status} data-anker=\"ma-antrag-status\">{statusWort(a.status)}</span></WartetAufNetz>", "<span className={\"st-chip \"+a.status} data-anker=\"ma-antrag-status\">{statusWort(a.status)}</span>"]),
]);
// S5-LAGE (23.12, c4/ln-offen-beendet-1223) : SANS clé, l'alarme « LN fehlt » ne compte que les Schichten finies ; prouvé par ln/__tests__/coquille-app-lnoffen et ln-schicht-beendet-1223.
const LN_APP = Object.freeze([
  Object.freeze([" import { lnSchichtBeendet } from \"../modules/ln/logic.js\";", ""]),
  Object.freeze(["if(!lnSchichtBeendet(D,dayDate(week.monday,d)))continue;", ""]),
]);
/** Le fichier sans les ajouts de ce lot. Un fichier hors de la liste est rendu tel quel. */
export function vorParcours(pfad, quelle, { p7 = true } = {}) {
  let s = quelle;
  for (const [neu, alt] of [...(PARCOURS_KOMPLEMENTE[pfad] || []), ...((p7 && P7_KOMPLEMENTE[pfad]) || [])]) {
    const n = s.split(neu).length - 1;
    if (n !== 1) throw new Error(`NON PROUVÉ : ${pfad} : complément trouvé ${n} fois : ${neu.slice(0, 80)}`);
    s = s.replace(neu, () => alt);
  }
  for (const [neu, alt] of pfad === "src/legacy/App.jsx" ? [...A1_APP, ...MA_APP, ...LN_APP] : []) {
    const n = s.split(neu).length - 1;
    if (n > 1) throw new Error(`NON PROUVÉ : ${pfad} : complément A1 trouvé ${n} fois : ${neu.slice(0, 80)}`);
    if (n === 1) s = s.replace(neu, () => alt);
  }
  return s;
}
