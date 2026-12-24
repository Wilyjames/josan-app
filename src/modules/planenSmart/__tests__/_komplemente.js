// S6-PLANEN (23.12.2026, clé josan:zwilling_eins_1223, AUS) — LA LISTE FERMÉE de mes compléments dans App.jsx, figé à l'octet par d'autres bancs.
// Paires exactes [aujourd'hui, avant], chacune trouvée EXACTEMENT une fois (vorParcours, src/__tests__/c2-parcours-1222/_komplemente.js). Aucune ligne ajoutée.
export const PLANEN_KOMPLEMENTE_APP = Object.freeze([
<<<<<<< HEAD
  // A1 24.12 : das Satzfeld zum Fragen für Teamleiter (Schlüssel planung:frage_lesen_1224)
  ["sprache={LANG} nurLesen={nurLesen} profil={drole}\n      onUebernehmen", "sprache={LANG} nurLesen={nurLesen}\n      onUebernehmen"],
=======
  // Statistik-Gegenprobe (543fa3d424b, 24.12) : der Lohn kommt aus der Ablage und wird so genannt ; drei Zeilen, an Ort und Stelle
  ["import { LohnJeEinsatz, LohnAusAblage, NichtGelesen,", "import { LohnJeEinsatz, NichtGelesen,"],
  ["<LohnAusAblage an={!!(SE&&erg&&erg[0]&&erg[0].ausAgregat)} lohn={SE?SE.lohn:null} anker=\"finanzen.lohn-aus-ablage\"/>{SE&&SE.lohn-sum.lohn>0.005&&!(erg&&erg[0]&&erg[0].ausAgregat)&&", "{SE&&SE.lohn-sum.lohn>0.005&&"],
  ["<LohnAusAblage an={!!(SE&&erg&&erg[0]&&erg[0].ausAgregat)} lohn={SE?SE.lohn:null} anker=\"finanzen.lohn-aus-ablage-zeit\"/><LohnJeEinsatz anker=\"finanzen.lohn-je-monat\" rest={mode===\"monat\"&&SE&&!(erg&&erg[0]&&erg[0].ausAgregat)?", "<LohnJeEinsatz anker=\"finanzen.lohn-je-monat\" rest={mode===\"monat\"&&SE?"],
>>>>>>> c4/a1-verw-rueckweg-1224
  // Zug 32 (d91e0d1d502) : la ligne « Lizenzen » de la page du compte, sous la clé josan:wily_stimme_1224
  ["{pwOpen&&<PasswordModal onClose={()=>setPwOpen(false)} toast={toast} demo={demoOn}/>}{/* 24.12.2026 (COORD, voix de Wily) : la page des licences des programmes servis avec l'app (public/lizenzen.html), tout en bas. AUS : rien. */(()=>{try{return schalterAn(\"josan:wily_stimme_1224\");}catch{return false;}})()&&<div className=\"fns\" data-anker=\"konto.lizenzen\" style={{marginTop:18,textAlign:\"center\"}}><a href=\"/lizenzen\" target=\"_blank\" rel=\"noopener\" style={{color:\"inherit\",textDecoration:\"underline\",textUnderlineOffset:3,display:\"inline-block\",padding:\"10px 14px\"}}>{tt(\"Lizenzen\")}</a></div>}", "{pwOpen&&<PasswordModal onClose={()=>setPwOpen(false)} toast={toast} demo={demoOn}/>}"],
  // Zug 32 (4e7ef92ba20) : un seul Ja dans Wily pour copier un jour ou une semaine ; écrit sur six lignes de plus, replié par A1 (24.12) sans changer le code
  ["Duplizieren={nurLesen?null:(bi,von,ziele,opt)=>{const b=week.blocks[bi];if(!b)return;const bogen={bi,von,ziele,teile:{infos:true,team:true,material:true},modi:Object.fromEntries(ziele.map(d=>[d,zielBelegt(b,d)?\"\":DUP_MODUS.UEBERSCHREIBEN]))}; /* 24.12 (« un seul Ja suffit dans Josan ») : le Ja déjà donné et aucune décision ouverte (aucun jour cible occupé) : la même `dupAusfuehren` que le bouton « Duplizieren », avec toutes ses gardes. Un jour cible occupé : la feuille s'ouvre et demande, comme toujours. */ if(opt&&opt.ja&&ziele.length&&ziele.every(d=>bogen.modi[d])){let nein=null;return frischDann(week,()=>dupAusfuehren(bogen),(t)=>{nein=tt(t);toast(nein,\"warn\");}).then((ok)=>ok===true?true:(nein||tt(\"Der Plan hat Nein gesagt: Der Grund steht dort.\")));} setDupBogen(bogen);}}   /* S6 : la même feuille que « Tag duplizieren », jours déjà choisis */ onWocheKopieren={nurLesen?null:()=>{const m=revDate(week&&week.monday);if(!m)return tt(\"Diese Woche hat kein Datum.\");const n=new Date(m);n.setDate(m.getDate()+7);const zt=weekTagFor(n); if(data.weeks.some(x=>x.tag===zt)){toast(tt(\"Zielwoche existiert bereits\"),\"warn\");return tt(\"Zielwoche existiert bereits\");} copyWeek(wi,tuerFuerName);return new Promise(res=>setTimeout(()=>res((weeksJetzt.current||[]).some(x=>x.tag===zt)?true:tt(\"Der Plan hat die Woche nicht kopiert. Der Grund steht dort.\")),700));}}", "Duplizieren={nurLesen?null:(bi,von,ziele)=>{const b=week.blocks[bi];if(!b)return;setDupBogen({bi,von,ziele,teile:{infos:true,team:true,material:true},modi:Object.fromEntries(ziele.map(d=>[d,zielBelegt(b,d)?\"\":DUP_MODUS.UEBERSCHREIBEN]))});}}   /* S6 : la même feuille que « Tag duplizieren », jours déjà choisis */ onWocheKopieren={nurLesen?null:()=>copyWeek(wi,tuerFuerName)}"],
  ["  const weeksJetzt=useRef(null);weeksJetzt.current=data.weeks;   /* 24.12 : l'ordre venu de Josan relit si la semaine copiée est là */   const [dupBogen", "  const [dupBogen"],
  ["bis:Date.now()+10000});return eintraege.length>0;};   /* 24.12 : `true` quand quelque chose est écrit (lu par l'ordre venu de Josan) */", "bis:Date.now()+10000});};"],
  // A1 24.12 : Tagesübersicht, seulement ce qui demande une décision (lib/cockpitIst1224.js) ; d'abord, elles touchent des lignes des paires suivantes
  ["import { warnungenBuendeln, doppelOrte } from \"../lib/cockpitWarnungen1224.js\"; import { absageKommt, istTeilen } from \"../lib/cockpitIst1224.js\"; import IstWiePlan from \"../modules/smart/IstWiePlan.jsx\"; ", "import { warnungenBuendeln, doppelOrte } from \"../lib/cockpitWarnungen1224.js\"; "],
  ["m.text.startsWith(\"✋ ABSAGE\")&&absageKommt(m.text,now)).forEach(", "m.text.startsWith(\"✋ ABSAGE\")).forEach("],
  ["const istOffen=Object.entries(ist||{}).filter(([,r])=>r&&r.st===\"offen\");const istPlan=istOffen.length?allEinsaetze(data):[],istTeil=istTeilen(istOffen,(id)=>istPlan.find(x=>x.id===id));", "const istOffen=Object.entries(ist||{}).filter(([,r])=>r&&r.st===\"offen\");"],
  ["t={`Ist-Zeiten bestätigen${istTeil.abweichend.length?` (${istTeil.abweichend.length})`:\"\"}`}", "t={`Ist-Zeiten bestätigen (${istOffen.length})`}"],
  ["{[istTeil.abweichend,istTeil.gleich].map((teil,nr)=><IstWiePlan key={nr} an={nr===1} zahl={teil.length}>{teil.map(([id,r])=>{const e=istPlan.find(x=>x.id===id);", "{istOffen.map(([id,r])=>{const e=allEinsaetze(data).find(x=>x.id===id);"],
  ["istEntscheidGlockeNach(istZusage,notificationsRepository,id,{st:\"abgelehnt\"});}}>{tt(\"ablehnen\")}</button></div>);})}</IstWiePlan>)}", "istEntscheidGlockeNach(istZusage,notificationsRepository,id,{st:\"abgelehnt\"});}}>{tt(\"ablehnen\")}</button></div>);})}"],
  ["planenSmartAn } from \"../modules/planenSmart/schalter.js\"; import { wochenHinweiseMelden } from \"../modules/planenSmart/planung/planHinweise.js\"; import { UnklarGruppen, IstLuecken } from \"../modules/planenSmart/planung/Luecken.jsx\"; /* S6-PLANEN */ import { ", ""],   // l.281
  [" kontoId={(props.account&&props.account.id)||null}", ""],   // l.5891
  [" machbar={planenSmartAn()?{week,matrix:distQ.data||null,posten:{bi,d,funktion:zielFn,adresse:bAddr,baustelle:b.titles[d]||\"\"},onBett:oeffneZiel?()=>oeffneZiel({view:\"unterkunft\"}):null}:null}", ""],   // l.10512
  ["(werte.tage||[werte.d]).some((d)=>monatSperrt(d)))return false;   /* S6 : un ordre sur plusieurs jours, chaque jour passe la garde du mois */", "monatSperrt(werte.d))return false;"],   // l.11337
  ["Duplizieren={nurLesen?null:(bi,von,ziele)=>{const b=week.blocks[bi];if(!b)return;setDupBogen({bi,von,ziele,teile:{infos:true,team:true,material:true},modi:Object.fromEntries(ziele.map(d=>[d,zielBelegt(b,d)?\"\":DUP_MODUS.UEBERSCHREIBEN]))});}}   /* S6 : la même feuille que « Tag duplizieren », jours déjà choisis */ onWocheKopieren={nurLesen?null:()=>copyWeek(wi,tuerFuerName)} on", ""],   // l.11339
  ["const unklarFaelle=[];   /* S6-PLANEN : le même tri, avec ce qu'il faut pour nommer la donnée qui manque */", ""],   // l.11616
  ["if(hausStufeSeau(st)===\"unklar\")unklarFaelle.push({maId:m.id,name:m.name,start:startVon(m.name),addr:b.addr,baustelle:clean(b.titles&&b.titles[d])||clean(D.kunde)||`#${bi+1}`});", ""],   // l.11655
  ["{planenSmartAn()?<UnklarGruppen faelle={unklarFaelle} onAdressen={nurLesen?null:()=>setAdrOffen(true)}/>:null}", ""],   // l.11717
  ["{planenSmartAn()?<IstLuecken einsaetze={E} montag={week.monday} befund={befund} ist={frischGelesen(\"state:ist\")?ist:null} nurLesen={nurLesen} maIdVon={(n)=>{const m=personDerZelle(data.stammdaten,{gemeldet:n}).ma;return m?m.id:null;}}/>:null}", ""],   // l.11829
  ["istDaten:{einsaetze:E,montag:week.monday,befund,ist:frischGelesen(\"state:ist\")?ist:null,nurLesen,maIdVon:(n)=>{const m=personDerZelle(data.stammdaten,{gemeldet:n}).ma;return m?m.id:null;}},", ""],   // A1 SMART 24.12 : « Fordere die Ist-Zeiten an », les mêmes données que le bandeau Plan / Ist
  ["if(view===\"plan\")wochenHinweiseMelden({week,planSaetze:view===\"plan\"?planSaetze:undefined,fahrten:menueWelt.fahrtNachPlanaenderung});", ""],   // A1 SMART 24.12 : les phrases du plan arrivent en tête de « Zu tun »
  ["import { warnungenBuendeln, doppelOrte } from \"../lib/cockpitWarnungen1224.js\"; ", ""],   // A1 24.12 : Tagesübersicht, une ligne par fait avec ses jours (lib/cockpitWarnungen1224.js)
  ["${doppelOrte(d)}`,tag:d.tag,nach:doppelOrte(d),c:C.amber", "`,c:C.amber"],
  ["tag:e.tag,nach:\"— aber\",", ""],
  ["(${tt(DAYS[b.tag])})`,tag:b.tag,c:", "(${tt(DAYS[b.tag])})`,c:"],
  ["tag:b.tag,nach:\") — zählt\",", ""],
  ["tag:+d,nach:\" — \",", ""],
  ["${tt(\"Ursache klären\")}`,tag:b.tag,c", "${tt(\"Ursache klären\")}`,c"],
  ["tag:e.tag,nach:\" als „kann nicht“\",", ""],
  ["const uw=warnungenBuendeln(warns.filter(w=>!seen.has(w.t)&&seen.add(w.t)),{t:tt,rot:C.red});", "const uw=warns.filter(w=>!seen.has(w.t)&&seen.add(w.t));"],
].map((p) => Object.freeze(p)));

