import fs from 'node:fs'; const Q='/tmp/claude-0/s/752535486673/scratchpad/stadt/docs/plan-1217/planspiel-direkt-1223/seite/';
const lib=['wege','leben-grund','leben-bahn','leben-mensch','leben-fahrzeug','leben-bild','leben-probe'].map(n=>fs.readFileSync(Q+n+'.js','utf8')).join('\n');
const f=new Function(lib+';return {Wege,LEBEN,PROBE}')(); const {Wege,LEBEN}=f; const O=[[884,780],[1066,942],[1820,1050],[1300,1130],[1860,700],[700,1100],[1040,1300],[1700,1300],[2100,980],[560,860]]; const out=[];
for(let i=0;i<10;i++){const a=O[i],b=O[(i+3)%10],r=Wege.route({x:a[0],y:a[1]},{x:b[0],y:b[1]}).pts; const L=LEBEN.bahn(r.slice(1,-1),'wagen'); out.push([r,L.R.map(p=>LEBEN.karte(...p))]);}
fs.writeFileSync('netz.json',JSON.stringify(out));
