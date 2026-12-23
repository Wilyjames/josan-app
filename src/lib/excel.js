import { tagGeplant } from "./tagMarken.js";
import * as XLSX from "xlsx";
import { tt } from "../i18n.js"; import { dateiAusgeben } from "./dateiAusgabe.js";   // MOBIL-B (30.11.2026) : la porte de sortie commune
import { clean, isX, normTel, slug, fmtH, gleicherName } from "./format.js";
import { DAYS, DAYS_S, excelDate, isoDay, isoWeek, revDate, heuteIso, montagVonWeekTag } from "./dates.js";
import { ROLLEN_DEF } from "./roles.js";
import { emptyBlock, weekEinsaetze, zusatzNormalisieren } from "./woche.js";
// S1 (29.09.2026, clause 231) : la porte unique du niveau Kasten et la lettre
// du gabarit. Citées, jamais recopiées.
import { nachweisNormalisieren, buchstabeVon } from "./nachweis.js";
import { matNormalisieren } from "./atws.js";
import { funktionAnzeige, funktionenTeilen } from "./funktionen.js"; import { materialDesTages } from "./planMaterial1223.js";

// ---------- Excel Import (liest auch A=Ansprechpartner, R=Treffpunkt) ----------
// Bloc 27b : App.jsx charge ce fichier À LA DEMANDE (import dynamique) —
// xlsx sort ainsi du chunk principal. leseWorkbook évite à l'appelant
// d'importer xlsx lui-même.
export const leseWorkbook=(buf)=>XLSX.read(buf,{type:"array",cellDates:true});
export const cellV=(ws,a)=>ws[a]?(ws[a].v??ws[a].w??""):"";
export const addr=(c,r)=>XLSX.utils.encode_cell({c:c-1,r:r-1});
export const vv=(ws,c,r)=>clean(cellV(ws,addr(c,r)));
export function sheetMaxRow(ws){const ref=ws["!ref"];if(!ref)return 520;return XLSX.utils.decode_range(ref).e.r+1;}
// ------------------------------------------------------------
//  S062-2 / S062-4 — UNE CELLULE TAPEE A LA MAIN VALAIT ZERO.
//
//  Le classeur rend un NOMBRE quand la cellule est numerique — le cas normal,
//  et il ne change pas. Mais une colonne collee depuis un courriel, ou une
//  cellule mise en « texte » par le comptable, rend la CHAINE « 1.234,56 ».
//  `+"1.234,56"` vaut NaN, `NaN||0` vaut 0 : la facture entrait a zero euro,
//  sans une ligne de journal. Meme chose pour la consommation et le prix du
//  carburant en S7/S8 (« 8,5 » devenait NaN, donc l'ancienne valeur restait).
//
//  Un seul lecteur, ici : le point est un separateur de milliers quand il est
//  suivi d'exactement trois chiffres, la virgule est la decimale. Ce qui ne se
//  lit pas rend NaN, et l'appelant decide quoi en faire.
// ------------------------------------------------------------
export function zahlAusZelle(v){
  if(typeof v==="number")return Number.isFinite(v)?v:NaN;
  if(v instanceof Date)return NaN;
  const t=clean(v==null?"":String(v)).replace(/\s/g,"").replace(/[€%]/g,"");
  if(!t)return NaN;
  if(/^[+-]?[1-9]\d{0,2}(?:\.\d{3})+(?:,\d+)?$/.test(t))return Number(t.replace(/\./g,"").replace(",","."));
  if(!/^[+-]?(?:\d+(?:[.,]\d+)?|[.,]\d+)$/.test(t))return NaN;
  return Number(t.replace(",","."));
}
/** Le meme lecteur, avec zero pour « illisible » — la forme que les colonnes
 *  d'argent du registre employaient deja (`+g(...)||0`). */
// (F22b, 11.11.2026 : `geldAusZelle` n'avait plus aucun lecteur — retiré ; les colonnes d'argent lisent `zahlAusZelle`.)

// ------------------------------------------------------------
//  S062-8 — « 0000 » ETAIT UN MOT DE PASSE PUBLIC.
//
//  Le PIN de connexion d'un salarie importe valait les quatre derniers
//  chiffres de son telephone — et « 0000 » quand aucun telephone n'etait
//  donne. `legacy/App.jsx` l.3296 retombe de son cote sur le MEME « 0000 »
//  pour une fiche sans PIN : un compte sans telephone s'ouvrait donc avec
//  quatre zeros, pour qui connaissait un nom.
//
//  Un PIN qu'on ne devine pas prend sa place. Il est tire du generateur du
//  navigateur quand il existe (`crypto.getRandomValues`), sinon de
//  `Math.random` — ce second cas n'est PAS une garantie cryptographique, et
//  c'est encore sans comparaison meilleur qu'une constante.
//
//  CE QUI RESTE A FAIRE, ET QUI N'EST PAS DANS CE FICHIER : retirer le repli
//  « 0000 » de la porte de connexion (`legacy/App.jsx` l.3296) et exiger un
//  changement a la premiere ouverture. Sans cela, une fiche posee par un autre
//  chemin garde l'ancien trou. C'est signale a la coordination.
// ------------------------------------------------------------
// 27.10.2026 (R3.2) : l'import ne l'appelle plus (plus aucun PIN posé) ; gardé pour son banc.
export function neuePin(){
  const c=globalThis.crypto;
  if(c&&typeof c.getRandomValues==="function"){
    const a=new Uint32Array(1);
    // Le rejet des restes evite le biais du modulo : 2^32 n'est pas un
    // multiple de 10 000, et les 1 296 premiers tirages seraient plus probables.
    const grenze=Math.floor(4294967296/10000)*10000;
    for(let i=0;i<64;i++){c.getRandomValues(a);if(a[0]<grenze)return String(a[0]%10000).padStart(4,"0");}
  }
  return String(Math.floor(Math.random()*10000)).padStart(4,"0");
}
export function pickVal(ws,b,r,label){
  let v=vv(ws,b+4,r);if(v&&v!==label)return v;
  for(let o=0;o<=8;o++){const x=vv(ws,b+o,r);if(x&&x!==label)return x;}
  return "";}
