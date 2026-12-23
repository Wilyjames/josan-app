import { describe, it, expect } from "vitest";
import { confTitel, lueckenWort, warnGruende, warnTitel, warnWort } from "../karteGruende1223.js";
import { arbzgSchluessel } from "../../../lib/format.js";
import { fallGruppen, fallZahl } from "../../bestaetigung/fallGruppen1223.js";
import { abwesenheitFallText } from "../../bestaetigung/absenz.js";
import { risikoBild } from "../../zwillingRegler/verhalten/bestaetigungRisiko.js";

const DD = new Date(2026, 11, 23);
describe("un signe sur la carte dit sa raison", () => {
  const team = [{ nm: "Testa Eins", maId: "t1", farbe: "gruen" }, { nm: "Testo Zwei", maId: "t2", farbe: "rot" }, { nm: "" }];
  it("⚠ : qui, quoi, et ce que ça change ; rien à dire = pas de signe", () => {
    const g = warnGruende(team, DD, 2, { qualis: [{ maId: "t2", name: "SiPo-Schein", ablauf: "2026-12-18" }], arbzg: { [arbzgSchluessel("Testa Eins", 2)]: ["<11h Ruhe"] } });
    expect(g.map((x) => `${x.name}: ${x.text}`)).toEqual(["Testa Eins: weniger als 11 Std. Ruhe", "Testo Zwei: SiPo-Schein abgelaufen"]);
    expect(warnWort(g)).toBe("Arbeitszeit + Nachweis");
    expect(warnTitel(g)).toContain("Erinnerung: erneuern, kein Sperrgrund");
    // ⛔ : la raison vient de la porte, jamais du papier qui n'est qu'un rappel
    const zu = warnGruende(team.map((t) => (t.maId === "t2" ? { ...t, sperre: "Aufsicht-Schein (abgelaufen)" } : t)), DD, 2, { qualis: [{ maId: "t2", name: "SiPo-Schein", ablauf: "2026-12-18" }] });
    expect(warnTitel(zu)).toBe("Testo Zwei: SiPo-Schein abgelaufen — Erinnerung: erneuern, kein Sperrgrund — ⛔ Testo Zwei: Aufsicht-Schein (abgelaufen)");
    // A3 23.12 : le MÊME papier ferme → une seule phrase, celle de la Sperre ; un autre papier de la même personne reste un rappel
    const selbst = team.map((t) => (t.maId === "t2" ? { ...t, sperre: "SiPo-Schein (abgelaufen · 18.12.2026) — nicht planbar als SI" } : t)), sipo = { maId: "t2", name: "SiPo-Schein", ablauf: "2026-12-18" };
    expect(warnTitel(warnGruende(selbst, DD, 2, { qualis: [sipo] }))).toBe("⛔ Testo Zwei: SiPo-Schein (abgelaufen · 18.12.2026) — nicht planbar als SI");
    expect(warnTitel(warnGruende(selbst, DD, 2, { qualis: [sipo, { maId: "t2", name: "Erste Hilfe", ablauf: "2026-12-01" }] }))).toBe("Testo Zwei: Erste Hilfe abgelaufen — Erinnerung: erneuern, kein Sperrgrund — ⛔ Testo Zwei: SiPo-Schein (abgelaufen · 18.12.2026) — nicht planbar als SI");
    expect(warnGruende(team, DD, 2, { qualis: [], arbzg: {} })).toEqual([]);
  });
  it("« fehlt » nomme le manque unique et compte les autres", () => {
    expect(lueckenWort([{ code: "material", text: "Material (oder …)" }])).toEqual({ zahl: "", wort: "Material fehlt" });
    expect(lueckenWort([{ code: "soll", funktion: "SI", fehlt: 2 }]).wort).toBe("2 × SI fehlt");
    expect(lueckenWort([{ code: "material" }, { code: "tp" }])).toEqual({ zahl: 2, wort: "fehlen" });
  });
  it("« 1/2 » nomme qui n'a pas dit oui", () => {
    expect(confTitel(team)).toBe("1 von 2 bestätigt — ohne Zusage: Testo Zwei");
    expect(confTitel(team.slice(0, 1))).toBe("Alle haben bestätigt");
  });
});
describe("Bestätigungen : une cause, une ligne ; ce qui est passé ne se sauve plus", () => {
  const f = (i, grund = "Krank", b = "Musterstadt") => ({ id: `f${i}`, tag: "W", name: "Testo Zwei", day: i, quelle: "abwesenheit", beschreibung: abwesenheitFallText({ name: "Testo Zwei", tagIso: `2026-12-2${1 + i}`, grund, baustelle: b }, "pendeln") });
  it("quatre jours de la même absence : un groupe de quatre ; un autre motif ou chantier reste à part", () => {
    const g = fallGruppen([f(1), f(2), f(3), f(4), f(0, "Urlaub"), f(5, "Krank", "Probeheim"), { id: "x", beschreibung: "frei" }]);
    expect(g.map((x) => x.faelle.length)).toEqual([4, 1, 1, 1]);
    expect(g[0].tage).toEqual(["22.12.", "23.12.", "24.12.", "25.12."]);
    expect(g.flatMap((x) => x.faelle)).toHaveLength(7);
    expect(fallZahl([f(1), f(2)])).toBe("1 · 2 Schichten");
    expect(fallZahl([f(1)])).toBe("1");
  });
  it("les Schichten commencées sortent du compte et sont dites", () => {
    const e = (tag, von) => ({ id: `e${tag}`, tag, von, uhrzeit: `${von}-23:00` });
    const bild = risikoBild({ zeilen: [{ name: "Testo Zwei", abgelehnt: [e(1, "07:00"), e(2, "07:00"), e(3, "07:00")] }], conf2: {}, monday: "2026-12-21", jetzt: new Date(2026, 11, 23, 12, 0) });
    expect(bild.haeltNicht.map((x) => x.e.tag)).toEqual([3]);
    expect(bild.vorbei).toBe(2);
  });
});
