import { execFileSync } from "node:child_process";
const W = "/root/wt-kontroll";
const g = (a) => execFileSync("git", a, { cwd: W, encoding: "utf8", maxBuffer: 1 << 29 });
const { tabelle, ersetze } = await import(W + "/scripts/v10/lauf4/namen-rollen.mjs");
const t = tabelle();
const P = "scripts/v10/lauf4/kontrollen.mjs";
const CLE = /^  "([A-Za-z0-9_.]+)":\s*\{/;
const pick = (rev, k) => g(["show", `${rev}:${P}`]).split("\n").find((l) => { const x = CLE.exec(l); return x && x[1] === k; });
for (const k of ["fuhrparkRepository.ereignisLoeschen", "unterkunft.problemMelden"]) {
  const a = ersetze(pick("84b3aef6dcea97333508cdb2b6aa02470cc07ec4", k), t), b = pick("HEAD", k);
  let i = 0; while (i < Math.min(a.length, b.length) && a[i] === b[i]) i++;
  console.log("== " + k + " (longueurs " + a.length + " vs " + b.length + ", divergent a " + i + ")");
  console.log("  derive : ..." + a.slice(Math.max(0, i - 90), i + 120));
  console.log("  41     : ..." + b.slice(Math.max(0, i - 90), i + 120));
}