export function parseWorkbook(wb){
  // 27.10.2026 (R3.2) : l'import ne pose plus de PIN (ni dispoPin « 2026 », ni PIN de fiche) — la connexion PIN est éteinte.
  const weeks=[];let stammdaten={mitarbeiter:[],verbrauch:8,preis:2,loehne:{},psa:{},rollen:{...ROLLEN_DEF}};
  // 16.09.2026 : ce que le classeur a VRAIMENT fourni, distinct des défauts
  // ci-dessus — la fusion (stammdatenZusammenfuehren) ne remplace un réglage
  // de la maison que par une valeur lue dans une cellule.
  const blatt={stammdaten:false,verbrauch:null,preis:null};
  const sd=wb.Sheets["Stammdaten"];
  // S062-3 / S062-6 — L'IMPORT S'ARRETAIT A LA LIGNE 220, L'EXPORT NON.
  // `exportWorkbook` ecrit `4+i` sans plafond ; au-dela de 217 salaries, un
  // aller-retour par le classeur en PERDAIT en silence. On lit donc jusqu'ou
  // la feuille va vraiment, sans jamais descendre sous l'ancien plafond.
  if(sd){const sdMax=Math.max(220,sheetMaxRow(sd));for(let r=4;r<=sdMax;r++){const name=clean(cellV(sd,`H${r}`));
    if(name){const tel=normTel(cellV(sd,`J${r}`));
      const gebRaw=cellV(sd,`T${r}`);
      const geb=gebRaw instanceof Date?isoDay(gebRaw):(typeof gebRaw==="number"?isoDay(excelDate(gebRaw)):clean(gebRaw).replace(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/,(m,t,mo,j)=>`${j}-${mo.padStart(2,"0")}-${t.padStart(2,"0")}`));   // audit 11.11 (mod-lib T3) : un Geburtstag en texte allemand se range en ISO, comme les autres
      stammdaten.mitarbeiter.push({id:slug(name),name,start:clean(cellV(sd,`I${r}`)),tel,
        // 16.09.2026 : la langue reste VIDE quand la cellule l'est. Le « de » par
        // défaut se pose à la fusion, et seulement pour une fiche NOUVELLE —
        // sinon un classeur sans colonne U remettait chaque Mitarbeiter en allemand.
        geburtstag:geb||"",sprache:clean(cellV(sd,`U${r}`)).toLowerCase(),
        notfallName:clean(cellV(sd,`V${r}`)),notfallTel:normTel(cellV(sd,`W${r}`))});}}
    // S062-4 : « 8,5 » tape a la main n'est plus NaN, donc plus ignore.
    const v=zahlAusZelle(cellV(sd,"S7")),p=zahlAusZelle(cellV(sd,"S8"));
    if(Number.isFinite(v)&&v)stammdaten.verbrauch=v;if(Number.isFinite(p)&&p)stammdaten.preis=p;
    blatt.stammdaten=true;blatt.verbrauch=(Number.isFinite(v)&&v)||null;blatt.preis=(Number.isFinite(p)&&p)||null;}
  const names=wb.SheetNames.filter(n=>/^\d\d\.\d\d-\d\d\.\d\d\.\d\d$/.test(n));
  for(const wn of names){const ws=wb.Sheets[wn];
    let monday=cellV(ws,"C4");if(typeof monday==="number")monday=excelDate(monday);
    if(!(monday instanceof Date)||isNaN(monday)){monday=montagVonWeekTag(wn);}   // audit 11.11 (mod-lib T4) : « 28.12-03.01.27 » commence en 2026 — l'année écrite est celle du dimanche (n°191)
    const blocks=[];let cur=null;const maxRow=Math.max(520,sheetMaxRow(ws));
    for(let r=1;r<=maxRow;r++){const mk=clean(cellV(ws,`A${r}`));
      if(mk==="T"){if(cur)blocks.push(cur);cur=emptyBlock();
        for(let d=0;d<7;d++)cur.titles[d]=vv(ws,2+d*9,r);}
      else if(cur&&mk==="D"){for(let d=0;d<7;d++){const b=2+d*9,D=cur.days[d];
        D.ln=vv(ws,b+1,r);D.lo=vv(ws,b+2,r);D.re=vv(ws,b+3,r);D.uhrzeit=vv(ws,b+4,r);D.kunde=vv(ws,b+5,r);D.anr=vv(ws,b+6,r);}}
      else if(cur&&mk==="P"){const row={perDay:[]};
        // 17.09.2026 : « 300 SAS / 250 BE » dans la cellule fonction = une personne,
        // deux fonctions (Zweitfunktion). Une écriture simple reste simple.
        // S1 (29.09.2026, clause 231) : c+6 = `lnwBuchstabe`. Une valeur qui
        // n'est pas une lettre du catalogue est EFFACÉE, pas rabattue sur une
        // approchante : elle s'imprimerait sur un document facturé.
        for(let d=0;d<7;d++){const b=2+d*9;const fz=funktionenTeilen(vv(ws,b,r));
          const lb=buchstabeVon(vv(ws,b+6,r));
          row.perDay.push({funktion:fz.funktion,zweitfunktion:fz.zweitfunktion,gemeldet:vv(ws,b+4,r),abgerechnet:vv(ws,b+5,r),auto:vv(ws,b+7,r),...(lb?{lnwBuchstabe:lb}:{})});}
        cur.pers.push(row);}
      else if(cur&&mk==="A"){for(let d=0;d<7;d++){const b=2+d*9;cur.days[d].ap=pickVal(ws,b,r,"Ansprechpartner");}}
      else if(cur&&mk==="R"){for(let d=0;d<7;d++){const b=2+d*9;cur.days[d].tp=pickVal(ws,b,r,"Treffpunkt");}}
      // Update 2 (29.09.2026) : la ligne `Z` porte le Zusatz de la cellule,
      // en JSON, a l'offset b+4 — la meme place que les lignes `A` et `R`,
      // parce que l'offset 0 du premier jour est deja pris par l'etiquette.
      // Une cellule ILLISIBLE n'est pas jetee : son texte devient une
      // bemerkung `roh`, et l'ecran la montre au lieu de la perdre en silence
      // (concept, update 2 : « pas de faux succes »).
      //
      // 29.09.2026, CORRECTION : cette cellule se lit par `cellV`, PAS par
      // `vv`. `vv` appelle `clean`, qui reduit toute suite d'espaces a une et
      // rogne les bords — sur le JSON entier, donc A L'INTERIEUR des chaines.
      // « ACHTUNG  MAßNAHME IST NICHT VON JOSAN » (deux espaces, 38
      // caracteres, mesure D1) revenait d'un aller-retour Excel avec une
      // espace et sans son espace finale : le `roh` cessait d'etre retrouvable
      // dans le classeur, et c'est exactement ce que le contrat lui demande.
      else if(cur&&mk==="Z"){for(let d=0;d<7;d++){const b=2+d*9;
        const zelle=cellV(ws,addr(b+4,r));const raw=typeof zelle==="string"?zelle:String(zelle??"");
        if(!raw.trim())continue;
        let z;
        try{z=zusatzNormalisieren(JSON.parse(raw));}catch{z=null;}
        if(!z)z=zusatzNormalisieren({bemerkungen:[{text:raw,roh:raw,quelle:"import",kategorie:"sonstiges"}]});
        if(z)cur.days[d].z=z;}}
      // S1 (29.09.2026, clause 231) : la ligne `N`, le Nachweis du KASTEN.
      // Elle se lit par `cellV` et NON par `vv`, pour la même raison que la
      // ligne `Z` : `vv` appelle `clean`, qui réduit les suites d'espaces À
      // L'INTÉRIEUR des chaînes du JSON. Un Kopf contenant deux espaces
      // reviendrait avec une seule.
      // Une cellule ILLISIBLE n'est pas remplacée par un Nachweis vide : elle
      // est IGNORÉE, et le Kasten se relit « zu ergänzen ». Un Nachweis vide
      // affirmerait qu'aucun gabarit n'a jamais été choisi ; l'absence, elle,
      // se lit comme ce qu'elle est.
      else if(cur&&mk==="N"){const zelle=cellV(ws,addr(6,r));
        const raw=typeof zelle==="string"?zelle:String(zelle??"");
        if(raw.trim()){let nw;
          try{nw=nachweisNormalisieren(JSON.parse(raw));}catch{nw=null;}
          if(nw)cur.nachweis=nw;}}
      // Update 15 (28.09.2026, clause 220) : la ligne M gagne DEUX offsets
      // libres — b+2 = nombre de Box (ATWS seulement), b+3 = unité. L'unité
      // n'avait jamais été exportée : « 130 m » revenait « 130 » d'un
      // aller-retour Excel, et la recette de l'update 15 demande que LES DEUX
      // valeurs restent. `matNormalisieren` tranche la question « est-ce un
      // ATWS ? » une seule fois — un « 4 Box » tapé sur une Erdungsgarnitur
      // n'entre pas dans le modèle.
      else if(cur&&mk==="M"){for(let d=0;d<7;d++){const b=2+d*9;const nm=vv(ws,b,r);
        if(nm)cur.mat.push(matNormalisieren({tag:d,name:nm,menge:vv(ws,b+1,r),boxen:vv(ws,b+2,r),
          einheit:vv(ws,b+3,r),status:vv(ws,b+4,r),standort:vv(ws,b+5,r)}));}}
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
  return{weeks,stammdaten,blatt};}

// ============================================================
//  16.09.2026 — LA FUSION D'UN IMPORT AVEC CE QUE LA MAISON A DÉJÀ.
//
//  Mesuré en production le 16.09 après l'import de « Josan-Baukasten-
//  KW37-KW38.xlsx » : `loadFile` (App.jsx) partait du blob DU FICHIER et n'y
//  recopiait que neuf champs nommés un par un (dispoPin, loehne, psa,
//  baustellenAdr, rollen, zuschlaege, chefTel, fuelBudget, zielStunden). Tout
//  le reste du blob de la maison partait à chaque import : le catalogue des
//  clients (`kunden`), celui des fonctions (`funktionen`, commit 70de0d33 du
//  jour même), le régime des documents (`dokumentRegel`), `istToleranz`,
//  `urlaubTage`, `pausenregel` — et `verbrauch`/`preis` revenaient à 8/2 dès
//  que le classeur n'avait pas de feuille Stammdaten. Pour un Mitarbeiter
//  déjà connu, la fiche du fichier REMPLAÇAIT la sienne en entier (seul le
//  PIN survivait) : email, contrat (`vertrag`), `setupOk`, tout ce que
//  l'écran avait posé et que le classeur ignore, effacé en silence.
//
//  LA RÈGLE, écrite : la maison est la base, le classeur y DÉPOSE.
//    · un réglage que le classeur ne connaît pas n'est jamais touché ;
//    · `verbrauch`/`preis` ne changent que si une cellule les porte (S7/S8) ;
//    · un Mitarbeiter connu garde sa fiche ; les cellules NON VIDES du
//      classeur la mettent à jour ; son PIN reste le sien ;
//    · un Mitarbeiter nouveau entre tel quel, langue « de » à défaut ;
//    · le journal `imports` s'allonge (même nom de fichier → remplacé).
//  Le premier import (aucun blob en place) garde le comportement d'origine :
//  le fichier fait tout, avec les défauts de parseWorkbook.
//
//  Ces deux fonctions sont PURES et bancées
//  (src/__tests__/excel-import-zusammenfuehren.test.js) ; loadFile ne fait
//  plus que les appeler.
// ============================================================
/** La clé sous laquelle loadFile photographie ce qu'il va remplacer, AVANT
 *  de le remplacer — les semaines écrasées (forme packée) et le blob. Même
 *  convention que backup.js (`backup:<geste>:latest`). Sans elle, le 16.09,
 *  la semaine 07.09 n'avait aucune voie de retour. */
export const EXCEL_IMPORT_BACKUP_KEY="backup:excel-import:latest";
const ohneLeere=(o)=>Object.fromEntries(Object.entries(o||{}).filter(([,v])=>v!==""&&v!==null&&v!==undefined));
export function stammdatenZusammenfuehren(alt,neu,{blatt={},dateiName="Import",wochen=0,jetzt=new Date()}={}){
  const n=neu&&typeof neu==="object"?neu:{mitarbeiter:[]};
  const eintrag={name:dateiName,ts:jetzt.toISOString(),n:wochen};
  // 27.10.2026 (R3.2) : un PIN venu du fichier n'entre pas (connexion PIN éteinte) ; celui d'une fiche connue reste jusqu'au script de retrait.
  const ohnePin=(m)=>{const r={...(m||{})};delete r.pin;return r;};
  const neueFiche=(m)=>({...ohnePin(m),sprache:clean(m&&m.sprache)||"de"});
  if(!alt||typeof alt!=="object"){const nOhne={...n};delete nOhne.dispoPin;return{...nOhne,mitarbeiter:(n.mitarbeiter||[]).map(neueFiche),imports:[eintrag]};}
  const byId=new Map((alt.mitarbeiter||[]).map(m=>[m.id,m]));
  // A3-PERSONAL (23.12.2026) : le classeur ne connaît que le nom (id = nom raccourci) ; une personne créée dans l'app porte un autre id et
  // revenait en DOUBLE. Un nom porté par UNE seule fiche la désigne ; porté par deux, on ne devine pas.
  const nachName=(name)=>{const l=(alt.mitarbeiter||[]).filter(x=>x&&x.id&&gleicherName(x.name,name));return clean(name)&&l.length===1?l[0]:null;};
  (n.mitarbeiter||[]).forEach(m=>{const o=byId.get(m.id)||byId.get((nachName(m.name)||{}).id);
    byId.set(o?o.id:m.id,o?{...o,...ohneLeere(ohnePin(m)),id:o.id}:neueFiche(m));});
  const prevImp=Array.isArray(alt.imports)?alt.imports:[];
  const b=blatt||{};
  return{...alt,
    mitarbeiter:[...byId.values()],
    verbrauch:b.verbrauch!=null?b.verbrauch:(alt.verbrauch!=null?alt.verbrauch:n.verbrauch),
    preis:b.preis!=null?b.preis:(alt.preis!=null?alt.preis:n.preis),
    rollen:{...ROLLEN_DEF,...(alt.rollen||{})},
    imports:[...prevImp.filter(x=>!x||x.name!==dateiName),eintrag]};}
/** Les SEMAINES : on accumule (continuité annuelle). Une semaine ré-importée
 *  (même tag) est remplacée, les autres restent ; le tout trié par lundi.
 *  Rend aussi QUELS tags ont été remplacés et lesquels sont nouveaux — c'est
 *  ce que la photo et le Verlauf doivent nommer. */
export function wochenZusammenfuehren(alte,neue){
  const impTags=new Set((neue||[]).map(w=>w.tag));
  const alteTags=new Set((alte||[]).map(w=>w.tag));
  const kept=(alte||[]).filter(w=>!impTags.has(w.tag));
  const weeks=[...kept,...(neue||[])].sort((a,b)=>String(a.monday||"").localeCompare(String(b.monday||"")));
  return{weeks,ersetzt:[...impTags].filter(t=>alteTags.has(t)),neu:[...impTags].filter(t=>!alteTags.has(t))};}

// ---------- Excel Export (mit A/R-Zeilen, roundtrip-fähig) ----------
export function exportWorkbook(data,{notfallkontakt=false}={}){   // VW-04 · K26.7e : les deux colonnes du contact d'urgence sont VERROUILLÉES tant que personne ne prouve le droit — explication en fin de fichier
  const wb=XLSX.utils.book_new();
  const sd={};const set=(a,v)=>{sd[a]={v,t:typeof v==="number"?"n":"s"};};
  set("H3","MITARBEITER");set("I3","STARTPUNKT");set("J3","TELEFON");set("S7",data.stammdaten.verbrauch);set("S8",data.stammdaten.preis);
  set("T3","GEBURTSTAG");set("U3","SPRACHE");if(notfallkontakt){set("V3","NOTFALLKONTAKT NAME");set("W3","NOTFALLKONTAKT TEL");}   // VW-04 · K26.7e : sans le droit, PAS de colonne — ni en-tête, ni cellule
  data.stammdaten.mitarbeiter.forEach((m,i)=>{set(`H${4+i}`,m.name);set(`I${4+i}`,m.start||"");set(`J${4+i}`,m.tel||"");
    set(`T${4+i}`,m.geburtstag||"");set(`U${4+i}`,m.sprache||"");if(notfallkontakt){set(`V${4+i}`,m.notfallName||"");set(`W${4+i}`,m.notfallTel||"");}});   // VW-04 · K26.7e : la cellule reste VIDE (pas de garniture) — `ohneLeere` (l.225) n'écrase alors rien au retour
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
      // S1 (29.09.2026, clause 231) : c+6 = `lnwBuchstabe`, la surcharge de la
      // lettre du gabarit. L'offset était libre (la ligne `P` employait 0, 4, 5
      // et 7). `S` n'écrit rien pour une valeur vide : une ligne sans surcharge
      // produit exactement la même cellule qu'avant.
      b.pers.forEach(p=>{S(`A${r}`,"P");for(let d=0;d<7;d++){const x=p.perDay[d],c=2+d*9;
        S(addr(c,r),funktionAnzeige(x.funktion,x.zweitfunktion));S(addr(c+4,r),x.gemeldet);S(addr(c+5,r),x.abgerechnet);
        S(addr(c+6,r),x.lnwBuchstabe||"");S(addr(c+7,r),x.auto);}r++;});
      S(`A${r}`,"A");S(addr(2,r),"Ansprechpartner");
      for(let d=0;d<7;d++){const D=b.days[d];if(D.ap)S(addr(2+d*9+4,r),D.ap);}r++;
      S(`A${r}`,"R");S(addr(2,r),"Treffpunkt");
      for(let d=0;d<7;d++){const D=b.days[d];if(D.tp)S(addr(2+d*9+4,r),D.tp);}r++;
      // Update 2 : la ligne `Z` n'est ECRITE que si au moins un jour porte un
      // Zusatz — un Kasten qui n'en a pas produit la meme feuille qu'avant,
      // cellule pour cellule (recette de l'aller-retour Excel).
      const zs=b.days.map(D=>zusatzNormalisieren(D&&D.z));
      if(zs.some(Boolean)){S(`A${r}`,"Z");S(addr(2,r),"Zusatz");
        for(let d=0;d<7;d++)if(zs[d])S(addr(2+d*9+4,r),JSON.stringify(zs[d]));r++;}
      // S1 (29.09.2026, clause 231) : la ligne `N` porte le Nachweis du KASTEN
      // (Kunde, Vorlage, Kopf, commande de matériel) — une seule cellule pour
      // tout le bloc, en JSON, à l'offset du premier jour. Elle n'est ÉCRITE
      // que lorsque le Kasten en a un : un Kasten sans Nachweis produit la même
      // feuille qu'avant, cellule pour cellule.
      const nw=nachweisNormalisieren(b.nachweis);
      if(nw){S(`A${r}`,"N");S(addr(2,r),"Nachweis");S(addr(6,r),JSON.stringify(nw));r++;}
      if(b.mat.length){S(`A${r}`,"MK");r++;
        // Update 15 : c+2 = Box (jamais écrit pour un article non ATWS, le
        // modèle ne porte alors pas le champ), c+3 = unité. `S` n'écrit rien
        // pour une valeur vide : une position ancienne produit la même ligne
        // qu'avant, cellule pour cellule.
        b.mat.forEach(mt=>{S(`A${r}`,"M");const c=2+mt.tag*9;S(addr(c,r),mt.name);S(addr(c+1,r),mt.menge);
          S(addr(c+2,r),mt.boxen==null?"":mt.boxen);S(addr(c+3,r),mt.einheit||"");
          S(addr(c+4,r),mt.status);S(addr(c+5,r),mt.standort);r++;});}
      S(`A${r}`,"G");S(addr(2,r),"Rechnung / Ref.");
      if(clean(b.rechnr||""))for(let d=0;d<7;d++){const D=b.days[d];
        if(tagGeplant(D))S(addr(2+d*9+4,r),clean(b.rechnr));}r++;
      S(`A${r}`,"S");for(let d=0;d<7;d++){const D=b.days[d],c=2+d*9;S(addr(c+4,r),D.status);S(addr(c+6,r),D.kritisch);}r++;
      r++;});
    S(`A${r}`,"■");ws["!ref"]=`A1:BL${r+2}`;
    XLSX.utils.book_append_sheet(wb,ws,w.tag.slice(0,31));});
  const flat=data.weeks.flatMap(w=>weekEinsaetze(w).map(e=>({KW:revDate(w.monday)?isoWeek(revDate(w.monday)):"",Woche:w.tag,
    Tag:DAYS_S[e.tag],Gemeldet:e.gm,Abgerechnet:e.ab,Funktion:funktionAnzeige(e.funktion,e.zweitfunktion),Baustelle:e.baustelle,Uhrzeit:e.uhrzeit,
    Treffpunkt:e.tp,Ansprechpartner:e.ap,Kunde:e.kunde,ANr:e.anr,NettoH:fmtH(e.net),Status:e.status})));
  XLSX.utils.book_append_sheet(wb,XLSX.utils.json_to_sheet(flat),"Einsätze flach");
  XLSX.writeFile(wb,`Josan_Einsatzplanung_${heuteIso()}.xlsx`);}
