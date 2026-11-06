import { readFileSync, writeFileSync } from "node:fs";
import { execSync } from "node:child_process";
const R = process.argv[2]; process.chdir(R);
const T = "src/__tests__/bugs947/l01/S029-1.test.js src/__tests__/r7-ist-maid-pglite.test.js src/modules/zeitbefund/__tests__/ist-maid-karte.test.js src/modules/zeitbefund/__tests__/ist-maid-schreiber.test.js";
const IM = "src/modules/zeitbefund/istMaId.js", RP = "src/modules/zeitbefund/repository.js", SQ = "docs/IST-MAID/r7-comptage-ist-maid-sur.sql", R7 = "src/lib/reparatur/r7IstMaId.js";
const M = [
  ["a1 repli sur le maId traîné (karte)", IM, "else if (hat && hat !== vorher) continue;", "else if (hat) continue;"],
  ["a2 repli sur l'ancien au serveur (cellule présente)", RP, 'return istZellenMaId(week, ort) || (genannt && genannt !== vorher ? genannt : "");', 'return istZellenMaId(week, ort) || genannt || vorher || "";'],
  ["a3 durchTor:false ignoré", IM, "if (opt && opt.durchTor === false) return v;", ""],
  ["a4 semaines lues d'avance", IM, "let w;\n  const wochen = () =>", "let w = (typeof wochenFn === \"function\" ? wochenFn() : wochenFn) || null;\n  const wochen = () =>"],
  ["a5 SQL sans U+3000", SQ, "　", ""],
  ["a6 SQL sans U+FEFF", SQ, "﻿", ""],
  ["a7 karte : semaine absente traitée comme cellule vide", IM, "if (!istZelle(week, ort)) continue;", ""],
  ["a8 serveur : semaine absente sans l'ancien", RP, 'return genannt || vorher || "";', 'return genannt || "";'],
  ["a9 karte : case inchangée réécrite", IM, "if (A[k] === v) continue;", ""],
  ["a10 r7NameNorm trim() seul", R7, "export const r7NameNorm = (s) => clean(s).toLowerCase();", "export const r7NameNorm = (s) => String(s ?? \"\").trim().toLowerCase();"],
  ["a11 karte : appelant gagne sur la cellule", IM, "if (id) soll = id;\n    else if", "if (id && !hat) soll = id;\n    else if (id) continue;\n    else if"],
  ["a12 serveur : nommé ignoré si semaine absente", RP, 'return genannt || vorher || "";', 'return vorher || genannt || "";'],
];
const only = process.argv[3] ? process.argv[3].split(",") : null;
for (const [nom, f, a, b] of M) {
  if (only && !only.some((o) => nom.startsWith(o + " "))) continue;
  const src = readFileSync(f, "utf8");
  if (!src.includes(a)) { console.log(`${nom} : NON APPLICABLE`); continue; }
  writeFileSync(f, src.split(a).join(b));
  let out = "", rc = 0;
  try { out = execSync(`npx vitest run ${T} 2>&1`, { encoding: "utf8", maxBuffer: 1 << 26 }); } catch (e) { rc = e.status; out = e.stdout; }
  writeFileSync(f, src);
  const tues = [...out.matchAll(/^\s+× (.{0,70})/gm)].map((m) => m[1].trim());
  console.log(`${nom} : ${rc ? "TUÉ" : "SURVIT"} (${tues.length}) ${tues.slice(0, 4).join(" | ")}`);
}
