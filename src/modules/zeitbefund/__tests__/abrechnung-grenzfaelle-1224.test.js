// Relecture des deux clés du décompte : les cas où elles changeaient un montant à tort.
import { it, expect, beforeEach, afterEach } from "vitest";
import { weltNeu, weltZu, schalterSetzen, kasten, woche, planSetzen, ort, lohnMinuten, abrechnen, MO, TAG } from "./_welt1224.js";
import { zeitbefundRepository as rep } from "../repository.js";
import { ortNachSid } from "../../../lib/zelleSid1224.js";

const K1 = "zeitbefund:abrechnung_trotz_abwesenheit_1224", K2 = "zeitbefund:abrechnung_folgt_schicht_1224";
const STAENDE = [{}, { [K1]: "an" }, { [K2]: "an" }, { [K1]: "an", [K2]: "an" }], ADA = { name: "Ada Erfunden", maId: "ma-a" };
const LM = { akteur: "Lohn Person", rolle: "lohn" }, ART = { kategorie: "schicht_vor_ort_geaendert", text: "Text" };
const jeStand = async (w) => { const o = []; for (const k of STAENDE) { schalterSetzen(k); o.push((await lohnMinuten(woche(...w.blocks))).map((z) => z[2])); } schalterSetzen({}); return o; };
beforeEach(() => weltNeu()); afterEach(weltZu);

it("un même sid sur deux Kästen : le décompte n'est jamais payé deux fois", async () => {
  const w = woche(kasten([ADA], undefined, "sid-x"), kasten([ADA], "16:00-20:00", "sid-x")); await planSetzen(w);
  await abrechnen(ADA, ort(1), 600, "sid-x");
  expect(await jeStand(w)).toEqual(Array(4).fill([450, 600]));
  schalterSetzen({ [K2]: "an" }); const z = { sid: "sid-x", ort: ort(1) }; expect(ortNachSid(z, [{ ...w, tag: TAG }])).toBe(z);
});
it("le décompte du JOUR reste payé quand la Schicht ne porte qu'une note", async () => {
  const w = woche(kasten([ADA], undefined, "sid-a")); await planSetzen(w);
  await rep.abrechnungSetzen({ tag: MO, person: ADA, ort: null, minuten: 480, funktion: "100 SI", ...ART, ...LM });
  await rep.korrigieren({ sid: "sid-a", tag: MO, person: ADA, ort: ort(), ...ART, ...LM });
  expect(await jeStand(w)).toEqual(Array(4).fill([480]));
});
it("un décompte retiré ne revient dans aucun état des clés, absence ou non", async () => {
  const w = woche(kasten([ADA])); await planSetzen(w); const a = await abrechnen(ADA, ort(), 600);
  await rep.abrechnungZuruecknehmen({ id: "s:sid-x|p:ada erfunden", abrechnungId: a.id, grund: "falsch", ...LM });
  expect(await jeStand(w)).toEqual(Array(4).fill([450]));
  await rep.abwesenheitEintragen({ person: ADA, maId: ADA.maId, von: MO, bis: MO, art: "krank", kanal: "lohn", ...LM });
  expect(await jeStand(w)).toEqual(Array(4).fill([450]));
});
