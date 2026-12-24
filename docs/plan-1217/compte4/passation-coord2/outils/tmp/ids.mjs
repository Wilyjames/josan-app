import fs from 'node:fs';
const t = fs.readFileSync(process.argv[2] + '/src/modules/gemeinsam/zentralen.js', 'utf8');
console.log(t.length); console.log([...t.matchAll(/(?:id|view|v|k)\s*:\s*["']([a-z0-9_/-]{2,40})["']/g)].map((m) => m[1]).filter((x, i, a) => a.indexOf(x) === i).join(','));