export function parseZeitraum(v){
  if(v instanceof Date)return{von:v,bis:v};
  // SIM5 · A18 — LES ESPACES AUTOUR DES SEPARATEURS. Le classeur reel ecrit
  // aussi « 04 - 17 .05.2026 » et « 12 - 15 .06.2026 » : une espace collee a un
  // point ou a un tiret n'est pas une information, c'est de la frappe. On la
  // retire UNE fois, avant toute lecture, au lieu de semer des `\s*` partout.
  const s=clean(v).replace(/\s*([.\-–])\s*/g,"$1");if(!s)return{von:null,bis:null};
  // SIM5 · A18 — UN SEUL LECTEUR POUR TOUTES LES FORMES, au lieu d'une pile de
  // motifs qui grandit a chaque forme trouvee. Mesure de la coordination
  // principale sur le vrai classeur : 25 chaines distinctes hors formes
  // connues, en quatre familles. La regle qui les unit : LA FIN EST TOUJOURS
  // COMPLETE, et le DEBUT ne porte que ce qui le distingue. Ce qui manque au
  // debut se lit SUR LA FIN, jamais ailleurs et jamais invente.
  //   « 11.10.-15.12.2025 »  jour.mois a point final, annee de la fin
  //   « 19.6.-22.08.2025 »   mois a un chiffre
  //   « 12.-15.12.2025 »     jour seul a point final, mois et annee de la fin
  //   « 28.02-01.03.26 »     annee a DEUX chiffres -> 20xx
  //   « 04-05.03.26 »        jour seul, sans point
  //   « 16.11-31.12.25 »     deux mois : les deux bornes se gardent
  // UNE ANNEE S'ECRIT SUR DEUX OU QUATRE CHIFFRES, jamais trois ni cinq. Les
  // deux fautes de frappe mesurees (« 28.01.206 », « 27 -29.03.20226 ») restent
  // donc ILLISIBLES : tronquer « 206 » en 2006 ou « 20226 » en 2022 serait
  // fabriquer une periode, et une periode fausse se croit quand une periode
  // vide se voit (c'est la lecon du 1er janvier, deux paragraphes plus bas).
  const an=(y)=>y==null?null:(String(y).length===2?2000+Number(y):Number(y));const tagD=(y,m,d)=>{const x=new Date(y,m-1,d);return m>=1&&d>=1&&x.getMonth()===m-1&&x.getDate()===d?x:null;};   // audit 11.11 (mod-lib T2) : « 31.02. » n'est pas le 3 mars — une date impossible n'est pas lue
  const PLAGE=/^(\d{1,2})(?:\.(\d{1,2}))?(?:\.(\d{2}|\d{4}))?\.?[-–](\d{1,2})\.(\d{1,2})\.(\d{2}|\d{4})\.?$/;
  const SEUL=/^(\d{1,2})\.(\d{1,2})\.(\d{2}|\d{4})\.?$/;
  const p=PLAGE.exec(s);
  if(p){
    const anFin=an(p[6]),moFin=Number(p[5]);
    const moDeb=p[2]?Number(p[2]):moFin,anDeb=an(p[3])??(moDeb>moFin?anFin-1:anFin);   // audit 11.11 (mod-lib T1) : « 22.12.-04.01.2026 » commence en 2025 (règle de montagVonWeekTag, n°191)
    const von=tagD(anDeb,moDeb,Number(p[1])),bis=tagD(anFin,moFin,Number(p[4]));if(von&&bis)return{von,bis};
  }
  const u=SEUL.exec(s);
  if(u){const d=tagD(an(u[3]),Number(u[2]),Number(u[1]));if(d)return{von:d,bis:d};}
  // SIM5 · A18 — UNE PERIODE FAUSSE EST PIRE QU'UNE PERIODE ABSENTE.
  // `revDate` fait `new Date(<chaine>)`, et V8 est indulgent : « Mai 2026 » n'y
  // lit que l'annee et rendait le 1er JANVIER 2026. Mesure : toute forme
  // portant une annee nue devenait le 1er janvier, en silence — la facture de
  // mai se rangeait en janvier chez le Statistiker et dans la Rentabilite, et
  // rien ne le disait. On ne garde donc le repli que pour une forme QUE
  // `revDate` lit sans deviner : la date ISO, jour compris.
  if(!/^\d{4}-\d{1,2}-\d{1,2}(?:[T\s]|$)/.test(s))return{von:null,bis:null};
  const d=revDate(s);return d?{von:d,bis:d}:{von:null,bis:null};}
