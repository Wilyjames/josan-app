// V2 · MODELL · Lot F1 (fenêtre V2, 18.12.2026) — la demande, le chantier, la version du besoin. Concept 2, 5.1, 7.6, 7.7, 15.
import { describe, it, expect } from "vitest";
import { resolve } from "node:path";
import {
  AUFTRAGSARTEN, pruefeAuftrag, auftragLesen, mandatAusAuftraegen, volumenGetrennt, nachPrioritaet, zulaessigeSegmente,
  pruefeBaustelle, wochentag, zugangPruefen, ortLesen, pruefePausen, arbeitsMinuten, bedarfVersion, bedarfGeaendert,
} from "../index.js";
import { V2_MODELL, v2ModellAn } from "../schalter.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { schichtSegment, berlinMinuten } from "../../kern/zeit.js";
import { mandatLesen } from "../../ziel/mandat.js";
import { reinheit } from "../../kern/__tests__/reinheit.js";

const NACHT = schichtSegment("2026-12-14", "22:00", "06:00");           // Mo 14.12 22:00 → Di 06:00 (Berlin)
const bedarf = (id, seg = NACHT, extra = {}) => ({ engagementId: id, baustelle: id, segment: seg, posten: [{ funktion: "SI", anzahl: 1, pflicht: true }, { funktion: "R", anzahl: 1, pflicht: true }], ...extra });

describe("① clé AUS, pureté", () => {
  it("concept:v2_modell_1218 : seul « an » compte", () => {
    expect(V2_MODELL).toBe("concept:v2_modell_1218");
    for (const [w, an] of [[undefined, false], ["aus", false], ["ja", false], [true, false], ["an", true]]) {
      schalterLeserSetzen(() => (w === undefined ? {} : { [V2_MODELL]: w }));
      expect(v2ModellAn()).toBe(an);
    }
    schalterLeserSetzen(() => { throw new Error("Karte kaputt"); });
    expect(v2ModellAn()).toBe(false);
    schalterLeserSetzen(null);
  });
  it("auftrag.js : pur, reste dans v2", () => {
    const r = reinheit(resolve(__dirname, "../index.js"), { erlaubtUnter: resolve(__dirname, "../..") });
    expect(r.verboten).toEqual([]);
  });
});

