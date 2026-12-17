import { describe, it, expect, afterEach } from "vitest";
import { schichtSegment, tagSegment } from "../../kern/index.js";
import { planLesen } from "../lesen/planLesen.js";
import { personenLesen } from "../lesen/personenLesen.js";
import { schichtenAusWochen, zellePerson, vorOrt } from "../lesen/wocheLesen.js";
import { personalPruefen } from "../motor.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { personalLage, teilenPruefen, V2_PERSONAL_SCHALTER } from "../index.js";

const seg = (s) => ({ von: s.von, bis: s.bis });

describe("R-B · temps du kern (mêmes instants en UTC et à Berlin)", () => {
  it("lundi 14.12.2026 22:00 → mardi 6:00 = 8 Std., instants absolus fixes", () => {
    const s = schichtSegment("2026-12-14", "22:00", "06:00");
    expect(s.bis - s.von).toBe(480);
    expect(new Date(s.von * 60000).toISOString()).toBe("2026-12-14T21:00:00.000Z");
  });
  it("heure d'été (29.03.2026) : 22–6 dure 7 Std. ; heure d'hiver (25.10.2026) : 9 Std.", () => {
    const e = schichtSegment("2026-03-28", "22:00", "06:00"); expect(e.bis - e.von).toBe(7 * 60);
    const h = schichtSegment("2026-10-24", "22:00", "06:00"); expect(h.bis - h.von).toBe(9 * 60);
    expect(tagSegment("2026-10-25").bis - tagSegment("2026-10-25").von).toBe(25 * 60);
  });
});

describe("R-B · lecture minimale du Wochenplan (sans woche.js)", () => {
  const kasten = (uhrzeit, leute, extra = {}) => {
    const days = Array.from({ length: 7 }, () => ({}));
    days[0] = { uhrzeit, ...extra };
    return { titles: ["A", "", "", "", "", "", ""], days, pers: leute.map((pd) => ({ perDay: [pd, {}, {}, {}, {}, {}, {}] })) };
  };
  const week = (b) => ({ tag: "KW51-2026", monday: "2026-12-14T11:00:00.000Z", blocks: [b] });
  it("abgerechnet prime sur gemeldet (règle d'effektiveZelle) ; un poste sans nom est un poste ouvert", () => {
    expect(zellePerson({ gemeldet: "P1", maId: "m1", abgerechnet: "P2", abMaId: "m2" })).toEqual({ name: "P2", maId: "m2" });
    const [s] = schichtenAusWochen([week(kasten("22:00-06:00", [{ gemeldet: "P1", maId: "m1", funktion: "100 SI" }, { funktion: "150 SA" }]))]);
    expect(s).toMatchObject({ engagementId: "KW51-2026|0|0", baustelle: "A", datum: "2026-12-14", von: "22:00", bis: "06:00", offenePosten: ["150 SA"] });
    expect(s.personen).toEqual([{ maId: "m1", name: "P1", funktion: "100 SI", zweitfunktion: "" }]);
  });
  it("Storniert et Ausfallschicht : personne sur place, pas de besoin (règle de niemandVorOrt)", () => {
    expect(vorOrt("Storniert")).toBe(false); expect(vorOrt("Ausfallschicht bezahlt")).toBe(false); expect(vorOrt("")).toBe(true);
    const r = planLesen(schichtenAusWochen([week(kasten("22:00-06:00", [{ gemeldet: "P1", maId: "m1", funktion: "100 SI" }], { status: "Storniert" }))]));
    expect(r.bedarfe).toHaveLength(0); expect(r.zuteilungen).toHaveLength(0);
  });
  it("jour non planifié : rien ; heure illisible : la journée de Berlin, signalée", () => {
    expect(schichtenAusWochen([week(kasten("", []))])).toHaveLength(0);
    const r = planLesen([{ engagementId: "X", baustelle: "A", datum: "2026-12-14", von: "", bis: "", personen: [], offenePosten: ["100 SI"] }]);
    expect(r.bedarfe[0].segment).toEqual(seg(tagSegment("2026-12-14")));
    expect(r.hinweise.map((h) => h.code)).toContain("UHRZEIT_FEHLT");
  });
});

describe("R-B · lecteur du plan", () => {
  const schicht = { engagementId: "KW51|0|0", baustelle: "A", datum: "2026-12-14", von: "22:00", bis: "06:00",
    personen: [{ maId: "m1", name: "P1", funktion: "150 SA", zweitfunktion: "250 BAE" }, { maId: "", name: "P2", funktion: "100 SI" }], offenePosten: ["100 SI"] };
  it("sans Sollbesetzung : le besoin vient du plan (postes tenus + ouverts) et le dit", () => {
    const r = planLesen([schicht]);
    expect(r.bedarfe[0].posten).toEqual([{ funktion: "150", anzahl: 1, pflicht: true }, { funktion: "250", anzahl: 1, pflicht: true }, { funktion: "100", anzahl: 2, pflicht: true }]);
    expect(r.hinweise.map((h) => h.code)).toContain("BEDARF_AUS_PLAN");
    expect(r.zuteilungen.map((z) => [z.ressourceId, z.rolle, !!z.zweitfunktion])).toEqual([["m1", "150", false], ["m1", "250", true], ["name:p2", "100", false]]);
  });
  it("avec Sollbesetzung : le Soll fait foi", () => {
    const r = planLesen([{ ...schicht, soll: [{ funktion: "150 SA", anzahl: 1 }, { funktion: "250 BAE", anzahl: 1 }, { funktion: "100 SI", anzahl: 2 }] }]);
    expect(personalPruefen({ ...r, ressourcen: [], quellen: {} }).summe.postenGesamt).toBe(4);
  });
});

