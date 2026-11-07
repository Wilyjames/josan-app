// ============================================================
//  27.10.2026 — STUNDENKONTO NACH VERTRAG (Inhaber, via Koordinator) :
//  « tout se fait selon le contrat du mitarbeiter… ce réglage est à laisser
//  au Lohnmanager ». Le Soll = heures hebdomadaires du contrat DE CE
//  Mitarbeiter, avec « gültig ab », réglées par la Lohn ; sans contrat,
//  l'ancien défaut ET le mot « Vertragsstunden fehlen ».
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { vertragsWochenstunden, stundenkontoSoll, wochenstundenSetzen, wochenstundenEintraege, STUNDENKONTO_STANDARD, montagVonIsoWoche, wochenZiel }
  from "../vertragsWochen.js";

const lies = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const APP = lies("../../../legacy/App.jsx");
const V5 = readFileSync(new URL("../../ma/MaStundenV5.jsx", import.meta.url), "utf8") + readFileSync(new URL("../../ma/maStundenV5Logik.js", import.meta.url), "utf8");   // d-1 (07.11) : le rendu de MaStunden vit dans le module
const ED = lies("../components/VertragsWochenstunden.jsx");

const ANNA = { id: "m1", name: "Anna", vertrag: "vollzeit_168" };
const BEN = { id: "m2", name: "Ben" };
// KW 35 (24.08.26), KW 36 (31.08.26), KW 37 (07.09.26)
const W35 = "24.08-30.08.26", W36 = "31.08-06.09.26", W37 = "07.09-13.09.26";

describe("d'où vient le chiffre — dans cet ordre, rien de deviné", () => {
  it("① le réglage de la Lohn, valable à partir de son « gültig ab »", () => {
    const sd = wochenstundenSetzen({}, "m1", "2026-08-31", "38");
    expect(vertragsWochenstunden(sd, ANNA, "2026-08-31")).toMatchObject({ stunden: 38, quelle: "eigen", ab: "2026-08-31", fehlt: false });
    // avant la date : le contrat d'avant (la Vertragsart), pas le nouveau chiffre
    expect(vertragsWochenstunden(sd, ANNA, "2026-08-24")).toMatchObject({ quelle: "vertragsart" });
  });
  it("② sinon la Vertragsart existante : Monatsstunden × 12 / 52", () => {
    expect(vertragsWochenstunden({}, ANNA, "2026-08-24")).toMatchObject({ stunden: 38.8, quelle: "vertragsart", monat: 168 });
    // le volume réglé par Vertragsart (sd.vertragStunden) est suivi
    expect(vertragsWochenstunden({ vertragStunden: { vollzeit_168: 156 } }, ANNA, null).stunden).toBe(36);
  });
  it("③ sans rien : le défaut de la maison, et `fehlt`", () => {
    expect(vertragsWochenstunden({}, BEN, "2026-08-24")).toMatchObject({ stunden: STUNDENKONTO_STANDARD, quelle: "standard", fehlt: true });
    expect(vertragsWochenstunden({}, BEN, null, 35).stunden).toBe(35);
  });
});

describe("le Soll sur les semaines servies, chacune à SON contrat", () => {
  it("un changement « gültig ab » ne réécrit pas les semaines d'avant", () => {
    let sd = wochenstundenSetzen({}, "m2", "2026-08-01", 30);
    sd = wochenstundenSetzen(sd, "m2", "2026-09-07", 38);
    const all = [{ weekTag: W35 }, { weekTag: W35 }, { weekTag: W36 }, { weekTag: W37 }];
    const sk = stundenkontoSoll(sd, BEN, all, 40);
    expect(sk).toMatchObject({ wochen: 3, von: 30, bis: 38, fehlt: false, quelle: "eigen" });
    expect(sk.sollMin).toBe((30 + 30 + 38) * 60);
  });
  it("sans contrat : N × défaut, et fehlt", () => {
    const sk = stundenkontoSoll({}, BEN, [{ weekTag: W35 }, { weekTag: W36 }], 40);
    expect(sk).toMatchObject({ sollMin: 2 * 40 * 60, wochen: 2, fehlt: true });
  });
  it("aucune semaine servie : Soll 0", () => {
    expect(stundenkontoSoll({}, ANNA, [], 40)).toMatchObject({ sollMin: 0, wochen: 0, von: 38.8 });
  });
});

