const m = await import(process.cwd() + "/scripts/w4/rechte-saat.mjs");
const fs = await import("node:fs");
const neu = m.saatBlock().split("\n"), alt = m.saatAusMigration().split("\n");
for (let i = 0; i < Math.max(neu.length, alt.length); i++) if (neu[i] !== alt[i]) { console.log(i, "\nNEU:", (neu[i]||"").slice(0,200), "\nALT:", (alt[i]||"").slice(0,200)); break; }
console.log(neu.length, alt.length);
