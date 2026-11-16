// AUDIT-1111 Lohn · lot 2 ⑧ (lohn.md:112) — `lib/lnOptimierung.js` : FZ ganze Schicht, minijobDeckeln, VMA Außendienst.
// Montants actifs dès le 01.12.2026 (LN_OPT_AB), deux bancs seulement. Bancs de COMPORTEMENT. DONNÉES INVENTÉES.
import { describe, it, expect } from "vitest";
import { zuschlaegeFuer, ZUSCHLAG_DEF } from "../../lohn.js";
import { zuschlagStundenOpt, minijobDeckeln, minijobDeckelGilt, minijobGrenze, MINIJOB_GRENZE_EUR,
  vmaAussendienstEur, vmaAussendienstEurSetzen, vmaAussendienstSatz, vmaAussendienstZeilen, vmaAussendienstSumme,
  istAussendienstCode, aussendienstMarkiert, lnOptGilt } from "../../lnOptimierung.js";

const sd0 = { zuschlaege: ZUSCHLAG_DEF };
const fz = (sd, d, von, bis, net = 450) => (zuschlaegeFuer(sd, { von, bis, net }, d, 20).list.find((x) => x.name === "Feiertagszuschlag") || { h: 0 }).h;

describe("⑧ Stichtag", () => {
  it("01.12.2026 : la veille non, le jour oui ; « aus » jamais ; date illisible jamais", () => {
    expect(lnOptGilt({}, "feiertagGanzeSchichtAb", "2026-11-30")).toBe(false);
    expect(lnOptGilt({}, "feiertagGanzeSchichtAb", "2026-12-01")).toBe(true);
    expect(lnOptGilt({ lnAbgleichAb: "aus" }, "feiertagGanzeSchichtAb", "2027-01-01")).toBe(false);
    expect(lnOptGilt({}, "feiertagGanzeSchichtAb", "")).toBe(false);
    expect(lnOptGilt({ feiertagGanzeSchichtAb: "2027-01-01" }, "feiertagGanzeSchichtAb", "2026-12-25")).toBe(false);
  });
});

describe("⑧ FZ ganze Schicht (règle sans fenêtre horaire)", () => {
  it("avant le 01.12 : seules les heures DANS le férié (03.10.2026, 20:00–04:00 → 4 h)", () => {
    expect(fz(sd0, "2026-10-03", "20:00", "04:00")).toBe(4);
  });
  it("dès le 01.12 : la Schicht ENTIÈRE du jour férié de début (25.12, 20:00–04:00 → 7,5 h nettes)", () => {
    expect(fz(sd0, "2026-12-25", "20:00", "04:00")).toBe(7.5);
    expect(fz(sd0, "2026-12-25", "08:00", "16:00")).toBe(7.5);
  });
  it("dès le 01.12 : la Schicht commencée la VEILLE du férié n'a pas de FZ (24.12 20:00 → 25.12 04:00)", () => {
    expect(fz(sd0, "2026-12-24", "20:00", "04:00")).toBe(0);
  });
  it("Stichtag reporté (« feiertagGanzeSchichtAb ») : la règle d'avant tient", () => {
    expect(fz({ ...sd0, feiertagGanzeSchichtAb: "2027-06-01" }, "2027-01-01", "20:00", "04:00")).toBe(4);   // Neujahr ; le 02.01 n'est pas férié
    expect(fz(sd0, "2027-01-01", "20:00", "04:00")).toBe(7.5);
  });
  it("zuschlagStundenOpt : une règle fenêtrée ou un autre type rend `alt` tel quel", () => {
    const ctx = { m: 240, mNach: 0, net: 450, fey: new Set(["2026-12-25"]), startTag: "2026-12-25", fensterLos: false };
    expect(zuschlagStundenOpt({}, { typ: "feiertag" }, "2026-12-25", ctx, 4)).toBe(4);
    expect(zuschlagStundenOpt({}, { typ: "sonntag" }, "2026-12-25", { ...ctx, fensterLos: true }, 3)).toBe(3);
    expect(zuschlagStundenOpt({}, null, "2026-12-25", ctx, 2)).toBe(2);
    expect(zuschlagStundenOpt({}, { typ: "feiertag" }, "2026-12-25", { ...ctx, fensterLos: true, net: -5 }, 4)).toBe(0);
  });
});