describe("② la nature de la demande (concept 2 question 1, 5.1)", () => {
  it("quatre natures, contrôlées", () => {
    expect(AUFTRAGSARTEN).toEqual(["fest", "rahmen", "angefragt", "hypothese"]);
    expect(pruefeAuftrag({ engagementId: "A", art: "fest", quelle: { text: "Abruf 12/2026" }, prioritaet: 1 }).ok).toBe(true);
    expect(pruefeAuftrag({ engagementId: "A", art: "vielleicht" }).fehler).toEqual(["Auftrag: art unbekannt (vielleicht)"]);
    expect(pruefeAuftrag({ engagementId: "A", prioritaet: 0 }).fehler).toEqual(["Auftrag: prioritaet muss eine ganze Zahl ≥ 1 sein"]);
    expect(pruefeAuftrag({ engagementId: "A", quelle: {} }).fehler).toEqual(["Auftrag: quelle braucht einen Text"]);
    expect(pruefeAuftrag({ engagementId: "B" }, bedarf("A")).fehler).toEqual(["Auftrag: gehört zu einem anderen Engagement"]);
    expect(pruefeAuftrag(null).ok).toBe(false);
  });
  it("ce qui manque est dit, jamais remplacé", () => {
    expect(auftragLesen({ engagementId: "A" })).toEqual({
      engagementId: "A", art: null, artText: "Art unbekannt", rolle: "unbekannt", quelle: "Quelle nicht angegeben",
      prioritaet: null, prioritaetText: "Priorität nicht angegeben", kommerziell: "nicht gelesen",
    });
    const l = auftragLesen({ engagementId: "B", art: "rahmen", quelle: { text: "Rahmenvertrag 2026" }, prioritaet: 2, kommerziell: "Angebot versendet" });
    expect([l.artText, l.rolle, l.prioritaetText, l.kommerziell]).toEqual(["Vertragsrahmen", "pruefen", "Priorität 2", "Angebot versendet"]);
  });
  it("mandat : la commande ferme est protégée, le reste est à étudier ; une nature inconnue devient une question", () => {
    const m = mandatAusAuftraegen([
      { engagementId: "C", art: "hypothese" }, { engagementId: "A", art: "fest" }, { engagementId: "B", art: "angefragt" },
      { engagementId: "D" }, { engagementId: "A", art: "hypothese" }, { engagementId: "Z", art: "fest" },
    ], [bedarf("A"), bedarf("B"), bedarf("C"), bedarf("D")]);
    expect(m.geschuetzt).toEqual(["A"]);
    expect(m.ziel.neue).toEqual(["B", "C", "D"]);
    expect(m.annahmen.map((a) => a.text)).toEqual(["Angenommen: D ist nicht geschützt, weil die Art der Anfrage fehlt."]);
    expect(m.fragen.map((f) => f.feld)).toEqual(["art", "ziel"]);
    expect(m.fragen[1].text).toContain("Auftrag Z hat keinen Bedarf");
    // le mandat se lit par ziel/mandat.js sans hypothèse supplémentaire sur geschuetzt / ziel
    const ml = mandatLesen({ ...m, hebel: ["intern"] }, { engagements: [bedarf("A"), bedarf("B"), bedarf("C"), bedarf("D")], ressourcen: [] });
    expect(ml.geschuetzt).toEqual(["A"]);
    expect(ml.neue).toEqual(["B", "C", "D"]);
    expect(ml.annahmen.filter((a) => a.feld === "geschuetzt" || a.feld === "ziel")).toEqual([]);
  });
  it("volumes fermes et exploratoires jamais additionnés (concept 15)", () => {
    const v = volumenGetrennt([
      { engagementId: "A", art: "fest", volumen: { menge: 40, einheit: "Std." } },
      { engagementId: "B", art: "angefragt", volumen: { menge: 16, einheit: "Std." } },
      { engagementId: "C", art: "hypothese", volumen: { menge: 8, einheit: "Std." } },
      { engagementId: "D", art: "rahmen", volumen: { menge: 120, einheit: "Std." } },
      { engagementId: "E", volumen: { menge: 4, einheit: "Std." } },
      { engagementId: "F", art: "fest", volumen: { menge: 300, einheit: "m" } },
      { engagementId: "G", art: "fest" },
    ]);
    expect(v.je).toEqual({ "Std.": { fest: 40, rahmen: 120, erkundend: 24, unbekannt: 4 }, m: { fest: 300, rahmen: 0, erkundend: 0, unbekannt: 0 } });
    expect(v.ohneVolumen).toEqual(["G"]);
  });
  it("priorité contractuelle : 1 d'abord, sans priorité à la fin, l'ordre d'entrée ne change rien", () => {
    const l = [{ engagementId: "D" }, { engagementId: "C", prioritaet: 2, art: "angefragt" }, { engagementId: "B", prioritaet: 2, art: "fest" }, { engagementId: "A", prioritaet: 1 }];
    const ids = (x) => nachPrioritaet(x).map((a) => a.engagementId);
    expect(ids(l)).toEqual(["A", "B", "C", "D"]);
    expect(ids([...l].reverse())).toEqual(["A", "B", "C", "D"]);
  });
  it("créneaux alternatifs admis (7.6) : le créneau demandé d'abord, sans doublon", () => {
    const alt = schichtSegment("2026-12-15", "22:00", "06:00");
    const a = { engagementId: "A", alternativen: [alt, alt] };
    expect(pruefeAuftrag(a, bedarf("A")).fehler).toEqual(["Auftrag.alternativen[1]: doppelt"]);
    expect(pruefeAuftrag({ engagementId: "A", alternativen: [NACHT] }, bedarf("A")).fehler).toEqual(["Auftrag.alternativen[0]: gleich dem Zeitfenster des Bedarfs"]);
    expect(zulaessigeSegmente(bedarf("A"), { alternativen: [alt, NACHT, { von: 5, bis: 1 }] })).toEqual([NACHT, alt]);
    expect(zulaessigeSegmente(bedarf("A"))).toEqual([NACHT]);
  });
});

