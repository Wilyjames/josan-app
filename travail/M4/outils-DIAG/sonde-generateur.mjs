const W = "/root/wt-kontroll";
const { erzeugeKontrollen, FAKTEN } = await import(W + "/scripts/v10/lauf4/kontrollen.mjs");
const r = erzeugeKontrollen();
const tage = Object.keys(r.tage || {}).length;
const gestes = Object.values(r.tage || {}).flat().length;
console.log("erzeugeKontrollen() : jours =", tage, "· gestes =", gestes);
const b = r.bericht || {};
for (const k of Object.keys(b)) {
  const v = b[k];
  const n = Array.isArray(v) ? v.length : (v && typeof v === "object" ? Object.keys(v).length : v);
  if (n) console.log("  bericht." + k + " :", JSON.stringify(v).slice(0, 400));
}
