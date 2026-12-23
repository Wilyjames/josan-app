// C2-PLAFONDS (23.12.2026) — l'inventaire des plafonds, CALCULÉ DEPUIS LE CODE (toutes les clés de branchement AN), pas par pas du catalogue. Lecture seule.
//   PLAFONDS_AUS=<fichier.json> npx vitest run scripts/plafonds-1223/inventar.test.js
import fs from "node:fs";
import { it, expect, afterAll } from "vitest";
import { wirkungKarteSetzen, ausloeserAlle, _bancLaufLeeren } from "../../src/lib/vernetzung/lauf.js";
import { DOMAENE } from "../../src/lib/vernetzung/wirkung/index.js";
import { gestenAlle, gesteDeckel, _bancGestenLeeren } from "../../src/lib/vernetzung/gesten.js";
const KAT = JSON.parse(fs.readFileSync("docs/ablaeufe-1217/KATALOG.json", "utf8")).ablaeufe;
export const LOHN = /lohn|abzug|vorschuss|tankbeleg|gehalt|lexoffice/i;
afterAll(() => { wirkungKarteSetzen(null); _bancLaufLeeren(); _bancGestenLeeren(); });
it("inventaire", () => {
  wirkungKarteSetzen(() => true); _bancGestenLeeren(); for (const d of Object.values(DOMAENE)) d.registrieren();
  const je = new Map(); for (const g of gestenAlle()) if (g.ablauf) { const k = `${g.ablauf}|${g.schritt}`; (je.get(k) || je.set(k, []).get(k)).push(g); }
  const al = ausloeserAlle(); const aus1 = (g) => (g ? al.filter((x) => x.geste === g.id).length : 0);
  const aus = KAT.map((a) => ({ id: a.id, titel: a.titel_de, paie: !!a.paie || LOHN.test(a.id), schritte: a.schritte.map((s) => { const g = (je.get(`${a.id}|${s.geste}`) || []).sort((x, y) => gesteDeckel(y) - gesteDeckel(x))[0];
    return { geste: s.geste, profil: s.profil, beleg: s.beleg, id: g ? g.id : null, text: g ? g.text : null, deckel: g ? gesteDeckel(g) : null, grund: g ? g.deckelGrund : null, ausloeser: aus1(g), kann: !!(g && g.ausfuehren), zurueck: !!(g && g.rueckgaengig) }; }) }));
  if (process.env.PLAFONDS_AUS) fs.writeFileSync(process.env.PLAFONDS_AUS, JSON.stringify(aus));
  expect(aus.length).toBe(705);
});
