// Recette C4 : la Kondition Büro par mois, comparée à un modèle simple (un tableau mois → salaire). Données inventées.
import { test, expect, vi } from "vitest";
vi.mock("../../data/backendFlag.js", async (o) => ({ ...(await o()), schalterAn: (k) => ["lohn:buero_kondition_datiert", "lohn:buero_kondition_monat_1223"].includes(k) }));
import { konditionStand, konditionOhneAb, bueroKonditionAm } from "../../modules/lohn/bueroDatiert.js";
const M = Array.from({ length: 12 }, (_, i) => `2027-${String(i + 1).padStart(2, "0")}`);
const lies = (st) => M.map((m) => bueroKonditionAm(st, m)?.fixgehalt ?? null);
function spiel(gesten) {
  let st = null; let von = {};                     // von : mois de début → salaire (null = retirée)
  for (const [art, i, g] of gesten) {
    if (art === "setze") { st = konditionStand(st, { modus: "fix", fixgehalt: g }, { von: "x" }, M[i]).stand; von[i] = g; }
    else { if (!st) continue; st = konditionOhneAb(st, M[i], { von: "x" }); for (const k of Object.keys(von)) if (+k >= i) delete von[k]; if (Object.values(von).some((v) => v != null)) von[i] = null; else von = {}; }  // rien avant : tout s’en va, admis
  }
  const soll = M.map((_, i) => { let v = null; for (const k of Object.keys(von).map(Number).sort((a, b) => a - b)) if (k <= i) v = von[k]; return v; });
  return { ist: lies(st), soll };
}
test("poser, retirer, reposer, retirer", () => {
  const { ist, soll } = spiel([["setze", 0, 1000], ["weg", 2], ["setze", 4, 2000], ["weg", 6]]);
  console.log("IST ", JSON.stringify(ist)); console.log("SOLL", JSON.stringify(soll)); expect(ist).toEqual(soll);
});
for (const [name, mitWeg] of [["poser seulement", false], ["poser et retirer", true]]) test("hasard : " + name, () => {
  let s = 7; const r = (n) => ((s = (s * 1103515245 + 12345) % 2147483648) >> 8) % n; let falsch = 0, bsp = null;
  for (let n = 0; n < 5000; n++) {
    const g = Array.from({ length: 1 + r(5) }, () => (mitWeg && r(3) === 0 ? ["weg", r(12)] : ["setze", r(12), 100 * (1 + r(40))]));
    const { ist, soll } = spiel(g); if (JSON.stringify(ist) !== JSON.stringify(soll)) { falsch++; if (!bsp || g.length < bsp.g.length) bsp = { g, ist, soll }; }
  }
  console.log(name, "faux:", falsch, "/ 5000", JSON.stringify(bsp)); expect(falsch).toBe(0);
});
