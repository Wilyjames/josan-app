// ============================================================
//  HOTFIX-FLOTTE · K-PROGNOSE (11.11.2026) — banc de la logique pure.
//  Prevision de la semaine par Treffpunkt, plan seul ; Soll/Ist en trois
//  lignes ; Begruendung par semaine. Donnees fictives.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  zielDerFahrt, prognoseFahrten, wochenPrognose, offeneTreffpunktLinks, kmSchluessel, ORT_QUELLE,
  ausgabeTyp, AUSGABE_TYP, wocheDerAusgabe, wochenSollIst, SOLL_IST_STATUS, begruendungFehler,
  begruendungEintrag, klasseFehler,
} from "../wochenPrognose.js";
import { matrixSchreiben, MATRIX_ART, LAGE } from "../../einsatzsteuerung/logic.js";

const MA = [
  { id: "ma-1", name: "Testa Eins", start: "Hauptstr. 1, 67346 Speyer" },
  { id: "ma-2", name: "Testb Zwei", start: "Ringstr. 2, 68159 Mannheim" },
];
const BASIS = "Bahnhofstr. 5, 76131 Karlsruhe";
const TP_TEXT = "Treffpunkt: Kaiserallee 10, 76133 Karlsruhe 06:00";
const TP_ADR = "Kaiserallee 10, 76133 Karlsruhe";
const TP_LINK = "https://maps.app.goo.gl/AbCdEf123";
const zelle = (gemeldet, maId, auto = "X") => ({ gemeldet, maId, auto, funktion: "SAKRA" });

function woche({ tp0 = TP_TEXT, tp1 = "", addr = BASIS } = {}) {
  const leer = {};
  return {
    tag: "KW47-2026", monday: "2026-11-16",
    blocks: [{
      titles: ["Baustelle Nord", "", "", "", "", "", ""], addr,
      days: [{ uhrzeit: "06:00-14:00", tp: tp0 }, { uhrzeit: "06:00-14:00", tp: tp1 }, leer, leer, leer, leer, leer],
      pers: [
        { perDay: [zelle("Testa Eins", "ma-1"), zelle("Testa Eins", "ma-1"), {}, {}, {}, {}, {}] },
        { perDay: [zelle("Testb Zwei", "ma-2"), zelle("Testb Zwei", "ma-2", ""), {}, {}, {}, {}, {}] },
      ],
    }],
  };
}
const FZ = [{ id: "fz-1", kennzeichen: "XX-T 1", mitarbeiterId: "ma-1", verbrauch: 8 }];
const mat = (paare) => paare.reduce((m, [von, nach, km]) =>
  matrixSchreiben(m, { art: MATRIX_ART.MA_BAU, von, nach }, { km, lage: LAGE.BERECHNET || "berechnet", quelle: "test", am: "2026-11-01" }), {});

describe("K-PROGNOSE · destination = Treffpunkt resolu", () => {
  it("le Treffpunkt du jour (texte) passe avant l adresse de base", () => {
    const z = zielDerFahrt({ tp: TP_TEXT, baustelle: "Baustelle Nord", basis: BASIS });
    expect(z).toMatchObject({ adresse: TP_ADR, quelle: ORT_QUELLE.TREFFPUNKT, ebene: "tag" });
  });
  it("un jour sans Treffpunkt prend celui de la Baustelle dans la semaine", () => {
    const f = prognoseFahrten({ week: woche(), mitarbeiter: MA });
    const mardi = f.find((x) => x.maId === "ma-1" && x.tag === 1);
    expect(mardi.nach).toBe(TP_ADR);
    expect(mardi.ort.ebene).toBe("baustelle");
  });
  it("un lien de carte resolu (kartenlink + adresseAusPunkt simules) donne l adresse", () => {
    const w = woche({ tp0: TP_LINK });
    expect(offeneTreffpunktLinks(w)).toEqual([TP_LINK]);
    const f = prognoseFahrten({ week: w, mitarbeiter: MA, aufgeloest: { [TP_LINK]: { adresse: "Linkweg 3, 76137 Karlsruhe" } } });
    expect(f.every((x) => x.nach === "Linkweg 3, 76137 Karlsruhe" && x.ort.quelle === "treffpunkt")).toBe(true);
  });
  it("lien non resolu : l adresse de base, marquee basis ; rien du tout : geschätzt", () => {
    const a = prognoseFahrten({ week: woche({ tp0: TP_LINK }), mitarbeiter: MA });
    expect(a[0].ort.quelle).toBe(ORT_QUELLE.BASIS);
    expect(a[0].nach).toBe(BASIS);
    const b = prognoseFahrten({ week: woche({ tp0: "", addr: "" }), mitarbeiter: MA });
    expect(b[0].ort.quelle).toBe(ORT_QUELLE.GESCHAETZT);
  });
});