/** Mes commits qui touchent App.jsx, un par un. Un état intermédiaire ne porte pas encore toute la liste : il est nommé ici, et l'état FINAL reste prouvé à l'octet par les bancs qui lisent vorParcours. */
export const PLANEN_COMMITS_APP = Object.freeze([
  "07b2ce3cdd9ef71df8be04bc2f6d119f8d01aeec",
  "28d6fdb07467e494ffdc4b09c5950448dd7bb0f4",
  "d9a41ada51b253588cf503815f59dbabcc496aa8",
  "6cd3e6fb080481294e00e9a893aae9e8d88625fb",
  "44b82bd94647ad209f0640d2afcd9d51744cbf8b",
  "a1ab5ed38233cc503e67bd9107df442dcc9be777",
  "57208a1b180349c4745f6e9021576289f203624f",   // A1 24.12
  "716c04da607ea96c28736ae4636e2c2d8e0cb594",   // A1 24.12
  "0127e82508c95beaaf70eca060ade269c30d8eaa",   // A1 24.12
  "9d5ddc21feae3148362c00dfbc459596f6c3a1f2",   // A1 24.12
  "6db332ade97b81999e03275e5e98195fc2130ef7",   // A1 24.12
  "f552d172a1d9e8926a0bfe3adc7c04506725987a",   // A1 24.12
  "ca8acf40072f5362e1baf9ff59f0823036c4b83a",   // A1 24.12
  "4e7ef92ba20deae2c66ccd907659844050fc5873",   // Zug 32 / A1 24.12
  "d91e0d1d5022d79500141ef85824b066b43b6a47",   // Zug 32 / A1 24.12
  "17d52e4e0bd9afe7c381c29cd81c9db02bcf70b7",   // Zug 32 / A1 24.12
  "fdbfa0340b74afd7c7bdf197b5c3753da0e0587a",   // Zug 32 / A1 24.12
  "543fa3d424b08b7ac9907e527cc0b4c5041071b8",   // Statistik-Gegenprobe 24.12
  "31cc31af554318715fd28cf785b02028702caa7d",   // A1 24.12 : Teamleiter fragt
]);