describe("⑧ minijobDeckeln", () => {
  const azk = () => ({ ausgezahlt: 2, abbauBezahlt: 1, abbau: 1, aufbau: 0, neu: 0, bezahlbar: 0 });
  it("sous la grenze : rien ne bouge (null)", () => {
    const a = azk();
    expect(minijobDeckeln(a, { grenze: 603, grundlohn: 15, ohneAzk: 500 })).toBe(null);
    expect(a).toEqual(azk());
  });
  it("au-dessus : ausgezahlt puis abbauBezahlt puis einbehalten ; brut ≤ grenze, au centime près ; les heures restent", () => {
    const a = azk();
    const s = minijobDeckeln(a, { grenze: 603, grundlohn: 15, ohneAzk: 650 });   // 650 + 15×2 + 15×1 = 695 €
    expect(s.bruttoVorher).toBe(695);
    expect(s.brutto).toBeLessThanOrEqual(603);
    expect(s.brutto).toBeGreaterThan(603 - 15 * 0.01 - 1e-9);   // pas plus d'une tranche de 0,01 h en dessous
    expect(a.ausgezahlt).toBe(0);
    expect(a.abbauBezahlt).toBe(0);
    expect(a.aufbau).toBeCloseTo(s.stunden - 3, 2);   // le reste est retenu au compte
    expect(a.neu).toBe(s.stunden);
    expect(a.bezahlbar).toBe(s.stunden);
  });
  it("entrées absentes ou nulles : null, rien ne casse", () => {
    expect(minijobDeckeln(null, { grundlohn: 15 })).toBe(null);
    expect(minijobDeckeln(azk(), { grundlohn: 0, ohneAzk: 900 })).toBe(null);
    expect(minijobDeckeln(azk(), { grundlohn: 15, ohneAzk: 900, grenze: 0 })).toBe(null);
  });
  it("minijobDeckelGilt : seulement geringfügig, seulement dès le 01.12", () => {
    expect(minijobDeckelGilt({}, { vertrag: "geringfuegig_603" }, "2026-12")).toBe(true);
    expect(minijobDeckelGilt({}, { vertrag: "geringfuegig_603" }, "2026-11")).toBe(false);
    expect(minijobDeckelGilt({}, { vertrag: "vollzeit_168" }, "2026-12")).toBe(false);
  });
  it("minijobGrenze : « 556,5 » lu, illisible ou ≤ 0 → 603", () => {
    expect(minijobGrenze({ minijobGrenze: "556,5" })).toBe(556.5);
    expect(minijobGrenze({ minijobGrenze: "x" })).toBe(MINIJOB_GRENZE_EUR);
    expect(minijobGrenze({ minijobGrenze: 0 })).toBe(MINIJOB_GRENZE_EUR);
  });
});

describe("⑧ VMA Außendienst", () => {
  const ma = { id: "m1", vertrag: "vollzeit_168" };
  const sdA = { aussendienst: { m1: ["2026-12-03"] } };
  it("le taux : défaut 8 €, « 10,5 » lu, 0 = éteint, hors bornes refusé à l'écriture", () => {
    expect(vmaAussendienstEur({})).toBe(8);
    expect(vmaAussendienstEur({ vmaAussendienstEur: "10,5" })).toBe(10.5);
    expect(vmaAussendienstEur({ vmaAussendienstEur: 0 })).toBe(0);
    expect(vmaAussendienstEurSetzen({}, "101")).toBe(null);
    expect(vmaAussendienstEurSetzen({ vmaAussendienstEur: 9 }, "")).toEqual({});
  });
  it("le code : 999 (avec libellé) oui, 9990 et 150 non", () => {
    expect(istAussendienstCode("999 BÜRO")).toBe(true);
    expect(istAussendienstCode("9990")).toBe(false);
    expect(istAussendienstCode("150 SA")).toBe(false);
  });
  it("le jour : marqué au Einsatz ou dans la carte ; 999 ; dès le 01.12 — sinon 0", () => {
    expect(aussendienstMarkiert(sdA, ma, {}, "2026-12-03")).toBe(true);
    expect(aussendienstMarkiert(sdA, ma, {}, "2026-12-04")).toBe(false);
    expect(vmaAussendienstSatz(sdA, ma, { funktion: "999" }, "2026-12-03")).toBe(8);
    expect(vmaAussendienstSatz(sdA, ma, { funktion: "150 SA" }, "2026-12-03")).toBe(0);
    expect(vmaAussendienstSatz({ aussendienst: { m1: ["2026-11-27"] } }, ma, { funktion: "999" }, "2026-11-27")).toBe(0);
    expect(vmaAussendienstSatz({ ...sdA, vmaAussendienstEur: 0 }, ma, { funktion: "999" }, "2026-12-03")).toBe(0);
  });
  it("les lignes : le taux UNE fois par jour (première ligne), le contrat et le régime respectés ; la somme", () => {
    const z = () => [
      { art: "einsatz", datum: "2026-12-03", code: "999", aussendienst: true },
      { art: "einsatz", datum: "2026-12-03", code: "150 SA" },
      { art: "einsatz", datum: "2026-12-04", code: "999", aussendienst: true },
      { art: "abwesenheit", datum: "2026-12-05" },
    ];
    const a = z();
    expect(vmaAussendienstZeilen(a, { sd: {}, ma, zahlt: (t) => t !== "2026-12-04" })).toBe(2);
    expect(a.map((x) => x.vma)).toEqual([8, 0, 8, undefined]);
    expect(vmaAussendienstSumme(a)).toBe(16);
    expect(vmaAussendienstSumme(a, true)).toBe(8);
    const b = z();
    vmaAussendienstZeilen(b, { sd: {}, ma, erlaubt: (t) => t !== "2026-12-03" });
    expect(b.map((x) => x.vma)).toEqual([0, 0, 8, undefined]);
    expect(vmaAussendienstSumme([{ vma: 8 }])).toBe(null);   // sans jour Außendienst : la ligne « Tage × Satz » d'avant
  });
});
