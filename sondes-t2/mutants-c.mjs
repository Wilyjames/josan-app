import { readFileSync, writeFileSync } from "node:fs";
import { execSync } from "node:child_process";
process.chdir(process.argv[2]);
const T = "src/lib/dispo/__tests__/okt-essai-a-blanc.test.js src/__tests__/woche-leeren-pglite.test.js", F = "scripts/dispo/woche-ersetzen.mjs";
const M = [
  ["Y13 retour interrompu non tracé", "  if (fertig.length) {\n    const spur = spurVon(fertig, abbruch);", "  if (fertig.length && !abbruch) {\n    const spur = spurVon(fertig, abbruch);"],
  ["Y14 retour partiel tracé complet", "const spur = spurVon(fertig, abbruch);", "const spur = spurVon(fertig, null);"],
  ["Y14b trace de toutes les clés prévues", "const spur = spurVon(fertig, abbruch);", "const spur = spurVon(schritte.map((z) => z.key), abbruch);"],
  ["c1 seuil >= (fausse alerte)", "if (Number(jetzt.version) > Number(v.version) + 1) neuer", "if (Number(jetzt.version) >= Number(v.version) + 1) neuer"],
  ["c2 seuil photo+2", "if (Number(jetzt.version) > Number(v.version) + 1) neuer", "if (Number(jetzt.version) > Number(v.version) + 2) neuer"],
  ["c3 alerte sans refus", "process.exit(2);\n  }\n  if (!hatFlag(\"anwenden\") && !hatFlag(\"probe\"))", "}\n  if (!hatFlag(\"anwenden\") && !hatFlag(\"probe\"))"],
  ["c4 --probe non bloqué", "if (neuer.length && (hatFlag(\"anwenden\") || hatFlag(\"probe\")) && !hatFlag", "if (neuer.length && hatFlag(\"anwenden\") && !hatFlag"],
  ["c5 drapeau ignoré", " && !hatFlag(\"trotz-neuerer-version\")) {", ") {"],
  ["c6 ATTENTION muette", "for (const n of neuer) console.error(`ATTENTION", "for (const n of []) console.error(`ATTENTION"],
];
for (const [nom, a, b] of M) {
  const src = readFileSync(F, "utf8");
  const n = src.split(a).length - 1;
  if (n !== 1) { console.log(`${nom} : NON APPLICABLE (${n})`); continue; }
  writeFileSync(F, src.split(a).join(b));
  let out = "", rc = 0;
  try { out = execSync(`npx vitest run ${T} 2>&1`, { encoding: "utf8", maxBuffer: 1 << 26 }); } catch (e) { rc = e.status; out = e.stdout; }
  writeFileSync(F, src);
  const t = [...out.matchAll(/^\s+× (.{0,60})/gm)].map((m) => m[1].trim());
  console.log(`${nom} : ${rc ? "TUÉ" : "SURVIT"} ${t.slice(0, 2).join(" | ")}`);
}
