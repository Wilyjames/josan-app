// ============================================================
//  AUDIT DU DOMAINE zeitbefund · 11.11.2026 — ② L'IST AU JOUR VÉCU (minuit +
//  changement d'heure).
//
//  La paie compte une Ist-Zeit au jour où elle a été VÉCUE (`lib/lohn.js#
//  istEinsatz`, ZF-01 : `istTagVersatz`). Plan 22:00–06:00 le sa. 24.10.2026,
//  Ist libéré 00:30–06:30 : ces heures sont celles du di. 25.10, où 02:00–03:00
//  passe deux fois → 7 h écoulées, 390 min nettes payées.
//
//  MESURÉ AVANT (rouge sur ee22ef58b5) : la proposition de la Zeiterfassung
//  (`vorschlagVon`) comptait ces heures au jour du PLAN → « 6 h 00 » ; la
//  règle du compas (`istAbweichungFuerLohn`) annonçait −150 au lieu de −120 ;
//  la pastille d'écart « −3:00 » au lieu de « −2:00 ». Le Lohn-Manager lisait
//  donc une proposition que la paie ne paie pas, et son décompte enregistrait
//  un écart faux de 30 minutes. Fin mars, l'inverse (270 lu, 240 payé).
//  MONDE INVENTÉ.
// ============================================================
import { describe, it, expect } from "vitest";
import { istEinsatz, netMinutes } from "../../../lib/lohn.js";
import { vorschlagVon, istAbweichungFuerLohn } from "../abrechnung.js";
import { zeilenAus } from "../zeiterfassung.js";
import { istTagVon, tagPlus, abweichungAmGelebtenTag } from "../zeitTag.js";
// Les heures de la nuit (05:00, 00:30, 01:00) sont des heures de Berlin. Aucun calcul touché. Le fuseau est épinglé AU CHARGEMENT, comme les autres bancs datés (M13, 04.12 : rouge en UTC, vert à Berlin).
process.env.TZ = "Europe/Berlin";

const befund = (tag, plan, ist, extra = {}) => ({ id: `s:S-N|p:testperson fiktiv`, sid: "S-N", tag,
  person: { name: "Testperson Fiktiv", maId: null }, ort: { weekTag: "W", bi: 0, d: 5, pi: 0 },
  plan: { ...plan, netto: netMinutes(plan.von, plan.bis, tag) }, ist: { ...ist, abgleich: "ok" },
  praesenz: { status: "anwesend" }, durchfuehrung: { status: "durchgefuehrt" }, korrekturen: [], ...extra });
const paie = (zb) => istEinsatz({ von: zb.plan.von, bis: zb.plan.bis, net: zb.plan.netto, datum: zb.tag }, zb.ist, zb.tag).e.net;

const HERBST = befund("2026-10-24", { von: "22:00", bis: "06:00" }, { von: "00:30", bis: "06:30" });
const FRUEHLING = befund("2026-03-28", { von: "22:00", bis: "06:00" }, { von: "01:00", bis: "06:00" });
const NORMAL = befund("2026-11-10", { von: "22:00", bis: "06:00" }, { von: "00:30", bis: "06:30" });
const TAGSUEBER = befund("2026-10-24", { von: "07:00", bis: "15:00" }, { von: "07:00", bis: "16:00" });

describe("audit zeitbefund ② · der Vorschlag ist die Zahl der Paie", () => {
  it("Herbst : Plan 22–06 am 24.10, Ist 00:30–06:30 → 390 min (vorher 360)", () => {
    expect(paie(HERBST)).toBe(390);
    expect(vorschlagVon(HERBST)).toMatchObject({ minuten: 390, herkunft: "ist", von: "00:30", bis: "06:30" });
  });
  it("Frühling : Plan 22–06 am 28.03, Ist 01:00–06:00 → 240 min (vorher 270)", () => {
    expect(paie(FRUEHLING)).toBe(240);
    expect(vorschlagVon(FRUEHLING).minuten).toBe(240);
  });
  it("eine gewöhnliche Nacht und eine Tagschicht ändern sich nicht", () => {
    expect(vorschlagVon(NORMAL).minuten).toBe(paie(NORMAL));
    expect(vorschlagVon(NORMAL).minuten).toBe(netMinutes("00:30", "06:30", "2026-11-10"));
    expect(vorschlagVon(TAGSUEBER).minuten).toBe(netMinutes("07:00", "16:00", "2026-10-24"));
    expect(vorschlagVon(TAGSUEBER).minuten).toBe(paie(TAGSUEBER));
  });
  it("ohne Tag : die Lesart von vorher (keine erfundene Verschiebung)", () => {
    const ohne = { ...HERBST, tag: null };
    expect(vorschlagVon(ohne).minuten).toBe(netMinutes("00:30", "06:30"));
  });
});

describe("audit zeitbefund ② · Kompass und Zeile zählen am selben Tag", () => {
  it("istAbweichungFuerLohn : Ist − Plan mit dem gelebten Tag (−120, vorher −150)", () => {
    const r = istAbweichungFuerLohn([HERBST], { toleranz: 15 });
    expect(r).toHaveLength(1);
    expect(r[0].minuten).toBe(paie(HERBST) - HERBST.plan.netto);
    expect(r[0].minuten).toBe(-120);
  });
  it("die Zeile : Abweichung brutto −2:00 (vorher −3:00) ; ohne Verschiebung wie bisher", () => {
    const [z] = zeilenAus({ zeitbefunde: [HERBST] });
    expect(z.abweichung).toMatchObject({ minuten: -120, art: "weniger", text: "-2:00" });
    const [t] = zeilenAus({ zeitbefunde: [TAGSUEBER] });
    expect(t.abweichung).toMatchObject({ minuten: 60, art: "mehr", text: "+1:00" });
    expect(abweichungAmGelebtenTag({ ...HERBST, ist: { von: "00:30" } })).toBeNull();
  });
});

describe("audit zeitbefund ② · die kleine Regel selbst", () => {
  it("istTagVon : +1 nach Mitternacht, −1 vor dem Plan, sonst der Plantag ; null ohne Tag", () => {
    expect(istTagVon(HERBST)).toBe("2026-10-25");
    expect(istTagVon(TAGSUEBER)).toBe("2026-10-24");
    expect(istTagVon(befund("2026-10-25", { von: "00:30", bis: "06:30" }, { von: "22:00", bis: "06:00" }))).toBe("2026-10-24");
    expect(istTagVon({ tag: "", plan: {}, ist: {} })).toBeNull();
    expect(istTagVon({ tag: "2026-10-24", plan: null, ist: null })).toBe("2026-10-24");
  });
  it("tagPlus : Monats- und Jahresgrenze, Schalttag, Zeitumstellung ; \"\" bei Unsinn", () => {
    expect(tagPlus("2026-10-31", 1)).toBe("2026-11-01");
    expect(tagPlus("2026-12-31", 1)).toBe("2027-01-01");
    expect(tagPlus("2028-03-01", -1)).toBe("2028-02-29");
    expect(tagPlus("2026-10-25", 1)).toBe("2026-10-26");
    expect(tagPlus("2026-03-29", -1)).toBe("2026-03-28");
    expect(tagPlus("25.10.2026", 1)).toBe("");
  });
});
