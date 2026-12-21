const pr = JSON.parse(require('fs').readFileSync(process.argv[2], 'utf8'));
const byId = new Map(pr.nodes.map(n => [n.id, n])); const self = new Map();
const dt = pr.timeDeltas; pr.samples.forEach((id, i) => self.set(id, (self.get(id) || 0) + (dt[i] || 0)));
const agg = new Map(); for (const [id, t] of self) { const n = byId.get(id); const k = n.callFrame.functionName + ' ' + n.callFrame.url.replace(/^.*\/(src|node_modules)\//, '$1/').replace(/\?.*$/, '') + ':' + n.callFrame.lineNumber; agg.set(k, (agg.get(k) || 0) + t); }
// total (inclusif) par fonction
const par = new Map(); for (const n of pr.nodes) for (const c of n.children || []) par.set(c, n.id);
const incl = new Map(); for (const [id, t] of self) { const seen = new Set(); let x = id; while (x != null) { const n = byId.get(x); const k = n.callFrame.functionName + ' ' + n.callFrame.url.replace(/^.*\/(src|node_modules)\//, '$1/').replace(/\?.*$/, '') + ':' + n.callFrame.lineNumber; if (!seen.has(k)) { seen.add(k); incl.set(k, (incl.get(k) || 0) + t); } x = par.get(x); } }
const show = (m, n) => [...m].sort((a, b) => b[1] - a[1]).slice(0, n).map(([k, t]) => (t / 1000).toFixed(0).padStart(6) + ' ms  ' + k).join('\n');
console.log('— SOI'); console.log(show(agg, +process.argv[3] || 25)); console.log('— INCLUSIF (src seulement)'); console.log(show(new Map([...incl].filter(([k]) => / src\//.test(k))), +process.argv[4] || 40));