describe("K-PROGNOSE · la prevision ne prend que le plan, par Schicht", () => {
  const args = (extra = {}) => ({ week: woche(), mitarbeiter: MA, fahrzeuge: FZ, preisEurL: 2,
    matrix: mat([[MA[0].start, TP_ADR, 50], [MA[1].start, TP_ADR, 40]]), ...extra });
  it("un trajet aller-retour par Schicht « Auto » ; km, litres, € par MA et par Baustelle", () => {
    const p = wochenPrognose(args());
    expect(p.fahrten.length).toBe(3); // Testa lun+mar, Testb lun (mardi sans Auto)
    expect(p.summe).toMatchObject({ anzahl: 3, km: 280, liter: 22.4, eur: 44.8, vollstaendig: true });
    const a = p.jeMa.find((x) => x.maId === "ma-1");
    expect(a).toMatchObject({ km: 200, liter: 16, eur: 32 });
    expect(p.jeBaustelle).toHaveLength(1);
    expect(p.jeBaustelle[0]).toMatchObject({ baustelle: "Baustelle Nord", eur: 44.8 });
  });
  it("la distance calculee hors matrice (zusatzKm) est prise", () => {
    const p = wochenPrognose(args({ matrix: {}, zusatzKm: { [kmSchluessel(MA[0].start, TP_ADR)]: 50, [kmSchluessel(MA[1].start, TP_ADR)]: 40 } }));
    expect(p.summe.km).toBe(280);
  });
  it("sans distance : repli sur la mediane de la semaine, marque geschätzt", () => {
    const p = wochenPrognose(args({ matrix: mat([[MA[0].start, TP_ADR, 50]]) }));
    const b = p.fahrten.find((x) => x.maId === "ma-2");
    expect(b.geschaetzt).toBe(true);
    expect(b.km).toBe(100);
    expect(p.summe.geschaetzt).toBe(1);
  });
});

const anf = (id, extra) => ({ id, status: "angenommen", betragFreigegeben: 10, createdAt: "2026-11-17T08:00:00Z", ...extra });

describe("K-PROGNOSE · Soll/Ist en trois lignes", () => {
  const weeks = [woche()];
  it("type : Schicht = plan ; motif connu = punktuell ; sans type = nicht zugeordnet ; le classement gagne", () => {
    expect(ausgabeTyp(anf("a", { schichtId: "KW47-2026_0_0_0" }))).toBe(AUSGABE_TYP.PLAN);
    expect(ausgabeTyp(anf("b", { besonderheit: true, motiv: "materialabholung" }))).toBe(AUSGABE_TYP.PUNKTUELL);
    expect(ausgabeTyp(anf("c", { besonderheit: true, besonderheitGrund: "Material" }))).toBe(AUSGABE_TYP.OFFEN);
    expect(ausgabeTyp(anf("d", {}))).toBe(AUSGABE_TYP.OFFEN);
    expect(ausgabeTyp(anf("d", {}), { d: { typ: "punktuell" } })).toBe(AUSGABE_TYP.PUNKTUELL);
  });
  it("la semaine d une depense : celle de sa Schicht, sinon celle de son jour", () => {
    expect(wocheDerAusgabe(anf("a", { schichtId: "KW47-2026_0_0_0", createdAt: "2026-12-01T08:00:00Z" }), weeks)).toBe("KW47-2026");
    expect(wocheDerAusgabe(anf("b", { besonderheit: true }), weeks)).toBe("KW47-2026");
    expect(wocheDerAusgabe(anf("b", { besonderheit: true, createdAt: "2026-12-01T08:00:00Z" }), weeks)).toBe(null);
  });
  it("l ecart porte sur la ligne plan seule ; au-dela de la tolerance la semaine est offen, puis erklärt", () => {
    const prognose = { weekTag: "KW47-2026", summe: { eur: 40, anzahl: 3, offen: 0, vollstaendig: true } };
    const anfragen = [
      anf("p1", { schichtId: "KW47-2026_0_0_0", betragFreigegeben: 30 }),
      anf("p2", { schichtId: "KW47-2026_0_1_0", betragFreigegeben: 25 }),
      anf("x1", { besonderheit: true, motiv: "werkstatt", betragFreigegeben: 99 }),
      anf("x2", { betragFreigegeben: 7 }),
      anf("x3", { schichtId: "KW47-2026_0_0_1", status: "abgelehnt", betragFreigegeben: 500 }),
    ];
    const s = wochenSollIst({ prognose, weeks, anfragen, toleranzProzent: 20 });
    expect(s.ist).toEqual({ plan: 55, punktuell: 99, nicht_zugeordnet: 7, gesamt: 161 });
    expect(s).toMatchObject({ soll: 40, grenze: 48, abweichungEur: 15, abweichungPz: 37.5, ueberToleranz: true, status: SOLL_IST_STATUS.OFFEN });
    const e = wochenSollIst({ prognose, weeks, anfragen, toleranzProzent: 20, begruendung: { text: "Umleitung A5 die ganze Woche", von: "Tank", am: "x" } });
    expect(e.status).toBe(SOLL_IST_STATUS.ERKLAERT);
    const r = wochenSollIst({ prognose, weeks, anfragen, toleranzProzent: 50 });
    expect(r.status).toBe(SOLL_IST_STATUS.IM_RAHMEN);
  });
  it("la tolerance par defaut est le seuil de la maison (20 %)", () => {
    const s = wochenSollIst({ prognose: { weekTag: "KW47-2026", summe: { eur: 100, anzahl: 1 } }, weeks, anfragen: [], toleranzProzent: null });
    expect(s.toleranzProzent).toBe(20);
  });
});