// A.2/L536-540-② (route par L16, mesure du 16.10.2026) — `seen` ETAIT GLOBAL
// AUX FEUILLES, ET UN NUMERO REUTILISE SUR UNE AUTRE FEUILLE ETAIT JETE EN
// SILENCE. Un registre de factures se tient une feuille PAR ANNEE — la colonne
// « Jahr » est la, et chaque ligne rendue porte deja son `blatt` : la maison
// sait donc que les feuilles sont distinctes. Or la numerotation des factures
// RECOMMENCE a chaque exercice. Mesure : deux feuilles « 2025 » et « 2026 »
// portant chacune une « RE-0001 », la seconde de 2 500 EUR -> `parseRegister`
// rendait UNE ligne. Pas d'erreur, pas de total faux affiche : une facture
// simplement absente du registre lu.
// La dedoublonnage INTRA-feuille, lui, sert (une ligne d'en-tete repetee, une
// ligne doublee) : il est garde mot pour mot, la clef porte seulement le nom
// de la feuille devant. Separateur `\u0000`, qu'aucun nom de feuille ni
// numero de facture ne peut contenir.
// SIM5 · A18, EXTENSION ÉCRITE DU 22.10 À 22 h 38 (CONSIGNES §0 bis, kampagne
// 0aedeeca2, par délégation, signée « coordinateur cloud ») — LE LECTEUR
// D'ARGENT DE CET IMPORT, ET DE LUI SEUL.
//
// La condition de l'extension est explicite : elle ne vaut que pour l'import
// du Rechnungsausgang. `zahlAusZelle` et `geldAusZelle` gardent donc leur
// valeur de retour pour tous leurs autres appelants, et ce lecteur-ci vit à
// côté d'eux au lieu de les modifier.
//
// ① LE MOT D'UNE MONNAIE N'EST PAS UN CHIFFRE. « 2.974,24 EUR » ne se lisait
//    pas : le nettoyage retirait l'espace, l'euro et le pourcent, pas le mot.
//    Il se retire maintenant comme le signe, collé ou espacé.
// ② UNE CELLULE PRÉSENTE QUI NE SE LIT PAS NE VAUT PLUS 0 EN SILENCE. C'était
//    la question de la facture 2688 : « bez. » avec un encaissé de zéro, sans
//    pouvoir distinguer une vraie facture à 0 € d'un montant illisible. La
//    valeur reste 0 — on ne devine pas un montant — mais la ligne NOMME ce
//    qu'elle n'a pas su lire : la colonne, la cellule, la ligne du classeur et
//    le texte brut. Un zéro muet devient un zéro dit.
//    Vide, en revanche, SE LIT : c'est zéro, et aucun drapeau ne se lève.
function registerGeld(v){
  if(v==null||v==="")return{wert:0,roh:null};
  if(typeof v==="number")return Number.isFinite(v)?{wert:v,roh:null}:{wert:0,roh:String(v)};
  const roh=clean(String(v));
  if(!roh)return{wert:0,roh:null};
  const x=zahlAusZelle(roh.replace(/euro?/gi,""));
  return Number.isFinite(x)?{wert:x,roh:null}:{wert:0,roh};
}
// SIM5 · ABW-RECHNUNGSAUSGANG-V3-IMPORT-01 — DEUX FAÇONS D'ENTRER UN FANTÔME.
//
// ① LA LIGNE DE TOTAL. Le v3 ferme chaque feuille par une ligne « SUMME » qui
// porte un Netto, un Brutto et un encaissé : pour qui ne lit que les colonnes,
// elle a tout l'air d'une facture, et elle entrait comme telle — un doublon de
// la feuille entière, qui double le chiffre d'affaires lu. Le filtre d'avant ne
// connaissait qu'une seule exception, `nr === "Nummer"`, et il la comparait
// SENSIBLE À LA CASSE : une ligne d'en-tête répétée en « NUMMER » passait aussi.
// La liste est donc nommée ici, en minuscules, et elle vaut pour les deux cas.
const KEIN_RECHNUNGSNUMMER = new Set([
  "nummer", "summe", "gesamt", "gesamtsumme", "zwischensumme", "total", "sum",
]);
// ③ LE STATUT ÉCRIT DANS UNE CELLULE DE DATE. Excel ne rend pas un mot : une
// cellule formatée en date arrive comme NUMÉRO DE SÉRIE (mesuré : « 46162 »
// pour le 20.05.2026). `status` valait donc ce numéro — un statut parasite qui
// n'est ni « bez. » ni « offen », donc une facture qui n'est comptée nulle part
// comme encaissée et nulle part comme ouverte. Un statut est un MOT ; un nombre
// ou une date n'en est pas un, et une facture sans statut lisible est OUVERTE
// (c'est la lecture de la campagne, avenant A18).
function statusAusZelle(v) {
  if (v instanceof Date) return "offen";
  const t = clean(String(v ?? "")).toLowerCase();
  if (!t) return "";
  if (/^\d+([.,]\d+)?$/.test(t)) return "offen";
  return t;
}
export function parseRegister(wb){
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
      // Les colonnes d'argent passent par le lecteur de CET import, qui nomme
      // ce qu'il n'a pas lu au lieu de rendre un zero muet.
      const flaggen=[];
      const geld=(name)=>{const c=map[name];
        const {wert,roh}=registerGeld(g(name));
        if(roh!=null)flaggen.push({spalte:name,zelle:c==null?null:XLSX.utils.encode_cell({r,c}),zeile:r+1,roh});
        return wert;};
      const nr=clean(String(g("nummer")??""));
      const vu=sn+"\u0000"+nr;
      if(!nr||KEIN_RECHNUNGSNUMMER.has(nr.toLowerCase())||seen.has(vu))continue;
      // S062-2 : l'argent passe par le lecteur de nombre, plus par `+`.
      const netto=geld("netto");
      const bst=clean(String(g("baustelle")??""));
      if(!netto&&!bst)continue;
      const brutto=geld("brutto");
      const eingB=geld("eingegangenes brutto");
      const status=statusAusZelle(g("status"));
      // Defaut 51 de l'ancienne main (route par L16) — UNE FACTURE PAYEE
      // ENTRAIT AVEC UN ENCAISSE DE ZERO. La regle testait `brutto>0` avant
      // tout : avec un brut connu mais la colonne « eingegangenes brutto »
      // VIDE, le calcul proportionnel rendait 0 et le repli sur le statut
      // n'etait jamais atteint. Une facture « bez. » comptait donc pour zero
      // euro encaisse. C'est l'ENCAISSE qui commande le calcul proportionnel ;
      // sans lui, le statut tranche, comme il le faisait deja sans brut.
      const eingNetto=eingB>0&&brutto>0
        ?Math.round(eingB*netto/brutto*100)/100
        :(status.startsWith("bez")?netto:0);
      const zrRoh=clean(String(g("leistungszeitraum")??""));
      const z=parseZeitraum(g("leistungszeitraum"));
      // SIM5 · A18, demande de la coordination principale — UNE PERIODE QU'ON
      // NE SAIT PAS LIRE SE NOMME, comme une cellule d'argent non lue. Sans
      // cela, les deux fautes de frappe d'annee du classeur disparaissent en
      // silence : la facture entre sans bornes et personne ne sait laquelle
      // aller corriger. La valeur reste VIDE — aucune date inventee.
      const zrC=map["leistungszeitraum"];
      const zrFlagge=(zrRoh&&!z.von)
        ?{zelle:zrC==null?null:XLSX.utils.encode_cell({r,c:zrC}),zeile:r+1,roh:zrRoh}
        :null;
      const dd=(v)=>{const d=v instanceof Date?v:(typeof v==="string"&&/^\s*\d{1,2}\.\d{1,2}\.(\d{2}|\d{4})\.?\s*$/.test(v)?parseZeitraum(v).von:revDate(v));return d&&!isNaN(d)?d.toISOString():null;};   // audit 11.11 (mod-lib T3) : « 03.04.2026 » en texte est le 3 avril (new Date le lisait 4 mars)
      seen.add(vu);
      rows.push({nr,anr:clean(String(g("objekt")??"")),von:z.von?z.von.toISOString():null,bis:z.bis?z.bis.toISOString():null,
        netto,brutto,eingB,eingNetto,offen:geld("offen"),status,
        kunde:clean(String(g("kunde")??"")),baustelle:bst,
        datum:dd(g("datum")),faellig:dd(g("fälligkeit")),jahr:+g("jahr")||null,blatt:sn,
        ...(flaggen.length?{geldNichtGelesen:flaggen}:{}),
        ...(zrFlagge?{zeitraumNichtGelesen:zrFlagge}:{})});}});
  return rows;}
