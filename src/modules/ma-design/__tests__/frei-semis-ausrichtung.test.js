// ============================================================
//  08.11.2026 · FIX-HEUTE (DÉCIDÉ A 17:17Z) — heute-frei : le SEMIS s'aligne sur l'image, la règle ne bouge pas.
//  ① « Schichten bestätigen » absent le dimanche : samedi 18:00, MA-13 a confirmé aussi KW 47 et KW 49 (même récit que
//     le Plan de 2c avant lundi) — fusion Schicht par Schicht, sans écraser ; à partir de lundi, rien n'est ajouté
//     (« 5 offen », décision (c), mq2-bestaetigen-zahl). Sonde : frei 0 ligne, vor « 5 offen · eine davon geändert ».
//  ② Tankbeleg : KA-118 versé le So. 01.11 07:45 → dim. 08.11 09:00 « seit 7 Tagen », Dringend (image).
//  Mutants : la garde « avant lundi » retirée ; l'ancienne date (02.11 05:00Z, 6 jours) → ROUGE.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { samstagBestaetigt } from "../seedPalette.heute.js";
import { KA118_VERSANDT } from "../../demo/maB3Palette.js";
import { belegFehltSeitTagen } from "../../kraftstoff/logic.js";
import { mahnStufeZu } from "../../kraftstoff/tankHeld.js";

const SRC = readFileSync(new URL("../seedPalette.heute.js", import.meta.url), "utf8");
const block = (titel, tag, name) => ({ titles: Object.assign(Array(7).fill(""), { [tag]: titel }), addr: "",
  days: Array.from({ length: 7 }, (_, i) => (i === tag ? { uhrzeit: "06:00-14:00", kunde: "DB Netz", anr: "A-1", status: "" } : {})),
  pers: [{ perDay: Array.from({ length: 7 }, (_, i) => (i === tag ? { funktion: "150 SA", gemeldet: name, abgerechnet: "", auto: "" } : null)) }] });

describe("FIX-HEUTE · heute-frei, semis aligné", () => {
  it("① samedi soir : KW 47 / KW 49 confirmées, sans écraser ce qui existe", () => {
    const kw49 = { tag: "30.11-06.12.26", monday: new Date(2026, 10, 30).toISOString(), blocks: [block("BS-040 · BÜ Lindenweg", 1, "MA-13")] };
    const kw50 = { tag: "07.12-13.12.26", monday: new Date(2026, 11, 7).toISOString(), blocks: [block("BS-040 · BÜ Lindenweg", 1, "MA-13")] };
    const alt = { st: "bestaetigt", ts: "2026-09-25T06:00:00.000Z", v: "x", snap: {} };
    const welt = { weeks: [kw49, kw50], demoStates: { conf2: { [`${kw49.tag}_ma-13`]: { ts: "t0", schichten: { "b9:t9:p9": alt } } } } };
    samstagBestaetigt(welt, ["2026-11-30"]);
    const k = Object.keys(welt.demoStates.conf2).find((x) => x.startsWith(kw49.tag));
    const s = welt.demoStates.conf2[k].schichten;
    expect(s["b9:t9:p9"]).toBe(alt);                                      // rien d'écrasé
    expect(Object.values(s).filter((x) => x.ts === "2026-11-07T17:00:00.000Z" && x.st === "bestaetigt")).toHaveLength(1);
    expect(Object.keys(welt.demoStates.conf2).some((x) => x.startsWith(kw50.tag))).toBe(false);   // KW 50 : pas demandée
  });
  it("① la garde : avant lundi 09.11 seulement", () => {
    const G = 'if (Date.now() < new Date(2026, 10, 9).getTime()) samstagBestaetigt(welt, ["2026-11-16", "2026-11-30"]);';
    expect(SRC).toContain(G);
    expect(SRC.replace(G, 'samstagBestaetigt(welt, ["2026-11-16", "2026-11-30"]);')).not.toContain(G);   // mutant : garde ôtée
  });
  it("② KA-118 : dimanche 08.11 09:00 → 7 jours, Dringend ; l'ancienne date → 6 (rouge)", () => {
    const jetzt = new Date("2026-11-08T08:00:00Z");
    const a = (t) => ({ status: "angenommen", transaktion: { gesendetAm: t, betrag: 68.4 }, beleg: { status: "fehlt" } });
    const tage = belegFehltSeitTagen(a(KA118_VERSANDT), jetzt);
    expect(tage).toBe(7);
    expect(mahnStufeZu(tage).dringend).toBe(true);
    expect(belegFehltSeitTagen(a("2026-11-02T05:00:00Z"), jetzt)).toBe(6);                      // mutant
  });
});