describe("wochenstundenSetzen — la donnée réglée", () => {
  it("même date remplace ; vide retire ; illisible ne touche à rien", () => {
    let sd = wochenstundenSetzen({}, "m1", "2026-09-01", "38,5");
    sd = wochenstundenSetzen(sd, "m1", "2026-09-01", 39);
    expect(wochenstundenEintraege(sd, "m1")).toEqual([{ ab: "2026-09-01", stunden: 39 }]);
    expect(wochenstundenSetzen(sd, "m1", "01.09.2026", 20)).toBe(sd);
    expect(wochenstundenEintraege(wochenstundenSetzen(sd, "m1", "2026-09-01", ""), "m1")).toEqual([]);
    expect(wochenstundenEintraege(wochenstundenSetzen(sd, "m1", "2026-10-01", 500), "m1")).toHaveLength(1);
  });
  it("ne modifie jamais les Stammdaten reçus", () => {
    const sd = Object.freeze({ vertragsWochenstunden: Object.freeze({}) });
    expect(() => wochenstundenSetzen(sd, "m1", "2026-09-01", 38)).not.toThrow();
  });
});

describe("les écrans", () => {
  it("MaStunden : le Soll passe par stundenkontoSoll, le libellé dit le contrat", () => {
    expect(APP).toContain("const sk=stundenkontoSoll(sd,ma,teil.konto,ziel);");   // W1-i (03-H1/03-M4)
    expect(APP).toContain('`${tt("Vertrag")} ${String(sk.von).replace(".",",")}');
    expect(APP).toContain('${tt("h/Woche ×")} ${sk.wochen} ${tt("Wochen mit Einsatz")}`');   // AUD-D20-G5-008 (04.11.2026)
    expect(APP).toContain('${sk.wochen} ${tt("Wochen mit Einsatz ×")} ${ziel}');
    expect(APP).toContain("kontoLabel:skLbl");   // d-1 : le libellé fait ici, affiché par MaStundenV5
    expect(V5).toContain('{tt("Stundenkonto")} · {u.kontoLabel}</span>');
    expect(APP).toContain('const skFehlt=sk.fehlt&&<div className="hint" data-testid="stundenkonto-vertrag-fehlt">{tt("Vertragsstunden fehlen');
    expect(APP).toContain("hinweis:skFehlt||null");
    expect(V5).toContain("{u.hinweis}");
  });
  it("Stundenlöhne : l'éditeur suit la garde d'écriture de la paie (lohnSperre), marqué pour W4", () => {
    expect(APP).toContain("<VertragsWochenstunden sd={sd} setStammdaten={setStammdaten} gesperrt={!!lohnSperre} journal={journal}");
    expect(APP).toContain("W4 → hatRecht('lohn.vertragsstunden_pflegen')");
    expect(ED).toContain("W4 → hatRecht('lohn.vertragsstunden_pflegen')");
    expect(ED).toMatch(/if \(gesperrt\) return;/);
    expect(ED).toContain("{!gesperrt && (");
    expect(ED).toContain('journal("vertragsvolumen_geaendert"');
  });
});

describe("Lohn › Mitarbeiter-Verlauf : la colonne « Ziel » suit la MÊME règle", () => {
  const LB = lies("../components/LohnBereich.jsx");
  it("la clé ISO de semaine rend son lundi (y compris à cheval sur l'an)", () => {
    expect(montagVonIsoWoche("2026-W35")).toBe("2026-08-24");
    expect(montagVonIsoWoche("2026-W01")).toBe("2025-12-29");
    expect(montagVonIsoWoche("2026-W53")).toBe("2026-12-28");
    expect(montagVonIsoWoche("2026-35")).toBeNull();
  });
  it("même source, même gültig ab, même défaut que le Stundenkonto", () => {
    const sd = wochenstundenSetzen({}, "m2", "2026-08-31", 30);
    expect(wochenZiel(sd, BEN, "2026-W35", 40)).toMatchObject({ min: 40 * 60, quelle: "standard", fehlt: true });
    expect(wochenZiel(sd, BEN, "2026-W36", 40)).toMatchObject({ min: 30 * 60, quelle: "eigen", fehlt: false });
    expect(wochenZiel({}, ANNA, "2026-W36", 40)).toMatchObject({ stunden: 38.8, quelle: "vertragsart" });
    for (const k of ["2026-W35", "2026-W36"])
      expect(wochenZiel(sd, BEN, k, 40).stunden).toBe(vertragsWochenstunden(sd, BEN, montagVonIsoWoche(k), 40).stunden);
  });
  it("l'écran ne lit plus la valeur pauschale comme Ziel", () => {
    expect(LB).not.toContain("const zielMin = verlauf.zielStundenWoche * 60;");
    expect(LB).toContain("const zielFuer = (key) => wochenZiel(sd, zielMa, key, verlauf.zielStundenWoche);");
    expect(LB).toContain("const z = zielFuer(g.key);");
  });
});
