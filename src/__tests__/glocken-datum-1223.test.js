// Z5 (23.12.2026) — une cloche dit « 23.12.2026 », pas « 2026-12-23 » (MA-RECETTE : « Fahrt: du fährst mit … am 2026-12-23 »). DONNÉES INVENTÉES.
import { afterEach, expect, it } from "vitest";
import fs from "node:fs";
import { schalterLeserSetzen } from "../lib/schalterKarte.js";
import { FG_HANDFAHRTEN_GLOCKEN_SCHALTER, hfAngelegt, hfFahrerFehlt, hfGeaendert, hfGeloescht } from "../modules/fahrgemeinschaft/handfahrtGlocken1121.js";
import { entscheidungVertagtNotif } from "../modules/notifications/ereignisse.js";

afterEach(() => schalterLeserSetzen(null));
const F = { id: "f1", datum: "2026-12-24", abfahrtZeit: "05:30", zielOrt: "Probe Gbf", fahrerId: "p1", fahrerName: "Probe Eins", mitfahrer: [{ maId: "p2", name: "Probe Zwei" }] };

it("Fahrten du bureau : créée, changée, effacée, sans conducteur", async () => {
  schalterLeserSetzen(() => ({ [FG_HANDFAHRTEN_GLOCKEN_SCHALTER]: "an" }));
  const l = [], melde = async (n) => l.push(n);
  await hfAngelegt(F, melde); await hfGeaendert(F, { ...F, abfahrtZeit: "06:00" }, [], melde, async () => {}); await hfGeloescht(F, "Probe", [], melde, async () => {});
  await hfFahrerFehlt("p1", F.datum, [F], melde);
  expect(l).toHaveLength(6);
  for (const n of l) { expect(n.text).toContain("24.12.2026"); expect(n.text + n.titel).not.toMatch(/\d{4}-\d{2}-\d{2}/); }
});
it("Entscheidung vertagt : le texte en allemand, l'identifiant garde le jour machine", () => {
  const n = entscheidungVertagtNotif("chefin", { id: "e1", text: "Probe", bis: "2026-12-30" });
  expect(n.text).toContain("30.12.2026"); expect(n.id).toContain("2026-12-30");
});
it("les autres sites passent leur jour par la date allemande", () => {
  const S = [["fahrgemeinschaft/repository.js", "am ${tagDe(f.datum)}`"], ["material/repository.js", "berlinDatum(neu.schicht.tag)"], ["material/repository.js", "berlinDatum(neu.datum)"],
    ["lohn/sonderfall.js", "text: `${berlinDatum(tag)}: "], ["maHeute/components/SchichtFahrgemeinschaft.jsx", "${tagDe(f.fg.datum)}`"]];
  for (const [p, w] of S) expect(fs.readFileSync("src/modules/" + p, "utf8"), p).toContain(w);
});
