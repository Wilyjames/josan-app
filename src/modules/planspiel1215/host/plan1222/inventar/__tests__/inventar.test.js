// C2-KONZEPT · 22.12.2026 — l'inventaire unique : complet, à jour, chaque ligne mène quelque part (planspiel:inventar_1222).
import { describe, it, expect, beforeAll } from "vitest";
import fs from "node:fs";
import { inventar, inventarFehler, modulTabelle } from "../bauen.js";
import GEN from "../inventar.gen.json";
import { INVENTAR_SCHALTER, inventarAn, inventarPosen, wennNicht } from "../../../inventar1222.js";

const lies = (p) => JSON.parse(fs.readFileSync(p, "utf8"));
const ordner = fs.readdirSync("src/modules", { withFileTypes: true }).filter((e) => e.isDirectory() && !e.name.startsWith("_")).map((e) => e.name).sort(), damals = lies("scripts/planspiel-inventar-1222/ordner-1213.json");
let I; beforeAll(() => { I = inventar({ ordner, damals, zeilen: lies("docs/ZWILLING-1213/KATALOG-1213.json") }); });

describe("l'inventaire", () => {
  it("chaque ligne a un id unique, une source, un lieu de retour et une capacité", () => { expect(inventarFehler(I)).toEqual([]); expect(inventarFehler({ eintraege: [{ id: "a", ort: "b", kann: ["zeigen"], quelle: "x", name: "A" }] })).toEqual(["a mène à b, qui n'existe pas"]); });
  it("les nombres du concept tiennent sur la version livrée", () => { expect(I.zahlen).toMatchObject({ ordnerKonzept: 73, ordnerDamals: 75, bildschirme: 72, profile: 15, funktionen: 17, ketten: 10, katalogzeilen: 1535, regeln: 11, alteWege: 4 }); expect(I.zahlen.zeilenInModulen + I.zahlen.zeilenAusserhalb).toBe(1535); });
  it("73 et 72 : des dossiers et des écrans ; les deux dossiers non comptés sont nommés ; un dossier perdu ou neuf se voit", () => {
    expect(I.module.filter((m) => m.stand === "nicht_gezaehlt").map((m) => m.ordner)).toEqual(["zwillingMa", "zwillingRegler"]); expect(I.module.filter((m) => m.stand === "im_konzept" || m.stand === "weg")).toHaveLength(73);
    const T = modulTabelle([...ordner.filter((o) => o !== "fuhrpark"), "neuDing"], damals), je = (o) => T.find((m) => m.ordner === o).stand; expect(je("fuhrpark")).toBe("weg"); expect(je("neuDing")).toBe("neu"); for (const m of I.module) if (m.stand !== "im_konzept") expect(m.hinweis, m.ordner).toBeTruthy();
  });
  it("les fichiers générés sont ceux du code du jour (sinon : node scripts/planspiel-inventar-1222/inventar.mjs)", () => {
    expect(lies("docs/planspiel-1215/INVENTAR-1222.json").eintraege.map((e) => e.id)).toEqual(I.eintraege.map((e) => e.id)); expect(GEN.zahlen).toEqual(I.zahlen);
    expect(GEN.eintraege.map((e) => e.id)).toEqual(I.eintraege.filter((e) => ["modul", "regel", "alter_weg", "gebaeude"].includes(e.art)).map((e) => e.id));
  });
});
describe("dans la ville", () => {
  it("la clé : AUS, illisible → rien", () => { expect(inventarAn(() => { throw new Error("x"); })).toBe(false); expect(inventarAn((k) => k === INVENTAR_SCHALTER)).toBe(true); const f = {}; expect(inventarPosen(f, () => false).an()).toBe(false); expect(f.PL_INVENTAR.eintraege.length).toBeGreaterThan(100); expect(inventarPosen(null)).toBeNull(); });
  it("ce qui ne se joue pas : une raison toujours ; la fenêtre seulement si le profil l'a, jamais la paie", () => {
    const S = () => ["plan", "lohn"]; expect(wennNicht("mod.plan", "einsatzleiter", S).schirm).toBe("plan"); expect(wennNicht("mod.plan", null, S).schirm).toBeNull(); expect(wennNicht("mod.fuel", "einsatzleiter", S).schirm).toBeNull(); expect(wennNicht("mod.lohn", "lohn", S).schirm).toBeNull();
    const g = ["mod.x", "sig.x", "ber.1", "schutz.1", "hebel.x", "ring"].map((id) => wennNicht(id, null).grund); expect(new Set(g).size).toBe(6); for (const t of g) expect(t).toMatch(/\.$/);
  });
});
