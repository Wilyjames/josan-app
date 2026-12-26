import fs from 'node:fs';import path from 'node:path';import zlib from 'node:zlib';import os from 'node:os'
import { createRequire } from 'node:module'
const root=process.argv[2]; const rq=createRequire('/home/user/josan-app/package.json')
const { build }=await import(rq.resolve('vite').replace(/index\.cjs$/,'dist/node/index.js')).catch(()=>import('/home/user/josan-app/node_modules/vite/dist/node/index.js'))
const react=(await import('/home/user/josan-app/node_modules/@vitejs/plugin-react/dist/index.js')).default
const { workerOhneNetz }=await import(root+'/scripts/lib/worker-ohne-netz.mjs')
process.env.NODE_ENV='production'
const ein=path.join(root,'.gew-ein.js');fs.writeFileSync(ein,`window.W = () => new Worker(new URL(${JSON.stringify(path.join(root,'src/modules/planspielFassung/direkt/arbeiter/motor.worker.js'))}, import.meta.url), { type: 'module' })`)
let teile; const g={}
const liste={name:'l',generateBundle(_o,b){const l=Object.values(b).filter(c=>c.type==='chunk');if(l.some(c=>/motor\.worker/.test(c.fileName))){teile=l;for(const id of this.getModuleIds()){const i=this.getModuleInfo(id);g[id]=[i.importedIds,i.dynamicallyImportedIds]}}}}
await build({configFile:false,logLevel:'error',mode:'production',root,plugins:[react()],worker:{format:'es',plugins:()=>[workerOhneNetz(),liste]},define:{'import.meta.env.VITE_SUPABASE_URL':'"https://bank.supabase.co"','import.meta.env.VITE_SUPABASE_ANON_KEY':'"x"'},build:{outDir:fs.mkdtempSync(path.join(os.tmpdir(),'gew')),rollupOptions:{input:ein}}})
fs.unlinkSync(ein)
const warm=teile.filter(t=>/^motor-(teil-\d|vorab)|^motor\.worker/.test(path.basename(t.fileName)))
let s=0;const m={};for(const t of warm){const z=zlib.gzipSync(t.code).length;s+=z;for(const[k,v]of Object.entries(t.modules))m[k.replace(root,'')]=v.renderedLength}
console.log('warm gzip',s);fs.writeFileSync(process.argv[3],JSON.stringify({m,g:Object.fromEntries(Object.entries(g).map(([k,v])=>[k.replace(root,''),v.map(l=>l.map(x=>x.replace(root,'')))]))}))
