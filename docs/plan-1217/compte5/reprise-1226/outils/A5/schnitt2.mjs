import fs from "node:fs";const S="/tmp/claude-0/s/687637655732/scratchpad/",BASE=S+"w-basis/";
const g=JSON.parse(fs.readFileSync(S+"graph.json"));for(const R of ["chefin"]){const mods=JSON.parse(fs.readFileSync(S+"mods-"+R+".json"));
const W={},L={};for(const m of mods){let i=BASE+"src/"+m.n;if(!g[i])i=BASE+m.n;if(!g[i])continue;W[i]=m.z*0.62;L[i]=m.lief;}
const da=Object.keys(W),inn=new Set(da),pred={};for(const a of da)for(const b of g[a].i)if(inn.has(b))(pred[b]??=[]).push(a);const dyn=new Set();for(const a of da)for(const x of g[a].d)dyn.add(x);const NAMEN=R==="mitarbeiter"?/main\.jsx$|legacy\/App\.jsx$|appMa\.gebaut|MaSchlank/:/main\.jsx$|legacy\/App\.jsx$|appDispo\.gebaut|bueroTeile\.gebaut|repository\.echt|bedarfsprognose\.js$|projekte\/repository\.js$/;const roots=da.filter(x=>NAMEN.test(x));
const reach=(cut)=>{const s=new Set(),st=[...roots];while(st.length){const x=st.pop();if(s.has(x))continue;s.add(x);for(const y of g[x].i)if(inn.has(y)&&!cut(x,y))st.push(y)}return [...s].reduce((a,x)=>a+W[x],0)/1024};
const voll=reach(()=>false);const jsx=(y)=>/\.jsx$/.test(y)&&!/teil-[a-z]\.gebaut|gebaut\.jsx/.test(y)&&!L[y];const rep=y=>/[rR]epository(\.teil-\w\.gebaut)?\.jsx?$/.test(y)&&!L[y];
console.log(R,"voll",voll|0,"sans composants non rendus",reach((x,y)=>jsx(y))|0,"sans dépôts non appelés",reach((x,y)=>rep(y))|0,"les deux",reach((x,y)=>jsx(y)||rep(y))|0);
// gourmand
const k=x=>x.replace(BASE+"src/","");const cand=da.filter(y=>(jsx(y)||rep(y)));const cut=new Set();let cur=voll;for(let i=0;i<70;i++){let best=null,bv=cur;for(const c of cand){if(cut.has(c))continue;const v=reach((x,y)=>cut.has(y)||y===c);if(v<bv-0.8){bv=v;best=c}}if(!best)break;cut.add(best);console.log("  ",(cur-bv).toFixed(1),k(best),"←",(pred[best]||[]).slice(0,4).map(k).join(" "));cur=bv}}
