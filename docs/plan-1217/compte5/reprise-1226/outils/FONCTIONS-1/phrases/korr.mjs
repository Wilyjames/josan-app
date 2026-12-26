import fs from 'fs'
const z=fs.readFileSync('alt.tsv','utf8').split('\n').filter(Boolean).map(l=>l.split('\t'))
const j=JSON.parse(fs.readFileSync('klassen.json','utf8'));const ids=new Set(Array.isArray(j)?j.map(k=>k.id):Object.keys(j))
const M={
'fz-f25':'30 81 562 565','fz-f22':'103 498','frei-f9':'195','fz-f23':'495 526 584','fz-f1':'505 553 699 1290 1293','w:autoschluessel':'496','fg-f2':'497 552',
'ma-f18':'520 630 1532','ma-f17':'1529','ma-f10':'628','fz-f8':'524 554 555','fz-f20':'492 511 1236 1241 1242 1345-1349 2260','fz-f21':'614 623','fz-f10':'625',
'fuel-f8':'1064','fz-f3':'1187-1191','mat-f23':'1499 1502','mat-f7':'1627 1635','mat-f11':'1719','mat-f24':'1727 1728','w:geraetepruefung':'1936 1944',
'mat-f25':'2006 2016','ma-f21':'2009 2020','mat-f3':'2013 2696','mat-f9':'2179 2203','mat-f2':'2190 2454','mat-f15':'2199 2200','mat-f20':'2254',
'mat-f12':'2459','x:miete-geraet':'2462 2470','w:mietwagen':'2472 2473','mat-f1':'2639','w:lieferung':'2720 2730 2734 2736 2746 2773 2777 2780',
'-':`94 96 97 101 105 107 108 110 112 117 156 194 197 252 260 261 263 267 269 271 273 277-279 281 282 286 287
314 355 358 360 361 363 366 370 372 374-376 437 439 513 516-518 521 528 529 534 536 537 540 542 543 545-547 549 551 557-559
621 629 631 633-635 682 685 690 694-697 701 702 704-708 712 753 759 760 762 811 814 904-907 949 998 999 1051 1055 1057 1059 1060 1062 1063
1150 1151 1239 1240 1243 1244 1434 1436 1437 1516 1525 1528 1530 1531 1534 1584 1585 1637-1639 1641 1645 1705 1713 1714 1720 1722 1723
1777 1779 1781-1784 1786 1824 1875 1879 1881-1884 1886 1943 1945-1947 1949-1951 1953 2017 2022 2181 2195 2197 2198 2201 2204 2205 2207
2257 2259 2261-2271 2392 2394 2397 2399-2402 2453 2460 2461 2463-2469 2471 2474 2475 2540-2548 2587 2590 2642-2645 2647 2695 2697 2699 2700 2751 2763-2767`}
const o=[],seen=new Map();let mv=0,rm=0
for(const [neu,l] of Object.entries(M)){ if(neu!=='-'&&!ids.has(neu))throw neu
 for(const t of l.split(/\s+/)){const [a,b=a]=t.split('-').map(Number);for(let i=a;i<=b;i++){if(seen.has(i))throw 'doppelt '+i;seen.set(i,neu);const [alt,s]=z[i-1];if(alt===neu)throw 'gleich '+i;o.push([i,alt,neu,s]);neu==='-'?rm++:mv++}}}
o.sort((a,b)=>a[0]-b[0])
// même phrase (sans casse ni ponctuation) dans la même classe, non traitée ?
const n=s=>s.toLowerCase().replace(/[^\p{L}\p{N} ]/gu,'').trim(), k=new Set(o.map(r=>r[1]+n(r[3])))
z.forEach(([c,s],i)=>{if(!seen.has(i+1)&&k.has(c+n(s)))console.log('JUMEAU',i+1,c,s)})
const L=[...new Set(o.map(r=>r.slice(1).join('\t')))]
const all=new Set(fs.readFileSync('saetze.tsv','utf8').split('\n').map(l=>{const p=l.split('\t');return p[0]+'\t'+p[2]}))
console.log('introuvables',o.filter(r=>!all.has(r[1]+'\t'+r[3])).length,'deplacees',mv,'enlevees',rm,'lignes',L.length)
fs.writeFileSync(process.argv[2],L.join('\n')+'\n')
