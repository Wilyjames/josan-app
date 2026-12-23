// C2-PLAN-BILD · 23.12.2026 — CE QU'UN TEIL ATTEND : ses requêtes l'une après l'autre, avec un délai simulé, dans la fenêtre de lecture d'un vrai passage.
//   BANK_TMP=<d> node scripts/planspiel-direkt-1223/teil-netz.mjs <CLES….tsv> <Teil> [--wart 150] [--drole chefin] [--voll]
import path from "node:path"; import { kernStarten } from "./kern-bank.mjs"; const wahl = (n, s) => { const i = process.argv.indexOf("--" + n); return i < 0 ? s : process.argv[i + 1]; };
const k = await kernStarten({ karte: path.resolve(process.argv[2]), drole: wahl("drole", "chefin"), an: ["planspiel:fassung_1223", "fix:v2_fahrzeug_kette_1223"], wart: +wahl("wart", 150), festeUhr: false }), D = "/src/modules/planspielFassung/direkt/", [{ alleTeile, laufen }, { kontextNeu }, { mitLeseFenster }] = await Promise.all([k.L(D + "lauf.js"), k.L(D + "kontext.js"), k.L(D + "leseFenster.js")]);
const alle = (await alleTeile()).teile, von = new Map(alle.flatMap((t) => t.liefert.map((w) => [w, t]))), da = new Set(), geh = (t) => { for (const b of [...(t.braucht || []), ...(t.gern || [])]) { const v = von.get(b); if (v && !da.has(v)) { da.add(v); geh(v); } } }, ziel = alle.find((t) => t.name === process.argv[3]); if (!ziel) throw new Error("kein Teil " + process.argv[3]);
geh(ziel); da.delete(ziel); const echt = globalThis.fetch; let l = null;
globalThis.fetch = async (u, i = {}) => { const z = l && { was: `${i.method || "GET"} ${decodeURIComponent(String((u && u.url) || u).replace(/^https?:\/\/[^/]+\/(rest\/v1\/)?/, ""))}`.slice(0, 150) + (i.body ? " " + String(i.body).slice(0, 90) : ""), von: performance.now() }; if (z) l.push(z); try { return await echt(u, i); } finally { if (z) z.bis = performance.now(); } };
for (const runde of ["kalt", "warm"]) {
  const K = await kontextNeu({ sb: k.supabase, profil: wahl("drole", "chefin") });
  await mitLeseFenster(k.supabase, async () => { await laufen(K, alle.filter((t) => da.has(t)), { gleichzeitig: 3 }); l = []; const t0 = performance.now(); await ziel.rechne(K, {}); const ms = performance.now() - t0, z = l; l = null;
    let offen = 0, e = -1; for (const x of [...z].sort((a, b) => a.von - b.von)) if (x.bis > e) { offen += x.bis - Math.max(e, x.von); e = x.bis; }
    console.log(`${ziel.name}, ${runde}: ${Math.round(ms)} ms, davon ${Math.round(offen)} ms auf Antworten gewartet, ${z.length} Rufe`); if (runde === "warm" || process.argv.includes("--voll")) for (const x of z) console.log(`  ${String(Math.round(x.von - t0)).padStart(6)} +${String(Math.round(x.bis - x.von)).padEnd(5)} ${x.was}`); });
}
await k.zu(); process.exit(0);
