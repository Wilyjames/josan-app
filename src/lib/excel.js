import * as XLSX from "xlsx";
import { tt } from "../i18n.js";
import { clean, isX, normTel, slug, fmtH } from "./format.js";
import { DAYS, DAYS_S, excelDate, isoDay, isoWeek, revDate } from "./dates.js";
import { ROLLEN_DEF } from "./roles.js";
import { emptyBlock, weekEinsaetze } from "./woche.js";

// ---------- Excel Import (liest auch A=Ansprechpartner, R=Treffpunkt) ----------
// Bloc 27b : App.jsx charge ce fichier À LA DEMANDE (import dynamique) —
// xlsx sort ainsi du chunk principal. leseWorkbook évite à l'appelant
// d'importer xlsx lui-même.
export const leseWorkbook=(buf)=>XLSX.read(buf,{type:"array",cellDates:true});
export const cellV=(ws,a)=>ws[a]?(ws[a].v??ws[a].w??""):"";
export const addr=(c,r)=>XLSX.utils.encode_cell({c:c-1,r:r-1});
export const vv=(ws,c,r)=>clean(cellV(ws,addr(c,r)));
export function sheetMaxRow(ws){const ref=ws["!ref"];if(!ref)return 520;return XLSX.utils.decode_range(ref).e.r+1;}
export function pickVal(ws,b,r,label){
  let v=vv(ws,b+4,r);if(v&&v!==label)return v;
  for(let o=0;o<=8;o++){const x=vv(ws,b+o,r);if(x&&x!==label)return x;}
  return "";}
export function parseWorkbook(wb){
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
export function exportWorkbook(data){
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
export function parseZeitraum(v){
  if(v instanceof Date)return{von:v,bis:v};
  const s=clean(v);if(!s)return{von:null,bis:null};
  const m=/^(\d{1,2})\.(\d{1,2})\.(\d{4})\s*[-\u2013]\s*(\d{1,2})\.(\d{1,2})\.(\d{4})$/.exec(s);
  if(m)return{von:new Date(+m[3],+m[2]-1,+m[1]),bis:new Date(+m[6],+m[5]-1,+m[4])};
  const m1=/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/.exec(s);
  if(m1){const d=new Date(+m1[3],+m1[2]-1,+m1[1]);return{von:d,bis:d};}
  const d=revDate(s);return d?{von:d,bis:d}:{von:null,bis:null};}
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
