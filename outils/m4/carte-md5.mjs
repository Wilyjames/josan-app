// Relit read_from (lecture seule) et donne le md5 au format VAGUES-43 (clés triées, une par ligne).
// usage (depuis le bus) : REPO=<wt-pose> node outils/m4/carte-md5.mjs <production|staging> [sortie.json]
import { execFileSync } from "node:child_process"; import fs from "node:fs"; import crypto from "node:crypto";
const [monde, out] = process.argv.slice(2);
const raw = execFileSync("node", ["scripts/v10/balayage/sql-mondes.mjs", monde, "select value from public.app_config where key='read_from'"], { cwd: process.env.REPO, encoding: "utf8" });
const j = JSON.parse(raw.slice(raw.indexOf("[")));
const m = j[0].value;
const s = "{\n" + Object.keys(m).sort().map((k) => JSON.stringify(k) + ": " + JSON.stringify(m[k])).join(",\n") + "\n}";
if (out) fs.writeFileSync(out, s);
console.log(`${monde} read_from : ${Object.keys(m).length} clés · md5 ${crypto.createHash("md5").update(s).digest("hex").slice(0, 12)}`);
