import base from '/home/user/josan-app/vite.config.js'
import fs from 'node:fs'
const cfg = typeof base === 'function' ? await base({command:'build',mode:'production'}) : base
cfg.plugins = [...(cfg.plugins||[]), { name:'dump', generateBundle(_o, b) {
  const out = {}
  for (const [f, c] of Object.entries(b)) if (c.type === 'chunk') out[f] = { entry: c.isEntry, dyn: c.isDynamicEntry, imports: c.imports, dynamicImports: c.dynamicImports, modules: Object.fromEntries(Object.entries(c.modules).map(([k,v])=>[k.replace('/home/user/josan-app/',''), v.renderedLength])) }
  fs.writeFileSync(process.env.GRAPH_OUT, JSON.stringify(out)); const imp={}; for (const id of this.getModuleIds()) { const i=this.getModuleInfo(id); if(!i) continue; imp[id.replace("/home/user/josan-app/","")]={s:i.importers.map(x=>x.replace("/home/user/josan-app/","")),d:i.dynamicImporters.map(x=>x.replace("/home/user/josan-app/",""))} } fs.writeFileSync(process.env.GRAPH_OUT+".imp.json", JSON.stringify(imp))
}}]
cfg.root = '/home/user/josan-app'
export default cfg
