// C2-ROLLEN16 · 23.12.2026 — les droits semés par les migrations (role_permissions du banc) comparés au standard du code (rechteKatalog).
//  BANK_TMP=<dossier> node scripts/c2-rollen16/rechte-abgleich.mjs [sortie.json]
import fs from "node:fs";
import { weltHolen } from "../planspiel-abnahme-1222/bank.mjs";
import { standardMatrix, rechteKatalog } from "../../src/lib/rechteKatalog.js";
import { ROLLE_ZU_DROLE } from "../../src/lib/rechteSpeicher.js";
const db = await weltHolen();
const spalten = (await db.query("select column_name from information_schema.columns where table_schema='public' and table_name='role_permissions'")).rows.map((r) => r.column_name);
const zeilen = (await db.query("select * from public.role_permissions")).rows;
await db.close();
const kenn = spalten.includes("permission") ? "permission" : "recht", rolle = spalten.includes("role") ? "role" : "rolle";
const server = {}; for (const z of zeilen) { if (z.erlaubt === false || z.allowed === false) continue; (server[z[kenn]] ||= []).push(ROLLE_ZU_DROLE[z[rolle]] || z[rolle]); }
const code = {}; for (const e of rechteKatalog()) code[e.recht] = e.standard || [];
const aus = { spalten, server, code, unterschied: {} };
for (const r of new Set([...Object.keys(server), ...Object.keys(code)])) { const s = new Set(server[r] || []), c = new Set(code[r] || []); const nurServer = [...s].filter((x) => !c.has(x)), nurCode = [...c].filter((x) => !s.has(x)); if (nurServer.length || nurCode.length) aus.unterschied[r] = { nurServer, nurCode, imKatalog: r in code }; }
if (process.argv[2]) fs.writeFileSync(process.argv[2], JSON.stringify(aus, null, 1));
console.log(spalten.join(","), zeilen.length, Object.keys(server).length, "droits serveur,", Object.keys(code).length, "dans le code");
for (const [r, u] of Object.entries(aus.unterschied)) console.log(r, u.imKatalog ? "" : "(pas au catalogue)", "serveur seul:", u.nurServer.join(",") || "—", "| code seul:", u.nurCode.join(",") || "—");
void standardMatrix;
