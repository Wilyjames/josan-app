// REPLIQUE EXACTE de la clause ⑦ de kontrollen.test.js, jouee sur les gestes
// rendus EN MEMOIRE (le generateur etant arrete par 3 fiches etrangeres).
import { readFileSync } from "node:fs";
import { join } from "node:path";
const W = "/root/wt-kontroll";
const { erzeugeKontrollen, FAKTEN, KOLLISION } = await import(W + "/scripts/v10/lauf4/kontrollen.mjs");
const sweep = JSON.parse(readFileSync(W + "/src/diagnose/gate-sweep.json", "utf8"));
const SANS = new Set(["rechnungRepository.zuruecksetzen", "urlaubKuerzungRepository.entscheiden", "urlaubKuerzungRepository.zuruecknehmen"]);
const { tage } = erzeugeKontrollen({ sweep: { ...sweep, tore: sweep.tore.filter((t) => !SANS.has(t.porte)) }, fakten: FAKTEN });
const GESTEN = Object.values(tage).flat();
const cache = {};
const lies = (p) => (cache[p] ??= (() => { try { return readFileSync(join(W, p), "utf8").split("\n"); } catch { return null; } })());
const norm = (s) => String(s).replace(/\\"/g, '"').replace(/\s+/g, " ").trim();
const KQ = KOLLISION && (KOLLISION.quelle || KOLLISION.QUELLE);
const KG = KOLLISION && (KOLLISION.gabarit || KOLLISION.motif);
const rates = [];
let geprueft = 0;
const pruefe = (motif, quelle, wo) => {
  const m = String(quelle).match(/^(src\/[^:]+):(\d+)$/);
  if (!m) { rates.push(`${wo} : quelle ${quelle}`); return; }
  const L = lies(m[1]); if (!L) { rates.push(`${wo} : fichier ${m[1]}`); return; }
  const n = Number(m[2]);
  const fenster = norm(L.slice(Math.max(0, n - 4), n + 3).join("\n"));
  const teile = quelle === "src/lib/torwache.js:80" ? ["Keine Berechtigung: Rolle „", "darf im Bereich „", "nicht schreiben"]
    : (KQ && quelle === KQ) ? String(KG).split(/\{[^}]*\}/).map(norm).filter((x) => x.length >= 3)
    : String(motif).split(/\{[^}]*\}/).map(norm).filter((x) => x.length >= 3);
  for (const t of teile) if (!fenster.includes(t)) rates.push(`${wo} : « ${t} » absent de ${quelle}`);
};
for (const g of GESTEN) {
  if (g.erwartet && g.erwartet.ergebnis === "refus" && g.erwartet.quelle) { pruefe(g.erwartet.motif, g.erwartet.quelle, g.id); geprueft++; }
  for (const p of g.pruefungen || []) if (p.motif && p.quelle && /^src\//.test(p.quelle)) { pruefe(p.motif, p.quelle, `${g.id} ${p.kontrolle}`); geprueft++; }
}
console.log(`⑦ repliquee : ${geprueft} citations verifiees, ${rates.length} en echec`);
const vus = new Set();
for (const r of rates) { const k = r.replace(/^[^ ]+ /, ""); if (!vus.has(k)) { vus.add(k); console.log("  " + r); } }
console.log("distinctes :", vus.size, "| KOLLISION_QUELLE =", KQ);
