// ZWILLING NEU · Z1 (23.12.2026) — QUI PORTE UN ABLAUF : { métier du bureau: [ids des Abläufe] }, tiré de docs/ablaeufe-1217/KATALOG.json.
// Pourquoi : un ordre du Zwilling porte l'id du code (« D4.phasec.lnBuero ») ; la table serveur jumeau_katalog_1216 connaît l'autre forme
// (« d4_phasec_ln_buero », certaines raccourcies, d'autres absentes) : la jointure ne trouvait personne et chaque ordre passait « chez les autres ».
// Usage : node scripts/zwilling-neu-1223/zustaendig-bauen.mjs [--pruefen]
import fs from "node:fs";
const QUELLE = new URL("../../docs/ablaeufe-1217/KATALOG.json", import.meta.url), ZIEL = new URL("../../src/modules/zwillingNeu/mein/zustaendig.gen.json", import.meta.url);
/** Sans la paie (jamais montrée ici), sans « system », « jedes » ni « mitarbeiter » (pas un métier du bureau). */
export function zustaendigBauen(kat = JSON.parse(fs.readFileSync(QUELLE, "utf8"))) {
  const m = {};
  for (const a of kat.ablaeufe) for (const p of a.paie ? [] : new Set(a.schritte.map((s) => s.profil))) if (p && !["system", "jedes", "mitarbeiter"].includes(p)) (m[p] = m[p] || []).push(a.id);
  return `${JSON.stringify(Object.fromEntries(Object.keys(m).sort().map((p) => [p, m[p].sort()])))}\n`;
}
if (process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href) {
  const neu = zustaendigBauen();
  if (process.argv.includes("--pruefen")) { const ok = fs.readFileSync(ZIEL, "utf8") === neu; console.log(ok ? "zustaendig.gen.json : à jour" : "zustaendig.gen.json : À REFAIRE"); process.exit(ok ? 0 : 1); }
  fs.writeFileSync(ZIEL, neu); console.log("écrit", neu.length, "octets");
}
