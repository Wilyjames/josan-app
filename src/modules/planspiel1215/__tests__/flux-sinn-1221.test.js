// HOTFIX 21.12 (Chef : « Qu'est-ce que ça veut dire ? Drähte, Folgen ? … savoir d'un coup d'œil ce qui se passe ») —
// fix:planspiel_flux_sinn_1221 (host/betrieb1221.js) : « Was gerade im Betrieb läuft » lu dans le journal de l'app (7 jours),
// rangé par métier ; Autopilot = le Netz-Motor ; la paie jamais ; une absence sans type ni motif. AUS : spaet.js d'hier.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { flussAnlegen } from "../host/fluss1221.js";
import { flussSinnAn, betriebAus, betriebAnlegen, einordnen, datum, FIX_FLUSS_SINN_SCHALTER, BETRIEB_NEU_MS } from "../host/betrieb1221.js";

const JETZT = Date.parse("2026-12-21T18:00:00Z");
const vor = (h) => new Date(JETZT - h * 3600000).toISOString();
let nr = 0;
const e = (domaene, aktion, h, extra = {}) => ({ id: `e${++nr}`, ts: vor(h), domaene, aktion, akteur: "Anna Muster", rolle: "chefin", ref: {}, ...extra });
const WELT = () => [
  e("bestaetigung", "schicht_bestaetigt", 2), e("bestaetigung", "schicht_bestaetigt", 30), e("bestaetigung", "schicht_abgelehnt", 3),
  e("plan", "schicht_zugewiesen", 5), e("plan", "schicht_entfernt", 50), e("plan", "plan_kasten_freigegeben", 4), e("plan", "plan_material_zugeordnet", 6),
  e("antraege", "antrag_eingereicht", 7, { ref: { typ: "krank" } }), e("antraege", "checkin_gebucht", 8), e("antraege", "antrag_eingereicht", 9, { ref: { typ: "vorschuss" } }),
  e("kraftstoff", "anfrage_eingereicht", 10), e("kraftstoff", "anfrage_eingereicht", 11), e("kraftstoff", "anfrage_angenommen", 12), e("kraftstoff", "tankbeleg_eingereicht", 13),
  e("lohnfreigabe", "lohn_freigegeben", 1), e("zeitbefund", "zeitbefund_ist_gesetzt", 1),
  e("koordination", "aufgabe_erinnert", 14), e("dateien", "dokumentregister_saat", 100),
  e("plan", "schicht_zugewiesen", 24 * 9),            // hors des 7 jours
  e("test", "x", 1), e("plan", "schicht_zugewiesen", 1, { demo: true }),
];
const NETZ = { vorschlaege: [{ ablauf_id: "a", nr: 1, quelle: "glocke", erstellt_am: vor(20) }, { ablauf_id: "b", nr: 1, quelle: "lohn_x", erstellt_am: vor(20) }],
  vorgaenge: [{ ablauf_id: "a", nr: 1, signal: "s", eroeffnet_am: vor(30), stand: "offen" }], aktionen: [{ ablauf_id: "a", nr: 1, signal: "s", erledigt_am: vor(2), simuliert: false }, { erledigt_am: vor(2), simuliert: true }] };
const zeile = (B, k) => B.zeilen.find((z) => z.k === k);

