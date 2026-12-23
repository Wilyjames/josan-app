// C4-ABNAHME-3 · 23.12.2026 — CE QUI EST CACHÉ À UN PROFIL EST-IL DIT ? Compare les maisons d'un profil à celles de la direction (même monde, même heure).
//   node scripts/planspiel-direkt-wege-1223/verborgen.mjs <dossier de la direction> <dossier d'un profil> [autre …]     (dossiers de daten-bauen.mjs)
// Une pièce où la direction a des choses et le profil aucune : la raison doit dire « nicht sichtbar » ou « nicht gelesen ». Sinon c'est un faux 0.
// Moins de choses que la direction, sans un mot dans la pièce ni en haut : « weniger », à juger à la main (chacun peut n'avoir que les siennes).
import fs from "node:fs"; import path from "node:path";
const [chef, ...andere] = process.argv.slice(2); if (!andere.length) { console.error("Aufruf: verborgen.mjs <chefin> <profil …>"); process.exit(2); }
const lies = (o, n) => JSON.parse(fs.readFileSync(path.join(o, n + ".json"), "utf8")), OFFEN = /nicht sichtbar|nicht gelesen|siehst (nur )?einen teil|bleibt zu/i, haus = (h) => h && Array.isArray(h.r);
const C = lies(chef, "d1").h; let falsch = 0;
for (const o of andere) {
  if (!fs.existsSync(path.join(o, "d1.json"))) { console.log(`== ${path.basename(o)}: keine Daten`); continue; }
  const P = lies(o, "d1").h, Z = []; let gut = 0, weniger = 0, fehlt = 0;
  for (const k of Object.keys(C)) { if (!haus(C[k])) continue; if (!haus(P[k])) { fehlt += 1; continue; }
    C[k].r.forEach((r, i) => { const q = P[k].r.find((x) => x.n === r.n) || P[k].r[i]; if (!r.d.length || !q) return; const satz = [q.l, P[k].a].filter(Boolean).join(" · ");
      if (!q.d.length) { if (OFFEN.test(q.l || "")) gut += 1; else { falsch += 1; Z.push(`  FALSCHE 0  ${k} / ${r.n}: Direktion ${r.d.length}, hier 0 „${q.l || ""}“${P[k].a ? ` · oben „${P[k].a.slice(0, 90)}“` : ""}`); } }
      else if (q.d.length < r.d.length && !OFFEN.test(satz)) { weniger += 1; Z.push(`  weniger    ${k} / ${r.n}: ${r.d.length} → ${q.d.length}`); } }); }
  console.log(`== ${path.basename(o)}: ${gut} leere Räume sagen es, ${Z.length - weniger} falsche 0, ${weniger} weniger ohne Wort${fehlt ? `, ${fehlt} Häuser fehlen` : ""}`); for (const z of Z) console.log(z);
}
process.exit(falsch ? 1 : 0);