describe("R-B · lecteur du personnel (juges de la maison injectés, jamais importés)", () => {
  const basis = { mitarbeiter: [{ id: "m1", name: "P1" }], qualis: [], antraege: [{}], schulungen: [], maDokumente: [], dokumentTypen: [],
    verf: { m1: { "2026-12-14": "ja", "2026-12-15": "nein" } }, tage: ["2026-12-14", "2026-12-15", "2026-12-16"], funktionen: ["100"] };
  const richter = (extra = {}) => ({
    abwesenheitAm: (q, ma, iso) => (ma.id === "m1" && iso === "2026-12-14" ? { typ: "krank", grund: "privat" } : null),
    schulungAm: () => null,
    qualifikationFuer: (q, n, c, d) => (d.getDate() === 15 ? "abgelaufen" : "ja"),
    maPlanbar: () => ({ planbar: true }),
    ...extra,
  });
  it("absence : seule l'existence passe ; le motif rendu par le juge n'est jamais recopié", () => {
    const r = personenLesen({ ...basis, richter: richter() });
    const e = r.ressourcen[0].eigenschaften;
    expect(JSON.stringify(r)).not.toMatch(/krank|privat/);
    expect(e.sperren).toEqual([seg(tagSegment("2026-12-14"))]);
    expect(e.nein).toHaveLength(1);
    expect(e.unsicher).toHaveLength(1);
    expect(e.funktionen["100"].abgelaufen).toHaveLength(1);
    expect(e.funktionen["100"].gueltig).toHaveLength(2);
    expect(Object.values(r.quellen).every((x) => x === "gelesen")).toBe(true);
  });
  it("maPlanbar : refus → `gesperrt` ; sous abdeckung_1214, « wird geprüft » → `offen` ; le motif n'est pas gardé", () => {
    const nein = { planbar: false, gruende: [{ text: "Attest abgelaufen" }] };
    const r = personenLesen({ ...basis, richter: richter({ maPlanbar: () => nein }) });
    expect(r.ressourcen[0].eigenschaften.funktionen["100"].gesperrt).toHaveLength(2);
    expect(JSON.stringify(r)).not.toMatch(/Attest/);
    const offen = { planbar: false, gruende: [{ nichtMoeglich: true }] };
    const r2 = personenLesen({ ...basis, abdeckungAn: true, richter: richter({ maPlanbar: () => offen, nurNichtGeprueft: (u) => u.gruende.every((g) => g.nichtMoeglich), scheinLage: () => "ja" }) });
    expect(r2.ressourcen[0].eigenschaften.funktionen["100"].offen).toHaveLength(3);
  });
  it("scheinLage sous la clé : « offen » = à confirmer ; hors clé : qualifikationFuer", () => {
    const r = personenLesen({ ...basis, abdeckungAn: true, richter: richter({ scheinLage: () => "offen" }) });
    expect(r.ressourcen[0].eigenschaften.funktionen["100"].offen).toHaveLength(3);
    const r2 = personenLesen({ ...basis, abdeckungAn: false, richter: richter({ scheinLage: () => "offen" }) });
    expect(r2.ressourcen[0].eigenschaften.funktionen["100"].offen).toHaveLength(0);
  });
  it("juge absent ou registre non lu : « nicht gelesen » (jamais une autorisation)", () => {
    const r = personenLesen({ mitarbeiter: [{ id: "m1", name: "P1" }], tage: ["2026-12-14"], funktionen: ["100"] });
    expect(r.ressourcen[0].eigenschaften.funktionen).toBeNull();
    expect(r.quellen).toEqual({ Stammdaten: "gelesen", Qualifikationen: "nicht gelesen", "Mitarbeiter-Dokumente": "nicht gelesen", Abwesenheiten: "nicht gelesen", Schulungen: "nicht gelesen", "Verfügbarkeit": "nicht gelesen" });
  });
});

describe("R-B · clé concept:v2_personal_1216 (AUS par défaut)", () => {
  afterEach(() => schalterLeserSetzen(null));
  const e = { bedarfe: [{ engagementId: "A", baustelle: "A", segment: { von: 0, bis: 480 }, posten: [{ funktion: "SI", anzahl: 1, pflicht: true }] }], ressourcen: [] };
  it("sans carte, ou toute autre valeur que « an » : rien n'est calculé", () => {
    expect(personalLage(e)).toBeNull();
    schalterLeserSetzen(() => ({ [V2_PERSONAL_SCHALTER]: "aus" }));
    expect(personalLage(e)).toBeNull();
    expect(teilenPruefen(e, {})).toBeNull();
  });
  it("« an » : le moteur répond", () => {
    schalterLeserSetzen(() => ({ [V2_PERSONAL_SCHALTER]: "an" }));
    expect(personalLage(e).verdikte[0].zustand).toBe("nicht_moeglich");
  });
});