// Prestige-Export: Einsatzplan als formatiertes Excel (Baukasten-Format) via ExcelJS (dynamischer Import)
export async function exportBaukastenExcel(data,toast){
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
        const act=[];for(let d=0;d<7;d++){const D=b.days[d];if(tagGeplant(D))act.push(d);}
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
          materialDesTages(w,b,d,data.weeks,tt).forEach((text,i)=>{const mr=ws.getRow(r);mr.getCell(1).value=i?"":tt("Material");ws.mergeCells(r,2,r,6);mr.getCell(2).value=text;mr.eachCell(c=>{c.font={size:9,color:{argb:"FF5A6572"}};});r++;});   // A1 23.12 : le matériel du jour, comme au Kasten
          r++;});
        r++;});
    });
    const buf=await wb.xlsx.writeBuffer();
    const blob=new Blob([buf],{type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"});
    dateiAusgeben({blob,name:"Josan_Einsatzplan_Baukasten_"+heuteIso()+".xlsx"}).catch(()=>{});   // MOBIL-B (30.11.2026) : la porte de sortie commune — même Blob, même nom
    toast&&toast(tt("Excel (Baukasten-Format) erstellt"));
  }catch(err){toast&&toast("Excel-Export fehlgeschlagen: "+(err&&err.message||err),"err");}
}

