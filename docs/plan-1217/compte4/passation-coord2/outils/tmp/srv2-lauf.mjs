import fs from 'node:fs'; import { execFileSync } from 'node:child_process';
const [, , datei, ziel, art] = process.argv, REF = 'uvtruhrykxkvjutbzkup', Q = '/tmp/claude-0/s/431028195639/scratchpad/bus/docs/plan-1217/outils/qfull.mjs';
const roh = fs.readFileSync(datei, 'utf8'); const teile = []; let kopf = '';
for (const t of roh.split(/;\s*(?:\n|$)/)) { const sql = t.split('\n').filter((l) => !/^\s*--/.test(l)).join('\n').trim(); const k = t.split('\n').filter((l) => /^\s*--/.test(l)).join('\n'); if (sql) teile.push([k, sql]) }
let aus = '';
for (const [k, sql] of teile) { if (!/^\s*(select|with)\b/i.test(sql) || /\b(insert|update|delete|alter|drop|create|grant|truncate)\b\s+(into|table|function|on|from|or)/i.test(sql.replace(/'[^']*'/g, ''))) { aus += 'ÜBERSPRUNGEN, kein reines Lesen\n'; continue }
  let r = ''; try { r = execFileSync('node', [Q, REF, sql], { encoding: 'utf8', maxBuffer: 64e6, timeout: 100000 }) } catch (e) { r = String(e.stdout || e).slice(0, 400) }
  const j = (() => { try { return JSON.parse(r.slice(r.indexOf('['))) } catch { return null } })();
  if (!j) { aus += (art === 'tsv' ? '' : k + '\n') + r.slice(0, 400) + '\n\n'; continue }
  const sp = j.length ? Object.keys(j[0]) : []; if (art !== 'tsv') aus += k + '\n'; aus += sp.join('\t') + '\n' + j.map((z) => sp.map((s) => String(z[s] ?? '').replace(/\s+/g, ' ')).join('\t')).join('\n') + '\n' + (art === 'tsv' ? '' : '\n') }
fs.writeFileSync(ziel, aus); console.log(ziel.split('/').pop(), aus.length, 'Zeichen', aus.split('\n').length, 'Zeilen')
