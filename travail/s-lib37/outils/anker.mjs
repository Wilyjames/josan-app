import { readFileSync, writeFileSync } from "node:fs";
const m = await import(process.cwd() + "/scripts/v10/lauf4/leser-anker-poser.mjs");
const tabellen = m.LOTS.map((lot) => ({ lot, T: JSON.parse(readFileSync(m.tabellenDatei(lot), "utf8")) }));
writeFileSync("/tmp/claude-0/s/anker-neu.md", m.extraktion(tabellen, m.quellenBaum()).markdown);