// ============================================================
//  SIM5 · A18 (point (14) de l'ordre du 23.10) — LES PERIODES QUE LA PORTE
//  N'A PAS SU LIRE SE DISENT, ET ELLES SE DISENT ICI.
//
//  `parseZeitraum` refuse A DESSEIN les deux fautes de frappe d'annee du vrai
//  classeur (« 28.01.206 », trois chiffres ; « 27 -29.03.20226 », cinq) : une
//  annee s'ecrit sur deux ou quatre chiffres, et tronquer fabriquerait une
//  periode. La porte nommait deja la cellule fautive (`zeitraumNichtGelesen`,
//  l.484) et PERSONNE ne la lisait : celui qui importe le registre apprenait
//  « 695 Rechnungen » et jamais « deux periodes non lues, cellules K8 et K14 ».
//  Le drapeau existait pour qu'on aille corriger la cellule a la source ; sans
//  lecteur, il ne servait a rien.
//
//  ET CE CALCUL VIT ICI, PAS DANS LA COQUE — lecon payee le 23.10. Ma premiere
//  version INSERAIT douze lignes dans `src/legacy/App.jsx` (hunk 17260), le
//  fichier le plus cite par ligne du depot : 12 139 renvois tombent apres cette
//  ligne et auraient tous glisse d'un cran. « REMPLACER, JAMAIS INSERER » vaut
//  pour lui plus que pour aucun autre. Le calcul est donc descendu dans le
//  lecteur unique d'A18, pose APRES la derniere ligne de ce fichier (523 lignes,
//  derniere citation 484 : rien ne bouge), et la coque ne garde que l'extension
//  de deux lignes existantes, sur ces memes lignes.
//
//  Rend "" quand il n'y a rien a dire : l'ecran se tait alors, au lieu
//  d'annoncer zero probleme. Et il NOMME la cellule plutot que de la compter —
//  un compte sans cellule n'est pas corrigeable.
// ============================================================
export function zeitraumMeldung(rows,grenze=6){
  const stumm=(rows||[]).filter(r=>r&&r.zeitraumNichtGelesen);
  if(!stumm.length)return"";
  return tt("Leistungszeiträume nicht gelesen — bitte in der Datei korrigieren")
    +" ("+stumm.length+"): "+stumm.slice(0,grenze)
      .map(r=>r.zeitraumNichtGelesen.zelle+" „"+r.zeitraumNichtGelesen.roh+"“").join(", ");}
