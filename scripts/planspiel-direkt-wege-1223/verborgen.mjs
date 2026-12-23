// C4-ABNAHME-3 · 23.12.2026 — CE QUI EST CACHÉ À UN PROFIL EST-IL DIT ? Compare les maisons d'un profil à celles de la direction (même monde, même heure).
//   node scripts/planspiel-direkt-wege-1223/verborgen.mjs <dossier de la direction> <dossier d'un profil> [autre …]     (dossiers de daten-bauen.mjs)
// Une pièce où la direction a des choses et le profil aucune : la raison doit dire « nicht sichtbar » ou « nicht gelesen ». Sinon c'est un faux 0.
// Moins de choses que la direction, sans un mot dans la pièce ni en haut : « weniger », à juger à la main (chacun peut n'avoir que les siennes).
import fs from "node:fs"; import path from "node:path";
const [chef, ...andere] = process.argv.slice(2); if (!andere.length) { console.error("Aufruf: verborgen.mjs <chefin> <profil …>"); process.exit(2); }
const lies = (o, n) => JSON.parse(fs.readFileSync(path.join(o, n + ".json"), "utf8")), OFFEN = /nicht sichtbar|nicht gelesen|siehst (nur )?einen teil|bleibt zu/i, haus = (h) => h && Array.isArray(h.r);
const CD = lies(chef, "d1"), C = CD.h; let falsch = 0;
// les choses ouvertes (rouge, orange) d'une maison : « Nichts zu tun » n'est vrai que si personne n'a rien à faire ; « ohne Begründung » que si la direction n'en voit pas non plus
const offene = (D, h) => new Map((haus(h) ? h.r : []).flatMap((r) => r.d.map((i) => D.o[i])).filter((o) => /^(w|x)$/.test(o.z)).map((o) => [`${o.a}|${o.n}|${o.u}|${o.k}`, o]));
for (const o of andere) {
  if (!fs.existsSync(path.join(o, "d1.json"))) { console.log(`== ${path.basename(o)}: keine Daten`); continue; }
  const PD = lies(o, "d1"), P = PD.h, Z = []; let gut = 0, weniger = 0, fehlt = 0;
  for (const k of Object.keys(C)) { if (!haus(C[k])) continue; if (!haus(P[k])) { fehlt += 1; continue; }
    C[k].r.forEach((r, i) => { const q = P[k].r.find((x) => x.n === r.n) || P[k].r[i]; if (!r.d.length || !q) return; const satz = [q.l, P[k].a].filter(Boolean).join(" · ");
      if (!q.d.length) { if (OFFEN.test(q.l || "")) gut += 1; else { falsch += 1; Z.push(`  FALSCHE 0  ${k} / ${r.n}: Direktion ${r.d.length}, hier 0 „${q.l || ""}“${P[k].a ? ` · oben „${P[k].a.slice(0, 90)}“` : ""}`); } }
      else if (q.d.length < r.d.length && !OFFEN.test(satz)) { weniger += 1; Z.push(`  weniger    ${k} / ${r.n}: ${r.d.length} → ${q.d.length}`); } }); }
  let nichts = 0, grund = 0;
  for (const k of Object.keys(C)) { const c = offene(CD, C[k]), l = { n: 0, g: 0 }; for (const [id, q] of offene(PD, P[k])) { const s = c.get(id); if (!s) continue; const tun = (x) => (x.q ? x.q[4] || "" : "");
      if (/nichts zu tun/i.test(tun(q)) && !/nichts zu tun/i.test(tun(s))) l.n += 1; if (/ohne Begründung/i.test(q.g) && !/ohne Begründung/i.test(s.g)) l.g += 1; }
    if (l.n) Z.push(`  NICHTS ZU TUN  ${k}: ${l.n} offene Dinge sagen es, die Direktion sieht dort einen Handgriff`); if (l.g) Z.push(`  OHNE GRUND  ${k}: ${l.g}-mal „ohne Begründung“, die Direktion liest einen Grund`); nichts += l.n; grund += l.g; }
  if (nichts || grund) falsch += 1;
  // la phrase du haut : sans phrase du Bauer, la page l'écrit seule d'après ce qu'elle voit (« Alles in Ordnung. », « Heute liegt hier nichts. »)
  const still = Object.keys(P).filter((k) => haus(P[k]) && !OFFEN.test(P[k].a || "")).map((k) => [k, P[k].r.filter((r) => !r.d.length && OFFEN.test(r.l || "")).length, P[k]]).filter((x) => x[1]);
  for (const [k, n, h] of still) Z.push(`  Satz oben  ${k}: ${n} von ${h.r.length} Räumen nicht gelesen oder verborgen, oben „${h.a || "(von der Seite: " + (h.r.some((r) => r.d.length) ? "nur was sie sieht" : "Heute liegt hier nichts.") + ")"}“`);
  console.log(`== ${path.basename(o)}: ${gut} leere Räume sagen es, ${Z.filter((z) => /FALSCHE/.test(z)).length} falsche 0, ${weniger} weniger ohne Wort, ${still.length} Häuser schweigen oben, ${nichts} falsche „Nichts zu tun“, ${grund} falsche „ohne Begründung“${fehlt ? `, ${fehlt} Häuser fehlen` : ""}`); for (const z of Z) console.log(z);
}
process.exit(falsch ? 1 : 0);
