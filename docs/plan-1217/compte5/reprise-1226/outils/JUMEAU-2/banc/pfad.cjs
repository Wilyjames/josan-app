const [,,f,alt]=process.argv;const {g,m}=JSON.parse(require('fs').readFileSync(f));const A=alt?JSON.parse(require('fs').readFileSync(alt)).m:{}
const st='/src/modules/planspielFassung/direkt/arbeiter/motor.worker.js';const von={[st]:null};const q=[st];while(q.length){const x=q.shift();for(const[i,l]of (g[x]||[[],[]]).entries())for(const y of l)if(!(y in von)){von[y]=[x,i];q.push(y)}}
// arêtes d'un module déjà chaud avant vers un module chaud nouveau
const e={};for(const x in g)if(x in A)for(const[i,l]of g[x].entries())for(const y of l)if(y in m&&!(y in A))(e[x+(i?' ~> ':' -> ')+y]=1);console.log(Object.keys(e).filter(k=>!/node_modules.*(->|~>).*node_modules/.test(k)).join('\n'))
