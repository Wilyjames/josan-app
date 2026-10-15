import fs from 'node:fs';
const dir='/home/user/josan-app/docs/AUTOPILOT/VT2609/LAUF-4';
const TOR='fahrgemeinschaftenRepository.empfangBestaetigen';
const monde=new Map();
function fahrtDe(tag,id){
  if(!monde.has(tag)){
    const p=`${dir}/SCHNAPPSCHUSS-BANC-${tag}.json`;
    let m=null;
    if(fs.existsSync(p)){
      const d=JSON.parse(fs.readFileSync(p,'utf8'));
      const mem=(d.zustand&&d.zustand.mem)||{};
      const l=[];
      for(const k of ['state:fahrgemeinschaften','demo:state:fahrgemeinschaften'])
        if(mem[k]&&Array.isArray(mem[k].fahrgemeinschaften)) l.push(...mem[k].fahrgemeinschaften);
      m=new Map(l.map(x=>[x.id,x]));
    }
    monde.set(tag,m);
  }
  const m=monde.get(tag);
  return m?m.get(id)||null:null;
}
const lignes=[];
for (const f of fs.readdirSync(dir).filter(x=>/^BEWEIS-BANC-.*\.jsonl$/.test(x)).sort())
for (const l of fs.readFileSync(`${dir}/${f}`,'utf8').split('\n')) {
  if(!l.trim()) continue; let o; try{o=JSON.parse(l)}catch{continue}
  if(o.tor!==TOR) continue;
  const n=(o.kontrollen||[]).find(k=>k.kontrolle==='NOTIFICATION');
  if(!n) continue;
  const avis=n.mesure&&n.mesure.avis&&n.mesure.avis.length?1:0;
  const ob=(o.aufruf&&o.aufruf.objekt)||{};
  const fg=fahrtDe(o.tag,ob.id);
  const fahrer=fg&&fg.fahrer?fg.fahrer.maId:undefined;
  let cas;
  if(!fg) cas='FAHRT ABSENTE DE L INSTANTANE';
  else if(!fahrer) cas='AUCUN CONDUCTEUR NOMME (fg.fahrer.maId absent)';
  else if(fahrer===ob.maId) cas='LE CONFIRMANT EST LE CONDUCTEUR';
  else cas='un autre conduit : il y a quelqu un a prevenir';
  lignes.push({avis,cas,tag:o.tag,maId:ob.maId,fahrer,v:o.verdict});
}
const t=new Map();
for(const r of lignes){const k=(r.avis?'AVIS PARTI   ':'AUCUN AVIS   ')+'| '+r.cas;t.set(k,(t.get(k)||0)+1);}
console.log('gestes avec contrôle NOTIFICATION =',lignes.length);
for(const [k,v] of [...t].sort()) console.log('  '+String(v).padStart(3)+'  '+k);
