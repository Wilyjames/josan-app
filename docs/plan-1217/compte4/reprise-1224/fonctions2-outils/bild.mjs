// node bild.mjs --arbre A --dist D --karte K --tmp BANK_TMP --skript datei.js   (le script reçoit bank, log ; ferme tout à la fin)
import path from "node:path"; import fs from "node:fs"; import { pathToFileURL } from "node:url";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const ARBRE = path.resolve(arg("arbre")); process.chdir(ARBRE);
const { bankStarten } = await import(pathToFileURL(path.join(ARBRE, "scripts/planspiel-abnahme-1222/bank.mjs")).href);
const bank = await bankStarten({ karte: path.resolve(arg("karte")), dist: path.resolve(arg("dist")), bauen: false, an: String(arg("an", "")).split(",").filter(Boolean) });
await bank.db.query("update public.app_config set value = value || $1::jsonb where key = 'read_from'", [JSON.stringify({ notifications: "tables", "notifications:kv": "aus", "chat:bilanz": "server" })]);
const AF = Object.getPrototypeOf(async () => {}).constructor; const log = (...x) => console.log(...x.map((y) => typeof y === "string" ? y : JSON.stringify(y)));
try { await new AF("bank", "log", "ARG", fs.readFileSync(arg("skript"), "utf8"))(bank, log, arg("wert", "")); } catch (e) { console.log("FEHLER", e.stack.slice(0, 900)); }
await bank.zu(); process.exit(0);
