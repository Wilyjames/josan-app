// ============================================================
//  17.11.2026 · HF14 — L'AKTE NAÎT AVEC LA CHECKLISTE PRÉPARÉE PAR LE PLAN (décision M6).
//  Constat en prod (lecture seule) : 195 Baustellen-Checklisten, TOUTES « zu ergänzen », 195/195 avec le manque
//  obligatoire « AKTE » ; le registre state:akten compte 9 Akten et n'a plus été écrit depuis le 30.10. Le plan
//  dérive la Checkliste avec `akte: null` (planFolger.js) et l'Akte ne se « konsolidiert » que par un geste manuel
//  (PhaseCSchirme, LnwTab) que personne ne fait : aucune Checkliste préparée par l'app ne peut se compléter.
//  Sous `dokument:akte_mit_checkliste` = "an" (clé NEUVE, AUS) : pendant le passage, la grappe qui reçoit une
//  Checkliste prend l'Akte du registre ; s'il n'y en a pas, elle est ouverte par la porte existante
//  (aktenRepository.konsolidieren : même numérotation, même droit « akte », même trace). Ambiguë ou refusée :
//  la Checkliste naît comme avant, avec son manque. Monde fictif (Fiktivhausen Bf).
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { readFileSync } from "node:fs";
import { welt } from "../hotfix-ln-zeitraum-1111/_welt.js";
import { planFolgen, planAbleiten, AKTE_MIT_CHECKLISTE_SCHALTER } from "../../lib/dokument/planFolger.js";
import { checklisteGrappen } from "../../lib/checkliste.js";

const data = () => welt({ start: "2026-11-16", tage: 5 });
const gruppe = (d) => checklisteGrappen({ weeks: d.weeks }).filter((g) => /fiktivhausen/i.test(g.baustelle || ""))[0];
const ablage = () => { const rufe = []; return { rufe, nachfuehren: async (a) => { rufe.push(a); return { art: "angelegt", dokument: { id: "dok-" + rufe.length } }; } }; };
const ckl = (a) => a.rufe.filter((r) => /checkliste/i.test(String(r.vorlage)));
const fehltAkte = (r) => (r.zuErgaenzen || []).some((m) => m && m.feld === "akte");
const register = (eintraege = []) => ({ eintraege, zaehler: {} });

describe("HF14 · la dérivation, pure", () => {
  it("sans Akte donnée : comme avant, la Checkliste naît avec le manque AKTE", () => {
    const d = data(); const ab = planAbleiten(d, gruppe(d));
    expect(ab.checklisten.length).toBeGreaterThan(0);
    for (const e of ab.checklisten) { expect(e.akte || null).toBeNull(); expect(fehltAkte(e)).toBe(true); }
  });
  it("avec une Akte : chaque Checkliste de la grappe la porte, le manque AKTE disparaît, le reste est identique", () => {
    const d = data(); const g = gruppe(d);
    const ohne = planAbleiten(d, g), mit = planAbleiten(d, g, { akte: "AKT-2026-0042" });
    expect(mit.checklisten).toHaveLength(ohne.checklisten.length);
    for (const e of mit.checklisten) { expect(e.akte).toBe("AKT-2026-0042"); expect(fehltAkte(e)).toBe(false); }
    expect(mit.ln).toEqual(ohne.ln);
    expect(mit.checklisten[0].zuErgaenzen.filter((m) => m.feld !== "akte")).toEqual(ohne.checklisten[0].zuErgaenzen.filter((m) => m.feld !== "akte"));
  });
});

