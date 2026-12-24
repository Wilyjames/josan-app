// lesen-teile.mjs <ref> <datei.sql> : führt jede SELECT/WITH-Anweisung der Datei einzeln in einer Nur-Lese-Transaktion aus und druckt das Ergebnis (gekürzt)
import fs from 'node:fs'; import { execFileSync } from 'node:child_process';
const [ref, datei, max = '1500'] = process.argv.slice(2), Q = '/tmp/claude-0/s/431028195639/scratchpad/bus/docs/plan-1217/outils/qfull.mjs';
const roh = fs.readFileSync(datei, 'utf8').split('\n').filter((z) => !/^\s*--/.test(z)).map((z) => z.replace(/\s--\s.*$/, '')).join('\n');
const teile = roh.split(/;\s*(?:\n|$)/).map((t) => t.trim()).filter((t) => /^(select|with)\b/i.test(t));
for (const [i, t] of teile.entries()) { const sql = `begin transaction read only; set local statement_timeout='170s'; ${t}; `; let a; try { a = execFileSync('node', [Q, ref, sql], { encoding: 'utf8', maxBuffer: 2e8, timeout: 200000 }) } catch (e) { a = 'FEHLER ' + String(e.stdout || e.message).slice(0, 400) } console.log(`#${i + 1} ${a.trim().slice(0, +max)}`) }