describe("K-PROGNOSE · Begruendung par semaine", () => {
  it("la porte refuse un texte vide ou trop court", () => {
    expect(begruendungFehler({ weekTag: "KW47-2026", text: "  " })).toMatch(/mindestens/);
    expect(begruendungFehler({ weekTag: "", text: "assez long texte" })).toMatch(/Woche/);
    expect(begruendungFehler({ weekTag: "KW47-2026", text: "Umleitung wegen Sperrung" })).toBe(null);
  });
  it("auteur (profil) et horodatage ; l ancienne version part dans le Verlauf", () => {
    const a = begruendungEintrag(null, { text: "erste Fassung lang", akteur: "Profil Tank", akteurId: "u-1", rolle: "kraftstoff", am: "2026-11-23T10:00:00Z" });
    expect(a).toMatchObject({ text: "erste Fassung lang", vonId: "u-1", rolle: "kraftstoff", am: "2026-11-23T10:00:00Z", verlauf: [] });
    const b = begruendungEintrag(a, { text: "zweite Fassung lang", akteur: "Profil Tank", am: "2026-11-24T10:00:00Z" });
    expect(b.verlauf).toHaveLength(1);
    expect(b.verlauf[0].text).toBe("erste Fassung lang");
  });
  it("le classement d une depense n accepte que les trois types", () => {
    expect(klasseFehler({ anfrageId: "a", typ: "plan" })).toBe(null);
    expect(klasseFehler({ anfrageId: "a", typ: "raten" })).toMatch(/Typ/);
    expect(klasseFehler({ typ: "plan" })).toMatch(/Anfrage/);
  });
});

describe("K-PROGNOSE · le cadre des semaines de la vue", () => {
  it("la suivante = celle qui contient aujourd hui + 7 ; les passees, la plus recente d abord", async () => {
    const { wochenRahmen } = await import("../wochenPrognose.js");
    const w = (tag, monday) => ({ tag, monday, blocks: [] });
    const weeks = [w("KW47-2026", "2026-11-16"), w("KW45-2026", "2026-11-02"), w("KW46-2026", "2026-11-09"), w("KW44-2026", "2026-10-26")];
    const r = wochenRahmen(weeks, "2026-11-11");
    expect(r.jetzt.tag).toBe("KW46-2026");
    expect(r.naechste.tag).toBe("KW47-2026");
    expect(r.vergangene.map((x) => x.tag)).toEqual(["KW45-2026", "KW44-2026"]);
    expect(wochenRahmen(weeks, "2026-11-20").naechste).toBe(null);
  });
});

describe("K-PROGNOSE · branché sur src/lib/baustellenOrt.js (la fonction centrale)", () => {
  it("chaque (bloc, jour) prévu est résolu par baustellenOrt ; un lien court suit kartenlink + adresseAusPunkt simulés", async () => {
    const { zuLoesendeOrte, prognoseFahrten: pf } = await import("../wochenPrognose.js");
    const { baustellenOrt, ortCacheLeeren } = await import("../../../lib/baustellenOrt.js");
    ortCacheLeeren();
    const w = woche({ tp0: TP_LINK });
    const ziele = zuLoesendeOrte(w);
    expect(ziele.map((z) => z.schluessel)).toEqual(["KW47-2026|0|0", "KW47-2026|0|1"]);
    const deps = {
      kurzLinkPunkt: async () => ({ punkt: { lat: 49.0, lon: 8.4 } }),
      adresseAusPunkt: async () => ({ adresse: { anzeige: "Linkweg 3, 76137 Karlsruhe" } }),
    };
    const orte = {};
    for (const z of ziele) orte[z.schluessel] = await baustellenOrt(z.block, z.tag, deps);
    const f = pf({ week: w, mitarbeiter: MA, orte });
    const lundi = f.find((x) => x.maId === "ma-1" && x.tag === 0);
    expect(lundi.nach).toBe("Linkweg 3, 76137 Karlsruhe");
    expect(lundi.ort).toMatchObject({ quelle: "treffpunkt", ebene: "baustellenOrt" });
  });
  it("sans chemin réseau (démo) : le lien n'est pas suivi, repli marqué « basis »", async () => {
    const { zuLoesendeOrte, prognoseFahrten: pf } = await import("../wochenPrognose.js");
    const { baustellenOrt, ortCacheLeeren } = await import("../../../lib/baustellenOrt.js");
    ortCacheLeeren();
    const w = woche({ tp0: TP_LINK });
    const orte = {};
    for (const z of zuLoesendeOrte(w)) orte[z.schluessel] = await baustellenOrt(z.block, z.tag, {});
    const f = pf({ week: w, mitarbeiter: MA, orte });
    expect(f[0].ort.quelle).toBe("basis");
    expect(f[0].nach).toBe(BASIS);
  });
});
