import { readFileSync, writeFileSync } from "node:fs";
import { execSync } from "node:child_process";
process.chdir(process.argv[2]);
const T = "src/__tests__/reparatur-r7-ist-maid-pglite.test.js", F = "scripts/reparatur/r7-ist-maid.mjs";
const M = [
  ["z1 retire même un maId changé", "if (f.maId && v.maId === f.maId) zurueck", "if (f.maId) zurueck"],
  ["z2 application sans garde de maId", "if (!v || typeof v !== \"object\" || v.maId !== maId) continue;", "if (!v || typeof v !== \"object\") continue;"],
  ["z3 retour hors verrou", "if (hatFlag(\"anwenden\") && !(REPARATUR_FREIGEGEBEN || freigabe)) refus(", "if (hatFlag(\"anwenden\") && !zurueck && !(REPARATUR_FREIGEGEBEN || freigabe)) refus("],
  ["z4 relecture du retour muette", "const faux = plan.zurueck.filter((z) => v[z.key] && typeof v[z.key] === \"object\" && v[z.key].maId === z.maId);", "const faux = [];"],
  ["z5 --erwartet du retour ignoré", "if (erwartet && Number(erwartet) !== plan.zurueck.length) refus(", "if (false) refus("],
  ["z6 retour sans essai à blanc", "if (!pr.ok) refus(`REFUS : l'essai à blanc du retour", "if (false) refus(`REFUS : l'essai à blanc du retour"],
  ["z7 retour sans akteurPruefen", "await akteurPruefen(porte, akteurId, { testErlaubt: hatFlag(\"testkonto-erlaubt\") });\n  const pr", "const pr"],
  ["z8 retour : weg traité comme retirable", "if (!v || typeof v !== \"object\") { weg.push(f && f.key); continue; }", "if (!v) { weg.push(f && f.key); continue; }"],
];
for (const [nom, a, b] of M) {
  const src = readFileSync(F, "utf8");
  if (!src.includes(a)) { console.log(`${nom} : NON APPLICABLE`); continue; }
  writeFileSync(F, src.split(a).join(b));
  let out = "", rc = 0;
  try { out = execSync(`npx vitest run ${T} 2>&1`, { encoding: "utf8", maxBuffer: 1 << 26 }); } catch (e) { rc = e.status; out = e.stdout; }
  writeFileSync(F, src);
  const t = [...out.matchAll(/^\s+× (.{0,60})/gm)].map((m) => m[1].trim());
  console.log(`${nom} : ${rc ? "TUÉ" : "SURVIT"} ${t.slice(0, 2).join(" | ")}`);
}
