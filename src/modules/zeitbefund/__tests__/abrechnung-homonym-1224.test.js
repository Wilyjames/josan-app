// Deux homonymes dans le même Kasten : le décompte du premier était aussi payé au second.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { weltNeu, weltZu, schalterSetzen, kasten, woche, planSetzen, ort, lohnMinuten, schirm, abrechnen } from "./_welt1224.js";
import { zeilenAus } from "../zeiterfassung.js";
import { normSd, istEinsatz } from "../../../lib/lohn.js";
import { befundKarte } from "../leser.js";
import { lohnEinsaetzeAus } from "../../lohn/lohnMonatQuelle.js";
import { sGet } from "../../../lib/storage.js";

const KEY = "zeitbefund:abrechnung_homonym_1224", AN = { [KEY]: "an" };
const A = { name: "Ali Erfunden", maId: "ma-1" }, B = { name: "Ali Erfunden", maId: "ma-2" };
const eintrag = async () => Object.values(await sGet("state:zeitbefunde", {}))[0].korrekturen[0];
const fiche = (id, name = A.name) => ({ id, name }), fichen = (...l) => normSd({ mitarbeiter: l });
const minuten = async (w) => (await lohnMinuten(w)).map((z) => z[2]), marken = async (w) => zeilenAus({ zeitbefunde: await schirm(w) }).map((z) => z.abrechnungNurFuerEine === true);
beforeEach(() => { weltNeu(); fichen(fiche("ma-1"), fiche("ma-2"), fiche("ma-9", "Nele Erfunden")); }); afterEach(weltZu);

describe(KEY, () => {
  it("AUS : comme aujourd'hui, les deux reçoivent 600 et le décompte ne porte pas de maId", async () => {
    const w = woche(kasten([A, B])); await planSetzen(w); await abrechnen(A, ort(), 600);
    expect((await lohnMinuten(w)).map((z) => z[2])).toEqual([600, 600]); expect(await eintrag()).not.toHaveProperty("maId");
  });
  it("AN : seul celui de la case décomptée ; même sans maId donné par l'écran", async () => {
    weltNeu(AN); const w = woche(kasten([A, B])); await planSetzen(w); await abrechnen({ name: A.name }, ort(), 600);
    expect(await lohnMinuten(w)).toEqual([[A.name, "ma-1", 600], [B.name, "ma-2", 450]]); expect((await eintrag()).maId).toBe("ma-1");
  });
  it("AN : un décompte d'avant la clé (sans maId) se lit comme aujourd'hui", async () => {
    const w = woche(kasten([A, B])); await planSetzen(w); await abrechnen(A, ort(), 600); schalterSetzen(AN);
    expect((await lohnMinuten(w)).map((z) => z[2])).toEqual([600, 600]);
  });
  it("AN : une fiche sans maId garde son décompte", async () => {
    weltNeu(AN); const w = woche(kasten([{ name: A.name, maId: "" }])); await planSetzen(w); await abrechnen({ name: A.name }, ort(), 600);
    expect((await lohnMinuten(w)).map((z) => z[2])).toEqual([600]);
  });
  it.each([
    ["Fiche gelöscht und neu angelegt", () => normSd({ mitarbeiter: [fiche("ma-neu")], austritte: { "ma-1": { name: A.name, datum: "2026-12-10" } } })],
    ["Dublette zusammengeführt", () => fichen(fiche("ma-neu"))],
    ["die alte maId trägt heute einen anderen Namen", () => fichen(fiche("ma-neu"), fiche("ma-1", "Nele Erfunden"))],
  ])("AN, %s : le décompte reste payé, rien à signaler", async (_, stamm) => {
    weltNeu(AN); await planSetzen(woche(kasten([A]))); await abrechnen(A, ort(), 600);
    const w = woche(kasten([{ name: A.name, maId: "ma-neu" }])); await planSetzen(w); stamm();
    expect(await minuten(w)).toEqual([600]); expect(await marken(w)).toEqual([false]);
  });
  it("AN : la case porte encore une maId sans fiche, le nom décide", async () => {
    weltNeu(AN); await planSetzen(woche(kasten([A]))); await abrechnen(A, ort(), 600);
    fichen(fiche("ma-1")); const w = woche(kasten([{ name: A.name, maId: "ma-alt" }])); expect(await minuten(w)).toEqual([600]);
  });
  it("AN : la même carte suit les fiches quand elles changent", async () => {
    weltNeu(AN); const w = woche(kasten([A, B])); await planSetzen(w); await abrechnen(A, ort(), 600);
    const k = befundKarte({ ist: {}, zusatz: await sGet("state:zeitbefunde", {}) }), zweiter = () => { const e = lohnEinsaetzeAus({ weeks: [w] }).find((x) => x.maId === "ma-2"); return istEinsatz(e, k.istFuer(e), e.date).e.net; };
    expect(zweiter()).toBe(450); fichen(fiche("ma-2")); expect(zweiter()).toBe(600);
  });
  it("un décompte écarté se dit sur la ligne, que l'homonyme soit premier ou second ; AUS : rien", async () => {
    const w = woche(kasten([A, B])), umgekehrt = woche(kasten([B, A]));
    await planSetzen(w); await abrechnen(A, ort(), 600); expect(await marken(w)).toEqual([false]);
    weltNeu(AN); await planSetzen(w); await abrechnen(A, ort(), 600);
    expect(await marken(w)).toEqual([true]); expect(await marken(umgekehrt)).toEqual([true]);
    expect(readFileSync("src/modules/zeitbefund/components/Zeiterfassung.jsx", "utf8")).toMatch(/z\.abrechnungNurFuerEine \? <span className="field-hilfe" data-anker="ze-abr-nur-eine">\{tt\("Zwei Personen haben diesen Namen\./);
  });
});
