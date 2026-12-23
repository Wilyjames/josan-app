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

// A1-WOCHENPLAN (23.12, c4/app-a1-wochenplan-1223) : corrections SANS clé du Wochenplan, prouvées par einsatzsteuerung/__tests__/a1-wochenplan-1223.test.jsx.
// À part : un commit d'avant n'en porte qu'une partie. Une paire absente ne retire rien ; trouvée deux fois, elle lève ; un mot hors de la liste reste un écart.
export const A1_APP = Object.freeze([
  Object.freeze(["warnGruende, warnTitel, warnWort, lueckenWort, confTitel } from \"../modules/einsatzsteuerung/karteGruende1223.js\"; import { ", ""]),
  Object.freeze(["import { useVorausNachholen } from \"../modules/zwillingRegler/q2/vorausNachholen1223.js\"; import { prognoseArt } from \"../modules/zwillingRegler/q2/bandPrognose.js\"; ", ""]),
  Object.freeze(["nachGsmrAbgleich, kastenForm as form } from \"../modules/rueckgaengig/gsmrGleich.js\"; import { useBogenEscape } from \"../modules/einsatzsteuerung/bogenEscape1223.js\"; import { ", ""]),
  Object.freeze(["import { inSichtHalten } from \"../lib/navigation/inSichtHalten.js\";import ErsatzSuchenLinks from \"../modules/abwesenheit/components/ErsatzSuchenLinks.jsx\";import { schichtZahlen } from \"../lib/schichtZahlen1223.js\";import { materialDesTages } from \"../lib/planMaterial1223.js\";import { neueLuecken, mieteBekannt, mitLuecken, unvollstaendig, lueckenNamen, lueckeMerken } from \"../modules/einsatzsteuerung/kostenLuecken1223.js\";", ""]),
  Object.freeze([", zwillingBlaseNachruecken } from \"../modules/einsatzsteuerung/zwillingBlase.js\"; import { kastenMerken, zwillingZellen } from \"../modules/einsatzsteuerung/zwillingAbschluss1223", " } from \"../modules/einsatzsteuerung/zwillingBlase"]),
  Object.freeze(["     verankerRef.current=weeks;setWi", "     setWi"]),
  Object.freeze(["    verankerRef.current=weeks;setWi(weeks.findIndex(x=>x.tag===t", "    setWi(weeks.findIndex(x=>x.tag===t"]),
  Object.freeze(["useVorausNachholen({weeks:data&&data.weeks,sd:data&&data.stammdaten,verf:props.verf,antraege:props.antraege,qualis:props.qualis,vw:vwSchale},view!==\"lage\"&&!!prognoseArt(view)&&allow.includes(\"lage\")&&zwillingVorausblickAn());", ""]),
  Object.freeze(["p} antraege={props.antraege}/>", "p}/>"]),
  Object.freeze([" oeffneZiel={allow.includes(\"plan\")?oeffneZiel:null}", ""]),
  Object.freeze(["abwC=useAbwesenheitsPruefer(antraege||[],{monday:week&&week.monday}),bilC=useMemo(()=>wochenBilanz(week,bestC.statusMap,abwC),[week,bestC.statusMap,abwC]),SZ=useMemo(()=>schichtZahlen(week,(e)=>abwC(e)||(bestC.statusMap&&(bestC.statusMap.get(e.id)||{}).st===\"abgelehnt\")),[week,abwC,bestC.statusMap]);   /* A1 23.12 : les mêmes nombres que la Wochenbilanz */", "bilC=useMemo(()=>wochenBilanz(week,bestC.statusMap),[week,bestC.statusMap]);"]),
  Object.freeze(["${tt(\"bestätigt\")} · ${SZ.geplant} ${tt(\"geplant\")}`} v={SZ.bestaetigt", "(${tt(\"zählend\")})`} v={S?S.schichten:0"]),
  Object.freeze(["${tt(\"bestätigt\")} · ${fmtH(SZ.nettoGeplant)} ${tt(\"geplant\")}`} v={fmtH(SZ.nettoBestaetigt)", "(${tt(\"zählend\")})`} v={S?fmtH(S.net):\"0:00\""]),
  Object.freeze(["filter(m=>m&&(+(m.tag??0))===d).map(m=>m.name)].map(x=>clean(x)).join(\" \").toLowerCase();   // A1 23.12 : le matériel du JOUR, comme la carte le montre", "map(m=>m.name)].map(x=>clean(x)).join(\" \").toLowerCase();"]),
  Object.freeze(["warnGruende(team,dd,d,{qualis,arbzg}", "team.some(t=>t.nm&&((qualis?expiredCerts(qualis,t.nm,dd,t.maId).length:0)||arbzgHinweise(arbzg,t.nm,d).length)"]),
  Object.freeze(["lueckenWort(c.luecken,tt).zahl}<small>{lueckenWort(c.luecken,tt).wort", "c.luecken.length}<small>{tt(\"fehlt\")"]),
  Object.freeze([".length>0&&<span className=\"wm-warn\" title={warnTitel(c.warn,tt)}>⚠<small>{\" \"}{tt(warnWort(c.warn))}</small>", "&&<span className=\"wm-warn\" title={tt(\"Hinweis: Zertifikat / Arbeitszeit prüfen\")}>⚠"]),
  Object.freeze(["confTitel(c.team,tt", "tt(\"bestätigt\""]),
  Object.freeze([" role=\"status\">{nurLuecken&&!hasFilter?tt(\"Keine unvollständige Schicht in dieser Woche.\"):tt(\"Keine Schicht dieser Woche passt zu Suche und Filter.\")}", ">—"]),
  Object.freeze(["useBogenEscape([[\"wochenplan.soll-bogen\",sollBogen,setSollBogen],[\"wochenplan.schichten-bogen\",spurBogen,setSpurBogen],[\"kasten.uebertragen-bogen\",uebBogen,setUebBogen],[\"wochenplan.duplizieren-bogen\",dupBogen,setDupBogen]]); ", ""]),
  Object.freeze(["useBogenEscape([[\"kette.fenster\",ersatzKette,setErsatzKette],[\"plan.schicht-detail\",zDetail,setZDetail]]);", ""]),
  Object.freeze(["useEffect(()=>{zwillingBlaseNachruecken(week);},[week]);", ""]),
  Object.freeze([",ohneWeg=[],luecken=neueLuecken();   /* A1 23.12 : ce qui manque, nommé (kostenLuecken1223.js) */", ";"]),
  Object.freeze(["{const wer=clean(pd.abgerechnet)||clean(pd.gemeldet);if(wer)luecken.satz.push(wer);return;}", "return;"]),
  Object.freeze(["else luecken.satz.push(m.name);", ""]),
  Object.freeze([",ukVertraege)||0)/tageImMonat;if(!mieteBekannt(t.unterkunft,ukVertraege,dd))lueckeMerken(luecken,\"miete\",t.unterkunft.name||\"Unterkunft\",ukVertragQ.isSuccess)", ")||0)/tageImMonat"]),
  Object.freeze(["{lueckeMerken(luecken,\"weg\",m.name,distQ.isSuccess);ohneWeg.push({name:m.name,km:null,grund:dist.grund});return;}", "return;"]),
  Object.freeze(["[...wege,...ohneWeg]", "wege"]),
  Object.freeze(["luecken,kosten:mitLueck", "kosten:schichtKost"]),
  Object.freeze(["},luecken)", "})"]),
  Object.freeze(["const gelungen=plan.gelungen(v,plan.schritte.map(x=>setP(bi,x.pi,d,x.feld,x.wert)===true));if(!gelungen)return", "plan.schritte.forEach(x=>{setP(bi,x.pi,d,x.feld,x.wert);})"]),
  Object.freeze(["(gelungen,", "(v,"]),
  Object.freeze(["// `form` : la forme stockée, sans la date du dernier changement (rueckgaengig/gsmrGleich.js, A1 23.12).", "const form=(w,b)=>JSON.stringify(packWeek({tag:w.tag,monday:w.monday,blocks:[b]}).blocks[0]);"]),
  Object.freeze(["![e.nachher,nachGsmrAbgleich(e.vorher,e.nachher,planMat.inventar)].some(x=>form(w,x)===form(w,jetzt)", "form(w,jetzt)!==form(w,e.nachher"]),
  Object.freeze(["if(!soll&&!week.blocks.some((b,i)=>b&&b.soll&&(i===bogen.bi||(zl&&clean(b.zeile)===zl)))){setSollBogen(null);return;}   /* A1 23.12 : rien avant, rien après : ni écriture ni « entfernt » */", ""]),
  Object.freeze(["tp:\"\",ap:\"\",pnr:\"\",shareId:\"\",sap:\"\"});delete z", "tp:\"\",ap:\"\"});delete z"]),
  Object.freeze(["tp:\"\",ap:\"\",pnr:\"\",shareId:\"\",sap:\"\"});delete D", "tp:\"\",ap:\"\"});delete D"]),
  Object.freeze(["String(n.an||\"\").startsWith(\"ma:\")&&", ""]),
  Object.freeze([",ort:clean(b.titles&&b.titles[t2])||clean((b.titles||[]).find(Boolean))||\"\",tp:clean(D.tp)||\"\"", ""]),
  Object.freeze(["const zellen=zwillingZellen(bl.seit,jetzt),post=[];bl.kaesten.forEach(b9=>{for(let t9=0;t9<7;t9++)if(bl.d==null||bl.d===t9)aendNotifiziert.current.delete(`${week.tag}:${b9}:${t9}`);}); /* 23.12 : ce que le Zwilling a retenu ne compte pas comme « déjà dit » */", "betroffen.forEach((ctx,id)=>{notificationsRepository.sende("]),
  Object.freeze(["betroffen.forEach((ctx,id)=>{zellen.filter(z=>z.maId===id).forEach(z=>{const bz=(week.blocks[z.block]||{}).titles||[],ort9=clean(bz[z.tag])||ctx.baustelle,ziel9={wi,weekTag:week.tag,block:z.block,tag:z.tag},dd9=dayDate(week.monday,z.tag);post.push(notificationsRepository.sende(z.nurZeit?uhrzeitAenderungNotif(id,ort9,ziel9,z,{tagText:tt(DAYS[z.tag])+(dd9?\" \"+dateLabel(dd9):\"\")}):", "  schichtAenderungNotif(id,ctx.baustelle,{wi,weekTag:week.tag,block:ctx.block,tag:ctx.tag}))"]),
  Object.freeze(["schichtAenderungNotif(id,ort9,ziel9)).then(()=>null,e=>{console.warn(\"[plan] zwilling fertig\",e);return id;}));}", ".catch(e=>console.warn(\"[plan] zwilling fertig\",e)"]),
  Object.freeze(["Promise.all(post).then(rs=>{const offen=new Set(rs.filter(Boolean)).size;if(offen){toast(tt(\"Zwilling fertig\")+\" — \"+offen+\" \"+tt(\"Person(en) nicht erreicht: bitte selbst Bescheid geben\"),\"err\");return;}", ""]),
  Object.freeze(["\"));});};", "\"));};"]),
  Object.freeze(["const wo9=zwillingBlase&&(data.weeks||[]).find(x=>x&&x.tag===zwillingBlase.tag);if(wo9){toast(tt(\"Ein Zwilling läuft noch in\")+\" \"+weekLabel(wo9)+\" — \"+tt(\"dort zuerst fertig stellen\"),\"warn\");return;}", ""]),
  Object.freeze([",kasten:kastenMerken(week,kaesten)", ""]),
  Object.freeze(["lk.length===1?tt(\"fehlt\"):", ""]),
  Object.freeze(["const uv=unvollstaendig(k,tk.luecken);", ""]),
  Object.freeze(["data-anker=\"kasten.tageskosten\" title={kostenZeilen(k,{tt}).map(z=>`${z.name}: ${z.betrag==null?z.text:euro(z.betrag)}${z.grund?\" — \"+z.grund:\"\"}`).concat(lueckenNamen(tk.luecken)", "title={kostenZeilen(k,{tt}).map(z=>`${z.name}: ${z.text}${z.grund?\" — \"+z.grund:\"\"}`"]),
  Object.freeze([" style={uv?{color:\"var(--st-warn)\"}:undefined}>{uv?tt(uv.kurz", ">{k.betrag==null?tt(\"unbekannt\""]),
  Object.freeze(["uv&&(uv.rest||k.betrag>0)", "k.fehlend.length>0"]),
  Object.freeze(["[uv.rest,k.betrag>0?`${tt(\"bisher bekannt\")} ${euro(k.betrag)}`:\"\"].filter(Boolean).join(\" · \")", "`${tt(\"ohne\")} ${k.fehlend.map(f=>tt(f.name)).join(\", \")}`"]),
  Object.freeze(["{oeffneZiel&&tk.luecken.satz.length>0&&<button type=\"button\" className=\"btn ghost sm\" data-anker=\"kasten.satz-eingeben\" title={tk.luecken.satz.join(\", \")} onClick={()=>oeffneZiel({view:\"loehne\",name:tk.luecken.satz[0]})}>{tt(\"Satz eingeben\")}</button>}", ""]),
  Object.freeze(["wegSumme.fehlend.length?tt(\"mindestens\")+\" \":\"\"}${", ""]),
  Object.freeze(["t,data.weeks)", "t)"]),
  Object.freeze(["const ohneSatz=new Set(EV.filter(x=>x.net>0&&statusWirkung(x.status).lohn&&!(rateFor(data.stammdaten,personDerZelle(data.stammdaten,{gemeldet:x.name,maId:x.maId}).ma?.id,x.funktion,dayDate(week.monday,x.tag))>0)).map(x=>namensSchluessel(x.name))).size;   /* A1 23.12 : une personne sans Stundensatz compte 0 € dans l estimation ; le montant ne change pas, le bandeau le DIT */", ""]),
  Object.freeze(["ohneSatz?<span data-anker=\"wochenplan.lohn-ohne-satz\" style={{color:\"var(--st-warn)\"}}> {tt(\"· nicht vollständig: Stundensatz fehlt bei\")} {ohneSatz} {ohneSatz===1?tt(\"Person\"):tt(\"Personen\")}</span>:null}{", ""]),
  Object.freeze(["ebene+\"|\"+z.code+\"|\"+z.text", "code"]),
  Object.freeze(["(kp.betrag!=null||(tk.strecken||[]).length)", "kp.betrag!=null"]),
  Object.freeze([",fehlt=ges.fehlend.length", ""]),
  Object.freeze(["if(km.betrag==null)return null;", ""]),
  Object.freeze(["?`${km.fehlend.length?tt(\"mindestens\")+\" \":\"\"}${Stri", "?`${Stri"]),
  Object.freeze(["{`${km.fehlend.length?tt(\"mindestens\")+\" \":\"\"}${Stri", "{`${Stri"]),
  Object.freeze(["fehlt?`${tt(\"unvollständig: Kosten fehlen für\")} ${fehlt} ${fehlt===1?tt(\"Schicht\"):tt(\"Schichten\")} · ${tt(\"bisher bekannt\")} ${euro(ges.betrag)}`:", ""]),
  Object.freeze(["ges.betrag==null", "!posten2.length"]),
  Object.freeze(["f>0)", "f)"]),
  Object.freeze([",SZ=useMemo(()=>schichtZahlen(week,abwP),[week,abwP])", ""]),
  Object.freeze(["{`${tt(\"Schichten\")} ${tt(\"geplant\")} · ${SZ.bestaetigt} ${tt(\"bestätigt\")}`}", "\"Schichten\""]),
  Object.freeze(["{`${tt(\"Netto-Stunden\")} ${tt(\"geplant\")} · ${fmtH(SZ.nettoBestaetigt)} ${tt(\"bestätigt\")}`}", "\"Netto-Stunden\""]),
  Object.freeze(["n,oeffneZiel=null}", "n}"]),
  Object.freeze(["filter(v=>!(oeffneZiel&&v.text===\"Ersatz suchen oder Team umstellen\")).", ""]),
  Object.freeze(["{(a.typ===\"urlaub\"||a.typ===\"krank\")&&st!==\"abgelehnt\"&&st!==\"storniert\"&&oeffneZiel&&(a.bis||a.von||\"\")>=ft3Heute(ft3())&&<ErsatzSuchenLinks antrag={a} einsaetze={gemerkt(data,\"antraege.ersatz\",(d=data)=>allEinsaetze(d))} wochen={data&&data.weeks} oeffneZiel={oeffneZiel}/>/* A1 23.12 : la ligne mène à la Schicht, et reste après la confirmation */}", ""]),
  Object.freeze(["useEffect(()=>satzZiel&&satzZiel.name?inSichtHalten(()=>sucheRef.current):undefined,[satzZiel&&satzZiel.t]);", ""]),
  Object.freeze([",wochen=null", ""]),
  Object.freeze(["const mat=materialDesTages(week,b,d,wochen,tt).map(esc).join(\" · \");", ""]),
  Object.freeze(["(mat?\"<div class=logi style=margin-top:5px>📦 \"+tt(\"Material\")+\": \"+mat+\"</div>\":\"\")+", ""]),
  Object.freeze(["import { inSichtHalten } from \"../lib/navigation/inSichtHalten.js\";import { schichtZahlen } from \"../lib/schichtZahlen1223.js\";import { materialDesTages } from \"../lib/planMaterial1223.js\";import { neueLuecken, mieteBekannt, mitLuecken, unvollstaendig, lueckenNamen, lueckeMerken } from \"../modules/einsatzsteuerung/kostenLuecken1223.js\";", ""]),
  Object.freeze(["const abwC=useAbwesenheitsPruefer(antraege||[],{monday:week&&week.monday}),SZ=useMemo(()=>schichtZahlen(week,(e)=>abwC(e)||(bestC.statusMap&&(bestC.statusMap.get(e.id)||{}).st===\"abgelehnt\")),[week,abwC,bestC.statusMap]);   /* A1 23.12 : les mêmes nombres que la Wochenbilanz */", ""]),
  Object.freeze(["import { schichtZahlen } from \"../lib/schichtZahlen1223.js\";import { materialDesTages } from \"../lib/planMaterial1223.js\";import { neueLuecken, mieteBekannt, mitLuecken, unvollstaendig, lueckenNamen, lueckeMerken } from \"../modules/einsatzsteuerung/kostenLuecken1223.js\";", ""]),
  Object.freeze(["VorausNachholen({weeks:data&&data.weeks,sd:data&&data.stammdaten,verf:props.verf,antraege:props.antraege,qualis:props.qualis,vw:vwSchale},view!==\"lage\"&&!!prognoseArt(view)&&allow.includes(\"lage\")&&zwillingVorausblickAn());use", ""]),
  Object.freeze(["const wo9=zwillingBlase&&(data.weeks||[]).find(x=>x&&x.tag===zwillingBlase.tag);if(wo9){toast(tt(\"Ein Zwilling läuft noch in der Woche\")+\" \"+weekLabel(wo9)+\" — \"+tt(\"dort zuerst fertig stellen\"),\"warn\");return;}", ""]),
  Object.freeze(["import { schichtZahlen } from \"../lib/schichtZahlen1223.js\";import { neueLuecken, mieteBekannt, mitLuecken, unvollstaendig, lueckenNamen, lueckeMerken } from \"../modules/einsatzsteuerung/kostenLuecken1223.js\";", ""]),
  Object.freeze(["data-anker=\"kasten.tageskosten\" title={kostenZeilen(k,{tt}).map(z=>`${z.name}: ${z.text}${z.grund?\" — \"+z.grund:\"\"}`).concat(lueckenNamen(tk.luecken)", "title={kostenZeilen(k,{tt}).map(z=>`${z.name}: ${z.text}${z.grund?\" — \"+z.grund:\"\"}`"]),
  Object.freeze(["import { neueLuecken, mieteBekannt, mitLuecken, unvollstaendig, lueckenNamen, lueckeMerken } from \"../modules/einsatzsteuerung/kostenLuecken1223.js\";", ""]),
  Object.freeze(["[uv.rest,k.betrag!=null?`${tt(\"bisher bekannt\")} ${euro(k.betrag)}`:\"\"].filter(Boolean).join(\" · \")", "`${tt(\"ohne\")} ${k.fehlend.map(f=>tt(f.name)).join(\", \")}`"]),
  Object.freeze(["uv&&(uv.rest||k.betrag!=null)", "k.fehlend.length>0"]),
]);
// A1 ENDE
/** Le fichier sans les ajouts de ce lot. Un fichier hors de la liste est rendu tel quel. */
export function vorParcours(pfad, quelle) {
  let s = quelle;
  for (const [neu, alt] of PARCOURS_KOMPLEMENTE[pfad] || []) {
    const n = s.split(neu).length - 1;
    if (n !== 1) throw new Error(`NON PROUVÉ : ${pfad} : complément trouvé ${n} fois : ${neu.slice(0, 80)}`);
    s = s.replace(neu, () => alt);
  }
  for (const [neu, alt] of pfad === "src/legacy/App.jsx" ? A1_APP : []) {
    const n = s.split(neu).length - 1;
    if (n > 1) throw new Error(`NON PROUVÉ : ${pfad} : complément A1 trouvé ${n} fois : ${neu.slice(0, 80)}`);
    if (n === 1) s = s.replace(neu, () => alt);
  }
  return s;
}
