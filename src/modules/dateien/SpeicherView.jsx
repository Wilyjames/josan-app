// ============================================================
// T36 · W1 (train 37, M3.app37) — l'écran « Speicher » (Übersicht & Freigeben), SORTI d'App.jsx à comportement ÉGAL.
// Le corps de la fonction est octet pour octet celui d'App.jsx l.14839–14976 (@ee18deeb2c) ; chaque nom libre se
// résout vers la même source. Preuves : src/__tests__/t36/e1-speicher-*, e2-speicher-*.
// Sec, Kpi, Empty et kvFarbe restent déclarés dans App.jsx et sont importés d'App.jsx (cycle ESM sain : rien n'est
// lu à l'évaluation du module). App.jsx importe cet écran à la l.14839 et réexporte ce qu'il faut à la l.14840.
// ============================================================
import React from "react";
import { C } from "../../styles.js"; import { klartextBreit } from "../../lib/klartextBreit.js";   /* M3 11.12 : B07 message brut → texte clair (fehler:klartext_breit), même ligne pour ne pas décaler le fichier */
import { QUALIS_UNGELESEN_TEXT, qualisMitDatei } from "../../lib/qualisStand.js";
import { dateiEntfernen, getFile } from "../../lib/files.js";
import { frage } from "../../lib/frage.js";
import { istAdmin } from "../../lib/roles.js";
import { lnFreigabeDateien } from "../ln/speicherFreigabe.js";
import { alleUploadsFreigeben, lnWocheFreigeben } from "./speicherAlle.js";
import { sGet } from "../../lib/storage.js";
import { tt } from "../../i18n.js";
import { wirdVomCacheGeleert } from "../../lib/geraete-schluessel.js"; import { SpeicherZwillingPanel } from "../zwillingRegler/verhalten/GedaechtnisZwilling.jsx";
import { Empty, Kpi, Sec, kvFarbe } from "../../legacy/App.jsx";
const {useState}=React;
export function SpeicherView({lnState,setLnState,antraege,setAntraege,lohn,setLohn,qualis,toast,drole}){
  const vollzugriff=istAdmin(drole||"");
  const[sizes,setSizes]=useState(null);
  const[busy,setBusy]=useState(false);const[mitLN,setMitLN]=useState(false);/* A3 23.12 (entschieden) : die Leistungsnachweise sind nie vorausgewählt */
  const wochenLN={};
  Object.entries(lnState).forEach(([k,rec])=>{if(!rec||!rec.fileId||rec.freigegeben)return;
    const tag=k.split("|")[0];(wochenLN[tag]=wochenLN[tag]||[]).push({k,rec});});
  const auAlt=antraege.filter(a=>a.fileId&&!a.freigegeben);
  const lohnD=lohn.filter(l=>l.fileId&&!l.freigegeben);
  const qualisD=qualisMitDatei(qualis);   // B3 : null = pas lu (jamais « 0 Datei »)
  // ============================================================
  //  TEST 11 · DÉFAUT n°171 — « BELEGT (DATEIEN GESAMT) » N'ÉTAIT PAS UN TOTAL.
  //
  //  Cet écran énumérait QUATRE catégories écrites à la main (LN, AU, Lohn,
  //  Qualis) et appelait la somme « total ». Or SEIZE écrans déposent des
  //  fichiers par la même porte, `saveFile` : matériel, todo, verwaltung,
  //  demandes, carburant, panneau d'affichage, parc, boîte de chantier,
  //  coordination, chat… Mesuré le 16.08 : le Datencenter portait une pièce
  //  jointe de demande de carburant, et cet écran affichait 0 KB.
  //
  //  CAUSE, famille (ii) — une valeur que personne ne lit : `saveFile` tient
  //  DÉJÀ `state:fileindex`, la liste de tout ce qui est stocké (posée le
  //  23.07 pour la sauvegarde, faute d'API de listage). La vérité était là ;
  //  l'inventaire regardait ailleurs.
  //
  //  On lit donc l'INDEX, réunion faite avec les quatre catégories connues —
  //  ainsi rien ne manque, et un écran ajouté demain compte tout seul. Un id
  //  dont le binaire n'existe plus (l'index ne se purge pas) ne compte pas :
  //  on ne facture pas un fichier absent.
  // ============================================================
  const messen=async()=>{if(qualisD===null){toast(tt(QUALIS_UNGELESEN_TEXT),"warn");return;}setBusy(true);
    try{const m={};let tot=0,n=0,sonstige=0,sonstigeB=0;
      const bekannt=new Set([...Object.values(wochenLN).flat().map(x=>x.rec.fileId),
        ...auAlt.map(a=>a.fileId),...lohnD.map(l=>l.fileId),...qualisD.map(q=>q.fileId)].filter(Boolean));
      let index=[];try{const i=await sGet("state:fileindex",[]);if(Array.isArray(i))index=i;}catch{/* index absent */}
      for(const fid of [...new Set([...bekannt,...index])]){
        const f=await getFile(fid);if(!f||!f.data)continue;
        const b=Math.round(f.data.length*0.75);m[fid]=b;tot+=b;n++;
        if(!bekannt.has(fid)){sonstige++;sonstigeB+=b;}}
      m.__tot=tot;m.__n=n;m.__sonstige=sonstige;m.__sonstigeB=sonstigeB;setSizes(m);}
    catch(e){toast(tt("Nicht gelesen")+": "+klartextBreit((e&&e.message)||String(e)),"err");}   /* AUDIT-FIX modB 08.12 (B07) : une lecture qui tombe se dit (avant : rejet muet) */
    finally{setBusy(false);}};
  const fmtB=(b)=>b>1048576?String((b/1048576).toFixed(1)).replace(".",",")+" MB":Math.round(b/1024)+" KB";
  const freigebenWoche=async(tag)=>{const list=wochenLN[tag]||[];
    const off=list.filter(x=>x.rec.st!=="geprueft");
    if(off.length&&!await frage({titel:tt("Nicht geprüfte LN freigeben?"),
      text:`${off.length} ${tt("LN dieser Woche sind NICHT geprüft.")}`,
      okLabel:tt("Trotzdem freigeben")}))return;
    // Les fichiers partent pour de bon : mot exigé.
    if(!await frage({titel:tt("LN-Dateien endgültig löschen?"),
      text:`${list.length} ${tt("Datei(en) der Woche")} ${tag}`,
      details:tt("Leistungsnachweise sind die Beweise für die Abrechnung. Das Löschen ist endgültig, es gibt keinen Weg zurück.")+"\n"+tt("Status & Namen bleiben erhalten."),wort:tt("LÖSCHEN")}))return;
    const ns={};const ts=new Date().toISOString();
    const {lnFrei,fehler}=await lnWocheFreigeben({garde:lnFreigabeDateien(lnState,list.map(x=>x.k)),list,entfernen:dateiEntfernen});   /* doku-d123 D-1 : un binaire partagé (perf-0311) par un autre LN reste — AUDIT-FIX modB 08.12 (B06) : seul ce qui est VRAIMENT parti est marqué */
    for(const x of list)if(lnFrei.includes(x.k))ns[x.k]={...x.rec,fileId:null,freigegeben:true,freiTs:ts};
    setLnState(p=>({...(p||{}),...ns}));if(fehler)toast(tt("Nicht gespeichert")+": "+((fehler&&fehler.message)||String(fehler)),"err");else toast(`Woche ${tag}: Speicher freigegeben`);};
  const freigebenAU=async()=>{if(!auAlt.length)return;
    if(!await frage({titel:tt("AU-Dateien endgültig löschen?"),text:`${auAlt.length} ${tt("Datei(en)")}`,
      details:tt("Anträge & Entscheidungen bleiben.")+"\n"+tt("Dieser Schritt ist unwiderruflich."),wort:tt("LÖSCHEN")}))return;
    const weg=new Set();let fehlerAU=null;
    try{for(const a of auAlt){await dateiEntfernen(a.fileId);weg.add(a.id);}}catch(e){fehlerAU=e;}
    setAntraege(p=>(p||[]).map(a=>weg.has(a.id)?{...a,freigegeben:true,freiTs:new Date().toISOString()}:a));/* 27.10.2026 (R3.2, F12) : la PIÈCE part, le FAIT reste — `fileId` dit « une AU a été déposée » (rappels, Krank im Urlaub) */if(fehlerAU)toast(tt("Nicht gespeichert")+": "+((fehlerAU&&fehlerAU.message)||String(fehlerAU)),"err");else toast(tt("AU-Dateien freigegeben"));};
  const freigebenLohn=async()=>{if(!lohnD.length)return;
    if(!await frage({titel:tt("Lohnabrechnungs-Dateien endgültig löschen?"),text:`${lohnD.length} ${tt("Datei(en)")}`,
      details:tt("Einträge bleiben sichtbar.")+"\n"+tt("Dieser Schritt ist unwiderruflich."),wort:tt("LÖSCHEN")}))return;
    const wegL=new Set();let fehlerL=null;
    try{for(const l of lohnD){await dateiEntfernen(l.fileId);wegL.add(l.id);}}catch(e){fehlerL=e;}
    setLohn(p=>(p||[]).map(l=>wegL.has(l.id)?{...l,fileId:null,freigegeben:true}:l));if(fehlerL)toast(tt("Nicht gespeichert")+": "+((fehlerL&&fehlerL.message)||String(fehlerL)),"err");else toast(tt("Lohn-Dateien freigegeben"));};
  // Tout supprimer d'un coup (uploads reçus visibles pour ce rôle)
  const freigebenAlle=async()=>{const lnAll=mitLN?Object.values(wochenLN).flat():[];
    const n=lnAll.length+(vollzugriff?auAlt.length+lohnD.length:0);
    if(!n)return toast(tt(!mitLN&&Object.keys(wochenLN).length?"Nichts ausgewählt: Die Leistungsnachweise werden nur gelöscht, wenn du sie ankreuzt.":"Keine Dateien zum Löschen"),"warn");
    if(!await frage({titel:tt(mitLN?"ALLE empfangenen Upload-Dateien endgültig löschen?":"Empfangene Upload-Dateien ohne Leistungsnachweise endgültig löschen?"),text:`${n} ${tt("Datei(en)")}${lnAll.length?` · ${tt("davon Leistungsnachweise")}: ${lnAll.length}`:""}`,
      // 04.09.2026, règle (1) : son frère `freigebenWoche` disait « endgültig »,
      // le geste de MASSE ne le disait pas. L'incohérence est levée.
      details:(lnAll.length?tt("Leistungsnachweise sind die Beweise für die Abrechnung. Das Löschen ist endgültig, es gibt keinen Weg zurück.")+"\n":"")+tt(lnAll.length?"Status & Namen bleiben erhalten.":"Status, Namen & Nachweise bleiben erhalten.")+"\n"+tt("Dieser Schritt ist unwiderruflich."),wort:tt("LÖSCHEN")}))return;
    // AUDIT3 A3-app-T6-03 : comme ses frères, on note ce qui est VRAIMENT parti (doku-d123 D-1 : un binaire partagé reste) ;
    //  au premier échec on s'arrête, on ne marque que ce qui est parti, et l'écran le DIT. Mises à jour fonctionnelles.
    const garde=lnFreigabeDateien(lnState,lnAll.map(x=>x.k));/* doku-d123 D-1 */
    const {lnFrei,auFrei,lohnFrei,fehler}=await alleUploadsFreigeben({garde,lnAll,auAlt,lohnD,vollzugriff,entfernen:dateiEntfernen});
    const ts=new Date().toISOString(),ns={};for(const x of lnAll)if(lnFrei.includes(x.k))ns[x.k]={...x.rec,fileId:null,freigegeben:true,freiTs:ts};
    setLnState(p=>({...(p||{}),...ns}));
    if(auFrei.size)setAntraege(p=>(p||[]).map(a=>auFrei.has(a.id)?{...a,freigegeben:true,freiTs:ts}:a));
    if(lohnFrei.size)setLohn(p=>(p||[]).map(l=>lohnFrei.has(l.id)?{...l,fileId:null,freigegeben:true}:l));
    setSizes(null);setMitLN(false);if(fehler)toast(tt("Nicht gespeichert")+": "+((fehler&&fehler.message)||String(fehler)),"err");else toast(tt(mitLN?"Alle Upload-Dateien gelöscht":"Upload-Dateien gelöscht, die Leistungsnachweise bleiben"));};
  // Vider le cache local + recharger (les données de la base restent intactes)
  const clearCache=async()=>{if(!await frage({titel:tt("App-Cache leeren und neu laden?"),gefahr:false,
    text:tt("Deine Daten in der Datenbank bleiben erhalten."),okLabel:tt("Leeren & neu laden")}))return;
    // 13.09.2026 — CE BALAYAGE EMPORTAIT DES DÉCISIONS AVEC LES COPIES. Son
    // motif `josan` attrapait `josan:anzeige`, née le 12.09 : vider le cache
    // remettait le thème, la taille, la police et surtout la LANGUE de la
    // personne au standard de la maison, alors que la boîte de dialogue ne
    // promet que de vider un cache. Un cache est une copie de ce qui existe
    // ailleurs ; ces réglages là n'existent nulle part ailleurs. La règle, et
    // la raison, vivent dans `lib/geraete-schluessel.js`, où un banc les lit.
    let nicht=0;try{Object.keys(localStorage).forEach(k=>{if(!wirdVomCacheGeleert(k))return;try{localStorage.removeItem(k);}catch{nicht++;}});}catch{nicht=-1;}   /* N4 (13.12, app-B BAS) : un échec se DIT — on ne recharge pas en annonçant « vidé » */
    if(nicht!==0){toast(nicht>0?`${nicht} ${tt(nicht===1?"Eintrag konnte nicht gelöscht werden — die Seite wurde nicht neu geladen.":"Einträge konnten nicht gelöscht werden — die Seite wurde nicht neu geladen.")}`:tt("Der App-Cache ist nicht zugänglich — nichts gelöscht, die Seite wurde nicht neu geladen."),"err");return;}location.reload();};
  return(<div className="rf-verwaltung-speicher" data-anker="speicher"><SpeicherZwillingPanel lnState={lnState}/>
    <Sec n="💾" t="SPEICHER-ÜBERSICHT" sub="Der Browser-Speicher ist begrenzt. „Freigeben“ löscht nur die Dateien — Status, Namen und Nachweise (wer/wann/geprüft) bleiben dauerhaft erhalten."
      actions={<button className="linkbtn rf-verwaltung-speicher-messen" onClick={messen} disabled={busy}>{busy?tt("messe …"):(sizes?tt("↻ neu messen"):tt("Größen messen"))}</button>}>
      {sizes&&<div className="kpis rf-verwaltung-speicher-kpis"><Kpi l="Belegt (Dateien gesamt)" v={fmtB(sizes.__tot||0)} c={C.prim}/>
        <Kpi l="LN-Dateien" v={Object.values(wochenLN).flat().length}/>
        <Kpi l="AU-Dateien" v={auAlt.length}/><Kpi l="Lohn-Dateien" v={lohnD.length}/>
        {/* n°171 : ce que les AUTRES écrans ont déposé — carburant, matériel,
            chat, parc… Sans cette case, ces fichiers pesaient sans se voir. */}
        <Kpi l="Dateien aus anderen Bereichen" v={sizes.__sonstige||0}
          ic={sizes.__sonstigeB?fmtB(sizes.__sonstigeB):null} c={sizes.__sonstige?C.amber:null}/></div>}
      {/* 05.09.2026, S13 — L'ÉCRAN QUI S'APPELLE « SPEICHER » NE DISAIT PAS OÙ
          EST LA SAUVEGARDE. Mesuré : un relevé EXHAUSTIF des 206 boutons de
          cet écran, à la recherche du point de restauration que le scénario
          attend « sous Speicher > Backup » — aucun. Et pour cause : la
          Datensicherung (photo complète, restaurations, points de retour
          automatiques) vit chez l'Administrator, dans System-Health. Ce qui
          manquait n'était donc pas la porte, c'était le PANNEAU : cet écran-ci
          libère des FICHIERS, il ne sauvegarde rien. Une ligne, pas un bouton —
          on ne double pas une porte, on la nomme. */}
      <div className="hint">{tt("Dieser Bereich gibt nur Dateien frei. Vollbackup, Wiederherstellungspunkte und Rückwege stehen unter System-Health · Datensicherung (Administrator).")}</div>
      <h4 className="rf-verwaltung-speicher-ey" style={{margin:"14px 0 6px",fontSize:"var(--fs-sm)",letterSpacing:".5px"}}>{tt("LEISTUNGSNACHWEISE JE WOCHE")}</h4>
      {Object.keys(wochenLN).length?Object.entries(wochenLN).sort((a,b)=>a[0].localeCompare(b[0])).map(([tag,list])=>(
        <div key={tag} className="drow rf-verwaltung-speicher-zeile"><span className="b w150">{tag}</span>
          <span className="fns">{list.length} {tt("Datei(en)")}{sizes?` · ${fmtB(list.reduce((s,x)=>s+(sizes[x.rec.fileId]||0),0))}`:""}</span>
          <span className="grow"/>
          <button className="linkbtn" onClick={()=>freigebenWoche(tag)}>{tt("Dateien freigeben")}</button></div>))
        :<Empty>{tt("Keine LN-Dateien gespeichert.")}</Empty>}
      {vollzugriff&&<h4 className="rf-verwaltung-speicher-ey" style={{margin:"14px 0 6px",fontSize:"var(--fs-sm)",letterSpacing:".5px"}}>{tt("WEITERE DATEIEN")}</h4>}
      {!vollzugriff&&<div className="hint">{tt("AU- und Lohn-Dateien verwaltet die Geschäftsführung.")}</div>}
      {vollzugriff&&<>
      <div className="drow rf-verwaltung-speicher-zeile"><span className="b w150">{tt("AU-Bescheinigungen")}</span>
        <span className="fns">{auAlt.length} {tt("Datei(en)")}</span><span className="grow"/>
        {auAlt.length>0&&<button className="linkbtn" onClick={freigebenAU}>{tt("freigeben")}</button>}</div>
      <div className="drow rf-verwaltung-speicher-zeile"><span className="b w150">{tt("Lohnabrechnungen")}</span>
        <span className="fns">{lohnD.length} {tt("Datei(en)")}</span><span className="grow"/>
        {lohnD.length>0&&<button className="linkbtn" onClick={freigebenLohn}>{tt("freigeben")}</button>}</div>
      <div className="drow rf-verwaltung-speicher-zeile"><span className="b w150">{tt("Nachweise (Qualis)")}</span>
        <span className="fns">{qualisD===null?tt(QUALIS_UNGELESEN_TEXT):<>{qualisD.length} {tt("Datei(en) — bleiben (laufende Gültigkeit)")}</>}</span></div></>}
    </Sec>
    <Sec n="🧹" t="WARTUNG · CACHE & UPLOADS"
      sub="Empfangene Dateien (Krankmeldungen und Lohn, Leistungsnachweise nur auf Wunsch) auf einmal löschen, oder den lokalen App-Cache leeren. Plan, Namen und Status in der Datenbank bleiben immer erhalten.">
      {Object.keys(wochenLN).length>0&&<label className="chk"><input type="checkbox" data-testid="speicher-mit-ln" checked={mitLN} onChange={e=>setMitLN(e.target.checked)}/>{tt("Auch die Dateien der Leistungsnachweise löschen")} ({Object.values(wochenLN).flat().length})</label>}<div className="rowbtns rf-verwaltung-speicher-wartung">
        <button className="btn-ghost" style={{color:kvFarbe(C.red)}} onClick={freigebenAlle}>🗑 {tt(mitLN?"Alle empfangenen Uploads löschen":"Empfangene Uploads löschen")}</button>
        <button className="btn-ghost" onClick={clearCache}>↻ {tt("App-Cache leeren & neu laden")}</button></div>
    </Sec>
  </div>);
}