describe("HF14 · le passage", () => {
  it("clé éteinte : aucune lecture du registre, aucune Akte ouverte, la Checkliste part sans Akte", async () => {
    const a = ablage(), akten = { lesen: vi.fn(), konsolidieren: vi.fn() };
    const b = await planFolgen(data(), { ablage: a, von: "Disposition", akteMitCheckliste: false, akten });
    expect(akten.lesen).not.toHaveBeenCalled(); expect(akten.konsolidieren).not.toHaveBeenCalled();
    expect(ckl(a).length).toBeGreaterThan(0); for (const r of ckl(a)) expect(r.akte).toBeNull();
    expect(b.akte).toEqual({ angelegt: [], uebernommen: 0, offen: [] });
  });
  it("clé allumée, la grappe a déjà son Akte : elle est reprise, rien n'est écrit au registre", async () => {
    const d = data(), a = ablage();
    const akten = { lesen: vi.fn(async () => null), konsolidieren: vi.fn() };
    akten.finden = vi.fn(() => ({ nummer: "AKT-2026-0007" }));
    const b = await planFolgen(d, { ablage: a, von: "Disposition", akteMitCheckliste: true, akten });
    expect(akten.lesen).toHaveBeenCalledTimes(1);   // UNE lecture par passage, pas une par grappe
    expect(akten.konsolidieren).not.toHaveBeenCalled();
    for (const r of ckl(a)) { expect(r.akte).toBe("AKT-2026-0007"); expect(fehltAkte(r)).toBe(false); }
    expect(b.akte.uebernommen).toBe(1); expect(b.akte.angelegt).toEqual([]);
  });
  it("clé allumée, pas d'Akte : elle est ouverte par la porte, avec le Kunde du Kasten, et la Checkliste la porte", async () => {
    const d = data(), a = ablage();
    const akten = { lesen: vi.fn(async () => register()), finden: vi.fn(() => null),
      konsolidieren: vi.fn(async () => ({ neu: true, mehrdeutig: [], eintrag: { nummer: "AKT-2026-0010" } })) };
    const b = await planFolgen(d, { ablage: a, von: "Disposition", akteMitCheckliste: true, akten });
    expect(akten.konsolidieren).toHaveBeenCalledTimes(1);
    const arg = akten.konsolidieren.mock.calls[0][0];
    expect(arg.gruppe).toBeTruthy(); expect(typeof arg.kunde).toBe("string"); expect(arg.grund).toMatch(/Wochenplan/);
    for (const r of ckl(a)) expect(r.akte).toBe("AKT-2026-0010");
    expect(b.akte.angelegt).toEqual(["AKT-2026-0010"]);
  });
  it("plusieurs Akten touchées : rien n'est fusionné, la Checkliste naît comme avant et le bilan le dit", async () => {
    const a = ablage();
    const akten = { lesen: vi.fn(async () => register()), finden: vi.fn(() => null),
      konsolidieren: vi.fn(async () => ({ neu: false, mehrdeutig: ["AKT-2026-0001", "AKT-2026-0002"], eintrag: null })) };
    const b = await planFolgen(data(), { ablage: a, von: "Disposition", akteMitCheckliste: true, akten });
    for (const r of ckl(a)) { expect(r.akte).toBeNull(); expect(fehltAkte(r)).toBe(true); }
    expect(b.akte.offen).toHaveLength(1); expect(b.akte.offen[0]).toMatch(/mehrdeutig/);
  });
  it("la porte refuse (pas le droit « akte », panne) : le passage continue, la Checkliste naît comme avant", async () => {
    const a = ablage();
    const akten = { lesen: vi.fn(async () => register()), finden: vi.fn(() => null),
      konsolidieren: vi.fn(async () => { throw new Error("Keine Berechtigung"); }) };
    const b = await planFolgen(data(), { ablage: a, von: "Disposition", akteMitCheckliste: true, akten });
    expect(ckl(a).length).toBeGreaterThan(0); for (const r of ckl(a)) expect(r.akte).toBeNull();
    expect(b.akte.offen[0]).toMatch(/Keine Berechtigung/);
    expect(b.checkliste.refus).toEqual([]);   // ce n'est pas un refus de la Checkliste
  });
  it("le registre ne se lit pas : rien n'est ouvert à l'aveugle", async () => {
    const a = ablage();
    const akten = { lesen: vi.fn(async () => { throw new Error("offline"); }), finden: vi.fn(), konsolidieren: vi.fn() };
    const b = await planFolgen(data(), { ablage: a, von: "Disposition", akteMitCheckliste: true, akten });
    expect(akten.konsolidieren).not.toHaveBeenCalled(); for (const r of ckl(a)) expect(r.akte).toBeNull();
    expect(b.akte.offen[0]).toMatch(/Register/);
  });
  it("sous « auf Kommando », aucune Akte n'est ouverte pour une Checkliste qui ne naît pas", async () => {
    const rufe = []; const a = { rufe, nachfuehren: async (x) => { rufe.push(x); return { art: "unveraendert", gehalten: true, keineGeburt: true, dokument: null }; } };
    const akten = { lesen: vi.fn(async () => register()), finden: vi.fn(() => null), konsolidieren: vi.fn(async () => ({ neu: true, mehrdeutig: [], eintrag: { nummer: "AKT-2026-0011" } })) };
    await planFolgen(data(), { ablage: a, von: "Disposition", aufKommando: true, akteMitCheckliste: true, akten });
    expect(akten.konsolidieren).not.toHaveBeenCalled();
  });
});

describe("HF14 · la clé, sa fiche, les lignes", () => {
  it("dokument:akte_mit_checkliste, fiche présente, planFolger.js garde ses 581 lignes", () => {
    expect(AKTE_MIT_CHECKLISTE_SCHALTER).toBe("dokument:akte_mit_checkliste");
    expect(readFileSync(new URL("../../../docs/schalter/dokument-akte-mit-checkliste.md", import.meta.url), "utf8")).toContain("dokument:akte_mit_checkliste");
    expect(readFileSync(new URL("../../lib/dokument/planFolger.js", import.meta.url), "utf8").split("\n").length - 1).toBe(581);
  });
});