describe("fix:planspiel_flux_sinn_1221", () => {
  it("① la clé : « an »/« ein » seulement ; carte illisible → AUS", () => {
    expect(FIX_FLUSS_SINN_SCHALTER).toBe("fix:planspiel_flux_sinn_1221");
    expect(flussSinnAn(() => ({ [FIX_FLUSS_SINN_SCHALTER]: "an" }))).toBe(true);
    expect(flussSinnAn(() => ({ [FIX_FLUSS_SINN_SCHALTER]: "aus" }))).toBe(false);
    expect(flussSinnAn(() => ({}))).toBe(false);
    expect(flussSinnAn(() => { throw new Error("x"); })).toBe(false);
  });

  it("② les vrais nombres par métier, 7 jours et 24 h ; d'où → où ; état ; écran", () => {
    const B = betriebAus({ verlauf: WELT(), netz: NETZ, jetzt: JETZT });
    expect(B.gelesen).toBe(true);
    const b = zeile(B, "bestaetigung");
    expect(b).toMatchObject({ n: 3, n24: 2, zustand: "wartet", von: "mitarbeiter", nach: "einsatzleiter", view: "unbest", bereich: "personal" });
    expect(b.satz).toBe("2 Schichten bestätigt, 1 abgelehnt → Ersatz im Wochenplan");
    expect(zeile(B, "wochenplan")).toMatchObject({ n: 3, n24: 2, zustand: "läuft", view: "plan" });
    expect(zeile(B, "wochenplan").satz).toBe("Wochenplan: 1 Schicht zugewiesen, 1 entfernt, 1 Kasten freigegeben");
    expect(zeile(B, "material")).toMatchObject({ n: 1, satz: "Material: 1 Zuordnung zur Baustelle" });
    const k = zeile(B, "kraftstoff"); expect(k).toMatchObject({ n: 3, zustand: "wartet", view: "fuel", bereich: "fahrzeuge" });
    expect(k.satz).toBe("Kraftstoff-Anfragen: 2 eingereicht, 1 angenommen, 1 warten auf Freigabe");
    expect(zeile(B, "tankbeleg")).toMatchObject({ n: 1, satz: "Tankbelege: 1 eingereicht", zustand: "wartet" });
    expect(zeile(B, "baustelle").satz).toBe("Auf der Baustelle: 1 Check-in");
    expect(zeile(B, "aufgaben").satz).toBe("1 Aufgabe erinnert");
    expect(zeile(B, "dokumente").satz).toBe("Dokumente: 1 im Register erfasst");
  });

  it("③ la paie jamais, une absence sans type ni motif, la technique et la démo hors compte", () => {
    const B = betriebAus({ verlauf: WELT(), netz: NETZ, jetzt: JETZT });
    const tout = JSON.stringify(B);
    expect(tout).not.toMatch(/lohn|Lohn|vorschuss|Vorschuss|zeitbefund|krank|Krank/);
    expect(tout).not.toMatch(/Anna/);   // aucun nom
    expect(zeile(B, "abwesend")).toMatchObject({ n: 1, satz: "1 Abwesenheit gemeldet → Wochenplan", view: "abwesenheiten" });
    expect(zeile(B, "antrag")).toBeUndefined();   // le seul autre Antrag était un Vorschuss (paie)
    expect(einordnen(e("test", "x", 1))).toBe(null);
    expect(einordnen(e("bestaetigung", "schicht_bestaetigt", 1)).wort).not.toMatch(/bestaetig/);   // les umlauts, même quand le libellé du journal n'en a pas
    expect(einordnen(e("lohnmonat", "x", 1))).toBe(null);
    expect(B.ereignisse.length).toBe(18 - 2 - 1 + 3);   // 18 entrées dans les 7 jours (sans technique ni démo), − 2 paie (lohn, zeitbefund), − le Vorschuss ; + 3 du Netz (1 Vorschlag, 1 Vorgang, 1 Aktion ; la paie et le simulé jamais)
  });

  it("④ Autopilot = le Netz-Motor (sans paie, sans simulé) ; pas lu → « nicht gelesen »", () => {
    const B = betriebAus({ verlauf: [], netz: NETZ, jetzt: JETZT });
    expect(zeile(B, "autopilot")).toMatchObject({ n: 3, n24: 2, zustand: "wartet", satz: "Autopilot: 1 Vorschlag, 1 ausgeführt, 1 Vorgänge geöffnet" });
    const leer = betriebAus({ verlauf: [], netz: { vorschlaege: [], vorgaenge: [], aktionen: [{ ablauf_id: "a", signal: "s", erledigt_am: "2026-12-10T23:00:00Z" }] }, jetzt: JETZT });
    expect(zeile(leer, "autopilot").satz).toBe("Autopilot: diese Woche nichts vorgeschlagen und nichts ausgeführt (zuletzt 11.12.2026)");
    expect(zeile(betriebAus({ verlauf: [], netz: null, jetzt: JETZT }), "autopilot")).toMatchObject({ n: null, satz: "Autopilot: nicht gelesen" });
  });

  it("⑤ un vrai 0 se dit en clair ; une lecture en échec → « nicht gelesen » ; pendant la lecture → « wird gelesen … »", () => {
    const B = betriebAus({ verlauf: [], netz: NETZ, jetzt: JETZT });
    expect(zeile(B, "abwesend")).toMatchObject({ n: 0, satz: "Diese Woche keine Abwesenheit gemeldet", leer: true });
    expect(zeile(B, "kraftstoff").satz).toBe("Diese Woche keine Kraftstoff-Anfrage");
    expect(B.bereiche.find((x) => x.k === "personal").n).toBe(0);
    const F = betriebAus({ verlauf: null, netz: NETZ, jetzt: JETZT });
    expect(F.gelesen).toBe(false);
    expect(zeile(F, "abwesend")).toMatchObject({ n: null, satz: "nicht gelesen" });
    expect(F.bereiche.find((x) => x.k === "personal").n).toBe(null);
    expect(F.bereiche.find((x) => x.k === "freigaben").n).toBe(null);   // un métier sans ligne : « nicht gelesen », jamais 0
    expect(zeile(B, "leer:freigaben")).toMatchObject({ n: 0, satz: "Diese Woche nichts im Bereich Freigaben" });
    expect(zeile(betriebAus({ verlauf: null, jetzt: JETZT, liest: true }), "bestaetigung").satz).toBe("wird gelesen …");
  });

  it("⑥ dates TT.MM.JJJJ, heure de Berlin (UTC comme Berlin)", () => {
    expect(datum(Date.parse("2026-12-31T23:30:00Z"))).toBe("01.01.2027");
    expect(datum(Date.parse("2026-12-21T10:00:00Z"))).toBe("21.12.2026");
  });

  it("⑦ l'hôte : la porte de l'app une fois, puis au plus toutes les 3 min ; échec → « nicht gelesen » ; Object.keys inchangé", async () => {
    let t = JETZT, aufrufe = 0; const app = {};
    flussAnlegen(app, () => t); app._q = { netzVerlauf: NETZ, karte: {} };
    const porten = { lesbar: async () => true, lesen: async (a) => { aufrufe += 1; expect(a.max).toBe(1500); expect(Date.parse(a.von)).toBe(t - 7 * 86400000); return { eintraege: WELT() }; } };
    betriebAnlegen(app, { porten, uhr: () => t });
    expect(app.fluss.betrieb.liest).toBe(true);
    await new Promise((r) => setTimeout(r, 0)); await new Promise((r) => setTimeout(r, 0));
    const F1 = app.fluss; expect(F1.betrieb.gelesen).toBe(true); expect(zeile(F1.betrieb, "bestaetigung").n).toBe(3);
    expect(app.fluss).toBe(F1);   // même objet tant que rien ne change (la ville ne se redessine pas)
    expect(F1.katalog).toBe(app.fluss.katalog); expect(aufrufe).toBe(1);
    t += BETRIEB_NEU_MS; void app.fluss; await new Promise((r) => setTimeout(r, 0)); expect(aufrufe).toBe(2);
    expect(Object.keys(app)).toEqual(["_q"]);
    betriebAnlegen(app, { porten }); void app.fluss; await new Promise((r) => setTimeout(r, 0)); expect(aufrufe).toBe(2);   // une seule fois

    const kaputt = {}; flussAnlegen(kaputt, () => JETZT); kaputt._q = { netzVerlauf: NETZ, karte: {} };
    betriebAnlegen(kaputt, { porten: { lesbar: async () => true, lesen: async () => { throw new Error("verlauf_seite : 42501"); } }, uhr: () => JETZT });
    void kaputt.fluss; await new Promise((r) => setTimeout(r, 0)); await new Promise((r) => setTimeout(r, 0));
    expect(kaputt.fluss.betrieb.gelesen).toBe(false); expect(zeile(kaputt.fluss.betrieb, "bestaetigung").satz).toBe("nicht gelesen");
  });

  it("⑧ AUS : spaet.js n'appelle betriebAnlegen que clé AN ; la ville ne lit F.betrieb que s'il est posé", () => {
    const s = fs.readFileSync("src/modules/planspiel1215/host/spaet.js", "utf8");
    expect(s).toContain("const flussAnlegen = (app) => (flussSinnAn() ? betriebAnlegen(flussAnlegen1(app)) : flussAnlegen1(app));"); expect(s).toContain("export const appDatenLaden = (app, ...r) => passationNach(app, datenLaden0(engagementAnlegen(flussAnlegen(app)), ...r));");   // la ligne entière : engagementAnlegen (planspiel:konzept_engagement_1221) autour du flux, passationNach (planspiel:ville_passation_1222 ; AUS : la promesse telle quelle) autour de la lecture
    expect(s.trimEnd().split("\n")).toHaveLength(7);
    const k = fs.readFileSync("docs/planspiel-1215/plan/p3-karte.js", "utf8");
    expect(k).toMatch(/if \(F && F\.betrieb\) return sinnLegende\(F\);/);
    expect(k).toMatch(/if \(flussVon && flussVon\.betrieb\) return sinnZeigen\(\);/);
    const gen = fs.readFileSync("src/modules/planspiel1215/host/planspiel.gen.js", "utf8");
    expect(gen).toContain("Was gerade im Betrieb läuft"); expect(gen).toContain("Technik: wie die Module verbunden sind");
  });
});
