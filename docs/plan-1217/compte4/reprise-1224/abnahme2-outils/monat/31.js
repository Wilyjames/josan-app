// Dezember ganz erledigt setzen : bestätigt, durchgeführt, Ist-Zeit wie geplant, LN geprüft ; Dario krank = nicht durchgeführt
const c=await G("state:conf2"),d=await G("state:durchfuehrung"),i=await G("state:ist"),L=await G("state:ln");let n=0;const wer=[];
for(const tag of ["30.11-06.12.26","07.12-13.12.26","14.12-20.12.26","21.12-27.12.26","28.12-03.01.27"]){const w=await G("plan:week:"+tag);const mo=new Date(w.monday);const iso=(t)=>new Date(+mo+t*864e5+6*36e5).toISOString().slice(0,10);
w.blocks.forEach((b,bi)=>b.d.forEach((x,t)=>{if(!b.t[t]||x[6]==="Storniert"||!x[0])return;const tagIso=iso(t),da=b.p.map(z=>z[t]).some(z=>z&&z[1]);if(!da)return;L[tag+"|"+bi+"|"+t]={st:"geprueft",wer:"Übung",ts:tagIso+"T17:00:00.000Z",fileId:"ueb-"+bi+t+tag,fname:"ueb.pdf",geprueftAm:tagIso+"T18:00:00.000Z",geprueftVon:"Übung"};
b.p.forEach((z,p)=>{const m=z[t];if(!m||!m[1])return;const k=tag+"_"+m[1].toLowerCase(),sk="b"+bi+":t"+t+":p"+p,ts=tagIso+"T18:00:00.000Z";const krank=m[1]==="Dario Beispiel"&&tagIso>="2026-12-23"&&tagIso<="2026-12-27";
c[k]=c[k]||{ts,schichten:{}};c[k].schichten=c[k].schichten||{};c[k].schichten[sk]={...(c[k].schichten[sk]||{}),st:"bestaetigt",ts,quelle:"app",v:tagIso+"|"+x[0]+"|"+b.t[t]+"|"+x[8]+"|"+m[0],snap:{d:tagIso,u:x[0],b:b.t[t],t:x[8],f:m[0]}};
d[k]=d[k]||{schichten:{}};d[k].schichten=d[k].schichten||{};d[k].schichten[sk]=krank?{st:"nicht_durchgefuehrt",grundId:"krank",ts,wer:"Übung",quelle:"dispo"}:{st:"durchgefuehrt",ts,wer:"Übung",quelle:"dispo"};
const [v,e]=x[0].split("-");i[tag+"_"+bi+"_"+t+"_"+p]={von:v,bis:e,st:"ok",ts,plan:450};n++;if(/Linus/.test(m[1]))wer.push(tagIso+" "+x[0]+" "+m[0]);});}));}
await W("state:conf2",c);await W("state:durchfuehrung",d);await W("state:ist",i);await W("state:ln",L);log("gesetzt",n,"Linus",wer);