// ============================================================
//  SIM5 · #10 — L'ARGENT QUE LA PORTE N'A PAS SU LIRE SE DIT.
//
//  `parseRegister` pose sur chaque ligne dont une cellule d'argent ne se lit
//  pas un drapeau `geldNichtGelesen` : la colonne, la cellule, la ligne du
//  classeur, le texte brut. La valeur reste 0 — on ne devine pas un montant.
//  Mesure du 24.10 : ce drapeau n'avait AUCUN lecteur hors bancs. Celui qui
//  importait le registre apprenait « N Rechnungen · Eingegangen netto gesamt
//  X € » — un total qui compte ces cellules pour zero — et jamais « Netto E8
//  « ca. 2974 » non lu ». Le zero n'etait plus muet dans la donnee ; il
//  l'etait encore a l'ecran.
//
//  Suit le patron exact de `zeitraumMeldung` ci-dessus : pose APRES la
//  derniere ligne du fichier (rien ne glisse d'un cran), et la coque ne garde
//  que l'extension de deux lignes existantes. Deux differences avec son aine :
//  le drapeau d'argent est une LISTE (netto, brutto, encaisse et ouvert
//  peuvent manquer sur une meme facture), donc on compte les CELLULES, pas
//  les lignes ; et la cellule est nommee avec sa FEUILLE, sinon « E8 » n'est
//  pas trouvable dans un classeur a douze mois.
//
//  Rend "" quand il n'y a rien a dire : l'ecran se tait alors, au lieu
//  d'annoncer zero probleme.
// ============================================================
export function geldMeldung(rows,grenze=6){
  const zellen=[];
  for(const r of rows||[]){
    if(!r||!Array.isArray(r.geldNichtGelesen))continue;
    for(const f of r.geldNichtGelesen){
      if(!f)continue;
      zellen.push((r.blatt?r.blatt+"!":"")+(f.zelle||"Z"+f.zeile)+" „"+f.roh+"“");}}
  if(!zellen.length)return"";
  return tt("Geldbeträge nicht gelesen — als 0 € übernommen, bitte in der Datei korrigieren")
    +" ("+zellen.length+"): "+zellen.slice(0,grenze).join(", ");}