describe("③ le chantier : lieu, horaires d'accès (concept 5.1)", () => {
  const b = { id: "A", ort: "Baustelle Nord", zugang: [{ tag: 1, von: "21:00", bis: "07:00" }, { tag: 2, von: "08:00", bis: "16:00" }] };
  it("contrôle", () => {
    expect(pruefeBaustelle(b).ok).toBe(true);
    expect(pruefeBaustelle({ id: "A", zugang: [{ tag: 8, von: "24:30", bis: "07:00" }] }).fehler).toEqual([
      "Baustelle.zugang[0]: tag muss 1 (Mo) bis 7 (So) sein", "Baustelle.zugang[0]: von ist keine Uhrzeit HH:MM",
    ]);
    expect(wochentag("2026-12-14")).toBe(1);
    expect(wochentag("2026-12-20")).toBe(7);
  });
  it("la nuit du lundi tient dans l'accès qui traverse minuit ; mardi 06:00–09:00 non", () => {
    expect(zugangPruefen(b, NACHT)).toEqual({ zustand: "ja", text: "innerhalb der Zugangszeiten", ausserhalb: [] });
    const r = zugangPruefen(b, schichtSegment("2026-12-15", "06:00", "09:00"));
    expect(r.zustand).toBe("nein");
    expect(r.ausserhalb).toEqual([{ von: berlinMinuten("2026-12-15", "07:00"), bis: berlinMinuten("2026-12-15", "08:00") }]);
  });
  it("horaires non lus → unbekannt ; liste vide → aucun accès", () => {
    expect(zugangPruefen({ id: "A" }, NACHT).zustand).toBe("unbekannt");
    expect(zugangPruefen({ id: "A", zugang: [] }, NACHT).zustand).toBe("nein");
  });
  it("changement d'heure : la nuit du 27→28.03.2027 (23 Std. de jour) reste couverte", () => {
    const so = { id: "A", zugang: [{ tag: 6, von: "20:00", bis: "08:00" }] };
    const seg = schichtSegment("2027-03-27", "22:00", "06:00");
    expect(seg.bis - seg.von).toBe(7 * 60);
    expect(zugangPruefen(so, seg).zustand).toBe("ja");
  });
  it("lieu inconnu → trajets non calculables, dit", () => {
    expect(ortLesen(b)).toEqual({ bekannt: true, text: "Baustelle Nord" });
    expect(ortLesen({ id: "A" })).toEqual({ bekannt: false, text: "Ort nicht bekannt – Fahrten nicht berechenbar" });
  });
});

describe("④ la vacation : pause et version du besoin (5.1)", () => {
  const pause = { von: NACHT.von + 240, bis: NACHT.von + 270 };
  it("pauses dans la vacation, sans recouvrement ; minutes travaillées", () => {
    expect(pruefePausen(bedarf("A", NACHT, { pausen: [pause] })).ok).toBe(true);
    expect(arbeitsMinuten(bedarf("A", NACHT, { pausen: [pause] }))).toBe(8 * 60 - 30);
    expect(arbeitsMinuten(bedarf("A"))).toBe(8 * 60);
    const faux = bedarf("A", NACHT, { pausen: [{ von: NACHT.bis - 10, bis: NACHT.bis + 20 }, pause, { von: pause.von + 10, bis: pause.bis + 10 }] });
    expect(pruefePausen(faux).fehler).toEqual(["Bedarf.pausen[0]: liegt nicht in der Schicht", "Bedarf.pausen[2]: überlappt eine andere Pause"]);
    expect(arbeitsMinuten(faux)).toBe(null);
  });
  it("version : même contenu → même version, ordre indifférent ; tout changement utile → autre version", () => {
    const v = bedarfVersion(bedarf("A"));
    expect(v).toMatch(/^bv-[0-9a-f]{16}$/);
    const umgedreht = { ...bedarf("A"), posten: [...bedarf("A").posten].reverse() };
    expect(bedarfVersion(umgedreht)).toBe(v);
    expect(bedarfVersion(bedarf("A", { von: NACHT.von + 60, bis: NACHT.bis }))).not.toBe(v);
    expect(bedarfVersion(bedarf("A", NACHT, { pausen: [pause] }))).not.toBe(v);
    expect(bedarfVersion(bedarf("A", NACHT, { teilbar: true }))).not.toBe(v);
    expect(bedarfVersion({ engagementId: "A" })).toBe(null);
    expect(bedarfGeaendert(v, bedarf("A")).zustand).toBe("gleich");
    expect(bedarfGeaendert(v, bedarf("A", NACHT, { pausen: [pause] })).zustand).toBe("geaendert");
    expect(bedarfGeaendert(null, bedarf("A")).zustand).toBe("unbekannt");
  });
});
