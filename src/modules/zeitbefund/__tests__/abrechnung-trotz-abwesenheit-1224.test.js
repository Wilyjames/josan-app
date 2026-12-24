// Une absence du même jour (même reprise) cachait à la paie le décompte de l'Einsatz : 600 min décomptées, 450 payées.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { weltNeu, weltZu, schalterSetzen, kasten, woche, planSetzen, ort, lohnMinuten, abrechnen, MO } from "./_welt1224.js";
import { zeitbefundRepository as rep } from "../repository.js";
import { zusatzFuerZeitbefund } from "../adapter.js";

const KEY = "zeitbefund:abrechnung_trotz_abwesenheit_1224", ADA = { name: "Ada Erfunden", maId: "ma-ada" };
const minuten = async (w) => (await lohnMinuten(w))[0][2];
beforeEach(() => weltNeu()); afterEach(weltZu);

describe(KEY, () => {
  it("le décompte reste payé après une absence posée puis reprise", async () => {
    const w = woche(kasten([ADA])); await planSetzen(w);
    await abrechnen(ADA, ort(), 600); expect(await minuten(w)).toBe(600);
    const a = await rep.abwesenheitEintragen({ person: ADA, maId: ADA.maId, von: MO, bis: MO, art: "krank", akteur: "Lohn Person", rolle: "lohn", kanal: "lohn" });
    await rep.abwesenheitZuruecknehmen({ antragId: a.id, akteur: "Lohn Person", rolle: "lohn", grund: "falsche Person" });
    expect(await minuten(w)).toBe(450);            // AUS : comme aujourd'hui
    schalterSetzen({ [KEY]: "an" }); expect(await minuten(w)).toBe(600);
  });
  it("AN : l'entrée exacte garde la main quand elle a son ort, quand rien d'autre n'existe, et pour un jour sans Schicht", () => {
    schalterSetzen({ [KEY]: "an" });
    const id = `t:${MO}|p:ada erfunden`, person = { name: ADA.name }, zb = { id, tag: MO, person, ort: ort() };
    const tagEintrag = { tag: MO, person }, mitOrt = { tag: MO, person, ort: ort() }, andere = { tag: MO, person, ort: ort() };
    expect(zusatzFuerZeitbefund(zb, { [id]: mitOrt, x: andere })).toBe(mitOrt);
    expect(zusatzFuerZeitbefund(zb, { [id]: tagEintrag })).toBe(tagEintrag);
    expect(zusatzFuerZeitbefund(zb, { [id]: tagEintrag, x: andere })).toBe(andere);
    expect(zusatzFuerZeitbefund({ ...zb, ort: null }, { [id]: tagEintrag, x: andere })).toBe(tagEintrag);
  });
});