// ============================================================
//  r35 (28.10.2026, Koordination, Inhaber-Entscheid) — L'E-MAIL D'UNE FICHE
//  EST L'IDENTITÉ DU COMPTE (login, réinitialisation du mot de passe). Le
//  Teamleiter garde l'import des Stammdaten (schreiben.stammdaten_import),
//  mais l'e-mail ne change que par la Verwaltung : sans ce droit, l'import
//  garde l'e-mail de la base (et n'en pose aucune sur une fiche nouvelle) et
//  COMPTE ce qu'il n'a pas repris, pour que l'écran le dise. Le serveur fait
//  la même chose de son côté (20261029181000, groupe « email »).
// ============================================================
export function importEmailBehalten(alt, neu, darfEmail) {
  if (darfEmail || !neu || !Array.isArray(neu.mitarbeiter)) return { sd: neu, behalten: 0 };
  const altMail = new Map((alt && Array.isArray(alt.mitarbeiter) ? alt.mitarbeiter : []).filter((m) => m && m.id).map((m) => [m.id, m.email]));
  let behalten = 0;
  const mitarbeiter = neu.mitarbeiter.map((m) => {
    if (!m || !m.id) return m;
    const a = altMail.get(m.id);
    if ((m.email || "") === (a || "")) return m;
    behalten++;
    const rest = { ...m }; delete rest.email;
    return a ? { ...rest, email: a } : rest;
  });
  return { sd: { ...neu, mitarbeiter }, behalten };
}
// ============================================================
//  VW-04 · K26.7e (QCM du propriétaire, 30.10.2026) — « Contact d'urgence lu
//  par les 15 profils bureau → a) Non : le limiter à la liste retenue en
//  K09.19 (⚠ retrait) ».  Source : feat/qcm-pa1 @9642d99804.
//
//  CE QUI ÉTAIT MESURÉ. Les colonnes V et W de la feuille « Stammdaten »
//  portaient NOTFALLKONTAKT NAME et NOTFALLKONTAKT TEL de chaque salarié —
//  pour QUICONQUE appuyait sur « Excel exportieren ». Le serveur retient ces
//  deux champs des fiches des AUTRES depuis le 27.10 (`app_state_eigen_spec`,
//  en vigueur depuis 20261027040760) : la mappe sortait donc de la maison ce
//  que l'écran, juste à côté, cachait. Un fichier qui quitte la machine est
//  la seule sortie qu'on ne rattrape pas.
//
//  `notfallkontakt` est donc VERROUILLÉ tant que personne ne prouve le droit
//  (`darfNotfallkontaktLesen`, modules/verwaltung/notfallkontakt.js — la MÊME
//  règle que celle qui écrit la phrase sous le champ). Un appelant qui ne
//  passe rien n'a PAS les deux colonnes : se tromper ici coûte le numéro de
//  téléphone d'un proche, pas une colonne.
//
//  RETOUR INTACT : sans le droit, l'en-tête ET les cellules restent VIDES —
//  elles ne sont pas garnies d'un marque-place. `stammdatenZusammenfuehren`
//  fusionne par `ohneLeere` (l.225) : un champ vide n'écrase rien. Une mappe
//  exportée sans le droit puis réimportée n'efface donc AUCUN contact
//  d'urgence. C'est pourquoi la constante `NOTFALL_EXPORT_GESPERRT` de la
//  source a été retirée chez elle et n'est pas portée ici : un marque-place
//  dans ces deux colonnes détruirait exactement ce retour.
//
//  LE SEUL APPELANT est `src/legacy/App.jsx:3289`, un fichier que cette
//  fenêtre ne pose pas : la ligne qui passe le droit est déposée dans
//  `travail/M4/lignes/T42/VW-04-excel.txt`. Jusqu'à sa pose, l'export part
//  SANS les deux colonnes pour tout le monde — c'est le côté fermé, voulu par
//  la réponse a) (« ⚠ retrait »), et non un oubli.
// ============================================================
