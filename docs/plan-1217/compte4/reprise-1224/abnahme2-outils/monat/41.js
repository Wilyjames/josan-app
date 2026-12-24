// Januar 2027 : wer hat welche Schicht ; Zeilen je Person
const w=await G("plan:week:28.12-03.01.27");const z=[];w.blocks.forEach((b)=>b.p.forEach(r=>[3,4,5,6].forEach(t=>{const m=r[t];if(m&&m[1])z.push(["Do 31","Fr 1","Sa 2","So 3"][t-3]+" "+m[1]+" "+(b.d[0][t]||[])[0]);})));log(z.join("\n"));
