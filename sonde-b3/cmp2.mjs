const a = await import(process.argv[2]); const b = await import(process.argv[3]);
const al = "0123456789 ()+-/.";let seed = 11; const r = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
const k = {}; let n=0;
for (let i = 0; i < 500000; i++) { let s = "(" + (r()<.3?")":"") + (r()<.3?" ":""); const L = 2 + Math.floor(r()*16); for (let j=0;j<L;j++) s += al[Math.floor(r()*al.length)]; n++; const x=a.anrufHref(s), y=b.anrufHref(s); if (x!==y){ const t = (y===""?"neu-vide":"neu-plein")+"/"+(/^\(\s*\)/.test(s.trim())?"paire-vide-tete":"autre"); k[t]=(k[t]||0)+1; if(t!=="neu-vide/paire-vide-tete") console.log(JSON.stringify([s,x,y])); } }
console.log(n, k);
