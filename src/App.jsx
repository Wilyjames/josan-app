// ============================================================
//  JOSAN v15_1 — App principale (Vite)
//  Couleurs+CSS -> ./styles.js   ·   Traductions -> ./i18n.js
// ============================================================
import React from "react";
import * as XLSX from "xlsx";
import { C, css } from "./styles.js";
import { LANG, tt, ttFor, LANGS, setActiveLang } from "./i18n.js";
import { supabase } from "./supabase.js";


const {useState,useMemo,useRef,useEffect,useCallback}=React;

// ---------- V13: Sprachen (DE Standard · FR · EN · TR · PL · RO) ----------




// ================================================================
// JOSAN-BAHNBETRIEB · EINSATZPLANUNG — V15.1 · NAVY & GOLD
// V15.1: Excel-Kopplung erweitert — liest/schreibt Rechnungs-Nr. („Rechnung /
// Ref."-Zeile je Kasten), Stammdaten-Extras (Geburtstag/Sprache/Notfallkontakt),
// Status-Alias „Ausfallschicht nicht bezahlt" wird als „unbezahlt" verstanden
// V15: Premium-Redesign in der Tiefe — Modals mit Navy-Hero & Gold-CTA (wie der
// Erst-Login), Login-Bildschirm pur & edel (Gradient-Marke, Glas-Karte), Seiten-
// leiste/Karten/KPI/Tabellen/Buttons/Eingaben/Toasts/Tabbar verfeinert, sanfte
// Übergänge, Gold-Fokusringe, Dark-Mode abgestimmt
// V14: Statistiker verwaltet KEINE Rechnungen mehr — Rechnungsausgang ist eine
// stille Datenbank in seinen Stammdaten (antwortet nur auf gültige Rechnungs-Nr.
// an einer Baustelle) · Baustellen-Karte = 3 Volets (⬇ Einnahmen | ⬆ Ausgaben mit
// echten Stundenlöhnen, chantierbezogenem Kraftstoff, Pauschalen | Gewinn/Verlust)
// Tag für Tag · Cash & Risiko entfernt · LN-Status je Chantier frei wählbar +
// MA-Benachrichtigung (in seiner Sprache) bei Annahme/Ablehnung · Sakra/Team
// anschreiben (auch bei abgelehnt) · Zertifikate je MA in den Stammdaten ·
// MA-Sprachwahl jederzeit im Kopfbereich
// V13: Baustelle-first Erlöse (Kasten-Rechnungsnr aus Excel/App, Register nur
// als Betragsquelle, manuelle Zuordnung mit Einsatzzeitraum, automatische
// Übertragung der Nr. auf alle betroffenen Kästen, pro-rata-Abzug je Chantier) ·
// Diagramm-Legenden & Achsenwerte · LN per WhatsApp/Excel + Sakra anschreiben ·
// Bestätigung manuell setzbar (WhatsApp) · Mitteilungen 2.0 (Suche, Themenfilter,
// Tagestrenner) · 6 Sprachen (DE/FR/EN/TR/PL/RO) überall · Premium-Willkommen ·
// Geburtstags-Gratulation · MA-Plan ohne Leertage · Startpunkt selbst pflegbar ·
// Demo mit Vollszenarien für alle Rollen
// V12: Rechnungsausgang-Register (bezahlt zählt) · Kostenmodell pauschal ·
// LN-Workflow + LN-Management · Statistik-Cockpit 2.0 · Mitarbeiter 2.0
// (Ist-Zeiten, Verfügbarkeit, Schwarzes Brett, Erst-Login, Sprachen) ·
// Dark-Mode & Schriftgröße · adaptive KPI-Kacheln · Sidebar-Fix
// V11: Status steuert Geld (Storniert=0 · Ausfall bezahlt/unbezahlt/
// offen), Rechnungen je A-NUMMER (verteilen sich automatisch auf die
// Einsätze), Gewinn-Cockpit pro Tag/MA/Funktion/Baustelle mit Selbst-
// kostensatz & Prognose, programmierbare Zuschläge (Nacht/So/Feiertag,
// Beginn & Prozent einstellbar) + MA-Verlauf & Monats-Abschluss,
// Kraftstoff-Verlauf + WhatsApp-Berichte an die Chefin + Budget,
// Material-Verlauf/Bestand/Rückgabe-Radar, Ruhezeit-Radar, Wochen-
// Abschluss, Broadcast, Nachfass, Schicht-Tausch, Nachweise (Qualis).
// V10.1: Rollen-Login (Rolle wählen → PIN), Themen-Mitteilungen je
// Rolle (Allgemein/Problem/Lohn/Kraftstoff/Material), Kraftstoff
// Hin+Rück & Parameter & Wochenplan daneben, Lohn-Monat (Kalender-
// monat, alle MA & Einsätze), Material mit Datum & Tages-Team-
// Nachricht, Kosten & Erlöse (Ausgaben/Rechnungen/Rentabilität je
// Funktion & Baustelle, Woche/Monat), Plan-an-alle-Button, MA-App
// responsive + Problem-Meldung, App-Datei mit eingebetteten Daten
// (Mitarbeiter brauchen kein Excel).
// Harmonisiert mit Logo & Excel (Blau #0060A8 / #004890).
// NEU in V10: Rollen-Zugriff für die Disposition (Master · Chefin ·
// Einsatzleiter · Statistiker · Kraftstoff · Lohnbüro · Material)
// mit PIN je Rolle (Stammdaten → ZUGRIFF), gefilterte Navigation,
// Anträge-Filter für Einsatzleiter (nur Urlaub/Krank), neue Ansichten
// Kraftstoff, Stundenlöhne & Material (bearbeitbar).
// Aus V9: Quartal-Konzept, Pausenformel, Doppelschicht auf
// "Gemeldet als", Treffpunkt & Ansprechpartner je Tag, Sakra-
// Hervorhebung, WhatsApp-Neutext, Verdienst-Schätzung, Monats- &
// Quartalsstatistik, Mitteilungen, Team-Chat, Lohnabrechnungen,
// Krankmeldung mit AU-Foto. Speicher-Keys kompatibel zu V5–V9.
// ================================================================

const LOGO="data:image/png;base64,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";

// ---------- Design Tokens (Logo-Blau) ----------

const DAYS=["Montag","Dienstag","Mittwoch","Donnerstag","Freitag","Samstag","Sonntag"];
const DAYS_S=["Mo","Di","Mi","Do","Fr","Sa","So"];
const FUNKTIONEN=["100 SiPO","150 SA","175 SA W","200 ARB","225 ARB W","250 BE","275 MO LF","300 SAS","325 BÜP","350 HBÜP","375 HIBa","ATWS-BED","HFE","Helfer FA","SA-UV","Koordinator"];
const STATUS=["","Erfolgreich","Ausfallschicht bezahlt","Ausfallschicht unbezahlt","Storniert","Problem"];
const MAT_STATUS=["","auf Baustelle","bei Mitarbeiter","im Lager","in Rückgabe","defekt"];

// ---------- Status-Wirkung (V11): Storniert & Ausfall steuern Lohn/Erlös/Kraftstoff ----------
function statusWirkung(st){st=clean(st);
  if(st==="Storniert")return{zaehlt:false,lohn:false,zuschl:false,fuel:false,pending:false,label:"Storniert"};
  if(st==="Ausfallschicht unbezahlt")return{zaehlt:false,lohn:false,zuschl:false,fuel:false,pending:false,label:"Ausfall · unbezahlt"};
  if(st==="Ausfallschicht bezahlt")return{zaehlt:true,lohn:true,zuschl:false,fuel:false,pending:false,label:"Ausfall · bezahlt"};
  if(st==="Ausfallschicht")return{zaehlt:false,lohn:false,zuschl:false,fuel:false,pending:true,label:"Ausfall · Entscheidung offen"};
  return{zaehlt:true,lohn:true,zuschl:true,fuel:true,pending:false,label:""};}

// ---------- Zuschläge (V11): frei programmierbare Regeln — Beginn/Ende/Prozent/Tage in den Einstellungen ----------
const ZUSCHLAG_DEF={regeln:[
 {id:"z-nacht",name:"Nachtzuschlag",proz:25,typ:"nacht",von:"22:00",bis:"06:00",tage:[],aktiv:true},
 {id:"z-so",name:"Sonntagszuschlag",proz:50,typ:"tag",von:"",bis:"",tage:[6],aktiv:true},
 {id:"z-fei",name:"Feiertagszuschlag",proz:125,typ:"feiertag",von:"",bis:"",tage:[],aktiv:true},
 {id:"z-sa",name:"Samstagszuschlag",proz:20,typ:"tag",von:"",bis:"",tage:[5],aktiv:false}],
 feiertage:["2026-01-01","2026-04-03","2026-04-06","2026-05-01","2026-05-14","2026-05-25","2026-10-03","2026-12-25","2026-12-26"]};
const ZUSCHLAG_TYP={nacht:"Zeitfenster (Nacht)",tag:"Wochentag(e)",feiertag:"Feiertage",immer:"Immer"};
function zuschlaegeFuer(sd,e,date,rate){
  const Z=(sd&&sd.zuschlaege)||ZUSCHLAG_DEF;
  if(!e.von||!e.bis||!rate||!e.net)return{list:[],sum:0};
  const a=parseHM(e.von),b0=parseHM(e.bis);
  if(a==null||b0==null)return{list:[],sum:0};
  let brut=b0-a;if(brut<=0)brut+=1440;
  const ratio=e.net/brut;
  const fey=new Set(Z.feiertage||[]);
  const base=revDate(date);
  const res=[];
  for(const r of (Z.regeln||[])){
    if(!r.aktiv||!(+r.proz))continue;
    const v=r.von?parseHM(r.von):null,b=r.bis?parseHM(r.bis):null;
    const inWin=(t)=>{if(v==null||b==null)return true;return v<=b?(t>=v&&t<b):(t>=v||t<b);};
    let m=0;
    for(let i=0;i<brut;i++){
      const t=(a+i)%1440;const off=Math.floor((a+i)/1440);
      let hit=false;
      if(r.typ==="nacht")hit=inWin(t);
      else{const d=base?new Date(base.getTime()+off*86400000):null;
        const wd=d?(d.getDay()+6)%7:0;
        if(r.typ==="tag")hit=!!d&&(r.tage||[]).includes(wd)&&inWin(t);
        else if(r.typ==="feiertag")hit=!!d&&fey.has(isoDay(d))&&inWin(t);
        else if(r.typ==="immer")hit=inWin(t);}
      if(hit)m++;}
    if(m>0){const h=m*ratio/60;res.push({name:r.name,proz:+r.proz,h,eur:h*rate*(+r.proz)/100});}}
  return{list:res,sum:res.reduce((s,x)=>s+x.eur,0)};}
function lohnVoll(sd,e,date,istRec){
  const w=e.wirk||statusWirkung(e.status);
  const id=maByName(sd,e.name)?.id;
  const rate=id?rateFor(sd,id,e.funktion):0;
  if(!w.lohn)return{rate,grund:0,zu:{list:[],sum:0},total:0,wirk:w,net:0,ist:false};
  let eff=e;let useIst=false;
  if(istRec&&istRec.st==="ok"&&istRec.von&&istRec.bis){
    const n=netMinutes(istRec.von,istRec.bis);
    if(n>0){eff={...e,von:istRec.von,bis:istRec.bis,net:n};useIst=true;}}
  const grund=eff.net/60*rate;
  const zu=w.zuschl?zuschlaegeFuer(sd,eff,date,rate):{list:[],sum:0};
  return{rate,grund,zu,total:grund+zu.sum,wirk:w,net:eff.net,ist:useIst};}

// ---------- Rollen & Zugriff Disposition (V10) ----------
const ROLLEN_DEF={chefin:"",einsatzleiter:"",statistiker:"",kraftstoff:"",lohn:"",material:"",lnb:""};
const DROLE_ORDER=["chefin","einsatzleiter","statistiker","lohn","kraftstoff","material","lnb"];
const DROLE_LABEL={master:"Administrator",chefin:"Geschäftsführung",einsatzleiter:"Einsatzleitung",statistiker:"Controlling",kraftstoff:"Fuhrpark & Kraftstoff",lohn:"Lohnbuchhaltung",material:"Materialwirtschaft",lnb:"LN-Management"};
const DROLE_IC={master:"👑",chefin:"💼",einsatzleiter:"🧭",statistiker:"📊",lohn:"💶",kraftstoff:"⛽",material:"📦",lnb:"✅"};
const DROLE_DESC={chefin:"voller Zugriff (wie Master)",einsatzleiter:"Cockpit · Planung · Bilanz · WhatsApp · Mitteilungen · Anträge (nur Urlaub/Krank/Tausch)",
  statistiker:"Statistik & Gewinn-Cockpit · Übersichten · Bilanz (Lesen)",kraftstoff:"nur Kraftstoff-Auswertung",
  lohn:"Lohnabrechnungen & Stundenlöhne",material:"nur Material je Woche",
  lnb:"Leistungsnachweise prüfen & verwalten"};
// Identité d'un accès Disposition (pour messagerie & Showroom) — clés par e-mail
function emLow(e){return String(e||"").trim().toLowerCase();}
function dpAvatarId(email){return "d:"+emLow(email);}       // clé photo réutilisant le mécanisme foto:
function dispoName(email,dispoProfiles,konten){
  const p=(dispoProfiles||{})[emLow(email)];
  if(p&&p.name)return p.name;
  const k=(konten||[]).find(x=>emLow(x.email)===emLow(email));
  return (k&&(DROLE_LABEL[k.drole]||k.email))||email||"—";}
function tsLabel(ts){try{const d=new Date(ts);const t=new Date();
  const sameDay=d.toDateString()===t.toDateString();
  const time=d.toLocaleTimeString("de-DE",{hour:"2-digit",minute:"2-digit"});
  return sameDay?time:d.toLocaleDateString("de-DE",{day:"2-digit",month:"2-digit"})+" "+time;}catch{return "";}}
const DISPO_ALLOW={
 master:["cockpit","monat","finanzen","plan","quartal","bilanz","fuel","material","ln","wa","msgs","antr","lohn","lohnmonat","loehne","speicher","stamm","konto","showroom"],
 chefin:["cockpit","monat","finanzen","plan","quartal","bilanz","fuel","material","ln","wa","msgs","antr","lohn","lohnmonat","loehne","speicher","stamm","konto","showroom"],
 einsatzleiter:["cockpit","plan","quartal","bilanz","wa","msgs","antr","konto","showroom"],
 statistiker:["monat","quartal","bilanz","finanzen","konto","showroom"],
 kraftstoff:["fuel","msgs","konto","showroom"],
 lohn:["lohnmonat","lohn","loehne","bilanz","monat","msgs","konto","showroom"],
 material:["material","msgs","konto","showroom"],
 lnb:["ln","speicher","msgs","konto","showroom"]};
const BILANZ_SECS={
 master:["01","02","03","04","05","06","07","08","09"],
 chefin:["01","02","03","04","05","06","07","08","09"],
 statistiker:["01","02","03","04","05","06","07","08","09"],
 einsatzleiter:["01","02","03","05","06","07","08","09"],
 lohn:["01","02","03","05","09"]};
// Pausenregel (konfigurierbar in Stammdaten): frei wählbare Stufen "ab X Std Arbeit -> Y Min Pause"
let PAUSENREGEL=[{h:5,min:30},{h:9,min:45},{h:10,min:60}];
const PAUSE_DEF=()=>[{h:5,min:30},{h:9,min:45},{h:10,min:60}];
const normPausen=(arr)=>(Array.isArray(arr)&&arr.length)?arr.map(r=>({h:+r.h||0,min:Math.max(0,Math.round(+r.min||0))})).filter(r=>r.h>0).sort((a,b)=>a.h-b.h):PAUSE_DEF();
function setPausenregel(rules){PAUSENREGEL=normPausen(rules);}
function pauseMinFor(grossMin){let p=0;const gh=grossMin/60;for(const r of PAUSENREGEL){if(gh>=r.h)p=r.min;}return p;}
const normSd=(sd)=>{const pr=normPausen(sd&&sd.pausenregel);setPausenregel(pr);
  return{...sd,rollen:{...ROLLEN_DEF,...((sd&&sd.rollen)||{})},
  mitarbeiter:(sd&&sd.mitarbeiter)||[],psa:(sd&&sd.psa)||{},loehne:(sd&&sd.loehne)||{},
  baustellenAdr:(sd&&sd.baustellenAdr)||{},
  verbrauch:(sd&&sd.verbrauch)||8,preis:(sd&&sd.preis)||2,
  zuschlaege:{regeln:(sd&&sd.zuschlaege&&sd.zuschlaege.regeln)||ZUSCHLAG_DEF.regeln.map(r=>({...r})),
    feiertage:(sd&&sd.zuschlaege&&sd.zuschlaege.feiertage)||[...ZUSCHLAG_DEF.feiertage]},
  chefTel:(sd&&sd.chefTel)||"",fuelBudget:(sd&&sd.fuelBudget)||0,zielStunden:(sd&&sd.zielStunden)||40,
  istToleranz:(sd&&sd.istToleranz)||15,urlaubTage:(sd&&sd.urlaubTage)||25,pausenregel:pr};};

// ---------- Mitteilungs-Themen je Rolle (V10.1) ----------
const TOPICS={allgemein:"Allgemein",problem:"Problem",lohn:"Lohn",kraftstoff:"Kraftstoff",material:"Material",ln:"LN"};
const TOPIC_C={allgemein:"#31598A",problem:"#8B1E1E",lohn:"#8F7434",kraftstoff:"#B45A1B",material:"#5B3E7A",ln:"#2F6B33"};
const ROLE_TOPICS={master:Object.keys(TOPICS),chefin:Object.keys(TOPICS),
 einsatzleiter:["allgemein","problem"],lohn:["lohn"],kraftstoff:["kraftstoff"],material:["material"],statistiker:[],lnb:["ln"]};
const msgTopic=(m)=>(m&&m.topic)||"allgemein";
const AUSGABE_TYPEN=["Schulung/Fortbildung","Kraftstoff","Verpflegung","Ausrüstung/PSA","Unterkunft","Lohn/Gehalt","Versicherung","Sonstiges"];
const FIN_DEF={rechnungen:[],ausgaben:[],margeZiel:20,matpreise:{},kostenmodell:[],reglinks:{},regZeit:{}};
const normFin=(f)=>({...FIN_DEF,...(f||{}),rechnungen:(f&&f.rechnungen)||[],ausgaben:(f&&f.ausgaben)||[],
  matpreise:(f&&f.matpreise)||{},kostenmodell:(f&&f.kostenmodell)||[],reglinks:(f&&f.reglinks)||{},regZeit:(f&&f.regZeit)||{}});
const KM_EINHEIT={h:"€/Stunde",tag:"€/Einsatztag",monat_ma:"€/Monat je MA",jahr_ma:"€/Jahr je MA",auto_tag:"€/Auto-Einsatztag"};
const KM_KAT=["Ausbildung/Fortbildung","PSA/Kleidung","Schuhe","Sicherheitsausrüstung","Verpflegung","Fahrzeug (Leasing/Vers./Steuer)","Handy/Funk","Sonstiges"];
const isSakraFn=(fn)=>{const s=" "+String(fn||"").toUpperCase()+" ";return s.includes("SA-UV")||(/\sSA[\s-]/.test(s)&&!s.includes("SAS"));};
const MONATE=["Jan","Feb","Mär","Apr","Mai","Jun","Jul","Aug","Sep","Okt","Nov","Dez"];

// ---------- PSA & Sicherheit ----------
const PSA_BASE=["Warnkleidung EN ISO 20471 Kl. 3","S3-Sicherheitsschuhe","Ausweis / Qualifikationsnachweis","Wasser & geladenes Telefon"];
const PSA={"100 SiPO":[...PSA_BASE,"Schutzhelm","Rottenwarnhorn / Signalmittel","Funkgerät (geladen, geprüft)","Warnflaggen"],
"150 SA":[...PSA_BASE,"Schutzhelm","Funkgerät","Sicherungsplan (aktuell)","Dokumentationsunterlagen"],
"175 SA W":[...PSA_BASE,"Schutzhelm","Funkgerät","Sicherungsplan (aktuell)","Wetterschutz"],
"200 ARB":[...PSA_BASE,"Schutzhelm","Schutzhandschuhe","Gehörschutz"],
"250 BE":[...PSA_BASE,"Schutzhelm","Funkgerät"],
"300 SAS":[...PSA_BASE,"Schutzhelm","Selbstsicherungs-Ausrüstung geprüft"],
"325 BÜP":[...PSA_BASE,"Signalflagge / Warnhorn","Handlampe (Dämmerung/Nacht)","Warnweste zusätzlich sichtbar"],
"375 HIBa":[...PSA_BASE,"Schutzhelm","Schutzhandschuhe"]};
const SAFE_BASE=["Sicherheit geht vor Pünktlichkeit — im Zweifel Arbeit einstellen und melden","0,0 ‰ — kein Alkohol, keine Drogen","Ausgeruht zur Schicht erscheinen","Fluchtweg VOR Arbeitsbeginn festlegen"];
const SAFE={"100 SiPO":["Gleisbereich nur mit Freigabe betreten","Ständiger Sichtkontakt zur Rotte","Warnsignal rechtzeitig, deutlich, wiederholt",...SAFE_BASE],
"150 SA":["Sicherungsplan vor Schichtbeginn prüfen","Einweisung aller Kräfte dokumentieren","Kommunikationskette testen",...SAFE_BASE],
"175 SA W":["Sicherungsplan prüfen","Wetterlage laufend beobachten",...SAFE_BASE],
"200 ARB":["Nur im gesicherten Bereich arbeiten","Werkzeuge sichern",...SAFE_BASE],
"300 SAS":["Selbstsicherung: nie allein im Gefahrenbereich","Fahrzeugannäherung aktiv beobachten",...SAFE_BASE],
"325 BÜP":["BÜ erst nach Bestätigung sichern","Straßenverkehr durchgehend im Blick","Technikausfall sofort melden",...SAFE_BASE],
"375 HIBa":["Anweisungen der Aufsicht strikt folgen",...SAFE_BASE]};
function psaFor(sd,fn){const c=sd&&sd.psa&&sd.psa[fn];if(c&&c.k&&c.k.length)return c.k;return PSA[fn]||PSA_BASE;}
function safeFor(sd,fn){const c=sd&&sd.psa&&sd.psa[fn];if(c&&c.s&&c.s.length)return c.s;return SAFE[fn]||SAFE_BASE;}

// ---------- Helpers ----------
const clean=(x)=>String(x??"").replace(/\s+/g," ").trim();
const isX=(x)=>["x","X","1","ja","JA","Ja","✓"].includes(clean(x));
const euro=(n)=>`${Number(n||0).toFixed(2).replace(".",",")} €`;
const parseHM=(s)=>{const m=/^(\d{1,2})[:.](\d{2})/.exec(clean(s));return m?(+m[1])*60+(+m[2]):null;};
function splitUhrzeit(u){const m=/^(\d{1,2}[:.]\d{2})\s*[-–]\s*(\d{1,2}[:.]\d{2})/.exec(clean(u));return m?[m[1].replace(".",":"),m[2].replace(".",":")]:[null,null];}
// Pause = konfigurierbar via Stammdaten (PAUSENREGEL). Standard: ab 5h→30, ab 9h→45, ab 10h→60.
function netMinutes(von,bis){const a=parseHM(von),b=parseHM(bis);if(a==null||b==null)return 0;
  let d=b-a;if(d<=0)d+=1440;
  return Math.max(0,d-pauseMinFor(d));}
const fmtH=(min)=>`${Math.floor((min||0)/60)}:${String((min||0)%60).padStart(2,"0")}`;
const initials=(n)=>clean(n).split(" ").filter(Boolean).map(w=>w[0]).join("").slice(0,2).toUpperCase();
function isoWeek(d){const t=new Date(d);t.setHours(0,0,0,0);t.setDate(t.getDate()+3-((t.getDay()+6)%7));const w1=new Date(t.getFullYear(),0,4);return 1+Math.round(((t-w1)/86400000-3+((w1.getDay()+6)%7))/7);}
function excelDate(n){return new Date(Math.round((n-25569)*86400*1000));}
function dateLabel(d){return d instanceof Date&&!isNaN(d)?`${String(d.getDate()).padStart(2,"0")}.${String(d.getMonth()+1).padStart(2,"0")}.${String(d.getFullYear()).slice(2)}`:"";}
function isoDay(d){return d instanceof Date?`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`:"";}
function weekTagFor(mon){const e=new Date(mon.getTime()+6*86400000);return `${dateLabel(mon).slice(0,5)}-${dateLabel(e)}`;}
function weekLabel(w){const m=revDate(w.monday);return `KW ${m?String(isoWeek(m)).padStart(2,"0"):"?"} · ${w.tag}`;}
function normTel(t){let s=String(t||"").replace(/[+\s\-./()]/g,"");if(!s)return"";if(s.startsWith("00"))s=s.slice(2);else if(s.startsWith("0"))s="49"+s.slice(1);return s;}
function waLink(tel,msg){return tel?`https://wa.me/${tel}?text=${encodeURIComponent(msg)}`:`https://wa.me/?text=${encodeURIComponent(msg)}`;}
function downloadText(fn,text,type="text/plain"){const b=new Blob([text],{type});const a=document.createElement("a");a.href=URL.createObjectURL(b);a.download=fn;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),500);}
function slug(s){return clean(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");}
function dayDate(mon,tag){const m=revDate(mon);if(!m)return null;const d=new Date(m);d.setDate(d.getDate()+tag);return d;}
function revDate(x){if(x instanceof Date)return x;if(typeof x==="string"){const d=new Date(x);return isNaN(d)?null:d;}return null;}
const uid=()=>Math.random().toString(36).slice(2,9);
const today0=()=>{const t=new Date();t.setHours(0,0,0,0);return t;};
const monthKey=(d)=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}`;
const monthLabel=(mk)=>{const[y,m]=mk.split("-").map(Number);return new Date(y,m-1,1).toLocaleDateString("de-DE",{month:"long",year:"numeric"});};
function quartalLabel(data){if(!data?.weeks?.length)return"";
  const set=new Set();
  data.weeks.forEach(w=>{const m=revDate(w.monday);if(!m)return;
    set.add(m.getMonth()+"|"+m.getFullYear());
    const e=new Date(m);e.setDate(e.getDate()+6);set.add(e.getMonth()+"|"+e.getFullYear());});
  const arr=[...set].map(s=>s.split("|").map(Number)).sort((a,b)=>a[1]-b[1]||a[0]-b[0]);
  if(!arr.length)return"";const f=arr[0],l=arr[arr.length-1];
  return (f[0]===l[0]&&f[1]===l[1])?`${MONATE[f[0]]} ${f[1]}`:`${MONATE[f[0]]}–${MONATE[l[0]]} ${l[1]}`;}
const maByName=(sd,name)=>sd.mitarbeiter.find(m=>m.name===name);
function rateFor(sd,maId,fn){const l=sd.loehne?.[maId];if(!l)return 0;
  const v=l[fn]!=null&&l[fn]!==""?l[fn]:l.std;return Number(v||0);}

// ---------- Storage (Team via window.storage / Lokal) ----------
const HAS_WS=typeof window!=="undefined"&&!!window.storage;
const MEM={};
// Mode DÉMO : tout se passe en mémoire — aucune lecture/écriture vers Supabase.
let DEMO=false;
function setDemo(v){DEMO=v;}
async function sGet(key,fb){
  if(DEMO)return MEM[key]!==undefined?MEM[key]:fb;
  if(HAS_WS){try{const r=await window.storage.get(key,true);return r&&r.value!=null?JSON.parse(r.value):fb;}catch{return fb;}}
  try{const v=localStorage.getItem(key);return v!=null?JSON.parse(v):fb;}catch{return MEM[key]??fb;}}
async function sSet(key,val){MEM[key]=val;
  if(DEMO)return;
  if(HAS_WS){try{await window.storage.set(key,JSON.stringify(val),true);}catch(e){console.error("storage",e);}return;}
  try{localStorage.setItem(key,JSON.stringify(val));}catch{}}
const MODE=HAS_WS?"team":"lokal";

// ---------- Geo: Distanz Startpunkt → Baustelle (OpenStreetMap) ----------
const GEO={};let GEO_LAST=0;
async function geoPause(){const w=Math.max(0,GEO_LAST+1100-Date.now());
  if(w)await new Promise(r=>setTimeout(r,w));GEO_LAST=Date.now();}
// Adresse « ferroviaire » vague → ne garde que le lieu (ville) pour un géocodage de repli
function simplifyAddr(s){return clean(s)
  .replace(/\b(Bahnübergang|Hauptbahnhof|Güterbahnhof|Rangierbahnhof|Bahnbetriebswerk|Hafenbahn|Stellwerk|Bahnhof|Haltepunkt|BÜ|Hbf|Gbf|Rbf|Bf|Bw)\b\.?/gi," ")
  .replace(/\bGleis\s*\d+\w*/gi," ").replace(/\bkm\s*[\d.,]+/gi," ")
  .replace(/[·,]+/g," ").replace(/\s{2,}/g," ").trim();}
async function geocode(q){q=clean(q);if(!q)return null;
  const key="geo:"+slug(q);
  if(GEO[key]!==undefined)return GEO[key];
  const st=await sGet(key,undefined);
  if(st!==undefined&&st!==null){GEO[key]=st;return st;}
  let p=null;
  try{await geoPause();
    const r=await fetch("https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=de&q="+encodeURIComponent(q));
    const j=await r.json();if(j&&j[0])p={lat:+j[0].lat,lon:+j[0].lon};}catch(e){}
  if(!p){try{
    const r=await fetch("https://photon.komoot.io/api/?limit=1&lang=de&q="+encodeURIComponent(q));
    const j=await r.json();const f=j.features&&j.features[0];
    if(f)p={lat:f.geometry.coordinates[1],lon:f.geometry.coordinates[0]};}catch(e){}}
  if(!p){const simp=simplifyAddr(q);
    if(simp&&simp.toLowerCase()!==q.toLowerCase()){try{await geoPause();
      const r=await fetch("https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=de&q="+encodeURIComponent(simp));
      const j=await r.json();if(j&&j[0])p={lat:+j[0].lat,lon:+j[0].lon};}catch(e){}}}
  GEO[key]=p;if(p)sSet(key,p);
  return p;}
function hav(a,b){const R=6371,t=x=>x*Math.PI/180;
  const dA=t(b.lat-a.lat),dO=t(b.lon-a.lon);
  const h=Math.sin(dA/2)**2+Math.cos(t(a.lat))*Math.cos(t(b.lat))*Math.sin(dO/2)**2;
  return 2*R*Math.asin(Math.sqrt(h));}
async function routeKm(a,b){
  const key=`route:${a.lat.toFixed(4)},${a.lon.toFixed(4)}_${b.lat.toFixed(4)},${b.lon.toFixed(4)}`;
  if(GEO[key]!==undefined)return GEO[key];
  const st=await sGet(key,undefined);
  if(st!==undefined&&st!==null){GEO[key]=st;return st;}
  let km=null;
  try{const r=await fetch(`https://router.project-osrm.org/route/v1/driving/${a.lon},${a.lat};${b.lon},${b.lat}?overview=false`);
    const j=await r.json();if(j.routes&&j.routes[0])km=Math.round(j.routes[0].distance/100)/10;}catch(e){}
  if(km==null)km=Math.round(hav(a,b)*1.3*10)/10;
  GEO[key]=km;sSet(key,km);
  return km;}
async function distanceKm(start,ziel){
  const A=await geocode(start);if(!A)return null;
  const B=await geocode(ziel);if(!B)return null;
  return routeKm(A,B);}

// ---------- Dateien (Fotos, AU, Lohnabrechnungen) ----------
function readDataUrl(file){return new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=rej;r.readAsDataURL(file);});}
async function compressImage(file,max=1600,q=0.82){const url=await readDataUrl(file);
  const img=await new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=rej;i.src=url;});
  const sc=Math.min(1,max/Math.max(img.width,img.height));
  const c=document.createElement("canvas");c.width=Math.max(1,Math.round(img.width*sc));c.height=Math.max(1,Math.round(img.height*sc));
  c.getContext("2d").drawImage(img,0,0,c.width,c.height);
  return c.toDataURL("image/jpeg",q);}
async function prepFile(file,max=1600){
  let data=file.type&&file.type.startsWith("image/")?await compressImage(file,max):await readDataUrl(file);
  if(data.length>3400000)throw new Error("Datei zu groß (max. ~2,5 MB)");
  return{name:file.name,type:file.type||"application/octet-stream",data};}
async function saveFile(id,f){await sSet("file:"+id,f);}
async function getFile(id){return await sGet("file:"+id,null);}
function downloadDataUrl(name,dataUrl){const a=document.createElement("a");a.href=dataUrl;a.download=name||"datei";document.body.appendChild(a);a.click();a.remove();}

// ---------- App-Datei mit eingebetteten Daten (Mitarbeiter brauchen kein Excel) ----------
function exportSeedApp(data,hinweise,toast){
  try{
    const seed={weeks:data.weeks.map(packWeek),
      stammdaten:{...data.stammdaten,dispoPin:"x"+Math.random().toString(36).slice(2,10),rollen:{...ROLLEN_DEF}},
      hinweise:hinweise||{}};
    const doc=document.documentElement.cloneNode(true);
    const root=doc.querySelector("#root");
    if(root)root.innerHTML='<div id="boot0">Josan Einsatzplanung wird geladen …</div>';
    doc.querySelectorAll("script[data-seed]").forEach(s=>s.remove());
    const s=document.createElement("script");s.setAttribute("data-seed","1");
    s.textContent="window.__SEED__="+JSON.stringify(seed).replace(/<\/script/gi,"<\\/script")+";";
    const babel=doc.querySelector('script[type="text/babel"]');
    if(!babel)throw new Error("Quelltext nicht gefunden");
    babel.parentNode.insertBefore(s,babel);
    downloadText(`Josan_App_mit_Daten_${new Date().toISOString().slice(0,10)}.html`,"<!DOCTYPE html>\n"+doc.outerHTML,"text/html");
    toast&&toast(tt("App-Datei mit eingebetteten Daten erzeugt — an die Mitarbeiter weitergeben"));
  }catch(e){toast&&toast("Export fehlgeschlagen: "+e.message,"err");}}

// ---------- Wochen-Serialisierung ----------
function packWeek(w){return {tag:w.tag,monday:revDate(w.monday)?.toISOString()||null,
  blocks:w.blocks.map(b=>({a:b.addr||"",rn:b.rechnr||"",t:b.titles,
    d:b.days.map(D=>[D.uhrzeit,D.kunde,D.anr,D.ln,D.lo,D.re,D.status,D.kritisch,D.tp||"",D.ap||""]),
    p:b.pers.map(p=>p.perDay.map(x=>[x.funktion,x.gemeldet,x.abgerechnet,x.auto])),
    m:b.mat.map(m=>[m.tag,m.name,m.menge,m.status,m.standort])}))};}
function unpackWeek(x){return {tag:x.tag,monday:x.monday,
  blocks:(x.blocks||[]).map(b=>({addr:b.a||"",rechnr:b.rn||"",titles:b.t||Array(7).fill(""),
    days:(b.d||[]).map(a=>({uhrzeit:a[0]||"",kunde:a[1]||"",anr:a[2]||"",ln:a[3]||"",lo:a[4]||"",re:a[5]||"",status:a[6]||"",kritisch:a[7]||"",tp:a[8]||"",ap:a[9]||""})),
    pers:(b.p||[]).map(r=>({perDay:r.map(x=>({funktion:x[0]||"",gemeldet:x[1]||"",abgerechnet:x[2]||"",auto:x[3]||""}))})),
    mat:(b.m||[]).map(a=>({tag:a[0],name:a[1],menge:a[2],status:a[3],standort:a[4]}))}))};}
function emptyBlock(){return {addr:"",rechnr:"",titles:Array(7).fill(""),
  days:Array(7).fill(null).map(()=>({uhrzeit:"",kunde:"",anr:"",ln:"",lo:"",re:"",status:"",kritisch:"",tp:"",ap:""})),pers:[],mat:[]};}

// ---------- Excel Import (liest auch A=Ansprechpartner, R=Treffpunkt) ----------
const cellV=(ws,a)=>ws[a]?(ws[a].v??ws[a].w??""):"";
const addr=(c,r)=>XLSX.utils.encode_cell({c:c-1,r:r-1});
const vv=(ws,c,r)=>clean(cellV(ws,addr(c,r)));
function sheetMaxRow(ws){const ref=ws["!ref"];if(!ref)return 520;return XLSX.utils.decode_range(ref).e.r+1;}
function pickVal(ws,b,r,label){
  let v=vv(ws,b+4,r);if(v&&v!==label)return v;
  for(let o=0;o<=8;o++){const x=vv(ws,b+o,r);if(x&&x!==label)return x;}
  return "";}
function parseWorkbook(wb){
  const weeks=[];let stammdaten={mitarbeiter:[],verbrauch:8,preis:2,dispoPin:"2026",loehne:{},psa:{},rollen:{...ROLLEN_DEF}};
  const sd=wb.Sheets["Stammdaten"];
  if(sd){for(let r=4;r<=220;r++){const name=clean(cellV(sd,`H${r}`));
    if(name){const tel=normTel(cellV(sd,`J${r}`));
      const gebRaw=cellV(sd,`T${r}`);
      const geb=gebRaw instanceof Date?isoDay(gebRaw):(typeof gebRaw==="number"?isoDay(excelDate(gebRaw)):clean(gebRaw));
      stammdaten.mitarbeiter.push({id:slug(name),name,start:clean(cellV(sd,`I${r}`)),tel,pin:tel.slice(-4)||"0000",
        geburtstag:geb||"",sprache:clean(cellV(sd,`U${r}`)).toLowerCase()||"de",
        notfallName:clean(cellV(sd,`V${r}`)),notfallTel:normTel(cellV(sd,`W${r}`))});}}
    const v=Number(cellV(sd,"S7")),p=Number(cellV(sd,"S8"));if(v)stammdaten.verbrauch=v;if(p)stammdaten.preis=p;}
  const names=wb.SheetNames.filter(n=>/^\d\d\.\d\d-\d\d\.\d\d\.\d\d$/.test(n));
  for(const wn of names){const ws=wb.Sheets[wn];
    let monday=cellV(ws,"C4");if(typeof monday==="number")monday=excelDate(monday);
    if(!(monday instanceof Date)||isNaN(monday)){const m=/^(\d\d)\.(\d\d)-\d\d\.\d\d\.(\d\d)$/.exec(wn);monday=m?new Date(2000+ +m[3],+m[2]-1,+m[1]):null;}
    const blocks=[];let cur=null;const maxRow=Math.max(520,sheetMaxRow(ws));
    for(let r=1;r<=maxRow;r++){const mk=clean(cellV(ws,`A${r}`));
      if(mk==="T"){if(cur)blocks.push(cur);cur=emptyBlock();
        for(let d=0;d<7;d++)cur.titles[d]=vv(ws,2+d*9,r);}
      else if(cur&&mk==="D"){for(let d=0;d<7;d++){const b=2+d*9,D=cur.days[d];
        D.ln=vv(ws,b+1,r);D.lo=vv(ws,b+2,r);D.re=vv(ws,b+3,r);D.uhrzeit=vv(ws,b+4,r);D.kunde=vv(ws,b+5,r);D.anr=vv(ws,b+6,r);}}
      else if(cur&&mk==="P"){const row={perDay:[]};
        for(let d=0;d<7;d++){const b=2+d*9;row.perDay.push({funktion:vv(ws,b,r),gemeldet:vv(ws,b+4,r),abgerechnet:vv(ws,b+5,r),auto:vv(ws,b+7,r)});}
        cur.pers.push(row);}
      else if(cur&&mk==="A"){for(let d=0;d<7;d++){const b=2+d*9;cur.days[d].ap=pickVal(ws,b,r,"Ansprechpartner");}}
      else if(cur&&mk==="R"){for(let d=0;d<7;d++){const b=2+d*9;cur.days[d].tp=pickVal(ws,b,r,"Treffpunkt");}}
      else if(cur&&mk==="M"){for(let d=0;d<7;d++){const b=2+d*9;const nm=vv(ws,b,r);
        if(nm)cur.mat.push({tag:d,name:nm,menge:vv(ws,b+1,r),status:vv(ws,b+4,r),standort:vv(ws,b+5,r)});}}
      else if(cur&&mk==="G"){for(let d=0;d<7;d++){const b=2+d*9;const rv=pickVal(ws,b,r,"Rechnung / Ref.");
        if(rv&&!cur.rechnr)cur.rechnr=clean(rv);}}
      else if(cur&&mk==="S"){for(let d=0;d<7;d++){const b=2+d*9;
        let st=clean(vv(ws,b+4,r));
        if(/^ausfallschicht\s+nicht\s+bezahlt$/i.test(st))st="Ausfallschicht unbezahlt";
        cur.days[d].status=st;cur.days[d].kritisch=vv(ws,b+6,r);}}
      else if(mk==="■")break;}
    if(cur)blocks.push(cur);
    weeks.push({tag:wn,monday:monday?monday.toISOString():null,blocks});}
  weeks.sort((a,b)=>String(a.monday||"").localeCompare(String(b.monday||"")));
  return{weeks,stammdaten};}

// ---------- Excel Export (mit A/R-Zeilen, roundtrip-fähig) ----------
function exportWorkbook(data){
  const wb=XLSX.utils.book_new();
  const sd={};const set=(a,v)=>{sd[a]={v,t:typeof v==="number"?"n":"s"};};
  set("H3","MITARBEITER");set("I3","STARTPUNKT");set("J3","TELEFON");set("S7",data.stammdaten.verbrauch);set("S8",data.stammdaten.preis);
  set("T3","GEBURTSTAG");set("U3","SPRACHE");set("V3","NOTFALLKONTAKT NAME");set("W3","NOTFALLKONTAKT TEL");
  data.stammdaten.mitarbeiter.forEach((m,i)=>{set(`H${4+i}`,m.name);set(`I${4+i}`,m.start||"");set(`J${4+i}`,m.tel||"");
    set(`T${4+i}`,m.geburtstag||"");set(`U${4+i}`,m.sprache||"");set(`V${4+i}`,m.notfallName||"");set(`W${4+i}`,m.notfallTel||"");});
  sd["!ref"]=`A1:W${Math.max(10,4+data.stammdaten.mitarbeiter.length)}`;
  XLSX.utils.book_append_sheet(wb,sd,"Stammdaten");
  data.weeks.forEach(w=>{const ws={};const S=(a,v)=>{if(v!==""&&v!=null)ws[a]={v,t:typeof v==="number"?"n":"s"};};
    const m=revDate(w.monday);if(m){ws["C4"]={v:m,t:"d",z:"dd.mm.yyyy"};}
    let r=36;
    w.blocks.forEach(b=>{
      S(`A${r}`,"T");for(let d=0;d<7;d++)S(addr(2+d*9,r),b.titles[d]);r++;
      S(`A${r}`,"D");for(let d=0;d<7;d++){const D=b.days[d],c=2+d*9;
        S(addr(c+1,r),D.ln);S(addr(c+2,r),D.lo);S(addr(c+3,r),D.re);S(addr(c+4,r),D.uhrzeit);S(addr(c+5,r),D.kunde);S(addr(c+6,r),D.anr);}r++;
      S(`A${r}`,"F");r++;
      b.pers.forEach(p=>{S(`A${r}`,"P");for(let d=0;d<7;d++){const x=p.perDay[d],c=2+d*9;
        S(addr(c,r),x.funktion);S(addr(c+4,r),x.gemeldet);S(addr(c+5,r),x.abgerechnet);S(addr(c+7,r),x.auto);}r++;});
      S(`A${r}`,"A");S(addr(2,r),"Ansprechpartner");
      for(let d=0;d<7;d++){const D=b.days[d];if(D.ap)S(addr(2+d*9+4,r),D.ap);}r++;
      S(`A${r}`,"R");S(addr(2,r),"Treffpunkt");
      for(let d=0;d<7;d++){const D=b.days[d];if(D.tp)S(addr(2+d*9+4,r),D.tp);}r++;
      if(b.mat.length){S(`A${r}`,"MK");r++;
        b.mat.forEach(mt=>{S(`A${r}`,"M");const c=2+mt.tag*9;S(addr(c,r),mt.name);S(addr(c+1,r),mt.menge);S(addr(c+4,r),mt.status);S(addr(c+5,r),mt.standort);r++;});}
      S(`A${r}`,"G");S(addr(2,r),"Rechnung / Ref.");
      if(clean(b.rechnr||""))for(let d=0;d<7;d++){const D=b.days[d];
        if(D.uhrzeit||D.kunde||D.anr)S(addr(2+d*9+4,r),clean(b.rechnr));}r++;
      S(`A${r}`,"S");for(let d=0;d<7;d++){const D=b.days[d],c=2+d*9;S(addr(c+4,r),D.status);S(addr(c+6,r),D.kritisch);}r++;
      r++;});
    S(`A${r}`,"■");ws["!ref"]=`A1:BL${r+2}`;
    XLSX.utils.book_append_sheet(wb,ws,w.tag.slice(0,31));});
  const flat=data.weeks.flatMap(w=>weekEinsaetze(w).map(e=>({KW:revDate(w.monday)?isoWeek(revDate(w.monday)):"",Woche:w.tag,
    Tag:DAYS_S[e.tag],Gemeldet:e.gm,Abgerechnet:e.ab,Funktion:e.funktion,Baustelle:e.baustelle,Uhrzeit:e.uhrzeit,
    Treffpunkt:e.tp,Ansprechpartner:e.ap,Kunde:e.kunde,ANr:e.anr,NettoH:fmtH(e.net),Status:e.status})));
  XLSX.utils.book_append_sheet(wb,XLSX.utils.json_to_sheet(flat),"Einsätze flach");
  XLSX.writeFile(wb,`Josan_Einsatzplanung_${new Date().toISOString().slice(0,10)}.xlsx`);}

// ---------- Flatten & Compute (Name = ABGERECHNET ALS ueberall - Ausnahme: Doppelschicht = GEMELDET ALS) ----------
function weekEinsaetze(week){const out=[];if(!week)return out;
  week.blocks.forEach((b,bi)=>{for(let d=0;d<7;d++){const D=b.days[d];
    if(!(D.uhrzeit||D.kunde||D.anr||b.titles[d]))continue;
    const[von,bis]=splitUhrzeit(D.uhrzeit);
    b.pers.forEach((p,pi)=>{const pd=p.perDay[d];
      const gm=clean(pd.gemeldet),ab=clean(pd.abgerechnet);
      const name=ab||gm;if(!name)return;
      out.push({id:`${week.tag}_${bi}_${d}_${pi}`,tag:d,name,gm,ab,funktion:pd.funktion,von,bis,
        net:(von&&bis)?netMinutes(von,bis):0,baustelle:(b.titles[d]||b.titles.find(Boolean)||"—"),
        kunde:D.kunde,anr:clean(D.anr),tp:D.tp||"",ap:D.ap||"",auto:isX(pd.auto),ln:isX(D.ln),lo:isX(D.lo),re:isX(D.re),
        status:D.status,kritisch:clean(D.kritisch).toUpperCase()==="JA",block:bi,pi,uhrzeit:D.uhrzeit,
        wirk:statusWirkung(D.status)});});}});
  return out;}
function blockDays(week){const out=[];if(!week)return out;
  week.blocks.forEach((b,bi)=>{for(let d=0;d<7;d++){const D=b.days[d];
    if(D.uhrzeit||D.kunde||D.anr)out.push({tag:d,name:(b.titles[d]||b.titles.find(Boolean)||"—"),
      uhrzeit:D.uhrzeit,kunde:D.kunde,anr:D.anr,ln:isX(D.ln),lo:isX(D.lo),re:isX(D.re),
      status:D.status,kritisch:clean(D.kritisch).toUpperCase()==="JA",block:bi});}});return out;}
function computeWeek(week,nameOf){const E0=weekEinsaetze(week),BD=blockDays(week);const perMA={},perFn={},status={};
  const nm=nameOf||((e)=>e.name); // Standard: Gemeldet-first · Wochenbilanz-Tabellen: Abgerechnet-first (Ausnahme Doppelschicht)
  const E=E0.filter(e=>e.wirk.zaehlt); // Storniert / Ausfall unbezahlt / Ausfall offen zählen nirgends
  E.forEach(e=>{const n=nm(e);perMA[n]=perMA[n]||{count:0,net:0,fns:new Set()};perMA[n].count++;perMA[n].net+=e.net;
    if(e.funktion){perMA[n].fns.add(e.funktion);perFn[e.funktion]=perFn[e.funktion]||{count:0,net:0};perFn[e.funktion].count++;perFn[e.funktion].net+=e.net;}});
  BD.forEach(b=>{if(b.status)status[b.status]=(status[b.status]||0)+1;});
  const dk={};E.forEach(e=>{if(!e.gm)return;const k=`${e.gm}|${e.tag}`;(dk[k]=dk[k]||[]).push(e);});
  const doppel=Object.entries(dk).filter(([,l])=>l.length>1).map(([k,list])=>({name:k.split("|")[0],tag:+k.split("|")[1],list}));
  const pend=BD.filter(b=>statusWirkung(b.status).pending);
  return{schichten:E.length,net:E.reduce((s,e)=>s+e.net,0),bstTage:BD.length,maCount:new Set(E.map(e=>nm(e))).size,
    perMA,perFn,status,kritisch:BD.filter(b=>b.kritisch).length,oLN:BD.filter(b=>!b.ln).length,oRE:BD.filter(b=>!b.re).length,doppel,pend};}
function allEinsaetze(data){return data.weeks.flatMap((w,wi)=>weekEinsaetze(w).map(e=>({...e,wi,monday:w.monday})));}
function weekIndexForDate(data,date){const t=date.getTime();
  return data.weeks.findIndex(w=>{const m=revDate(w.monday);if(!m)return false;
    return t>=m.getTime()&&t<m.getTime()+7*86400000;});}
// ---------- Geld-Motor (V12): Register (eingegangenes Netto) + A-Nummer + Rechnungs-Nr am Kasten ----------
// Statut « storniert » d'une facture Rechnungsausgang : racine « storn » (storniert, storno, stornierung…), insensible à la casse.
const isRegStorno=(s)=>String(s||"").toLowerCase().startsWith("storn");
// Nom de Baustelle normalisé (trim + minuscules + espaces compactés) pour l'appariement facture ↔ chantier
const nrmBst=(s)=>String(s==null?"":s).trim().toLowerCase().replace(/\s+/g," ");
function parseZeitraum(v){
  if(v instanceof Date)return{von:v,bis:v};
  const s=clean(v);if(!s)return{von:null,bis:null};
  const m=/^(\d{1,2})\.(\d{1,2})\.(\d{4})\s*[-\u2013]\s*(\d{1,2})\.(\d{1,2})\.(\d{4})$/.exec(s);
  if(m)return{von:new Date(+m[3],+m[2]-1,+m[1]),bis:new Date(+m[6],+m[5]-1,+m[4])};
  const m1=/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/.exec(s);
  if(m1){const d=new Date(+m1[3],+m1[2]-1,+m1[1]);return{von:d,bis:d};}
  const d=revDate(s);return d?{von:d,bis:d}:{von:null,bis:null};}
function parseRegister(wb){
  const rows=[];const seen=new Set();
  wb.SheetNames.forEach(sn=>{const ws=wb.Sheets[sn];if(!ws||!ws["!ref"])return;
    const R=XLSX.utils.decode_range(ws["!ref"]);
    let hr=-1;const map={};
    for(let r=0;r<=Math.min(R.e.r,25);r++){
      const rowVals={};
      for(let c=0;c<=Math.min(R.e.c,40);c++){const cell=ws[XLSX.utils.encode_cell({r,c})];
        if(cell&&cell.v!=null)rowVals[clean(String(cell.v)).toLowerCase()]=c;}
      if(rowVals["nummer"]!=null&&rowVals["netto"]!=null&&(rowVals["baustelle"]!=null||rowVals["objekt"]!=null)){
        hr=r;Object.assign(map,rowVals);break;}}
    if(hr<0)return;
    for(let r=hr+1;r<=R.e.r;r++){
      const g=(name)=>{const c=map[name];if(c==null)return null;
        const cell=ws[XLSX.utils.encode_cell({r,c})];return cell?(cell.v??null):null;};
      const nr=clean(String(g("nummer")??""));
      if(!nr||nr==="Nummer"||seen.has(nr))continue;
      const netto=+g("netto")||0;
      const bst=clean(String(g("baustelle")??""));
      if(!netto&&!bst)continue;
      const brutto=+g("brutto")||0;
      const eingB=+g("eingegangenes brutto")||0;
      const status=clean(String(g("status")??"")).toLowerCase();
      const eingNetto=brutto>0?Math.round(eingB*netto/brutto*100)/100:(status.startsWith("bez")?netto:0);
      const z=parseZeitraum(g("leistungszeitraum"));
      const dd=(v)=>{const d=v instanceof Date?v:revDate(v);return d&&!isNaN(d)?d.toISOString():null;};
      seen.add(nr);
      rows.push({nr,anr:clean(String(g("objekt")??"")),von:z.von?z.von.toISOString():null,bis:z.bis?z.bis.toISOString():null,
        netto,brutto,eingB,eingNetto,offen:+g("offen")||0,status,
        kunde:clean(String(g("kunde")??"")),baustelle:bst,
        datum:dd(g("datum")),faellig:dd(g("fälligkeit")),jahr:+g("jahr")||null,blatt:sn});}});
  return rows;}
function buildGeld(data,fin,opts){
  const sd=data.stammdaten;const F=normFin(fin);
  const O=opts||{};
  const fuelwk=O.fuelwk||{};const istMap=O.ist||{};
  const reg=(O.rechnreg&&O.rechnreg.rows)||[];
  const all=allEinsaetze(data).map(e=>({...e,date:dayDate(e.monday,e.tag)})).filter(e=>e.date);
  const valid=all.filter(e=>e.wirk.zaehlt&&e.net>0);
  const rnProp={};
  data.weeks.forEach((w,wi)=>w.blocks.forEach((b,bi)=>{const rn=clean(b.rechnr||"");if(!rn)return;
    weekEinsaetze(w).filter(e=>e.block===bi&&e.wirk.zaehlt).forEach(e=>{if(e.anr)rnProp[e.baustelle+"|"+e.anr]=rn;});}));
  const rnOf=(e)=>{const b=data.weeks[e.wi]&&data.weeks[e.wi].blocks[e.block];
    const own=clean((b&&b.rechnr)||"");return own||rnProp[e.baustelle+"|"+e.anr]||"";};
  const erloes={};const unmatched=[];const forderungen=[];
  const usedNr=new Set();
  const alloc=(betrag,base)=>{const tot=base.reduce((s,e)=>s+e.net,0);if(!tot)return false;
    base.forEach(e=>{erloes[e.id]=(erloes[e.id]||0)+betrag*e.net/tot;});return true;};
  reg.forEach(r=>{
    if(isRegStorno(r.status))return;
    usedNr.add(r.nr);
    const ov=F.regZeit[r.nr]||null;const hasOv=!!(ov&&(ov.von||ov.bis));
    const von=ov&&ov.von?revDate(ov.von):(r.von?new Date(r.von):null),bis=ov&&ov.bis?revDate(ov.bis):(r.bis?new Date(r.bis):null);
    const inZ=(e)=>{if(von&&e.date<new Date(von.getTime()-86399000))return false;
      if(bis&&e.date>new Date(bis.getTime()+86399000))return false;return true;};
    // 1) Rechnungs-Nr am Kasten = maßgebliche, explizite Zuordnung → greift IMMER; der Leistungszeitraum begrenzt nur, wenn er manuell überschrieben wurde
    const byNr=valid.filter(e=>rnOf(e)===r.nr);
    let base=byNr.length?(hasOv?byNr.filter(inZ):byNr):[];
    // 2) Sonst automatische Vermutungen (A-Nummer / manuelle Verknüpfung / Baustellen-Name) — hier gilt der Leistungszeitraum
    if(!base.length&&r.anr)base=valid.filter(e=>e.anr&&clean(e.anr)===clean(r.anr)&&inZ(e));
    const manB=F.reglinks[r.nr];
    if(!base.length&&manB)base=valid.filter(e=>e.baustelle===manB&&inZ(e));
    if(!base.length&&r.baustelle){const bn=nrmBst(r.baustelle);if(bn)base=valid.filter(e=>nrmBst(e.baustelle)===bn&&inZ(e));}
    if(r.offen>0.005)forderungen.push({...r,quelle:"register"});
    if(r.eingNetto>0&&!alloc(r.eingNetto,base))unmatched.push({...r,quelle:"register"});});
  F.rechnungen.forEach(r=>{
    const nrm=clean(String(r.nr||r.anr||""));
    if(nrm&&usedNr.has(nrm))return;
    const zv=r.von?revDate(r.von):null,zb=r.bis?revDate(r.bis):null;
    const inZ=(e)=>{if(zv&&e.date<zv)return false;if(zb&&e.date>new Date(zb.getTime()+86399000))return false;return true;};
    let base=nrm?valid.filter(e=>rnOf(e)===nrm&&inZ(e)):[];
    if(!base.length&&r.anr)base=valid.filter(e=>e.anr===clean(r.anr)&&inZ(e));
    if(!base.length&&r.baustelle)base=valid.filter(e=>e.baustelle===r.baustelle&&inZ(e));
    if(r.bezahlt){if((+r.betrag||0)>0&&!alloc(+r.betrag,base))unmatched.push({nr:nrm||"manuell",anr:r.anr||"",baustelle:r.baustelle||"",eingNetto:+r.betrag||0,kunde:"",quelle:"manuell",id:r.id});}
    else forderungen.push({nr:nrm||"manuell",anr:r.anr||"",baustelle:r.baustelle||"",offen:+r.betrag||0,eingNetto:0,kunde:"",faellig:null,datum:r.datum||null,status:"offen",quelle:"manuell",id:r.id});});
  const fuelBy={};
  data.weeks.forEach((w,wi)=>{const rec=fuelwk[w.tag];if(!rec)return;
    const eur=(O.fuelPreis&&rec.l!=null)?rec.l*O.fuelPreis:(rec.eur||0);
    if(!eur)return;
    const autos=valid.filter(e=>e.wi===wi&&e.auto&&e.wirk.fuel);
    const tot=autos.reduce((s,e)=>s+e.net,0);if(!tot)return;
    autos.forEach(e=>{fuelBy[e.id]=eur*e.net/tot;});});
  const lohnBy={};const zuBy={};const netBy={};
  all.forEach(e=>{const L=lohnVoll(sd,e,e.date,istMap[e.id]);lohnBy[e.id]=L.total;zuBy[e.id]=L.zu.sum;netBy[e.id]=L.net;});
  const regAnrs=new Set(reg.filter(r=>!isRegStorno(r.status)).map(r=>r.anr).filter(Boolean));
  F.rechnungen.forEach(r=>{if(r.anr)regAnrs.add(clean(r.anr));});
  const anrOffen=(()=>{const m={};valid.forEach(e=>{if(e.anr&&!regAnrs.has(e.anr)){
    m[e.anr]=m[e.anr]||{anr:e.anr,baustelle:e.baustelle,kunde:e.kunde||"",net:0,n:0,letzter:e.date};
    m[e.anr].net+=e.net;m[e.anr].n++;if(e.date>m[e.anr].letzter)m[e.anr].letzter=e.date;}});
    return Object.values(m);})();
  return{all,valid,erloes,lohnBy,zuBy,netBy,fuelBy,unmatched,forderungen,anrOffen,F,rnOf};}

async function calcFuelWeek(data,sd,wt,fuelwk,setFuelwk,toast){
  const week=data.weeks.find(x=>x.tag===wt);if(!week)return null;
  const autos=weekEinsaetze(week).filter(e=>e.auto&&e.wirk.fuel);
  let km2=0,fails=0;
  for(const e of autos){const st=maByName(sd,e.name)?.start||"";
    const zl=clean(week.blocks[e.block]?.addr)||clean(sd.baustellenAdr?.[e.baustelle])||e.baustelle;
    if(!st||!zl){fails++;continue;}
    const km=await distanceKm(st,zl);
    if(km==null){fails++;continue;}
    km2+=km*2;}
  const l=km2*sd.verbrauch/100;
  const rec={km:Math.round(km2*10)/10,l:Math.round(l*10)/10,eur:Math.round(l*sd.preis*100)/100,n:autos.length,fails,ts:new Date().toISOString()};
  setFuelwk({...fuelwk,[wt]:rec});
  toast&&toast(`Kraftstoff ${wt}: ${rec.km} km · ${euro(rec.eur)}${fails?` · ${fails} ohne Route`:""}`);
  return rec;}

function sakraOf(week,bi,d,sd,eins){
  const list=(eins||weekEinsaetze(week)).filter(x=>x.block===bi&&x.tag===d&&isSakraFn(x.funktion));
  if(!list.length)return null;const s=list[0];
  const m=maByName(sd,s.name);return{name:s.name,tel:m?.tel||"",funktion:s.funktion};}

// ---------- Ruhezeit-Radar (V11): < 11 h zwischen Schichtende und nächstem Beginn ----------
function ruheVerstoesse(data,fromD,toD){
  const out=[];const byName={};
  allEinsaetze(data).forEach(e=>{if(!e.wirk.zaehlt||!e.monday)return;
    const d=dayDate(e.monday,e.tag);if(!d)return;
    const a=parseHM(e.von||""),b=parseHM(e.bis||"");if(a==null||b==null)return;
    const s=new Date(d.getTime()+a*60000);let en=new Date(d.getTime()+b*60000);
    if(en<=s)en=new Date(en.getTime()+86400000);
    (byName[e.name]=byName[e.name]||[]).push({s,en,e});});
  Object.entries(byName).forEach(([n,list])=>{list.sort((x,y)=>x.s-y.s);
    for(let i=1;i<list.length;i++){const gap=(list[i].s-list[i-1].en)/36e5;
      if(gap>=0&&gap<11&&(!fromD||list[i].s>=fromD)&&(!toD||list[i].s<=toD))
        out.push({name:n,gap,vonE:list[i-1].e,zuE:list[i].e});}});
  return out;}

// ---------- Abwesenheiten (Urlaub + Krankmeldung, genehmigt) ----------
function buildAbsences(antraege){const map=new Map();
  antraege.filter(a=>(a.typ==="urlaub"||a.typ==="krank")&&a.status==="genehmigt"&&a.von).forEach(a=>{
    const s=new Date(a.von),e=new Date(a.bis||a.von);
    for(let d=new Date(s);d<=e;d.setDate(d.getDate()+1))map.set(`${a.name}|${isoDay(d)}`,a.typ==="krank"?"Krank":(a.art||"Abwesend"));});
  return map;}
const isAbsent=(abs,name,date)=>date?abs.get(`${name}|${isoDay(date)}`):null;

// ---------- ICS (mit Treffpunkt & Ansprechpartner) ----------
function nextShifts(data,name,now=new Date()){
  return allEinsaetze(data).filter(e=>e.name===name&&e.monday&&e.wirk.zaehlt).map(e=>{
    const d=dayDate(e.monday,e.tag);const[von]=splitUhrzeit(e.uhrzeit);const t=parseHM(von||"07:00");
    const start=new Date(d);start.setHours(Math.floor(t/60),t%60,0,0);return{...e,start};})
    .filter(e=>e.start>=new Date(now.getTime()-6*36e5)).sort((a,b)=>a.start-b.start);}
function icsStamp(d){const p=n=>String(n).padStart(2,"0");return`${d.getFullYear()}${p(d.getMonth()+1)}${p(d.getDate())}T${p(d.getHours())}${p(d.getMinutes())}00`;}
function buildICS(name,data,hinweise){
  const items=nextShifts(data,name,new Date(0));
  let ics="BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//Josan-Bahnbetrieb//Einsatzplanung//DE\r\n";
  items.forEach((e,i)=>{const[von,bis]=splitUhrzeit(e.uhrzeit);const s=new Date(e.start);
    const en=new Date(s);const tb=parseHM(bis||"16:00"),tv=parseHM(von||"07:00");
    en.setHours(Math.floor(tb/60),tb%60,0,0);if(tb<=tv)en.setDate(en.getDate()+1);
    const hw=hinweise[`${e.wi}_${e.block}`]||"";
    const desc=[`Funktion: ${e.funktion}`,e.tp?`Treffpunkt: ${e.tp}`:"",e.ap?`Ansprechpartner: ${e.ap}`:"",
      `Kunde: ${e.kunde||"-"}${e.anr?` · A-Nr. ${e.anr}`:""}`,hw?`HINWEIS: ${hw}`:"","",
      "PSA:",...psaFor(data.stammdaten,e.funktion).map(x=>"• "+x),"","SICHERHEIT:",...safeFor(data.stammdaten,e.funktion).slice(0,4).map(x=>"• "+x)]
      .filter(Boolean).join("\\n");
    ics+=`BEGIN:VEVENT\r\nUID:josan-${slug(name)}-${i}@josan\r\nDTSTAMP:${icsStamp(new Date())}\r\nDTSTART:${icsStamp(s)}\r\nDTEND:${icsStamp(en)}\r\nSUMMARY:Schicht ${e.baustelle} (${e.funktion})\r\nLOCATION:${(e.tp||e.baustelle).replace(/[,;]/g," ")}\r\nDESCRIPTION:${desc}\r\n`;
    ics+="BEGIN:VALARM\r\nACTION:DISPLAY\r\nDESCRIPTION:Schicht in 3 Tagen\r\nTRIGGER:-P3D\r\nEND:VALARM\r\nBEGIN:VALARM\r\nACTION:DISPLAY\r\nDESCRIPTION:Schicht MORGEN — PSA bereitlegen\r\nTRIGGER:-P1D\r\nEND:VALARM\r\nBEGIN:VALARM\r\nACTION:DISPLAY\r\nDESCRIPTION:Schicht in 2 Stunden\r\nTRIGGER:-PT2H\r\nEND:VALARM\r\nEND:VEVENT\r\n";});
  return ics+"END:VCALENDAR\r\n";}
function fmtCountdown(ms){const d=Math.floor(ms/864e5),h=Math.floor(ms%864e5/36e5);
  if(d>=1)return`in ${d} Tag${d>1?"en":""}${h>0?" "+h+" Std":""}`;
  const m=Math.floor(ms%36e5/6e4);return h>=1?`in ${h} Std ${m} Min`:`in ${m} Min`;}

// ---------- Demo ----------
function demoData(){
  const monday=(()=>{const t=today0();t.setDate(t.getDate()-((t.getDay()+6)%7));return t;})();
  const nm=new Date(monday);nm.setDate(monday.getDate()+7);
  const TD=(today0().getDay()+6)%7;
  const B=(name,acts,addr)=>{const b=emptyBlock();b.addr=addr||"";
    Object.entries(acts).forEach(([d,cfg])=>{d=+d;b.titles[d]=name;
      Object.assign(b.days[d],{uhrzeit:cfg.u,kunde:cfg.k||"",anr:cfg.a||"",ln:cfg.ln||"",status:cfg.st||"",kritisch:cfg.kr||"",tp:cfg.tp||"",ap:cfg.ap||""});
      (cfg.p||[]).forEach(([fn,who,auto])=>{const row={perDay:Array(7).fill(null).map(()=>({funktion:"",gemeldet:"",abgerechnet:"",auto:""}))};
        row.perDay[d]={funktion:fn,gemeldet:who,abgerechnet:"",auto:auto?"X":""};b.pers.push(row);});});return b;};
  const w1={tag:weekTagFor(monday),monday:monday.toISOString(),blocks:[
    B("Kaiserslautern Hbf",{
      0:{u:"07:00-19:00",k:"InfraGo",a:"A-2291",ln:"X",st:"Erfolgreich",tp:"Parkplatz Gleis 1, KL Hbf",ap:"Hr. Weber · 0170 5551212",p:[["100 SiPO","Daniel Hebinger",1],["150 SA","Franck Nami"]]},
      1:{u:"07:00-17:00",k:"InfraGo",a:"A-2291",st:"Erfolgreich",p:[["100 SiPO","Daniel Hebinger",1],["150 SA","Franck Nami"]]},
      2:{u:"08:00-16:00",k:"InfraGo",a:"A-2291",p:[["325 BÜP","Daniel Hebinger",1]]}},"Hauptbahnhof Kaiserslautern"),
    B("Mannheim Rbf",{
      1:{u:"06:00-16:00",k:"DB Netz",a:"A-2301",tp:"Gleis 7, Rangierbahnhof",p:[["300 SAS","Teddy Noumsi",1],["200 ARB","Mesut Akbas"]]},
      2:{u:"06:00-16:00",k:"DB Netz",a:"A-2301",p:[["300 SAS","Teddy Noumsi",1],["200 ARB","Mesut Akbas"]]},
      3:{u:"06:00-14:00",k:"DB Netz",a:"A-2301",p:[["300 SAS","Teddy Noumsi",1]]}},"Mannheim Hauptbahnhof"),
    B("Karlsruhe Gbf",{
      0:{u:"06:00-15:00",k:"InfraGo",a:"A-2305",st:"Problem",tp:"Einfahrt Gbf West",p:[["100 SiPO","Franck Nami"],["325 BÜP","Bertan Bogazkaya",1]]}},"Güterbahnhof Karlsruhe"),
    B("Homburg (Saar)",{
      0:{u:"08:00-16:00",k:"Fwd",a:"A-2316",st:"Storniert",p:[["200 ARB","Mesut Akbas"]]}},"Bahnhof Homburg (Saar)"),
    B("Bf Bruchsal",{
      2:{u:"22:00-06:00",k:"Fwd",a:"A-2288",st:"Kritisch",kr:"JA",tp:"BÜ km 4,2",ap:"Fr. Kaiser · 0151 2233445",p:[["300 SAS","Teddy Noumsi"],["100 SiPO","Daniel Hebinger",1]]}},"Bahnhof Bruchsal"),
    B("Ludwigshafen Rbf",{
      3:{u:"07:00-15:00",k:"InfraGo",a:"A-2312",st:"Ausfallschicht bezahlt",p:[["150 SA","Mesut Akbas"]]}},"Rangierbahnhof Ludwigshafen"),
    B("BÜ Wiesloch",{
      3:{u:"05:00-13:00",k:"Fwd",a:"A-2280",ln:"X",st:"Erfolgreich",p:[["325 BÜP","Bertan Bogazkaya",1]]},
      4:{u:"13:00-21:00",k:"Fwd",a:"A-2280",p:[["325 BÜP","Bertan Bogazkaya",1]]}},"Bahnübergang Wiesloch"),
    B("Neustadt (Weinstr.)",{
      4:{u:"08:00-16:00",k:"DB Bahnbau",a:"A-2314",tp:"Stellwerk Nord",p:[["100 SiPO","Franck Nami",1],["300 SAS","Teddy Noumsi"]]}},"Bahnhof Neustadt (Weinstraße)"),
    B("Wörth Hafen",{
      4:{u:"06:00-14:00",k:"InfraGo",a:"A-2318",ln:"X",st:"Erfolgreich",p:[["100 SiPO","Daniel Hebinger",1],["200 ARB","Mesut Akbas"]]}},"Hafenbahn Wörth"),
    B("Speyer Bf",{
      1:{u:"09:00-17:00",k:"Fwd",a:"A-2320",p:[["150 SA","Franck Nami"],["200 ARB","Mesut Akbas"]]}},"Bahnhof Speyer")]};
  w1.blocks[0].rechnr="26010"; // Kaiserslautern -> facture payee (Erloes)
  w1.blocks[2].rechnr="26011"; // Karlsruhe -> facture STORNIERT (garde-fou)
  w1.blocks[6].rechnr="26005";
  const w2={tag:weekTagFor(nm),monday:nm.toISOString(),blocks:[
    B("Mannheim Strecke",{0:{u:"06:00-18:00",k:"DB Bahnbau",a:"A-2301",tp:"BÜ km 12,4",
        p:[["325 BÜP","Bertan Bogazkaya",1],["100 SiPO","Daniel Hebinger",1]]},
      2:{u:"06:00-16:00",k:"DB Bahnbau",a:"A-2301",p:[["375 HIBa","Bertan Bogazkaya",1]]}},"Mannheim Hbf")]};
  const pm=new Date(monday);pm.setDate(monday.getDate()-7);
  const w0={tag:weekTagFor(pm),monday:pm.toISOString(),blocks:[
    B("Karlsruhe Gbf",{0:{u:"07:00-15:00",k:"InfraGo",a:"A-2270",ln:"X",st:"Erfolgreich",
        p:[["100 SiPO","Daniel Hebinger",1],["150 SA","Franck Nami"]]},
      1:{u:"20:00-04:30",k:"InfraGo",a:"A-2270",ln:"X",st:"Erfolgreich",p:[["100 SiPO","Daniel Hebinger",1]]},
      2:{u:"08:00-16:00",k:"InfraGo",a:"A-2270",st:"Storniert",p:[["100 SiPO","Daniel Hebinger"]]},
      3:{u:"08:00-16:00",k:"InfraGo",a:"A-2270",st:"Ausfallschicht",p:[["150 SA","Franck Nami"]]},
      6:{u:"06:00-14:00",k:"InfraGo",a:"A-2270",ln:"X",st:"Erfolgreich",p:[["100 SiPO","Mesut Akbas",1]]}},"Güterbahnhof Karlsruhe"),
    B("BÜ Wiesloch",{4:{u:"22:00-06:00",k:"Fwd",a:"A-2280",st:"Ausfallschicht bezahlt",p:[["325 BÜP","Bertan Bogazkaya",1]]},
      5:{u:"14:00-22:00",k:"Fwd",a:"A-2280",ln:"X",st:"Erfolgreich",kr:"JA",p:[["300 SAS","Teddy Noumsi"],["100 SiPO","Teddy Noumsi"]]}},"Bahnübergang Wiesloch")]};
  w0.blocks[0].rechnr="26001";
  const doNext=new Date(nm);doNext.setDate(nm.getDate()+3);
  const iso2=(d)=>d.toISOString();
  const heute=new Date();
  const geb=(off)=>{const d=new Date(heute.getFullYear()-30,heute.getMonth(),heute.getDate()+off);return isoDay(d);};
  const demoStates={
   rechnreg:{stand:iso2(heute),rows:[
    {nr:"26001",anr:"A-2270",von:null,bis:null,netto:2400,brutto:2856,eingB:2856,eingNetto:2400,offen:0,status:"bez.",kunde:"InfraGo",baustelle:"Karlsruhe Gbf",datum:iso2(heute),faellig:iso2(heute),jahr:heute.getFullYear(),blatt:"Demo"},
    {nr:"26005",anr:"A-2280",von:null,bis:null,netto:900,brutto:1071,eingB:0,eingNetto:0,offen:1071,status:"offen",kunde:"Fwd",baustelle:"BÜ Wiesloch",datum:iso2(new Date(heute.getTime()-45*86400000)),faellig:iso2(new Date(heute.getTime()-38*86400000)),jahr:heute.getFullYear(),blatt:"Demo"},
    {nr:"26010",anr:"A-2291",von:null,bis:null,netto:3200,brutto:3808,eingB:3808,eingNetto:3200,offen:0,status:"bez.",kunde:"InfraGo",baustelle:"Kaiserslautern Hbf",datum:iso2(heute),faellig:iso2(heute),jahr:heute.getFullYear(),blatt:"Demo"},
    {nr:"26011",anr:"A-2305",von:null,bis:null,netto:1800,brutto:2142,eingB:0,eingNetto:0,offen:0,status:"Storniert",kunde:"InfraGo",baustelle:"Karlsruhe Gbf",datum:iso2(heute),faellig:null,jahr:heute.getFullYear(),blatt:"Demo"},
    {nr:"25040",anr:"ALT",von:null,bis:null,netto:2100,brutto:2499,eingB:2499,eingNetto:2100,offen:0,status:"bez.",kunde:"InfraGo",baustelle:"Alt 2025",datum:iso2(new Date(heute.getFullYear()-1,heute.getMonth(),12)),faellig:null,jahr:heute.getFullYear()-1,blatt:"2025"}]},
   finanzen:{rechnungen:[{id:"dr1",nr:"M-77",anr:"A-2291",baustelle:"Kaiserslautern Hbf",betrag:850,datum:isoDay(heute),von:isoDay(monday),bis:isoDay(new Date(monday.getTime()+6*86400000)),bezahlt:false}],
    ausgaben:[{id:"da1",typ:"Miete/Lager",betrag:800,monatlich:true,notiz:"Halle Rodgau"},{id:"da2",typ:"Material",betrag:240,datum:isoDay(heute),notiz:"Sicherungsmittel"}],
    margeZiel:20,matpreise:{},reglinks:{},
    kostenmodell:[{id:"dk1",kat:"PSA/Kleidung",funktion:"",betrag:35,einheit:"monat_ma"},{id:"dk2",kat:"Ausbildung/Fortbildung",funktion:"100 SiPO",betrag:300,einheit:"jahr_ma"}]},
   antraege:[
    {id:"demo1",typ:"urlaub",art:"Urlaub",name:"Teddy Noumsi",status:"genehmigt",erstellt:iso2(heute),von:isoDay(doNext),bis:isoDay(doNext),detail:"Urlaub – Demo"},
    {id:"demo2",typ:"krank",name:"Mesut Akbas",status:"eingereicht",erstellt:iso2(heute),von:isoDay(heute),bis:isoDay(heute),detail:"Krank "+isoDay(heute)},
    {id:"demo3",typ:"tausch",name:"Franck Nami",status:"eingereicht",erstellt:iso2(heute),detail:"Tausch: Familientermin"},
    {id:"demo4",typ:"vorschuss",name:"Bertan Bogazkaya",status:"genehmigt",erstellt:iso2(heute),betrag:300,detail:"Vorschuss"}],
   msgs:[
    {id:"m-demo",maId:"daniel-hebinger",name:"Daniel Hebinger",from:"dispo",von:"Disposition",topic:"allgemein",text:"Willkommen in der neuen Josan-App! Bitte bestätige deinen Wochenplan. – Disposition",ts:iso2(heute),rd:true,rm:false},
    {id:"m-prob",maId:"teddy-noumsi",name:"Teddy Noumsi",from:"ma",topic:"allgemein",text:"Alles bereit für morgen — Material vollständig. Danke!",ts:iso2(heute),rd:false,rm:false},
    {id:"m-lohn",maId:"franck-nami",name:"Franck Nami",from:"ma",topic:"lohn",text:"Frage zur letzten Abrechnung — Nachtzuschlag fehlt?",ts:iso2(heute),rd:false,rm:true},
    {id:"m-fuel",maId:"mesut-akbas",name:"Mesut Akbas",from:"ma",topic:"kraftstoff",text:"Tankkarte 2 funktioniert nicht an der Aral.",ts:iso2(heute),rd:false,rm:true}],
   brett:[{id:"b-demo",text:"Sicherheitsunterweisung am Montag 08:00 im Lager — Teilnahme Pflicht.",ts:iso2(heute),von:"Geschäftsführung",wichtig:true}],
   brettack:{"b-demo":{"daniel-hebinger":iso2(heute)}},
   ln:{[w0.tag+"|1|5"]:{st:"hochgeladen",wer:"Teddy Noumsi",ts:iso2(heute),fname:"ln_wiesloch.jpg"},
       [w0.tag+"|0|6"]:{st:"digital",wer:"Mesut Akbas",ts:iso2(heute)},
       [w1.tag+"|0|0"]:{st:"geprueft",wer:"Daniel Hebinger",pruefer:"LN-Management",ts:iso2(heute),pruefTs:iso2(heute)},
       [w1.tag+"|1|1"]:{st:"abgelehnt",wer:"Teddy Noumsi",motiv:"unleserlich",ts:iso2(heute)}},
   ist:{[w1.tag+"_0_0_0"]:{von:"07:05",bis:"19:02",st:"ok",ts:iso2(heute),plan:690},
        [w1.tag+"_1_1_0"]:{von:"07:00",bis:"17:30",st:"offen",ts:iso2(heute),plan:450}},
   verf:{"franck-nami":{[isoDay(new Date(heute.getTime()+2*86400000))]:"plus",[isoDay(new Date(heute.getTime()+3*86400000))]:"plus"}},
   anwesen:{[w1.tag+"_0_4_0"]:{st:"vorort",ts:iso2(heute),name:"Daniel Hebinger"}},
   psaq:{[w1.tag+"_0_0_0"]:{ts:iso2(heute),name:"Daniel Hebinger"}},
   qualis:[{id:"dq1",maId:"daniel-hebinger",name:"Sehtest G25",ablauf:isoDay(new Date(heute.getTime()+300*86400000))},
           {id:"dq2",maId:"teddy-noumsi",name:"Tauglichkeit",ablauf:isoDay(new Date(heute.getTime()+200*86400000))}],
   fuelwk:{[w0.tag]:{l:31.2,eur:62.4,km:390,ts:iso2(heute)}},
   hinweise:{"0_0":"Zufahrt über Tor 3 — Schlüssel beim Fahrdienstleiter."},
   conf:{[w1.tag+"_Daniel Hebinger"]:iso2(heute)},
   dispoprofiles:{
    "master@josan.local":{email:"master@josan.local",drole:"master",name:"Wilfrid"},
    "annie@josan.app":{email:"annie@josan.app",drole:"chefin",name:"Annie",tel:"+49 151 2345678"},
    "thierry@josan.app":{email:"thierry@josan.app",drole:"einsatzleiter",name:"Thierry",tel:"+49 160 1122334"},
    "medard@josan.app":{email:"medard@josan.app",drole:"lohn",name:"Medard",tel:"+49 160 9988776"},
    "leo.ln@josan.app":{email:"leo.ln@josan.app",drole:"lnb",name:"Leo"},
    "leo.fuel@josan.app":{email:"leo.fuel@josan.app",drole:"kraftstoff",name:"Leo"}},
   dispomsgs:[
    {id:"dm-demo1",from:"thierry@josan.app",fromName:"Thierry",to:["master@josan.local"],cc:["annie@josan.app"],text:"Kannst du den Wochenplan für KW28 gegenprüfen? Danke!",ts:iso2(heute),readBy:["thierry@josan.app"]}],
   showroom:[
    {id:"sr-demo1",from:"annie@josan.app",fromName:"Annie",drole:"chefin",text:"Willkommen im neuen Showroom! Hier tauschen wir uns als ganzes Dispo-Team aus. 👋",ts:iso2(new Date(heute.getTime()-5400000)),pinned:true,replies:[]},
    {id:"sr-demo2",from:"thierry@josan.app",fromName:"Thierry",drole:"einsatzleiter",text:"Wer kann Freitag früh die Baustelle Kaiserslautern übernehmen?",ts:iso2(new Date(heute.getTime()-1800000)),pinned:false,replies:[{id:"sr-r1",from:"medard@josan.app",fromName:"Medard",text:"Ich frage nach — melde mich gleich.",ts:iso2(new Date(heute.getTime()-900000))}]}]
  };
  return{weeks:[w0,w1,w2],demoStates,stammdaten:{verbrauch:8,preis:2,dispoPin:"2026",psa:{},
    social:{facebook:"https://facebook.com/josanbahnbetrieb",instagram:"https://instagram.com/josanbahnbetrieb",tiktok:"https://tiktok.com/@josanbahnbetrieb"},
    imports:[{name:"Einsatzplanung_2026_Q3_JulSep.xlsx",ts:iso2(heute),n:3}],
    rollen:{chefin:"1111",einsatzleiter:"2222",statistiker:"3333",lohn:"4444",kraftstoff:"5555",material:"6666",lnb:"7777"},
    loehne:{"daniel-hebinger":{std:18,"100 SiPO":19.5,"325 BÜP":20.5},
      "teddy-noumsi":{std:17.5,"300 SAS":21},
      "franck-nami":{std:17,"150 SA":19},
      "mesut-akbas":{std:16.5},
      "bertan-bogazkaya":{std:17,"325 BÜP":20}},
    mitarbeiter:[
    {id:"daniel-hebinger",name:"Daniel Hebinger",start:"Alzeyer Str. 113, Flörsheim-Dalsheim",tel:"491603341804",pin:"1804",setupOk:true,sprache:"de",geburtstag:geb(0)},
    {id:"teddy-noumsi",name:"Teddy Noumsi",start:"Langgasse 27, Messel",tel:"4917645972605",pin:"2605",setupOk:true,sprache:"fr",geburtstag:geb(40)},
    {id:"franck-nami",name:"Franck Nami",start:"Pfungstädter Str. 23, Griesheim",tel:"",pin:"0000",sprache:"fr"},
    {id:"mesut-akbas",name:"Mesut Akbas",start:"Heidelberger Str. 15, Rodgau",tel:"",pin:"0000",setupOk:true,sprache:"tr",geburtstag:geb(70)},
    {id:"bertan-bogazkaya",name:"Bertan Bogazkaya",start:"Jahnstraße 2, Kirrweiler",tel:"",pin:"0000",setupOk:true,sprache:"tr"}]},
    demoAntrag:{id:"demo1",typ:"urlaub",art:"Urlaub",name:"Teddy Noumsi",status:"genehmigt",
      erstellt:new Date().toISOString(),von:isoDay(doNext),bis:isoDay(doNext),detail:"Urlaub – Demo"},
    demoMsg:{id:"m-demo",maId:"daniel-hebinger",name:"Daniel Hebinger",from:"dispo",
      text:"Willkommen in der neuen Josan-App! Bitte bestätige deinen Wochenplan. – Disposition",
      ts:new Date().toISOString(),rd:true,rm:false}};}

// ---------- Icons ----------
const Ic=({d,size=18,sw=1.8})=><svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">{d}</svg>;
const I={
 home:<Ic d={<><path d="M4 10.5 12 4l8 6.5"/><path d="M6 10v9.5h12V10"/><path d="M10 19.5V14h4v5.5"/></>}/>,
 cockpit:<Ic d={<><rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/></>}/>,
 plan:<Ic d={<><rect x="3" y="4" width="18" height="17" rx="2"/><path d="M3 9h18M8 2v4M16 2v4"/></>}/>,
 chart:<Ic d={<><path d="M3 21h18"/><rect x="5" y="11" width="3" height="7" rx=".8"/><rect x="10.5" y="6" width="3" height="12" rx=".8"/><rect x="16" y="9" width="3" height="9" rx=".8"/></>}/>,
 grid:<Ic d={<><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18M15 3v18"/></>}/>,
 rows:<Ic d={<><path d="M4 6h16M4 12h16M4 18h10"/></>}/>,
 send:<Ic d={<><path d="M22 2 11 13"/><path d="M22 2 15 22l-4-9-9-4 20-7z"/></>}/>,
 inbox:<Ic d={<><path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5 5h14l3 7v6a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-6l3-7z"/></>}/>,
 mail:<Ic d={<><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></>}/>,
 chat:<Ic d={<><path d="M21 12a8 8 0 0 1-8 8H4l2-3a8 8 0 1 1 15-5z"/><path d="M9 11h.01M13 11h.01M17 11h.01"/></>}/>,
 doc:<Ic d={<><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M9 13h6M9 17h6"/></>}/>,
 users:<Ic d={<><path d="M17 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2"/><circle cx="10" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/></>}/>,
 logout:<Ic d={<><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5M21 12H9"/></>}/>,
 wallet:<Ic d={<><rect x="2" y="6" width="20" height="14" rx="2"/><path d="M2 10h20M16 15h2"/></>}/>,
 user:<Ic d={<><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></>}/>,
 clock:<Ic d={<><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>}/>,
 print:<Ic d={<><path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M6 17h12v4H6z"/></>}/>,
 copy:<Ic d={<><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></>}/>,
 plus:<Ic d={<path d="M12 5v14M5 12h14"/>}/>,
 alert:<Ic d={<><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/></>}/>,
 check:<Ic d={<path d="M20 6 9 17l-5-5"/>}/>,
 excel:<Ic d={<><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M9 13l6 6M15 13l-6 6"/></>}/>,
 camera:<Ic d={<><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></>}/>,
 fuel:<Ic d={<path d="M12 3.2C15.4 7.3 18 10.6 18 13.4a6 6 0 0 1-12 0C6 10.6 8.6 7.3 12 3.2z"/>}/>,
 box:<Ic d={<><path d="M21 8 12 3 3 8v8l9 5 9-5V8z"/><path d="M3 8l9 5 9-5M12 13v8"/></>}/>,
 euro:<Ic d={<><path d="M18 6.5A7.5 7.5 0 1 0 18 17.5"/><path d="M4 10.5h9M4 13.5h9"/></>}/>,
 calc:<Ic d={<><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 12h.01M12 12h.01M16 12h.01M8 16h.01M12 16h.01M16 16h.01"/></>}/>,
};

// ---------- UI Atoms ----------
function Ring({pct,size=64,color=C.prim,label}){const r=(size-8)/2;const c=2*Math.PI*r;
  return(<div className="ring-wrap"><svg width={size} height={size}>
    <circle cx={size/2} cy={size/2} r={r} stroke={C.lineSoft} strokeWidth="7" fill="none"/>
    <circle cx={size/2} cy={size/2} r={r} stroke={color} strokeWidth="7" fill="none" strokeLinecap="round"
      strokeDasharray={c} strokeDashoffset={c*(1-pct)} transform={`rotate(-90 ${size/2} ${size/2})`} style={{transition:"stroke-dashoffset .5s"}}/>
    <text x="50%" y="52%" dominantBaseline="middle" textAnchor="middle" fontSize={size*0.24} fontWeight="800" fill={C.ink}>{Math.round(pct*100)}%</text>
  </svg>{label&&<span className="ring-label">{label}</span>}</div>);}
function Spark({values,color=C.prim,h=44,fmt}){const max=Math.max(1,...values);const bw=100/Math.max(1,values.length);
  return(<svg className="spark" viewBox="0 0 100 40" preserveAspectRatio="none" style={{height:h}}>
    {values.map((v,i)=><rect key={i} x={i*bw+bw*0.15} width={bw*0.7} y={40-(v/max)*36-2} height={(v/max)*36+2} rx="1.5" fill={color} opacity={0.35+0.65*(v/max)}>
      <title>{fmt?fmt(v,i):String(Math.round(v*10)/10)}</title></rect>)}
  </svg>);}
function Sec({n,t,sub,children,actions}){return(<section className="sec">
  <div className="sec-h"><span className="sec-n">{n}</span><span className="sec-t">{tt(t)}</span>
    {actions&&<span className="sec-act">{actions}</span>}</div>
  {sub&&<div className="sec-sub">{tt(sub)}</div>}<div className="sec-b">{children}</div></section>);}
function Kpi({l,v,c,ic}){return(<div className="kpi"><div className="ka" style={{background:c||C.ink}}/>
  <div className="kpi-row"><div className={"kv"+(String(v??"").length>10?" long":"")} style={{color:c||C.ink}}>{v}</div>{ic&&<span className="kic" style={{color:c||C.slate}}>{ic}</span>}</div>
  <div className="kl">{tt(l)}</div></div>);}
function Empty({children}){return<div className="empty">{typeof children==="string"?tt(children):children}</div>;}
function applyUi(u){const r=document.documentElement;
  r.dataset.theme=(u&&u.theme==="dunkel")?"dark":"light";
  r.dataset.fs=(u&&u.fs==="gross")?"big":"norm";}
const FOTO={};
function Avatar({id,name,size=44}){
  const[src,setSrc]=useState(FOTO[id]??null);
  useEffect(()=>{let on=true;
    if(FOTO[id]!==undefined){setSrc(FOTO[id]);return;}
    if(!id){return;}
    sGet("foto:"+id,null).then(v=>{FOTO[id]=v;if(on)setSrc(v);});
    return()=>{on=false;};},[id]);
  return src?<img className="av-img" style={{width:size,height:size}} src={src} alt=""/>
    :<div className="av" style={{width:size,height:size,fontSize:Math.round(size*0.36)}}>{initials(name||"?")}</div>;}
function LogoChip({h=26}){return<span className="logo-chip"><img src={LOGO} alt="Josan-Bahnbetrieb" style={{height:h}}/></span>;}

// Salutation subtile à chaque connexion : petite pastille translucide en haut, qui s'efface.
function WelcomeSplash({name,id,role,onDone}){
  const vor=role?name:((name||"").split(" ")[0]||name);
  const h=new Date().getHours();
  const greet=h<5?tt("Schöne Nacht"):h<11?tt("Guten Morgen"):h<14?tt("Hallo"):h<18?tt("Guten Tag"):tt("Guten Abend");
  useEffect(()=>{const t=setTimeout(onDone,2400);return()=>clearTimeout(t);},[]);
  return(<div className="wtoast" onClick={onDone}>
    {id&&<Avatar id={id} name={name} size={28}/>}
    <span className="wtoast-t"><b>{greet}, {vor}</b> <span className="wtoast-wave">👋</span></span>
  </div>);
}

// Appariement compte Supabase → fiche Mitarbeiter des Stammdaten.
// Robuste : id, puis e-mail (insensible à la casse/espaces), puis nom du profil,
// puis partie locale de l'e-mail comparée au slug du nom (p. ex. max.mustermann@…).
function findMaForAccount(mas,account){
  const list=mas||[];if(!list.length||!account)return null;
  const mail=clean(account.email).toLowerCase();
  const byId=account.mitarbeiter_id&&list.find(x=>x.id===account.mitarbeiter_id);
  if(byId)return byId;
  if(mail){
    const byMail=list.find(x=>clean(x.email).toLowerCase()===mail);
    if(byMail)return byMail;
  }
  const nm=slug(account.name||account.full_name||"");
  if(nm){const byName=list.find(x=>slug(x.name)===nm);if(byName)return byName;}
  if(mail){
    const loc=slug(mail.split("@")[0]);
    if(loc){const byLoc=list.find(x=>slug(x.name)===loc);if(byLoc)return byLoc;}
  }
  return null;
}

// ================================================================
// ROOT
// ================================================================
export default function App({account,onSignOut}={}){
  const[data,setData]=useState(null);
  const[loaded,setLoaded]=useState(false);
  const[screen,setScreen]=useState("landing");
  const[session,setSession]=useState(null);
  const[viewAsMa,setViewAsMa]=useState(null);   // Master/Chefin : voir la vue d'un Mitarbeiter précis
  const[maUnmatched,setMaUnmatched]=useState(false); // compte MA sans fiche dans les Stammdaten
  const[welcome,setWelcome]=useState(null);     // accueil premium à la connexion
  const welcomedRef=useRef(false);
  const routedRef=useRef(false);
  // Mode démo : interrupteur (Master/Chefin) persisté en session ; rechargement propre au bascule.
  const demoOn=typeof sessionStorage!=="undefined"&&sessionStorage.getItem("josan_demo")==="1";
  const setDemoMode=(on)=>{try{if(on)sessionStorage.setItem("josan_demo","1");else sessionStorage.removeItem("josan_demo");}catch(_){}location.reload();};
  // Démo : basculer vers n'importe quel rôle Dispo, un Mitarbeiter, ou l'onboarding d'un nouveau MA
  const applyDemoRole=(v)=>{setViewAsMa(null);setWelcome(null);
    if(v==="new"){const mas=data?.stammdaten?.mitarbeiter||[];const m=mas[0];
      if(m){setStammdaten({...data.stammdaten,mitarbeiter:mas.map(x=>x.id===m.id?{...x,setupOk:false}:x)});setSession({role:"ma",name:m.name});setScreen("ma");}return;}
    if(v.startsWith("d:")){setSession({role:"dispo",drole:v.slice(2)});setScreen("dispo");}
    else if(v.startsWith("m:")){setSession({role:"ma",name:v.slice(2)});setScreen("ma");}};
  // Isole le mode démo AVANT les effets de chargement (rien n'est lu/écrit vers Supabase)
  useMemo(()=>{setDemo(demoOn||!!(account&&account.__devDemo));},[account,demoOn]);
  const[wi,setWi]=useState(0);
  const[antraege,setAntraegeS]=useState([]);
  const[hinweise,setHinweiseS]=useState({});
  const[conf,setConfS]=useState({});
  const[waState,setWaStateS]=useState({});
  const[msgs,setMsgsS]=useState([]);
  const[lohn,setLohnS]=useState([]);
  const[fin,setFinS]=useState(FIN_DEF);
  const[fuelwk,setFuelwkS]=useState({});
  const[lohnAb,setLohnAbS]=useState({});
  const[abschluss,setAbschlussS]=useState({});
  const[qualis,setQualisS]=useState([]);
  const[rechnreg,setRechnregS]=useState({stand:"",rows:[]});
  const[lnState,setLnStateS]=useState({});
  const[ist,setIstS]=useState({});
  const[verf,setVerfS]=useState({});
  const[brett,setBrettS]=useState([]);
  const[brettAck,setBrettAckS]=useState({});
  const[psaq,setPsaqS]=useState({});
  const[anwesen,setAnwesenS]=useState({});
  const[dispoProfiles,setDispoProfilesS]=useState({}); // infos perso des accès Disposition (nom, tel, anniversaire) — partagé
  const[dispoMsgs,setDispoMsgsS]=useState([]);          // messages directs Dispo ↔ Dispo (avec copie/CC)
  const[showroom,setShowroomS]=useState([]);            // Showroom : fil d'échange commun de la Disposition
  const[ui,setUiS]=useState({theme:"hell",fs:"normal",lang:"de"});
  const[toasts,setToasts]=useState([]);
  const fileRef=useRef();const saveT=useRef({});

  const toast=useCallback((msg,type="ok")=>{const id=uid();
    setToasts(t=>[...t,{id,msg,type}]);
    setTimeout(()=>setToasts(t=>t.filter(x=>x.id!==id)),2600);},[]);

  // Auto-connexion via le compte Supabase (login email/mot de passe).
  // Le rôle vient du COMPTE (table profiles), jamais d'un choix à l'écran.
  useEffect(()=>{
    if(routedRef.current||!account)return; // router UNE seule fois (sinon écrase les bascules démo)
    if(account.role==="disposition"){
      setSession({role:"dispo",drole:account.drole||"master"});
      setScreen("dispo");routedRef.current=true;
    }else if(account.role==="mitarbeiter"){
      if(!data)return; // on retrouve le nom une fois les données chargées
      const m=findMaForAccount(data.stammdaten?.mitarbeiter,account);
      if(m){setSession({role:"ma",name:m.name});setScreen("ma");routedRef.current=true;setMaUnmatched(false);}
      else setMaUnmatched(true);   // plus de blocage silencieux sur « Lädt … »
    }
  },[account,data]);

  // Accueil premium une fois par connexion (l'app se remonte à chaque login)
  useEffect(()=>{
    if(welcomedRef.current||!session)return;
    if(session.role==="ma"){if(!data)return;
      const m=data.stammdaten?.mitarbeiter?.find(x=>x.name===session.name);
      setWelcome({name:session.name,id:m?.id||null});}
    else if(session.role==="dispo"){setWelcome({name:DROLE_LABEL[session.drole]||"Team",role:true});}
    else return;
    welcomedRef.current=true;
  },[session,data]);

  // Charge la DÉMO en local (interrupteur Master/Chefin, ou ?dev en local) — aucune écriture Supabase.
  useEffect(()=>{
    if(!(demoOn||(account&&account.__devDemo))||data)return;
    const d=demoData();
    setData({weeks:d.weeks.map(w=>unpackWeek(packWeek(w))),stammdaten:normSd(d.stammdaten)});
    setWi(d.weeks.length>1?1:0);
    const S=d.demoStates||{};
    setAntraegeS(S.antraege||[]);setMsgsS(S.msgs||[]);setBrettS(S.brett||[]);setBrettAckS(S.brettack||{});
    setLnStateS(S.ln||{});setIstS(S.ist||{});setVerfS(S.verf||{});setAnwesenS(S.anwesen||{});setPsaqS(S.psaq||{});
    setQualisS(S.qualis||[]);setFuelwkS(S.fuelwk||{});setHinweiseS(S.hinweise||{});setConfS(S.conf||{});
    setRechnregS(S.rechnreg||{stand:"",rows:[]});setFinS(normFin(S.finanzen||null));
    setDispoProfilesS(S.dispoprofiles||{});setDispoMsgsS(S.dispomsgs||[]);setShowroomS(S.showroom||[]);
  },[account,data]);

  useEffect(()=>{if(DEMO){setLoaded(true);return;}(async()=>{
    let idx=await sGet("plan:index",null);
    if((!idx||!idx.length)&&typeof window!=="undefined"&&window.__SEED__){
      try{const S=window.__SEED__;
        const weeks=(S.weeks||[]).map(unpackWeek);
        if(weeks.length){
          const nd={weeks,stammdaten:normSd(S.stammdaten||demoData().stammdaten)};
          await persistAll(nd);
          if(S.hinweise){setHinweiseS(S.hinweise);sSet("state:hinweise",S.hinweise);}
          idx=weeks.map(w=>w.tag);}
      }catch(e){console.error("seed",e);}}
    // On charge TOUJOURS (même sans données) : l'app doit être accessible pour importer ensuite.
    // JAMAIS de repli sur les données de démo — hors démo, l'app ne montre QUE le vrai Excel.
    const weeks=[];
    if(idx&&idx.length){for(const tag of idx){const p=await sGet("plan:week:"+tag,null);if(p)weeks.push(unpackWeek(p));}}
    const sd=await sGet("app:stammdaten",null);
    setData({weeks,stammdaten:normSd(sd)});
    const t=weekIndexForDate({weeks},today0());if(t>=0)setWi(t);
    setAntraegeS(await sGet("state:antraege",[]));
    setHinweiseS(await sGet("state:hinweise",{}));
    setConfS(await sGet("state:conf",{}));
    setWaStateS(await sGet("state:wa",{}));
    setMsgsS(await sGet("state:msgs",[]));
    setLohnS(await sGet("state:lohn",[]));
    setFinS(normFin(await sGet("state:finanzen",null)));
    setFuelwkS(await sGet("state:fuelwk",{}));
    setLohnAbS(await sGet("state:lohnabschluss",{}));
    setAbschlussS(await sGet("state:abschluss",{}));
    setQualisS(await sGet("state:qualis",[]));
    setRechnregS(await sGet("state:rechnreg",{stand:"",rows:[]}));
    setLnStateS(await sGet("state:ln",{}));
    setIstS(await sGet("state:ist",{}));
    setVerfS(await sGet("state:verf",{}));
    setBrettS(await sGet("state:brett",[]));
    setBrettAckS(await sGet("state:brettack",{}));
    setPsaqS(await sGet("state:psaq",{}));
    setAnwesenS(await sGet("state:anwesen",{}));
    setDispoProfilesS(await sGet("state:dispoprofiles",{}));
    setDispoMsgsS(await sGet("state:dispomsgs",[]));
    setShowroomS(await sGet("state:showroom",[]));
    const u=await sGet("app:ui",{theme:"hell",fs:"normal"});setUiS(u);applyUi(u);
    setLoaded(true);})();},[]);

  useEffect(()=>{if(!HAS_WS||DEMO)return;   // pas de sync temps réel en mode démo (sinon écrase les données de démonstration)
    const refresh=async()=>{
      setAntraegeS(await sGet("state:antraege",[]));
      setConfS(await sGet("state:conf",{}));
      setHinweiseS(await sGet("state:hinweise",{}));
      setMsgsS(await sGet("state:msgs",[]));
      setLohnS(await sGet("state:lohn",[]));
      setDispoMsgsS(await sGet("state:dispomsgs",[]));
      setShowroomS(await sGet("state:showroom",[]));
      setDispoProfilesS(await sGet("state:dispoprofiles",{}));};
    const t=setInterval(refresh,15000);                 // filet de sécurité
    const unsub=(window.storage&&window.storage.subscribe)?window.storage.subscribe(refresh):null; // temps réel instantané
    return()=>{clearInterval(t);if(unsub)unsub();};},[]);

  const setAntraege=(v)=>{setAntraegeS(v);sSet("state:antraege",v);};
  const setHinweise=(v)=>{setHinweiseS(v);sSet("state:hinweise",v);};
  const setConf=(v)=>{setConfS(v);sSet("state:conf",v);};
  const setWaState=(v)=>{setWaStateS(v);sSet("state:wa",v);};
  const setMsgs=(v)=>{setMsgsS(v);sSet("state:msgs",v);};
  const setLohn=(v)=>{setLohnS(v);sSet("state:lohn",v);};
  const setFin=(v)=>{setFinS(v);sSet("state:finanzen",v);};
  const setFuelwk=(v)=>{setFuelwkS(v);sSet("state:fuelwk",v);};
  const setLohnAb=(v)=>{setLohnAbS(v);sSet("state:lohnabschluss",v);};
  const setAbschluss=(v)=>{setAbschlussS(v);sSet("state:abschluss",v);};
  const setQualis=(v)=>{setQualisS(v);sSet("state:qualis",v);};
  const setRechnreg=(v)=>{setRechnregS(v);sSet("state:rechnreg",v);};
  const setLnState=(v)=>{setLnStateS(v);sSet("state:ln",v);};
  const setIst=(v)=>{setIstS(v);sSet("state:ist",v);};
  const setVerf=(v)=>{setVerfS(v);sSet("state:verf",v);};
  const setBrett=(v)=>{setBrettS(v);sSet("state:brett",v);};
  const setBrettAck=(v)=>{setBrettAckS(v);sSet("state:brettack",v);};
  const setPsaq=(v)=>{setPsaqS(v);sSet("state:psaq",v);};
  const setAnwesen=(v)=>{setAnwesenS(v);sSet("state:anwesen",v);};
  const setDispoProfiles=(v)=>{setDispoProfilesS(v);sSet("state:dispoprofiles",v);};
  const setDispoMsgs=(v)=>{setDispoMsgsS(v);sSet("state:dispomsgs",v);};
  const setShowroom=(v)=>{setShowroomS(v);sSet("state:showroom",v);};
  const setUi=(v)=>{setUiS(v);applyUi(v);sSet("app:ui",v);};
  const persistAll=async(d)=>{await sSet("plan:index",d.weeks.map(w=>w.tag));
    for(const w of d.weeks)await sSet("plan:week:"+w.tag,packWeek(w));
    await sSet("app:stammdaten",d.stammdaten);};
  const saveWeekDebounced=(w)=>{clearTimeout(saveT.current[w.tag]);
    saveT.current[w.tag]=setTimeout(()=>sSet("plan:week:"+w.tag,packWeek(w)),400);};

  const updateWeek=useCallback((i,mut)=>{setData(d=>{const weeks=d.weeks.slice();
    const w=JSON.parse(JSON.stringify(weeks[i]));mut(w);weeks[i]=w;saveWeekDebounced(w);
    return{...d,weeks};});},[]);
  const setStammdaten=(sd)=>{setData(d=>({...d,stammdaten:sd}));sSet("app:stammdaten",sd);};
  const addWeek=(mondayStr)=>{const m=new Date(mondayStr);m.setHours(0,0,0,0);
    const w={tag:weekTagFor(m),monday:m.toISOString(),blocks:[]};
    let created=false;
    setData(d=>{if((d?.weeks||[]).some(x=>x.tag===w.tag))return d;
      created=true;
      const weeks=[...(d?.weeks||[]),w].sort((a,b)=>String(a.monday).localeCompare(String(b.monday)));
      const nd={weeks,stammdaten:d?.stammdaten||demoData().stammdaten};persistAll(nd);
      setWi(weeks.findIndex(x=>x.tag===w.tag));return nd;});
    return created;};
  const copyWeek=(srcI)=>{setData(d=>{const src=d.weeks[srcI];const m=revDate(src.monday);if(!m)return d;
    const nmon=new Date(m);nmon.setDate(m.getDate()+7);
    const tag=weekTagFor(nmon);
    if(d.weeks.some(x=>x.tag===tag)){toast(tt("Zielwoche existiert bereits"),"warn");return d;}
    const blocks=JSON.parse(JSON.stringify(src.blocks));
    blocks.forEach(b=>b.days.forEach(D=>{D.status="";D.kritisch="";D.ln="";D.lo="";D.re="";}));
    const w={tag,monday:nmon.toISOString(),blocks};
    const weeks=[...d.weeks,w].sort((a,b)=>String(a.monday).localeCompare(String(b.monday)));
    const nd={...d,weeks};persistAll(nd);
    setWi(weeks.findIndex(x=>x.tag===tag));toast("Woche kopiert → "+tag);return nd;});};

  const loadFile=(f)=>{const rd=new FileReader();
    rd.onload=async(e)=>{try{const wb=XLSX.read(e.target.result,{type:"array",cellDates:true});
      const p=parseWorkbook(wb);if(!p.weeks.length)throw new Error("Keine Wochenblätter gefunden");
      const oldSd=data?.stammdaten;const merged=p.stammdaten;
      if(oldSd){merged.dispoPin=oldSd.dispoPin||"2026";merged.loehne=oldSd.loehne||{};merged.psa=oldSd.psa||{};
        merged.baustellenAdr=oldSd.baustellenAdr||{};
        merged.rollen={...ROLLEN_DEF,...(oldSd.rollen||{})};
        if(oldSd.zuschlaege)merged.zuschlaege=oldSd.zuschlaege;
        merged.chefTel=oldSd.chefTel||"";merged.fuelBudget=oldSd.fuelBudget||0;merged.zielStunden=oldSd.zielStunden||40;
        // Union des Mitarbeiter : aucun perdu entre les imports (le fichier gagne, PIN existant conservé).
        const byId=new Map((oldSd.mitarbeiter||[]).map(m=>[m.id,m]));
        merged.mitarbeiter.forEach(m=>{const o=byId.get(m.id);byId.set(m.id,o?{...m,pin:o.pin||m.pin}:m);});
        merged.mitarbeiter=[...byId.values()];}
      // Journal des fichiers importés (nom + nb de semaines + date) — pour savoir quels trimestres sont déjà là.
      const fname=(f&&f.name)||"Import";
      const prevImp=(oldSd&&oldSd.imports)||[];
      merged.imports=[...prevImp.filter(x=>x.name!==fname),{name:fname,ts:new Date().toISOString(),n:p.weeks.length}];
      // Fusion des SEMAINES : on ACCUMULE les trimestres (continuité annuelle des calculs).
      // Une semaine ré-importée (même tag) est remplacée ; les autres semaines déjà chargées sont conservées.
      const impTags=new Set(p.weeks.map(w=>w.tag));
      const kept=(data?.weeks||[]).filter(w=>!impTags.has(w.tag));
      const allWeeks=[...kept,...p.weeks].sort((a,b)=>String(a.monday||"").localeCompare(String(b.monday||"")));
      const nd={weeks:allWeeks.map(u=>unpackWeek(packWeek(u))),stammdaten:normSd(merged)};
      setData(nd);const t=weekIndexForDate(nd,today0());setWi(t>=0?t:0);
      await persistAll(nd);
      toast(`Import: ${p.weeks.length} Wochen geladen · insgesamt ${nd.weeks.length} Wochen · ${merged.mitarbeiter.length} MA`);}
      catch(err){toast("Import-Fehler: "+err.message,"err");}};
    rd.readAsArrayBuffer(f);};
  const importSharePoint=async()=>{try{
    const mod=await import("./sharepoint.js");
    if(!mod.sharepointConfigured()){toast("SharePoint noch nicht konfiguriert (Client-ID in .env fehlt).","warn");return;}
    const url=window.prompt("SharePoint-Link zur Excel-Datei einfügen:","");
    if(!url)return;
    toast("SharePoint: Datei wird geladen …");
    const buf=await mod.downloadSharePointExcel(url);
    loadFile(new Blob([buf]));
  }catch(e){toast("SharePoint-Fehler: "+(e&&e.message||e),"err");}};
  const clearWeeks=()=>{if(!confirm("Alle importierten Wochen (Einsatzplanung) wirklich entfernen? Mitarbeiter, Löhne und Einstellungen bleiben erhalten."))return;
    const nd={weeks:[],stammdaten:{...data.stammdaten,imports:[]}};setData(nd);setWi(0);persistAll(nd);toast("Einsatzplanung entfernt — Wochen geleert");};
  const useDemo=async()=>{const d=demoData();
    const nd={weeks:d.weeks.map(w=>unpackWeek(packWeek(w))),stammdaten:normSd(d.stammdaten)};
    setData(nd);setWi(d.weeks.length>1?1:0);await persistAll(nd);
    const S=d.demoStates||{};
    setAntraege(S.antraege||[]);setMsgs(S.msgs||[]);setBrett(S.brett||[]);setBrettAck(S.brettack||{});
    setLnState(S.ln||{});setIst(S.ist||{});setVerf(S.verf||{});setAnwesen(S.anwesen||{});setPsaq(S.psaq||{});
    setQualis(S.qualis||[]);setFuelwk(S.fuelwk||{});setHinweise(S.hinweise||{});setConf(S.conf||{});
    setRechnreg(S.rechnreg||{stand:"",rows:[]});setFin(normFin(S.finanzen||null));
    setDispoProfiles(S.dispoprofiles||{});setDispoMsgs(S.dispomsgs||[]);setShowroom(S.showroom||[]);
    toast("Demo geladen — alle Rollen & Szenarien aktiv (Rollen-PINs 1111–7777, Master 2026)");};

  if(!loaded)return<div className="boot"><style>{css}</style><div className="boot-in"><span className="dot"/>Josan Einsatzplanung lädt …</div></div>;

  const shared={data,wi,setWi,antraege,setAntraege,hinweise,setHinweise,conf,setConf,waState,setWaState,
    msgs,setMsgs,lohn,setLohn,fin,setFin,fuelwk,setFuelwk,lohnAb,setLohnAb,abschluss,setAbschluss,
    qualis,setQualis,rechnreg,setRechnreg,lnState,setLnState,ist,setIst,verf,setVerf,
    brett,setBrett,brettAck,setBrettAck,psaq,setPsaq,anwesen,setAnwesen,ui,setUi,toast,setStammdaten,clearWeeks,importSharePoint,demoOn,setDemoMode};

  setActiveLang((screen==="ma"&&session?.name)
    ?((data?.stammdaten?.mitarbeiter.find(m=>m.name===session.name)?.sprache)||ui.lang||"de")
    :(ui.lang||"de"));

  // Connecté via un compte, mais AUCUNE donnée en base → import (Disposition) ou patienter (Mitarbeiter)
  if(account&&!data)
    return(<div className="app-bg"><style>{css}</style>
      <div style={{minHeight:"100svh",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:14,padding:24,textAlign:"center",fontFamily:"Inter, sans-serif"}}>
        <div style={{fontWeight:900,fontSize:20}}>Noch keine Daten</div>
        {account.role==="disposition"?<>
          <div style={{color:"#7E8B9C",maxWidth:340,fontSize:14,lineHeight:1.5}}>Bitte einen Einsatzplan importieren, um zu starten.</div>
          <button className="btn-prim" style={{maxWidth:240}} onClick={()=>fileRef.current.click()}>{tt("Excel importieren")}</button>
        </>:<div style={{color:"#7E8B9C",maxWidth:340,fontSize:14,lineHeight:1.5}}>Dein Plan ist noch nicht verfügbar. Bitte später erneut versuchen.</div>}
        {onSignOut&&<button className="linkbtn" onClick={onSignOut}>{tt("Abmelden")}</button>}
      </div>
      <input ref={fileRef} type="file" accept=".xlsx" style={{display:"none"}} onChange={(e)=>{if(e.target.files[0])loadFile(e.target.files[0]);e.target.value="";}}/>
    </div>);
  // Compte Mitarbeiter sans fiche correspondante dans les Stammdaten :
  // on l'explique au lieu de laisser l'écran bloqué sur « Lädt … ».
  if(account&&!session&&maUnmatched)
    return(<div className="app-bg"><style>{css}</style>
      <div style={{minHeight:"100svh",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:14,padding:24,textAlign:"center",fontFamily:"Inter, sans-serif"}}>
        <div style={{fontSize:40}}>👤</div>
        <div style={{fontWeight:900,fontSize:19}}>Konto noch nicht zugeordnet</div>
        <div style={{color:"#7E8B9C",maxWidth:360,fontSize:14,lineHeight:1.5}}>
          Dieses Konto ({account.email||"—"}) ist noch keiner Mitarbeiter-Stammdatei zugeordnet.
          Die Disposition verknüpft es unter <b>Stammdaten → Zugriff</b> mit deinem Namen.
        </div>
        {onSignOut&&<button className="linkbtn" onClick={onSignOut}>{tt("Abmelden")}</button>}
      </div></div>);
  // Auto-connexion en cours (données présentes, session en attribution)
  if(account&&!session)
    return(<div className="app-bg"><style>{css}</style>
      <div style={{minHeight:"100svh",display:"flex",alignItems:"center",justifyContent:"center",color:"#8894A2",fontFamily:"Inter, sans-serif"}}>Lädt …</div></div>);

  return(<div className={"app-bg"+(demoOn?" demoact":"")}><style>{css}</style>
    {demoOn&&<div className="demo-bar no-print">
      <span className="demo-badge">🎭 Demo</span>
      <DemoRolePicker
        value={session?.role==="ma"?("m:"+session.name):("d:"+(session?.drole||"master"))}
        label={session?.role==="ma"?(session.name||"Mitarbeiter"):tt(DROLE_LABEL[session?.drole||"master"])}
        icon={session?.role==="ma"?"👤":DROLE_IC[session?.drole||"master"]}
        mitarbeiter={data?.stammdaten?.mitarbeiter}
        onPick={applyDemoRole}/>
      <button className="demo-exit" onClick={()=>setDemoMode(false)} title={tt("Demo-Modus beenden")}>✕</button>
    </div>}
    {welcome&&<WelcomeSplash {...welcome} onDone={()=>setWelcome(null)}/>}
    {screen==="landing"&&<Login data={data} ui={ui} setUi={setUi} onFile={()=>fileRef.current.click()} onDemo={useDemo} onSharePoint={importSharePoint}
      onDispo={(pin,role)=>{const p=String(pin||"");if(!p)return "Bitte PIN eingeben.";
        const sd=data?.stammdaten;
        if(role==="master"){
          if(p===String(sd?.dispoPin||"2026")){setSession({role:"dispo",drole:"master"});setScreen("dispo");return true;}
          return "PIN falsch.";}
        const rl=(sd?.rollen)||{};
        if(!rl[role])return "Rolle deaktiviert — PIN unter Stammdaten → ZUGRIFF hinterlegen.";
        if(p===String(rl[role])){setSession({role:"dispo",drole:role});setScreen("dispo");return true;}
        return "PIN falsch.";}}
      onMA={(name,pin)=>{const m=data?.stammdaten?.mitarbeiter.find(x=>x.name===name);
        if(!m||pin!==(m.pin||"0000"))return false;setSession({role:"ma",name});setScreen("ma");return true;}}/>}
    {screen==="dispo"&&viewAsMa&&data&&<MA {...shared} name={viewAsMa} viewAs
      onHome={()=>setViewAsMa(null)}/>}
    {screen==="dispo"&&!viewAsMa&&data&&<Dispo {...shared} drole={session?.drole||"master"} account={account}
      dispoProfiles={dispoProfiles} setDispoProfiles={setDispoProfiles}
      dispoMsgs={dispoMsgs} setDispoMsgs={setDispoMsgs} showroom={showroom} setShowroom={setShowroom}
      updateWeek={updateWeek} addWeek={addWeek} copyWeek={copyWeek}
      onExport={()=>{exportWorkbook(data);toast(tt("Excel exportiert"));}} onImport={()=>fileRef.current.click()}
      onViewAsMa={setViewAsMa}
      onHome={()=>{if(onSignOut)onSignOut();else{setScreen("landing");setSession(null);}}}/>}
    {screen==="ma"&&data&&<MA {...shared} name={session.name}
      onHome={()=>{if(onSignOut)onSignOut();else{setScreen("landing");setSession(null);}}}/>}
    <input ref={fileRef} type="file" accept=".xlsx" style={{display:"none"}}
      onChange={(e)=>{if(e.target.files[0])loadFile(e.target.files[0]);e.target.value="";}}/>
    <div className="toasts">{toasts.map(t=><div key={t.id} className={"toast "+t.type}>{t.msg}</div>)}</div>
  </div>);
}

// ================================================================
// LOGIN
// ================================================================
function Login({data,onFile,onDemo,onDispo,onMA,ui,setUi,onSharePoint}){
  const[tab,setTab]=useState("ma");const[sel,setSel]=useState("");const[pin,setPin]=useState("");
  const[dpin,setDpin]=useState("");const[dsel,setDsel]=useState("master");const[err,setErr]=useState("");
  const names=data?data.stammdaten.mitarbeiter.map(m=>m.name):[];
  const G=data?{w:data.weeks.length,ma:data.stammdaten.mitarbeiter.length,
    s:allEinsaetze(data).length,h:fmtH(allEinsaetze(data).reduce((s,e)=>s+e.net,0))}:null;
    return(<div className="login">
    <div className="lg-brand"><div className="lg-deco"/>
      <div className="lg-brand-in">
        <div className="lg-logo"><LogoChip h={56}/></div>
        <h1>Einsatz&shy;planung</h1>
        <p>{tt("Planen · Bestätigen · Erinnern · Auswerten.")}<br/>{tt("Excel bleibt verbunden — Import & Export in beide Richtungen.")}</p>
        <div className={"mode-badge "+MODE}>{MODE==="team"?"● Team-Modus · geteilte Daten (für alle Nutzer dieser App sichtbar)":"● Lokaler Modus · Daten bleiben auf diesem Gerät"}</div>
        {G&&<div className="lg-kpis">
          <div><b>{G.w}</b><span>{tt("Wochen")}</span></div><div><b>{G.ma}</b><span>{tt("Mitarbeiter")}</span></div>
          <div><b>{G.s}</b><span>{tt("Einsätze")}</span></div><div><b>{G.h}</b><span>{tt("Netto h")}</span></div></div>}
      </div></div>
    <div className="lg-form">
      <div className="lg-card">
        {setUi&&<select className="lang-sel lg-lang no-print" value={(ui&&ui.lang)||"de"} title={tt("Sprache / Language")}
          onChange={e=>setUi({...ui,lang:e.target.value})}>
          {LANGS.map(([k,l])=><option key={k} value={k}>{l}</option>)}</select>}
        <div className="seg"><button className={tab==="ma"?"on":""} onClick={()=>{setTab("ma");setErr("");}}>{tt("Mitarbeiter")}</button>
          <button className={tab==="dispo"?"on":""} onClick={()=>{setTab("dispo");setErr("");}}>{tt("Disposition")}</button></div>
        {tab==="ma"?(<>
          <label className="lbl">{tt("Name")}</label>
          <select className="inp" value={sel} onChange={e=>{setSel(e.target.value);setErr("");}} disabled={!data}>
            <option value="">{data?tt("— wählen —"):tt("erst Daten laden")}</option>{names.map(n=><option key={n}>{n}</option>)}</select>
          <label className="lbl">PIN</label>
          <input className="inp" inputMode="numeric" value={pin} placeholder={tt("4-stellig")} type="password"
            onChange={e=>{setPin(e.target.value);setErr("");}}
            onKeyDown={e=>e.key==="Enter"&&(onMA(sel,pin)||setErr(tt("Name oder PIN falsch.")))}/>
          {err&&<div className="errbox">{err}</div>}
          <button className="btn-prim" disabled={!sel} onClick={()=>{if(!onMA(sel,pin))setErr(tt("Name oder PIN falsch."));}}>{tt("Anmelden")}</button>
          <div className="hint">{tt("PIN: letzte 4 Ziffern der Telefonnummer, sonst 0000 — änderbar im Profil oder durch die Disposition.")}</div></>)
        :(<>
          <label className="lbl">{tt("Rolle")}</label>
          <select className="inp" value={dsel} onChange={e=>{setDsel(e.target.value);setErr("");}}>
            {["master",...DROLE_ORDER].map(k=><option key={k} value={k}>{tt(DROLE_LABEL[k])}</option>)}</select>
          <label className="lbl">PIN</label>
          <input className="inp" inputMode="numeric" type="password" value={dpin}
            placeholder={dsel==="master"?"Standard: 2026":"PIN — Rolle "+DROLE_LABEL[dsel]}
            onChange={e=>{setDpin(e.target.value);setErr("");}}
            onKeyDown={e=>{if(e.key==="Enter"){const r=onDispo(dpin,dsel);if(r!==true)setErr(r||"PIN falsch.");}}}/>
          {err&&<div className="errbox">{err}</div>}
          <button className="btn-prim" onClick={()=>{const r=onDispo(dpin,dsel);if(r!==true)setErr(r||"PIN falsch.");}}>{tt("Disposition öffnen")}</button>
          <div className="hint">{tt("Zuerst Rolle wählen, dann PIN. Master-Standard: 2026. Rollen-PINs vergibt Master/Chefin unter Stammdaten → ZUGRIFF (leeres Feld = Rolle deaktiviert).")}</div></>)}
        <div className="lg-div"/>
        <div className="lg-src">
          <button className="btn-dark sm" onClick={onFile}>{I.excel}<span>{tt("Excel importieren")}</span></button>
          {onSharePoint&&<button className="btn-ghost sm" onClick={onSharePoint}>☁ SharePoint</button>}
          <button className="btn-ghost sm" onClick={onDemo}>{tt("Demo laden")}</button></div>
      </div>
      <div className="lg-foot">Josan-Bahnbetrieb · Einsatzplanung V15.1</div>
    </div></div>);
}

// ================================================================
// WEEK PICKER
// ================================================================
function WeekPicker({data,wi,setWi}){
  if(!data.weeks.length)return null;
  return(<div className="wp">
    <button onClick={()=>setWi(Math.max(0,wi-1))} disabled={wi===0}>‹</button>
    <select value={wi} onChange={e=>setWi(+e.target.value)}>
      {data.weeks.map((w,i)=><option key={w.tag} value={i}>{weekLabel(w)}</option>)}</select>
    <button onClick={()=>setWi(Math.min(data.weeks.length-1,wi+1))} disabled={wi===data.weeks.length-1}>›</button></div>);
}

// ================================================================
// DISPO — Sidebar mit Gruppen
// ================================================================
const NAVG=[
 ["STEUERUNG",[["cockpit","Cockpit",I.cockpit],["monat","Monat & Statistik",I.chart],["finanzen","Kosten & Erlöse",I.euro]]],
 ["PLANUNG",[["plan","Wochenplan",I.plan],["quartal","Wochen-Übersicht",I.grid],["bilanz","Wochenbilanz",I.rows],["fuel","Kraftstoff",I.fuel],["material","Material",I.box],["ln","Leistungsnachweise",I.check]]],
 ["KOMMUNIKATION",[["wa","WhatsApp",I.send],["msgs","Mitteilungen",I.mail],["antr","Anträge",I.inbox]]],
 ["VERWALTUNG",[["lohn","Lohnabrechnungen",I.doc],["lohnmonat","Lohn-Monat",I.calc],["loehne","Stundenlöhne",I.wallet],["speicher","Speicher",I.grid],["stamm","Stammdaten",I.users]]],
 ["TEAM",[["konto","Mein Konto",I.user],["showroom","Showroom",I.chat]]]];
// Sélecteur de rôle en démo — menu déroulant raffiné (sections + icônes + avatars)
function DemoRolePicker({value,label,icon,mitarbeiter,onPick}){
  const[open,setOpen]=useState(false);
  const roles=["master",...DROLE_ORDER];
  return(<div className={"drp"+(open?" open":"")}>
    <button className="drp-btn" onClick={()=>setOpen(o=>!o)}><span className="drp-cur"><span className="drp-ic">{icon}</span><span className="drp-lbl">{label}</span></span><i>▾</i></button>
    {open&&<><div className="drp-ov" onClick={()=>setOpen(false)}/>
    <div className="drp-panel">
      <div className="drp-sec">Disposition</div>
      {roles.map(k=><button key={k} className={"drp-item"+(value==="d:"+k?" on":"")} onClick={()=>{onPick("d:"+k);setOpen(false);}}><span className="drp-ic">{DROLE_IC[k]}</span>{tt(DROLE_LABEL[k])}</button>)}
      <div className="drp-sec">Mitarbeiter</div>
      <button className={"drp-item"+(value==="new"?" on":"")} onClick={()=>{onPick("new");setOpen(false);}}><span className="drp-ic">🆕</span>{tt("Neuer Mitarbeiter (Einrichtung)")}</button>
      {(mitarbeiter||[]).map(m=><button key={m.id} className={"drp-item"+(value==="m:"+m.name?" on":"")} onClick={()=>{onPick("m:"+m.name);setOpen(false);}}><Avatar id={m.id} name={m.name} size={22}/>{m.name}</button>)}
    </div></>}
  </div>);
}

// Modal réutilisable : changer son propre mot de passe (Supabase)
function PasswordModal({onClose,toast,demo}){
  const[p1,setP1]=useState("");const[p2,setP2]=useState("");const[show,setShow]=useState(false);
  const[busy,setBusy]=useState(false);const[err,setErr]=useState("");
  const save=async()=>{if(p1.length<6){setErr(tt("Passwort: mindestens 6 Zeichen"));return;}
    if(p1!==p2){setErr(tt("Passwörter stimmen nicht überein"));return;}
    if(demo){toast&&toast(tt("Passwort geändert"));onClose();return;}   // démo : simulation, aucun vrai changement
    setBusy(true);const{error}=await supabase.auth.updateUser({password:p1});setBusy(false);
    if(error){setErr(error.message);return;}toast&&toast(tt("Passwort geändert"));onClose();};
  return(<div className="modal-bg" onClick={e=>e.target===e.currentTarget&&onClose()}>
    <div className="modal">
      <div className="modal-h"><span className="antrag-ic" style={{background:C.prim}}>🔑</span>
        <b>{tt("Passwort ändern")}</b><button className="m-x" onClick={onClose}>×</button></div>
      <label className="lbl">{tt("Neues Passwort")}</label>
      <input className="inp" type={show?"text":"password"} value={p1} onChange={e=>{setP1(e.target.value);setErr("");}} autoComplete="new-password"/>
      <label className="lbl">{tt("Wiederholen")}</label>
      <input className="inp" type={show?"text":"password"} value={p2} onChange={e=>{setP2(e.target.value);setErr("");}} autoComplete="new-password"/>
      <button type="button" className="linkbtn" onClick={()=>setShow(s=>!s)}>{show?"🙈 "+tt("verbergen"):"👁 "+tt("Passwort anzeigen")}</button>
      {err&&<div className="hint" style={{color:C.red}}>{err}</div>}
      <div className="m-actions"><button className="btn-ghost" onClick={onClose} disabled={busy}>{tt("Abbrechen")}</button>
        <button className="btn-prim" style={{width:"auto"}} disabled={busy} onClick={save}>{busy?"…":tt("Passwort speichern")}</button></div>
    </div></div>);
}

// "Mitarbeiter-Ansicht" (Master/Chefin) — groupe de nav identique aux autres, avec avatars
function MaViewSwitch({list,onPick}){
  const[open,setOpen]=useState(false);
  return(<div className={"side-grp mvs-grp"+(open?" gopen":"")}>
    <button className="side-grp-h" onClick={()=>setOpen(o=>!o)}><span>{tt("Mitarbeiter-Ansicht")}</span><i className="grp-caret">›</i></button>
    <div className="side-grp-items">
      {list.map(m=><button key={m.id} onClick={()=>onPick(m.name)}><Avatar id={m.id} name={m.name} size={22}/><span>{m.name}</span></button>)}</div>
  </div>);
}
function Dispo(props){
  const{data,wi,setWi,antraege,msgs,onHome,drole,ui,setUi,onViewAsMa}=props;
  const[pwModal,setPwModal]=useState(false);
  // Auto-inscription dans l'annuaire Dispo (partagé) : chaque accès apparaît pour la
  // messagerie & le Showroom, même sans être Master. N'écrit que si absent / rôle changé.
  useEffect(()=>{const em=emLow(props.account?.email);
    if(!em||!props.setDispoProfiles)return;
    const cur=(props.dispoProfiles||{})[em];
    if(!cur||cur.drole!==drole){
      props.setDispoProfiles({...(props.dispoProfiles||{}),[em]:{...(cur||{}),email:props.account.email,drole}});}
  // eslint-disable-next-line
  },[props.account?.email,drole,props.dispoProfiles]);
  const allow=DISPO_ALLOW[drole]||DISPO_ALLOW.master;
  const NAV=NAVG.map(([grp,items])=>[grp,items.filter(it=>allow.includes(it[0]))]).filter(g=>g[1].length);
  const[view,setView]=useState(allow[0]||"cockpit");
  const[menuOpen,setMenuOpen]=useState(false);
  const[openGrp,setOpenGrp]=useState(()=>{const v=allow[0]||"cockpit";return (NAVG.find(g=>g[1].some(it=>it[0]===v))||NAVG[0]||["",[]])[0];});
  const week=data.weeks[wi];
  const seesAntrag=(a)=>drole==="einsatzleiter"?(a.typ==="urlaub"||a.typ==="krank"):true;
  const topics=ROLE_TOPICS[drole]||Object.keys(TOPICS);
  const openA=antraege.filter(a=>a.status==="eingereicht"&&seesAntrag(a)).length;
  const unread=msgs.filter(m=>m.from==="ma"&&!m.rd&&topics.includes(msgTopic(m))).length;
  const lnOffen=(()=>{if(!week)return 0;let n=0;
    week.blocks.forEach((b,bi)=>{for(let d=0;d<7;d++){const D=b.days[d];
      if(!(D.uhrzeit||D.kunde||D.anr))continue;
      const rec=(props.lnState||{})[lnKey(week.tag,bi,d)];
      if(!rec||rec.st==="abgelehnt")n++;}});return n;})();
  const badge=(id)=>id==="antr"&&openA>0?openA:id==="msgs"&&unread>0?unread:id==="ln"&&lnOffen>0?lnOffen:0;
  const label=NAVG.flatMap(g=>g[1]).find(n=>n[0]===view)?.[1]||"";
  const go=(v)=>{if(allow.includes(v))setView(v);};
  return(<div className="shell">
    <aside className={"side no-print"+(menuOpen?" open":"")}>
      <div className="side-brand"><LogoChip h={30}/>
        <div className="side-wordmark"><b>JOSAN</b><span>Cockpit</span></div>
        <button className="side-close no-print" onClick={()=>setMenuOpen(false)} aria-label="Menü schließen">✕</button></div>
      <nav className="side-nav">
      {NAV.map(([grp,items])=>{const gopen=openGrp===grp;const gb=items.reduce((s,it)=>s+badge(it[0]),0);return(<div key={grp} className={"side-grp"+(gopen?" gopen":"")}>
        <button className="side-grp-h" onClick={()=>setOpenGrp(gopen?null:grp)}><span>{tt(grp)}</span>{gb>0&&<i className="grp-alert">{gb}</i>}<i className="grp-caret">›</i></button>
        <div className="side-grp-items">{items.map(([id,lbl,ic])=>(<button key={id} className={view===id?"on":""} onClick={()=>{setView(id);setMenuOpen(false);}}>
          {ic}<span>{tt(lbl)}</span>{badge(id)>0&&<i className="badge">{badge(id)}</i>}</button>))}</div>
      </div>);})}
      {onViewAsMa&&(drole==="master"||drole==="chefin")&&(data?.stammdaten?.mitarbeiter?.length>0)&&
        <MaViewSwitch list={data.stammdaten.mitarbeiter} onPick={(name)=>{onViewAsMa(name);setMenuOpen(false);}}/>}
      </nav>
      <div className="side-foot">
        <div className="ui-tgl no-print">
          <button title={tt("Hell / Dunkel")} onClick={()=>setUi({...ui,theme:ui.theme==="dunkel"?"hell":"dunkel"})}>{ui.theme==="dunkel"?"☀️":"🌙"}</button>
          <button title={tt("Schriftgröße")} onClick={()=>setUi({...ui,fs:ui.fs==="gross"?"normal":"gross"})}>{ui.fs==="gross"?"🔡":"🔠"}</button>
          <button title={tt("Passwort ändern")} onClick={()=>setPwModal(true)}>🔑</button></div>
        <select className="lang-sel no-print" value={ui.lang||"de"} title={tt("Sprache / Language")}
          onChange={e=>setUi({...ui,lang:e.target.value})}>
          {LANGS.map(([k,l])=><option key={k} value={k}>{l}</option>)}</select>
        <div className={"mode-pill "+MODE}>{MODE==="team"?"Team-Modus":"Lokal"}</div>
        <button className="side-out" onClick={onHome}>{I.logout}<span>Abmelden</span></button></div>
    </aside>
    {menuOpen&&<div className="side-ov no-print" onClick={()=>setMenuOpen(false)}/>}
    <main className="main">
      <header className="mainbar no-print">
        <button className="burger no-print" onClick={()=>setMenuOpen(true)} aria-label="Menu">☰</button>
        <div className="mainbar-t">{tt(label)}</div>
        {["plan","bilanz","wa","fuel","material","ln"].includes(view)&&week&&<WeekPicker data={data} wi={wi} setWi={setWi}/>}
        <div className="mainbar-tools no-print">
          <button className="mbt" title={tt("Hell / Dunkel")} onClick={()=>setUi({...ui,theme:ui.theme==="dunkel"?"hell":"dunkel"})}>{ui.theme==="dunkel"?"☀️":"🌙"}</button>
          <select className="mbt-lang" value={ui.lang||"de"} title={tt("Sprache / Language")} onChange={e=>setUi({...ui,lang:e.target.value})}>{LANGS.map(([k,l])=><option key={k} value={k}>{l}</option>)}</select>
          <button className="mbt" title={tt("Passwort ändern")} onClick={()=>setPwModal(true)}>🔑</button>
          <button className="mbt" title={tt("Abmelden")} onClick={onHome}>{I.logout}</button>
        </div>
      </header>
      <div className="content">
        {!data.weeks.length&&(drole==="master"||drole==="chefin")&&<div className="import-banner no-print">
          <span>📥 {tt("Noch kein Einsatzplan geladen — importiere deine Excel-Datei, um zu starten.")}</span>
          <button className="btn-prim" style={{width:"auto"}} onClick={props.onImport}>{tt("Excel importieren")}</button></div>}
        {view==="cockpit"&&<Cockpit {...props} goto={(v,i)=>{if(i!=null)setWi(i);go(v);}}/>}
        {view==="monat"&&<MonatView {...props}/>}
        {view==="plan"&&<PlanEdit {...props} week={week}/>}
        {view==="quartal"&&<QuartalView data={data} openWeek={(i)=>{setWi(i);go("plan");}}/>}
        {view==="bilanz"&&(week?<Bilanz week={week} sd={data.stammdaten} drole={drole}/>:<Empty>Keine Woche vorhanden.</Empty>)}
        {view==="fuel"&&<KraftstoffView {...props} week={week} drole={drole}/>}
        {view==="material"&&<MaterialView {...props} week={week}/>}
        {view==="wa"&&(week?<WhatsAppExport {...props} week={week} drole={drole}/>:<Empty>Keine Woche vorhanden.</Empty>)}
        {view==="msgs"&&<MsgsView {...props} topics={topics}/>}
        {view==="antr"&&<Antraege {...props}/>}
        {view==="lohn"&&<LohnView {...props}/>}
        {view==="lohnmonat"&&<LohnMonatView {...props}/>}
        {view==="loehne"&&<LohnSaetzeView {...props}/>}
        {view==="finanzen"&&<FinanzenView {...props}/>}
        {view==="ln"&&<LNView {...props} week={week} drole={drole}/>}
        {view==="speicher"&&<SpeicherView {...props}/>}
        {view==="stamm"&&<Stammdaten {...props} onExport={props.onExport} onImport={props.onImport}/>}
        {view==="konto"&&<KontoView account={props.account} drole={drole} data={data} toast={props.toast} demoOn={props.demoOn}
          dispoProfiles={props.dispoProfiles} setDispoProfiles={props.setDispoProfiles}/>}
        {view==="showroom"&&<ShowroomView account={props.account} drole={drole} toast={props.toast} demoOn={props.demoOn}
          dispoProfiles={props.dispoProfiles} setDispoProfiles={props.setDispoProfiles}
          dispoMsgs={props.dispoMsgs} setDispoMsgs={props.setDispoMsgs}
          showroom={props.showroom} setShowroom={props.setShowroom}/>}
      </div>
    </main>
    {pwModal&&<PasswordModal onClose={()=>setPwModal(false)} toast={props.toast}/>}
  </div>);
}

// ---------- COCKPIT ----------
function Cockpit({data,antraege,conf,msgs,goto,qualis,drole,waState,fin,fuelwk,abschluss,setAbschluss,ist,setIst,anwesen,verf}){
  const now=today0();
  const twi=weekIndexForDate(data,now);
  const week=twi>=0?data.weeks[twi]:null;
  const tag=week?Math.floor((now-revDate(week.monday))/86400000):null;
  const E=week?weekEinsaetze(week):[];
  const heute=E.filter(e=>e.tag===tag).sort((a,b)=>(a.von||"").localeCompare(b.von||""));
  const S=week?computeWeek(week):null;
  const abs=useMemo(()=>buildAbsences(antraege),[antraege]);
  const ruhe=useMemo(()=>{if(!week)return[];const m=revDate(week.monday);
    return m?ruheVerstoesse(data,new Date(m.getTime()-86400000),new Date(m.getTime()+8*86400000)):[];},[data,week]);
  const trend=useMemo(()=>{const wks=data.weeks.slice(-12);
    const hs=wks.map(w=>computeWeek(w).net/60);
    let gw=null;const Fh=normFin(fin);
    if((Fh.rechnungen||[]).length){const G=buildGeld(data,fin,{fuelwk});
      gw=wks.map(w=>{const i=data.weeks.indexOf(w);
        return G.valid.filter(e=>e.wi===i).reduce((s,e)=>s+(G.erloes[e.id]||0)-(G.lohnBy[e.id]||0)-(G.fuelBy[e.id]||0),0);});}
    return{wks,hs,gw};},[data,fin,fuelwk]);
  const withE=[...new Set(E.map(e=>e.name))];
  const confN=week?withE.filter(n=>conf[`${week.tag}_${n}`]).length:0;
  const openA=antraege.filter(a=>a.status==="eingereicht");
  const unread=msgs.filter(m=>m.from==="ma"&&!m.rd).length;
  const warns=[];
  if(week){S.doppel.forEach(d=>warns.push({t:`Doppelschicht (Gemeldet): ${d.name} am ${tt(DAYS[d.tag])}`,c:C.amber}));
    E.forEach(e=>{const a=isAbsent(abs,e.name,dayDate(week.monday,e.tag));
      if(a)warns.push({t:`${e.name} ist am ${tt(DAYS[e.tag])} ${a==="Krank"?"krankgemeldet":"abwesend ("+a+")"} — aber eingeplant (${e.baustelle})`,c:C.red});});
    blockDays(week).filter(b=>b.kritisch).forEach(b=>warns.push({t:`Kritisch: ${b.name} (${tt(DAYS[b.tag])})`,c:C.red}));
    S.pend.forEach(b=>warns.push({t:`Ausfall OHNE Entscheidung (bezahlt/unbezahlt): ${b.name} (${tt(DAYS[b.tag])}) — zählt bis dahin nirgends`,c:C.red}));}
  ruhe.forEach(r=>warns.push({t:`Ruhezeit ${r.gap.toFixed(1)} h < 11 h: ${r.name} (${tt(DAYS[r.vonE.tag])} → ${tt(DAYS[r.zuE.tag])})`,c:C.red}));
  (qualis||[]).forEach(qq=>{if(!qq.ablauf)return;const dl=Math.floor((revDate(qq.ablauf)-today0())/86400000);
    if(dl<30){const nm=data.stammdaten.mitarbeiter.find(m=>m.id===qq.maId)?.name||"?";
      warns.push({t:dl<0?`Nachweis ABGELAUFEN: ${qq.name} — ${nm}`:`Nachweis läuft in ${dl} Tagen ab: ${qq.name} — ${nm}`,c:dl<0?C.red:C.amber});}});
  msgs.filter(m=>m.from==="ma"&&!m.rd&&msgTopic(m)==="problem").forEach(m=>
    warns.push({t:`⚠ Problem gemeldet — ${m.name}: ${m.text.replace(/^⚠?\s*PROBLEM\s*·?\s*/i,"").slice(0,90)}`,c:C.red}));
  msgs.filter(m=>m.from==="ma"&&!m.rd&&m.text&&m.text.startsWith("✋ ABSAGE")).forEach(m=>
    warns.push({t:`${m.text.slice(0,110)} — ${m.name}`,c:C.amber}));
  if(week)E.forEach(e=>{const m=maByName(data.stammdaten,e.name);const dd=dayDate(week.monday,e.tag);
    if(m&&dd&&((verf||{})[m.id]||{})[isoDay(dd)]==="nein")
      warns.push({t:`Verfügbarkeits-Konflikt: ${e.name} hat ${tt(DAYS[e.tag])} als „kann nicht“ gemeldet — ist aber eingeplant (${e.baustelle})`,c:C.red});});
  const bdays=(data.stammdaten.mitarbeiter||[]).filter(m=>{if(!m.geburtstag)return false;
    const b=new Date(m.geburtstag);return !isNaN(b)&&b.getDate()===now.getDate()&&b.getMonth()===now.getMonth();});
  const istOffen=Object.entries(ist||{}).filter(([,r])=>r&&r.st==="offen");
  bdays.forEach(m=>{const age=now.getFullYear()-new Date(m.geburtstag).getFullYear();
    warns.unshift({t:`🎂 Heute hat ${m.name} Geburtstag (${age}) — die App gratuliert automatisch in seiner Sprache.`,c:"#C29A4B"});});
  const seen=new Set();const uw=warns.filter(w=>!seen.has(w.t)&&seen.add(w.t));
  return(<div>
    <div className="cock-head">
      <div><div className="cock-date">{now.toLocaleDateString("de-DE",{weekday:"long",day:"2-digit",month:"long",year:"numeric"})}</div>
        <div className="cock-sub">{week?weekLabel(week):"Keine Woche für heute angelegt"}</div></div>
      {week&&<Ring pct={withE.length?confN/withE.length:0} label={`${confN}/${withE.length} bestätigt`}/>}
    </div>
    <div className="kpis big">
      <Kpi l="Einsätze heute" v={heute.length} c={C.prim} ic={I.clock}/>
      <Kpi l="Schichten Woche" v={S?S.schichten:0}/>
      <Kpi l="Netto-h Woche" v={S?fmtH(S.net):"0:00"} c={C.prim}/>
      <Kpi l="Offene Anträge" v={openA.length} c={openA.length?C.amber:C.slate} ic={I.inbox}/>
      <Kpi l="Neue Mitteilungen" v={unread} c={unread?C.amber:C.slate} ic={I.mail}/>
      <Kpi l="Unbestätigt" v={week?withE.length-confN:0} c={(week&&withE.length-confN)?C.amber:C.slate}/>
      <Kpi l="Kritisch" v={S?S.kritisch:0} c={S&&S.kritisch?C.red:C.slate} ic={I.alert}/>
      <Kpi l="Warnungen" v={uw.length} c={uw.length?C.red:C.green}/>
    </div>
    <div className="cock-cols">
      <Sec n="☀" t="HEUTE IM EINSATZ" actions={week&&<button className="linkbtn" onClick={()=>goto("plan",twi)}>Woche öffnen →</button>}>
        {heute.length?heute.map((e,i)=>(<div key={i} className="drow">
          <span className="time-pill">{e.uhrzeit||"—"}</span><span className="b w150">{e.name}</span>
          <span className="tagfn">{e.funktion}</span><span className="grow fns">{e.baustelle}</span>
          {isSakraFn(e.funktion)&&<span className="sakra-chip">⭐ Sakra</span>}
          {(()=>{const a=(anwesen||{})[e.id];if(!a)return null;
            const l=a.st==="vorort"?"🟢 vor Ort":a.st==="unterwegs"?"🚗 unterwegs":"🏁 Feierabend";
            return<span className="wchip" style={{background:"#E9F3EA",color:C.green}}>{l}</span>;})()}
          {e.auto&&<span title={tt("Fahrzeug")}>🚗</span>}{e.kritisch&&<span className="wchip red">kritisch</span>}
        </div>)):<Empty>{week?"Heute keine Einsätze.":"Für heute ist keine Woche angelegt."}</Empty>}
      </Sec>
      <Sec n="⚠" t="WARNUNGEN & KONFLIKTE">
        {uw.length?uw.map((w,i)=><div key={i} className="warnrow" style={{borderLeftColor:w.c}}>{w.t}</div>)
          :<div className="okrow">{I.check}<span>Keine Konflikte — sauber geplant.</span></div>}
        {openA.length>0&&<button className="linkbtn mt" onClick={()=>goto("antr")}>{openA.length} offene Anträge ansehen →</button>}
        {unread>0&&<button className="linkbtn mt" onClick={()=>goto("msgs")}>{unread} neue Mitteilungen lesen →</button>}
      </Sec>
    </div>
    {week&&S&&["master","chefin","einsatzleiter"].includes(drole||"")&&(()=>{
      const sent=withE.length>0&&withE.every(n=>(waState||{})[`${week.tag}_${n}`]);
      const ok={gesendet:sent,bestaetigt:withE.length>0&&confN===withE.length,ln:S.oLN===0,re:S.oRE===0};
      const ab=!!(abschluss&&abschluss[week.tag]&&abschluss[week.tag].abgerechnet);
      const Chip=({on,l})=><span className="wchip" style={on?{background:"#E9F3EA",color:C.green}:{background:C.amberSoft,color:C.amber}}>{on?"✓":"·"} {l}</span>;
      return(<Sec n="✔" t={`WOCHEN-ABSCHLUSS · ${week.tag}`}
        sub="Automatisch geprüft: Plan gesendet · von allen bestätigt · LN & RE vollständig. Manuell: abgerechnet.">
        <div className="drow"><Chip on={ok.gesendet} l="Plan gesendet"/><Chip on={ok.bestaetigt} l="alle bestätigt"/>
          <Chip on={ok.ln} l="LN komplett"/><Chip on={ok.re} l="RE komplett"/><Chip on={ab} l="abgerechnet"/>
          {["master","chefin"].includes(drole||"")&&<button className="linkbtn" onClick={()=>setAbschluss&&setAbschluss({...(abschluss||{}),[week.tag]:{...((abschluss||{})[week.tag]||{}),abgerechnet:!ab,ts:new Date().toISOString()}})}>
            {ab?"abgerechnet zurücksetzen":"als abgerechnet markieren"}</button>}</div></Sec>);})()}
    {istOffen.length>0&&["master","chefin","einsatzleiter"].includes(drole||"")&&<Sec n="🕒" t={`IST-ZEITEN BESTÄTIGEN (${istOffen.length})`}
      sub={`Abweichung größer als ±${data.stammdaten.istToleranz||15} Min — bitte prüfen. Bestätigte Ist-Zeiten fließen in den Lohn.`}>
      {istOffen.map(([id,r])=>{const e=allEinsaetze(data).find(x=>x.id===id);
        return(<div key={id} className="drow"><span className="b w150">{e?e.name:id}</span>
          <span className="fns">{e?`${e.baustelle} · ${tt(DAYS_S[e.tag])}`:""}</span>
          <span className="mono">Plan {e?fmtH(e.net):""} → Ist {r.von}–{r.bis} ({fmtH(netMinutes(r.von,r.bis))})</span>
          <span className="grow"/>
          <button className="linkbtn" onClick={()=>setIst({...ist,[id]:{...r,st:"ok"}})}>bestätigen ✓</button>
          <button className="linkbtn" style={{color:C.red}} onClick={()=>setIst({...ist,[id]:{...r,st:"abgelehnt"}})}>ablehnen</button></div>);})}
    </Sec>}
    {trend.wks.length>1&&<Sec n="↗" t={`TREND — LETZTE ${trend.wks.length} WOCHEN`}>
      <div className="fns" style={{fontSize:10.5,fontWeight:900,letterSpacing:".5px",marginBottom:2}}>NETTO-STUNDEN / WOCHE</div>
      <Spark values={trend.hs} color={C.prim} h={42}/>
      {trend.gw&&["master","chefin"].includes(drole||"")&&<><div className="fns" style={{fontSize:10.5,fontWeight:900,letterSpacing:".5px",margin:"10px 0 2px"}}>GEWINN / WOCHE (Rechnungen − Lohn − Kraftstoff)</div>
        <Spark values={trend.gw.map(x=>Math.max(0,x))} color={C.green} h={42}/>
        {trend.gw.some(x=>x<0)&&<div className="hint">Wochen mit Verlust erscheinen im Balken als 0 — Details im Gewinn-Cockpit.</div>}</>}
      <div className="spark-legend"><span>{trend.wks[0]?.tag||""}</span><span>{trend.wks[trend.wks.length-1]?.tag||""}</span></div>
    </Sec>}
  </div>);
}

// ---------- Wochenboard (Kalender-Ansicht · Phase 1) ----------
function wbStatus(D){
  if(!D)return"b";
  if(clean(D.kritisch).toUpperCase()==="JA")return"r";
  const s=clean(D.status);
  if(s==="Erfolgreich")return"g";
  if(s==="Problem"||s==="Ausfallschicht bezahlt")return"a";
  if(/^Ausfallschicht/i.test(s))return"r";
  if(s==="Storniert")return"x";
  return"b";
}
// Wochenplan « Atelier » : pastilles d'équipe + libellés de statut
const WM_AVA=["linear-gradient(135deg,#3C6598,#294B72)","linear-gradient(135deg,#3E7A4C,#255233)","linear-gradient(135deg,#7A5CA8,#4A3670)","linear-gradient(135deg,#B06A22,#7C4713)","linear-gradient(135deg,#B0893C,#7A5B20)","linear-gradient(135deg,#46616E,#2C3E46)"];
function wmInitials(n){if(!n)return"–";const p=String(n).trim().split(/\s+/).filter(Boolean);if(!p.length)return"–";return((p[0][0]||"")+(p.length>1?(p[p.length-1][0]||""):(p[0][1]||""))).toUpperCase();}
function wmAva(n){let h=0;const s=String(n||"");for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))>>>0;return WM_AVA[h%WM_AVA.length];}
const WM_LABEL={g:"Erfolg",b:"Geplant",a:"Problem",r:"Kritisch",x:"Offen"};
function WochenboardGrid({week,wi,conf,search,filters,maxH,qualis,arbzg,onOpen,onAddDay,onDelSchicht}){
  if(!week)return null;
  const dayActive=(b,d)=>{const D=b.days[d];return !!(clean(D.uhrzeit)||clean(D.kunde)||clean(D.anr)||clean(b.titles[d]));};
  const span=(b)=>{const a=[];for(let d=0;d<7;d++)if(dayActive(b,d))a.push(d);return a;};
  const todayISO=isoDay(new Date());
  const days=Array.from({length:7},(_,d)=>({d,dt:dayDate(week.monday,d)}));
  const F=filters||{};const query=(search||"").trim().toLowerCase();
  const hasFilter=!!(query||F.status||F.kunde||F.ma||F.funktion||F.auto);
  const matchCard=(b,d)=>{const D=b.days[d];const tp=b.pers.map(p=>p.perDay[d]);
    if(query){const hay=[b.titles[d],b.titles.find(Boolean),D.kunde,D.anr,D.tp,D.ap,b.rechnr,
      ...tp.flatMap(pd=>[pd.gemeldet,pd.abgerechnet,pd.funktion]),...(b.mat||[]).map(m=>m.name)].map(x=>clean(x)).join(" ").toLowerCase();
      if(!hay.includes(query))return false;}
    if(F.status&&clean(D.status)!==F.status)return false;
    if(F.kunde&&clean(D.kunde)!==F.kunde)return false;
    if(F.ma&&!tp.some(pd=>clean(pd.gemeldet)===F.ma||clean(pd.abgerechnet)===F.ma))return false;
    if(F.funktion&&!tp.some(pd=>clean(pd.funktion)===F.funktion))return false;
    if(F.auto&&!tp.some(pd=>isX(pd.auto)&&(clean(pd.gemeldet)||clean(pd.abgerechnet))))return false;
    return true;};
  const card=(b,bi,d)=>{const D=b.days[d];const sp=span(b);
    const team=b.pers.map(p=>p.perDay[d]).filter(pd=>clean(pd.gemeldet)||clean(pd.abgerechnet)||clean(pd.funktion))
      .map(pd=>({fn:clean(pd.funktion),nm:clean(pd.gemeldet||pd.abgerechnet),auto:isX(pd.auto)}));
    const names=team.map(t=>t.nm).filter(Boolean);const dd=dayDate(week.monday,d);
    const warn=team.some(t=>t.nm&&((qualis?expiredCerts(qualis,t.nm,dd).length:0)||((arbzg&&arbzg[t.nm+"|"+d])||[]).length));
    return{bi,cls:wbStatus(D),title:clean(b.titles[d])||b.titles.find(Boolean)||"—",kunde:clean(D.kunde),anr:clean(D.anr),uhrzeit:clean(D.uhrzeit),warn,
      team,multi:sp.length>=2,from:sp[0],to:sp[sp.length-1],names:names.length,
      confd:names.filter(n=>conf&&conf[`${week.tag}_${n}`]).length,ln:isX(D.ln),re:isX(D.re),lo:isX(D.lo)};};
  const grid=days.map(({d})=>{const list=[];(week.blocks||[]).forEach((b,bi)=>{if(dayActive(b,d)&&matchCard(b,d))list.push(card(b,bi,d));});return list;});
  const totalMatch=grid.reduce((s,l)=>s+l.length,0);
  const mon=days[0].dt,sun=days[6].dt;const kw=mon?isoWeek(mon):"";
  const fmt=(dt)=>dt?String(dt.getDate()).padStart(2,"0")+"."+String(dt.getMonth()+1).padStart(2,"0")+".":"";
  return(<div className="wm no-print">
    <div className="wm-head"><span className="wm-kw">KW {kw}</span>
      <span className="wm-range">{mon?`${tt(DAYS[0])} ${fmt(mon)} – ${tt(DAYS[6])} ${fmt(sun)}${sun?sun.getFullYear():""}`:""}</span>
      {hasFilter&&<span className="wm-found">{totalMatch} {tt("Treffer")}</span>}</div>
    <div className="wm-scroll" style={maxH?{maxHeight:maxH+"px"}:undefined}><div className="wm-grid">
      {days.map(({d,dt},di)=>{const cards=grid[di];
        return(<div key={d} className={"wm-col"+(d>=5?" we":"")+(dt&&isoDay(dt)===todayISO?" today":"")}>
          <div className="wm-dh"><span className="wm-n">{dt?String(dt.getDate()).padStart(2,"0"):""}</span><span className="wm-d">{DAYS_S[d]}</span>{dt&&isoDay(dt)===todayISO&&<span className="wm-today">{tt("Heute")}</span>}</div>
          {cards.map(c=>(
            <div key={c.bi} className={"wm-card st-"+c.cls} role="button" tabIndex={0}
              onClick={()=>onOpen(c.bi)} onKeyDown={e=>{if(e.key==="Enter")onOpen(c.bi);}}>
              <span className="wm-spine"/>
              {c.multi&&<span className="wm-span">⇥ {DAYS_S[c.from]}–{DAYS_S[c.to]} · {tt("durchgehend")}</span>}
              <div className="wm-top">
                <span className="wm-name">{c.title}</span>
                <span className={"wm-state st-"+c.cls}><span className="wm-sd"/>{tt(WM_LABEL[c.cls]||"Offen")}</span>
                {c.warn&&<span className="wm-warn" title={tt("Hinweis: Zertifikat / Arbeitszeit prüfen")}>⚠</span>}
                {onDelSchicht&&<button className="wm-del" title={tt("Schicht löschen")} onClick={e=>{e.stopPropagation();onDelSchicht(c.bi,d);}}>×</button>}
              </div>
              <div className="wm-meta">{c.uhrzeit&&<b>{c.uhrzeit}</b>}{c.uhrzeit&&(c.kunde||c.anr)&&<i className="wm-dot"/>}{c.kunde&&<span className="wm-kunde">{c.kunde}</span>}{c.anr&&<span className="wm-anr">{c.anr}</span>}</div>
              {c.team.length>0&&<div className="wm-crew">{c.team.map((t,i)=>(
                <div key={i} className="wm-crow"><span className="wm-ava" style={{backgroundImage:wmAva(t.nm||t.fn)}}>{wmInitials(t.nm)}</span>
                  <span className="wm-ci"><b>{t.nm||tt("(offen)")}</b><em>{t.fn||"—"}</em></span>{t.auto&&<span className="wm-car">🚗</span>}</div>))}</div>}
              <div className="wm-foot">
                <span className="wm-ticks"><span className={"wm-tick"+(c.ln?" on":"")}>LN</span><span className={"wm-tick"+(c.re?" on":"")}>RE</span><span className={"wm-tick"+(c.lo?" on":"")}>LO</span></span>
                <span className={"wm-conf"+(c.names&&c.confd===c.names?" done":"")}>{c.names&&c.confd===c.names?"✓ ":""}{c.confd}/{c.names}</span>
              </div>
            </div>))}
          {!hasFilter&&Array.from({length:Math.max(0,3-cards.length)}).map((_,i)=>(
            <div key={"e"+i} className="wm-slot" role="button" tabIndex={0} title={tt("Baustelle hinzufügen")}
              onClick={()=>onAddDay&&onAddDay(d)} onKeyDown={e=>{if(e.key==="Enter"&&onAddDay)onAddDay(d);}}>
              <span className="wm-slot-ic">＋</span><span className="wm-slot-t">{tt("Baustelle")}</span></div>))}
          {!hasFilter&&cards.length>=3&&onAddDay&&<button className="wm-add no-print" onClick={()=>onAddDay(d)}>+ {tt("Schicht")}</button>}
          {hasFilter&&!cards.length&&<div className="wm-free">—</div>}
        </div>);})}
    </div></div>
  </div>);
}

// ---------- PLAN (editierbar · Gemeldet/Abgerechnet · Treffpunkt/Ansprechpartner) ----------
// Hinweise (KEIN Blocker): abgelaufene Zertifikate + Arbeitszeitgesetz (11h Ruhe, >10h)
function expiredCerts(qualis,name,dd){if(!qualis||!name||!dd)return[];const id=slug(name),today=isoDay(dd);
  return qualis.filter(q=>q.maId===id&&q.ablauf&&String(q.ablauf)<today).map(q=>q.name||"Zertifikat");}
function arbzgMap(week){const out={};if(!week)return out;
  const E=weekEinsaetze(week).filter(e=>e.name&&e.von&&e.bis);const byName={};E.forEach(e=>{(byName[e.name]=byName[e.name]||[]).push(e);});
  Object.values(byName).forEach(list=>{const nm=list[0].name;const perDay={};list.forEach(e=>{perDay[e.tag]=(perDay[e.tag]||0)+(e.net||0);});
    Object.entries(perDay).forEach(([d,mins])=>{if(mins>600){const k=nm+"|"+d;out[k]=out[k]||[];if(!out[k].includes(">10h"))out[k].push(">10h");}});
    const seg=list.map(e=>{const[vh,vm]=(e.von||"0:0").split(":").map(Number);const[bh,bm]=(e.bis||"0:0").split(":").map(Number);
      let s=e.tag*1440+vh*60+vm,en=e.tag*1440+bh*60+bm;if(en<=s)en+=1440;return{tag:e.tag,s,en};}).sort((a,b)=>a.s-b.s);
    for(let i=1;i<seg.length;i++){const gap=seg[i].s-seg[i-1].en;if(gap>=0&&gap<660){const k=nm+"|"+seg[i].tag;out[k]=out[k]||[];if(!out[k].includes("<11h Ruhe"))out[k].push("<11h Ruhe");}}});
  return out;}
function PlanEdit({data,week,wi,updateWeek,addWeek,copyWeek,hinweise,setHinweise,conf,antraege,toast,fin,fuelwk,drole,verf,ist,qualis}){
  const[newMon,setNewMon]=useState("");
  const[freiOpen,setFreiOpen]=useState({});
  const[search,setSearch]=useState("");
  const[openBi,setOpenBi]=useState(null);
  const[mosaicH,setMosaicH]=useState(300);
  const[filters,setFilters]=useState({status:"",kunde:"",ma:"",funktion:"",auto:false});
  const[filterOpen,setFilterOpen]=useState(false);
  const maNames=data.stammdaten.mitarbeiter.map(m=>m.name);
  const abs=useMemo(()=>buildAbsences(antraege),[antraege]);
  const arbzg=useMemo(()=>arbzgMap(week),[week]);
  if(!week)return(<Empty>
    <p style={{marginTop:0,fontWeight:700}}>Noch keine Woche vorhanden.</p>
    <div className="row2" style={{maxWidth:380,margin:"0 auto"}}>
      <input type="date" className="inp" value={newMon} onChange={e=>setNewMon(e.target.value)}/>
      <button className="btn-prim" disabled={!newMon} onClick={()=>addWeek(newMon)&&toast(tt("Woche angelegt"))}>Woche anlegen</button></div>
    <div className="hint" style={{marginTop:12}}>Datum = Montag. Oder Excel importieren.</div></Empty>);

  const E=weekEinsaetze(week);
  const withE=[...new Set(E.map(e=>e.name))];
  const confN=withE.filter(n=>conf[`${week.tag}_${n}`]).length;
  const dayCount={};E.forEach(e=>{if(!e.gm)return;const k=e.gm+"|"+e.tag;dayCount[k]=(dayCount[k]||0)+1;});
  const monthH={};allEinsaetze(data).forEach(x=>{if(!x.wirk.zaehlt)return;const dd=dayDate(x.monday,x.tag);
    if(dd&&week.monday&&monthKey(dd)===monthKey(revDate(week.monday)||dd))monthH[x.name]=(monthH[x.name]||0)+x.net;});
  const freiFor=(d)=>{const busy=new Set(E.filter(x=>x.tag===d).map(x=>x.name));const dd=dayDate(week.monday,d);
    const vOf=(n)=>{const m=maByName(data.stammdaten,n);return dd&&m?((verf||{})[m.id]||{})[isoDay(dd)]||"":"";};
    return maNames.filter(n=>!busy.has(n)&&!isAbsent(abs,n,dd)&&vOf(n)!=="nein")
      .sort((a,b)=>((vOf(b)==="plus")-(vOf(a)==="plus"))||((monthH[a]||0)-(monthH[b]||0)));};

  const mut=(fn)=>updateWeek(wi,fn);
  const scrollDetail=()=>setTimeout(()=>{const el=typeof document!=="undefined"&&document.getElementById("k2-detail");el&&el.scrollIntoView({behavior:"smooth",block:"start"});},70);
  const openKasten=(bi)=>{setOpenBi(bi);scrollDetail();};
  const closeDetail=()=>{const b=openBi!=null&&week.blocks[openBi];if(b&&!b.days.some(D=>D.uhrzeit||D.kunde||D.anr))mut(w=>{if(w.blocks[openBi])w.blocks.splice(openBi,1);});setOpenBi(null);};
  const addB=()=>{const idx=week.blocks.length;mut(w=>w.blocks.push(emptyBlock()));openKasten(idx);};
  const addForDay=(d)=>{const idx=week.blocks.length;mut(w=>{const nb=emptyBlock();nb.days[d].uhrzeit="07:00-15:00";w.blocks.push(nb);});openKasten(idx);};
  const startResize=(e)=>{e.preventDefault();const y0=(e.touches?e.touches[0].clientY:e.clientY),h0=mosaicH;
    const move=(ev)=>{const y=ev.touches?ev.touches[0].clientY:ev.clientY;setMosaicH(Math.max(160,Math.min(760,h0+(y-y0))));};
    const up=()=>{window.removeEventListener("mousemove",move);window.removeEventListener("mouseup",up);window.removeEventListener("touchmove",move);window.removeEventListener("touchend",up);};
    window.addEventListener("mousemove",move);window.addEventListener("mouseup",up);window.addEventListener("touchmove",move,{passive:false});window.addEventListener("touchend",up);};
  const delSchicht=(bi,d)=>{if(!confirm(tt("Diese Schicht wirklich löschen?")))return;
    mut(w=>{const b=w.blocks[bi];if(!b)return;Object.assign(b.days[d],{uhrzeit:"",kunde:"",anr:"",ln:"",lo:"",re:"",status:"",kritisch:"",tp:"",ap:""});b.titles[d]="";b.pers.forEach(p=>Object.assign(p.perDay[d],{funktion:"",gemeldet:"",abgerechnet:"",auto:""}));if(!b.days.some(x=>x.uhrzeit||x.kunde||x.anr))w.blocks.splice(bi,1);});
    setOpenBi(null);};
  const dupB=(bi)=>mut(w=>{const cp=JSON.parse(JSON.stringify(w.blocks[bi]));
    cp.days.forEach(D=>{D.status="";D.kritisch="";D.ln="";D.lo="";D.re="";});w.blocks.splice(bi+1,0,cp);});
  const delB=(bi)=>{if(confirm("Baustelle wirklich löschen?")){mut(w=>w.blocks.splice(bi,1));setOpenBi(null);}};
  const setTitle=(bi,val)=>mut(w=>{const b=w.blocks[bi];
    for(let d=0;d<7;d++)if(b.titles[d]||b.days[d].uhrzeit||b.days[d].kunde||b.days[d].anr)b.titles[d]=val;
    if(!b.titles.some(Boolean))b.titles[0]=val;});
  const setAddr=(bi,v)=>mut(w=>{w.blocks[bi].addr=v;});
  const toggleDay=(bi,d)=>mut(w=>{const b=w.blocks[bi];const D=b.days[d];
    if(D.uhrzeit||D.kunde||D.anr){Object.assign(D,{uhrzeit:"",kunde:"",anr:"",ln:"",lo:"",re:"",status:"",kritisch:"",tp:"",ap:""});b.titles[d]="";}
    else{D.uhrzeit="07:00-15:00";b.titles[d]=b.titles.find(Boolean)||"";}});
  const setDay=(bi,d,f,v)=>mut(w=>{w.blocks[bi].days[d][f]=v;});
  const addP=(bi,d)=>mut(w=>{const row={perDay:Array(7).fill(null).map(()=>({funktion:"",gemeldet:"",abgerechnet:"",auto:""}))};
    row.perDay[d]={funktion:FUNKTIONEN[0],gemeldet:maNames[0]||"",abgerechnet:"",auto:""};w.blocks[bi].pers.push(row);});
  const setP=(bi,pi,d,f,v)=>mut(w=>{w.blocks[bi].pers[pi].perDay[d][f]=v;});
  const delP=(bi,pi,d)=>mut(w=>{const b=w.blocks[bi];Object.assign(b.pers[pi].perDay[d],{funktion:"",gemeldet:"",abgerechnet:"",auto:""});
    if(!b.pers[pi].perDay.some(x=>x.gemeldet||x.abgerechnet))b.pers.splice(pi,1);});
  const renderKasten=(b,bi)=>{
    const hk=`${wi}_${bi}`;const title=b.titles.find(Boolean)||"";
    const act=[];for(let d=0;d<7;d++){const D=b.days[d];if(D.uhrzeit||D.kunde||D.anr)act.push(d);}
    return(<div key={bi} id={`kasten-${wi}-${bi}`} className="bcard k2">
      <div className="k2-head"><span className="k2-rail"/>
        <input className="k2-name" placeholder={tt("Baustellen-Name …")} value={title} onChange={e=>setTitle(bi,e.target.value)}/>
        {act.length>=2&&<span className="k2-span">{DAYS_S[act[0]]} → {DAYS_S[act[act.length-1]]}</span>}
        <div className="k2-hbtns">
          <button className="k2-mini" title={tt("Duplizieren")} onClick={()=>dupB(bi)}>{I.copy}</button>
          <button className="k2-mini danger" title={tt("Löschen")} onClick={()=>delB(bi)}>×</button>
          <button className="k2-close" onClick={closeDetail}>✕ {tt("Zuklappen")}</button></div></div>
      <div className="k2-strip"><span className="k2-ic">⚑</span>
        <input className="k2-in flat" placeholder={tt("Besondere Anforderungen (z. B. Sehtest · Zufahrt Tor 3) …")}
          value={hinweise[hk]||""} onChange={e=>setHinweise({...hinweise,[hk]:e.target.value})}/></div>
      <div className="k2-strip"><span className="k2-ic">📍</span>
        <input className="k2-in flat" placeholder={tt("Baustellen-Adresse / Ort (für km- & Kraftstoffberechnung) …")}
          value={b.addr||""} onChange={e=>setAddr(bi,e.target.value)}/>
        <span className="k2-ic" title="Rechnungs-Nr. — verteilt die Rechnung des Registers auf diesen Kasten (und alle Kästen mit gleicher Baustelle + A-Nummer)">🧾</span>
        <input className="k2-in flat k2-rechnr" placeholder={tt("Rechnungs-Nr. (optional)")}
          value={b.rechnr||""} onChange={e=>mut(w=>{w.blocks[bi].rechnr=e.target.value;})}/></div>
      <div className="k2-days">{DAYS_S.map((ds,d)=>{const D=b.days[d];const on=!!(D.uhrzeit||D.kunde||D.anr);
        return<button key={d} className={"daychip"+(on?" on":"")} onClick={()=>toggleDay(bi,d)}>{ds}</button>;})}</div>
      {!act.length&&<div className="k2-empty"><span className="k2-empty-ic">🗓</span><span>{tt("Oben die Tage wählen — dann Mitarbeiter, Material und Status planen.")}</span></div>}
      {b.days.map((D,d)=>{const on=D.uhrzeit||D.kunde||D.anr;if(!on)return null;
        const kr=clean(D.kritisch).toUpperCase()==="JA";
        const stC=kr?C.red:D.status==="Erfolgreich"?C.green:D.status==="Ausfallschicht bezahlt"?C.amber:String(D.status||"").startsWith("Ausfallschicht")?C.red:D.status==="Problem"?C.amber:D.status==="Storniert"?C.slate:C.line;
        const dd=dayDate(week.monday,d);
        return(<div key={d} className="k2-day" style={{borderLeft:`4px solid ${stC}`}}>
          <div className="k2-dayh"><b className="k2-dn">{tt(DAYS[d])}</b>
            <input className="k2-in t" value={D.uhrzeit} placeholder={tt("07:00-15:00")} onChange={e=>setDay(bi,d,"uhrzeit",e.target.value)}/>
            <input className="k2-in" value={D.kunde} placeholder={tt("Kunde")} onChange={e=>setDay(bi,d,"kunde",e.target.value)}/>
            <input className="k2-in s" value={D.anr} placeholder={tt("A-Nr.")} onChange={e=>setDay(bi,d,"anr",e.target.value)}/>
            <button className="linkbtn" style={{marginLeft:"auto"}} title={tt("Freie Mitarbeiter an diesem Tag (fair sortiert: wenigste Monats-Stunden zuerst)")}
              onClick={()=>setFreiOpen({...freiOpen,[d]:!freiOpen[d]})}>frei: {freiFor(d).length}</button></div>
          {freiOpen[d]&&<div className="frei-list">{freiFor(d).slice(0,10).map(n=>
            <span key={n} className="team-pill">{n}<em className="fns" style={{marginLeft:5,fontStyle:"normal"}}>{fmtH(monthH[n]||0)} h/M</em></span>)}
            {!freiFor(d).length&&<span className="fns">niemand frei</span>}</div>}
          <div className="k2-logi">
            <input className="k2-in grow" value={D.tp} placeholder={tt("📍 Treffpunkt")} onChange={e=>setDay(bi,d,"tp",e.target.value)}/>
            <input className="k2-in grow" value={D.ap} placeholder={tt("👤 Ansprechpartner (Name · Tel)")} onChange={e=>setDay(bi,d,"ap",e.target.value)}/></div>
          <div className="k2-teamwrap"><table className="k2-team"><thead><tr>
            <th>{tt("Funktion")}</th><th>{tt("Gemeldet als")}</th><th>{tt("Abgerechnet als")}</th><th className="c">🚗</th><th className="c"/></tr></thead>
            <tbody>{b.pers.map((p,pi)=>{const pd=p.perDay[d];const has=clean(pd.gemeldet)||clean(pd.abgerechnet)||clean(pd.funktion);if(!has)return null;
              const nmw=pd.gemeldet||pd.abgerechnet;const a=isAbsent(abs,nmw,dd);const dbl=pd.gemeldet&&dayCount[pd.gemeldet+"|"+d]>1;
              const exp=expiredCerts(qualis,nmw,dd);const az=(arbzg[nmw+"|"+d])||[];
              return(<tr key={pi}>
                <td><select className="k2-in cell" value={pd.funktion} onChange={e=>setP(bi,pi,d,"funktion",e.target.value)}>
                  <option value="">{tt("— Funktion —")}</option>{[...new Set([pd.funktion,...FUNKTIONEN])].filter(Boolean).map(f=><option key={f}>{f}</option>)}</select>{isSakraFn(pd.funktion)&&<span className="sakra-chip">⭐</span>}</td>
                <td><input list="k2-manames" className="k2-in cell" value={pd.gemeldet||""} placeholder={tt("Name …")} onChange={e=>setP(bi,pi,d,"gemeldet",e.target.value)}/>{a&&<span className="wchip red">{a}!</span>}{dbl&&<span className="wchip amber">Doppel</span>}{exp.length>0&&<span className="wchip red" title={exp.join(", ")}>⚠ {tt("Zert. abgelaufen")}</span>}{az.map((w,wj)=><span key={wj} className="wchip amber" title="Arbeitszeitgesetz">⚠ {w}</span>)}</td>
                <td><input list="k2-manames" className="k2-in cell" value={pd.abgerechnet||""} placeholder={tt("wie gemeldet")} onChange={e=>setP(bi,pi,d,"abgerechnet",e.target.value)}/></td>
                <td className="c"><input type="checkbox" checked={isX(pd.auto)} onChange={e=>setP(bi,pi,d,"auto",e.target.checked?"X":"")}/></td>
                <td className="c"><button className="edp-del" onClick={()=>delP(bi,pi,d)}>×</button></td></tr>);})}
            </tbody></table>
            <button className="btn-addp" onClick={()=>addP(bi,d)}>+ {tt("Mitarbeiter")}</button></div>
          <div className="k2-foot">
            <select className="k2-in st-sel" value={D.status} onChange={e=>setDay(bi,d,"status",e.target.value)}>
              {[...new Set([D.status||"",...STATUS])].map(s=><option key={s} value={s}>{s||"— Status —"}</option>)}</select>
            {statusWirkung(D.status).pending&&<span className="wchip red">Entscheidung offen: bezahlt / unbezahlt?</span>}
            <label className={"k2-chk kr"+(kr?" on":"")}><input type="checkbox" checked={kr} onChange={e=>setDay(bi,d,"kritisch",e.target.checked?"JA":"NEIN")}/>Kritisch</label>
            <span className="k2-flags">
              <label className="k2-chk"><input type="checkbox" checked={isX(D.ln)} onChange={e=>setDay(bi,d,"ln",e.target.checked?"X":"")}/>LN</label>
              <label className="k2-chk"><input type="checkbox" checked={isX(D.re)} onChange={e=>setDay(bi,d,"re",e.target.checked?"X":"")}/>RE</label>
              <label className="k2-chk"><input type="checkbox" checked={isX(D.lo)} onChange={e=>setDay(bi,d,"lo",e.target.checked?"X":"")}/>LO</label></span></div>
        </div>);})}
    </div>);
  };

  return(<div>
    <div className="plan-toolbar no-print">
      <button className="btn-dark" onClick={addB}>{I.plus}<span>Baustelle</span></button>
      <button className="btn-ghost" onClick={()=>copyWeek(wi)}>{I.copy}<span>Woche kopieren → +7 {tt("Tage")}</span></button>
      <button className="btn-ghost" onClick={()=>window.print()}>{I.print}<span>Drucken</span></button>
      <button className="btn-ghost" onClick={()=>printEinsatzplan(week)}>📄<span>{tt("Plan als PDF")}</span></button>
      <button className="btn-ghost" onClick={()=>exportBaukastenExcel(data,toast)}>📊<span>{tt("Excel (Baukasten)")}</span></button>
      <div className="conf-pill">✓ {confN}/{withE.length} bestätigt</div>
      <div className="addweek"><input type="date" className="inp" value={newMon} onChange={e=>setNewMon(e.target.value)}/>
        <button className="btn-ghost" disabled={!newMon} onClick={()=>{addWeek(newMon)?toast(tt("Woche angelegt")):toast(tt("Woche existiert schon"),"warn");setNewMon("");}}>{tt("+ Woche")}</button></div>
    </div>
    {(()=>{const kunden=[...new Set((week.blocks||[]).flatMap(b=>b.days.map(D=>clean(D.kunde))).filter(Boolean))].sort();
      const nf=[filters.status,filters.kunde,filters.ma,filters.funktion,filters.auto].filter(v=>v&&v!==false).length;
      const clearAll=()=>{setSearch("");setFilters({status:"",kunde:"",ma:"",funktion:"",auto:false});};
      return(<div className="fsearch no-print">
        <div className="fsearch-bar"><span className="fsearch-ic">🔍</span>
          <input value={search} onChange={e=>setSearch(e.target.value)} placeholder={tt("Suchen — Baustelle · A-Nr. · Mitarbeiter · Material · Treffpunkt · Funktion …")}/>
          <button className={"fsearch-fbtn"+(filterOpen||nf?" on":"")} onClick={()=>setFilterOpen(!filterOpen)}>⚙ {tt("Filter")}{nf?` · ${nf}`:""}</button>
          {(search||nf)&&<button className="fsearch-x" onClick={clearAll} title={tt("Zurücksetzen")}>×</button>}</div>
        {filterOpen&&<div className="fsearch-facets">
          <select value={filters.status} onChange={e=>setFilters({...filters,status:e.target.value})}><option value="">{tt("Status: alle")}</option>{STATUS.filter(Boolean).map(s=><option key={s} value={s}>{s}</option>)}</select>
          <select value={filters.kunde} onChange={e=>setFilters({...filters,kunde:e.target.value})}><option value="">{tt("Kunde: alle")}</option>{kunden.map(k=><option key={k} value={k}>{k}</option>)}</select>
          <select value={filters.ma} onChange={e=>setFilters({...filters,ma:e.target.value})}><option value="">{tt("Mitarbeiter: alle")}</option>{maNames.map(n=><option key={n} value={n}>{n}</option>)}</select>
          <select value={filters.funktion} onChange={e=>setFilters({...filters,funktion:e.target.value})}><option value="">{tt("Funktion: alle")}</option>{FUNKTIONEN.map(f=><option key={f} value={f}>{f}</option>)}</select>
          <label className="fsearch-chk"><input type="checkbox" checked={filters.auto} onChange={e=>setFilters({...filters,auto:e.target.checked})}/>🚗 {tt("mit Auto")}</label>
        </div>}
      </div>);})()}
    {["master","chefin","einsatzleiter"].includes(drole||"")&&(()=>{
      const EV=E.filter(x=>x.wirk.zaehlt);
      const lohnS=EV.reduce((s,x)=>s+lohnVoll(data.stammdaten,x,dayDate(week.monday,x.tag),ist&&ist[x.id]).total,0);
      const anrs=new Set(EV.map(x=>x.anr).filter(Boolean));
      const rech=(normFin(fin).rechnungen||[]).filter(r=>r.anr&&anrs.has(clean(r.anr))).reduce((s,r)=>s+(+r.betrag||0),0);
      const fu=(fuelwk&&fuelwk[week.tag])?fuelwk[week.tag].eur:0;
      const saldo=rech-lohnS-fu;
      return(<div className="geld-banner no-print">🕒 {fmtH(EV.reduce((s,x)=>s+x.net,0))} h geplant
        &nbsp;· Lohn ≈ <b>{euro(lohnS)}</b>{fu?<> · Kraftstoff <b>{euro(fu)}</b></>:null}
        {rech?<> · Rechnungen (A-Nr. der Woche) <b>{euro(rech)}</b> · Saldo <b style={{color:saldo>=0?"#A5DBAA":"#E3A0A0"}}>{euro(saldo)}</b></>
          :<span style={{color:"#8894A2"}}> · noch keine Rechnung zu den A-Nummern dieser Woche</span>}
      </div>);})()}
    <WochenboardGrid week={week} wi={wi} conf={conf} search={search} filters={filters} maxH={openBi!=null?mosaicH:null} qualis={qualis} arbzg={arbzg} onOpen={openKasten} onAddDay={addForDay} onDelSchicht={delSchicht}/>
    <div className="print-title">Einsatzplan · {weekLabel(week)} · Josan-Bahnbetrieb</div>
    <datalist id="k2-manames">{maNames.map(n=><option key={n} value={n}/>)}</datalist>
    {openBi!=null&&<div className="wm-resize no-print" onMouseDown={startResize} onTouchStart={startResize} title={tt("Ziehen, um die Grösse anzupassen")}><span className="wm-resize-grip"/></div>}
    {openBi!=null&&week.blocks[openBi]&&<div className="k2-detail" id="k2-detail">{renderKasten(week.blocks[openBi],openBi)}</div>}
    {!week.blocks.length&&<Empty>Noch keine Baustelle — oben „+ Baustelle".</Empty>}
  </div>);
}

// ---------- BILANZ (9 Blöcke) ----------
function Bilanz({week,sd,drole}){
  const showSec=(id)=>(BILANZ_SECS[drole]||BILANZ_SECS.master).includes(id);
  // Wochenbilanz-Konvention: Name = "Abgerechnet als" (leer = wie gemeldet) · Ausnahme Doppelschicht = "Gemeldet als"
  const S=useMemo(()=>computeWeek(week,(e)=>e.ab||e.gm),[week]);
  const E=useMemo(()=>weekEinsaetze(week),[week]);
  const EB=useMemo(()=>E.map(e=>({...e,name:e.ab||e.gm})),[E]);
  const BD=useMemo(()=>blockDays(week),[week]);
  const maxFn=Math.max(1,...Object.values(S.perFn).map(x=>x.net));
  return(<div>
    {showSec("01")&&<Sec n="01" t="WOCHENÜBERSICHT"><div className="kpis big">
      <Kpi l="Baustellen-Tage" v={S.bstTage}/><Kpi l="Schichten" v={S.schichten}/>
      <Kpi l="Netto-Stunden" v={fmtH(S.net)} c={C.prim}/><Kpi l="Mitarbeiter" v={S.maCount}/>
      <Kpi l="Erfolgreich" v={S.status["Erfolgreich"]||0} c={C.green}/><Kpi l="Kritisch" v={S.kritisch} c={S.kritisch?C.red:C.slate}/>
      <Kpi l="ohne LN" v={S.oLN} c={S.oLN?C.amber:C.slate}/><Kpi l="Doppel (Gemeldet)" v={S.doppel.length} c={S.doppel.length?C.amber:C.slate}/></div></Sec>}
    {showSec("02")&&<Sec n="02" t="STUNDEN PRO FUNKTION">{Object.entries(S.perFn).sort((a,b)=>b[1].net-a[1].net).map(([fn,v])=>(
      <div key={fn} className="bar"><span className="bl">{fn}{isSakraFn(fn)&&" ⭐"}</span>
        <div className="bt"><div className="bf" style={{width:`${v.net/maxFn*100}%`,background:C.prim}}/></div>
        <span className="bv">{fmtH(v.net)} · {v.count}×</span></div>))}
      {!Object.keys(S.perFn).length&&<Empty>Keine Einsätze.</Empty>}</Sec>}
    {showSec("03")&&<Sec n="03" t="MITARBEITER DER WOCHE (ABGERECHNET ALS)"
      sub={'Name = Spalte "Abgerechnet als" — leer bedeutet: wie gemeldet. Nur die Doppelschicht-Tabelle (09) läuft über "Gemeldet als".'}><div className="table-scroll"><table className="tbl">
      <thead><tr><th>{tt("Mitarbeiter")}</th><th>{tt("Funktionen")}</th><th className="r">{tt("Einsätze")}</th><th className="r">{tt("Netto h")}</th></tr></thead>
      <tbody>{Object.entries(S.perMA).sort((a,b)=>b[1].net-a[1].net).map(([n,v])=>(
        <tr key={n}><td className="b">{n}</td><td className="fns">{[...v.fns].join(", ")}</td>
        <td className="r">{v.count}</td><td className="r pet">{fmtH(v.net)}</td></tr>))}</tbody></table></div></Sec>}
    {showSec("04")&&<FuelSec week={week} sd={sd}/>}
    {showSec("05")&&<Sec n="05" t="ALLE EINSÄTZE PRO TAG (ABGERECHNET ALS)"><ByDay items={EB} render={(e,i)=>(
      <div key={i} className="drow"><span className="b w150">{e.name}</span><span className="tagfn">{e.funktion}</span>
        <span className="grow fns">{e.baustelle}</span><span className="mono">{e.uhrzeit}</span><span className="pet mono">{fmtH(e.net)}</span></div>)}/></Sec>}
    {showSec("06")&&<Sec n="06" t="MATERIAL IM EINSATZ">{week.blocks.some(b=>b.mat.length)?<ByDay items={week.blocks.flatMap(b=>b.mat)} render={(m,i)=>(
      <div key={i} className="drow"><span className="b w150">{m.name}</span><span className="mono">Mg. {m.menge||"–"}</span>
        <span className="grow fns">{m.standort}</span><span>{m.status}</span></div>)}/>
      :<Empty>Kein Material erfasst.</Empty>}</Sec>}
    {showSec("07")&&<Sec n="07" t="OHNE LEISTUNGSNACHWEIS (LN)"><Missing items={BD.filter(x=>!x.ln)}/></Sec>}
    {showSec("08")&&<Sec n="08" t="OHNE RECHNUNGSFREIGABE (RE)"><Missing items={BD.filter(x=>!x.re)}/></Sec>}
    {showSec("09")&&<Sec n="09" t="DOPPELSCHICHTEN (GEMELDET ALS)">{S.doppel.length?S.doppel.map((d,i)=>(
      <div key={i} className="drow warn"><span className="b w150">{d.name}</span><span>{tt(DAYS[d.tag])}</span>
        <span className="grow fns">{d.list.map(x=>x.baustelle).join(" + ")}</span><span className="mono">{d.list.length} Einsätze</span></div>))
      :<Empty>Keine Doppelschichten.</Empty>}</Sec>}</div>);
}
function ByDay({items,render}){return<>{DAYS.map((day,d)=>{const list=items.filter(x=>x.tag===d);if(!list.length)return null;
  return<div key={d} className="dayblk"><div className="dayname">{day}</div>{list.map(render)}</div>;})}
  {!items.length&&<Empty>Nichts erfasst.</Empty>}</>;}
function Missing({items}){return items.length?<ByDay items={items} render={(x,i)=>(
  <div key={i} className="drow"><span className="b w150">{x.name}</span><span className="grow fns">{x.kunde}</span><span className="mono">{x.uhrzeit}</span></div>)}/>
  :<div className="okrow">{I.check}<span>Alles vollständig.</span></div>;}

// ---------- Kraftstoff: automatische Distanz ----------
function FuelSec({week,sd,drole,setStammdaten}){
  const E=useMemo(()=>weekEinsaetze(week),[week]);
  const autos=useMemo(()=>E.filter(e=>e.auto&&e.wirk.fuel),[E]);
  const[man,setMan]=useState({});
  const[manStart,setManStart]=useState({});
  const[akm,setAkm]=useState({});
  const[run,setRun]=useState(false);
  const[fail,setFail]=useState(0);
  const busy=useRef(false);
  const startOf=(n)=>sd.mitarbeiter.find(m=>m.name===n)?.start||"";
  const endOf=(e)=>clean(week.blocks[e.block]?.addr)||clean(sd.baustellenAdr?.[e.baustelle])||e.baustelle;
  // Start effectif = surcharge libre de la ligne, sinon adresse du Stammdaten
  const effStart=(k,n)=>{const m=manStart[k];return (m!=null&&m!=="")?m:startOf(n);};
  const recalcRow=async(k,n,e)=>{const s=effStart(k,n),z=endOf(e);if(!s||!z){setAkm(a=>({...a,[k]:null}));return;}const km=await distanceKm(s,z);setAkm(a=>({...a,[k]:km}));};
  const calc=async(force)=>{
    if(busy.current||!autos.length)return;busy.current=true;setRun(true);
    if(force)setAkm({});
    let f=0;
    for(let i=0;i<autos.length;i++){const e=autos[i];const k=i+"_"+e.name;
      const s=effStart(k,e.name),z=endOf(e);
      if(!s||!z){f++;continue;}
      const km=await distanceKm(s,z);
      if(km==null)f++;
      setAkm(a=>({...a,[k]:km}));}
    setFail(f);setRun(false);busy.current=false;};
  useEffect(()=>{setMan({});setManStart({});setAkm({});setFail(0);
    if(autos.length)calc(false);
    // eslint-disable-next-line
  },[week.tag]);
  const effKm=(k)=>{const m=man[k];if(m!=null&&m!=="")return +m;const a=akm[k];return a!=null?Math.round(a*2*10)/10:null;};
  const tot=autos.reduce((s,e,i)=>{const km=effKm(i+"_"+e.name);if(km==null)return s;
    const l=km*sd.verbrauch/100;return{km:s.km+km,l:s.l+l,c:s.c+l*sd.preis};},{km:0,l:0,c:0});
  const canParam=setStammdaten&&["master","chefin","kraftstoff"].includes(drole||"");
  return(<Sec n="04" t="AUTO · KRAFTSTOFF"
    sub={`Angezeigte km = HIN- & RÜCKFAHRT (Straßenroute OpenStreetMap × 2) · Liter = km × ${sd.verbrauch} l/100 · Kosten = Liter × ${euro(sd.preis)} · Start je Zeile frei änderbar (nur hier — Stammdaten bleibt unberührt) · km manuell überschreibbar (Eingabe = Hin+Rück)`}
    actions={autos.length>0&&<button className="linkbtn" onClick={()=>calc(true)}>{run?"Berechne …":"↻ km neu berechnen"}</button>}>
    {canParam&&<div className="fuel-params no-print">
      <label className="lbl">Verbrauch l/100 km<input className="inp" type="number" step="0.1" value={sd.verbrauch}
        onChange={e=>setStammdaten({...sd,verbrauch:+e.target.value||8})}/></label>
      <label className="lbl">Kraftstoffpreis €/l<input className="inp" type="number" step="0.01" value={sd.preis}
        onChange={e=>setStammdaten({...sd,preis:+e.target.value||2})}/></label>
    </div>}
    {autos.length?<><div className="table-scroll"><table className="tbl">
      <thead><tr><th>{tt("Tag")}</th><th>{tt("Mitarbeiter")}</th><th>{tt("Start")}</th><th>{tt("Ziel")}</th><th className="r">{tt("km H+R")}</th><th className="r">{tt("Liter")}</th><th className="r">{tt("Kosten")}</th></tr></thead>
      <tbody>{autos.map((e,i)=>{const k=i+"_"+e.name;const km=effKm(k);
        const l=km!=null?km*sd.verbrauch/100:null;
        return(<tr key={i}><td>{tt(DAYS_S[e.tag])}</td><td className="b">{e.name}</td>
          <td className="fns"><input className="inp" style={{minWidth:130,fontSize:11.5,padding:"5px 7px"}} value={manStart[k]??""} placeholder={startOf(e.name)||tt("Startadresse")} onChange={ev=>{setManStart({...manStart,[k]:ev.target.value});setAkm(a=>({...a,[k]:null}));}} onBlur={()=>recalcRow(k,e.name,e)}/></td><td className="fns">{endOf(e)}</td>
          <td className="r"><span className="kmwrap">
            <input className="km" type="number" value={man[k]??(akm[k]!=null?Math.round(akm[k]*2*10)/10:"")} placeholder={run&&akm[k]==null?"…":"km"}
              onChange={ev=>setMan({...man,[k]:ev.target.value})}/>
            {man[k]==null&&akm[k]!=null&&<i className="kmauto">auto ↔</i>}</span></td>
          <td className="r">{l!=null?l.toFixed(1):"–"}</td>
          <td className="r pet">{km!=null?euro(l*sd.preis):"–"}</td></tr>);})}
      <tr className="totrow2"><td colSpan="4" className="b">Summe (Hin & Rück)</td>
        <td className="r b">{tot.km?tot.km.toFixed(1):"–"}</td>
        <td className="r b">{tot.km?tot.l.toFixed(1):"–"}</td>
        <td className="r pet">{tot.km?euro(tot.c):"–"}</td></tr></tbody></table></div>
      {fail>0&&!run&&<div className="hint" style={{marginTop:10}}>{fail} Strecke(n) nicht automatisch ermittelbar — Baustellen-Adresse prüfen oder km manuell eintragen (Automatik benötigt Internet).</div>}
      </>
      :<Empty>Kein Auto-Einsatz.</Empty>}</Sec>);
}

// ---------- Wochenplan kompakt (Lesen) — neben der Kraftstoff-Berechnung ----------
function WeekMini({week}){
  const E=useMemo(()=>weekEinsaetze(week),[week]);
  return(<Sec n="🗓" t={`PLAN DER WOCHE (LESEN) · ${weekLabel(week)}`}>
    {DAYS.map((day,d)=>{const list=E.filter(e=>e.tag===d);if(!list.length)return null;
      const dd=dayDate(week.monday,d);
      return(<div key={d} className="dayblk"><div className="dayname">{day}{dd?` · ${dateLabel(dd)}`:""}</div>
        {list.map((e,i)=>(<div key={i} className="drow"><span className="time-pill">{e.uhrzeit||"—"}</span>
          <span className="b w150">{e.name}</span><span className="tagfn">{e.funktion}</span>
          <span className="grow fns">{e.baustelle}</span>{e.auto&&<span title={tt("Fahrzeug")}>🚗</span>}</div>))}
      </div>);})}
    {!E.length&&<Empty>Keine Einsätze diese Woche.</Empty>}</Sec>);
}

// ---------- MONAT & STATISTIK (mit Quartal-Modus) ----------
function MonatView({data,antraege,ist}){
  const sd=data.stammdaten;
  const all=useMemo(()=>allEinsaetze(data).map(e=>({...e,date:dayDate(e.monday,e.tag)})).filter(e=>e.date&&e.wirk.zaehlt),[data]);
  const months=useMemo(()=>[...new Set(all.map(e=>monthKey(e.date)))].sort(),[all]);
  const[mk,setMk]=useState(()=>{const cur=monthKey(new Date());return months.includes(cur)?cur:(months[0]||cur);});
  const[mode,setMode]=useState("monat");
  useEffect(()=>{if(months.length&&!months.includes(mk))setMk(months[0]);},[months.join("|")]);
  const list=mode==="quartal"?all:all.filter(e=>monthKey(e.date)===mk);
  const agg=useMemo(()=>{
    const perMA={},perFn={},perB={},status={};let net=0,eur=0,kritisch=0,autoN=0;
    const dk={};
    list.forEach(e=>{net+=e.net;if(e.kritisch)kritisch++;if(e.auto)autoN++;
      const v=lohnVoll(sd,e,e.date,ist&&ist[e.id]).total;eur+=v;
      const A=perMA[e.name]=perMA[e.name]||{count:0,net:0,eur:0};A.count++;A.net+=e.net;A.eur+=v;
      if(e.funktion){const F=perFn[e.funktion]=perFn[e.funktion]||{count:0,net:0,eur:0};F.count++;F.net+=e.net;F.eur+=v;}
      const B=perB[e.baustelle]=perB[e.baustelle]||{count:0,net:0};B.count++;B.net+=e.net;
      if(e.status)status[e.status]=(status[e.status]||0)+1;
      if(e.gm){const k=e.gm+"|"+isoDay(e.date);(dk[k]=dk[k]||0),dk[k]++;}});
    const doppel=Object.values(dk).filter(n=>n>1).length;
    return{perMA,perFn,perB,status,net,eur,kritisch,autoN,doppel,count:list.length,
      maN:Object.keys(perMA).length};},[list,sd]);
  const mi=months.indexOf(mk);
  const maxFn=Math.max(1,...Object.values(agg.perFn).map(x=>x.net));
  return(<div>
    <div className="plan-toolbar">
      <div className="seg2">
        <button className={mode==="monat"?"on":""} onClick={()=>setMode("monat")}>Monat</button>
        <button className={mode==="quartal"?"on":""} onClick={()=>setMode("quartal")}>Gesamt</button></div>
      {mode==="monat"?<div className="mp">
        <button onClick={()=>setMk(months[Math.max(0,mi-1)])} disabled={mi<=0}>‹</button>
        <span className="mp-l">{monthLabel(mk)}</span>
        <button onClick={()=>setMk(months[Math.min(months.length-1,mi+1)])} disabled={mi>=months.length-1}>›</button></div>
      :<div className="mp"><span className="mp-l">Gesamt — alle geladenen Wochen</span></div>}
    </div>
    <div className="kpis big">
      <Kpi l="Einsätze" v={agg.count} c={C.prim}/>
      <Kpi l="Netto-Stunden" v={fmtH(agg.net)} c={C.prim}/>
      <Kpi l="Lohnsumme (brutto, geschätzt)" v={euro(agg.eur)} c={C.primDeep} ic={I.wallet}/>
      <Kpi l="Aktive Mitarbeiter" v={agg.maN}/>
      <Kpi l="Erfolgreich" v={agg.status["Erfolgreich"]||0} c={C.green}/>
      <Kpi l="Kritisch" v={agg.kritisch} c={agg.kritisch?C.red:C.slate}/>
      <Kpi l="Auto-Einsätze" v={agg.autoN}/>
      <Kpi l="Doppel (Gemeldet)" v={agg.doppel} c={agg.doppel?C.amber:C.slate}/>
    </div>
    <div className="cock-cols">
      <Sec n="MA" t={`MITARBEITER (${agg.maN}) — STUNDEN & VERDIENST`}>
        <div className="table-scroll"><table className="tbl">
          <thead><tr><th>{tt("Mitarbeiter")}</th><th className="r">{tt("Einsätze")}</th><th className="r">{tt("Netto h")}</th><th className="r">{tt("Verdienst €")}</th></tr></thead>
          <tbody>{Object.entries(agg.perMA).sort((a,b)=>b[1].net-a[1].net).map(([n,v])=>(
            <tr key={n}><td className="b">{n}</td><td className="r">{v.count}</td>
              <td className="r pet">{fmtH(v.net)}</td><td className="r b">{euro(v.eur)}</td></tr>))}</tbody></table></div>
        <div className="hint" style={{marginTop:8}}>Verdienst = Netto-Stunden × Stundenlohn je Funktion (Stammdaten). Brutto-Schätzung ohne Zuschläge/Abzüge.</div>
      </Sec>
      <div>
        <Sec n="FN" t="FUNKTIONEN">{Object.entries(agg.perFn).sort((a,b)=>b[1].net-a[1].net).map(([fn,v])=>(
          <div key={fn} className="bar"><span className="bl">{fn}{isSakraFn(fn)&&" ⭐"}</span>
            <div className="bt"><div className="bf" style={{width:`${v.net/maxFn*100}%`,background:C.prim}}/></div>
            <span className="bv">{fmtH(v.net)} · {euro(v.eur)}</span></div>))}
          {!Object.keys(agg.perFn).length&&<Empty>Keine Daten.</Empty>}</Sec>
        <Sec n="BST" t="TOP BAUSTELLEN">{Object.entries(agg.perB).sort((a,b)=>b[1].net-a[1].net).slice(0,8).map(([b,v])=>(
          <div key={b} className="drow"><span className="grow b">{b}</span>
            <span className="mono">{v.count} Einsätze</span><span className="pet mono">{fmtH(v.net)}</span></div>))}
          {!Object.keys(agg.perB).length&&<Empty>Keine Daten.</Empty>}</Sec>
        <Sec n="ST" t="STATUS">{Object.entries(agg.status).map(([s,n])=>(
          <span key={s} className={"st-big "+(s==="Erfolgreich"?"g":s==="Problem"?"a":s==="Ausfallschicht"?"r":"n")}>{s}: <b>{n}</b></span>))}
          {!Object.keys(agg.status).length&&<Empty>Keine Status gesetzt.</Empty>}</Sec>
      </div>
    </div>
  </div>);
}

// ---------- QUARTAL-ÜBERSICHT (MA × Wochen) ----------
function QuartalView({data,openWeek}){
  const[q,setQ]=useState("");
  const grid=useMemo(()=>{const weeks=data.weeks.map(w=>({w,E:weekEinsaetze(w).filter(e=>e.wirk.zaehlt)}));
    const names=[...new Set(weeks.flatMap(x=>x.E.map(e=>e.name)))].sort();
    const rows=names.map(name=>({name,cells:weeks.map(({E})=>{const m=E.filter(e=>e.name===name);
      return{count:m.length,net:m.reduce((s,e)=>s+e.net,0)};})}));
    const totals=weeks.map(({E})=>({schichten:E.length}));return{weeks,rows,totals};},[data]);
  const rows=grid.rows.filter(r=>r.name.toLowerCase().includes(q.toLowerCase()));
  return(<div>
    <div className="plan-toolbar"><input className="inp search" placeholder={tt("Mitarbeiter suchen …")} value={q} onChange={e=>setQ(e.target.value)}/>
      <div className="conf-pill">Übersicht · {rows.length} MA · {grid.weeks.length} Wochen</div></div>
    <div className="matrix-scroll"><table className="matrix"><thead><tr><th className="stick">{tt("Mitarbeiter")}</th>
      {grid.weeks.map((x,i)=><th key={i} className="kwcol" onClick={()=>openWeek(i)}>
        KW{revDate(x.w.monday)?isoWeek(revDate(x.w.monday)):"?"}<small>{x.w.tag}</small></th>)}
      <th className="sumcol">{tt("Σ h")}</th></tr></thead>
    <tbody>{rows.map(row=>{const tot=row.cells.reduce((s,c)=>s+c.net,0);
      return<tr key={row.name}><td className="stick b">{row.name}</td>
        {row.cells.map((c,i)=><td key={i} className={`mcell ${c.count?"has":""}`} style={c.count?{background:heat(c.net)}:{}}>
          {c.count?<><b>{c.count}</b><span>{fmtH(c.net)}</span></>:""}</td>)}
        <td className="sumcol">{fmtH(tot)}</td></tr>;})}
      <tr className="totrow"><td className="stick">Σ Schichten</td>
        {grid.totals.map((t,i)=><td key={i} className="mcell tot">{t.schichten||""}</td>)}<td className="sumcol"/></tr></tbody></table></div>
    {!rows.length&&<Empty>{grid.rows.length?"Keine Treffer.":"Noch keine Einsätze."}</Empty>}</div>);
}
function heat(net){const h=net/60;const a=0.10+Math.min(0.45,h/70*0.45);return`rgba(185,154,86,${a.toFixed(2)})`;}

// ---------- WHATSAPP (Neutext: Überblick · Treffpunkt · AP · Sakra · Team) ----------
function buildMessage(name,week,eins,wi,hinweise,sd){
  const m=revDate(week.monday);const kw=m?isoWeek(m):"?";
  const mine=eins.filter(e=>e.name===name);
  const totalH=fmtH(mine.reduce((s,e)=>s+e.net,0));
  let msg=`*JOSAN-BAHNBETRIEB · Einsatzplan KW ${String(kw).padStart(2,"0")}*\n_${week.tag}_\n*Mitarbeiter:* ${name}\n\n`;
  msg+=`*Deine Woche im Überblick:* ${mine.length} Einsätze · ${totalH} h netto\n\n`;
  for(let d=0;d<7;d++){const dayE=mine.filter(e=>e.tag===d);
    if(!dayE.length)continue;
    const dd=dayDate(week.monday,d);
    const dl=dd?`${String(dd.getDate()).padStart(2,"0")}.${String(dd.getMonth()+1).padStart(2,"0")}.`:"";
    dayE.forEach((e,i)=>{
      const blk=week.blocks[e.block]||{};
      const L=[`*${tt(DAYS[d])}, ${dl}*${dayE.length>1?` (Einsatz ${i+1})`:""}`,
        `🏗 ${e.baustelle} — ${e.funktion}`,
        `🕒 Arbeitszeit: ${e.uhrzeit||"bitte prüfen"}`];
      if(e.kunde||e.anr)L.push(`🧾 ${e.kunde||""}${e.kunde&&e.anr?" · ":""}${e.anr?`A-Nr. ${e.anr}`:""}`);
      if(blk.addr)L.push(`🗺 Adresse: ${blk.addr}`);
      if(e.tp)L.push(`📍 Treffpunkt: ${e.tp}`);
      const ziel=e.tp||blk.addr;
      if(ziel)L.push(`➡️ Route: https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(ziel)}`);
      if(e.ap)L.push(`👤 Ansprechpartner: ${e.ap}`);
      const sak=sakraOf(week,e.block,e.tag,sd,eins);
      if(sak){L.push(sak.name===name
        ?`⭐ Du bist Sakra dieser Schicht (${sak.funktion})`
        :`⭐ Sakra: ${sak.name}${sak.tel?` (+${sak.tel})`:""}`);}
      const team=[...new Set(eins.filter(x=>x.block===e.block&&x.tag===d&&x.name!==name).map(x=>x.name))];
      if(team.length)L.push(`👥 Team: ${team.map(n=>{const tm=maByName(sd,n);return tm&&tm.tel?`${n} (+${tm.tel})`:n;}).join(", ")}`);
      const drivers=[...new Set(eins.filter(x=>x.block===e.block&&x.tag===d&&x.auto).map(x=>x.name))];
      if(e.auto)L.push("🚗 Fahrzeug: Du fährst (Auto) — bitte Fahrgemeinschaft koordinieren");
      else if(drivers.length)L.push(`🚗 Fahrgemeinschaft: mit ${drivers.map(n=>{const tm=maByName(sd,n);return tm&&tm.tel?`${n} (+${tm.tel})`:n;}).join(", ")}`);
      const mat=(blk.mat||[]).filter(mm=>+mm.tag===d);
      if(mat.length)L.push(`🧰 Material: ${mat.map(mm=>`${mm.name}${mm.menge?` ×${mm.menge}`:""}${mm.standort?` (${mm.standort})`:""}`).join(" · ")}`);
      if(e.kritisch)L.push(`⚠️ KRITISCHER EINSATZ — besondere Vorsicht!`);
      const hw=hinweise?.[`${wi}_${e.block}`];
      if(hw)L.push(`⚑ Hinweis: ${hw}`);
      msg+=L.join("\n")+"\n\n";});}
  msg+="Bitte kurz in der App bestätigen. Danke!\n\nJosan-Bahnbetrieb · Disposition";
  return msg;}
function WhatsAppExport({data,week,wi,hinweise,conf,setConf,waState,setWaState,toast,msgs,setMsgs,drole}){
  const darfConf=["master","chefin","einsatzleiter"].includes(drole||"");
  const[selName,setSelName]=useState("");
  const toggleConf=(name)=>{const key=`${week.tag}_${name}`;
    if(conf[key]){const n={...conf};delete n[key];setConf(n);toast(`Bestätigung von ${name} zurückgenommen`);}
    else{setConf({...conf,[key]:new Date().toISOString()+"|whatsapp"});toast(`${name}: als bestätigt markiert (WhatsApp) ✓`);}};
  const eins=useMemo(()=>weekEinsaetze(week).filter(e=>e.wirk.zaehlt),[week]);
  const names=[...new Set(eins.map(e=>e.name))].sort();
  const telOf=(n)=>data.stammdaten.mitarbeiter.find(m=>m.name===n)?.tel||"";
  const copy=async(msg)=>{try{await navigator.clipboard.writeText(msg);}catch{
    const ta=document.createElement("textarea");ta.value=msg;document.body.appendChild(ta);ta.select();document.execCommand("copy");ta.remove();}
    toast(tt("Kopiert"));};
  const allText=names.map(n=>buildMessage(n,week,eins,wi,hinweise,data.stammdaten)).join("\n\n=========================\n\n");
  const sendAll=()=>{
    if(!names.length)return;
    if(!confirm(`Einsatzplan jetzt als App-Mitteilung an ${names.length} eingeplante Mitarbeiter senden?`))return;
    const now=new Date().toISOString();const add=[];
    names.forEach(n=>{const m=maByName(data.stammdaten,n);if(!m)return;
      add.push({id:uid(),maId:m.id,name:n,from:"dispo",topic:"allgemein",
        text:buildMessage(n,week,eins,wi,hinweise,data.stammdaten),ts:now,rd:true,rm:false});});
    setMsgs([...(msgs||[]),...add]);
    toast(`Plan an ${add.length} Mitarbeiter gesendet (In-App-Mitteilung)`);};
  const unbest=names.filter(n=>!conf[`${week.tag}_${n}`]);
  const nachfass=()=>{if(!unbest.length)return;
    if(!confirm(`${unbest.length} Unbestätigte per In-App-Mitteilung erinnern?`))return;
    const now=new Date().toISOString();const add=[];
    unbest.forEach(n=>{const m=maByName(data.stammdaten,n);if(!m)return;
      add.push({id:uid(),maId:m.id,name:n,from:"dispo",topic:"allgemein",
        text:"⏰ "+ttFor(m.sprache||"de","Wochenplan bestätigen")+" · "+week.tag,ts:now,rd:true,rm:false});});
    setMsgs([...(msgs||[]),...add]);toast(`Erinnerung an ${add.length} MA gesendet`);};
  const cur=names.includes(selName)?selName:(names[0]||"");
  const curMsg=cur?buildMessage(cur,week,eins,wi,hinweise,data.stammdaten):"";
  const curTel=telOf(cur);const curKey=`${week.tag}_${cur}`;
  const curSent=!!waState[curKey];const curOk=!!conf[curKey];
  const curCount=eins.filter(e=>e.name===cur).length;
  const nSent=names.filter(n=>waState[`${week.tag}_${n}`]).length;
  const nOk=names.filter(n=>conf[`${week.tag}_${n}`]).length;
  return(<div className="wax">
    <div className="wax-bar no-print">
      {darfConf&&<button className="btn-dark" onClick={sendAll}>📨 <span>Plan an alle senden</span></button>}
      {darfConf&&unbest.length>0&&<button className="btn-ghost" onClick={nachfass}>⏰ <span>Unbestätigte erinnern ({unbest.length})</span></button>}
      <button className="btn-ghost" onClick={()=>copy(allText)}>{tt("Alle Texte kopieren")}</button>
      <button className="btn-ghost" onClick={()=>downloadText("whatsapp_kw.txt",allText)}>TXT</button>
      <div className="wax-prog">
        <span><span className="wax-pd sent"/><b>{nSent}</b>/{names.length} {tt("gesendet")}</span>
        <span><span className="wax-pd ok"/><b>{nOk}</b>/{names.length} {tt("bestätigt")}</span></div>
    </div>
    {names.length?<div className="wax-grid">
      <div className="wax-list">
        {names.map(n=>{const sent=!!waState[`${week.tag}_${n}`];const ok=!!conf[`${week.tag}_${n}`];const cnt=eins.filter(e=>e.name===n).length;
          return(<button key={n} className={"wax-row"+(n===cur?" on":"")} onClick={()=>setSelName(n)}>
            <span className={"wax-dot"+(ok?" ok":sent?" sent":"")}/>
            <span className="wax-rn">{n}</span>
            <span className="wax-rc">{cnt}</span>
            {ok?<span className="wax-tag ok">✓ best.</span>:sent?<span className="wax-tag sent">gesendet</span>:<span className="wax-tag off">offen</span>}
          </button>);})}
      </div>
      <div className="wax-detail">
        <div className="wax-dhead">
          <div><div className="wax-dname">{cur}{curOk&&<span className="conf-badge">✓ bestätigt</span>}{curSent&&!curOk&&<span className="wax-sentchip">✓ gesendet</span>}</div>
            <div className="wax-dmeta">{curCount} Einsätze · {curTel?"+"+curTel:tt("kein Telefon")}</div></div>
          <div className="wax-dbtns no-print">
            {darfConf&&<button className="btn-ghost sm" title={tt("Bestätigung kam per WhatsApp / Telefon? Hier manuell setzen.")} onClick={()=>toggleConf(cur)}>{curOk?"↩ zurücknehmen":"✓ bestätigt"}</button>}
            <button className="btn-ghost sm" onClick={()=>copy(curMsg)}>{tt("Kopieren")}</button>
            <a className="btn-wa" href={waLink(curTel,curMsg)} target="_blank" rel="noreferrer" onClick={()=>setWaState({...waState,[curKey]:new Date().toISOString()})}>{I.send}<span>WhatsApp</span></a></div>
        </div>
        <div className="wax-phone"><div className="wax-bubble">{curMsg}<span className="wax-time">{curSent?"✓✓":""}</span></div></div>
      </div>
    </div>:<Empty>Keine Einsätze in dieser Woche.</Empty>}</div>);
}

// ---------- ANTRÄGE (inkl. Krankmeldung mit AU-Datei) ----------
const ANTRAG_META={urlaub:{label:"Urlaub / Abwesenheit",ic:"🏖",c:C.blue},
  krank:{label:"Krankmeldung (AU)",ic:"🤒",c:C.red},
  gespraech:{label:"Mitarbeitergespräch",ic:"💬",c:C.lilac},
  vorschuss:{label:"Vorschuss",ic:"💶",c:C.amber},
  tausch:{label:"Schicht-Tausch",ic:"🔄",c:C.green}};
function Antraege({antraege,setAntraege,toast,drole,msgs,setMsgs,data}){
  const limited=drole==="einsatzleiter";
  const[seenAU,setSeenAU]=useState(new Set());
  const sees=(a)=>limited?(a.typ==="urlaub"||a.typ==="krank"||a.typ==="tausch"):true;
  const setStatus=(id,status)=>{const a=antraege.find(x=>x.id===id);
    setAntraege(antraege.map(x=>x.id===id?{...x,status,entschieden:new Date().toISOString()}:x));
    toast(status==="genehmigt"?"Antrag genehmigt":"Antrag abgelehnt");
    if(a&&setMsgs&&data){const m=maByName(data.stammdaten,a.name);const L=(m&&m.sprache)||"de";
      const lbl=(ANTRAG_META[a.typ]&&ANTRAG_META[a.typ].label)||"Antrag";
      const txt=(status==="genehmigt"?"✅ ":"❌ ")+ttFor(L,lbl)+" \u2014 "+ttFor(L,status==="genehmigt"?"genehmigt":"abgelehnt");
      setMsgs([...(msgs||[]),{id:uid(),maId:m?m.id:a.name,name:a.name,from:"dispo",von:DROLE_LABEL[drole]||"Disposition",topic:"allgemein",text:txt,ts:new Date().toISOString(),rd:false,rm:false}]);}};
  const openAU=async(a)=>{const f=await getFile(a.fileId);
    if(!f)return toast(tt("Datei nicht gefunden"),"err");
    downloadDataUrl(f.name||("AU_"+a.name+".jpg"),f.data);setSeenAU(v=>new Set(v).add(a.id));};
  const groups=[["eingereicht","Offen"],["genehmigt","Genehmigt"],["abgelehnt","Abgelehnt"]];
  return(<div>
    {limited&&<div className="hint" style={{marginBottom:12}}>Einsatzleiter-Zugriff: nur Urlaub / Abwesenheit und Krankmeldungen (inkl. AU-Download & Entscheidung). Vorschüsse und Gespräche bearbeitet die Chefin.</div>}
    {groups.map(([st,label])=>{const list=antraege.filter(a=>a.status===st&&sees(a));
      return(<Sec key={st} n={st==="eingereicht"?"!":"·"} t={`${label.toUpperCase()} (${list.length})`}>
        {list.length?list.map(a=>{const M=ANTRAG_META[a.typ]||ANTRAG_META.urlaub;const locked=a.fileId&&!seenAU.has(a.id);
          return(<div key={a.id} className="antrag-row">
            <span className="antrag-ic" style={{background:M.c}}>{M.ic}</span>
            <div className="antrag-body"><div className="antrag-t"><b>{a.name}</b> · {tt(M.label)}</div>
              <div className="antrag-d">{a.detail}</div>
              <div className="antrag-m">{new Date(a.erstellt).toLocaleDateString("de-DE")}{a.betrag?` · ${euro(a.betrag)}`:""}{a.von?` · ${a.von} → ${a.bis||a.von}`:""}</div>
              {a.fileId&&<button className="linkbtn" style={{marginTop:6}} onClick={()=>openAU(a)}>📎 AU-Bescheinigung herunterladen{a.fname?` (${a.fname})`:""}</button>}</div>
            {st==="eingereicht"?<div className="antrag-btns">
              {locked&&<span className="fns" style={{fontSize:11,color:C.amber,alignSelf:"center"}}>📎 zuerst öffnen</span>}
              <button className="ok" disabled={locked} onClick={()=>setStatus(a.id,"genehmigt")}>{a.typ==="krank"?tt("Bestätigen"):tt("Genehmigen")}</button>
              <button className="no" disabled={locked} onClick={()=>setStatus(a.id,"abgelehnt")}>{tt("Ablehnen")}</button></div>
              :<div className="antrag-btns" style={{flexDirection:"column",alignItems:"flex-end",gap:4}}>
                <span className={"stpill "+(st==="genehmigt"?"g":"r")}>{tt(label)}</span>
                <span className="no-print" style={{display:"flex",gap:6}}>
                  {st!=="genehmigt"&&<button className="linkbtn" onClick={()=>setStatus(a.id,"genehmigt")}>{tt("→ genehmigen")}</button>}
                  {st!=="abgelehnt"&&<button className="linkbtn" style={{color:C.red}} onClick={()=>setStatus(a.id,"abgelehnt")}>{tt("→ ablehnen")}</button>}
                  <button className="linkbtn" onClick={()=>setStatus(a.id,"eingereicht")}>{tt("→ offen")}</button></span></div>}
          </div>);}):<Empty>Keine Einträge.</Empty>}
      </Sec>);})}
    <div className="hint">Bestätigte Krankmeldungen und genehmigte Urlaube fließen automatisch in die Planung ein: Abwesende werden bei der Zuweisung markiert und im Cockpit gewarnt.</div>
  </div>);
}

// ---------- MITTEILUNGEN (Dispo ↔ MA) ----------
function MsgsView({data,msgs,setMsgs,toast,topics,drole,brett,setBrett,brettAck}){
  const[editId,setEditId]=useState(null);const[editTxt,setEditTxt]=useState("");
  const allowed=(topics&&topics.length)?topics:Object.keys(TOPICS);
  const vis=(m)=>allowed.includes(msgTopic(m));
  const mas=data.stammdaten.mitarbeiter;
  const[sel,setSel]=useState(mas[0]?.id||"");
  const[txt,setTxt]=useState("");
  const[topic,setTopic]=useState(allowed[0]||"allgemein");
  const[q,setQ]=useState("");
  const[fTopic,setFTopic]=useState("");
  const[brettOpen,setBrettOpen]=useState(false);
  const[mobV,setMobV]=useState("list");
  const endRef=useRef();
  const visF=(m)=>vis(m)&&(!fTopic||msgTopic(m)===fTopic);
  const unreadOf=(id)=>msgs.filter(m=>m.maId===id&&m.from==="ma"&&!m.rd&&visF(m)).length;
  const unreadTopic=(t)=>msgs.filter(m=>m.from==="ma"&&!m.rd&&msgTopic(m)===t).length;
  const lastOf=(id)=>msgs.filter(x=>x.maId===id&&visF(x)).slice(-1)[0];
  const list=mas
    .filter(m=>!q||m.name.toLowerCase().includes(q.toLowerCase()))
    .map(m=>({m,u:unreadOf(m.id),last:lastOf(m.id)}))
    .filter(x=>!fTopic||x.last)
    .sort((a,b)=>(b.u-a.u)||String(b.last?.ts||"").localeCompare(String(a.last?.ts||""))||a.m.name.localeCompare(b.m.name));
  const thread=msgs.filter(m=>m.maId===sel&&vis(m)).sort((a,b)=>a.ts.localeCompare(b.ts));
  const selMa=mas.find(m=>m.id===sel);
  useEffect(()=>{if(!sel)return;
    if(msgs.some(m=>m.maId===sel&&m.from==="ma"&&!m.rd&&vis(m)))
      setMsgs(msgs.map(m=>m.maId===sel&&m.from==="ma"&&vis(m)?{...m,rd:true}:m));
    // eslint-disable-next-line
  },[sel,msgs.length]);
  useEffect(()=>{endRef.current?.scrollIntoView?.({block:"end"});},[thread.length,sel]);
  const send=()=>{const t=clean(txt);if(!t||!sel)return;
    const ma=mas.find(m=>m.id===sel);
    setMsgs([...msgs,{id:uid(),maId:sel,name:ma?.name||"",from:"dispo",von:DROLE_LABEL[drole]||"Disposition",topic,text:t,ts:new Date().toISOString(),rd:true,rm:false}]);
    setTxt("");};
  const broadcast=()=>{const t=clean(txt);
    if(!t)return toast(tt("Erst unten den Text eingeben — er geht an ALLE Mitarbeiter"),"warn");
    if(!confirm(`Diese Mitteilung (${TOPICS[topic]}) an ALLE ${mas.length} Mitarbeiter senden?`))return;
    const now=new Date().toISOString();
    setMsgs([...msgs,...mas.map(m=>({id:uid(),maId:m.id,name:m.name,from:"dispo",von:DROLE_LABEL[drole]||"Disposition",topic,text:t,ts:now,rd:true,rm:false}))]);
    setTxt("");toast(`Broadcast an ${mas.length} Mitarbeiter gesendet`);};
  const allTopics=allowed.length===Object.keys(TOPICS).length;
  const dayKey=(ts)=>new Date(ts).toLocaleDateString("de-DE",{weekday:"long",day:"2-digit",month:"2-digit"});
  let lastDay="";
  return(<div>
    {!allTopics&&<div className="hint" style={{marginBottom:10}}>
      Sichtbare Themen für deine Rolle: {allowed.map(t=>TOPICS[t]).join(" · ")}.</div>}
    <div className="msg-toolbar no-print">
      <button className={"tchip"+(fTopic===""?" on":"")} onClick={()=>setFTopic("")}>Alle</button>
      {allowed.map(t=>{const u=unreadTopic(t);
        return(<button key={t} className={"tchip"+(fTopic===t?" on":"")} style={{"--tc":TOPIC_C[t]}} onClick={()=>setFTopic(fTopic===t?"":t)}>
          <i style={{background:TOPIC_C[t]}}/>{TOPICS[t]}{u>0&&<b className="tchip-n">{u}</b>}</button>);})}
      <span className="grow"/>
      {allTopics&&<>
        <button className="btn-ghost sm" onClick={broadcast}>📢 An ALLE</button>
        <button className="btn-ghost sm" onClick={()=>{const t=clean(txt);
          if(!t)return toast(tt("Erst unten den Text eingeben"),"warn");
          setBrett([...(brett||[]),{id:uid(),text:t,ts:new Date().toISOString(),von:DROLE_LABEL[drole]||"Disposition",wichtig:true}]);
          setTxt("");toast(tt("Ans Schwarze Brett gepinnt"));}}>📌 Ans Schwarze Brett</button>
        {(brett||[]).length>0&&<button className="btn-ghost sm" onClick={()=>setBrettOpen(!brettOpen)}>
          {brettOpen?"Brett zuklappen ▴":`Schwarzes Brett (${(brett||[]).length}) ▾`}</button>}</>}
    </div>
    {brettOpen&&allTopics&&(brett||[]).length>0&&<div style={{marginBottom:10}}>
      {(brett||[]).map(b=>{const acks=Object.keys((brettAck||{})[b.id]||{}).length;
        return(<div key={b.id} className="warnrow" style={{borderLeftColor:C.prim}}>📌 {b.text}
          <span className="fns" style={{marginLeft:8}}>{acks}/{data.stammdaten.mitarbeiter.length} gelesen</span>
          <button className="edp-del" style={{float:"right"}} onClick={()=>setBrett((brett||[]).filter(x=>x.id!==b.id))}>×</button></div>);})}</div>}
    <div className={"msgs-layout m-"+mobV}>
    <div className="msgs-list">
      <input className="inp msearch" placeholder={tt("🔎 Mitarbeiter suchen …")} value={q} onChange={e=>setQ(e.target.value)}/>
      {list.map(({m,u,last})=>(
        <button key={m.id} className={"msgs-item"+(sel===m.id?" on":"")} onClick={()=>{setSel(m.id);setMobV("thread");}}>
          <Avatar id={m.id} name={m.name} size={36}/>
          <span className="mi-body"><b>{m.name}{u>0?" •":""}</b>
            <em>{last?(last.from==="dispo"?"Du: ":"")+last.text.slice(0,34):"— noch keine Nachrichten —"}</em></span>
          <span className="mi-meta">
            {last&&<time>{new Date(last.ts).toLocaleDateString("de-DE",{day:"2-digit",month:"2-digit"})}</time>}
            {last&&<i className="mi-dot" style={{background:TOPIC_C[msgTopic(last)]}}/>}
            {u>0&&<i className="badge">{u}</i>}</span>
        </button>))}
      {!list.length&&<div className="hint" style={{padding:10}}>Keine Treffer.</div>}
    </div>
    <div className="msg-thread">
      <div className="thread-head">
        <button className="msg-back" onClick={()=>setMobV("list")} aria-label={tt("Zurück zur Liste")}>‹</button>
        {selMa&&<><Avatar id={selMa.id} name={selMa.name} size={36}/>
          <div className="th-info">
            <b className="th-name">{selMa.name}</b>
            <span className="th-meta">{selMa.tel?"+"+selMa.tel:"kein Telefon"} · {thread.length} Nachrichten</span>
          </div></>}
      </div>
      <div className="bubbles">
        {thread.length?thread.map(m=>{const mine=m.from==="dispo";
          const frisch=mine&&(new Date()-new Date(m.ts))<30*60000;
          const dk=dayKey(m.ts);const showDay=dk!==lastDay;lastDay=dk;
          return(<React.Fragment key={m.id}>
          {showDay&&<div className="day-sep"><span>{dk}</span></div>}
          <div className={"bub"+(mine?" me":"")}>
          <div className="bub-who">{mine?(m.von||"Disposition"):m.name}</div>
          {editId===m.id
            ?<span className="ist-form ed"><textarea className="inp cell chat-ta-ed" rows={2} value={editTxt} onChange={e=>setEditTxt(e.target.value)}/>
              <button className="linkbtn" onClick={()=>{const t=clean(editTxt);if(!t)return;setMsgs(msgs.map(x=>x.id===m.id?{...x,text:t,edit:new Date().toISOString()}:x));setEditId(null);}}>OK</button>
              <button className="linkbtn" onClick={()=>setEditId(null)}>✕</button></span>
            :<div className="bub-t">{m.text}{m.edit&&<i className="fns" style={{fontSize:9}}> ({tt("bearbeitet")})</i>}</div>}
          <div className="bub-m"><i className="topic-chip" style={{background:TOPIC_C[msgTopic(m)]}}>{TOPICS[msgTopic(m)]}</i>{new Date(m.ts).toLocaleTimeString("de-DE",{hour:"2-digit",minute:"2-digit"})}
            {frisch&&editId!==m.id&&<span className="msg-editbar"><button className="linkbtn" style={{marginLeft:8,fontSize:10}} onClick={()=>{setEditId(m.id);setEditTxt(m.text);}}>✎ {tt("bearbeiten")}</button>
              <button className="linkbtn del" style={{fontSize:10}} onClick={()=>{if(confirm(tt("Diese Nachricht löschen?")))setMsgs(msgs.filter(x=>x.id!==m.id));}}>🗑 {tt("löschen")}</button></span>}</div>
          </div></React.Fragment>);}):<Empty>Noch keine Nachrichten — schreib die erste.</Empty>}
        <div ref={endRef}/>
      </div>
      <div className="chat-input big no-print">
        <textarea className="inp chat-ta" rows={3} placeholder={`Mitteilung (${TOPICS[topic]}) an den Mitarbeiter …`} value={txt}
          onChange={e=>setTxt(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();send();}}}/>
        <div className="chat-send-row">
          {allowed.length>1&&<select className="inp tsel" value={topic} onChange={e=>setTopic(e.target.value)}>
            {allowed.map(t=><option key={t} value={t}>{TOPICS[t]}</option>)}</select>}
          <span className="grow"/>
          <button className="btn-prim sendbtn" onClick={send}>{I.send}</button>
        </div>
      </div>
      <div className="chat-note">✎ {tt("Eigene Nachrichten kannst du 30 Minuten lang bearbeiten oder löschen.")}</div>
    </div>
    </div>
  </div>);
}

// ---------- LOHNABRECHNUNGEN (Dispo lädt hoch, MA lädt herunter) ----------
function LohnView({data,lohn,setLohn,toast}){
  const mas=data.stammdaten.mitarbeiter;
  const[sel,setSel]=useState(mas[0]?.id||"");
  const[monat,setMonat]=useState(monthKey(new Date()));
  const fRef=useRef();
  const[fname,setFname]=useState("");
  const up=async()=>{const f=fRef.current?.files?.[0];
    if(!f)return toast(tt("Bitte Datei wählen (PDF oder Foto)"),"warn");
    if(!sel)return;
    try{const pf=await prepFile(f,1600);
      const fid=uid();await saveFile(fid,pf);
      const ma=mas.find(m=>m.id===sel);
      setLohn([...lohn,{id:uid(),maId:sel,name:ma?.name||"",monat,fileId:fid,fname:pf.name,ts:new Date().toISOString()}]);
      fRef.current.value="";setFname("");
      toast("Lohnabrechnung hochgeladen — für "+(ma?.name||"")+" sichtbar");}
    catch(err){toast(err.message,"err");}};
  const down=async(l)=>{const f=await getFile(l.fileId);
    if(!f)return toast(tt("Datei nicht gefunden"),"err");
    downloadDataUrl(f.name||`Lohn_${l.monat}.pdf`,f.data);};
  const del=async(l)=>{if(!confirm("Diese Lohnabrechnung löschen?"))return;
    setLohn(lohn.filter(x=>x.id!==l.id));await sSet("file:"+l.fileId,null);};
  const grouped={};lohn.forEach(l=>{(grouped[l.name]=grouped[l.name]||[]).push(l);});
  return(<div>
    <Sec n="⇧" t="LOHNABRECHNUNG HOCHLADEN" sub="PDF oder Foto (max. ~2,5 MB). Der Mitarbeiter sieht sie sofort in seinem Profil.">
      <div className="lohn-form">
        <select className="inp" value={sel} onChange={e=>setSel(e.target.value)}>
          {mas.map(m=><option key={m.id} value={m.id}>{m.name}</option>)}</select>
        <input className="inp" type="month" value={monat} onChange={e=>setMonat(e.target.value)}/>
        <label className="btn-ghost filebtn">{I.doc}<span>{fname||"Datei wählen"}</span>
          <input ref={fRef} type="file" accept="application/pdf,image/*" style={{display:"none"}}
            onChange={e=>setFname(e.target.files?.[0]?.name||"")}/></label>
        {fname&&<button type="button" className="linkbtn" style={{color:C.red}} onClick={()=>{if(fRef.current)fRef.current.value="";setFname("");}}>✕</button>}
        <button className="btn-prim" style={{width:"auto",padding:"11px 18px"}} onClick={up}>Hochladen</button>
      </div></Sec>
    <Sec n="≡" t={`ABGELEGTE ABRECHNUNGEN (${lohn.length})`}>
      {Object.keys(grouped).length?Object.entries(grouped).sort().map(([name,list])=>(
        <div key={name} className="dayblk"><div className="dayname">{name}</div>
          {list.sort((a,b)=>b.monat.localeCompare(a.monat)).map(l=>(
            <div key={l.id} className="drow"><span className="b w150">{monthLabel(l.monat)}</span>
              <span className="grow fns">{l.fname}</span>
              <button className="linkbtn" onClick={()=>down(l)}>{tt("Herunterladen")}</button>
              <button className="edp-del" onClick={()=>del(l)}>×</button></div>))}
        </div>)):<Empty>Noch keine Lohnabrechnungen hochgeladen.</Empty>}
    </Sec>
  </div>);
}

// ---------- STUNDENLÖHNE (Stammdaten & eigene Ansicht für Rolle Lohnbüro) ----------
function LohnSaetze({data,setStammdaten}){
  const sd=data.stammdaten;
  const setLohnSatz=(id,key,v)=>{const L={...(sd.loehne||{})};
    L[id]={...(L[id]||{}),[key]:v===""?"":+v};
    setStammdaten({...sd,loehne:L});};
  return(<Sec n="€/h" t="STUNDENLÖHNE (BRUTTO €/H) — JE MITARBEITER & FUNKTION"
      sub="Std. = Standardsatz. Leere Funktions-Felder nutzen den Standardsatz. Grundlage der Verdienst-Schätzung in Monat/Statistik und beim Mitarbeiter.">
      <div className="table-scroll"><table className="tbl loehne">
        <thead><tr><th>{tt("Mitarbeiter")}</th><th className="r">{tt("Std.")}</th>
          {FUNKTIONEN.map(f=><th key={f} className="r" title={f}>{f.split(" ")[0]}<small>{f.split(" ").slice(1).join(" ")}</small></th>)}
        </tr></thead>
        <tbody>{sd.mitarbeiter.map(m=>{const L=(sd.loehne||{})[m.id]||{};
          return(<tr key={m.id}><td className="b">{m.name}</td>
            <td className="r"><input className="inp cell lohn" type="number" step="0.5" value={L.std??""}
              placeholder="—" onChange={e=>setLohnSatz(m.id,"std",e.target.value)}/></td>
            {FUNKTIONEN.map(f=><td key={f} className="r"><input className="inp cell lohn" type="number" step="0.5"
              value={L[f]??""} placeholder="·" onChange={e=>setLohnSatz(m.id,f,e.target.value)}/></td>)}
          </tr>);})}</tbody></table></div></Sec>);}
function LohnSaetzeView(props){return(<div>
  <LohnSaetze data={props.data} setStammdaten={props.setStammdaten}/>
  <div className="hint">Änderungen wirken sofort auf alle Verdienst-Schätzungen (Monat & Statistik · Mitarbeiter-Ansicht „Geld“).</div></div>);}

// ---------- LEISTUNGSNACHWEISE (Sakra lädt hoch · LN-Management prüft) ----------
const lnKey=(tag,bi,d)=>`${tag}|${bi}|${d}`;
function lnName(baustelle,dd,fname){
  const ext=(fname&&/\.(pdf|jpe?g|png)$/i.exec(fname))?/\.(pdf|jpe?g|png)$/i.exec(fname)[0]:".pdf";
  return`LN_${slug(baustelle)||"baustelle"}_${dd?dateLabel(dd).replace(/\./g,"-"):"datum"}${ext}`;}
function LNView({data,week,wi,updateWeek,lnState,setLnState,msgs,setMsgs,toast,drole}){
  const[seg,setSeg]=useState("woche");
  if(!week&&seg==="woche")return<Empty>Keine Woche vorhanden.</Empty>;
  const E=week?weekEinsaetze(week):[];
  const rows=[];
  if(week)week.blocks.forEach((b,bi)=>{const title=b.titles.find(Boolean)||("Baustelle "+(bi+1));
    for(let d=0;d<7;d++){const D=b.days[d];
      if(!(D.uhrzeit||D.kunde||D.anr))continue;
      const team=E.filter(e=>e.block===bi&&e.tag===d);
      if(!team.length)continue;
      const sak=team.find(e=>isSakraFn(e.funktion));
      const rec0=lnState[lnKey(week.tag,bi,d)];
      rows.push({bi,d,title,dd:dayDate(week.monday,d),team,sak:sak?sak.name:"",D,
        rec:rec0||(isX(D.ln)?{st:"excel"}:null)});}});
  const setRec=(bi,d,rec)=>setLnState({...lnState,[lnKey(week.tag,bi,d)]:rec});
  const lnNotify=(r,ok,motiv)=>{const wer=(r.rec&&r.rec.wer)||r.sak||(r.team[0]&&r.team[0].name);
    const m=wer&&maByName(data.stammdaten,wer);if(!m)return;
    const L=m.sprache||"de";
    const wo=`${r.title} · ${ttFor(L,DAYS[r.d])}${r.dd?" "+dateLabel(r.dd):""}`;
    const text=ok?`✅ ${ttFor(L,"Dein Leistungsnachweis wurde geprüft und akzeptiert")} · ${wo} — ${ttFor(L,"danke!")}`
                 :`❌ ${ttFor(L,"Dein Leistungsnachweis wurde abgelehnt")} · ${wo}${motiv?`: ${motiv}`:""} — ${ttFor(L,"bitte neu hochladen.")}`;
    setMsgs([...msgs,{id:uid(),maId:m.id,name:m.name,from:"dispo",von:DROLE_LABEL[drole]||"LN-Management",topic:"ln",
      text,ts:new Date().toISOString(),rd:true,rm:false}]);};
  const waErhalten=(r)=>{setRec(r.bi,r.d,{st:"whatsapp",wer:(r.rec&&r.rec.wer)||"",ts:new Date().toISOString()});
    updateWeek(wi,w=>{w.blocks[r.bi].days[r.d].ln="X";});
    lnNotify(r,true);
    toast(tt("LN als per WhatsApp erhalten markiert ✓"));};
  const sakraAn=(title,dd,team,sakName)=>{const ziel=sakName?team.filter(e=>e.name===sakName):team;
    const now=new Date().toISOString();const add=[];
    ziel.forEach(e=>{const m=maByName(data.stammdaten,e.name);if(!m)return;
      add.push({id:uid(),maId:m.id,name:e.name,from:"dispo",topic:"ln",
        text:`📄 LN fehlt: ${title} · ${dd?dateLabel(dd):""} — bitte den Leistungsnachweis in der App hochladen oder ein Foto an die Disposition senden. Danke!`,ts:now,rd:true,rm:false});});
    if(add.length){setMsgs([...(msgs||[]),...add]);toast(`Nachricht an ${sakName||add.length+" Teammitglieder"} gesendet`);}
    else toast(tt("Kein Mitarbeiter gefunden"),"warn");};
  const sakraMsg=(r)=>sakraAn(r.title,r.dd,r.team,r.sak);
  const[seen,setSeen]=useState(new Set());
  const lnMustRead=(r)=>r.rec&&r.rec.fileId&&!seen.has(lnKey(week.tag,r.bi,r.d));
  const LN_STATI=[["","fehlt"],["hochgeladen","hochgeladen"],["digital","digital erfasst"],["whatsapp","per WhatsApp erhalten"],["geprueft","geprüft ✓"],["abgelehnt","abgelehnt"]];
  const setStatus=(r,st)=>{
    if((st==="geprueft"||st==="abgelehnt")&&lnMustRead(r))return toast("Bitte zuerst den Nachweis öffnen","warn");
    if(!st){const n={...lnState};delete n[lnKey(week.tag,r.bi,r.d)];setLnState(n);
      updateWeek(wi,w=>{w.blocks[r.bi].days[r.d].ln="";});toast(tt("Status gesetzt: fehlt"));return;}
    const rec={...(r.rec&&r.rec.st!=="excel"?r.rec:{}),st,wer:(r.rec&&r.rec.wer)||"",
      ts:new Date().toISOString(),pruefer:DROLE_LABEL[drole]||"LN"};
    if(st==="abgelehnt"&&!rec.motiv)rec.motiv="unleserlich / unvollständig";
    setRec(r.bi,r.d,rec);
    updateWeek(wi,w=>{w.blocks[r.bi].days[r.d].ln=(st==="geprueft"||st==="whatsapp")?"X":"";});
    if(st==="geprueft"||st==="whatsapp")lnNotify(r,true);
    if(st==="abgelehnt")lnNotify(r,false,rec.motiv);
    toast(tt("LN-Status gespeichert"));};
  const pruefen=(r)=>{if(lnMustRead(r))return toast("Bitte zuerst den Nachweis öffnen","warn");setRec(r.bi,r.d,{...(r.rec||{}),st:"geprueft",pruefTs:new Date().toISOString(),pruefer:DROLE_LABEL[drole]||"LN"});
    updateWeek(wi,w=>{w.blocks[r.bi].days[r.d].ln="X";});
    lnNotify(r,true);
    toast(tt("LN geprüft — LN-Haken gesetzt"));};
  const ablehnen=(r)=>{if(lnMustRead(r))return toast("Bitte zuerst den Nachweis öffnen","warn");const motiv=window.prompt("Grund der Ablehnung (geht an den Uploader):","unleserlich / unvollständig");
    if(motiv==null)return;
    setRec(r.bi,r.d,{...(r.rec||{}),st:"abgelehnt",motiv,pruefTs:new Date().toISOString()});
    updateWeek(wi,w=>{w.blocks[r.bi].days[r.d].ln="";});
    lnNotify(r,false,motiv);
    toast(tt("Abgelehnt — Uploader informiert"));};
  const download=async(r)=>{if(!r.rec||!r.rec.fileId)return;setSeen(s=>new Set(s).add(lnKey(week.tag,r.bi,r.d)));
    const f=await getFile(r.rec.fileId);
    if(!f)return toast(tt("Datei nicht gefunden (evtl. freigegeben)"),"err");
    downloadDataUrl(lnName(r.title,r.dd,f.name),f.data);};
  const anmahnen=()=>{const off=rows.filter(r=>!r.rec||r.rec.st==="abgelehnt");
    if(!off.length)return toast(tt("Nichts anzumahnen"),"warn");
    if(!confirm(`${off.length} fehlende LN anmahnen (In-App an Sakra bzw. Team)?`))return;
    const now=new Date().toISOString();const add=[];
    off.forEach(r=>{const ziele=r.sak?[r.sak]:[...new Set(r.team.map(e=>e.name))];
      ziele.forEach(n=>{const m=maByName(data.stammdaten,n);if(!m)return;
        add.push({id:uid(),maId:m.id,name:n,from:"dispo",topic:"ln",
          text:`📄 LN fehlt · ${r.title} · ${tt(DAYS[r.d])}${r.dd?" "+dateLabel(r.dd):""} — bitte hochladen oder „digital erfasst“ markieren.`,ts:now,rd:true,rm:false});});});
    setMsgs([...msgs,...add]);toast(`${add.length} Erinnerung(en) gesendet`);};
  const stChip=(rec)=>{if(!rec)return<span className="wchip" style={{background:C.redSoft,color:C.red}}>fehlt</span>;
    if(rec.st==="geprueft")return<span className="wchip" style={{background:"#E9F3EA",color:C.green}}>✓ geprüft{rec.fileId?"":" · digital"}</span>;
    if(rec.st==="abgelehnt")return<span className="wchip" style={{background:C.redSoft,color:C.red}}>abgelehnt</span>;
    if(rec.st==="digital")return<span className="wchip" style={{background:"#E7EEF6",color:C.blue}}>digital erfasst</span>;
    if(rec.st==="whatsapp")return<span className="wchip" style={{background:"#E9F3EA",color:C.green}}>✓ per WhatsApp erhalten</span>;
    if(rec.st==="excel")return<span className="wchip" style={{background:"#E9F3EA",color:C.green}}>✓ liegt vor (Excel/WhatsApp)</span>;
    return<span className="wchip" style={{background:C.amberSoft,color:C.amber}}>hochgeladen</span>;};
  // Verlauf über alle Wochen
  const verlauf=[];
  data.weeks.forEach((w,i)=>{w.blocks.forEach((b,bi)=>{const title=b.titles.find(Boolean)||("Baustelle "+(bi+1));
    for(let d=0;d<7;d++){const rec=lnState[lnKey(w.tag,bi,d)];
      if(rec)verlauf.push({tag:w.tag,wi:i,bi,d,title,dd:dayDate(w.monday,d),rec});}});});
  // ohne LN / ohne RE (Woche) — direkt bearbeitbar
  const BD=week?blockDays(week):[];
  const setFlag=(b,flag,val)=>updateWeek(wi,w=>{w.blocks[b.block].days[b.tag][flag]=val?"X":"";});
  return(<div>
    <div className="plan-toolbar no-print">
      <div className="seg2">
        <button className={seg==="woche"?"on":""} onClick={()=>setSeg("woche")}>{tt("Woche")}</button>
        <button className={seg==="verlauf"?"on":""} onClick={()=>setSeg("verlauf")}>{tt("Verlauf")}</button></div>
      {seg==="woche"&&<button className="btn-dark" onClick={anmahnen}>⏰ Fehlende anmahnen</button>}
      {seg==="woche"&&<div className="conf-pill">{rows.filter(r=>r.rec&&(r.rec.st==="geprueft")).length}/{rows.length} geprüft</div>}
    </div>
    {seg==="woche"&&<>
    <Sec n="LN" t={`LEISTUNGSNACHWEISE · ${week.tag}`}
      sub="Upload durch den Sakra der Schicht (ohne Sakra: das ganze Team). „Geprüft“ setzt automatisch den LN-Haken des Tages. Dateiname beim Download: LN_Baustelle_Datum.">
      <div className="table-scroll"><table className="tbl">
        <thead><tr><th>{tt("Tag")}</th><th>{tt("Baustelle")}</th><th>{tt("Sakra / Team")}</th><th>{tt("Status")}</th><th>{tt("von")}</th><th/></tr></thead>
        <tbody>{rows.map((r,i)=>(<tr key={i}>
          <td style={{whiteSpace:"nowrap"}}>{tt(DAYS_S[r.d])} {r.dd?dateLabel(r.dd):""}</td>
          <td className="b">{r.title}</td>
          <td className="fns">{r.sak?("⭐ "+r.sak):r.team.map(e=>e.name.split(" ")[0]).join(", ")}</td>
          <td>{stChip(r.rec)}{r.rec&&r.rec.st==="abgelehnt"&&r.rec.motiv&&<span className="fns" style={{marginLeft:6}}>({r.rec.motiv})</span>}</td>
          <td className="fns">{r.rec?`${r.rec.wer||""} · ${r.rec.ts?new Date(r.rec.ts).toLocaleDateString("de-DE"):""}`:"—"}</td>
          <td className="r" style={{whiteSpace:"nowrap"}}>
            {r.rec&&r.rec.fileId&&<button className="linkbtn" onClick={()=>download(r)}>⬇ {lnName(r.title,r.dd,r.rec.fname)}</button>}
            {["master","chefin","lnb"].includes(drole||"")&&
              <select className="inp cell ln-st" style={{width:"auto",marginRight:6}} value={r.rec&&r.rec.st!=="excel"?r.rec.st:(r.rec?"whatsapp":"")}
                onChange={e=>setStatus(r,e.target.value)} title={tt("Status wählen")}>
                {LN_STATI.map(([v,l])=><option key={v} value={v}>{tt(l)}</option>)}</select>}
            {(!r.rec||["hochgeladen","digital","abgelehnt"].includes(r.rec.st))&&["master","chefin","lnb"].includes(drole||"")&&
              <button className="linkbtn" style={{marginLeft:4,color:C.green}} onClick={()=>waErhalten(r)}>📱 per WhatsApp erhalten ✓</button>}
            {r.rec&&!["geprueft","excel","whatsapp"].includes(r.rec.st)&&<button className="linkbtn" style={{marginLeft:8}} disabled={lnMustRead(r)} onClick={()=>pruefen(r)}>✓ geprüft</button>}
            {(!r.rec||["hochgeladen","digital","abgelehnt"].includes(r.rec.st))&&r.team.length>0&&
              <button className="linkbtn" style={{marginLeft:8}} onClick={()=>sakraMsg(r)}>📨 {r.sak?tt("Sakra anschreiben"):tt("Team anschreiben")}</button>}
            {r.rec&&!["abgelehnt","excel"].includes(r.rec.st)&&<button className="linkbtn" style={{marginLeft:8,color:C.red}} disabled={lnMustRead(r)} onClick={()=>ablehnen(r)}>ablehnen</button>}
          </td></tr>))}
        </tbody></table></div>
      {!rows.length&&<Empty>Keine Einsätze in dieser Woche.</Empty>}
    </Sec>
    <div className="cock-cols">
    <Sec n="07" t="OHNE LN — DIREKT BEARBEITEN" sub="Je Baustelle: Haken setzen (z. B. per WhatsApp erhalten) oder direkt den Sakra der Schicht anschreiben.">
      {BD.filter(x=>!x.ln).length?BD.filter(x=>!x.ln).map((b,i)=>{
        const team=E.filter(e=>e.block===b.block&&e.tag===b.tag);
        const sak=team.find(e=>isSakraFn(e.funktion));
        return(<div key={i} className="drow"><span className="b w150">{b.name}</span><span>{tt(DAYS_S[b.tag])}</span>
          <span className="grow fns">{b.kunde}{sak?` · ⭐ ${sak.name}`:""}</span>
          {team.length>0&&<button className="linkbtn" onClick={()=>sakraAn(b.name,dayDate(week.monday,b.tag),team,sak?sak.name:"")}>📨 {sak?tt("Sakra anschreiben"):tt("Team anschreiben")}</button>}
          <button className="linkbtn" onClick={()=>setFlag(b,"ln",true)}>{tt("LN setzen ✓")}</button></div>);})
        :<div className="okrow">{I.check}<span>Alle LN vollständig.</span></div>}</Sec>
    <Sec n="08" t="OHNE RE (RECHNUNGSFREIGABE) — DIREKT BEARBEITEN">
      {BD.filter(x=>!x.re).length?BD.filter(x=>!x.re).map((b,i)=>(
        <div key={i} className="drow"><span className="b w150">{b.name}</span><span>{tt(DAYS_S[b.tag])}</span>
          <span className="grow fns">{b.kunde}</span>
          <button className="linkbtn" onClick={()=>setFlag(b,"re",true)}>{tt("RE setzen ✓")}</button></div>))
        :<div className="okrow">{I.check}<span>Alle RE gesetzt.</span></div>}</Sec>
    </div></>}
    {seg==="verlauf"&&<Sec n="⟲" t={`LN-VERLAUF — ALLE WOCHEN (${verlauf.length})`}>
      {verlauf.length?<div className="table-scroll"><table className="tbl">
        <thead><tr><th>{tt("Woche")}</th><th>{tt("Tag")}</th><th>{tt("Baustelle")}</th><th>{tt("Status")}</th><th>{tt("von")}</th><th/></tr></thead>
        <tbody>{verlauf.sort((a,b)=>b.tag.localeCompare(a.tag)).map((v,i)=>(<tr key={i}>
          <td className="mono">{v.tag}</td><td>{tt(DAYS_S[v.d])} {v.dd?dateLabel(v.dd):""}</td>
          <td className="b">{v.title}</td><td>{stChip(v.rec)}</td>
          <td className="fns">{v.rec.wer||""}</td>
          <td className="r">{v.rec.fileId&&!v.rec.freigegeben&&<button className="linkbtn" onClick={async()=>{
            const f=await getFile(v.rec.fileId);if(!f)return toast(tt("Datei nicht gefunden"),"err");
            downloadDataUrl(lnName(v.title,v.dd,f.name),f.data);}}>⬇ herunterladen</button>}
            {v.rec.freigegeben&&<span className="fns">Datei freigegeben</span>}</td></tr>))}
        </tbody></table></div>:<Empty>Noch keine LN erfasst.</Empty>}
    </Sec>}
  </div>);
}

// ---------- SPEICHER — Übersicht & Freigeben (Dateien löschen, Nachweis-Metadaten bleiben) ----------
function SpeicherView({data,lnState,setLnState,antraege,setAntraege,lohn,setLohn,qualis,toast,drole}){
  const vollzugriff=["master","chefin"].includes(drole||"");
  const[sizes,setSizes]=useState(null);
  const[busy,setBusy]=useState(false);
  const wochenLN={};
  Object.entries(lnState).forEach(([k,rec])=>{if(!rec||!rec.fileId||rec.freigegeben)return;
    const tag=k.split("|")[0];(wochenLN[tag]=wochenLN[tag]||[]).push({k,rec});});
  const auAlt=antraege.filter(a=>a.fileId&&!a.freigegeben);
  const lohnD=lohn.filter(l=>l.fileId&&!l.freigegeben);
  const qualisD=(qualis||[]).filter(q=>q.fileId);
  const messen=async()=>{setBusy(true);
    try{const m={};let tot=0;
      const all=[...Object.values(wochenLN).flat().map(x=>x.rec.fileId),
        ...auAlt.map(a=>a.fileId),...lohnD.map(l=>l.fileId),...qualisD.map(q=>q.fileId)];
      for(const fid of all){const f=await getFile(fid);const b=f?Math.round((f.data||"").length*0.75):0;m[fid]=b;tot+=b;}
      m.__tot=tot;setSizes(m);}finally{setBusy(false);}};
  const fmtB=(b)=>b>1048576?(b/1048576).toFixed(1)+" MB":Math.round(b/1024)+" KB";
  const sz=(fid)=>sizes&&sizes[fid]!=null?fmtB(sizes[fid]):"–";
  const freigebenWoche=async(tag)=>{const list=wochenLN[tag]||[];
    const off=list.filter(x=>x.rec.st!=="geprueft");
    if(off.length&&!confirm(`${off.length} LN dieser Woche sind NICHT geprüft — trotzdem freigeben?`))return;
    if(!confirm(`${list.length} LN-Datei(en) der Woche ${tag} endgültig löschen? (Status & Namen bleiben erhalten)`))return;
    const ns={...lnState};
    for(const x of list){await sSet("file:"+x.rec.fileId,null);
      ns[x.k]={...x.rec,fileId:null,freigegeben:true,freiTs:new Date().toISOString()};}
    setLnState(ns);toast(`Woche ${tag}: Speicher freigegeben`);};
  const freigebenAU=async()=>{if(!auAlt.length)return;
    if(!confirm(`${auAlt.length} AU-Datei(en) löschen? (Anträge & Entscheidungen bleiben)`))return;
    for(const a of auAlt)await sSet("file:"+a.fileId,null);
    setAntraege(antraege.map(a=>a.fileId?{...a,fileId:null,freigegeben:true}:a));
    toast(tt("AU-Dateien freigegeben"));};
  const freigebenLohn=async()=>{if(!lohnD.length)return;
    if(!confirm(`${lohnD.length} Lohnabrechnungs-Datei(en) löschen? (Einträge bleiben sichtbar)`))return;
    for(const l of lohnD)await sSet("file:"+l.fileId,null);
    setLohn(lohn.map(l=>l.fileId?{...l,fileId:null,freigegeben:true}:l));
    toast(tt("Lohn-Dateien freigegeben"));};
  // Tout supprimer d'un coup (uploads reçus visibles pour ce rôle)
  const freigebenAlle=async()=>{const lnAll=Object.values(wochenLN).flat();
    const n=lnAll.length+(vollzugriff?auAlt.length+lohnD.length:0);
    if(!n)return toast(tt("Keine Dateien zum Löschen"),"warn");
    if(!confirm(`ALLE ${n} empfangenen Upload-Dateien löschen? (Status, Namen & Nachweise bleiben erhalten)`))return;
    const ns={...lnState};for(const x of lnAll){await sSet("file:"+x.rec.fileId,null);ns[x.k]={...x.rec,fileId:null,freigegeben:true,freiTs:new Date().toISOString()};}setLnState(ns);
    if(vollzugriff){for(const a of auAlt)await sSet("file:"+a.fileId,null);setAntraege(antraege.map(a=>a.fileId?{...a,fileId:null,freigegeben:true}:a));
      for(const l of lohnD)await sSet("file:"+l.fileId,null);setLohn(lohn.map(l=>l.fileId?{...l,fileId:null,freigegeben:true}:l));}
    setSizes(null);toast(tt("Alle Upload-Dateien gelöscht"));};
  // Vider le cache local + recharger (les données de la base restent intactes)
  const clearCache=()=>{if(!confirm(tt("App-Cache leeren und neu laden? Deine Daten in der Datenbank bleiben erhalten.")))return;
    try{Object.keys(localStorage).forEach(k=>{if(/^(app:|state:|plan:|file:|josan)/i.test(k))localStorage.removeItem(k);});}catch(e){}
    location.reload();};
  return(<div>
    <Sec n="💾" t="SPEICHER-ÜBERSICHT" sub="Der Browser-Speicher ist begrenzt. „Freigeben“ löscht nur die Dateien — Status, Namen und Nachweise (wer/wann/geprüft) bleiben dauerhaft erhalten."
      actions={<button className="linkbtn" onClick={messen} disabled={busy}>{busy?"messe …":(sizes?"↻ neu messen":"Größen messen")}</button>}>
      {sizes&&<div className="kpis"><Kpi l="Belegt (Dateien gesamt)" v={fmtB(sizes.__tot||0)} c={C.prim}/>
        <Kpi l="LN-Dateien" v={Object.values(wochenLN).flat().length}/>
        <Kpi l="AU-Dateien" v={auAlt.length}/><Kpi l="Lohn-Dateien" v={lohnD.length}/></div>}
      <h4 style={{margin:"14px 0 6px",fontSize:12,letterSpacing:".5px"}}>LEISTUNGSNACHWEISE JE WOCHE</h4>
      {Object.keys(wochenLN).length?Object.entries(wochenLN).sort((a,b)=>a[0].localeCompare(b[0])).map(([tag,list])=>(
        <div key={tag} className="drow"><span className="b w150">{tag}</span>
          <span className="fns">{list.length} Datei(en){sizes?` · ${fmtB(list.reduce((s,x)=>s+(sizes[x.rec.fileId]||0),0))}`:""}</span>
          <span className="grow"/>
          <button className="linkbtn" onClick={()=>freigebenWoche(tag)}>Dateien freigeben</button></div>))
        :<Empty>Keine LN-Dateien gespeichert.</Empty>}
      {vollzugriff&&<h4 style={{margin:"14px 0 6px",fontSize:12,letterSpacing:".5px"}}>WEITERE DATEIEN</h4>}
      {!vollzugriff&&<div className="hint">AU- und Lohn-Dateien verwaltet die Geschäftsführung.</div>}
      {vollzugriff&&<>
      <div className="drow"><span className="b w150">AU-Bescheinigungen</span>
        <span className="fns">{auAlt.length} Datei(en)</span><span className="grow"/>
        {auAlt.length>0&&<button className="linkbtn" onClick={freigebenAU}>freigeben</button>}</div>
      <div className="drow"><span className="b w150">Lohnabrechnungen</span>
        <span className="fns">{lohnD.length} Datei(en)</span><span className="grow"/>
        {lohnD.length>0&&<button className="linkbtn" onClick={freigebenLohn}>freigeben</button>}</div>
      <div className="drow"><span className="b w150">Nachweise (Qualis)</span>
        <span className="fns">{qualisD.length} Datei(en) — bleiben (laufende Gültigkeit)</span></div></>}
    </Sec>
    <Sec n="🧹" t="WARTUNG · CACHE & UPLOADS"
      sub="Alle empfangenen Dateien (Krankmeldungen, Leistungsnachweise, Lohn) auf einmal löschen, oder den lokalen App-Cache leeren. Plan, Namen und Status in der Datenbank bleiben immer erhalten.">
      <div className="rowbtns">
        <button className="btn-ghost" style={{color:C.red}} onClick={freigebenAlle}>🗑 {tt("Alle empfangenen Uploads löschen")}</button>
        <button className="btn-ghost" onClick={clearCache}>↻ {tt("App-Cache leeren & neu laden")}</button></div>
    </Sec>
  </div>);
}

// ---------- KRAFTSTOFF-ANSICHT: Woche · Verlauf · WhatsApp-Bericht an die Chefin ----------
function KraftstoffView({data,week,wi,setWi,fuelwk,setFuelwk,toast,drole,setStammdaten}){
  const sd=data.stammdaten;
  const[seg,setSeg]=useState("woche");
  const[busyW,setBusyW]=useState("");
  const months=useMemo(()=>[...new Set(data.weeks.map(w=>{const m=revDate(w.monday);return m?monthKey(m):null;}).filter(Boolean))].sort(),[data]);
  const[selM,setSelM]=useState(months[months.length-1]||monthKey(new Date()));
  useEffect(()=>{if(months.length&&!months.includes(selM))setSelM(months[months.length-1]);},[months.join("|")]);
  // Carnet d'adresses des chantiers (toutes les semaines) — pour un km plus précis, réutilisé chaque semaine.
  const baustellen=useMemo(()=>{const m=new Map();
    allEinsaetze(data).forEach(e=>{const b=clean(e.baustelle);if(!b||b==="—")return;m.set(b,(m.get(b)||0)+1);});
    return[...m.entries()].map(([name,count])=>({name,count})).sort((a,b)=>a.name.localeCompare(b.name));},[data]);
  const setAdr=(name,val)=>setStammdaten({...sd,baustellenAdr:{...(sd.baustellenAdr||{}),[name]:clean(val)}});
  const adrCount=baustellen.filter(b=>clean((sd.baustellenAdr||{})[b.name])).length;
  const calc=async(wt)=>{if(busyW)return;setBusyW(wt);
    try{await calcFuelWeek(data,sd,wt,fuelwk,setFuelwk,toast);}finally{setBusyW("");}};
  const rowsAll=data.weeks.map(w=>{const E=weekEinsaetze(w).filter(e=>e.auto&&e.wirk.fuel);
    return{tag:w.tag,monday:revDate(w.monday),n:E.length,rec:fuelwk[w.tag]};});
  const known=rowsAll.filter(r=>r.rec&&r.rec.km>0);
  const avg=known.length?known.reduce((s,r)=>s+r.rec.km,0)/known.length:0;
  const monthRows=(mk)=>rowsAll.filter(r=>r.monday&&monthKey(r.monday)===mk);
  const monthSum=(mk)=>monthRows(mk).reduce((s,r)=>r.rec?{km:s.km+r.rec.km,l:s.l+r.rec.l,eur:s.eur+r.rec.eur,n:s.n+1}:s,{km:0,l:0,eur:0,n:0});
  const budget=+sd.fuelBudget||0;
  const copy=async(msg)=>{try{await navigator.clipboard.writeText(msg);}catch{
    const ta=document.createElement("textarea");ta.value=msg;document.body.appendChild(ta);ta.select();document.execCommand("copy");ta.remove();}
    toast(tt("Bericht kopiert"));};
  const chefTel=normTel(sd.chefTel||"");
  const wkBericht=(wt)=>{const w=data.weeks.find(x=>x.tag===wt);const rec=fuelwk[wt];
    if(!rec)return null;
    const m=w?revDate(w.monday):null;const kw=m?isoWeek(m):"?";
    const i=data.weeks.findIndex(x=>x.tag===wt);
    const prev=i>0?fuelwk[data.weeks[i-1].tag]:null;
    const cmp=prev&&prev.eur>0?Math.round((rec.eur-prev.eur)/prev.eur*100):null;
    return`*JOSAN-BAHNBETRIEB · Kraftstoff-Bericht KW ${String(kw).padStart(2,"0")}*\n_${wt}_\n\n🚗 Auto-Einsätze: ${rec.n}\n↔ ${rec.km.toFixed(1)} km (Hin & Rück)\n⛽ ${rec.l.toFixed(1)} l · 💶 ${euro(rec.eur)}\n(Verbrauch ${sd.verbrauch} l/100 km · Preis ${euro(sd.preis)}/l)`+
      (cmp!=null?`\nVergleich Vorwoche: ${cmp>0?"▲":cmp<0?"▼":"·"} ${Math.abs(cmp)} %`:"")+
      (rec.fails?`\n⚠ ${rec.fails} Strecke(n) ohne Route — km ggf. unvollständig`:"")+
      `\n\nJosan-Bahnbetrieb · Kraftstoff`;};
  const moBericht=(mk)=>{const rs=monthRows(mk);const s=monthSum(mk);
    if(!s.n)return null;
    const idx=months.indexOf(mk);const pm=idx>0?monthSum(months[idx-1]):null;
    const cmp=pm&&pm.eur>0?Math.round((s.eur-pm.eur)/pm.eur*100):null;
    let t=`*JOSAN-BAHNBETRIEB · Kraftstoff-Bericht ${monthLabel(mk)}*\n\n`;
    rs.forEach(r=>{t+=r.rec?`KW ${r.monday?String(isoWeek(r.monday)).padStart(2,"0"):"?"} · ${r.rec.km.toFixed(0)} km · ${euro(r.rec.eur)}\n`:`KW ${r.monday?String(isoWeek(r.monday)).padStart(2,"0"):"?"} · noch nicht berechnet\n`;});
    t+=`\n*Summe: ${s.km.toFixed(1)} km · ${s.l.toFixed(1)} l · ${euro(s.eur)}*`;
    if(budget)t+=`\nBudget ${euro(budget)}: ${Math.round(s.eur/budget*100)} % verbraucht`;
    if(cmp!=null)t+=`\nVergleich Vormonat: ${cmp>0?"▲":cmp<0?"▼":"·"} ${Math.abs(cmp)} %`;
    t+=`\n\nJosan-Bahnbetrieb · Kraftstoff`;return t;};
  const sendWA=(msg)=>{if(!msg)return toast(tt("Erst berechnen — keine Daten"),"warn");
    window.open(waLink(chefTel,msg),"_blank");};
  const canParam=["master","chefin","kraftstoff"].includes(drole||"");
  return(<div>
    <div className="plan-toolbar no-print">
      <div className="seg2">
        <button className={seg==="woche"?"on":""} onClick={()=>setSeg("woche")}>{tt("Woche")}</button>
        <button className={seg==="verlauf"?"on":""} onClick={()=>setSeg("verlauf")}>{tt("Verlauf & Bericht")}</button>
        <button className={seg==="adressen"?"on":""} onClick={()=>setSeg("adressen")}>📍 {tt("Adressen")}</button></div>
      {seg==="verlauf"&&<div className="conf-pill">{known.length}/{rowsAll.length} Wochen berechnet</div>}
      {seg==="adressen"&&<div className="conf-pill">{adrCount}/{baustellen.length} {tt("Adressen erfasst")}</div>}
    </div>
    {seg==="woche"&&(week?<div className="fuel-cols">
      <FuelSec week={week} sd={sd} drole={drole} setStammdaten={setStammdaten}/>
      <WeekMini week={week}/></div>:<Empty>Keine Woche vorhanden.</Empty>)}
    {seg==="verlauf"&&<>
    <Sec n="↔" t="VERBRAUCHS-VERLAUF — WOCHE FÜR WOCHE"
      sub={`Je Woche einmal „berechnen“ (Straßenroute, Hin & Rück) — Ergebnis bleibt gespeichert. Anomalie-Markierung ab +30 % über dem Schnitt der berechneten Wochen (${avg?avg.toFixed(0)+" km":"–"}).`}>
      <Spark values={rowsAll.map(r=>r.rec?r.rec.eur:0)} color={C.prim} h={46}/>
      <div className="spark-legend"><span>{rowsAll[0]?.tag||""}</span><span>{rowsAll[rowsAll.length-1]?.tag||""}</span></div>
      <div className="table-scroll"><table className="tbl">
        <thead><tr><th>{tt("Woche")}</th><th className="r">{tt("Auto-Einsätze")}</th><th className="r">{tt("km H+R")}</th><th className="r">{tt("Liter")}</th><th className="r">{tt("Kosten")}</th><th/><th/></tr></thead>
        <tbody>{rowsAll.map(r=>(<tr key={r.tag}>
          <td className="b">{r.tag}{r.rec&&avg>0&&r.rec.km>avg*1.3&&<span className="wchip red" style={{marginLeft:6}}>Anomalie +{Math.round((r.rec.km/avg-1)*100)} %</span>}</td>
          <td className="r">{r.n}</td>
          <td className="r">{r.rec?r.rec.km.toFixed(1):"–"}</td>
          <td className="r">{r.rec?r.rec.l.toFixed(1):"–"}</td>
          <td className="r pet">{r.rec?euro(r.rec.eur):"–"}</td>
          <td className="r"><button className="linkbtn" disabled={!!busyW} onClick={()=>calc(r.tag)}>{busyW===r.tag?"berechne …":(r.rec?"↻ neu":"berechnen")}</button></td>
          <td className="r"><button className="linkbtn" onClick={()=>sendWA(wkBericht(r.tag))} title={tt("WhatsApp-Bericht an die Chefin")}>📲 Bericht</button></td>
        </tr>))}</tbody></table></div>
    </Sec>
    <Sec n="M" t="MONATS-BERICHT AN DIE CHEFIN"
      sub={chefTel?`Empfängerin: +${chefTel} (Stammdaten → ZUGRIFF änderbar).`:"Keine Chefin-Nummer hinterlegt (Stammdaten → ZUGRIFF) — WhatsApp öffnet mit freier Empfängerwahl."}>
      <div className="fin-form">
        <select className="inp" style={{maxWidth:190}} value={selM} onChange={e=>setSelM(e.target.value)}>
          {months.map(m=><option key={m} value={m}>{monthLabel(m)}</option>)}</select>
        <button className="btn-wa" onClick={()=>sendWA(moBericht(selM))}>{I.send}<span>WhatsApp Monats-Bericht</span></button>
        <button className="btn-ghost sm" onClick={()=>{const b=moBericht(selM);b?copy(b):toast(tt("Erst Wochen berechnen"),"warn");}}>{tt("Kopieren")}</button>
      </div>
      {(()=>{const s=monthSum(selM);
        return s.n?<div className="kpis">
          <Kpi l={"km "+monthLabel(selM)} v={s.km.toFixed(0)}/>
          <Kpi l="Liter" v={s.l.toFixed(1)}/>
          <Kpi l="Kosten" v={euro(s.eur)} c={C.prim}/>
          <Kpi l={budget?`Budget ${euro(budget)}`:"Budget (Parameter)"} v={budget?Math.round(s.eur/budget*100)+" %":"–"} c={budget&&s.eur>budget?C.red:C.slate}/>
        </div>:<Empty>Für {monthLabel(selM)} noch keine Woche berechnet.</Empty>;})()}
      {canParam&&<div className="fin-form" style={{marginTop:10}}>
        <label className="lbl" style={{margin:0}}>Monats-Budget €<input className="inp" type="number" style={{width:110}} value={sd.fuelBudget||""}
          placeholder={tt("0 = aus")} onChange={e=>setStammdaten({...sd,fuelBudget:e.target.value===""?0:+e.target.value})}/></label>
      </div>}
    </Sec></>}
    {seg==="adressen"&&<Sec n="📍" t="BAUSTELLEN-ADRESSEN"
      sub="Vollständige Adresse je Baustelle (Straße, PLZ, Ort) → genauere km-Schätzung. Gilt für ALLE Wochen, auch künftige.">
      {baustellen.length?<div className="table-scroll"><table className="tbl">
        <thead><tr><th>{tt("Baustelle")}</th><th>{tt("Vollständige Adresse (Straße Nr., PLZ Ort)")}</th><th className="r">{tt("Einsätze")}</th></tr></thead>
        <tbody>{baustellen.map(b=>(<tr key={b.name}>
          <td className="b">{b.name}</td>
          <td><input className="inp cell" defaultValue={(sd.baustellenAdr||{})[b.name]||""} placeholder="z. B. Bahnhofstr. 1, 67655 Kaiserslautern"
            onBlur={e=>{if(clean(e.target.value)!==clean((sd.baustellenAdr||{})[b.name]))setAdr(b.name,e.target.value);}}/></td>
          <td className="r fns">{b.count}</td></tr>))}</tbody></table></div>
        :<Empty>{tt("Noch keine Baustellen — zuerst einen Einsatzplan importieren.")}</Empty>}
      <div className="hint" style={{marginTop:8}}>Genutzt für die km-Berechnung (Wohnort Mitarbeiter → Baustelle, Hin &amp; Rück). Je genauer die Adresse, desto genauer der Kraftstoff. Eine für eine Woche gesetzte Kasten-Adresse hat Vorrang.</div>
    </Sec>}
  </div>);
}

// ---------- MATERIAL: Woche bearbeiten · Verlauf · Bestand & Rückgabe-Radar ----------
function MatTeamMsg({week,bi,title,data,msgs,setMsgs,toast}){
  const E=useMemo(()=>weekEinsaetze(week).filter(x=>x.block===bi&&x.wirk.zaehlt),[week,bi]);
  const days=[...new Set(E.map(x=>x.tag))].sort();
  const[md,setMd]=useState(days[0]??0);
  const[txt,setTxt]=useState("");
  useEffect(()=>{if(days.length&&!days.includes(+md))setMd(days[0]);},[days.join("|")]);
  const team=[...new Set(E.filter(x=>x.tag===+md).map(x=>x.name))];
  const send=()=>{const t=clean(txt);if(!t)return;
    if(!team.length)return toast(tt("An diesem Tag war niemand auf der Baustelle"),"warn");
    const dd=dayDate(week.monday,+md);
    const now=new Date().toISOString();const add=[];
    team.forEach(n=>{const m=maByName(data.stammdaten,n);if(!m)return;
      add.push({id:uid(),maId:m.id,name:n,from:"dispo",topic:"material",
        text:`📦 MATERIAL · ${title} · ${DAYS[+md]}${dd?" "+dateLabel(dd):""}: ${t}`,ts:now,rd:true,rm:false});});
    setMsgs([...msgs,...add]);setTxt("");
    toast(`Material-Mitteilung an ${add.length} MA (${DAYS_S[+md]}) gesendet`);};
  if(!days.length)return null;
  return(<div className="mat-msg no-print">
    <select className="inp tsel" value={md} onChange={e=>setMd(+e.target.value)}>
      {days.map(d=>{const dd=dayDate(week.monday,d);return<option key={d} value={d}>{tt(DAYS_S[d])}{dd?" "+dateLabel(dd):""}</option>;})}</select>
    <input className="inp" placeholder={`An das Team des Tages (${team.length} MA${team.length?": "+team.map(n=>n.split(" ")[0]).join(", "):""}) …`}
      value={txt} onChange={e=>setTxt(e.target.value)} onKeyDown={e=>e.key==="Enter"&&send()}/>
    <button className="btn-prim sendbtn" onClick={send}>{I.send}</button>
  </div>);
}
function MaterialView({data,week,wi,updateWeek,msgs,setMsgs,toast,fin,setFin}){
  const[seg,setSeg]=useState("woche");
  const F=normFin(fin);
  const[q,setQ]=useState("");
  const[stF,setStF]=useState("");
  // Verlauf über alle Wochen (mit Wochen-Status der Tage)
  const verlauf=useMemo(()=>{const out=[];
    data.weeks.forEach((w,i)=>{w.blocks.forEach((b,bi)=>{const title=b.titles.find(Boolean)||("Baustelle "+(bi+1));
      b.mat.forEach(m=>{const dd=dayDate(w.monday,m.tag??0);
        out.push({wi:i,tag:w.tag,monday:revDate(w.monday),baustelle:title,dtag:m.tag??0,date:dd,
          name:m.name,menge:m.menge,status:m.status,standort:m.standort,
          dayStatus:b.days[m.tag??0]?.status||""});});});});
    return out.sort((a,b)=>(b.monday||0)-(a.monday||0)||a.baustelle.localeCompare(b.baustelle));},[data]);
  const gefiltert=verlauf.filter(v=>(!q||`${v.name} ${v.baustelle} ${v.standort}`.toLowerCase().includes(q.toLowerCase()))&&(!stF||v.status===stF));
  // Bestand: letzter bekannter Zustand je Material (chronologisch)
  const bestand=useMemo(()=>{const m={};
    [...verlauf].sort((a,b)=>(a.monday||0)-(b.monday||0)||a.dtag-b.dtag).forEach(v=>{if(v.name)m[v.name]=v;});
    return Object.values(m).sort((a,b)=>a.name.localeCompare(b.name));},[verlauf]);
  const heute=today0();
  const radar=bestand.filter(v=>["auf Baustelle","bei Mitarbeiter"].includes(v.status)&&v.monday&&v.monday<new Date(heute.getTime()-7*86400000));
  const radarWert=radar.reduce((s,v)=>s+(+((F.matpreise||{})[v.name])||0),0);
  const stornoMat=verlauf.filter(v=>statusWirkung(v.dayStatus).zaehlt===false&&v.dayStatus);
  const setPreis=(name,v)=>setFin({...F,matpreise:{...(F.matpreise||{}),[name]:v===""?"":+v}});
  const mut=(fn)=>updateWeek(wi,fn);
  const total=week?week.blocks.reduce((s,b)=>s+b.mat.length,0):0;
  const dayLabels=(b)=>{const ds=[...new Set([...b.mat.map(m=>m.tag??0),
      ...b.days.map((D,i)=>(D.uhrzeit||D.kunde||D.anr||b.titles[i])?i:-1)])].filter(d=>d>=0).sort();
    return ds.map(d=>{const dd=dayDate(week.monday,d);return DAYS_S[d]+(dd?" "+dateLabel(dd):"");}).join(" · ");};
  return(<div>
    <div className="plan-toolbar no-print">
      <div className="seg2">
        <button className={seg==="woche"?"on":""} onClick={()=>setSeg("woche")}>{tt("Woche (bearbeiten)")}</button>
        <button className={seg==="verlauf"?"on":""} onClick={()=>setSeg("verlauf")}>{tt("Verlauf")}</button>
        <button className={seg==="bestand"?"on":""} onClick={()=>setSeg("bestand")}>{tt("Bestand & Radar")}</button></div>
      {seg==="woche"&&week&&<div className="conf-pill">📦 {total} Positionen · {weekLabel(week)}</div>}
    </div>
    {seg==="woche"&&(week?<>
    {week.blocks.map((b,bi)=>{const title=b.titles.find(Boolean)||("Baustelle "+(bi+1));
      return(<Sec key={bi} n={String(bi+1).padStart(2,"0")} t={title.toUpperCase()}
        sub={"Baustellen-Tage: "+(dayLabels(b)||"—")}>
        {b.mat.length>0?<div className="table-scroll"><table className="tbl">
          <thead><tr><th>{tt("Tag · Datum")}</th><th>{tt("Material")}</th><th>{tt("Menge")}</th><th>{tt("Status")}</th><th>{tt("Standort")}</th><th/></tr></thead>
          <tbody>{b.mat.map((m,mi)=>(<tr key={mi}>
            <td style={{whiteSpace:"nowrap"}}><select className="inp cell" value={m.tag??0} onChange={e=>mut(w=>{w.blocks[bi].mat[mi].tag=+e.target.value;})}>
              {DAYS_S.map((d,i)=><option key={i} value={i}>{d}</option>)}</select>
              <span className="fns" style={{marginLeft:6,fontSize:11}}>{(()=>{const dd=dayDate(week.monday,m.tag??0);return dd?dateLabel(dd):"";})()}</span></td>
            <td><input className="inp cell" value={m.name||""} placeholder={tt("Material")} onChange={e=>mut(w=>{w.blocks[bi].mat[mi].name=e.target.value;})}/></td>
            <td><input className="inp cell mat-mg" value={m.menge??""} placeholder={tt("Mg.")} onChange={e=>mut(w=>{w.blocks[bi].mat[mi].menge=e.target.value;})}/></td>
            <td><select className="inp cell" value={m.status||""} onChange={e=>mut(w=>{w.blocks[bi].mat[mi].status=e.target.value;})}>
              {[...new Set([m.status||"",...MAT_STATUS])].map(s=><option key={s} value={s}>{s||"— Status —"}</option>)}</select></td>
            <td><input className="inp cell" value={m.standort||""} placeholder={tt("Standort")} onChange={e=>mut(w=>{w.blocks[bi].mat[mi].standort=e.target.value;})}/></td>
            <td><button className="edp-del" title={tt("Position löschen")} onClick={()=>mut(w=>{w.blocks[bi].mat.splice(mi,1);})}>×</button></td>
          </tr>))}</tbody></table></div>:<Empty>Kein Material erfasst.</Empty>}
        <button className="btn-addp" style={{marginTop:10}} onClick={()=>mut(w=>{w.blocks[bi].mat.push({tag:0,name:"",menge:"",status:"",standort:""});})}>+ Material</button>
        <MatTeamMsg week={week} bi={bi} title={title} data={data} msgs={msgs} setMsgs={setMsgs} toast={toast}/>
      </Sec>);})}
    {!week.blocks.length&&<Empty>Diese Woche hat keine Baustellen.</Empty>}
    <div className="hint">Änderungen werden sofort gespeichert und beim Excel-Export in die M-Zeilen geschrieben. Die Tages-Nachricht geht an alle MA, die an dem Tag auf der Baustelle eingeplant sind.</div>
    </>:<Empty>Keine Woche vorhanden.</Empty>)}
    {seg==="verlauf"&&<>
    <div className="plan-toolbar no-print">
      <input className="inp search" placeholder={tt("Material / Baustelle / Standort suchen …")} value={q} onChange={e=>setQ(e.target.value)}/>
      <select className="inp" style={{maxWidth:180}} value={stF} onChange={e=>setStF(e.target.value)}>
        <option value="">{tt("alle Status")}</option>{MAT_STATUS.filter(Boolean).map(s=><option key={s}>{s}</option>)}</select>
      <div className="conf-pill">{gefiltert.length} Einträge</div>
    </div>
    <Sec n="⟲" t="MATERIAL-VERLAUF — ALLE WOCHEN" sub="Was wurde wann, wo, in welchem Zustand bearbeitet — Woche für Woche (neueste zuerst).">
      {gefiltert.length?<div className="table-scroll"><table className="tbl">
        <thead><tr><th>{tt("Woche")}</th><th>{tt("Tag · Datum")}</th><th>{tt("Baustelle")}</th><th>{tt("Material")}</th><th className="r">{tt("Mg.")}</th><th>{tt("Status")}</th><th>{tt("Standort")}</th></tr></thead>
        <tbody>{gefiltert.slice(0,400).map((v,i)=>(<tr key={i}>
          <td className="mono">{v.tag}</td>
          <td>{tt(DAYS_S[v.dtag])}{v.date?" "+dateLabel(v.date):""}{statusWirkung(v.dayStatus).zaehlt===false&&v.dayStatus?<span className="wchip red" style={{marginLeft:6}}>{v.dayStatus}</span>:null}</td>
          <td className="b">{v.baustelle}</td><td>{v.name}</td><td className="r">{v.menge||"–"}</td>
          <td>{v.status||"–"}</td><td className="fns">{v.standort||"–"}</td></tr>))}
        </tbody></table></div>:<Empty>Nichts gefunden.</Empty>}
      {gefiltert.length>400&&<div className="hint">Nur die ersten 400 Treffer angezeigt — Suche verfeinern.</div>}
    </Sec></>}
    {seg==="bestand"&&<>
    <Sec n="📍" t={`BESTAND — LETZTER BEKANNTER ZUSTAND JE MATERIAL (${bestand.length})`}
      sub="Aus dem gesamten Verlauf abgeleitet: die jeweils letzte Buchung je Material. Wert € optional eintragen — macht den Rückgabe-Radar bezifferbar.">
      {bestand.length?<div className="table-scroll"><table className="tbl">
        <thead><tr><th>{tt("Material")}</th><th>{tt("zuletzt")}</th><th>{tt("Baustelle")}</th><th>{tt("Status")}</th><th>{tt("Standort")}</th><th className="r">{tt("Wert €")}</th></tr></thead>
        <tbody>{bestand.map(v=>(<tr key={v.name}>
          <td className="b">{v.name}</td><td className="mono">{v.tag}</td>
          <td className="fns">{v.baustelle}</td><td>{v.status||"–"}</td><td className="fns">{v.standort||"–"}</td>
          <td className="r"><input className="inp cell lohn" type="number" style={{width:78}} value={(F.matpreise||{})[v.name]??""}
            placeholder="—" onChange={e=>setPreis(v.name,e.target.value)}/></td></tr>))}
        </tbody></table></div>:<Empty>Noch kein Material im Verlauf.</Empty>}
    </Sec>
    <Sec n="⚠" t={`RÜCKGABE-RADAR (${radar.length})${radarWert?` — DRAUSSEN: ${euro(radarWert)}`:""}`}
      sub="Material, dessen letzter Stand älter als 7 Tage ist und noch „auf Baustelle“ oder „bei Mitarbeiter“ steht — nie zurückgebucht.">
      {radar.length?radar.map(v=>(<div key={v.name} className="warnrow" style={{borderLeftColor:C.red}}>
        {v.name} · seit {v.tag} {v.status} ({v.baustelle}{v.standort?` · ${v.standort}`:""}){(F.matpreise||{})[v.name]?` · ${euro(F.matpreise[v.name])}`:""}</div>))
        :<div className="okrow">{I.check}<span>Alles zurück oder aktuell im Einsatz.</span></div>}
      {stornoMat.length>0&&<div className="hint" style={{marginTop:10}}>⚠ {stornoMat.length} Material-Position(en) liegen auf stornierten/ausgefallenen Tagen — prüfen, ob das Material abgeholt bzw. umgeplant werden muss.</div>}
    </Sec></>}
  </div>);
}

// ---------- LOHN-MONAT (Kalendermonat · Zuschläge · MA-Verlauf · Monats-Abschluss) ----------
function ZuschlagConfig({sd,setStammdaten}){
  const Z=sd.zuschlaege||ZUSCHLAG_DEF;
  const upd=(i,f,v)=>{const regeln=Z.regeln.map((r,x)=>x===i?{...r,[f]:v}:r);
    setStammdaten({...sd,zuschlaege:{...Z,regeln}});};
  const updTage=(i,wd)=>{const r=Z.regeln[i];const t=new Set(r.tage||[]);
    t.has(wd)?t.delete(wd):t.add(wd);upd(i,"tage",[...t].sort());};
  const add=()=>setStammdaten({...sd,zuschlaege:{...Z,regeln:[...Z.regeln,{id:uid(),name:"Neuer Zuschlag",proz:10,typ:"nacht",von:"22:00",bis:"06:00",tage:[],aktiv:false}]}});
  const del=(i)=>{if(confirm("Zuschlag-Regel löschen?"))setStammdaten({...sd,zuschlaege:{...Z,regeln:Z.regeln.filter((_,x)=>x!==i)}});};
  const[fTxt,setFTxt]=useState("");
  const addF=()=>{const d=clean(fTxt);if(!/^\d{4}-\d{2}-\d{2}$/.test(d))return;
    if(!(Z.feiertage||[]).includes(d))setStammdaten({...sd,zuschlaege:{...Z,feiertage:[...(Z.feiertage||[]),d].sort()}});
    setFTxt("");};
  const delF=(d)=>setStammdaten({...sd,zuschlaege:{...Z,feiertage:(Z.feiertage||[]).filter(x=>x!==d)}});
  return(<div>
    <Sec n="%" t="ZUSCHLAG-REGELN — BEGINN, ENDE, PROZENT: ALLES EINSTELLBAR"
      sub="Jede Regel: Prozentsatz aufs Grundgehalt der Funktion, minutengenau. Nacht = Zeitfenster (auch über Mitternacht, Beginn/Ende frei) · Wochentag(e) = z. B. Sonntag, optional mit Zeitfenster · Feiertage = Datumsliste unten · Regeln addieren sich (Nacht + Sonntag möglich). Ausfall (bezahlt) = Grundlohn ohne Zuschläge.">
      <div className="table-scroll"><table className="tbl">
        <thead><tr><th>{tt("Aktiv")}</th><th>{tt("Name")}</th><th className="r">%</th><th>{tt("Art")}</th><th>{tt("von")}</th><th>{tt("bis")}</th><th>{tt("Tage")}</th><th/></tr></thead>
        <tbody>{Z.regeln.map((r,i)=>(<tr key={r.id||i}>
          <td><input type="checkbox" checked={!!r.aktiv} onChange={e=>upd(i,"aktiv",e.target.checked)}/></td>
          <td><input className="inp cell" value={r.name} onChange={e=>upd(i,"name",e.target.value)}/></td>
          <td className="r"><input className="inp cell lohn" type="number" value={r.proz} onChange={e=>upd(i,"proz",e.target.value===""?"":+e.target.value)}/></td>
          <td><select className="inp cell" value={r.typ} onChange={e=>upd(i,"typ",e.target.value)}>
            {Object.entries(ZUSCHLAG_TYP).map(([k,l])=><option key={k} value={k}>{l}</option>)}</select></td>
          <td><input className="inp cell" style={{width:74}} placeholder={tt("––:––")} value={r.von||""} onChange={e=>upd(i,"von",e.target.value)}/></td>
          <td><input className="inp cell" style={{width:74}} placeholder={tt("––:––")} value={r.bis||""} onChange={e=>upd(i,"bis",e.target.value)}/></td>
          <td style={{whiteSpace:"nowrap"}}>{r.typ==="tag"?DAYS_S.map((d,wd)=>(
            <label key={wd} className="chk" style={{display:"inline-flex",marginRight:4}}>
              <input type="checkbox" checked={(r.tage||[]).includes(wd)} onChange={()=>updTage(i,wd)}/>{d}</label>))
            :<span className="fns">—</span>}</td>
          <td><button className="edp-del" onClick={()=>del(i)}>×</button></td></tr>))}
        </tbody></table></div>
      <button className="btn-addp" style={{marginTop:8}} onClick={add}>+ Zuschlag-Regel</button>
    </Sec>
    <Sec n="🎌" t={`FEIERTAGE (${(Z.feiertage||[]).length})`} sub="Grundlage des Feiertagszuschlags — Datum ergänzen oder entfernen (Format JJJJ-MM-TT).">
      <div className="fin-form">
        <input className="inp" type="date" value={fTxt} onChange={e=>setFTxt(e.target.value)}/>
        <button className="btn-ghost sm" onClick={addF}>{tt("+ Feiertag")}</button></div>
      <div>{(Z.feiertage||[]).map(d=>(<span key={d} className="wchip" style={{background:"#F6EFDD",color:"#8F7434",margin:"0 6px 6px 0",display:"inline-flex",alignItems:"center",gap:6}}>
        {d}<button className="edp-del" style={{fontSize:13}} onClick={()=>delF(d)}>×</button></span>))}</div>
    </Sec>
  </div>);
}
// Prestige-Export: Einsatzplan als formatiertes Excel (Baukasten-Format) via ExcelJS (dynamischer Import)
async function exportBaukastenExcel(data,toast){
  try{
    const M=await import("exceljs");const ExcelJS=M.default||M;
    const wb=new ExcelJS.Workbook();wb.creator="Josan-Bahnbetrieb";
    const NAVY="FF0C1826",NAVY2="FF1B324E",GOLD="FFD4BC85",GOLDD="FF8F7434",CREAM="FFF6EFDD",LINE="FFE3E7ED";
    (data.weeks||[]).forEach(w=>{
      const m=revDate(w.monday);const kw=m?isoWeek(m):"?";
      const ws=wb.addWorksheet((w.tag||"KW").slice(0,31));
      ws.columns=[{width:16},{width:24},{width:24},{width:7},{width:14},{width:14}];
      ws.mergeCells("A1:F1");const t=ws.getCell("A1");
      t.value="JOSAN-BAHNBETRIEB    ·    Einsatzplan    ·    KW "+kw+"    ·    "+(w.tag||"");
      t.fill={type:"pattern",pattern:"solid",fgColor:{argb:NAVY}};t.font={color:{argb:GOLD},bold:true,size:14};t.alignment={vertical:"middle",indent:1};ws.getRow(1).height=28;
      let r=3;
      (w.blocks||[]).forEach(b=>{
        const act=[];for(let d=0;d<7;d++){const D=b.days[d];if(D.uhrzeit||D.kunde||D.anr)act.push(d);}
        if(!act.length)return;
        const title=(b.titles||[]).find(Boolean)||"—";
        ws.mergeCells(r,1,r,6);const bh=ws.getCell(r,1);bh.value="   "+title;
        bh.fill={type:"pattern",pattern:"solid",fgColor:{argb:NAVY2}};bh.font={color:{argb:GOLD},bold:true,size:12};bh.alignment={vertical:"middle"};ws.getRow(r).height=22;r++;
        act.forEach(d=>{const D=b.days[d];
          const dr=ws.getRow(r);const dv=[tt(DAYS[d]),D.uhrzeit||"",D.kunde||"",D.anr||"",D.status||"",clean(D.kritisch).toUpperCase()==="JA"?"KRITISCH":""];
          dv.forEach((v,i)=>{const cc=dr.getCell(i+1);cc.value=v;cc.fill={type:"pattern",pattern:"solid",fgColor:{argb:CREAM}};cc.font={bold:true,color:{argb:i===5&&v?"FF8B1E1E":GOLDD},size:10};});r++;
          if(D.tp||D.ap){const lr=ws.getRow(r);lr.getCell(1).value="Treffpunkt / AP";lr.getCell(2).value=D.tp||"";ws.mergeCells(r,3,r,6);lr.getCell(3).value=D.ap||"";lr.eachCell(c=>{c.font={size:9,color:{argb:"FF5A6572"},italic:true};});r++;}
          const th=ws.getRow(r);["Funktion","Gemeldet als","Abgerechnet als","Auto"].forEach((h,i)=>{const cc=th.getCell(i+1);cc.value=h;cc.font={bold:true,size:8.5,color:{argb:"FF76828F"}};cc.border={bottom:{style:"medium",color:{argb:"FFB99A56"}}};});r++;
          (b.pers||[]).forEach(p=>{const pd=p.perDay[d];if(!(clean(pd.gemeldet)||clean(pd.abgerechnet)||clean(pd.funktion)))return;
            const pr=ws.getRow(r);pr.getCell(1).value=pd.funktion||"";pr.getCell(2).value=pd.gemeldet||"";pr.getCell(3).value=pd.abgerechnet||"";pr.getCell(4).value=isX(pd.auto)?"🚗":"";
            pr.getCell(1).font={bold:true,color:{argb:GOLDD},size:10};pr.getCell(4).alignment={horizontal:"center"};
            for(let c=1;c<=4;c++)pr.getCell(c).border={bottom:{style:"hair",color:{argb:LINE}}};r++;});
          r++;});
        r++;});
    });
    const buf=await wb.xlsx.writeBuffer();
    const blob=new Blob([buf],{type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"});
    const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="Josan_Einsatzplan_Baukasten_"+new Date().toISOString().slice(0,10)+".xlsx";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
    toast&&toast(tt("Excel (Baukasten-Format) erstellt"));
  }catch(err){toast&&toast("Excel-Export fehlgeschlagen: "+(err&&err.message||err),"err");}
}
// Prestige-Dokument: Einsatzplan der Woche als brandiertes PDF (Baukasten-Format)
function printEinsatzplan(week){
  if(!week||!(week.blocks||[]).length){alert("Keine Baustellen in dieser Woche.");return;}
  const mon=revDate(week.monday);const kw=mon?isoWeek(mon):"";
  const dstr=mon?mon.toLocaleDateString("de-DE")+" – "+new Date(mon.getTime()+6*86400000).toLocaleDateString("de-DE"):week.tag;
  const cards=(week.blocks||[]).map(b=>{
    const title=(b.titles||[]).find(Boolean)||"—";
    const act=[];for(let d=0;d<7;d++){const D=b.days[d];if(D.uhrzeit||D.kunde||D.anr)act.push(d);}
    if(!act.length)return "";
    const span=act.length>=2?"<span class=km>"+DAYS_S[act[0]]+" → "+DAYS_S[act[act.length-1]]+"</span>":"";
    const days=act.map(d=>{const D=b.days[d];
      const team=(b.pers||[]).map(p=>p.perDay[d]).filter(pd=>(pd.gemeldet||pd.abgerechnet||pd.funktion));
      const rows=team.map(pd=>"<tr><td>"+(pd.funktion||"—")+"</td><td>"+(pd.gemeldet||"—")+"</td><td>"+(pd.abgerechnet||"<i style=color:#9AA5B2>wie gemeldet</i>")+"</td><td class=c>"+(isX(pd.auto)?"🚗":"")+"</td></tr>").join("");
      const logi=[D.tp?"📍 "+D.tp:"",D.ap?"👤 "+D.ap:""].filter(Boolean).join(" &nbsp;·&nbsp; ");
      return "<div class=kd><div class=kdh><b>"+tt(DAYS[d])+"</b> <span>"+[D.uhrzeit,D.kunde,D.anr].filter(Boolean).join(" · ")+"</span>"+(D.status?" <span class=stt>"+D.status+"</span>":"")+"</div>"+(logi?"<div class=logi>"+logi+"</div>":"")+(rows?"<table class=tm><thead><tr><th>Funktion</th><th>Gemeldet als</th><th>Abgerechnet als</th><th class=c>🚗</th></tr></thead><tbody>"+rows+"</tbody></table>":"")+"</div>";
    }).join("");
    return "<div class=k><div class=kh><span class=kn>"+title+"</span>"+span+"</div>"+days+"</div>";
  }).join("");
  const now=new Date().toLocaleDateString("de-DE");
  const html="<!doctype html><html lang=de><head><meta charset=utf-8><title>Einsatzplan KW "+kw+"</title><style>"
    +"*{box-sizing:border-box;margin:0;padding:0}body{font-family:Inter,-apple-system,Segoe UI,Roboto,sans-serif;color:#12253D;padding:30px 34px;font-size:12px}"
    +".head{display:flex;align-items:center;justify-content:space-between;background:linear-gradient(120deg,#0C1826,#13233A);color:#fff;padding:18px 24px;border-radius:12px;margin-bottom:18px}"
    +".bl{display:flex;align-items:center;gap:12px}.logo{height:40px}.brand{font-size:19px;font-weight:900;letter-spacing:2px;color:#D4BC85}.brand small{display:block;font-size:9px;letter-spacing:3px;color:#9DB0C4;font-weight:700;margin-top:2px}"
    +".doc{text-align:right}.doc h1{font-size:16px;font-weight:900;color:#D4BC85}.doc div{font-size:11px;color:#CFE0F0;margin-top:3px}"
    +".k{border:1px solid #E3E7ED;border-radius:11px;overflow:hidden;margin-bottom:13px;break-inside:avoid}"
    +".kh{background:linear-gradient(120deg,#13233A,#1B324E);padding:9px 14px;display:flex;align-items:center;gap:10px}.kn{color:#D4BC85;font-size:15px;font-weight:900}"
    +".km{color:#D4BC85;font-size:10px;font-weight:800;border:1px solid rgba(185,154,86,.5);padding:1px 8px;border-radius:20px}"
    +".kd{padding:9px 14px;border-top:1px solid #EEF1F5}.kd:first-of-type{border-top:none}.kdh{font-size:12px;margin-bottom:5px}.kdh b{color:#12253D}.kdh span{color:#5A6572}"
    +".stt{background:#F6EFDD;color:#8F7434;font-size:9.5px;font-weight:800;padding:1px 7px;border-radius:20px;margin-left:4px}"
    +".logi{font-size:10.5px;color:#5A6572;margin-bottom:5px}"
    +".tm{width:100%;border-collapse:collapse}.tm th{font-size:8.5px;text-transform:uppercase;letter-spacing:.4px;color:#76828F;text-align:left;padding:2px 7px;border-bottom:1px solid #B99A56}.tm th.c,.tm td.c{text-align:center;width:34px}"
    +".tm td{padding:3px 7px;font-size:11px;border-bottom:1px solid #F1F3F7}.tm td:first-child{font-weight:800;color:#8F7434}"
    +".foot{margin-top:16px;padding-top:10px;border-top:1px solid #E3E7ED;font-size:9px;color:#76828F}@media print{body{padding:0}@page{margin:13mm}}"
    +"</style></head><body>"
    +"<div class=head><div class=bl><img class=logo src=\""+LOGO+"\"><div class=brand>JOSAN<small>BAHNBETRIEB</small></div></div><div class=doc><h1>Einsatzplan · KW "+kw+"</h1><div>"+dstr+"</div></div></div>"
    +cards
    +"<div class=foot>Erstellt am "+now+" · Josan-Bahnbetrieb · Disposition</div></body></html>";
  const w=window.open("","_blank");if(!w){alert("Bitte Pop-ups erlauben, um die PDF zu erzeugen.");return;}
  w.document.write(html);w.document.close();setTimeout(()=>{try{w.focus();w.print();}catch(err){}},400);
}
// Prestige-Dokument: Lohnabrechnung als brandiertes PDF (Druck → als PDF speichern)
function printLohnabrechnung(data,sd,name,mk,ist){
  const all=allEinsaetze(data).map(e=>({...e,date:dayDate(e.monday,e.tag)})).filter(e=>e.date&&e.wirk.zaehlt&&e.name===name&&monthKey(e.date)===mk).sort((a,b)=>a.date-b.date);
  if(!all.length){alert("Keine Einsätze für "+name+" in "+monthLabel(mk)+".");return;}
  const eF=(n)=>(n||0).toLocaleString("de-DE",{minimumFractionDigits:2,maximumFractionDigits:2})+" €";
  const hF=(min)=>((min||0)/60).toLocaleString("de-DE",{minimumFractionDigits:2,maximumFractionDigits:2});
  let grund=0,zusum=0,brutto=0,neth=0;const zuAgg={};
  const trs=all.map(e=>{const L=lohnVoll(sd,e,e.date,ist&&ist[e.id]);
    grund+=L.grund;zusum+=L.zu.sum;brutto+=L.total;neth+=e.net;
    L.zu.list.forEach(z=>{zuAgg[z.name]=(zuAgg[z.name]||0)+z.eur;});
    const zt=L.zu.list.length?L.zu.list.map(z=>z.name.split(" ")[0]+" "+eF(z.eur)).join("<br>"):"–";
    return "<tr><td>"+dateLabel(e.date)+" · <b>"+(e.baustelle||"—")+"</b></td><td>"+(e.funktion||"—")+"</td><td class=r>"+(e.uhrzeit||"—")+"</td><td class=r>"+hF(e.net)+"</td><td class=r>"+(L.rate?eF(L.rate):"—")+"</td><td class=r>"+eF(L.grund)+"</td><td class=r>"+zt+"</td><td class=r b>"+eF(L.total)+"</td></tr>";
  }).join("");
  const zuBreak=Object.entries(zuAgg).map(([n,v])=>"<div class=srow><span>"+n+"</span><span>"+eF(v)+"</span></div>").join("");
  const now=new Date().toLocaleDateString("de-DE");
  const html="<!doctype html><html lang=de><head><meta charset=utf-8><title>Lohnabrechnung "+name+" "+mk+"</title><style>"
    +"*{box-sizing:border-box;margin:0;padding:0}body{font-family:Inter,-apple-system,Segoe UI,Roboto,sans-serif;color:#12253D;padding:32px 36px;font-size:12px}"
    +".head{display:flex;align-items:center;justify-content:space-between;background:linear-gradient(120deg,#0C1826,#13233A);color:#fff;padding:20px 26px;border-radius:12px}"
    +".bl{display:flex;align-items:center;gap:13px}.logo{height:44px}.brand{font-size:20px;font-weight:900;letter-spacing:2px;color:#D4BC85}.brand small{display:block;font-size:10px;letter-spacing:3px;color:#9DB0C4;font-weight:700;margin-top:2px}"
    +".doc{text-align:right}.doc h1{font-size:17px;font-weight:900;color:#D4BC85}.doc div{font-size:11px;color:#CFE0F0;margin-top:3px}"
    +".meta{display:flex;gap:26px;margin:22px 2px 12px;flex-wrap:wrap}.meta div span{display:block;font-size:9px;text-transform:uppercase;letter-spacing:.6px;color:#76828F;font-weight:800}.meta div b{font-size:14px;color:#12253D}"
    +"table{width:100%;border-collapse:collapse;margin-top:6px}thead{display:table-header-group}th{font-size:9px;text-transform:uppercase;letter-spacing:.4px;color:#76828F;text-align:left;padding:7px 8px;border-bottom:2px solid #B99A56}th.r,td.r{text-align:right}"
    +"td{padding:7px 8px;border-bottom:1px solid #EEF1F5;font-size:11px;vertical-align:top}tr{break-inside:avoid}td.b{font-weight:900}tr.tot td{border-top:2px solid #B99A56;background:#F6EFDD;font-weight:900;font-size:12px;padding:9px 8px}"
    +".sum{margin:20px 0 0 auto;width:320px;border:1px solid #E3E7ED;border-radius:12px;overflow:hidden;break-inside:avoid}.srow{display:flex;justify-content:space-between;padding:8px 14px;font-size:12px;border-bottom:1px solid #EEF1F5}"
    +".srow.h{background:#0C1826;color:#D4BC85;font-weight:900;text-transform:uppercase;letter-spacing:.5px;font-size:10.5px}.srow.big{background:#F6EFDD;font-weight:900;font-size:15px;color:#12253D;border-bottom:none}"
    +".foot{margin-top:24px;padding-top:12px;border-top:1px solid #E3E7ED;font-size:9px;color:#76828F;line-height:1.5}@media print{body{padding:0}@page{margin:13mm}}"
    +"</style></head><body>"
    +"<div class=head><div class=bl><img class=logo src=\""+LOGO+"\"><div class=brand>JOSAN<small>BAHNBETRIEB</small></div></div><div class=doc><h1>Lohnabrechnung</h1><div>"+monthLabel(mk)+"</div></div></div>"
    +"<div class=meta><div><span>Mitarbeiter</span><b>"+name+"</b></div><div><span>Zeitraum</span><b>"+monthLabel(mk)+"</b></div><div><span>Einsätze</span><b>"+all.length+"</b></div><div><span>Netto-Stunden</span><b>"+hF(neth)+" h</b></div></div>"
    +"<table><thead><tr><th>Datum · Baustelle</th><th>Funktion</th><th class=r>Uhrzeit</th><th class=r>Netto h</th><th class=r>Satz</th><th class=r>Grundlohn</th><th class=r>Zuschläge</th><th class=r>Gesamt</th></tr></thead><tbody>"
    +trs+"<tr class=tot><td colspan=5>Summe "+monthLabel(mk)+"</td><td class=r>"+eF(grund)+"</td><td class=r>"+eF(zusum)+"</td><td class=r>"+eF(brutto)+"</td></tr></tbody></table>"
    +"<div class=sum><div class='srow h'><span>Abrechnung</span><span></span></div><div class=srow><span>Grundlohn</span><span>"+eF(grund)+"</span></div>"+zuBreak+"<div class=srow><span><b>Zuschläge gesamt</b></span><span><b>"+eF(zusum)+"</b></span></div><div class='srow big'><span>Brutto gesamt</span><span>"+eF(brutto)+"</span></div></div>"
    +"<div class=foot>Erstellt am "+now+" · Josan-Bahnbetrieb · Grundlage: Einsatzplanung, Stundenlöhne und Zuschlagsregeln (Nacht/Sonntag/Feiertag). Diese Aufstellung dient der Kalkulation und ersetzt keine amtliche Lohn- und Gehaltsabrechnung.</div>"
    +"</body></html>";
  const w=window.open("","_blank");if(!w){alert("Bitte Pop-ups erlauben, um die PDF zu erzeugen.");return;}
  w.document.write(html);w.document.close();setTimeout(()=>{try{w.focus();w.print();}catch(err){}},400);
}
function LohnMonatView({data,lohnAb,setLohnAb,toast,setStammdaten,updateWeek,ist}){
  const sd=data.stammdaten;
  const[seg,setSeg]=useState("alle");
  const[nurOk,setNurOk]=useState(false);
  const all=useMemo(()=>allEinsaetze(data).map(e=>({...e,date:dayDate(e.monday,e.tag)}))
    .filter(e=>e.date&&e.wirk.zaehlt),[data]);
  const months=useMemo(()=>[...new Set(all.map(e=>monthKey(e.date)))].sort(),[all]);
  const[mk,setMk]=useState(()=>{const c=monthKey(new Date());return months.includes(c)?c:(months[months.length-1]||c);});
  useEffect(()=>{if(months.length&&!months.includes(mk))setMk(months[months.length-1]);},[months.join("|")]);
  const[open,setOpen]=useState({});
  const[selMa,setSelMa]=useState(sd.mitarbeiter[0]?.name||"");
  const mi=months.indexOf(mk);
  const list=all.filter(e=>monthKey(e.date)===mk&&(!nurOk||e.status==="Erfolgreich"||e.status==="Ausfallschicht bezahlt"));
  const rows=useMemo(()=>{const m={};
    list.forEach(e=>{const L=lohnVoll(sd,e,e.date,ist&&ist[e.id]);
      const A=m[e.name]=m[e.name]||{count:0,net:0,grund:0,zu:0,brutto:0,noRate:0,rows:[]};
      A.count++;A.net+=e.net;A.grund+=L.grund;A.zu+=L.zu.sum;A.brutto+=L.total;
      if(!L.rate)A.noRate++;
      A.rows.push({...e,L});});
    return m;},[list,sd,ist]);
  const tot=Object.values(rows).reduce((s,v)=>({net:s.net+v.net,grund:s.grund+v.grund,zu:s.zu+v.zu,brutto:s.brutto+v.brutto,count:s.count+v.count}),{net:0,grund:0,zu:0,brutto:0,count:0});
  const abM=lohnAb[mk]||{};
  const toggleAb=(name)=>{const id=maByName(sd,name)?.id||name;
    setLohnAb({...lohnAb,[mk]:{...abM,[id]:abM[id]?null:new Date().toISOString()}});};
  const csv=()=>{const esc=(x)=>'"'+String(x??"").replace(/"/g,'""')+'"';
    let out="Mitarbeiter;Einsaetze;NettoStunden;Grundlohn;Zuschlaege;Brutto;Abgerechnet\n";
    Object.entries(rows).sort((a,b)=>a[0].localeCompare(b[0])).forEach(([n,v])=>{
      const id=maByName(sd,n)?.id||n;
      out+=[esc(n),v.count,(v.net/60).toFixed(2),v.grund.toFixed(2),v.zu.toFixed(2),v.brutto.toFixed(2),abM[id]?"ja":"nein"].join(";")+"\n";});
    downloadText(`Josan_Lohn_${mk}.csv`,out,"text/csv");toast(tt("Lohn-CSV exportiert"));};
  const datev=()=>{const esc=(x)=>String(x??"").replace(/[;\n"]/g," ").trim();
    const laMap={};let laNext=8100;const laFor=(nm)=>{if(!laMap[nm])laMap[nm]=laNext++;return laMap[nm];};
    let out="Personalnummer;Name;Monat;Lohnart;Bezeichnung;Stunden;Betrag\n";
    Object.entries(rows).sort((a,b)=>a[0].localeCompare(b[0])).forEach(([n,v])=>{
      const ma=maByName(sd,n);const pnr=(ma&&(ma.personalnr||ma.id))||n;let hSum=0;const zAgg={};
      v.rows.forEach(r=>{hSum+=r.net;(r.L.zu.list||[]).forEach(z=>{zAgg[z.name]=zAgg[z.name]||{h:0,eur:0};zAgg[z.name].h+=z.h;zAgg[z.name].eur+=z.eur;});});
      out+=[esc(pnr),esc(n),mk,1000,"Grundlohn",(hSum/60).toFixed(2),v.grund.toFixed(2)].join(";")+"\n";
      Object.entries(zAgg).forEach(([zn,zv])=>{out+=[esc(pnr),esc(n),mk,laFor(zn),esc(zn),zv.h.toFixed(2),zv.eur.toFixed(2)].join(";")+"\n";});});
    downloadText("Josan_DATEV_Lohn_"+mk+".csv",out,"text/csv");toast(tt("DATEV-Export erstellt"));};
  // MA-Verlauf: Wochen + Monat des gewählten MA
  const maAll=all.filter(e=>e.name===selMa);
  const maWochen=useMemo(()=>{const m={};maAll.forEach(e=>{const t=data.weeks[e.wi]?.tag||"?";
    const L=lohnVoll(sd,e,e.date,ist&&ist[e.id]);const o=m[t]=m[t]||{net:0,brutto:0,zu:0,n:0};
    o.n++;o.net+=e.net;o.brutto+=L.total;o.zu+=L.zu.sum;});return m;},[maAll,sd]);
  const maMonat=maAll.filter(e=>monthKey(e.date)===mk);
  const zuNames=[...new Set(((sd.zuschlaege||ZUSCHLAG_DEF).regeln||[]).filter(r=>r.aktiv).map(r=>r.name))];
  const mp=(<div className="mp"><button onClick={()=>setMk(months[Math.max(0,mi-1)])} disabled={mi<=0}>‹</button>
    <span className="mp-l">{monthLabel(mk)}</span>
    <button onClick={()=>setMk(months[Math.min(months.length-1,mi+1)])} disabled={mi<0||mi>=months.length-1}>›</button></div>);
  return(<div>
    <div className="plan-toolbar no-print">
      <div className="seg2">
        <button className={seg==="alle"?"on":""} onClick={()=>setSeg("alle")}>{tt("Alle Mitarbeiter")}</button>
        <button className={seg==="verlauf"?"on":""} onClick={()=>setSeg("verlauf")}>{tt("Mitarbeiter-Verlauf")}</button>
        <button className={seg==="regeln"?"on":""} onClick={()=>setSeg("regeln")}>{tt("Zuschläge & Feiertage")}</button></div>
      {seg!=="regeln"&&mp}
      {seg==="alle"&&<label className="chk" style={{whiteSpace:"nowrap"}}>
        <input type="checkbox" checked={nurOk} onChange={e=>setNurOk(e.target.checked)}/>nur Erfolgreich / Ausfall bezahlt</label>}
      {seg==="alle"&&<button className="btn-ghost sm" onClick={csv}>CSV exportieren</button>}
      {seg==="alle"&&<button className="btn-ghost sm" onClick={datev} title={tt("Eine Zeile je Mitarbeiter und Lohnart — für das Lohnbüro/DATEV")}>DATEV-Export</button>}
      {seg==="alle"&&<button className="btn-ghost sm" onClick={()=>window.print()}>{I.print}<span>Drucken</span></button>}
    </div>
    {seg==="alle"&&<>
    <div className="print-title">Lohn-Monat · {monthLabel(mk)} · Josan-Bahnbetrieb</div>
    <Sec n="€" t={`LOHN-GRUNDLAGE ${monthLabel(mk).toUpperCase()} — ALLE MITARBEITER`}
      sub="Kalendermonat · Grundlohn = Netto-Stunden × Stundenlohn je Funktion · Zuschläge nach den Regeln (Tab oben). Storniert & Ausfall (unbezahlt/offen) zählen nicht · Ausfall (bezahlt) = Grundlohn ohne Zuschläge. Zeile anklicken = alle Einsätze.">
      <div className="table-scroll"><table className="tbl">
        <thead><tr><th>{tt("Mitarbeiter")}</th><th className="r">{tt("Einsätze")}</th><th className="r">{tt("Netto h")}</th><th className="r">{tt("Grundlohn")}</th><th className="r">{tt("Zuschläge")}</th><th className="r">{tt("Brutto €")}</th><th>{tt("abgerechnet")}</th><th/></tr></thead>
        <tbody>{Object.entries(rows).sort((a,b)=>a[0].localeCompare(b[0])).map(([n,v])=>{
          const id=maByName(sd,n)?.id||n;
          return(<React.Fragment key={n}>
          <tr className="lm-row" onClick={()=>setOpen({...open,[n]:!open[n]})}>
            <td className="b">{n}{v.noRate>0&&<span className="wchip amber" style={{marginLeft:8}}>{v.noRate}× ohne Satz</span>}</td>
            <td className="r">{v.count}</td><td className="r pet">{fmtH(v.net)}</td>
            <td className="r">{euro(v.grund)}</td><td className="r">{v.zu?euro(v.zu):"–"}</td>
            <td className="r b">{euro(v.brutto)}</td>
            <td onClick={e=>e.stopPropagation()}><label className="chk"><input type="checkbox" checked={!!abM[id]} onChange={()=>toggleAb(n)}/>{abM[id]?"✓":""}</label></td>
            <td className="r">{open[n]?"▴":"▾"}</td></tr>
          {open[n]&&v.rows.sort((a,b)=>a.date-b.date).map((r,i)=>(<tr key={i} className="lm-det">
            <td className="fns" style={{paddingLeft:22}}>{tt(DAYS_S[r.tag])} {dateLabel(r.date)} · {r.baustelle}{r.wirk.label?` · ${r.wirk.label}`:""}</td>
            <td className="r fns">{r.funktion||"—"}</td>
            <td className="r fns">{r.uhrzeit||"—"} · {fmtH(r.net)}</td>
            <td className="r fns">{r.L.rate?euro(r.L.grund):"kein Satz"}</td>
            <td className="r fns">{r.L.zu.list.map(z=>`${z.name.split(" ")[0]} ${euro(z.eur)}`).join(" · ")||"–"}</td>
            <td className="r fns">{euro(r.L.total)}</td><td/><td/></tr>))}
        </React.Fragment>);})}
        <tr className="totrow2"><td className="b">Summe</td><td className="r b">{tot.count}</td>
          <td className="r b">{fmtH(tot.net)}</td><td className="r b">{euro(tot.grund)}</td>
          <td className="r b">{tot.zu?euro(tot.zu):"–"}</td><td className="r pet">{euro(tot.brutto)}</td><td/><td/></tr>
        </tbody></table></div>
      {!list.length&&<Empty>Keine Einsätze in diesem Monat.</Empty>}
    </Sec>
    <Sec n="LO" t={`LOHN-FREIGABE (LO) — OFFEN IM ${monthLabel(mk).toUpperCase()}`}
      sub="Baustellen-Tage ohne LO-Haken: hier prüfen und direkt freigeben — Kernaufgabe der Lohnbuchhaltung.">
      {(()=>{const rowsLo=[];
        data.weeks.forEach((w,i)=>{blockDays(w).forEach(b=>{const dd=dayDate(w.monday,b.tag);
          if(dd&&monthKey(dd)===mk&&!b.lo)rowsLo.push({wi:i,w,b,dd});});});
        return rowsLo.length?rowsLo.map((r,i)=>(
          <div key={i} className="drow"><span className="mono">{tt(DAYS_S[r.b.tag])} {dateLabel(r.dd)}</span>
            <span className="b w150">{r.b.name}</span><span className="grow fns">{r.b.kunde}</span>
            <span className="fns">{r.w.tag}</span>
            <button className="linkbtn" onClick={()=>updateWeek(r.wi,w=>{w.blocks[r.b.block].days[r.b.tag].lo="X";})}>{tt("LO setzen ✓")}</button></div>))
          :<div className="okrow">{I.check}<span>Alle Tage des Monats sind LO-freigegeben.</span></div>;})()}
    </Sec>
    <div className="hint">Häkchen „abgerechnet“ = Monats-Abschluss je Mitarbeiter (gespeichert). Fehlende Stundenlöhne unter „Stundenlöhne“ ergänzen.</div></>}
    {seg==="verlauf"&&<>
    <div className="plan-toolbar no-print">
      <select className="inp" style={{maxWidth:260}} value={selMa} onChange={e=>setSelMa(e.target.value)}>
        {sd.mitarbeiter.map(m=><option key={m.id} value={m.name}>{m.name}</option>)}</select>
      <button className="btn-dark sm" onClick={()=>printLohnabrechnung(data,sd,selMa,mk,ist)}>📄 <span>{tt("Lohnabrechnung als PDF")}</span></button>
    </div>
    <Sec n="W" t={`WOCHEN-VERLAUF — ${selMa.toUpperCase()}`} sub="Alle Wochen, in denen der Mitarbeiter gearbeitet hat.">
      {Object.keys(maWochen).length?<div className="table-scroll"><table className="tbl">
        <thead><tr><th>{tt("Woche")}</th><th className="r">{tt("Einsätze")}</th><th className="r">{tt("Netto h")}</th><th className="r">{tt("Zuschläge")}</th><th className="r">{tt("Brutto €")}</th></tr></thead>
        <tbody>{Object.entries(maWochen).map(([t,o])=>(<tr key={t}><td className="b">{t}</td>
          <td className="r">{o.n}</td><td className="r pet">{fmtH(o.net)}</td>
          <td className="r">{o.zu?euro(o.zu):"–"}</td><td className="r b">{euro(o.brutto)}</td></tr>))}
        </tbody></table></div>:<Empty>Keine Einsätze.</Empty>}
    </Sec>
    <Sec n="M" t={`${monthLabel(mk).toUpperCase()} IM DETAIL — JEDER EINSATZ MIT ZUSCHLÄGEN`}
      sub={`Aktive Regeln: ${zuNames.join(" · ")||"keine"} — einstellbar im Tab „Zuschläge & Feiertage“.`}>
      {maMonat.length?<div className="table-scroll"><table className="tbl">
        <thead><tr><th>{tt("Datum · Baustelle")}</th><th>{tt("Funktion")}</th><th className="r">{tt("Uhrzeit · Netto")}</th><th className="r">{tt("Satz")}</th><th className="r">{tt("Grund")}</th>
          {zuNames.map(z=><th key={z} className="r">{z.split(" ")[0]}</th>)}<th className="r">{tt("Gesamt")}</th></tr></thead>
        <tbody>{maMonat.sort((a,b)=>a.date-b.date).map((e,i)=>{const L=lohnVoll(sd,e,e.date,ist&&ist[e.id]);
          const zMap={};L.zu.list.forEach(z=>{zMap[z.name]=z;});
          return(<tr key={i}><td className="b">{tt(DAYS_S[e.tag])} {dateLabel(e.date)} · <span className="fns">{e.baustelle}</span>{e.wirk.label&&<span className="wchip amber" style={{marginLeft:6}}>{tt(e.wirk.label)}</span>}</td>
            <td>{e.funktion||"—"}</td><td className="r mono">{e.uhrzeit||"—"} · {fmtH(e.net)}</td>
            <td className="r">{L.rate?euro(L.rate):"—"}</td><td className="r">{euro(L.grund)}</td>
            {zuNames.map(z=><td key={z} className="r fns">{zMap[z]?`${zMap[z].h.toFixed(1)}h · ${euro(zMap[z].eur)}`:"–"}</td>)}
            <td className="r b">{euro(L.total)}</td></tr>);})}
        <tr className="totrow2"><td className="b" colSpan="4">Summe {monthLabel(mk)}</td>
          <td className="r b">{euro(maMonat.reduce((s,e)=>s+lohnVoll(sd,e,e.date,ist&&ist[e.id]).grund,0))}</td>
          {zuNames.map(z=><td key={z} className="r b">{(()=>{const s=maMonat.reduce((t,e)=>{const zz=lohnVoll(sd,e,e.date,ist&&ist[e.id]).zu.list.find(x=>x.name===z);return t+(zz?zz.eur:0);},0);return s?euro(s):"–";})()}</td>)}
          <td className="r pet">{euro(maMonat.reduce((s,e)=>s+lohnVoll(sd,e,e.date,ist&&ist[e.id]).total,0))}</td></tr>
        </tbody></table></div>:<Empty>In diesem Monat keine Einsätze für {selMa}.</Empty>}
    </Sec></>}
    {seg==="regeln"&&<ZuschlagConfig sd={sd} setStammdaten={setStammdaten}/>}
  </div>);
}

// ---------- KOSTEN & ERLÖSE — GEWINN-COCKPIT V12 (Register · Kunde · Cash · Radar · Bericht) ----------
function LineChart({series,labels,h=130,fmt}){
  const vals=series.flatMap(s=>s.values);if(!vals.length)return null;
  const F=fmt||(v=>String(Math.round(v)));
  const max=Math.max(1,...vals),min=Math.min(0,...vals);
  const W=640,PL=56,n=Math.max(2,series[0].values.length);
  const x=(i)=>PL+8+i*((W-PL-20)/(n-1)),y=(v)=>h-((v-min)/(max-min||1))*(h-20)-10;
  const mid=(max+min)/2;
  return(<div className="chartbox">
   <svg viewBox={`0 0 ${W} ${h}`} style={{width:"100%",height:h,display:"block"}}>
    {[max,mid,min].map((g,i)=>(<g key={i}>
      <line x1={PL} y1={y(g)} x2={W-6} y2={y(g)} stroke="#D8DEE6" strokeDasharray={g===min&&min===0?"":"3 3"} strokeWidth={g===min&&min===0?1.4:1}/>
      <text x={PL-6} y={y(g)+3.5} textAnchor="end" fontSize="10" fill="#8B96A3" fontWeight="700">{F(g)}</text></g>))}
    {series.map((s,si)=><polyline key={si} fill="none" stroke={s.color} strokeWidth="2.5"
      points={s.values.map((v,i)=>`${x(i)},${y(v)}`).join(" ")}/>)}
    {series.map((s,si)=>s.values.map((v,i)=><circle key={si+"_"+i} cx={x(i)} cy={y(v)} r="3.4" fill={s.color}>
      <title>{(labels&&labels[i]?labels[i]+" · ":"")+s.name+": "+F(v)}</title></circle>))}
    {series.map((s,si)=>{const lv=s.values[s.values.length-1];
      return <text key={"lv"+si} x={W-6} y={y(lv)-6} textAnchor="end" fontSize="10.5" fontWeight="900" fill={s.color}>{F(lv)}</text>;})}
   </svg>
   <div className="chart-legend">
     {series.map((s,si)=><span key={si} className="cl-item"><i style={{background:s.color}}/>{s.name}</span>)}
     {labels&&labels.length>0&&<span className="cl-x">← {labels[0]} … {labels[labels.length-1]} →</span>}
   </div>
  </div>);}
function StackBars({items,h=130}){
  const max=Math.max(1,...items.map(it=>it.parts.reduce((s,p)=>s+p.v,0)));
  const names=items[0]?items[0].parts.map(p=>({name:p.name,color:p.color})):[];
  return(<div className="chartbox">
   <div className="stackbars" style={{height:h+22}}>
    {items.map((it,i)=>{const tot=it.parts.reduce((s,p)=>s+p.v,0);
      return(<div key={i} className="sb-col" title={`${it.label} · gesamt ${euro(tot)}`}>
      <span className="sb-v">{tot>0?euro(Math.round(tot)):""}</span>
      <div className="sb-bar">{it.parts.map((p,pi)=>(
        <div key={pi} style={{height:(p.v/max*100)+"%",background:p.color}} title={`${it.label} · ${p.name}: ${euro(p.v)}`}/>))}</div>
      <span className="sb-l">{it.label}</span></div>);})}
   </div>
   <div className="chart-legend">{names.map((p,i)=><span key={i} className="cl-item"><i style={{background:p.color}}/>{p.name}</span>)}
     <span className="cl-x">Balkenhöhe = € der Woche</span></div>
  </div>);}
function kostenmodellRechnen(F,pe,mode,sd){
  const kmBy={};const zeilen=[];
  const fnH={},fnTage={},fnMA={},autoE=[];
  pe.forEach(e=>{const f=e.funktion||"—";
    fnH[f]=(fnH[f]||0)+e.net/60;fnTage[f]=(fnTage[f]||0)+1;
    (fnMA[f]=fnMA[f]||new Set()).add(e.name);
    if(e.auto&&e.wirk.fuel)autoE.push(e);});
  const wf=mode==="woche"?12/52:1;
  (F.kostenmodell||[]).forEach(km=>{
    const betrag=+km.betrag||0;if(!betrag)return;
    let base=[],soll=0;
    if(km.einheit==="auto_tag"){base=km.funktion?autoE.filter(e=>e.funktion===km.funktion):autoE;soll=betrag*base.length;}
    else{const fns=km.funktion?[km.funktion]:Object.keys(fnH);
      fns.forEach(f=>{const sub=pe.filter(e=>(e.funktion||"—")===f);if(!sub.length)return;
        base=base.concat(sub);
        if(km.einheit==="h")soll+=betrag*(fnH[f]||0);
        else if(km.einheit==="tag")soll+=betrag*(fnTage[f]||0);
        else if(km.einheit==="monat_ma")soll+=betrag*(fnMA[f]?fnMA[f].size:0)*wf;
        else if(km.einheit==="jahr_ma")soll+=betrag/12*(fnMA[f]?fnMA[f].size:0)*wf;});}
    if(!base.length||!soll)return;
    const tot=base.reduce((s,e)=>s+e.net,0);if(!tot)return;
    base.forEach(e=>{kmBy[e.id]=(kmBy[e.id]||0)+soll*e.net/tot;});
    zeilen.push({...km,soll});});
  return{kmBy,zeilen};}
function BstManuell({r,anrArr,F,setFin,toast,propagateNr,stornoNr}){
  const[openM,setOpenM]=useState(false);
  const[m,setM]=useState({nr:"",betrag:"",von:isoDay(r.von),bis:isoDay(r.bis),bezahlt:true});
  const add=()=>{if(!(+m.betrag))return toast(tt("Betrag angeben"),"warn");
    if(stornoNr&&clean(m.nr)&&stornoNr(m.nr))return toast(`Rechnung ${clean(m.nr)} ist storniert — kann nicht erfasst werden`,"err");
    setFin({...F,rechnungen:[...F.rechnungen,{id:uid(),nr:clean(m.nr),anr:anrArr[0]||"",baustelle:r.title,
      betrag:+m.betrag,datum:isoDay(new Date()),von:m.von,bis:m.bis,bezahlt:!!m.bezahlt}]});
    const n=clean(m.nr)?propagateNr(m.nr,anrArr[0]||"",m.von,m.bis,r.title):0;
    setOpenM(false);setM({...m,nr:"",betrag:""});
    toast(`${euro(+m.betrag)} für ${r.title} (${m.von} – ${m.bis}) erfasst${n>0?` — Nr. auf ${n} Kasten übertragen`:""}`);};
  return(<div className="bst-r">
    <span className="fns b">2 · Manuell:</span>
    {!openM?<button className="linkbtn" onClick={()=>setOpenM(true)}>Betrag für Einsatzzeitraum eintragen …</button>
    :<span className="ist-form" style={{flexWrap:"wrap"}}>
      <input className="inp cell" style={{width:110}} placeholder={tt("Rechnungs-Nr.")} value={m.nr} onChange={e=>setM({...m,nr:e.target.value})}/>
      <input className="inp cell" style={{width:110}} type="number" placeholder={tt("Betrag € netto")} value={m.betrag} onChange={e=>setM({...m,betrag:e.target.value})}/>
      <input className="inp cell" type="date" value={m.von} onChange={e=>setM({...m,von:e.target.value})} title={tt("Zeitraum von")}/>
      <input className="inp cell" type="date" value={m.bis} onChange={e=>setM({...m,bis:e.target.value})} title={tt("Zeitraum bis")}/>
      <label className="chk"><input type="checkbox" checked={m.bezahlt} onChange={e=>setM({...m,bezahlt:e.target.checked})}/>bezahlt</label>
      <button className="linkbtn" onClick={add}>speichern ✓</button>
      <button className="linkbtn" style={{color:C.slate}} onClick={()=>setOpenM(false)}>{tt("abbrechen")}</button></span>}
  </div>);}
function FinanzenView({data,fin,setFin,fuelwk,setFuelwk,rechnreg,setRechnreg,ist,toast,updateWeek}){
  const sd=data.stammdaten;
  const F=normFin(fin);
  const[tab,setTab]=useState("baustellen");
  const[mode,setMode]=useState("monat");
  const[scen,setScen]=useState("");
  const G=useMemo(()=>buildGeld(data,fin,{fuelwk,rechnreg,ist,fuelPreis:scen!==""?+scen:null}),[data,fin,fuelwk,rechnreg,ist,scen]);
  const months=useMemo(()=>[...new Set(G.valid.map(e=>monthKey(e.date)))].sort(),[G]);
  const weekTags=data.weeks.map(w=>w.tag);
  const[selM,setSelM]=useState(()=>{const c=monthKey(new Date());return months.includes(c)?c:(months[months.length-1]||c);});
  const[selW,setSelW]=useState(weekTags[0]||"");
  useEffect(()=>{if(months.length&&!months.includes(selM))setSelM(months[months.length-1]);},[months.join("|")]);
  useEffect(()=>{if(weekTags.length&&!weekTags.includes(selW))setSelW(weekTags[0]);},[weekTags.join("|")]);
  const pe=useMemo(()=>G.valid.filter(e=>mode==="monat"?monthKey(e.date)===selM:data.weeks[e.wi]?.tag===selW),[G,mode,selM,selW]);
  // Kraftstoff der Baustellen: Wochen im Zeitraum mit Auto-Einsätzen, aber noch nicht berechnet
  const[busyFuel,setBusyFuel]=useState(false);
  const fuelMissing=useMemo(()=>[...new Set(pe.filter(e=>e.auto&&e.wirk.fuel).map(e=>e.wi))].map(wi=>data.weeks[wi]).filter(w=>w&&!fuelwk[w.tag]),[pe,fuelwk,data]);
  const computeFuel=async()=>{if(busyFuel||!setFuelwk)return;setBusyFuel(true);const acc={...fuelwk};
    try{for(const w of fuelMissing){const rec=await calcFuelWeek(data,sd,w.tag,acc,()=>{},toast);if(rec)acc[w.tag]=rec;}setFuelwk(acc);}
    finally{setBusyFuel(false);}};
  const propagateNrBst=(nrv,bst,von,bis)=>{if(!updateWeek||!clean(nrv))return 0;
    const v=von?revDate(von):null,b2=bis?revDate(bis):null;
    const hit={};
    G.valid.forEach(e=>{if(e.baustelle!==bst)return;
      if(v&&e.date<v)return;if(b2&&e.date>new Date(b2.getTime()+86399000))return;
      (hit[e.wi]=hit[e.wi]||new Set()).add(e.block);});
    let n=0;
    Object.entries(hit).forEach(([wiK,blocks])=>{updateWeek(+wiK,w=>{blocks.forEach(bi=>{
      if(!clean(w.blocks[bi].rechnr||"")){w.blocks[bi].rechnr=clean(nrv);n++;}});});});
    return n;};
  // Rechnungs-Nr auf alle betroffenen Kästen (A-Nr + Einsatzzeitraum) schreiben — "alles beginnt bei der Baustelle"
  const propagateNr=(nrv,anr,von,bis,titel)=>{if(!updateWeek||!clean(nrv))return 0;
    const v=von?revDate(von):null,b2=bis?revDate(bis):null;
    const hit={};
    G.valid.forEach(e=>{if(titel&&e.baustelle!==titel)return;
      if(anr&&e.anr!==clean(anr))return;
      if(v&&e.date<v)return;if(b2&&e.date>new Date(b2.getTime()+86399000))return;
      if(!anr&&!v&&!b2&&!titel)return;
      (hit[e.wi]=hit[e.wi]||new Set()).add(e.block);});
    let n=0;
    Object.entries(hit).forEach(([wiK,blocks])=>{updateWeek(+wiK,w=>{blocks.forEach(bi=>{
      if(!clean(w.blocks[bi].rechnr||"")){w.blocks[bi].rechnr=clean(nrv);n++;}});});});
    return n;};
  const inPeriodD=(dstr)=>{const d=revDate(dstr);if(!d)return false;
    if(mode==="monat")return monthKey(d)===selM;
    const i=weekIndexForDate(data,d);return i>=0&&data.weeks[i].tag===selW;};
  // Kostenmodell (Pauschalen) + gedeckte Ist-Ausgaben
  const KM=useMemo(()=>kostenmodellRechnen(F,pe,mode,sd),[F,pe,mode]);
  const gedeckt=(a)=>(F.kostenmodell||[]).some(km=>km.kat===a.typ&&(!km.funktion||km.funktion===a.funktion));
  const ausP=F.ausgaben.map(a=>{
    if(a.monatlich)return{...a,eff:(+a.betrag||0)*(mode==="monat"?1:12/52)};
    return inPeriodD(a.datum)?{...a,eff:+a.betrag||0}:null;}).filter(Boolean);
  const ausFrei=ausP.filter(a=>!gedeckt(a));
  const ausGedeckt=ausP.filter(a=>gedeckt(a));
  const aFnMap={},aBstMap={};let aAllg=0;
  ausFrei.forEach(a=>{if(a.funktion)aFnMap[a.funktion]=(aFnMap[a.funktion]||0)+a.eff;
    else if(a.baustelle)aBstMap[a.baustelle]=(aBstMap[a.baustelle]||0)+a.eff;
    else aAllg+=a.eff;});
  const totNet=pe.reduce((s,e)=>s+e.net,0);
  const fnNet={},bstNet={};
  pe.forEach(e=>{if(e.funktion)fnNet[e.funktion]=(fnNet[e.funktion]||0)+e.net;
    bstNet[e.baustelle]=(bstNet[e.baustelle]||0)+e.net;});
  const orphan=ausFrei.reduce((s,a)=>{
    if(a.funktion&&!fnNet[a.funktion])return s+a.eff;
    if(!a.funktion&&a.baustelle&&!bstNet[a.baustelle])return s+a.eff;return s;},0);
  const kostZ=(e)=>{let k=KM.kmBy[e.id]||0;
    if(e.funktion&&aFnMap[e.funktion]&&fnNet[e.funktion])k+=aFnMap[e.funktion]*e.net/fnNet[e.funktion];
    if(aBstMap[e.baustelle]&&bstNet[e.baustelle])k+=aBstMap[e.baustelle]*e.net/bstNet[e.baustelle];
    if(aAllg&&totNet)k+=aAllg*e.net/totNet;return k;};
  const agg=(keyFn)=>{const m={};pe.forEach(e=>{const k=keyFn(e)||"—";
    const o=m[k]=m[k]||{h:0,ein:0,lohn:0,zu:0,fuel:0,aus:0,n:0};
    o.h+=(G.netBy[e.id]||e.net)/60;o.n++;o.ein+=G.erloes[e.id]||0;o.lohn+=G.lohnBy[e.id]||0;
    o.zu+=G.zuBy[e.id]||0;o.fuel+=G.fuelBy[e.id]||0;o.aus+=kostZ(e);});
    Object.values(m).forEach(o=>{o.gewinn=o.ein-o.lohn-o.fuel-o.aus;});return m;};
  const byTag=agg(e=>isoDay(e.date)),byBst=agg(e=>e.baustelle),byFn=agg(e=>e.funktion),
    byKunde=agg(e=>e.kunde||"— ohne Kunde —"),byMA=agg(e=>e.name);
  const sum=Object.values(byTag).reduce((s,o)=>({ein:s.ein+o.ein,lohn:s.lohn+o.lohn,fuel:s.fuel+o.fuel,aus:s.aus+o.aus,h:s.h+o.h}),{ein:0,lohn:0,fuel:0,aus:0,h:0});
  const gewinn=sum.ein-sum.lohn-sum.fuel-sum.aus-orphan;
  const label=mode==="monat"?monthLabel(selM):("Woche "+selW);
  // Monats-Serie (für Trend & Vorjahr)
  const proMonat=useMemo(()=>{const m={};
    G.valid.forEach(e=>{const k=monthKey(e.date);const o=m[k]=m[k]||{ein:0,lohn:0,fuel:0,h:0};
      o.ein+=G.erloes[e.id]||0;o.lohn+=G.lohnBy[e.id]||0;o.fuel+=G.fuelBy[e.id]||0;o.h+=e.net/60;});
    return m;},[G]);
  const proWoche=useMemo(()=>data.weeks.map((w,i)=>{const E=G.valid.filter(e=>e.wi===i);
    return{tag:w.tag,ein:E.reduce((s,e)=>s+(G.erloes[e.id]||0),0),
      lohn:E.reduce((s,e)=>s+(G.lohnBy[e.id]||0),0),
      fuel:E.reduce((s,e)=>s+(G.fuelBy[e.id]||0),0),h:E.reduce((s,e)=>s+e.net,0)/60};}),[G,data]);
  const vorjahr=useMemo(()=>{const y=(selM||"").slice(0,4);const mm=(selM||"").slice(5,7);
    if(!y)return null;
    const rows=((rechnreg&&rechnreg.rows)||[]).filter(r=>{const d=r.datum?new Date(r.datum):null;
      return d&&d.getFullYear()===+y-1&&String(d.getMonth()+1).padStart(2,"0")===mm&&!isRegStorno(r.status);});
    if(!rows.length)return null;
    return{ein:rows.reduce((s,r)=>s+r.eingNetto,0),n:rows.length};},[rechnreg,selM]);
  // Radar
  const radar=useMemo(()=>{const out=[];
    const mks=Object.keys(proMonat).sort();const i=mks.indexOf(selM);
    if(i>0){const cur=proMonat[selM],prev=proMonat[mks[i-1]];
      const m1=cur.ein>0?(cur.ein-cur.lohn-cur.fuel)/cur.ein:null;
      const m0=prev.ein>0?(prev.ein-prev.lohn-prev.fuel)/prev.ein:null;
      if(m1!=null&&m0!=null&&(m0-m1)>0.05)out.push({c:C.red,t:`Marge ${Math.round(m1*100)} % — ${Math.round((m0-m1)*100)} Pkt. unter Vormonat.`});}
    KM.zeilen.forEach(z=>{const istA=ausGedeckt.filter(a=>a.typ===z.kat&&(!z.funktion||a.funktion===z.funktion)).reduce((s,a)=>s+a.eff,0);
      if(z.soll>0&&istA>z.soll*1.2)out.push({c:C.amber,t:`Pauschale „${z.kat}${z.funktion?" · "+z.funktion:""}“ zu niedrig: Ist ${euro(istA)} vs. eingerechnet ${euro(z.soll)} (${label}).`});});
    return out;},[proMonat,selM,G,KM,ausGedeckt]);
  // CRUD & Daten
  const[nr,setNr]=useState({nr:"",anr:"",betrag:"",datum:isoDay(new Date()),bezahlt:true,notiz:"",baustelle:""});
  const[na,setNa]=useState({typ:AUSGABE_TYPEN[0],betrag:"",datum:isoDay(new Date()),monatlich:false,funktion:"",baustelle:"",notiz:""});
  const[nk,setNk]=useState({kat:KM_KAT[0],funktion:"",betrag:"",einheit:"monat_ma"});
  const addR=()=>{if(!nr.betrag||(!nr.anr&&!nr.baustelle))return toast(tt("A-Nummer/Baustelle & Betrag angeben"),"warn");
    setFin({...F,rechnungen:[...F.rechnungen,{...nr,id:uid(),betrag:+nr.betrag}]});
    const nprop=(clean(nr.nr)&&(nr.anr||nr.von))?propagateNr(nr.nr,nr.anr,nr.von,nr.bis):0;
    setNr({...nr,betrag:"",notiz:""});toast("Rechnung erfasst"+(nprop>0?` — Nr. auf ${nprop} Kasten übertragen`:""));};
  const addA=()=>{if(!na.betrag)return toast(tt("Betrag angeben"),"warn");
    setFin({...F,ausgaben:[...F.ausgaben,{...na,id:uid(),betrag:+na.betrag}]});setNa({...na,betrag:"",notiz:""});toast(tt("Ausgabe erfasst"));};
  const addK=()=>{if(!nk.betrag)return toast(tt("Betrag angeben"),"warn");
    setFin({...F,kostenmodell:[...F.kostenmodell,{...nk,id:uid(),betrag:+nk.betrag}]});setNk({...nk,betrag:""});toast(tt("Pauschale angelegt"));};
  const upReg=(e)=>{const f=e.target.files&&e.target.files[0];if(!f)return;
    const rd=new FileReader();
    rd.onload=(ev)=>{try{const wb=XLSX.read(ev.target.result,{type:"array",cellDates:true});
      const rows=parseRegister(wb);
      if(!rows.length)throw new Error("Keine Rechnungszeilen erkannt");
      const alt=((rechnreg&&rechnreg.rows)||[]).length;
      setRechnreg({stand:new Date().toISOString(),rows});
      toast(`Register geladen: ${rows.length} Rechnungen (vorher ${alt}) · Eingegangen netto gesamt ${euro(rows.reduce((s,r)=>s+r.eingNetto,0))}`);}
      catch(err){toast("Register-Fehler: "+err.message,"err");}};
    rd.readAsArrayBuffer(f);e.target.value="";};
  const linkR=(nrx,b)=>{const row=((rechnreg&&rechnreg.rows)||[]).find(x=>x.nr===nrx);
    const n=row?propagateNrBst(nrx,b,row.von,row.bis):0;
    setFin({...F,reglinks:{...F.reglinks,[nrx]:b}});
    toast(n>0?`Nr. ${nrx} auf ${n} Kasten von „${b}“ geschrieben`:`Rechnung ${nrx} der Baustelle „${b}“ zugeordnet`);};
  const baustellen=[...new Set(G.valid.map(e=>e.baustelle))];
  const anrs=[...new Set(G.valid.map(e=>e.anr).filter(Boolean))];
  const Neg=({v})=><span className="b" style={{color:v>=0?C.green:C.red}}>{euro(v)}</span>;
  const csv=()=>{const esc=(x)=>'"'+String(x??"").replace(/"/g,'""')+'"';
    let out="Ebene;Schluessel;Stunden;Einnahmen;Lohn;Kraftstoff;Ausgaben;Gewinn\n";
    const dump=(lvl,m)=>Object.entries(m).forEach(([k,o])=>{out+=[lvl,esc(k),o.h.toFixed(2),o.ein.toFixed(2),o.lohn.toFixed(2),o.fuel.toFixed(2),o.aus.toFixed(2),o.gewinn.toFixed(2)].join(";")+"\n";});
    dump("Tag",byTag);dump("Baustelle",byBst);dump("Funktion",byFn);dump("Kunde",byKunde);dump("Mitarbeiter",byMA);
    downloadText(`Josan_Gewinn_${mode==="monat"?selM:selW}.csv`,out,"text/csv");toast(tt("CSV exportiert"));};
  const bericht=useMemo(()=>{const mks=Object.keys(proMonat).sort();const i=mks.indexOf(selM);
    const cur=proMonat[selM]||{ein:0,lohn:0,fuel:0,h:0};
    const prev=i>0?proMonat[mks[i-1]]:null;
    const gw=gewinn;const marge=sum.ein>0?Math.round(gw/sum.ein*100):null;
    const topB=Object.entries(byBst).sort((a,b)=>b[1].gewinn-a[1].gewinn);
    const flopB=topB.slice(-1)[0];const best=topB[0];

    let t=`JOSAN-BAHNBETRIEB · MONATSBERICHT ${monthLabel(selM).toUpperCase()}\n\n`;
    t+=`ERGEBNIS\n${label}: Einnahmen (eingegangen, netto) ${euro(sum.ein)} · Kosten ${euro(sum.lohn+sum.fuel+sum.aus+orphan)} → GEWINN ${euro(gw)}${marge!=null?` (Marge ${marge} %)`:""}.\n`;
    if(prev){const d=cur.ein-prev.ein;t+=`Einnahmen ${d>=0?"+":""}${euro(d)} gegenüber Vormonat.\n`;}
    if(vorjahr)t+=`Vorjahresmonat: ${euro(vorjahr.ein)} eingegangen (${vorjahr.n} Rechnungen) → ${sum.ein>=vorjahr.ein?"+":""}${euro(sum.ein-vorjahr.ein)}.\n`;
    t+=`Geleistet: ${sum.h.toFixed(1)} Netto-Stunden · Lohn inkl. Zuschläge ${euro(sum.lohn)} · Kraftstoff ${euro(sum.fuel)} · Ausgaben/Pauschalen ${euro(sum.aus+orphan)}.\n\n`;
    if(best)t+=`STÄRKSTE BAUSTELLE: ${best[0]} (${euro(best[1].gewinn)}).\n`;
    if(flopB&&flopB[1].gewinn<0)t+=`VERLUSTBAUSTELLE: ${flopB[0]} (${euro(flopB[1].gewinn)}) — prüfen.\n`;
    if(radar.length)t+=`\nHINWEISE\n${radar.map(r=>"• "+r.t).join("\n")}\n`;
    t+=`\nStand: ${new Date().toLocaleDateString("de-DE")} · Quelle: Einsatzplanung + Rechnungsausgang${rechnreg&&rechnreg.stand?` (Register vom ${new Date(rechnreg.stand).toLocaleDateString("de-DE")})`:""}`;
    return t;},[proMonat,selM,sum,gewinn,byBst,G,radar,vorjahr,orphan]);
  const copyB=async()=>{try{await navigator.clipboard.writeText(bericht);}catch{
    const ta=document.createElement("textarea");ta.value=bericht;document.body.appendChild(ta);ta.select();document.execCommand("copy");ta.remove();}
    toast(tt("Bericht kopiert"));};
  const TABS=[["baustellen","Baustellen"],["blick","Überblick"],["zeit","Zeit & Trend"],["renta","Rentabilität"],["bericht","Bericht"],["daten","Stammdaten"]];
  const TblGeld=({m,keyLbl,extra})=>(<div className="table-scroll"><table className="tbl">
    <thead><tr><th>{keyLbl}</th><th className="r">h</th><th className="r">{tt("Einnahmen")}</th><th className="r">{tt("Lohn")}</th><th className="r">{tt("Kraftstoff")}</th><th className="r">{tt("Ausg./Pausch.")}</th><th className="r">{tt("Gewinn")}</th>{extra&&<th className="r">{extra.h}</th>}</tr></thead>
    <tbody>{Object.entries(m).sort((a,b)=>b[1].gewinn-a[1].gewinn).map(([k,o])=>(
      <tr key={k}><td className="b">{k}</td><td className="r">{o.h.toFixed(1)}</td>
        <td className="r">{euro(o.ein)}</td><td className="r">{euro(o.lohn)}</td>
        <td className="r">{o.fuel?euro(o.fuel):"–"}</td><td className="r">{o.aus?euro(o.aus):"–"}</td>
        <td className="r"><Neg v={o.gewinn}/></td>{extra&&<td className="r">{extra.f(k,o)}</td>}</tr>))}
    </tbody></table></div>);
  return(<div>
    <div className="plan-toolbar no-print">
      <div className="seg2">{TABS.map(([k,l])=><button key={k} className={tab===k?"on":""} onClick={()=>setTab(k)}>{tt(l)}</button>)}</div>
      <div className="seg2">
        <button className={mode==="woche"?"on":""} onClick={()=>setMode("woche")}>{tt("Woche")}</button>
        <button className={mode==="monat"?"on":""} onClick={()=>setMode("monat")}>Monat</button></div>
      {mode==="monat"
        ?<select className="inp" style={{maxWidth:190}} value={selM} onChange={e=>setSelM(e.target.value)}>
           {months.map(m=><option key={m} value={m}>{monthLabel(m)}</option>)}</select>
        :<select className="inp" style={{maxWidth:225}} value={selW} onChange={e=>setSelW(e.target.value)}>
           {weekTags.map(t=><option key={t} value={t}>{t}</option>)}</select>}
    </div>
    {(rechnreg&&rechnreg.stand)?null:<div className="hint" style={{marginBottom:12}}>Noch kein Rechnungsausgang geladen — Tab „Daten“ → Register hochladen. Bis dahin zählen nur manuell erfasste, bezahlte Rechnungen.</div>}
    {tab==="baustellen"&&(()=>{
      const regRows=((rechnreg&&rechnreg.rows)||[]).filter(r=>!isRegStorno(r.status));
      const regByNr={};regRows.forEach(r=>{regByNr[r.nr]=r;});
      // Toutes les factures du Register (storno inclus) — pour détecter une facture stornée après coup
      const regAll={};((rechnreg&&rechnreg.rows)||[]).forEach(r=>{regAll[r.nr]=r;});
      const stornoNr=(nr)=>{const rr=regAll[clean(nr)];return rr&&isRegStorno(rr.status)?rr:null;};
      // Baustellen-Liste der Periode: je (Woche, Kasten)
      const kmap={};
      pe.forEach(e=>{const k=e.wi+"|"+e.block;
        const o=kmap[k]=kmap[k]||{wi:e.wi,bi:e.block,title:e.baustelle,wtag:data.weeks[e.wi].tag,
          anrs:new Set(),kunden:new Set(),von:e.date,bis:e.date,net:0,n:0,ein:0,ids:[]};
        if(e.anr)o.anrs.add(e.anr);if(e.kunde)o.kunden.add(e.kunde);
        if(e.date<o.von)o.von=e.date;if(e.date>o.bis)o.bis=e.date;
        o.net+=e.net;o.n++;o.ein+=G.erloes[e.id]||0;o.ids.push(e.id);});
      const rowsB=Object.values(kmap).sort((a,b)=>a.wtag.localeCompare(b.wtag)||a.title.localeCompare(b.title));
      const setKasten=(r,nr)=>{if(!updateWeek)return;
        if(clean(nr)&&stornoNr(nr)){toast(`Rechnung ${clean(nr)} ist storniert — kann nicht zugeordnet werden`,"err");return;}
        updateWeek(r.wi,w=>{w.blocks[r.bi].rechnr=clean(nr);});};
      const offenB=rowsB.filter(r=>r.ein<=0.005);
      return(<>
      <Sec n="🏗" t={`ERLÖS JE BAUSTELLE · ${label.toUpperCase()}`}
        sub="Alles beginnt bei der Baustelle — je Chantier laufen ⬇ Einnahmen und ⬆ Ausgaben (Stundenlohn der Beteiligten inkl. Zuschläge · Kraftstoff des Chantiers · Pauschalen · reale Ausgaben) parallel; Tag für Tag entsteht daraus Gewinn oder Verlust. Erlös zuordnen: AUTOMATISCH — Rechnungs-Nr. am Kasten (aus der Excel gelesen oder hier eingetragen) holt die Beträge aus der stillen Rechnungsausgang-Datenbank. Oder MANUELL — Nr. + Betrag für den Einsatzzeitraum. Verteilung pro-rata der Netto-Stunden je Tag; was ein Chantier verbraucht, wird für die anderen abgezogen.">
        <div className="kpis">
          <Kpi l="Baustellen in der Periode" v={rowsB.length} c={C.prim}/>
          <Kpi l="mit Erlös" v={rowsB.length-offenB.length} c={C.green}/>
          <Kpi l="noch ohne Erlös" v={offenB.length} c={offenB.length?C.amber:C.green}/>
          <Kpi l="Erlös der Periode" v={euro(sum.ein)} c={C.green}/>
        </div>
        {fuelMissing.length>0&&<div className="hint" style={{display:"flex",alignItems:"center",gap:10,margin:"0 0 12px"}}>
          <span style={{flex:1}}>⛽ Kraftstoff für {fuelMissing.length} Woche(n) im Zeitraum noch nicht berechnet — bis dahin bleibt die Kraftstoff-Spalte leer und die Marge zu hoch.</span>
          <button className="btn-ghost sm" disabled={busyFuel} onClick={computeFuel} style={{flex:"0 0 auto"}}>{busyFuel?"berechne …":"Jetzt berechnen"}</button></div>}
        {rowsB.map(r=>{const kastenNr=clean((data.weeks[r.wi].blocks[r.bi]||{}).rechnr||"");
          const reg=kastenNr?regByNr[kastenNr]:null;
          const anrArr=[...r.anrs];
          const vorschlaege=!kastenNr?regRows.filter(x=>(x.anr&&anrArr.includes(x.anr))||(F.reglinks[x.nr]===r.title)):[];
          const manuelle=F.rechnungen.filter(x=>(x.baustelle===r.title)||(x.anr&&anrArr.includes(clean(x.anr))));
          const kastenStorno=kastenNr?stornoNr(kastenNr):null;
          const manuStorno=manuelle.filter(m=>stornoNr(m.nr));
          const es=pe.filter(e=>e.wi===r.wi&&e.block===r.bi);
          const kost={lohn:0,fuel:0,aus:0};const tage={};
          es.forEach(e=>{const k=isoDay(e.date);
            const T=tage[k]=tage[k]||{ein:0,lohn:0,fuel:0,aus:0};
            T.ein+=G.erloes[e.id]||0;T.lohn+=G.lohnBy[e.id]||0;T.fuel+=G.fuelBy[e.id]||0;T.aus+=kostZ(e);
            kost.lohn+=G.lohnBy[e.id]||0;kost.fuel+=G.fuelBy[e.id]||0;kost.aus+=kostZ(e);});
          const ausT=kost.lohn+kost.fuel+kost.aus;
          const gwB=r.ein-ausT;
          return(<div key={r.wi+"_"+r.bi} className="bst-card">
            <div className="bst-h">
              <span className="b" style={{fontSize:14}}>{r.title}</span>
              <span className="fns">{r.wtag} · {dateLabel(r.von)}–{dateLabel(r.bis)} · {[...r.kunden].join(", ")||"—"} · {anrArr.join(", ")||"ohne A-Nr."} · {(r.net/60).toFixed(1)} h</span>
              <span className="grow"/>
              <span className={"wchip"} style={r.ein>0?{background:"#E9F3EA",color:C.green}:{background:C.amberSoft,color:C.amber}}>
                {r.ein>0?`⬇ ${euro(r.ein)}`:"noch ohne Erlös"}</span>
              <span className="wchip" style={{background:"#EEF1F5",color:C.ink2}}>⬆ {euro(ausT)}</span>
              <span className="wchip" style={gwB>=0?{background:"#E9F3EA",color:C.green}:{background:C.redSoft,color:C.red}}>
                {gwB>=0?"Gewinn":"Verlust"} {euro(gwB)}</span>
            </div>
            {(kastenStorno||manuStorno.length>0)&&<div className="bst-storno">
              ⚠ {kastenStorno
                ?`Rechnung ${kastenNr} ist im Rechnungsausgang STORNIERT (${kastenStorno.status}) — sie darf diesem Chantier nicht mehr zugeordnet sein. Bitte Rechnungs-Nr. ändern oder entfernen.`
                :`${manuStorno.length} manuell erfasste Rechnung(en) sind inzwischen storniert (${manuStorno.map(m=>m.nr).join(", ")}) — bitte prüfen und ändern.`}</div>}
            <div className="table-scroll" style={{margin:"4px 0 2px"}}><table className="tbl bst-days">
              <thead><tr><th>{tt("Tag")}</th><th className="r">⬇ {tt("Einnahmen")}</th><th className="r">{tt("Lohn")}</th><th className="r">{tt("Kraftstoff")}</th><th className="r">{tt("Ausg./Pausch.")}</th><th className="r">+/−</th></tr></thead>
              <tbody>{Object.entries(tage).sort((x,y)=>x[0].localeCompare(y[0])).map(([k,T])=>{const dd=revDate(k);const g=T.ein-T.lohn-T.fuel-T.aus;
                return(<tr key={k}><td className="b">{dd?dd.toLocaleDateString("de-DE",{weekday:"short",day:"2-digit",month:"2-digit"}):k}</td>
                  <td className="r">{T.ein?euro(T.ein):"–"}</td><td className="r">{euro(T.lohn)}</td>
                  <td className="r">{T.fuel?euro(T.fuel):"–"}</td><td className="r">{T.aus?euro(T.aus):"–"}</td>
                  <td className="r"><Neg v={g}/></td></tr>);})}
              </tbody></table></div>
            <div className="bst-r">
              <span className="fns b">1 · Automatisch:</span>
              <span className="fns">Rechnungs-Nr. (Kasten)</span>
              <input className="inp cell" style={{width:130}} defaultValue={kastenNr} placeholder={tt("z. B. 26001")}
                onBlur={e=>{const v=clean(e.target.value);if(v!==kastenNr){setKasten(r,v);toast(v?`Rechnungs-Nr. ${v} am Kasten gespeichert`:"Rechnungs-Nr. entfernt");}}}/>
              {kastenStorno?<span className="wchip red">⚠ Nr. {kastenNr} STORNIERT ({kastenStorno.status}) — bitte ändern</span>
                :reg?<span className="wchip" style={{background:"#E9F3EA",color:C.green}}>
                  ✓ im Register: {euro(reg.eingNetto)} eingegangen{reg.offen>0.005?` · ${euro(reg.offen)} offen`:""} · {reg.status||"—"}</span>
                :kastenNr?<span className="wchip red">Nr. {kastenNr} nicht im Register</span>:null}
              {kastenNr&&<span className="fns lz-edit" style={{display:"inline-flex",alignItems:"center",gap:6,flexWrap:"wrap"}}>
                📅 {tt("Leistungszeitraum")}:
                <input className="inp cell" type="date" style={{width:150}}
                  value={((F.regZeit||{})[kastenNr]&&F.regZeit[kastenNr].von)||(reg&&reg.von?isoDay(new Date(reg.von)):isoDay(r.von))||""}
                  onChange={e=>setFin({...F,regZeit:{...(F.regZeit||{}),[kastenNr]:{...((F.regZeit||{})[kastenNr]||{}),von:e.target.value}}})}/>
                <span>–</span>
                <input className="inp cell" type="date" style={{width:150}}
                  value={((F.regZeit||{})[kastenNr]&&F.regZeit[kastenNr].bis)||(reg&&reg.bis?isoDay(new Date(reg.bis)):isoDay(r.bis))||""}
                  onChange={e=>setFin({...F,regZeit:{...(F.regZeit||{}),[kastenNr]:{...((F.regZeit||{})[kastenNr]||{}),bis:e.target.value}}})}/>
                {(F.regZeit||{})[kastenNr]&&<button className="linkbtn" style={{fontSize:10}} onClick={()=>{const n={...(F.regZeit||{})};delete n[kastenNr];setFin({...F,regZeit:n});}}>{tt("zurücksetzen")}</button>}
              </span>}
              {vorschlaege.slice(0,3).map(v0=>(<button key={v0.nr} className="linkbtn"
                onClick={()=>{setKasten(r,v0.nr);
                  const n=propagateNr(v0.nr,v0.anr,v0.von,v0.bis,r.title);
                  toast(`Rechnung ${v0.nr} zugeordnet${n>0?` — auf ${n+1} Kasten übertragen`:""}`);}}>
                Vorschlag: Nr. {v0.nr} ({euro(v0.eingNetto)}) übernehmen</button>))}
            </div>
            <BstManuell r={r} anrArr={anrArr} F={F} setFin={setFin} toast={toast} propagateNr={propagateNr} stornoNr={stornoNr}/>
            {manuelle.length>0&&<div className="bst-r"><span className="fns">Manuell erfasst:</span>
              {manuelle.map(m=><span key={m.id} className="wchip" style={stornoNr(m.nr)?{background:C.redSoft,color:C.red}:m.bezahlt?{background:"#E9F3EA",color:C.green}:{background:C.amberSoft,color:C.amber}}>
                Nr. {m.nr||"—"} · {euro(m.betrag)} · {stornoNr(m.nr)?"⚠ STORNIERT — ändern":(m.bezahlt?"bezahlt":"offen")}
                <button className="linkbtn" style={{marginLeft:6,fontSize:10}} onClick={()=>setFin({...F,rechnungen:F.rechnungen.map(x=>x.id===m.id?{...x,bezahlt:!x.bezahlt}:x)})}>{m.bezahlt?"→ offen":"→ bezahlt"}</button>
                <button className="edp-del" style={{fontSize:12}} onClick={()=>setFin({...F,rechnungen:F.rechnungen.filter(x=>x.id!==m.id)})}>×</button></span>)}</div>}
          </div>);})}
        {!rowsB.length&&<Empty>Keine Baustellen in dieser Periode.</Empty>}
      </Sec>
      </>);})()}
    {tab==="blick"&&<>
    <div className="kpis big">
      <Kpi l={"Eingegangen (netto) "+label} v={euro(sum.ein)} c={C.green}/>
      <Kpi l={"GEWINN "+label} v={euro(gewinn)} c={gewinn>=0?C.green:C.red}/>
      <Kpi l="Marge" v={sum.ein>0?Math.round(gewinn/sum.ein*100)+" %":"–"} c={gewinn>=0?C.green:C.red}/>
      <Kpi l="Lohn inkl. Zuschläge" v={euro(sum.lohn)}/>
      <Kpi l="Kraftstoff" v={sum.fuel?euro(sum.fuel):"–"} c={C.amber}/>
      <Kpi l="Ausgaben + Pauschalen" v={euro(sum.aus+orphan)} c={C.lilac}/>
      <Kpi l="Netto-Stunden" v={sum.h.toFixed(1)+" h"}/>
    </div>
    {radar.length>0&&<Sec n="!" t="ABWEICHUNGS-RADAR">
      {radar.map((r,i)=><div key={i} className="warnrow" style={{borderLeftColor:r.c}}>{r.t}</div>)}</Sec>}
    <Sec n="↗" t="GEWINN JE WOCHE (Einnahmen − Lohn − Kraftstoff)" sub="Jede Markierung = eine geladene Woche. Grün = eingegangene Einnahmen (bezahlt), Gold = Gewinn der Woche. Werte an der Achse in €; Punkt antippen zeigt den genauen Betrag.">
      <LineChart labels={proWoche.map(w=>w.tag)} fmt={euro}
        series={[{name:"Gewinn",color:C.prim,values:proWoche.map(w=>w.ein-w.lohn-w.fuel)},
                 {name:"Einnahmen",color:C.green,values:proWoche.map(w=>w.ein)}]}/></Sec>
    <Sec n="⬛" t="KOSTEN-STRUKTUR JE WOCHE">
      <StackBars items={proWoche.map(w=>({label:w.tag.slice(0,5),parts:[
        {name:"Lohn",v:w.lohn,color:C.ink2},{name:"Kraftstoff",v:w.fuel,color:C.amber}]}))}/>
      <div className="hint">Ausgaben/Pauschalen sind zeitraumbezogen und erscheinen in den Perioden-Summen (oben) — nicht in der Wochenstruktur.</div></Sec>
    <Sec n="T" t={`PRO TAG · ${label.toUpperCase()}`}>
      <div className="table-scroll"><table className="tbl">
        <thead><tr><th>{tt("Tag")}</th><th className="r">h</th><th className="r">{tt("Einnahmen")}</th><th className="r">{tt("Lohn")}</th><th className="r">{tt("Kraftstoff")}</th><th className="r">{tt("Ausg./Pausch.")}</th><th className="r">{tt("Gewinn")}</th></tr></thead>
        <tbody>{Object.entries(byTag).sort((a,b)=>a[0].localeCompare(b[0])).map(([d,o])=>{const dd=revDate(d);
          return(<tr key={d}><td className="b">{dd?dd.toLocaleDateString("de-DE",{weekday:"short",day:"2-digit",month:"2-digit"}):d}</td>
            <td className="r">{o.h.toFixed(1)}</td><td className="r">{euro(o.ein)}</td><td className="r">{euro(o.lohn)}</td>
            <td className="r">{o.fuel?euro(o.fuel):"–"}</td><td className="r">{o.aus?euro(o.aus):"–"}</td>
            <td className="r"><Neg v={o.gewinn}/></td></tr>);})}
        {orphan>0&&<tr><td colSpan="5" className="fns">nicht zuordenbare Ausgaben</td><td className="r">{euro(orphan)}</td><td className="r"><Neg v={-orphan}/></td></tr>}
        </tbody></table></div>
      {!pe.length&&<Empty>Keine Einsätze im Zeitraum.</Empty>}</Sec>
    </>}
    {tab==="zeit"&&<>
    <Sec n="M" t="MONAT FÜR MONAT" sub={vorjahr?`Vorjahresvergleich aus dem Register (Blatt 2025).`:"Vorjahresdaten erscheinen automatisch, wenn das Register 2025-Rechnungen enthält."}>
      <div className="table-scroll"><table className="tbl">
        <thead><tr><th>{tt("Monat")}</th><th className="r">{tt("Netto-h")}</th><th className="r">{tt("Eingegangen")}</th><th className="r">{tt("Lohn")}</th><th className="r">{tt("Kraftstoff")}</th><th className="r">{tt("Gewinn (operativ)")}</th></tr></thead>
        <tbody>{Object.entries(proMonat).sort((a,b)=>a[0].localeCompare(b[0])).map(([mk,o])=>(
          <tr key={mk} className={mk===selM?"lm-row":""}><td className="b">{monthLabel(mk)}</td>
            <td className="r">{o.h.toFixed(1)}</td><td className="r">{euro(o.ein)}</td>
            <td className="r">{euro(o.lohn)}</td><td className="r">{o.fuel?euro(o.fuel):"–"}</td>
            <td className="r"><Neg v={o.ein-o.lohn-o.fuel}/></td></tr>))}
        </tbody></table></div>
      {vorjahr&&<div className="hint">Vorjahresmonat ({monthLabel(selM).split(" ")[0]} {+selM.slice(0,4)-1}): {euro(vorjahr.ein)} eingegangen · {vorjahr.n} Rechnungen → {sum.ein>=vorjahr.ein?"▲":"▼"} {euro(Math.abs(sum.ein-vorjahr.ein))}.</div>}
    </Sec>
    <Sec n="h" t="NETTO-STUNDEN JE WOCHE" sub="Geleistete Netto-Stunden (ohne Pausen) je geladener Woche — erkennbar, ob Auslastung wächst oder fällt."><LineChart labels={proWoche.map(w=>w.tag)} fmt={(v)=>v.toFixed(1)+" h"}
      series={[{name:"Stunden",color:C.prim,values:proWoche.map(w=>w.h)}]}/></Sec>
    </>}
    {tab==="renta"&&<>
    <Sec n="FN" t={`PRO FUNKTION · ${label.toUpperCase()}`}
      sub={`Selbstkosten €/h = (Lohn + Kraftstoff + Pauschalen + Ausgaben) ÷ Stunden — automatisch. Ziel = Selbstkosten + ${+F.margeZiel||0} % (Marge-Ziel im Tab Daten).`}>
      <TblGeld m={byFn} keyLbl="Funktion" extra={{h:"Selbst €/h → Ziel",f:(k,o)=>{const s=o.h>0?(o.lohn+o.fuel+o.aus)/o.h:0;
        return `${euro(s)} → ${euro(s*(1+(+F.margeZiel||0)/100))}`;}}}/></Sec>
    <Sec n="KD" t={`PRO KUNDE · ${label.toUpperCase()}`} sub="Kunde je Einsatztag aus dem Wochenplan. Anteil = Abhängigkeit vom Kunden.">
      <TblGeld m={byKunde} keyLbl="Kunde" extra={{h:"Anteil",f:(k,o)=>sum.ein>0?Math.round(o.ein/sum.ein*100)+" %":"–"}}/></Sec>
    <Sec n="BST" t={`PRO BAUSTELLE · ${label.toUpperCase()}`}>
      <TblGeld m={byBst} keyLbl="Baustelle"/></Sec>
    <Sec n="MA" t={`PRO MITARBEITER · ${label.toUpperCase()}`}>
      <TblGeld m={byMA} keyLbl="Mitarbeiter"/></Sec>
    <Sec n="✕" t={`WAS KOSTEN DIE STATUS? · ${label.toUpperCase()}`}>
      {(()=>{const bez=G.all.filter(e=>e.date&&e.status==="Ausfallschicht bezahlt"&&(mode==="monat"?monthKey(e.date)===selM:data.weeks[e.wi]?.tag===selW));
        const storno=G.all.filter(e=>e.date&&(e.status==="Storniert"||e.status==="Ausfallschicht unbezahlt")&&(mode==="monat"?monthKey(e.date)===selM:data.weeks[e.wi]?.tag===selW));
        const bezEur=bez.reduce((s,e)=>s+(G.lohnBy[e.id]||0),0);
        return(<div>
          <div className="drow"><span className="grow b">Bezahlte Ausfälle</span><span>{bez.length} Einsätze</span><span className="b">{euro(bezEur)}</span></div>
          <div className="drow"><span className="grow b">Storniert / unbezahlt (entgangene Arbeit)</span><span>{storno.length} Einsätze</span><span className="fns">{fmtH(storno.reduce((s,e)=>s+e.net,0))} h</span></div>
        </div>);})()}</Sec>
    </>}
    {tab==="bericht"&&<>
    <Sec n="📄" t={`MONATSBERICHT ${monthLabel(selM).toUpperCase()}`} sub="Automatisch formuliert aus den Zahlen — kopieren, drucken oder an die Chefin senden.">
      <pre className="wa-msg" style={{whiteSpace:"pre-wrap"}}>{bericht}</pre>
      <div className="rowbtns" style={{marginTop:10}}>
        <button className="btn-dark" onClick={copyB}>{tt("Kopieren")}</button>
        <button className="btn-ghost" onClick={()=>window.print()}>{I.print}<span>Drucken</span></button>
        <a className="btn-wa" href={waLink(normTel(sd.chefTel||""),bericht)} target="_blank" rel="noreferrer">{I.send}<span>WhatsApp an Chefin</span></a>
        <button className="btn-ghost" onClick={csv}>CSV (alle Ebenen)</button></div></Sec>
    </>}
    {tab==="daten"&&<>
    <Sec n="🗄" t="RECHNUNGSAUSGANG — STILLE DATENBANK"
      sub={`Nur eine Hilfe, keine Ansicht: Diese Datenbank zeigt nichts von selbst an. Sie antwortet ausschließlich, wenn an einer Baustelle eine gültige Rechnungs-Nr. steht — dann liefert sie automatisch die Beträge (Eingegangenes Brutto × Netto ÷ Brutto). Immer die aktuelle Version hochladen — sie ersetzt die alte.${rechnreg&&rechnreg.stand?` · Stand: ${new Date(rechnreg.stand).toLocaleString("de-DE")} · ${(rechnreg.rows||[]).length} Zeilen geladen`:" · Noch keine Datenbank geladen."}`}>
      <label className="btn-dark filebtn" style={{maxWidth:360}}>{I.excel}<span>Rechnungsausgang (.xlsx) wählen</span>
        <input type="file" accept=".xlsx" style={{display:"none"}} onChange={upReg}/></label>
      {((rechnreg&&rechnreg.rows&&rechnreg.rows.length)||(rechnreg&&rechnreg.stand))&&<button className="btn-ghost" style={{marginLeft:10,color:C.red}} onClick={()=>{if(confirm("Rechnungsausgang-Datenbank entfernen? Die Beträge werden dann nicht mehr automatisch geliefert."))setRechnreg({stand:"",rows:[]});}}>🗑 Entfernen</button>}
    </Sec>
    <Sec n="Σ" t="KOSTENMODELL — PAUSCHALEN JE FUNKTION"
      sub="Ausbildung, PSA/Kleidung, Verpflegung, Fahrzeug (Leasing/Versicherung/Steuer), … als Pauschale. Umlage automatisch auf die Einsätze. Reale Ausgaben derselben Kategorie zählen NICHT doppelt — sie laufen in den Deckungs-Vergleich unten.">
      <div className="fin-form">
        <select className="inp" value={nk.kat} onChange={e=>setNk({...nk,kat:e.target.value})}>{KM_KAT.map(k=><option key={k}>{k}</option>)}</select>
        <select className="inp" value={nk.funktion} onChange={e=>setNk({...nk,funktion:e.target.value})}>
          <option value="">{tt("alle Funktionen")}</option>{FUNKTIONEN.map(f=><option key={f}>{f}</option>)}</select>
        <input className="inp" type="number" placeholder={tt("Betrag €")} value={nk.betrag} onChange={e=>setNk({...nk,betrag:e.target.value})}/>
        <select className="inp" value={nk.einheit} onChange={e=>setNk({...nk,einheit:e.target.value})}>
          {Object.entries(KM_EINHEIT).map(([k,l])=><option key={k} value={k}>{l}</option>)}</select>
        <button className="btn-prim" style={{width:"auto"}} onClick={addK}>{tt("+ Pauschale")}</button></div>
      {(F.kostenmodell||[]).length?F.kostenmodell.map(km=>{
        const z=KM.zeilen.find(x=>x.id===km.id);
        const istA=ausGedeckt.filter(a=>a.typ===km.kat&&(!km.funktion||a.funktion===km.funktion)).reduce((s,a)=>s+a.eff,0);
        return(<div key={km.id} className="drow"><span className="b w150">{km.kat}</span>
          <span className="fns">{km.funktion||"alle Funktionen"}</span>
          <span className="mono">{euro(km.betrag)} · {KM_EINHEIT[km.einheit]}</span>
          <span className="grow"/>
          <span className="fns">{label}: eingerechnet {z?euro(z.soll):"–"}{istA?` · Ist ${euro(istA)}`:""}</span>
          {z&&istA>z.soll*1.2&&<span className="wchip red">zu niedrig</span>}
          <button className="edp-del" onClick={()=>setFin({...F,kostenmodell:F.kostenmodell.filter(x=>x.id!==km.id)})}>×</button></div>);})
        :<Empty>Noch keine Pauschalen — z. B. „PSA/Kleidung · 100 SiPO · 35 € · €/Monat je MA“.</Empty>}
    </Sec>
    <Sec n="−€" t="AUSGABEN (real)" sub="Kategorien mit Pauschale zählen nicht doppelt — sie speisen den Deckungs-Vergleich. Monatlich oder einmalig (auch zukünftig = geplant).">
      <div className="fin-form">
        <select className="inp" value={na.typ} onChange={e=>setNa({...na,typ:e.target.value})}>
          {[...new Set([...KM_KAT,...AUSGABE_TYPEN])].map(t=><option key={t}>{t}</option>)}</select>
        <input className="inp" type="number" placeholder={tt("Betrag €")} value={na.betrag} onChange={e=>setNa({...na,betrag:e.target.value})}/>
        <input className="inp" type="date" value={na.datum} onChange={e=>setNa({...na,datum:e.target.value})}/>
        <label className="chk"><input type="checkbox" checked={na.monatlich} onChange={e=>setNa({...na,monatlich:e.target.checked})}/>monatlich</label>
        <select className="inp" value={na.funktion} onChange={e=>setNa({...na,funktion:e.target.value})}>
          <option value="">{tt("— Funktion —")}</option>{FUNKTIONEN.map(f=><option key={f}>{f}</option>)}</select>
        <input className="inp" list="fin-bst3" placeholder={tt("Baustelle (optional)")} value={na.baustelle} onChange={e=>setNa({...na,baustelle:e.target.value})}/>
        <datalist id="fin-bst3">{baustellen.map(b=><option key={b} value={b}/>)}</datalist>
        <input className="inp" placeholder={tt("Notiz")} value={na.notiz} onChange={e=>setNa({...na,notiz:e.target.value})}/>
        <button className="btn-prim" style={{width:"auto"}} onClick={addA}>{tt("+ Ausgabe")}</button></div>
      {F.ausgaben.length?F.ausgaben.slice().sort((a,b)=>String(b.datum).localeCompare(String(a.datum))).map(a=>(
        <div key={a.id} className="drow"><span className="mono">{a.monatlich?"monatlich":a.datum}</span>
          <span className="b w150">{a.typ}</span>
          <span className="fns">{a.funktion||""}{a.funktion&&a.baustelle?" · ":""}{a.baustelle||""}</span>
          {gedeckt(a)&&<span className="wchip" style={{background:"#E9F3EA",color:C.green}}>→ Deckungs-Vergleich</span>}
          <span className="grow fns">{a.notiz}</span><span className="b">{euro(a.betrag)}</span>
          <button className="edp-del" onClick={()=>setFin({...F,ausgaben:F.ausgaben.filter(x=>x.id!==a.id)})}>×</button></div>))
        :<Empty>Noch keine Ausgaben erfasst.</Empty>}
      <div className="fin-form" style={{marginTop:10}}>
        <label className="lbl" style={{margin:0}}>Marge-Ziel %<input className="inp" type="number" style={{width:90}} value={F.margeZiel??20}
          onChange={e=>setFin({...F,margeZiel:e.target.value===""?"":+e.target.value})}/></label>
        <label className="lbl" style={{margin:0}}>Szenario Kraftstoffpreis €/l<input className="inp" type="number" step="0.05" style={{width:120}}
          placeholder={String(sd.preis)} value={scen} onChange={e=>setScen(e.target.value)}/></label>
      </div>
    </Sec>
    </>}
  </div>);
}

// ---------- STAMMDATEN (+ Zugriff/Rollen · Stundenlöhne je MA/Funktion) ----------
function ZertPflege({sd,qualis,setQualis,toast}){
  const[maId,setMaId]=useState(sd.mitarbeiter[0]?.id||"");
  const[n,setN]=useState("");const[abl,setAbl]=useState("");const[f,setF]=useState(null);
  const list=(qualis||[]).filter(q=>q.maId===maId).sort((a,b)=>String(a.ablauf||"9999").localeCompare(String(b.ablauf||"9999")));
  const add=async()=>{const nn=clean(n);if(!nn)return toast(tt("Bezeichnung angeben"),"warn");
    try{let fileId,fname;
      if(f){const pf=await prepFile(f,1400);fileId=uid();await saveFile(fileId,pf);fname=pf.name;}
      setQualis([...(qualis||[]),{id:uid(),maId,name:nn,ablauf:abl||"",fileId,fname,von:"Disposition"}]);
      setN("");setAbl("");setF(null);toast(tt("Nachweis gespeichert"));}
    catch(err){toast(err.message,"err");}};
  return(<div>
    <div className="fin-form">
      <select className="inp" value={maId} onChange={e=>setMaId(e.target.value)}>
        {sd.mitarbeiter.map(m=><option key={m.id} value={m.id}>{m.name}</option>)}</select>
      <input className="inp" placeholder={tt("Bezeichnung (z. B. Sehtest G25, ärztliches Attest …)")} value={n} onChange={e=>setN(e.target.value)}/>
      <input className="inp" type="date" title={tt("Ablaufdatum")} value={abl} onChange={e=>setAbl(e.target.value)}/>
      <label className="btn-ghost filebtn">{I.doc}<span>{f?.name||tt("Datei (optional)")}</span>
        <input type="file" accept="image/*,application/pdf" style={{display:"none"}} onChange={e=>setF(e.target.files?.[0]||null)}/></label>{f&&<button type="button" className="linkbtn" style={{color:C.red}} onClick={()=>setF(null)}>✕</button>}
      <button className="btn-prim" style={{width:"auto"}} onClick={add}>{tt("Speichern")}</button></div>
    {list.length?list.map(q=>{const dl=q.ablauf?Math.floor((revDate(q.ablauf)-today0())/86400000):null;
      return(<div key={q.id} className="drow"><span className="b w150">{q.name}</span>
        <span className="mono">{q.ablauf||tt("ohne Ablauf")}</span>
        {dl!=null&&dl<30&&<span className={"wchip "+(dl<0?"red":"amber")}>{dl<0?tt("abgelaufen"):`${tt("noch")} ${dl} ${tt("Tage")}`}</span>}
        {q.fileId&&<button className="linkbtn" onClick={async()=>{const ff=await getFile(q.fileId);
          if(!ff)return toast(tt("Datei nicht gefunden"),"err");downloadDataUrl(ff.name||q.name,ff.data);}}>{tt("ansehen")}</button>}
        <span className="grow"/><span className="fns">{q.von||""}</span>
        <button className="edp-del" onClick={()=>setQualis((qualis||[]).filter(x=>x.id!==q.id))}>×</button></div>);})
      :<Empty>Noch keine Nachweise für diese Person.</Empty>}
  </div>);}
// Simulation de la gestion des comptes en mode DÉMO (aucun vrai compte / e-mail)
let DEMO_KONTEN=null;
async function demoAdmin(body,sd){
  if(DEMO_KONTEN===null){
    const mas=(sd?.mitarbeiter||[]);
    DEMO_KONTEN=mas.slice(0,2).map((m,i)=>({id:"dk-"+m.id,email:m.email||slug(m.name)+"@josan.app",role:"mitarbeiter",drole:null,mitarbeiter_id:m.id,aktiv:true,confirmed:i===0,created_at:""}));
    DEMO_KONTEN.push({id:"dk-el",email:"einsatzleitung@josan.app",role:"disposition",drole:"einsatzleiter",aktiv:true,confirmed:true,created_at:""});
  }
  const a=body.action;
  if(a==="list")return{profiles:DEMO_KONTEN.slice()};
  if(a==="invite"){DEMO_KONTEN=[...DEMO_KONTEN,{id:"dk-"+uid(),email:body.email,role:body.role,drole:body.drole||null,mitarbeiter_id:body.mitarbeiter_id||null,aktiv:true,confirmed:false,created_at:""}];return{ok:true};}
  if(a==="setRole"){DEMO_KONTEN=DEMO_KONTEN.map(p=>p.id===body.userId?{...p,role:"disposition",drole:body.drole}:p);return{ok:true};}
  if(a==="setActive"){DEMO_KONTEN=DEMO_KONTEN.map(p=>p.id===body.userId?{...p,aktiv:!!body.aktiv}:p);return{ok:true};}
  if(a==="delete"){DEMO_KONTEN=DEMO_KONTEN.filter(p=>p.id!==body.userId);return{ok:true};}
  return{ok:true};
}
// ================================================================
// MEIN KONTO (Disposition) — persönlicher Zugang + Passwort + Team-Rollen
// Ein Bereich wie das „Profil" beim Mitarbeiter. Jeder sieht seinen Zugang;
// Master/Chefin vergeben & ändern hier die Rollen des Dispositions-Teams.
// ================================================================
function KontoView({account,drole,data,toast,demoOn,dispoProfiles,setDispoProfiles}){
  const isAdmin=drole==="master"||drole==="chefin";
  const sd=data?.stammdaten;
  const[pwOpen,setPwOpen]=useState(false);
  // Infos perso de l'accès connecté (nom, tél, anniversaire, photo) — partagées au sein de la Dispo
  const em=emLow(account?.email);
  const myProfile=(dispoProfiles||{})[em]||{};
  const[pName,setPName]=useState(myProfile.name||"");
  const[pTel,setPTel]=useState(myProfile.tel||"");
  const[pGeb,setPGeb]=useState(myProfile.geburtstag||"");
  const[bump,setBump]=useState(0);
  useEffect(()=>{const mp=(dispoProfiles||{})[em]||{};setPName(mp.name||"");setPTel(mp.tel||"");setPGeb(mp.geburtstag||"");
    /* eslint-disable-next-line */},[em]);
  const saveInfo=()=>{if(!em){toast&&toast(tt("Kein Konto"),"warn");return;}
    setDispoProfiles&&setDispoProfiles({...(dispoProfiles||{}),[em]:{...(dispoProfiles||{})[em],email:account?.email,drole,name:pName.trim(),tel:pTel.trim(),geburtstag:pGeb}});
    toast&&toast(tt("Gespeichert"));};
  const upFoto=async(e)=>{const f=e.target.files?.[0];if(!f)return;
    try{const d=await compressImage(f,256,0.85);await sSet("foto:"+dpAvatarId(em),d);FOTO[dpAvatarId(em)]=d;setBump(b=>b+1);toast&&toast(tt("Profilfoto gespeichert"));}
    catch(_){toast&&toast(tt("Foto konnte nicht verarbeitet werden"),"err");}e.target.value="";};
  const delFoto=async()=>{await sSet("foto:"+dpAvatarId(em),null);delete FOTO[dpAvatarId(em)];setBump(b=>b+1);toast&&toast(tt("Profilfoto entfernt"));};
  const[konten,setKonten]=useState(null);   // liste des comptes ; null = pas encore chargé
  const[busyK,setBusyK]=useState("");
  const[nrEmail,setNrEmail]=useState("");const[nrRole,setNrRole]=useState("einsatzleiter");
  const callAdmin=async(body)=>{
    if(demoOn)return demoAdmin(body,sd);
    const{data:d,error}=await supabase.functions.invoke("admin-accounts",{body});
    if(error){let msg=error.message||"Serverfehler";
      try{const b=await error.context.json();if(b&&b.error)msg=b.error;}catch(_){}
      throw new Error(msg);}
    if(d&&d.error)throw new Error(d.error);return d;};
  const loadKonten=async()=>{try{const d=await callAdmin({action:"list"});setKonten(d.profiles||[]);}catch(e){setKonten([]);toast&&toast(e.message,"warn");}};
  useEffect(()=>{if(isAdmin)loadKonten();/* eslint-disable-next-line */},[]);
  const roleKonten=(konten||[]).filter(p=>p.role==="disposition");
  const mine=(p)=>!!(account?.email&&p.email&&p.email.toLowerCase()===account.email.toLowerCase());
  const inviteRole=async()=>{if(!nrEmail)return toast&&toast("E-Mail eingeben","warn");
    setBusyK("role");try{await callAdmin({action:"invite",email:nrEmail.trim(),role:"disposition",drole:nrRole,redirectTo:location.origin});
      toast&&toast(tt("Einladung gesendet"));setNrEmail("");await loadKonten();}catch(e){toast&&toast(e.message,"warn");}setBusyK("");};
  const changeRole=async(p,newRole)=>{if(!newRole||newRole===p.drole)return;
    setBusyK(p.id);try{await callAdmin({action:"setRole",userId:p.id,drole:newRole});
      toast&&toast(tt("Rolle geändert"));await loadKonten();}catch(e){toast&&toast(e.message,"warn");}setBusyK("");};
  const toggleActive=async(p)=>{setBusyK(p.id);try{await callAdmin({action:"setActive",userId:p.id,aktiv:p.aktiv===false});await loadKonten();}catch(e){toast&&toast(e.message,"warn");}setBusyK("");};
  const deleteAcc=async(p)=>{if(!p||!p.id||mine(p))return;
    if(!confirm(tt("Diesen Zugang endgültig löschen? Die Person kann sich danach nicht mehr anmelden.")))return;
    setBusyK(p.id);try{await callAdmin({action:"delete",userId:p.id});toast&&toast(tt("Zugang gelöscht"));await loadKonten();}catch(e){toast&&toast(e.message,"warn");}setBusyK("");};
  const resetPw=async(acc)=>{if(!acc||!acc.id){toast&&toast("Noch kein Konto — zuerst einladen.","warn");return;}
    const temp="J"+Math.random().toString(36).slice(2,8)+Math.floor(10+Math.random()*89);
    setBusyK(acc.email);
    try{await callAdmin({action:"resetPassword",userId:acc.id,newPassword:temp});
      alert(`Neues Passwort für ${acc.email}:\n\n   ${temp}\n\nBitte der Person mitteilen. Sie kann es danach unter „Mein Konto → Passwort ändern" selbst ändern.`);}
    catch(e){toast&&toast(e.message,"warn");}setBusyK("");};
  const openPw=()=>setPwOpen(true);

  return(<div>
    <Sec n={DROLE_IC[drole]||"🔑"} t={tt("Mein Zugang")}
      sub="Deine Infos sehen deine Kolleginnen und Kollegen der Disposition im Showroom und in Nachrichten. Die Rolle wird von Administrator/Geschäftsführung vergeben.">
      <div style={{display:"flex",gap:18,flexWrap:"wrap",alignItems:"flex-start"}}>
        <div style={{textAlign:"center"}} key={bump}>
          <Avatar id={dpAvatarId(em)} name={pName||DROLE_LABEL[drole]||"?"} size={84}/>
          <div className="rowbtns" style={{justifyContent:"center",marginTop:8}}>
            <label className="btn-ghost filebtn sm">{I.camera}<span>{tt("Foto")}</span>
              <input type="file" accept="image/*" style={{display:"none"}} onChange={upFoto}/></label></div>
          {FOTO[dpAvatarId(em)]&&<button className="linkbtn" style={{color:C.red}} onClick={delFoto}>🗑 {tt("entfernen")}</button>}
        </div>
        <div style={{flex:"1 1 260px",display:"flex",flexDirection:"column",gap:10,minWidth:220}}>
          <label className="lbl" style={{margin:0}}>{tt("Name")}<input className="inp" value={pName} onChange={e=>setPName(e.target.value)} placeholder={tt("Vor- und Nachname")}/></label>
          <div style={{display:"flex",gap:10,flexWrap:"wrap"}}>
            <label className="lbl" style={{flex:"1 1 130px",margin:0}}>{tt("Telefon")}<input className="inp" value={pTel} onChange={e=>setPTel(e.target.value)} placeholder="+49 …"/></label>
            <label className="lbl" style={{flex:"1 1 130px",margin:0}}>{tt("Geburtstag")}<input className="inp" type="date" value={pGeb} onChange={e=>setPGeb(e.target.value)}/></label>
          </div>
          <div style={{display:"flex",alignItems:"center",gap:12,flexWrap:"wrap"}}>
            <span className="role-chip" style={{margin:0}}>{DROLE_IC[drole]||"🔑"} {tt(DROLE_LABEL[drole]||"Master")}</span>
            <span style={{color:C.slate,fontSize:13,wordBreak:"break-all"}}>{account?.email||(demoOn?"demo@josan.app":"—")}</span>
          </div>
          <div className="rowbtns" style={{marginTop:2}}>
            <button className="btn-prim" style={{width:"auto"}} onClick={saveInfo}>{tt("Speichern")}</button>
            <button className="btn-ghost" style={{width:"auto"}} onClick={openPw}>🔑 {tt("Passwort ändern")}</button></div>
        </div>
      </div>
    </Sec>

    {isAdmin&&<Sec n="🔐" t="TEAM & ROLLEN"
      sub="Zugänge der Disposition: neue Rolle per E-Mail einladen, die Rolle eines bestehenden Zugangs ändern, Passwort zurücksetzen oder Zugang deaktivieren. Zugang nur auf Einladung — niemand kann sich selbst registrieren.">
      <div className="rowbtns" style={{alignItems:"flex-end",flexWrap:"wrap",gap:10}}>
        <label className="lbl" style={{flex:"1 1 200px",margin:0}}>E-Mail<input className="inp" type="email" value={nrEmail} placeholder="name@…" onChange={e=>setNrEmail(e.target.value)}/></label>
        <label className="lbl" style={{flex:"0 1 210px",margin:0}}>{tt("Rolle")}<select className="inp" value={nrRole} onChange={e=>setNrRole(e.target.value)}>
          {["master",...DROLE_ORDER].map(k=><option key={k} value={k}>{tt(DROLE_LABEL[k])}</option>)}</select></label>
        <button className="btn-prim" style={{width:"auto"}} disabled={busyK==="role"} onClick={inviteRole}>{busyK==="role"?"…":tt("Einladen")}</button>
      </div>
      {konten===null?<div className="hint" style={{marginTop:10}}>Lädt …</div>:
        <div className="table-scroll" style={{marginTop:12}}><table className="tbl">
          <thead><tr><th>E-Mail</th><th>{tt("Rolle")}</th><th>Status</th><th/></tr></thead>
          <tbody>{roleKonten.length?roleKonten.map(p=>(<tr key={p.id}>
            <td>{p.email}{mine(p)&&<span className="hint" style={{marginLeft:6}}>({tt("du")})</span>}</td>
            <td><select className="inp cell" value={p.drole||"einsatzleiter"} disabled={mine(p)||busyK===p.id}
              onChange={e=>changeRole(p,e.target.value)} title={mine(p)?tt("Die eigene Rolle kann nicht geändert werden"):tt("Rolle zuweisen")}>
              {["master",...DROLE_ORDER].map(k=><option key={k} value={k}>{tt(DROLE_LABEL[k])}</option>)}</select></td>
            <td>{p.aktiv===false?"⛔ Deaktiviert":p.confirmed?"✓ Aktiv":"⏳ Eingeladen"}</td>
            <td style={{whiteSpace:"nowrap"}}>
              <button className="linkbtn" disabled={busyK===p.email} onClick={()=>resetPw(p)}>Reset</button>
              {!mine(p)&&<button className="linkbtn" disabled={busyK===p.id} onClick={()=>toggleActive(p)} style={{marginLeft:10}}>{p.aktiv===false?tt("Aktivieren"):tt("Deaktivieren")}</button>}
              {!mine(p)&&<button className="linkbtn del" style={{color:C.red,marginLeft:10}} disabled={busyK===p.id} onClick={()=>deleteAcc(p)}>{tt("Löschen")}</button>}
            </td></tr>)):
            <tr><td colSpan={4} className="hint">Noch keine Rollen-Zugänge.</td></tr>}</tbody></table></div>}
      <div className="hint" style={{marginTop:8}}>Die Rolle wird sofort gespeichert. Die Person sieht die neue Rolle beim nächsten Öffnen der App.</div>
    </Sec>}

    {pwOpen&&<PasswordModal onClose={()=>setPwOpen(false)} toast={toast} demo={demoOn}/>}
  </div>);
}
// ================================================================
// SHOWROOM (Disposition) — EINE Verfassen-Box mit Empfängerauswahl:
// ans ganze Team (öffentlich) ODER privat an Personen und/oder Funktionen (+CC).
// Darunter: öffentlicher Team-Feed (angepinnt + Antworten) und privater Posteingang.
// ================================================================
function ShowroomView({account,drole,toast,dispoProfiles,dispoMsgs,setDispoMsgs,showroom,setShowroom}){
  const isAdmin=drole==="master"||drole==="chefin";
  const me=emLow(account?.email);
  const meName=dispoName(account?.email,dispoProfiles,null);
  const roster=Object.values(dispoProfiles||{}).filter(p=>p&&p.email&&emLow(p.email)!==me);
  const roles=[...new Set(roster.map(p=>p.drole).filter(Boolean))];   // im Team vorhandene Funktionen
  const nameOf=(e)=>dispoName(e,dispoProfiles,null);
  const emailsOfRole=(r)=>roster.filter(p=>p.drole===r).map(p=>emLow(p.email));
  const[view,setView]=useState("feed");                 // feed (öffentlich) | privat
  const unreadDM=(dispoMsgs||[]).filter(m=>emLow(m.from)!==me&&[...(m.to||[]),...(m.cc||[])].map(emLow).includes(me)&&!(m.readBy||[]).map(emLow).includes(me)).length;

  // -------- Verfassen : Empfänger = ganzes Team ODER Personen/Funktionen (privat) --------
  const[team,setTeam]=useState(true);
  const[toPeople,setToPeople]=useState([]);const[toRoles,setToRoles]=useState([]);const[cc,setCc]=useState([]);
  const[txt,setTxt]=useState("");
  const tog=(setter,list,v)=>setter(list.includes(v)?list.filter(x=>x!==v):[...list,v]);
  const resolveTo=()=>{const s=new Set(toPeople);toRoles.forEach(r=>emailsOfRole(r).forEach(e=>s.add(e)));return [...s];};
  const send=()=>{const t=txt.trim();if(!t)return toast&&toast(tt("Nachricht eingeben"),"warn");
    if(!me)return toast&&toast(tt("Kein Konto"),"warn");
    if(team){setShowroom([...(showroom||[]),{id:uid(),from:account.email,fromName:meName,drole,text:t,ts:new Date().toISOString(),pinned:false,replies:[]}]);
      setTxt("");toast&&toast(tt("An das Team gesendet"));setView("feed");return;}
    const tos=resolveTo();if(!tos.length)return toast&&toast(tt("Empfänger wählen"),"warn");
    setDispoMsgs([...(dispoMsgs||[]),{id:uid(),from:account.email,fromName:meName,to:tos,cc:cc.filter(e=>!tos.includes(e)),text:t,ts:new Date().toISOString(),readBy:[me]}]);
    setTxt("");setToPeople([]);setToRoles([]);setCc([]);toast&&toast(tt("Private Nachricht gesendet"));setView("privat");};
  const recipientCount=team?0:resolveTo().length;

  // -------- Feed (öffentlich) : anpinnen + antworten --------
  const[replyOpen,setReplyOpen]=useState(null);const[replyTxt,setReplyTxt]=useState("");
  const addReply=(pid)=>{const t=replyTxt.trim();if(!t)return;
    setShowroom((showroom||[]).map(p=>p.id===pid?{...p,replies:[...(p.replies||[]),{id:uid(),from:account.email,fromName:meName,text:t,ts:new Date().toISOString()}]}:p));setReplyTxt("");setReplyOpen(null);};
  const togglePin=(pid)=>setShowroom((showroom||[]).map(p=>p.id===pid?{...p,pinned:!p.pinned}:p));
  const delPost=(pid)=>{if(confirm(tt("Beitrag wirklich löschen?")))setShowroom((showroom||[]).filter(p=>p.id!==pid));};
  const canManage=(p)=>isAdmin||emLow(p.from)===me;
  const clearFeed=()=>{if(confirm(tt("Alle nicht angepinnten Beiträge im Team-Feed löschen? Angepinnte Mitteilungen bleiben erhalten.")))
    setShowroom((showroom||[]).filter(p=>p.pinned));};
  const feed=[...(showroom||[])].sort((a,b)=>String(b.ts).localeCompare(String(a.ts)));
  const pinned=feed.filter(p=>p.pinned);
  const hasUnpinned=feed.some(p=>!p.pinned);
  const PostCard=(p)=>(<div key={p.id} style={{display:"flex",gap:10,alignItems:"flex-start",padding:"12px 0",borderTop:`1px solid ${C.line}`}}>
    <Avatar id={dpAvatarId(p.from)} name={p.fromName} size={36}/>
    <div style={{flex:1,minWidth:0}}>
      <div style={{display:"flex",alignItems:"baseline",gap:8,flexWrap:"wrap"}}>
        <b style={{fontSize:13.5}}>{p.fromName||p.from}</b>
        {p.drole&&<span style={{fontSize:10.5,color:C.slate}}>{DROLE_IC[p.drole]||""} {tt(DROLE_LABEL[p.drole]||"")}</span>}
        <span style={{fontSize:11,color:C.slate,marginLeft:"auto"}}>{tsLabel(p.ts)}{p.pinned?" · 📌":""}</span></div>
      <div style={{whiteSpace:"pre-wrap",fontSize:14,lineHeight:1.5,marginTop:3}}>{p.text}</div>
      <div className="msg-editbar" style={{marginTop:6}}>
        <button className="linkbtn" onClick={()=>{setReplyOpen(replyOpen===p.id?null:p.id);setReplyTxt("");}}>{tt("Antworten")}</button>
        {canManage(p)&&<button className="linkbtn" onClick={()=>togglePin(p.id)}>{p.pinned?tt("Lösen"):tt("Anpinnen")}</button>}
        {canManage(p)&&<button className="linkbtn del" style={{color:C.red}} onClick={()=>delPost(p.id)}>{tt("Löschen")}</button>}</div>
      {(p.replies||[]).length>0&&<div style={{marginTop:8,paddingLeft:12,borderLeft:"2px solid rgba(120,132,150,.25)",display:"flex",flexDirection:"column",gap:8}}>
        {p.replies.map(r=>(<div key={r.id} style={{display:"flex",gap:8,alignItems:"flex-start"}}>
          <Avatar id={dpAvatarId(r.from)} name={r.fromName} size={26}/>
          <div style={{flex:1,minWidth:0}}><div style={{display:"flex",gap:6,alignItems:"baseline",flexWrap:"wrap"}}><b style={{fontSize:12.5}}>{r.fromName||r.from}</b><span style={{fontSize:10.5,color:C.slate}}>{tsLabel(r.ts)}</span></div>
            <div style={{whiteSpace:"pre-wrap",fontSize:13.5,lineHeight:1.45}}>{r.text}</div></div></div>))}</div>}
      {replyOpen===p.id&&<div className="chat-send-row" style={{marginTop:8}}>
        <input className="inp" placeholder={tt("Antwort schreiben …")} value={replyTxt} onChange={e=>setReplyTxt(e.target.value)} onKeyDown={e=>e.key==="Enter"&&addReply(p.id)}/>
        <button className="btn-prim sendbtn" style={{width:"auto"}} onClick={()=>addReply(p.id)}>{tt("Senden")}</button></div>}
    </div></div>);

  // -------- Privat : Posteingang + als gelesen markieren --------
  const inbox=(dispoMsgs||[]).filter(m=>{const all=[emLow(m.from),...(m.to||[]).map(emLow),...(m.cc||[]).map(emLow)];return all.includes(me);}).sort((a,b)=>String(b.ts).localeCompare(String(a.ts)));
  useEffect(()=>{if(view!=="privat")return;
    const upd=(dispoMsgs||[]).map(m=>{const rcpt=[...(m.to||[]),...(m.cc||[])].map(emLow);
      return(emLow(m.from)!==me&&rcpt.includes(me)&&!(m.readBy||[]).map(emLow).includes(me))?{...m,readBy:[...(m.readBy||[]),me]}:m;});
    if(upd.some((m,i)=>m!==(dispoMsgs||[])[i]))setDispoMsgs(upd);
  /* eslint-disable-next-line */},[view]);

  const ChipPerson=(p,list,setter)=>{const e=emLow(p.email);const dis=setter===setCc&&toPeople.includes(e);
    return(<button key={e} disabled={dis} className={"chip-pick"+(list.includes(e)?" on":"")} onClick={()=>tog(setter,list,e)}>
      <Avatar id={dpAvatarId(e)} name={nameOf(p.email)} size={20}/> {nameOf(p.email)}</button>);};

  return(<div>
    <Sec n="✍️" t="NEUE NACHRICHT" sub="Schreib dem ganzen Team (öffentlicher Showroom) oder privat an bestimmte Personen und/oder Funktionen — mit optionaler Kopie.">
      <div style={{display:"flex",gap:8,marginBottom:12,flexWrap:"wrap"}}>
        <button className={"chip-pick"+(team?" on":"")} onClick={()=>setTeam(true)}>🌐 {tt("Ganzes Team")}</button>
        <button className={"chip-pick"+(!team?" on":"")} onClick={()=>setTeam(false)}>🔒 {tt("Privat auswählen")}</button>
      </div>
      {!team&&(roster.length===0
        ?<div className="hint" style={{marginBottom:10}}>Noch keine weiteren Dispositions-Zugänge angemeldet. Sobald sich Kolleginnen/Kollegen einmal anmelden, erscheinen sie hier.</div>
        :<div style={{marginBottom:10}}>
          <div className="lbl" style={{marginBottom:4}}>{tt("An")} — {tt("Personen")}</div>
          <div style={{display:"flex",flexWrap:"wrap",gap:8,marginBottom:10}}>{roster.map(p=>ChipPerson(p,toPeople,setToPeople))}</div>
          {roles.length>0&&<><div className="lbl" style={{marginBottom:4}}>{tt("An")} — {tt("Funktionen")}</div>
          <div style={{display:"flex",flexWrap:"wrap",gap:8,marginBottom:10}}>
            {roles.map(r=><button key={r} className={"chip-pick"+(toRoles.includes(r)?" on":"")} onClick={()=>tog(setToRoles,toRoles,r)}>{DROLE_IC[r]||"•"} {tt(DROLE_LABEL[r]||r)}</button>)}</div></>}
          <div className="lbl" style={{marginBottom:4}}>{tt("Kopie (CC)")}</div>
          <div style={{display:"flex",flexWrap:"wrap",gap:8}}>{roster.map(p=>ChipPerson(p,cc,setCc))}</div>
        </div>)}
      <textarea className="inp chat-ta" placeholder={team?tt("Nachricht an das ganze Team …"):tt("Private Nachricht …")} value={txt} onChange={e=>setTxt(e.target.value)}/>
      <div className="rowbtns" style={{marginTop:8,alignItems:"center"}}>
        <button className="btn-prim" style={{width:"auto"}} onClick={send}>{team?"📢 "+tt("An das Team senden"):"🔒 "+tt("Privat senden")}</button>
        {!team&&recipientCount>0&&<span className="hint" style={{margin:0}}>{recipientCount} {tt("Empfänger")}</span>}</div>
    </Sec>

    <div className="seg2" style={{margin:"4px 0 14px"}}>
      <button className={view==="feed"?"on":""} onClick={()=>setView("feed")}>💬 {tt("Team-Feed")}</button>
      <button className={view==="privat"?"on":""} onClick={()=>setView("privat")}>📥 {tt("Privat")}{unreadDM>0?" ("+unreadDM+")":""}</button></div>

    {view==="feed"?<>
      {pinned.length>0&&<Sec n="📌" t={tt("Angepinnte Mitteilungen")}>{pinned.map(PostCard)}</Sec>}
      <Sec n="💬" t="TEAM-FEED" sub="Öffentlicher Austausch der ganzen Disposition — alle Zugänge sehen alles."
        actions={isAdmin&&hasUnpinned?<button className="linkbtn" style={{color:C.red}} onClick={clearFeed}>🗑 {tt("Feed leeren")}</button>:null}>
        {feed.length?<div className="feed-scroll">{feed.map(PostCard)}</div>:<Empty>Noch keine Beiträge — schreib den ersten!</Empty>}
      </Sec>
    </>:
      <Sec n="📥" t="PRIVATE NACHRICHTEN" sub="Nachrichten, bei denen du Empfänger, in Kopie oder Absender bist.">
        {inbox.length?<div className="feed-scroll">{inbox.map(m=>{const mine=emLow(m.from)===me;const unread=!mine&&!(m.readBy||[]).map(emLow).includes(me);
          return(<div key={m.id} style={{padding:"11px 0",borderTop:`1px solid ${C.line}`}}>
            <div style={{display:"flex",gap:9,alignItems:"flex-start"}}>
              <Avatar id={dpAvatarId(m.from)} name={m.fromName} size={32}/>
              <div style={{flex:1,minWidth:0}}>
                <div style={{display:"flex",gap:8,alignItems:"baseline",flexWrap:"wrap"}}>
                  <b style={{fontSize:13}}>{mine?tt("Du"):(m.fromName||m.from)}</b>
                  <span style={{fontSize:11,color:C.slate,marginLeft:"auto"}}>{tsLabel(m.ts)}</span>
                  {unread&&<span className="tab-badge" style={{position:"static"}}>{tt("neu")}</span>}</div>
                <div style={{fontSize:11,color:C.slate,marginTop:1}}>{tt("An")}: {(m.to||[]).map(nameOf).join(", ")}{(m.cc||[]).length?" · CC: "+(m.cc||[]).map(nameOf).join(", "):""}</div>
                <div style={{whiteSpace:"pre-wrap",fontSize:14,lineHeight:1.5,marginTop:3}}>{m.text}</div></div></div>
          </div>);})}</div>:<Empty>Noch keine privaten Nachrichten.</Empty>}
      </Sec>}
  </div>);
}
function Stammdaten({data,setStammdaten,onExport,onImport,drole,hinweise,toast,qualis,setQualis,clearWeeks,importSharePoint,demoOn,setDemoMode}){
  const sd=data.stammdaten;
  const upd=(i,f,v)=>{const list=sd.mitarbeiter.slice();list[i]={...list[i],[f]:f==="tel"?normTel(v):v};
    setStammdaten({...sd,mitarbeiter:list});};
  const add=()=>setStammdaten({...sd,mitarbeiter:[...sd.mitarbeiter,{id:uid(),name:"Neuer Mitarbeiter",start:"",tel:"",email:""}]});
  const del=(i)=>{if(confirm("Mitarbeiter entfernen?"))setStammdaten({...sd,mitarbeiter:sd.mitarbeiter.filter((_,x)=>x!==i)});};

  // ---- Gestion des comptes (Master/Chefin) via l'Edge Function "admin-accounts" ----
  const isAdmin=drole==="master"||drole==="chefin";
  const[konten,setKonten]=useState(null);   // liste des comptes ; null = pas encore chargé
  const[busyK,setBusyK]=useState("");        // action en cours
  const callAdmin=async(body)=>{
    if(demoOn)return demoAdmin(body,sd);
    const{data:d,error}=await supabase.functions.invoke("admin-accounts",{body});
    if(error){let msg=error.message||"Serverfehler";
      try{const b=await error.context.json();if(b&&b.error)msg=b.error;}catch(_){}
      throw new Error(msg);}
    if(d&&d.error)throw new Error(d.error);return d;};
  const loadKonten=async()=>{try{const d=await callAdmin({action:"list"});setKonten(d.profiles||[]);}catch(e){setKonten([]);toast&&toast(e.message,"warn");}};
  useEffect(()=>{if(isAdmin)loadKonten();/* eslint-disable-next-line */},[]);
  const accOf=(m)=>(konten||[]).find(p=>p.mitarbeiter_id===m.id||(p.email&&m.email&&p.email.toLowerCase()===(m.email||"").toLowerCase()));
  const inviteMA=async(m)=>{if(!m.email)return toast&&toast("Zuerst E-Mail eintragen","warn");
    setBusyK(m.id);try{await callAdmin({action:"invite",email:m.email.trim(),role:"mitarbeiter",mitarbeiter_id:m.id,redirectTo:location.origin});
      toast&&toast("Einladung gesendet an "+m.email);await loadKonten();}catch(e){toast&&toast(e.message,"warn");}setBusyK("");};
  const resetPw=async(acc)=>{if(!acc||!acc.id){toast&&toast("Noch kein Konto — zuerst einladen.","warn");return;}
    const temp="J"+Math.random().toString(36).slice(2,8)+Math.floor(10+Math.random()*89);
    setBusyK(acc.email);
    try{await callAdmin({action:"resetPassword",userId:acc.id,newPassword:temp});
      alert(`Neues Passwort für ${acc.email}:\n\n   ${temp}\n\nBitte der Person mitteilen. Sie kann es danach im Profil unter „Passwort ändern" selbst ändern.`);}
    catch(e){toast&&toast(e.message,"warn");}setBusyK("");};
  const deleteAcc=async(acc)=>{if(!acc||!acc.id)return;
    if(!confirm(tt("Login-Zugang dieser Person löschen? Der Mitarbeiter bleibt in der Liste, kann sich aber nicht mehr anmelden.")))return;
    setBusyK(acc.email);try{await callAdmin({action:"delete",userId:acc.id});toast&&toast(tt("Zugang gelöscht"));await loadKonten();}catch(e){toast&&toast(e.message,"warn");}setBusyK("");};

  return(<div>
    {isAdmin&&<Sec n="🎭" t="DEMO-MODUS" sub="Zeigt Beispiel-Daten zum Vorführen & Testen. Änderungen im Demo-Modus werden NICHT gespeichert und berühren die echten Daten nicht — nur Administrator & Geschäftsführung.">
      <div className="rowbtns">
        {demoOn
          ? <button className="btn-prim" onClick={()=>setDemoMode&&setDemoMode(false)}>🎭 {tt("Demo-Modus beenden")}</button>
          : <button className="btn-ghost" onClick={()=>{if(confirm(tt("Demo-Modus starten? Die App zeigt Beispiel-Daten. Deine echten Daten bleiben unberührt.")))setDemoMode&&setDemoMode(true);}}>🎭 {tt("Demo-Modus starten")}</button>}
      </div>
      {demoOn&&<div className="hint" style={{marginTop:8,color:C.prim,fontWeight:700}}>🎭 Demo-Modus ist aktiv.</div>}</Sec>}
    <Sec n="⇄" t="EXCEL · EXPORT / IMPORT · APP-WEITERGABE">
      <div className="rowbtns"><button className="btn-dark" onClick={onExport}>{I.excel}<span>Excel exportieren</span></button>
        <button className="btn-ghost" onClick={onImport}>Excel importieren</button>
        {importSharePoint&&<button className="btn-ghost" onClick={importSharePoint}>☁ SharePoint importieren</button>}
        {data.weeks.length>0&&<button className="btn-ghost" style={{color:C.red}} onClick={clearWeeks}>🗑 Einsatzplanung entfernen</button>}
        {(drole==="master"||drole==="chefin")&&<button className="btn-ghost" onClick={()=>exportSeedApp(data,hinweise,toast)}>📲 App-Datei mit Daten (für Mitarbeiter)</button>}</div>
      {(sd.imports||[]).length>0&&<div className="import-log">
        <div className="lbl" style={{marginBottom:6}}>📥 {tt("Importierte Dateien")} ({(sd.imports||[]).length}) — {data.weeks.length} {tt("Wochen")} {tt("insgesamt")}:</div>
        {sd.imports.slice().sort((a,b)=>String(a.ts).localeCompare(String(b.ts))).map((im,i)=>(
          <div key={i} className="import-log-item"><span>📄 <b>{im.name}</b></span>
            <span className="fns">{im.n} {tt("Wochen")} · {(()=>{try{return new Date(im.ts).toLocaleDateString("de-DE")}catch{return"";}})()}</span></div>))}
      </div>}
      <div className="hint" style={{marginTop:10}}>Export enthält Stammdaten, alle Wochen (Marker-Struktur inkl. Treffpunkt & Ansprechpartner — re-importierbar) und eine flache Einsatzliste. „App-Datei mit Daten“: erzeugt eine HTML-Datei mit eingebettetem Plan — Mitarbeiter öffnen sie direkt und brauchen kein Excel; Rollen- und Master-PIN werden dabei entfernt.</div></Sec>
    <Sec n="€" t="PARAMETER"><div className="param-grid">
      <label className="lbl">Verbrauch l/100 km<input className="inp" type="number" value={sd.verbrauch}
        onChange={e=>setStammdaten({...sd,verbrauch:+e.target.value||8})}/></label>
      <label className="lbl">Kraftstoffpreis €/l<input className="inp" type="number" step="0.01" value={sd.preis}
        onChange={e=>setStammdaten({...sd,preis:+e.target.value||2})}/></label>
      <label className="lbl">Telefon Chefin (WhatsApp-Berichte)<input className="inp" value={sd.chefTel||""} placeholder="+49 …"
        onChange={e=>setStammdaten({...sd,chefTel:e.target.value})}/></label>
      <label className="lbl">Ziel-Stunden/Woche (Auslastung)<input className="inp" type="number" value={sd.zielStunden||40}
        onChange={e=>setStammdaten({...sd,zielStunden:+e.target.value||40})}/></label></div></Sec>
    <Sec n="📱" t="JOSAN — SOZIALE MEDIEN" sub="Links zu Facebook, Instagram & TikTok. Erscheinen im Profil jedes Mitarbeiters unter „Josan folgen“ — leer lassen = ausgeblendet.">
      <div className="param-grid">
        <label className="lbl">Facebook<input className="inp" value={sd.social?.facebook||""} placeholder="https://facebook.com/…"
          onChange={e=>setStammdaten({...sd,social:{...(sd.social||{}),facebook:e.target.value}})}/></label>
        <label className="lbl">Instagram<input className="inp" value={sd.social?.instagram||""} placeholder="https://instagram.com/…"
          onChange={e=>setStammdaten({...sd,social:{...(sd.social||{}),instagram:e.target.value}})}/></label>
        <label className="lbl">TikTok<input className="inp" value={sd.social?.tiktok||""} placeholder="https://tiktok.com/@…"
          onChange={e=>setStammdaten({...sd,social:{...(sd.social||{}),tiktok:e.target.value}})}/></label></div></Sec>
    <Sec n="⏸" t="PAUSENREGEL — FREI WÄHLBAR" sub={'Eigene Stufen: „ab X Std Arbeit → Y Min Pause". Wirkt direkt auf die NETTO-Stunden (Brutto − Pause) in allen Bilanzen und der Lohnberechnung. Standard: ab 5h→30, ab 9h→45, ab 10h→60.'}>
      {(sd.pausenregel&&sd.pausenregel.length?sd.pausenregel:[{h:5,min:30},{h:9,min:45},{h:10,min:60}]).map((r,i,arr)=>(<div key={i} className="pause-row">
        <span className="pause-lbl">{tt("ab")}</span>
        <input className="inp pause-in" type="number" step="0.5" min="0" value={r.h} onChange={e=>{const nr=arr.map((x,j)=>j===i?{...x,h:+e.target.value||0}:x);setStammdaten({...sd,pausenregel:nr});setPausenregel(nr);}}/>
        <span className="pause-lbl">Std →</span>
        <input className="inp pause-in" type="number" step="5" min="0" value={r.min} onChange={e=>{const nr=arr.map((x,j)=>j===i?{...x,min:+e.target.value||0}:x);setStammdaten({...sd,pausenregel:nr});setPausenregel(nr);}}/>
        <span className="pause-lbl">Min {tt("Pause")}</span>
        <button className="edp-del" title={tt("Stufe entfernen")} onClick={()=>{const nr=arr.filter((_,j)=>j!==i);setStammdaten({...sd,pausenregel:nr});setPausenregel(nr);}}>×</button></div>))}
      <div className="rowbtns" style={{marginTop:8}}>
        <button className="btn-ghost" onClick={()=>{const cur=(sd.pausenregel&&sd.pausenregel.length?sd.pausenregel:[{h:5,min:30},{h:9,min:45},{h:10,min:60}]);const nr=[...cur,{h:0,min:0}];setStammdaten({...sd,pausenregel:nr});setPausenregel(nr);}}>＋ {tt("Stufe hinzufügen")}</button>
        <button className="btn-ghost" onClick={()=>{const nr=[{h:5,min:30},{h:9,min:45},{h:10,min:60}];setStammdaten({...sd,pausenregel:nr});setPausenregel(nr);}}>{tt("Standard")}</button></div>
      <div className="hint" style={{marginTop:6}}>Beispiel: Schicht 07:00–19:00 = 12h brutto → bei „ab 10h→60" = 11:00 Netto. Änderungen wirken sofort.</div></Sec>
    <Sec n="MA" t={`MITARBEITER (${sd.mitarbeiter.length})`}>
      <div className="table-scroll"><table className="tbl">
        <thead><tr><th>{tt("Name")}</th><th>{tt("Startpunkt")}</th><th>{tt("Telefon")}</th><th>{tt("Geburtstag")}</th><th>E-Mail</th><th>{tt("Urlaub/J.")}</th>{isAdmin&&<th>Konto</th>}<th/></tr></thead>
        <tbody>{sd.mitarbeiter.map((m,i)=>(<tr key={m.id||i}>
          <td><input className="inp cell" value={m.name} onChange={e=>upd(i,"name",e.target.value)}/></td>
          <td><input className="inp cell" value={m.start||""} onChange={e=>upd(i,"start",e.target.value)}/></td>
          <td><input className="inp cell" value={m.tel||""} onChange={e=>upd(i,"tel",e.target.value)}/></td>
          <td><input className="inp cell" type="date" value={m.geburtstag||""} onChange={e=>upd(i,"geburtstag",e.target.value)}/></td>
          <td><input className="inp cell" type="email" value={m.email||""} placeholder="—" onChange={e=>upd(i,"email",e.target.value)}/></td>
          <td><input className="inp cell" type="number" min="0" style={{width:62}} value={m.urlaubTage??""} placeholder={String(sd.urlaubTage||25)} title={tt("Urlaubsanspruch pro Jahr (leer = Standard)")} onChange={e=>upd(i,"urlaubTage",e.target.value===""?"":+e.target.value)}/></td>
          {isAdmin&&<td>{(()=>{const a=accOf(m);
            if(a)return(<span className="konto-st">{a.aktiv===false?"⛔":a.confirmed?"✓ Aktiv":"⏳ Eingel."}<button className="linkbtn" disabled={busyK===m.email} onClick={()=>resetPw(a)}>Reset</button><button className="linkbtn del" style={{color:C.red}} disabled={busyK===a.email} onClick={()=>deleteAcc(a)}>{tt("Löschen")}</button></span>);
            return(<button className="btn-ghost sm" disabled={!m.email||busyK===m.id} onClick={()=>inviteMA(m)}>{busyK===m.id?"…":"Einladen"}</button>);})()}</td>}
          <td><button className="edp-del" onClick={()=>del(i)}>×</button></td></tr>))}</tbody></table></div>
      <button className="btn-addp" style={{marginTop:10}} onClick={add}>+ Mitarbeiter</button>
      {isAdmin&&<div className="hint" style={{marginTop:8}}>„Einladen“ sendet eine E-Mail; die Person legt selbst ihr Passwort fest. Ein Mitarbeiter-Konto ist strikt an diesen Namen gebunden.</div>}</Sec>
    {isAdmin&&<Sec n="🔐" t="DISPOSITION-ZUGÄNGE — TEAM-ROLLEN"
      sub="Umgezogen: Team-Rollen einladen, zuweisen und verwalten jetzt gebündelt im Bereich Mein Konto.">
      <div className="hint">👉 Die Verwaltung der Dispositions-Rollen (Einladen, Rolle zuweisen, Passwort zurücksetzen, aktivieren/deaktivieren) findest du jetzt im Menüpunkt <b>Mein Konto</b>.</div></Sec>}
    <Sec n="🎓" t="NACHWEISE & ZERTIFIKATE JE MITARBEITER"
      sub="Sehtest, Tauglichkeit, ärztliche Atteste / Krankenhaus-Zertifikate, Schulungen … Mit Ablaufdatum pflegen — 30 Tage vor Ablauf warnt das Cockpit automatisch. Der Mitarbeiter sieht seine Nachweise im Profil.">
      <ZertPflege sd={sd} qualis={qualis} setQualis={setQualis} toast={toast}/></Sec>
    <LohnSaetze data={data} setStammdaten={setStammdaten}/>
    <Sec n="🦺" t="PSA & SICHERHEIT JE FUNKTION"
      sub="Eine Angabe pro Zeile. Links: Kleidung & Ausrüstung (PSA) · Rechts: Sicherheits-Hinweise. Leer lassen = Standardliste. Erscheint beim Mitarbeiter im Plan, in der Nächste-Schicht-Karte und im Kalender-Wecker — je nach Funktion.">
      {FUNKTIONEN.map(f=>{const c=(sd.psa||{})[f]||{};
        const set=(key,txt)=>setStammdaten({...sd,psa:{...(sd.psa||{}),[f]:{...c,[key]:txt.split("\n").map(x=>x.trim()).filter(Boolean)}}});
        return(<div key={f} className="psa-row"><div className="psa-fn">{f}{isSakraFn(f)?" ⭐":""}</div>
          <textarea className="inp ta" rows={3} placeholder={(PSA[f]||PSA_BASE).join("\n")}
            defaultValue={(c.k||[]).join("\n")} onBlur={e=>set("k",e.target.value)}/>
          <textarea className="inp ta" rows={3} placeholder={(SAFE[f]||SAFE_BASE).slice(0,4).join("\n")}
            defaultValue={(c.s||[]).join("\n")} onBlur={e=>set("s",e.target.value)}/>
        </div>);})}
    </Sec>
  </div>);
}

// ================================================================
// MITARBEITER — 5 Tabs: Plan · Geld · Chat · Anträge · Profil
// ================================================================
function MA({data,name,wi,setWi,antraege,setAntraege,hinweise,conf,setConf,msgs,setMsgs,lohn,setStammdaten,toast,onHome,qualis,setQualis,lnState,setLnState,ist,setIst,psaq,setPsaq,anwesen,setAnwesen,verf,setVerf,brett,brettAck,setBrettAck,ui,setUi,viewAs}){
  const[tab,setTab]=useState("start");   // le compte Mitarbeiter s'ouvre TOUJOURS sur l'accueil
  const week=data.weeks[wi];
  const me=data.stammdaten.mitarbeiter.find(m=>m.name===name);
  const abs=useMemo(()=>buildAbsences(antraege),[antraege]);
  const[modal,setModal]=useState(null);
  const dispoUnread=msgs.filter(m=>m.maId===me?.id&&m.from==="dispo"&&!m.rm).length;
  const submit=async(typ,payload)=>{
    try{
      if(payload.fileAtt){const fid=uid();await saveFile(fid,payload.fileAtt);
        payload.fileId=fid;payload.fname=payload.fileAtt.name;delete payload.fileAtt;}
      setAntraege([...antraege,{id:"a"+Date.now(),typ,name,status:"eingereicht",
        erstellt:new Date().toISOString(),...payload}]);
      setModal(null);
      toast(typ==="krank"?"Krankmeldung gesendet — gute Besserung!":"Antrag gesendet");
    }catch(err){toast(err.message,"err");}};
  const bd=(()=>{const g=me?.geburtstag;if(!g)return null;
    const b=new Date(g);if(isNaN(b))return null;const t=new Date();
    return(t.getDate()===b.getDate()&&t.getMonth()===b.getMonth())?{age:t.getFullYear()-b.getFullYear()}:null;})();
  useEffect(()=>{if(!bd||!me)return;
    const idb="bday-"+me.id+"-"+new Date().getFullYear();
    if(msgs.some(m=>m.id===idb))return;
    setMsgs([...msgs,{id:idb,maId:me.id,name:me.name,from:"dispo",von:"Josan-Bahnbetrieb",topic:"allgemein",
      text:"🎂 "+tt("Herzlichen Glückwunsch zum Geburtstag! Das ganze Josan-Team wünscht dir alles Gute, Gesundheit und einen wunderbaren Tag.")+" 🎉",
      ts:new Date().toISOString(),rd:false,rm:false}]);
    // eslint-disable-next-line
  },[!!bd]);
  return(<div className="maapp">
    {bd&&<div className="bday-banner">🎂 {tt("Alles Gute zum Geburtstag")}, {(me?.name||"").split(" ")[0]}! 🎉</div>}
    <header className="mahead">
      <div className="mahead-l"><LogoChip h={24}/>
        <div><div className="ma-name">{name}</div><div className="ma-sub">Josan-Bahnbetrieb</div></div></div>
      <div className="mahead-r">
        <select className="lang-sel ma-lang" title={tt("Sprache / Language")} value={me?.sprache||"de"}
          onChange={e=>{const v=e.target.value;
            setStammdaten({...data.stammdaten,mitarbeiter:data.stammdaten.mitarbeiter.map(x=>x.id===me?.id?{...x,sprache:v}:x)});}}>
          {LANGS.map(([k])=><option key={k} value={k}>{{de:"🇩🇪",fr:"🇫🇷",en:"🇬🇧",tr:"🇹🇷",pl:"🇵🇱",ro:"🇷🇴"}[k]} {k.toUpperCase()}</option>)}</select>
        <button className="iconbtn" title={tt("Hell / Dunkel")} onClick={()=>setUi({...ui,theme:ui.theme==="dunkel"?"hell":"dunkel"})}>{ui.theme==="dunkel"?"☀️":"🌙"}</button>
        <Avatar id={me?.id} name={name} size={36}/>
        <button className="iconbtn" title={tt("Abmelden")} onClick={onHome}>{I.logout}</button></div></header>
    <div className="macontent">
      {tab==="start"&&<MaStart data={data} name={name} me={me} week={week} abs={abs}
        antraege={antraege} dispoUnread={dispoUnread} brett={brett} brettAck={brettAck}
        setTab={setTab} setModal={setModal}/>}
      {tab==="plan"&&<MaPlan data={data} name={name} wi={wi} setWi={setWi} week={week} me={me}
        hinweise={hinweise} conf={conf} setConf={setConf} abs={abs} toast={toast} msgs={msgs} setMsgs={setMsgs}
        lnState={lnState} setLnState={setLnState} ist={ist} setIst={setIst} psaq={psaq} setPsaq={setPsaq}
        anwesen={anwesen} setAnwesen={setAnwesen}/>}
      {tab==="geld"&&<MaGeld data={data} name={name} me={me} antraege={antraege} ist={ist}/>}
      {tab==="chat"&&<MaChat data={data} name={name} me={me} msgs={msgs} setMsgs={setMsgs} toast={toast} brett={brett} brettAck={brettAck} setBrettAck={setBrettAck}/>}
      {tab==="antr"&&<MaAntraege antraege={antraege} name={name} setModal={setModal}/>}
      {tab==="profil"&&<MaProfil me={me} data={data} lohn={lohn} setStammdaten={setStammdaten} toast={toast} qualis={qualis} setQualis={setQualis} verf={verf} setVerf={setVerf} viewAs={viewAs}/>}
    </div>
    <nav className="tabbar">
      {[["start",tt("Start"),I.home],["plan",tt("Plan"),I.plan],["geld",tt("Geld"),I.wallet],["chat",tt("Chat"),I.chat],["antr",tt("Anträge"),I.inbox],["profil",tt("Profil"),I.user]].map(([id,l,ic])=>(
        <button key={id} className={tab===id?"on":""} onClick={()=>setTab(id)}>{ic}<span>{l}</span>
          {id==="chat"&&dispoUnread>0&&<i className="tab-badge">{dispoUnread}</i>}</button>))}
    </nav>
    {modal&&<AntragModal typ={modal} onClose={()=>setModal(null)} onSubmit={submit}
      shifts={nextShifts(data,name).slice(0,15)}/>}
    {me&&!me.setupOk&&<FirstLogin me={me} sd={data.stammdaten} setStammdaten={setStammdaten} toast={toast}/>}
  </div>);
}

// ---------- MA · START (accueil du compte Mitarbeiter) ----------
function MaStart({data,name,me,week,abs,antraege,dispoUnread,brett,brettAck,setTab,setModal}){
  const now=new Date();
  const h=now.getHours();
  const greet=h<5?tt("Schöne Nacht"):h<11?tt("Guten Morgen"):h<14?tt("Hallo"):h<18?tt("Guten Tag"):tt("Guten Abend");
  const vor=(name||"").split(" ")[0]||name;
  const all=useMemo(()=>week?weekEinsaetze(week):[],[week]);
  const eins=useMemo(()=>all.filter(e=>e.name===name),[all,name]);
  const total=eins.filter(e=>e.wirk.zaehlt).reduce((s,e)=>s+e.net,0);
  const upcoming=useMemo(()=>nextShifts(data,name),[data,name]);
  const next=upcoming[0];
  const heute=week?eins.filter(e=>{const dd=dayDate(week.monday,e.tag);return dd&&dd.toDateString()===now.toDateString();}):[];
  const offeneAntr=(antraege||[]).filter(a=>a.name===name&&a.status==="eingereicht").length;
  const freie=week?DAYS.filter((d,i)=>{const dd=dayDate(week.monday,i);
    return !eins.some(e=>e.tag===i)&&!isAbsent(abs,name,dd);}).length:0;
  const brettNeu=(brett||[]).filter(b=>!(brettAck||{})[b.id]).length;
  const dStr=`${tt(DAYS[(now.getDay()+6)%7])} · ${dateLabel(now)}`;
  return(<div className="mstart">
    <div className="ms-hero">
      <div className="ms-hero-t"><b>{greet}, {vor}</b><span>{dStr}</span></div>
      <Avatar id={me?.id} name={name} size={44}/>
    </div>

    {next?(()=>{const diff=next.start-now;const dLeft=Math.floor(diff/864e5);
      const u=dLeft<=0?"today":dLeft<=1?"d1":dLeft<=3?"d3":"far";
      return(<div className={"next-card "+u}>
        <div className="next-top"><span className="next-kick">{dLeft<=0?tt("HEUTE"):dLeft===1?tt("MORGEN"):`${tt("IN")} ${dLeft} ${tt("TAGEN")}`} · {tt("NÄCHSTE SCHICHT")}</span>
          <span className="next-count">{diff>0?fmtCountdown(diff):tt("läuft gerade")}</span></div>
        <div className="next-main"><b>{next.baustelle}</b><span>{next.uhrzeit} · {next.funktion}</span></div>
        {next.tp&&<div className="next-psa soft">📍 {next.tp}</div>}
      </div>);})()
      :<div className="ms-empty">🌿 {tt("Kein Einsatz geplant — geniesse die freie Zeit.")}</div>}

    {heute.length>0&&<div className="ms-today">
      <div className="ms-sec">{tt("Heute")}</div>
      {heute.map(e=><div key={e.id} className="ms-today-row">
        <span className="ms-time">{e.uhrzeit}</span>
        <span className="grow"><b>{e.baustelle}</b><small>{e.funktion}{e.tp?` · 📍 ${e.tp}`:""}</small></span>
      </div>)}
    </div>}

    <div className="ms-tiles">
      <button className="ms-tile" onClick={()=>setTab("plan")}>
        <span className="ms-n">{eins.length}</span><span className="ms-l">{tt("Einsätze diese Woche")}</span>
        <span className="ms-s">{fmtH(total)} h</span></button>
      <button className="ms-tile" onClick={()=>setTab("chat")}>
        <span className={"ms-n"+(dispoUnread>0?" hot":"")}>{dispoUnread}</span><span className="ms-l">{tt("Neue Nachrichten")}</span>
        <span className="ms-s">{brettNeu>0?`${brettNeu} × ${tt("Schwarzes Brett")}`:tt("Chat öffnen")}</span></button>
      <button className="ms-tile" onClick={()=>setTab("antr")}>
        <span className={"ms-n"+(offeneAntr>0?" warn":"")}>{offeneAntr}</span><span className="ms-l">{tt("Offene Anträge")}</span>
        <span className="ms-s">{tt("Anträge öffnen")}</span></button>
      <button className="ms-tile" onClick={()=>setTab("plan")}>
        <span className="ms-n">{freie}</span><span className="ms-l">{tt("Freie Tage")}</span>
        <span className="ms-s">{tt("Wochenplan")}</span></button>
    </div>

    <div className="ms-sec">{tt("Schnellzugriff")}</div>
    <div className="ms-acts">
      <button onClick={()=>setTab("plan")}>🗓<span>{tt("Mein Plan")}</span></button>
      <button onClick={()=>setTab("geld")}>💶<span>{tt("Mein Geld")}</span></button>
      <button onClick={()=>setModal("krank")}>🤒<span>{tt("Krankmeldung")}</span></button>
      <button onClick={()=>setModal("urlaub")}>🏖<span>{tt("Urlaub")}</span></button>
      <button onClick={()=>setTab("chat")}>💬<span>{tt("Chat")}</span></button>
      <button onClick={()=>setTab("profil")}>👤<span>{tt("Profil")}</span></button>
    </div>

    {upcoming.length>1&&<>
      <div className="ms-sec">{tt("Demnächst")}</div>
      <div className="ms-next-list">
        {upcoming.slice(1,4).map(e=><div key={e.id+"_"+e.start} className="ms-next-row">
          <span className="ms-date">{dateLabel(e.start)}</span>
          <span className="grow"><b>{e.baustelle}</b><small>{e.uhrzeit} · {e.funktion}</small></span>
        </div>)}
      </div></>}
  </div>);
}

// ---------- MA · PLAN ----------
function MaPlan({data,name,wi,setWi,week,me,hinweise,conf,setConf,abs,toast,msgs,setMsgs,lnState,setLnState,ist,setIst,psaq,setPsaq,anwesen,setAnwesen}){
  const lnFileRef=useRef();const[lnTarget,setLnTarget]=useState(null);
  const[istOpen,setIstOpen]=useState({});
  const tol=+data.stammdaten.istToleranz||15;
  const upLn=async(ev)=>{const f=ev.target.files&&ev.target.files[0];ev.target.value="";
    if(!f||!lnTarget)return;
    try{const pf=await prepFile(f,1600);const fid=uid();await saveFile(fid,pf);
      setLnState({...lnState,[lnTarget.key]:{st:"hochgeladen",fileId:fid,fname:pf.name,wer:name,ts:new Date().toISOString()}});
      toast(tt("LN hochgeladen — Danke!"));}catch(err){toast(err.message,"err");}
    setLnTarget(null);};
  const saveIst=(e,dd,von,bis)=>{if(!parseHM(von)||!parseHM(bis))return toast(tt("Zeiten im Format HH:MM"),"warn");
    const istN=netMinutes(von,bis);
    const st=Math.abs(istN-e.net)<=tol?"ok":"offen";
    setIst({...ist,[e.id]:{von,bis,st,ts:new Date().toISOString(),plan:e.net}});
    toast(st==="ok"?"Ist-Zeit gespeichert (automatisch bestätigt)":"Ist-Zeit gespeichert — Einsatzleitung prüft");};
  const all=useMemo(()=>week?weekEinsaetze(week):[],[week]);
  const eins=useMemo(()=>all.filter(e=>e.name===name),[all,name]);
  const[open,setOpen]=useState({});
  const[prob,setProb]=useState(null);const[ptxt,setPtxt]=useState("");
  const sendProblem=()=>{const t=clean(ptxt);if(!t||!me||!prob)return;
    const dd=prob.date?` ${dateLabel(prob.date)}`:"";
    setMsgs([...msgs,{id:uid(),maId:me.id,name,from:"ma",topic:"problem",
      text:`⚠ PROBLEM · ${prob.baustelle} · ${tt(DAYS[prob.tag])}${dd}: ${t}`,ts:new Date().toISOString(),rd:false,rm:true}]);
    setProb(null);setPtxt("");toast(tt("Problem gemeldet — Einsatzleitung & Cockpit sind informiert"));};
  const[notif,setNotif]=useState(typeof Notification!=="undefined"?Notification.permission:"unsupported");
  const key=week?`${week.tag}_${name}`:"";
  const total=eins.filter(e=>e.wirk.zaehlt).reduce((s,e)=>s+e.net,0);
  const upcoming=useMemo(()=>nextShifts(data,name),[data,name]);
  const next=upcoming[0];const now=new Date();
  const askNotif=async()=>{if(typeof Notification==="undefined")return;
    const p=await Notification.requestPermission();setNotif(p);
    if(p==="granted")toast(tt("Browser-Erinnerung aktiv"));};
  return(<>
    <div className="ma-week"><WeekPicker data={data} wi={wi} setWi={setWi}/>
      <span className="ma-hsum">{eins.length} Einsätze · {fmtH(total)} h</span></div>
    {next&&(()=>{const diff=next.start-now;const dLeft=Math.floor(diff/864e5);
      const u=dLeft<=0?"today":dLeft<=1?"d1":dLeft<=3?"d3":"far";
      return(<div className={"next-card "+u}>
        <div className="next-top"><span className="next-kick">{dLeft<=0?"HEUTE":dLeft===1?"MORGEN":`IN ${dLeft} TAGEN`} · NÄCHSTE SCHICHT</span>
          <span className="next-count">{fmtCountdown(diff)}</span></div>
        <div className="next-main"><b>{next.baustelle}</b><span>{next.uhrzeit} · {next.funktion}</span></div>
        {next.tp&&<div className="next-psa soft">📍 {next.tp}</div>}
        {(u==="d1"||u==="today")&&<div className="next-psa">⚑ Bereitlegen: {psaFor(data.stammdaten,next.funktion).slice(0,3).join(" · ")} …</div>}
        {u==="d3"&&<div className="next-psa soft">In 3 Tagen Einsatz — Anfahrt & Ausrüstung prüfen.</div>}</div>);})()}
    <div className="wecker-row">
      <button className="btn-ics" onClick={()=>{downloadText(`Josan_Schichten_${slug(name)}.ics`,buildICS(name,data,hinweise),"text/calendar");toast(tt("Kalender geladen"));}}>
        ⏰ Wecker laden (.ics)<small>3 Tage · 1 Tag · 2 Std vorher</small></button>
      <button className={"btn-notif "+(notif==="granted"?"on":"")} onClick={askNotif} disabled={notif==="unsupported"}>
        {notif==="granted"?"🔔 Erinnerung aktiv":"🔕 Browser-Erinnerung"}<small>{notif==="granted"?"solange App offen":"antippen"}</small></button></div>
    {me?.start&&eins.some(e=>e.auto)&&<div className="autochip">🚗 Fahrzeug · Start: {me.start}</div>}
    {week&&(()=>{const freie=DAYS.map((day,d)=>({day,d,dd:dayDate(week.monday,d)}))
        .filter(x=>!eins.some(e=>e.tag===x.d)&&!isAbsent(abs,name,x.dd));
      return freie.length?(<div className="frei-strip">
        <span className="fs-l">🌿 {tt("Freie Tage:")}</span>
        {freie.map(x=>(<span key={x.d} className="fs-day">{tt(DAYS_S[x.d])} {x.dd?String(x.dd.getDate()).padStart(2,"0")+"."+(x.dd.getMonth()+1)+".":""}</span>))}
      </div>):null;})()}
    <div className="mdays">
      {week?DAYS.map((day,d)=>{const list=eins.filter(e=>e.tag===d);
        const dd=dayDate(week.monday,d);const isToday=dd&&dd.toDateString()===now.toDateString();
        const a=isAbsent(abs,name,dd);
        if(!list.length&&!a)return null;
        return(<div key={d} className={"mday"+(isToday?" today":"")}>
          <div className="mday-h"><span className="mday-date"><b>{dd?String(dd.getDate()).padStart(2,"0"):"–"}</b><em>{tt(DAYS_S[d])}</em></span>
            <span className="mday-name">{tt(day)}{isToday&&<i className="today-dot">{tt("HEUTE")}</i>}</span>
            {a&&<span className="wchip blue">{a}</span>}</div>
          {list.map(e=>{const hw=hinweise[`${wi}_${e.block}`];const ok=key+"_"+e.id;
            const kollegen=[...new Set(all.filter(x=>x.block===e.block&&x.tag===d&&x.name!==name).map(x=>x.name))];
            const sak=sakraOf(week,e.block,d,data.stammdaten,all);
            return(<div key={e.id} className={"mcard"+(!e.wirk.zaehlt?" storno":"")}>
              <div className="mc-t"><b>{e.baustelle}</b><span className="mc-time">{e.uhrzeit}</span>
                {e.wirk.label&&<span className={"wchip "+(e.status==="Ausfallschicht bezahlt"?"amber":"red")}>{tt(e.wirk.label)}</span>}</div>
              <div className="mc-r"><span className="tagfn">{e.funktion}</span><span className="mc-k">{e.kunde}{e.anr?` · ${e.anr}`:""}</span></div>
              {e.tp&&<div className="mc-line">📍 Treffpunkt: <b>{e.tp}</b></div>}
              {e.ap&&<div className="mc-line">👤 Ansprechpartner: <b>{e.ap}</b></div>}
              {sak&&(sak.name===name
                ?<div className="mc-sakra self">⭐ Du bist Sakra dieser Schicht ({sak.funktion})</div>
                :<div className="mc-sakra">⭐ Sakra: <b>{sak.name}</b>{sak.tel?` · +${sak.tel}`:""}</div>)}
              {kollegen.length>0&&<div className="mc-kollegen">👥 Mit: {kollegen.join(", ")}</div>}
              {hw&&<div className="mc-hinweis">⚑ {hw}</div>}
              {e.kritisch&&<div className="ma-warn">Einsatz als KRITISCH markiert — besondere Vorsicht.</div>}
              <div className="mc-actions no-print">
                {e.tp&&<a className="linkbtn" href={"https://www.google.com/maps/dir/?api=1&destination="+encodeURIComponent(e.tp)} target="_blank" rel="noreferrer">🗺 Route</a>}
                {(()=>{const t=(e.ap||"").replace(/[^0-9+]/g,"");return t.length>=8?<a className="linkbtn" href={"tel:"+t}>📞 Ansprechpartner</a>:null;})()}
                {isToday&&(()=>{const a=anwesen[e.id];
                  return(<span className="anw-btns">
                    {[["unterwegs","🚗"],["vorort","🟢"],["feierabend","🏁"]].map(([s,ic])=>(
                      <button key={s} className={"anw"+(a&&a.st===s?" on":"")}
                        onClick={()=>setAnwesen({...anwesen,[e.id]:{st:s,ts:new Date().toISOString(),name}})}>{ic} {s==="vorort"?"vor Ort":s}</button>))}
                  </span>);})()}
              </div>
              {(()=>{const sak=sakraOf(week,e.block,d,data.stammdaten,all);
                const darfLn=!sak||sak.name===name;
                const key=lnKey(week.tag,e.block,d);const rec=lnState[key];
                if(!darfLn)return null;
                return(<div className="mc-ln no-print">
                  <span className="fns" style={{fontWeight:800}}>📄 LN:</span>
                  {rec?(rec.st==="geprueft"?<span className="wchip" style={{background:"#E9F3EA",color:C.green}}>✓ geprüft</span>
                    :rec.st==="abgelehnt"?<span className="wchip red">abgelehnt{rec.motiv?": "+rec.motiv:""}</span>
                    :rec.st==="digital"?<span className="wchip" style={{background:"#E7EEF6",color:C.blue}}>digital erfasst</span>
                    :<span className="wchip amber">hochgeladen ✓</span>):<span className="fns">fehlt</span>}
                  {rec&&(rec.st==="hochgeladen"||rec.st==="digital")&&<button className="linkbtn" style={{color:C.red}} onClick={()=>{const nn={...lnState};if(rec.fileId)sSet("file:"+rec.fileId,null);delete nn[key];setLnState(nn);toast("LN entfernt");}}>{tt("entfernen")}</button>}
                  {(!rec||rec.st==="abgelehnt")&&<>
                    <button className="linkbtn" onClick={()=>{setLnTarget({key});setTimeout(()=>lnFileRef.current&&lnFileRef.current.click(),0);}}>{tt("hochladen")}</button>
                    <button className="linkbtn" onClick={()=>setLnState({...lnState,[key]:{st:"digital",wer:name,ts:new Date().toISOString()}})}>{tt("digital erfasst ✓")}</button></>}
                </div>);})()}
              {dd&&dd<=new Date()&&e.wirk.zaehlt&&(()=>{const rec=ist[e.id];
                return(<div className="mc-ln no-print">
                  <span className="fns" style={{fontWeight:800}}>🕒 Ist:</span>
                  {rec?<span className="fns">{rec.von}–{rec.bis} · {rec.st==="ok"?<span style={{color:C.green,fontWeight:800}}>bestätigt</span>:rec.st==="abgelehnt"?<span style={{color:C.red}}>abgelehnt</span>:"wird geprüft"}</span>
                    :<span className="fns">wie geplant</span>}
                  <button className="linkbtn" onClick={()=>setIstOpen({...istOpen,[e.id]:!istOpen[e.id]})}>{istOpen[e.id]?tt("schließen"):tt("Zeiten erfassen")}</button>
                  {istOpen[e.id]&&(()=>{let v=(rec&&rec.von)||e.von||"";let b2=(rec&&rec.bis)||e.bis||"";
                    return(<span className="ist-form">
                      <input className="inp cell" style={{width:70}} defaultValue={v} placeholder={tt("von")} onChange={ev=>{v=ev.target.value;}}/>
                      <input className="inp cell" style={{width:70}} defaultValue={b2} placeholder={tt("bis")} onChange={ev=>{b2=ev.target.value;}}/>
                      <button className="linkbtn" onClick={()=>{saveIst(e,dd,v,b2);setIstOpen({...istOpen,[e.id]:false});}}>{tt("speichern")}</button></span>);})()}
                </div>);})()}
              <button className="btn-problem" onClick={()=>{setProb({baustelle:e.baustelle,tag:d,date:dd});setPtxt("");}}>{tt("⚠ Problem auf dieser Baustelle melden")}</button>
              <button className="btn-problem" style={{background:"#FCF2E7",borderColor:"#EFD8BD",color:C.amber}}
                onClick={()=>{const g=window.prompt("Warum kannst du nicht? (geht an die Einsatzleitung)");if(!g)return;
                  setMsgs([...msgs,{id:uid(),maId:me?.id,name,from:"ma",topic:"allgemein",
                    text:`✋ ABSAGE · ${e.baustelle} · ${tt(DAYS[d])}${dd?" "+dateLabel(dd):""}: ${g}`,ts:new Date().toISOString(),rd:false,rm:true}]);
                  toast(tt("Absage gemeldet — die Einsatzleitung plant um"));}}>{tt("✋ Kann nicht — Einsatzleitung informieren")}</button>
              <div className="mc-acc">
                <button className={"acc "+(open[ok+"p"]?"open":"")} onClick={()=>setOpen({...open,[ok+"p"]:!open[ok+"p"]})}>
                  {tt("🦺 PSA & Kleidung")} <i>{psaFor(data.stammdaten,e.funktion).length}</i><span className="chev">▾</span></button>
                {open[ok+"p"]&&<><ul className="acc-list">{psaFor(data.stammdaten,e.funktion).map((x,i)=><li key={i}>{x}</li>)}</ul>
                  <label className="chk" style={{padding:"4px 0 2px 6px"}}><input type="checkbox" checked={!!psaq[e.id]}
                    onChange={ev=>setPsaq({...psaq,[e.id]:ev.target.checked?{ts:new Date().toISOString(),name}:undefined})}/>
                    {tt("PSA vollständig — hiermit bestätigt")}  {psaq[e.id]&&"✓"}</label></>}
                <button className={"acc "+(open[ok+"s"]?"open":"")} onClick={()=>setOpen({...open,[ok+"s"]:!open[ok+"s"]})}>
                  {tt("🛡 Sicherheit")}<span className="chev">▾</span></button>
                {open[ok+"s"]&&<ul className="acc-list safe">{safeFor(data.stammdaten,e.funktion).map((x,i)=><li key={i}>{x}</li>)}</ul>}
              </div></div>);})}
        </div>);}):<Empty>Noch keine Wochen geplant.</Empty>}
      {week&&!eins.length&&!DAYS.some((_,d)=>isAbsent(abs,name,dayDate(week.monday,d)))&&<Empty>Diese Woche hast du keine Einsätze — genieß die freie Zeit. 🌿</Empty>}
    </div>
    <div className="cbar">{week&&(conf[key]
      ?<div className="cok">{tt("✓ Plan bestätigt · danke")}</div>
      :<button className="cbtn" disabled={!eins.length} onClick={()=>{setConf({...conf,[key]:new Date().toISOString()});toast(tt("Plan bestätigt"));}}>
        {eins.length?tt("Wochenplan bestätigen"):tt("Diese Woche keine Einsätze")}</button>)}</div>
    <div className="notfall no-print">
      <b>🚨 {tt("Notfall")}</b>
      <a href="tel:112" className="btn-wa" style={{background:C.red}}>112</a>
      {data.stammdaten.chefTel&&<a href={"tel:+"+normTel(data.stammdaten.chefTel)} className="btn-ghost sm">{tt("Geschäftsführung anrufen")}</a>}
      <button className="btn-ghost sm" onClick={()=>{
        if(!navigator.geolocation)return toast(tt("Kein GPS verfügbar"),"warn");
        navigator.geolocation.getCurrentPosition(pos=>{
          const url=`https://maps.google.com/?q=${pos.coords.latitude},${pos.coords.longitude}`;
          setMsgs([...msgs,{id:uid(),maId:me?.id,name,from:"ma",topic:"problem",
            text:`🚨 NOTFALL-STANDORT von ${name}: ${url}`,ts:new Date().toISOString(),rd:false,rm:true}]);
          toast(tt("Standort an die Einsatzleitung gesendet"));},()=>toast(tt("Standort nicht verfügbar"),"warn"));}}>📍 Meinen Standort senden</button>
    </div>
    <input ref={lnFileRef} type="file" accept="image/*,application/pdf" style={{display:"none"}} onChange={upLn}/>
    {prob&&<div className="modal-bg" onClick={e=>e.target===e.currentTarget&&setProb(null)}>
      <div className="modal"><div className="modal-h"><span className="antrag-ic" style={{background:C.red}}>⚠</span>
        <b>Problem melden — {prob.baustelle} · {tt(DAYS[prob.tag])}{prob.date?" "+dateLabel(prob.date):""}</b>
        <button className="m-x" onClick={()=>setProb(null)}>×</button></div>
        <div style={{padding:"14px 18px 22px"}}>
          <label className="lbl">Was ist los? (geht sofort an die Einsatzleitung)</label>
          <textarea className="inp ta" rows={4} value={ptxt} onChange={e=>setPtxt(e.target.value)}
            placeholder={tt("z. B. Sicherungsmaterial defekt · Zufahrt blockiert · Kollege nicht erschienen …")}/>
          <div className="m-actions"><button className="btn-ghost" onClick={()=>setProb(null)}>{tt("Abbrechen")}</button>
            <button className="btn-prim" style={{width:"auto"}} onClick={sendProblem}>{tt("Jetzt melden")}</button></div>
        </div></div></div>}
  </>);
}

// ---------- MA · GELD (Monats-Verdienst live) ----------
function MaGeld({data,name,me,antraege,ist}){
  const[rD,setRD]=useState(isoDay(new Date()));const[rV,setRV]=useState("22:00");const[rB,setRB]=useState("06:00");const[rFn,setRFn]=useState("");
  const sd=data.stammdaten;
  const all=useMemo(()=>allEinsaetze(data).filter(e=>e.name===name)
    .map(e=>({...e,date:dayDate(e.monday,e.tag)})).filter(e=>e.date&&e.wirk.zaehlt),[data,name]);
  const months=useMemo(()=>[...new Set(all.map(e=>monthKey(e.date)))].sort(),[all]);
  const[mk,setMk]=useState(()=>{const c=monthKey(new Date());
    return months.includes(c)?c:(months[months.length-1]||c);});
  useEffect(()=>{if(months.length&&!months.includes(mk))setMk(months[months.length-1]);},[months.join("|")]);
  const mi=months.indexOf(mk);
  const list=all.filter(e=>monthKey(e.date)===mk);
  const perFn={};let net=0,eur=0,zuSum=0;
  list.forEach(e=>{const L=lohnVoll(sd,e,e.date,ist&&ist[e.id]);net+=e.net;eur+=L.total;zuSum+=L.zu.sum;
    const F=perFn[e.funktion||"—"]=perFn[e.funktion||"—"]||{net:0,eur:0,rate:L.rate};F.net+=e.net;F.eur+=L.total;F.rate=L.rate;});
  const qEur=all.reduce((s,e)=>s+lohnVoll(sd,e,e.date,ist&&ist[e.id]).total,0);
  const qNet=all.reduce((s,e)=>s+e.net,0);
  const perWeek=data.weeks.map(w=>weekEinsaetze(w).filter(e=>e.name===name).reduce((s,e)=>s+e.net,0));
  return(<div>
    <div className="mp center">
      <button onClick={()=>setMk(months[Math.max(0,mi-1)])} disabled={mi<=0}>‹</button>
      <span className="mp-l">{monthLabel(mk)}</span>
      <button onClick={()=>setMk(months[Math.min(months.length-1,mi+1)])} disabled={mi<0||mi>=months.length-1}>›</button></div>
    <div className="geld-hero">
      <div className="gh-l">{tt("VORAUSSICHTLICHER VERDIENST · BRUTTO")}</div>
      <div className="gh-v">{euro(eur)}</div>
      <div className="gh-m">{list.length} {tt("Einsätze")} · {fmtH(net)} h {tt("netto")}{net>0?` · Ø ${euro(eur/(net/60))}/h`:""}</div>
    </div>
    <Sec n="FN" t="AUFSCHLÜSSELUNG NACH FUNKTION">
      {Object.entries(perFn).sort((a,b)=>b[1].eur-a[1].eur).map(([fn,v])=>(
        <div key={fn} className="drow"><span className="tagfn">{fn}{isSakraFn(fn)?" ⭐":""}</span>
          <span className="grow fns">{fmtH(v.net)} h × {euro(v.rate)}/h</span>
          <span className="b">{euro(v.eur)}</span></div>))}
      {zuSum>0&&<div className="drow"><span className="grow b">{tt("davon Zuschläge (Nacht / Sonntag / Feiertag …)")}</span><span className="b">{euro(zuSum)}</span></div>}
      {!list.length&&<Empty>In diesem Monat keine Einsätze.</Empty>}
      <div className="hint" style={{marginTop:8}}>Live-Schätzung: Netto-Stunden × dein Stundenlohn je Funktion + Zuschläge nach den Firmenregeln. Storniert & unbezahlte Ausfälle zählen nicht (0 €), bezahlte Ausfälle ohne Zuschläge. Brutto — maßgeblich ist die Lohnabrechnung.</div></Sec>
    <Sec n="Q" t="GESAMT — ALLE GELADENEN WOCHEN">
      <div className="drow"><span className="grow b">{tt("Netto-Stunden")}</span><span className="pet mono">{fmtH(qNet)}</span></div>
      <div className="drow"><span className="grow b">{tt("Verdienst (brutto, geschätzt)")}</span><span className="b">{euro(qEur)}</span></div>
      <Spark values={perWeek} color={C.prim} h={56}/>
      <div className="spark-legend"><span>{data.weeks[0]?.tag||""}</span><span>{data.weeks[data.weeks.length-1]?.tag||""}</span></div></Sec>
    <Sec n="U" t="URLAUB & STUNDENKONTO">
      {(()=>{const ma=maByName(sd,name);const total=+(ma&&ma.urlaubTage)||+sd.urlaubTage||25;
        const now=new Date();const yr=now.getFullYear();
        const cntYear=(y)=>{let n=0;(antraege||[]).filter(a=>a.typ==="urlaub"&&a.status==="genehmigt"&&a.name===name&&a.von).forEach(a=>{
          const s0=new Date(a.von),e0=new Date(a.bis||a.von);
          for(let d=new Date(s0);d<=e0;d.setDate(d.getDate()+1))if(d.getFullYear()===y)n++;});return n;};
        const usedThis=cntYear(yr),usedLast=cntYear(yr-1);
        const vorMaerz=now<=new Date(yr,2,31,23,59,59);
        const uebertrag=vorMaerz?Math.max(0,total-usedLast):0;
        const rest=total-usedThis+uebertrag;
        const ziel=+sd.zielStunden||40;
        const soll=data.weeks.length*ziel*60;const saldo=qNet-soll;
        return(<>
          <div className="drow"><span className="grow b">{tt("Urlaubsanspruch")} {yr}</span><span className="mono">{total} {tt("Tage")}</span></div>
          <div className="drow"><span className="grow b">{tt("Genommen")} {yr}</span><span className="mono">{usedThis} {tt("Tage")}</span></div>
          {uebertrag>0&&<div className="drow"><span className="grow b">{tt("Übertrag aus")} {yr-1} <span className="fns">({tt("verfällt")} 31.03.{yr})</span></span><span className="mono" style={{color:C.amber}}>+{uebertrag} {tt("Tage")}</span></div>}
          <div className="drow"><span className="grow b">{tt("Resturlaub verfügbar")}</span><span className="b" style={{color:rest<5?C.amber:C.green}}>{rest} {tt("Tage")}</span></div>
          <div className="drow" style={{marginTop:6,borderTop:"1px solid "+C.lineSoft,paddingTop:8}}>
            <span className="grow b">Stundenkonto — {data.weeks.length} Wochen × {ziel} h Ziel</span>
            <span className="b" style={{color:saldo>=0?C.green:C.red}}>{saldo>=0?"+":"−"}{fmtH(Math.abs(saldo))} h</span></div>
          <div className="hint">{tt("Resturlaub aus dem Vorjahr verfällt am 31.03. — zählt genehmigte Urlaubsanträge aus der App.")}</div>
        </>);})()}</Sec>
    <Sec n="%" t="ZUSCHLAG-RECHNER" sub="Was würde eine Schicht bringen? Datum + Zeiten wählen — Nacht-, Sonntags- & Feiertagsregeln kommen live aus den Firmeneinstellungen.">
      {(()=>{const fns=[...new Set(all.map(e=>e.funktion).filter(Boolean))];
        const fn=rFn||fns[0]||"";
        const rate=me&&fn?rateFor(sd,me.id,fn):0;
        const net=netMinutes(rV,rB);
        const dd=rD?new Date(rD+"T12:00:00"):null;
        const zu=(rate&&net>0&&dd)?zuschlaegeFuer(sd,{von:rV,bis:rB,net,name,funktion:fn},dd,rate):{list:[],sum:0};
        const grund=net/60*rate;
        return(<>
          <div className="fin-form">
            <input className="inp" type="date" value={rD} onChange={e=>setRD(e.target.value)}/>
            <input className="inp" type="time" value={rV} onChange={e=>setRV(e.target.value)}/>
            <input className="inp" type="time" value={rB} onChange={e=>setRB(e.target.value)}/>
            <select className="inp" value={fn} onChange={e=>setRFn(e.target.value)}>
              {(fns.length?fns:[""]).map(f=><option key={f} value={f}>{f||"— Funktion —"}</option>)}</select></div>
          {rate>0&&net>0&&dd?(<>
            <div className="drow"><span className="grow b">{tt("Grundlohn")}</span><span className="mono">{fmtH(net)} h × {euro(rate)}/h</span><span className="b">{euro(grund)}</span></div>
            {zu.list.map((z,i)=>(<div key={i} className="drow"><span className="grow">{z.name} (+{z.proz} %)</span>
              <span className="mono">{fmtH(Math.round(z.h*60))} h</span><span className="b">{euro(z.eur)}</span></div>))}
            <div className="drow" style={{borderTop:"1px solid "+C.line,paddingTop:6}}>
              <span className="grow b">{tt("Gesamt (brutto, geschätzt)")}</span><span className="b" style={{fontSize:16}}>{euro(grund+zu.sum)}</span></div>
          </>):<Empty>Datum, Zeiten und Funktion wählen — die App rechnet sofort.</Empty>}
        </>);})()}</Sec>
  </div>);
}

// ---------- MA · CHAT (Wochen-Team + Disposition) ----------
function MaChat({data,name,me,msgs,setMsgs,toast,brett,brettAck,setBrettAck}){
  const[edD,setEdD]=useState(null);const[edT,setEdT]=useState("");
  const[seg,setSeg]=useState("team");
  const[dtopic,setDtopic]=useState("allgemein");
  const twi=weekIndexForDate(data,today0());
  const week=twi>=0?data.weeks[twi]:null;
  const members=useMemo(()=>week?[...new Set(weekEinsaetze(week).map(e=>e.name))]:[],[week]);
  const inTeam=members.includes(name);
  const chatKey=week?"chat:"+week.tag:null;
  const[chat,setChat]=useState([]);
  const[txt,setTxt]=useState("");
  const endRef=useRef();
  const load=useCallback(async()=>{if(!chatKey)return;
    const l=await sGet(chatKey,[]);setChat(l);},[chatKey]);
  useEffect(()=>{load();if(!HAS_WS)return;
    const t=setInterval(load,8000);return()=>clearInterval(t);},[load]);
  useEffect(()=>{endRef.current?.scrollIntoView?.({block:"end"});},[chat.length,seg,msgs.length]);
  useEffect(()=>{if(seg!=="dispo"||!me)return;
    if(msgs.some(m=>m.maId===me.id&&m.from==="dispo"&&!m.rm))
      setMsgs(msgs.map(m=>m.maId===me.id&&m.from==="dispo"?{...m,rm:true}:m));
    // eslint-disable-next-line
  },[seg,msgs.length]);
  const sendTeam=async()=>{const t=clean(txt);if(!t||!chatKey||!inTeam)return;
    const list=await sGet(chatKey,[]);
    const nl=[...list,{id:uid(),maId:me?.id,name,text:t,ts:new Date().toISOString()}];
    await sSet(chatKey,nl);setChat(nl);setTxt("");};
  const sendDispo=()=>{const t=clean(txt);if(!t||!me)return;
    setMsgs([...msgs,{id:uid(),maId:me.id,name,from:"ma",topic:dtopic,text:t,ts:new Date().toISOString(),rd:false,rm:true}]);
    setTxt("");toast(`Gesendet (${TOPICS[dtopic]}) — die zuständige Stelle sieht es sofort`);};
  const saveTeamEdit=async(id)=>{const t=clean(edT);if(!t||!chatKey)return;
    const list=await sGet(chatKey,[]);const nl=list.map(x=>x.id===id?{...x,text:t,edit:new Date().toISOString()}:x);
    await sSet(chatKey,nl);setChat(nl);setEdD(null);};
  const delTeam=async(id)=>{if(!chatKey||!confirm(tt("Diese Nachricht löschen?")))return;
    const list=await sGet(chatKey,[]);const nl=list.filter(x=>x.id!==id);
    await sSet(chatKey,nl);setChat(nl);setEdD(null);};
  const thread=msgs.filter(m=>m.maId===me?.id).sort((a,b)=>a.ts.localeCompare(b.ts));
  return(<div className="chatwrap">
    <div className="seg2 wide">
      <button className={seg==="team"?"on":""} onClick={()=>setSeg("team")}>👥 Team{week?` KW ${String(isoWeek(revDate(week.monday))).padStart(2,"0")}`:""}</button>
      <button className={seg==="dispo"?"on":""} onClick={()=>setSeg("dispo")}>Disposition</button></div>
    {(brett||[]).length>0&&<div style={{marginBottom:10}}>
      {(brett||[]).map(b=>{const ok=me&&((brettAck||{})[b.id]||{})[me.id];
        return(<div key={b.id} className="warnrow" style={{borderLeftColor:C.prim}}>
          📌 <b>{b.von}:</b> {b.text}
          {b.wichtig&&(ok?<span className="wchip" style={{background:"#E9F3EA",color:C.green,marginLeft:8}}>gelesen ✓</span>
            :<button className="linkbtn" style={{marginLeft:8}} onClick={()=>me&&setBrettAck({...(brettAck||{}),[b.id]:{...((brettAck||{})[b.id]||{}),[me.id]:new Date().toISOString()}})}>{tt("gelesen & verstanden ✓")}</button>)}
        </div>);})}</div>}
    {seg==="team"?(<>
      {!week?<Empty>Keine Woche für heute geladen.</Empty>
       :!inTeam?<Empty>Du bist diese Woche nicht eingeplant — der Team-Chat öffnet sich automatisch, sobald du im Plan stehst.</Empty>
       :(<>
        <div className="team-strip">
          {members.filter(n=>n!==name).map(n=>{const m=maByName(data.stammdaten,n);
            return<span key={n} className="team-pill"><Avatar id={m?.id} name={n} size={22}/><em>{n.split(" ")[0]}</em></span>;})}
          {members.length<=1&&<span className="fns">Diese Woche bist nur du eingeplant.</span>}</div>
        <div className="bubbles">
          {chat.length?chat.map(m=>{const mine=m.name===name;const frisch=mine&&(new Date()-new Date(m.ts))<30*60000;
            return(<div key={m.id} className={"bub"+(mine?" me":"")}>
            {!mine&&<div className="bub-n"><Avatar id={m.maId} name={m.name} size={20}/>{m.name}</div>}
            {edD===m.id
              ?<span className="ist-form ed"><textarea className="inp cell chat-ta-ed" rows={2} value={edT} onChange={e=>setEdT(e.target.value)}/>
                <button className="linkbtn" onClick={()=>saveTeamEdit(m.id)}>OK</button>
                <button className="linkbtn" onClick={()=>setEdD(null)}>✕</button></span>
              :<div className="bub-t">{m.text}{m.edit&&<i className="fns" style={{fontSize:9}}> ({tt("bearbeitet")})</i>}</div>}
            <div className="bub-m">{new Date(m.ts).toLocaleString("de-DE",{weekday:"short",hour:"2-digit",minute:"2-digit"})}
              {frisch&&edD!==m.id&&<span className="msg-editbar"><button className="linkbtn" style={{marginLeft:8,fontSize:10}} onClick={()=>{setEdD(m.id);setEdT(m.text);}}>✎</button>
                <button className="linkbtn del" style={{fontSize:10}} onClick={()=>delTeam(m.id)}>🗑</button></span>}</div>
          </div>);}):<Empty>Noch keine Nachrichten im Team dieser Woche — schreib die erste! 👋</Empty>}
          <div ref={endRef}/></div>
        <div className="chat-input big">
          <textarea className="inp chat-ta" rows={3} placeholder={`Nachricht an dein Wochen-Team (${members.length}) …`} value={txt}
            onChange={e=>setTxt(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();sendTeam();}}}/>
          <div className="chat-send-row"><span className="grow"/><button className="btn-prim sendbtn" onClick={sendTeam}>{I.send}</button></div></div>
        <div className="chat-note">✎ {tt("Eigene Nachrichten kannst du 30 Minuten lang bearbeiten oder löschen.")}</div>
        <div className="hint">Sichtbar für alle, die diese Woche eingeplant sind. Nächste Woche startet automatisch ein neuer Team-Chat mit der neuen Besetzung.</div>
       </>)}
    </>):(<>
      <div className="bubbles">
        {thread.length?thread.map(m=>{const mine=m.from==="ma";
          const frisch=mine&&(new Date()-new Date(m.ts))<30*60000;
          return(<div key={m.id} className={"bub"+(mine?" me":"")}>
          {edD===m.id
            ?<span className="ist-form ed"><textarea className="inp cell chat-ta-ed" rows={2} value={edT} onChange={e=>setEdT(e.target.value)}/>
              <button className="linkbtn" onClick={()=>{const t=clean(edT);if(!t)return;setMsgs(msgs.map(x=>x.id===m.id?{...x,text:t,edit:new Date().toISOString()}:x));setEdD(null);}}>OK</button>
              <button className="linkbtn" onClick={()=>setEdD(null)}>✕</button></span>
            :<div className="bub-t">{m.text}{m.edit&&<i className="fns" style={{fontSize:9}}> ({tt("bearbeitet")})</i>}</div>}
          <div className="bub-m">{m.from==="dispo"?"Disposition · ":""}<i className="topic-chip" style={{background:TOPIC_C[msgTopic(m)]}}>{TOPICS[msgTopic(m)]}</i>{new Date(m.ts).toLocaleString("de-DE",{day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"})}
            {frisch&&edD!==m.id&&<span className="msg-editbar"><button className="linkbtn" style={{marginLeft:8,fontSize:10}} onClick={()=>{setEdD(m.id);setEdT(m.text);}}>✎</button>
              <button className="linkbtn del" style={{fontSize:10}} onClick={()=>{if(confirm(tt("Diese Nachricht löschen?")))setMsgs(msgs.filter(x=>x.id!==m.id));}}>🗑</button></span>}</div>
        </div>);}):<Empty>Noch keine Mitteilungen mit der Disposition.</Empty>}
        <div ref={endRef}/></div>
      <div className="chat-input big">
        <textarea className="inp chat-ta" rows={3} placeholder={`Mitteilung (${TOPICS[dtopic]}) an die Disposition …`} value={txt}
          onChange={e=>setTxt(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();sendDispo();}}}/>
        <div className="chat-send-row">
          <select className="inp tsel" value={dtopic} onChange={e=>setDtopic(e.target.value)}>
            {Object.keys(TOPICS).map(t=><option key={t} value={t}>{TOPICS[t]}</option>)}</select>
          <span className="grow"/>
          <button className="btn-prim sendbtn" onClick={sendDispo}>{I.send}</button></div></div>
      <div className="chat-note">✎ {tt("Eigene Nachrichten kannst du 30 Minuten lang bearbeiten oder löschen.")}</div>
      <div className="hint">Das Thema steuert, wer antwortet: Lohn → Lohnbüro · Kraftstoff → Kraftstoff-Verantwortlicher · Material → Materialverwaltung · Allgemein/Problem → Einsatzleitung.</div>
    </>)}
  </div>);
}

// ---------- MA · ANTRÄGE ----------
function MaAntraege({antraege,name,setModal}){
  const meine=antraege.filter(a=>a.name===name).sort((a,b)=>b.erstellt.localeCompare(a.erstellt));
  return(<div>
    <div className="antr-btns four">
      <button onClick={()=>setModal("urlaub")}>🏖<span>{tt("Urlaub")}</span></button>
      <button onClick={()=>setModal("krank")}>🤒<span>{tt("Krankmeldung")}</span></button>
      <button onClick={()=>setModal("gespraech")}>💬<span>{tt("Gespräch")}</span></button>
      <button onClick={()=>setModal("vorschuss")}>💶<span>{tt("Vorschuss")}</span></button>
      <button onClick={()=>setModal("tausch")}>🔄<span>{tt("Schicht-Tausch")}</span></button></div>
    {meine.length?<div className="antr-list">{meine.map(a=>{const M=ANTRAG_META[a.typ]||ANTRAG_META.urlaub;
      return(<div key={a.id} className="antr-item">
        <span className="antrag-ic sm" style={{background:M.c}}>{M.ic}</span>
        <div className="grow"><b>{tt(M.label)}</b><span className="antr-detail">{a.detail}{a.betrag?` · ${euro(a.betrag)}`:""}{a.von?` · ${a.von}→${a.bis||a.von}`:""}{a.fileId?" · 📎 AU":""}</span></div>
        <span className={"st-chip "+a.status}>{tt(a.status)}</span></div>);})}</div>
      :<Empty>Noch keine Anträge.</Empty>}
  </div>);
}

// ---------- MA · PROFIL (Foto · Lohnabrechnungen · PIN) ----------
function MaProfil({me,data,lohn,setStammdaten,toast,qualis,setQualis,verf,setVerf,viewAs}){
  const updMe=(extra)=>setStammdaten({...data.stammdaten,mitarbeiter:data.stammdaten.mitarbeiter.map(m=>m.id===me.id?{...m,...extra}:m)});
  const cycVerf=(iso)=>{const my={...((verf||{})[me.id]||{})};
    const cur=my[iso];const nx=cur==="plus"?"nein":cur==="nein"?undefined:"plus";
    if(nx)my[iso]=nx;else delete my[iso];
    setVerf({...(verf||{}),[me.id]:my});};
  const[p1,setP1]=useState("");const[p2,setP2]=useState("");
  const[bump,setBump]=useState(0);
  const[qn,setQn]=useState("");const[qd,setQd]=useState("");const[qf,setQf]=useState(null);
  if(!me)return<Empty>Profil nicht gefunden.</Empty>;
  const meineQ=(qualis||[]).filter(q=>q.maId===me.id).sort((a,b)=>String(a.ablauf||"9999").localeCompare(String(b.ablauf||"9999")));
  const addQuali=async()=>{const n=clean(qn);if(!n)return toast(tt("Bezeichnung angeben"),"warn");
    try{let fileId,fname;
      if(qf){const pf=await prepFile(qf,1400);fileId=uid();await saveFile(fileId,pf);fname=pf.name;}
      setQualis([...(qualis||[]),{id:uid(),maId:me.id,name:n,ablauf:qd||"",fileId,fname}]);
      setQn("");setQd("");setQf(null);toast(tt("Nachweis gespeichert"));}
    catch(err){toast(err.message,"err");}};
  const meine=lohn.filter(l=>l.maId===me.id).sort((a,b)=>(b.monat||"").localeCompare(a.monat||""));
  const upFoto=async(e)=>{const f=e.target.files?.[0];if(!f)return;
    try{const d=await compressImage(f,256,0.85);
      await sSet("foto:"+me.id,d);FOTO[me.id]=d;setBump(b=>b+1);toast(tt("Profilfoto gespeichert"));}
    catch(err){toast(tt("Foto konnte nicht verarbeitet werden"),"err");}
    e.target.value="";};
  const down=async(l)=>{const f=await getFile(l.fileId);
    if(!f)return toast(tt("Datei nicht gefunden"),"err");
    downloadDataUrl(f.name||`Lohn_${l.monat}.pdf`,f.data);};
  const[busyPw,setBusyPw]=useState(false);const[showP,setShowP]=useState(false);
  const savePassword=async()=>{if(p1.length<6)return toast(tt("Passwort: mindestens 6 Zeichen"),"warn");
    if(p1!==p2)return toast(tt("Passwörter stimmen nicht überein"),"warn");
    setBusyPw(true);const{error}=await supabase.auth.updateUser({password:p1});setBusyPw(false);
    if(error)return toast(error.message,"warn");
    setP1("");setP2("");toast(tt("Passwort geändert"));};
  return(<div>
    <Sec n="☺" t="PROFILFOTO">
      <div className="prof-photo" key={bump}>
        <Avatar id={me.id} name={me.name} size={84}/>
        <label className="btn-ghost filebtn">{I.camera}<span>{tt("Foto ändern")}</span>
          <input type="file" accept="image/*" style={{display:"none"}} onChange={upFoto}/></label>
        {FOTO[me.id]&&<button className="btn-ghost" style={{color:C.red}} onClick={async()=>{await sSet("foto:"+me.id,null);delete FOTO[me.id];setBump(b=>b+1);toast("Profilfoto entfernt");}}>🗑 Foto entfernen</button>}
      </div>
      <div className="hint">Dein Foto sehen deine Kolleginnen und Kollegen im Team-Chat sowie die Disposition.</div></Sec>
    {(()=>{const soc=data.stammdaten.social||{};
      if(!(soc.facebook||soc.instagram||soc.tiktok))return null;
      const href=u=>/^https?:\/\//i.test(u)?u:("https://"+u);
      return(<Sec n="📱" t={tt("JOSAN FOLGEN")} sub="Bleib mit Josan-Bahnbetrieb in Verbindung — Neuigkeiten, Einblicke und mehr.">
        <div className="soc-row">
          {soc.facebook&&<a className="soc soc-fb" href={href(soc.facebook)} target="_blank" rel="noopener noreferrer" aria-label="Facebook"><svg viewBox="0 0 24 24" width="19" height="19" fill="currentColor"><path d="M13.5 21v-7.7h2.6l.4-3H13.5V8.4c0-.87.24-1.46 1.5-1.46h1.6V4.25c-.28-.04-1.23-.12-2.34-.12-2.32 0-3.9 1.42-3.9 4.02v2.24H7.9v3h2.46V21h3.14z"/></svg><span>Facebook</span></a>}
          {soc.instagram&&<a className="soc soc-ig" href={href(soc.instagram)} target="_blank" rel="noopener noreferrer" aria-label="Instagram"><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="5.2"/><circle cx="12" cy="12" r="4"/><circle cx="17.4" cy="6.6" r="1.1" fill="currentColor" stroke="none"/></svg><span>Instagram</span></a>}
          {soc.tiktok&&<a className="soc soc-tt" href={href(soc.tiktok)} target="_blank" rel="noopener noreferrer" aria-label="TikTok"><svg viewBox="0 0 24 24" width="19" height="19" fill="currentColor"><path d="M16.6 3c.25 2.02 1.5 3.44 3.4 3.6v2.55c-1.1.11-2.06-.25-3.18-.93v5.62c0 3.05-2.28 5.16-5.03 5.16A5.1 5.1 0 0 1 6.7 14c0-2.94 2.4-5.1 5.34-4.9v2.66c-.28-.09-.6-.14-.92-.14-1.4 0-2.5 1.15-2.5 2.5s1.1 2.48 2.5 2.48c1.42 0 2.56-1.12 2.56-2.55V3h2.92z"/></svg><span>TikTok</span></a>}
        </div></Sec>);})()}
    <Sec n="≡" t="MEINE LOHNABRECHNUNGEN">
      {meine.length?meine.map(l=>(<div key={l.id} className="drow">
        <span className="b w150">{monthLabel(l.monat)}</span><span className="grow fns">{l.fname}</span>
        <button className="linkbtn" onClick={()=>down(l)}>{tt("Herunterladen")}</button></div>))
        :<Empty>Noch keine Lohnabrechnungen abgelegt — die Disposition stellt sie hier bereit.</Empty>}</Sec>
    <Sec n="☰" t="MEINE DATEN" sub="Startpunkt/Adresse und Telefon kannst du selbst pflegen — die Änderung landet sofort in den Stammdaten der Disposition (auch Basis der Kraftstoff-Berechnung).">
      <div className="prof-row"><span>Name</span><b>{me.name}</b></div>
      <label className="lbl">Startpunkt / Adresse
        <input className="inp" defaultValue={me.start||""} placeholder={tt("Straße Nr., PLZ Ort")}
          onBlur={e=>{const v=clean(e.target.value);if(v!==(me.start||"")){updMe({start:v});toast(tt("Startpunkt aktualisiert — Stammdaten angepasst ✓"));}}}/></label>
      <label className="lbl">Telefon
        <input className="inp" inputMode="tel" defaultValue={me.tel?"+"+me.tel:""} placeholder={tt("+49 …")}
          onBlur={e=>{const v=normTel(e.target.value);if(v!==(me.tel||"")){updMe({tel:v});toast(tt("Telefon aktualisiert — Stammdaten angepasst ✓"));}}}/></label></Sec>
    <Sec n="🎓" t="MEINE NACHWEISE (SEHTEST, TAUGLICHKEIT …)"
      sub="Mit Ablaufdatum hinterlegen — die Disposition wird 30 Tage vor Ablauf automatisch gewarnt.">
      {meineQ.length?meineQ.map(q=>{const dl=q.ablauf?Math.floor((revDate(q.ablauf)-today0())/86400000):null;
        return(<div key={q.id} className="drow"><span className="b w150">{q.name}</span>
          <span className="mono">{q.ablauf||"ohne Ablauf"}</span>
          {dl!=null&&dl<30&&<span className={"wchip "+(dl<0?"red":"amber")}>{dl<0?"abgelaufen":`noch ${dl} Tage`}</span>}
          {q.fileId&&<button className="linkbtn" onClick={async()=>{const f=await getFile(q.fileId);
            if(!f)return toast(tt("Datei nicht gefunden"),"err");downloadDataUrl(f.name||q.name,f.data);}}>{tt("ansehen")}</button>}
          <button className="edp-del" onClick={()=>setQualis((qualis||[]).filter(x=>x.id!==q.id))}>×</button></div>);})
        :<Empty>Noch keine Nachweise hinterlegt.</Empty>}
      <div className="fin-form" style={{marginTop:10}}>
        <input className="inp" placeholder={tt("Bezeichnung (z. B. Sehtest G25)")} value={qn} onChange={e=>setQn(e.target.value)}/>
        <input className="inp" type="date" title={tt("Ablaufdatum")} value={qd} onChange={e=>setQd(e.target.value)}/>
        <label className="btn-ghost filebtn">{I.doc}<span>{qf?.name||"Datei (optional)"}</span>
          <input type="file" accept="image/*,application/pdf" style={{display:"none"}} onChange={e=>setQf(e.target.files?.[0]||null)}/></label>{qf&&<button type="button" className="linkbtn" style={{color:C.red}} onClick={()=>setQf(null)}>✕</button>}
        <button className="btn-prim" style={{width:"auto"}} onClick={addQuali}>{tt("Speichern")}</button></div></Sec>
    <Sec n="🌐" t="SPRACHE, GEBURTSTAG & NOTFALLKONTAKT">
      <label className="lbl">Sprache der App (Mitarbeiter-Ansicht)
        <select className="inp" value={me.sprache||"de"} onChange={e=>{updMe({sprache:e.target.value});toast(tt("Sprache gespeichert"));}}>
          {LANGS.map(([k,l])=><option key={k} value={k}>{l}</option>)}</select></label>
      <label className="lbl">{tt("Geburtstag")} 🎂
        <input className="inp" type="date" defaultValue={me.geburtstag||""}
          onBlur={e=>{const v=e.target.value;if(v!==(me.geburtstag||"")){updMe({geburtstag:v});toast(tt("Geburtstag gespeichert — wir denken an dich!"));}}}/></label>
      <label className="lbl">Notfallkontakt — Name
        <input className="inp" defaultValue={me.notfallName||""} onBlur={e=>{const v=clean(e.target.value);if(v!==(me.notfallName||"")){updMe({notfallName:v});toast(tt("Notfallkontakt gespeichert"));}}} placeholder={tt("z. B. Ehepartner, Eltern …")}/></label>
      <label className="lbl">Notfallkontakt — Telefon
        <input className="inp" inputMode="tel" defaultValue={me.notfallTel||""} onBlur={e=>{const v=normTel(e.target.value);if(v!==(me.notfallTel||"")){updMe({notfallTel:v});toast(tt("Notfallkontakt gespeichert"));}}} placeholder={tt("+49 …")}/></label>
      <div className="hint">Den Notfallkontakt sehen nur Geschäftsführung, Einsatzleitung und Administrator — für den Ernstfall.</div></Sec>
    <Sec n="📅" t="MEINE VERFÜGBARKEIT — NÄCHSTE 3 WOCHEN"
      sub="Antippen zum Wechseln: frei → ✚ möchte gern arbeiten → ✕ nicht verfügbar. Die Disposition sieht das live bei der Planung.">
      <div className="verf-grid">
        {Array.from({length:21},(_,i)=>{const d=new Date(today0().getTime()+i*86400000);
          const iso=isoDay(d);const v=((verf||{})[me.id]||{})[iso];
          return(<button key={iso} className={"verf-day"+(v==="nein"?" vx":v==="plus"?" vp":"")} onClick={()=>cycVerf(iso)}>
            <span className="vd-w">{["Mo","Di","Mi","Do","Fr","Sa","So"][(d.getDay()+6)%7]}</span>
            <span className="vd-d">{d.getDate()}.{d.getMonth()+1}.</span>
            <span className="vd-s">{v==="nein"?"✕":v==="plus"?"✚":"✓"}</span></button>);})}
      </div>
      <div className="hint" style={{marginTop:8}}>✓ frei · ✚ möchte gern zusätzlich arbeiten · ✕ nicht verfügbar. Kein Ersatz für einen Urlaubsantrag!</div></Sec>
    {!viewAs&&<Sec n="✱" t={tt("Passwort ändern")}>
      <label className="lbl">{tt("Neues Passwort")}<input className="inp" type={showP?"text":"password"} value={p1} onChange={e=>setP1(e.target.value)} autoComplete="new-password"/></label>
      <label className="lbl">{tt("Wiederholen")}<input className="inp" type={showP?"text":"password"} value={p2} onChange={e=>setP2(e.target.value)} autoComplete="new-password"/></label>
      <button type="button" className="linkbtn" onClick={()=>setShowP(s=>!s)}>{showP?"🙈 "+tt("verbergen"):"👁 "+tt("Passwort anzeigen")}</button>
      <button className="btn-prim" style={{marginTop:10}} disabled={busyPw} onClick={savePassword}>{busyPw?"…":tt("Passwort speichern")}</button>
      <div className="hint" style={{marginTop:8}}>{tt("Mindestens 6 Zeichen. Ändert dein Login-Passwort.")}</div></Sec>}
  </div>);
}


// ---------- V13: Erst-Login (Premium-Willkommen) ----------
function FirstLogin({me,sd,setStammdaten,toast}){
  const[step,setStep]=useState(0);
  const[p1,setP1]=useState("");const[p2,setP2]=useState("");
  const[lang,setLang]=useState(me.sprache||LANG||"de");
  const[nfName,setNfName]=useState(me.notfallName||"");
  const[nfTel,setNfTel]=useState(me.notfallTel||"");
  const[gb,setGb]=useState(me.geburtstag||"");
  const patch=(extra)=>setStammdaten({...sd,mitarbeiter:(sd.mitarbeiter||[]).map(m=>m.id===me.id?{...m,...extra,setupOk:true}:m)});
  // Change la langue en direct : met à jour la langue du Mitarbeiter → l'app se réaffiche aussitôt.
  const updLang=(k)=>{setLang(k);setStammdaten({...sd,mitarbeiter:(sd.mitarbeiter||[]).map(m=>m.id===me.id?{...m,sprache:k}:m)});};
  const save=()=>{
    patch({sprache:lang,notfallName:clean(nfName),notfallTel:normTel(nfTel),geburtstag:gb||""});
    toast(tt("Willkommen an Bord! Profil eingerichtet ✓"));};
  const vor=(me.name||"").split(" ")[0];
  return(<div className="modal-bg fl-bg"><div className="fl-card">
    <div className="fl-hero">
      <div className="fl-deco d1"/><div className="fl-deco d2"/>
      <LogoChip h={34}/>
      <div className="fl-ava"><Avatar id={me.id} name={me.name} size={72}/></div>
      <h2>{tt("Willkommen")}, {vor}! <span className="fl-wave">👋</span></h2>
      <p>{tt("Schön, dass du da bist. Zwei Minuten — dann ist deine App startklar.")}</p>
      <div className="fl-steps">{[0,1].map(i=><i key={i} className={"fl-dot"+(i===step?" on":i<step?" done":"")}/>)}</div>
    </div>
    <div className="fl-body">
      {step===0&&<>
        <div className="fl-h">{tt("Deine Sprache")} 🌍</div>
        <div className="fl-langs">
          {LANGS.map(([k,l])=>(<button key={k} className={"fl-lang"+(lang===k?" on":"")} onClick={()=>updLang(k)}>
            {{de:"🇩🇪",fr:"🇫🇷",en:"🇬🇧",tr:"🇹🇷",pl:"🇵🇱",ro:"🇷🇴"}[k]}<span>{l}</span></button>))}
        </div>
        <div className="fl-h" style={{marginTop:16}}>{tt("Dein Geburtstag")} 🎂</div>
        <input className="inp" type="date" value={gb} onChange={e=>setGb(e.target.value)}/>
        <div className="hint">{tt("Damit das Team dir gratulieren kann — und für die Personalakte.")}</div>
      </>}
      {step===1&&<>
        <div className="fl-h">{tt("Notfallkontakt")} 🚨</div>
        <input className="inp" value={nfName} onChange={e=>setNfName(e.target.value)} placeholder={tt("Name (z. B. Ehepartner, Eltern …)")}/>
        <input className="inp" style={{marginTop:8}} inputMode="tel" value={nfTel} onChange={e=>setNfTel(e.target.value)} placeholder="+49 …"/>
        <div className="hint">{tt("Sehen nur Geschäftsführung, Einsatzleitung und Administrator — für den Ernstfall.")}</div>
      </>}
      <div className="fl-nav">
        {step>0?<button className="btn-ghost" onClick={()=>setStep(step-1)}>‹ {tt("Zurück")}</button>:<span/>}
        {step<1?<button className="fl-cta" onClick={()=>setStep(step+1)}>{tt("Weiter")} ›</button>
               :<button className="fl-cta" onClick={save}>🚀 {tt("Los geht's!")}</button>}
      </div>
      <button className="fl-skip" onClick={()=>patch({sprache:lang})}>{tt("Später einrichten — direkt zur App")}</button>
    </div>
  </div></div>);
}

// ---------- ANTRAG-MODAL (Urlaub · Krankmeldung+AU · Gespräch · Vorschuss) ----------
function AntragModal({typ,onClose,onSubmit,shifts}){
  const M=ANTRAG_META[typ];
  const[von,setVon]=useState("");const[bis,setBis]=useState("");
  const[detail,setDetail]=useState("");const[betrag,setBetrag]=useState("");
  const[art,setArt]=useState("Urlaub");
  const fRef=useRef();const[fname,setFname]=useState("");const[busy,setBusy]=useState(false);
  const ok=async()=>{
    if((typ==="urlaub"||typ==="krank")&&!von)return alert(tt("Bitte Datum wählen."));
    if(typ==="vorschuss"&&!betrag)return alert(tt("Bitte Betrag angeben."));
    if(typ==="tausch"&&!von)return alert(tt("Bitte Schicht wählen."));
    let fileAtt;
    const f=fRef.current?.files?.[0];
    if(typ==="krank"&&f){setBusy(true);
      try{fileAtt=await prepFile(f,1400);}
      catch(err){setBusy(false);return alert(err.message);}}
    onSubmit(typ,{von:typ==="tausch"?undefined:(von||undefined),bis:typ==="tausch"?undefined:(bis||von||undefined),
      art:typ==="urlaub"?art:undefined,
      betrag:betrag?+betrag:undefined,fileAtt,
      detail:typ==="urlaub"?`${art}${detail?" – "+detail:""}`
        :typ==="krank"?`Krank ${von}${bis&&bis!==von?" – "+bis:""}${detail?" · "+detail:""}`
        :typ==="tausch"?`Tausch: ${von}${detail?" — "+detail:""}`
        :detail||M.label});};
  return(<div className="modal-bg" onClick={e=>e.target===e.currentTarget&&onClose()}>
    <div className="modal">
      <div className="modal-h"><span className="antrag-ic" style={{background:M.c}}>{M.ic}</span>
        <b>{tt(M.label)}</b><button className="m-x" onClick={onClose}>×</button></div>
      {typ==="urlaub"&&<>
        <label className="lbl">{tt("Art")}</label>
        <select className="inp" value={art} onChange={e=>setArt(e.target.value)}>
          {["Urlaub","Unbezahlt frei","Fortbildung","Sonstiges"].map(a=><option key={a} value={a}>{tt(a)}</option>)}</select>
        <div className="row2"><div><label className="lbl">{tt("Von")}</label><input type="date" className="inp" value={von} onChange={e=>setVon(e.target.value)}/></div>
          <div><label className="lbl">{tt("Bis")}</label><input type="date" className="inp" value={bis} onChange={e=>setBis(e.target.value)}/></div></div>
        <label className="lbl">{tt("Anmerkung (optional)")}</label>
        <textarea className="inp ta" rows={3} value={detail} onChange={e=>setDetail(e.target.value)} placeholder={tt("z. B. Familienfeier")}/></>}
      {typ==="krank"&&<>
        <div className="row2"><div><label className="lbl">Krank von</label><input type="date" className="inp" value={von} onChange={e=>setVon(e.target.value)}/></div>
          <div><label className="lbl">Bis (voraussichtlich)</label><input type="date" className="inp" value={bis} onChange={e=>setBis(e.target.value)}/></div></div>
        <label className="lbl">AU-Bescheinigung (Foto oder PDF)</label>
        <label className="btn-ghost filebtn full">{I.camera}<span>{fname||"Foto / PDF auswählen"}</span>
          <input ref={fRef} type="file" accept="image/*,application/pdf" style={{display:"none"}}
            onChange={e=>setFname(e.target.files?.[0]?.name||"")}/></label>
        {fname&&<button type="button" className="linkbtn" style={{color:C.red}} onClick={()=>{if(fRef.current)fRef.current.value="";setFname("");}}>✕ Datei entfernen</button>}
        <label className="lbl">{tt("Anmerkung (optional)")}</label>
        <textarea className="inp ta" rows={3} value={detail} onChange={e=>setDetail(e.target.value)} placeholder={tt("z. B. Arzttermin Montag")}/>
        <div className="hint" style={{marginTop:8}}>Geht direkt an die Disposition. Nach Bestätigung wirst du im Plan automatisch als abwesend geführt. Die AU kannst du auch später nachreichen.</div></>}
      {typ==="gespraech"&&<>
        <label className="lbl">Thema / Wunschtermin</label>
        <textarea className="inp ta" rows={3} value={detail} onChange={e=>setDetail(e.target.value)} placeholder={tt("z. B. Gespräch über Einsatzgebiet, gern Di/Mi")}/></>}
      {typ==="vorschuss"&&<>
        <label className="lbl">Betrag (€)</label>
        <input className="inp" type="number" value={betrag} onChange={e=>setBetrag(e.target.value)} placeholder={tt("z. B. 300")}/>
        <label className="lbl">{tt("Anmerkung (optional)")}</label>
        <textarea className="inp ta" rows={3} value={detail} onChange={e=>setDetail(e.target.value)} placeholder={tt("Optional …")}/></>}
      {typ==="tausch"&&<>
        <label className="lbl">Welche Schicht?</label>
        <select className="inp" value={von} onChange={e=>setVon(e.target.value)}>
          <option value="">{tt("— Schicht wählen —")}</option>
          {(shifts||[]).map((s,i)=>{const lbl=`${tt(DAYS_S[s.tag])} ${dateLabel(s.start)} · ${s.baustelle} (${s.funktion||"—"})`;
            return<option key={i} value={lbl}>{lbl}</option>;})}</select>
        <label className="lbl">Tausch-Wunsch (mit wem / warum)</label>
        <textarea className="inp ta" rows={3} value={detail} onChange={e=>setDetail(e.target.value)} placeholder={tt("z. B. mit Saad tauschen — Familientermin")}/>
        <div className="hint" style={{marginTop:8}}>Die Einsatzleitung entscheidet und trägt den Plan um — die Antwort siehst du hier unter „Anträge“.</div></>}
      <div className="m-actions">
        <button className="btn-ghost" onClick={onClose} disabled={busy}>{tt("Abbrechen")}</button>
        <button className="btn-prim" style={{width:"auto"}} onClick={ok} disabled={busy}>{busy?tt("Wird gesendet …"):tt("Senden")}</button></div>
    </div></div>);
}



// --- Montage assure par src/main.jsx (App deja exporte plus haut) ---
