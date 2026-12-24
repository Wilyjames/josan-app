// A4 · 23.12.2026 — le manque du plan se dit UNE fois à l'écran « Woche » : dans l'alerte, avec la Baustelle et le jour (ressourcen:info_1223 ; AUS : comme hier).
import { describe, it, expect, vi, beforeEach } from "vitest";
const S = vi.hoisted(() => ({ an: true }));
vi.mock("../../../lib/schalterKarte.js", async (o) => ({ ...(await o()), schalterAn: (k) => (k === "ressourcen:info_1223" ? S.an : false) }));
import { lagerPositionen, lagerVerteilen, engpassZeilen, engpassKurz } from "../lagerBedarf.js";
import { materialBefund } from "../../zwillingRegler/verhalten/materialZwilling.js";

const art = { id: "a1", name: "Übungsbake", einheit: "Stück" }, HEUTE = "2026-12-23";
const plan = (d) => ({ name: "Übungsbake", artikelId: "a1", baustelle: "Übungsstadt Bf", menge: 8, einheit: "Stück", dateIso: d });
const manque = (tage) => engpassZeilen(lagerVerteilen(lagerPositionen(tage.map(plan), [art], { now: new Date(`${HEUTE}T09:00:00Z`), mengeZahl: Number }), { stand: () => ({ imLager: 0, jeBaustelle: {} }) }))[0];
const inventar = [{ id: "a1", name: "Übungsbake", einheit: "Stück", verfuegbar: 0, mindest: 8 }, { id: "a2", name: "Übungslampe", einheit: "Stück", verfuegbar: 1, mindest: 2 }];
beforeEach(() => { S.an = true; });

describe("le manque du plan, une seule ligne", () => {
  it("la ligne courte dit où, et le PROCHAIN jour du plan, jamais un jour passé", () => {
    expect(engpassKurz(manque(["2026-12-21", "2026-12-25", "2026-12-24"]))).toBe("fehlt 8 Stück · Übungsstadt Bf · ab 24.12.");
    S.an = false; expect(engpassKurz(manque(["2026-12-25"]))).toBe("fehlt 8 Stück");
  });
  it("« Woche » : la carte ne répète pas l'article de l'alerte, garde le nombre et dit où regarder ; ailleurs elle garde tout", () => {
    const engpass = [manque(["2026-12-25"])], b = (imAlarm) => materialBefund({ inventar, heute: HEUTE, engpass, imAlarm }).unten;   // 24.12. : la carte de la clé est tout en bas (98e7957a4ba) ; celle du haut reste celle d'hier, entière
    expect(b(true).zeilen.map((z) => z.key)).toEqual(["a2"]); expect(b(true).zahlen[0].n).toBe(2); expect(b(true).sub).toMatch(/Was dem Plan fehlt \(1\).*Materialprüfung/);
    expect(b(false).zeilen.map((z) => z.key).sort()).toEqual(["a1", "a2"]);
    expect(materialBefund({ inventar, heute: HEUTE, engpass, imAlarm: true }).zeilen).toHaveLength(2);
    S.an = false; expect(b(true)).toBe(undefined); expect(materialBefund({ inventar, heute: HEUTE, engpass, imAlarm: true }).zeilen).toHaveLength(2);
  });
  it("Engpass non calculé : rien n'est retiré", () => { expect(materialBefund({ inventar, heute: HEUTE, engpass: null, imAlarm: true }).unten.zeilen).toHaveLength(2); });
});
