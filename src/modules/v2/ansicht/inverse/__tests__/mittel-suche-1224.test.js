// JUMEAU-3 · 24.12 — deuxième pas (clé zwilling:ziel_mittel_suche_1224) : véhicule, lit et matériel recalculés avec l'équipe de chaque
// variante, et la Langzeitmiete calculée par le moteur des véhicules. DONNÉES INVENTÉES. Aucune paie.
import { describe, it, expect, afterEach } from "vitest";
import { mittelImHorizont, mittelMitTeam, langzeitmieteRechnen, langzeitmieteEntlastung, zielMittelSucheAn, ZIEL_ALLE_QUELLEN_SCHALTER, ZIEL_MITTEL_SUCHE_SCHALTER, _mittelLeeren, ohneMittel, zielMittelStundenAn, ZIEL_MITTEL_STUNDEN_SCHALTER, fahrerVorzug, sucheMitVorzug, zielFahrerZuerstAn, ZIEL_FAHRER_ZUERST_SCHALTER } from "../alleQuellen1224.js";
import { zielSuche } from "../../../ziel/varianten.js";
import { echtOptionen, ECHT_OPTIONEN, OPTION_MIETE } from "../reelWelt.js";
import { berlinMinuten } from "../../../kern/zeit.js";
import { _readFromFuerBank } from "../../../../../data/backendFlag.js";

const STAND = { weeks: [{}], sd: { mitarbeiter: [] } };
const SEG = (tag) => ({ von: berlinMinuten(tag, "20:00"), bis: berlinMinuten(tag, "20:00") + 480 });
const dom = (z, fehlend = []) => (z ? { zustand: z, fehlend } : null);
const alle = { Fahrzeuge: "gelesen", "Fahrzeug-Zuordnungen": "gelesen", "Unterkünfte": "gelesen", Material: "gelesen", "Material-Bewegungen": "gelesen" };
const LESUNG = (q = alle) => ({ quellen: q,
  eingabe: { bedarfe: [], zuteilungen: [{ ressourceId: "p1", engagementId: "a", segment: SEG("2026-12-28"), rolle: "100" }], ressourcen: [{ typ: "person", id: "p1" }, { typ: "person", id: "p2" }] },
  welt: { fahrzeug: { fahrzeuge: [{ typ: "fahrzeug", id: "f1" }], belegt: [] } } });
//  Le faux moteur : la Schicht « b » a un lit de moins dès qu'une personne de plus y est placée ; la Schicht « c » retrouve un véhicule
//  (à confirmer) dès qu'un véhicule de location est disponible à sa date.
const gesehen = [];
const rechnen = (a) => {
  gesehen.push(a);
  const mehrB = a.eingabe.zuteilungen.filter((z) => z.engagementId === "b").length, miet = a.welt.fahrzeug.fahrzeuge.filter((f) => f.eigenschaften && f.eigenschaften.extern);
  const e = (id, tag, d) => ({ engagementId: id, baustelle: `B-${id}`, segment: SEG(tag), minuten: { gefordert: 480 }, domaene: { personal: dom("bereit"), ...d } });
  return { g: { jeEngagement: [
    e("a", "2026-12-28", { fahrzeug: dom("bereit"), bett: null, material: dom("bereit") }),
    e("b", "2026-12-29", { fahrzeug: dom("bereit"), bett: dom(mehrB ? "nicht_moeglich" : "bereit"), material: null }),
    e("d", "2027-01-11", { fahrzeug: dom("nicht_moeglich", [{ funktion: "fahrer", anzahl: 1 }]), bett: null, material: null }),   // le conducteur manque : une location n'y change rien
    e("c", "2027-01-10", { fahrzeug: dom(miet.some((f) => f.verfuegbar[0].von <= SEG("2027-01-10").von) ? "zu_bestaetigen" : "nicht_moeglich"), bett: null, material: null }),
  ] } };
};
const an = () => true;
const mit = (q = alle) => { _mittelLeeren(); gesehen.length = 0; return mittelImHorizont(STAND, "2026-12-24", "2027-01-23", { an, lesen: () => LESUNG(q), rechnen }); };
afterEach(() => { _readFromFuerBank({}); _mittelLeeren(); });

describe("clé éteinte : rien", () => {
  it("la deuxième clé ne vaut qu'avec la première ; éteinte : null partout, les options d'hier", () => {
    expect(zielMittelSucheAn()).toBe(false);
    _readFromFuerBank({ [ZIEL_MITTEL_SUCHE_SCHALTER]: "an" }); expect(zielMittelSucheAn()).toBe(false);
    _readFromFuerBank({ [ZIEL_MITTEL_SUCHE_SCHALTER]: "an", [ZIEL_ALLE_QUELLEN_SCHALTER]: "an" }); expect(zielMittelSucheAn()).toBe(true);
    const m = mit(), aus = { an: () => false, rechnen };
    expect(mittelMitTeam(m, { abgedeckt: ["a"], zuteilungen: [] }, aus)).toBeNull();
    expect(langzeitmieteRechnen(m, { ab: "2026-12-31" }, aus)).toBeNull();
    expect(echtOptionen(ECHT_OPTIONEN, () => false)).toBe(ECHT_OPTIONEN);
    expect(echtOptionen(ECHT_OPTIONEN, an)).toEqual([...ECHT_OPTIONEN, OPTION_MIETE]);
  });
});

describe("véhicule, lit et matériel avec l'équipe de la variante", () => {
  it("une variante qui ne place personne de plus : pas de nouveau calcul, seulement ses Schichten", () => {
    const m = mit(); const n = gesehen.length;
    const r = mittelMitTeam(m, { abgedeckt: ["a"], zuteilungen: [{ ressourceId: "p1", engagementId: "a", segment: SEG("2026-12-28"), rolle: "100" }] }, { an, rechnen });
    expect(gesehen.length).toBe(n);
    expect([...r.je.keys()]).toEqual(["a"]); expect(r.zustand).toBe("bereit");
    expect(r.zeilen).toEqual(["Fahrzeug: 1 bereit", "Material: 1 bereit"]);
  });
  it("une personne de plus sur « b » : le moteur la reçoit à son poste, le lit de « b » est rejugé ; un renfort externe est une personne fictive", () => {
    const m = mit();
    const v = { abgedeckt: ["a", "b"], zuteilungen: [
      { ressourceId: "p1", engagementId: "a", segment: SEG("2026-12-28"), rolle: "100" },
      { ressourceId: "p2", engagementId: "b", segment: SEG("2026-12-29"), rolle: "100" },
      { ressourceId: "extern:b:200:0", engagementId: "b", segment: SEG("2026-12-29"), rolle: "200" }] };
    const r = mittelMitTeam(m, v, { an, rechnen });
    const a2 = gesehen.at(-1);
    expect(a2.eingabe.zuteilungen.map((z) => z.ressourceId)).toEqual(["p1", "p2", "extern:b:200:0"]);
    const fremd = a2.eingabe.ressourcen.filter((x) => x.eigenschaften && x.eigenschaften.fiktiv);
    expect(fremd).toHaveLength(1); expect(fremd[0].id).toBe("extern:b:200:0");
    expect(fremd[0].eigenschaften.funktionen["200"]).toEqual({ gueltig: [], offen: [SEG("2026-12-29")], abgelaufen: [], gesperrt: [] });
    expect(m.je.get("b").zustand).toBe("bereit");   // tel que planifié
    expect(r.je.get("b")).toMatchObject({ zustand: "nicht_moeglich", blockiert: ["Unterkunft"] });   // avec cette équipe
    expect(r.zeilen).toEqual(["Fahrzeug: 2 bereit", "Unterkunft: 0 bereit, 1 nicht möglich (8 Std.)", "Material: 1 bereit"]);
    expect([...r.je.keys()]).toEqual(["a", "b"]);
  });
  it("un moteur qui lève : null, jamais une page cassée", () => {
    expect(mittelMitTeam(mit(), { abgedeckt: ["b"], zuteilungen: [{ ressourceId: "p2", engagementId: "b", segment: SEG("2026-12-29"), rolle: "100" }] }, { an, rechnen: () => { throw new Error("kaputt"); } })).toBeNull();
  });
});

describe("Langzeitmiete, calculée par le moteur des véhicules", () => {
  it("un véhicule de location : jamais confirmé, places non mesurées, disponible à partir de sa date", () => {
    const m = mit();
    const l = langzeitmieteRechnen(m, { ab: "2026-12-31", anzahl: 2 }, { an, rechnen });
    const miet = gesehen.at(-1).welt.fahrzeug.fahrzeuge.filter((f) => f.eigenschaften && f.eigenschaften.extern);
    expect(miet).toHaveLength(2);
    expect(miet[0]).toMatchObject({ typ: "fahrzeug", verfuegbar: [{ von: berlinMinuten("2026-12-31", "00:00") }], eigenschaften: { extern: true, sitze: null, status: "verfuegbar" } });
    expect(l).toMatchObject({ minuten: 480, anzahl: 2, ohneFahrer: 1 }); expect(l.schichten.map((x) => x.engagementId)).toEqual(["c"]);
  });
  it("trop tard pour la Schicht : 0 Std. ; véhicules non lus : null", () => {
    expect(langzeitmieteRechnen(mit(), { ab: "2027-01-15" }, { an, rechnen })).toMatchObject({ minuten: 0, schichten: [], ohneFahrer: 1 });
    expect(langzeitmieteRechnen(mit({ ...alle, Fahrzeuge: "nicht gelesen" }), { ab: "2026-12-31" }, { an, rechnen })).toBeNull();
  });
  it("sous l'option : « Prüfhinweis », jamais « Belegt » ; une autre option : null", () => {
    const m = mit();
    expect(langzeitmieteEntlastung(m, { id: "E", art: "einstellung", anzahl: 1, verfuegbarAb: "2026-12-31" })).toBeNull();
    expect(langzeitmieteEntlastung(m, { id: "M", art: "langzeitmiete", anzahl: 1, verfuegbarAb: "2026-12-31" })).toBeNull();   // clé éteinte dans cet essai
    const M = { id: "M", art: "langzeitmiete", anzahl: 1, verfuegbarAb: "2026-12-31" };
    const e = langzeitmieteEntlastung(m, M, { an, rechnen });
    expect(e).toMatchObject({ gelesen: true, belegt: false, minuten: 480, offen: 1 });
    expect(e.text).toBe("Prüfhinweis: 8 Std. möglich in 1 Schicht, erst prüfen – 1 Mietfahrzeug noch nicht bestätigt; Plätze nicht gemessen");
    expect(e.schichten).toEqual([{ baustelle: "B-c", von: "10.01.2027 20:00", bis: "11.01.2027 04:00" }]);
    expect(langzeitmieteEntlastung(m, { ...M, anzahl: 2, verfuegbarAb: "2027-01-15" }, { an, rechnen }).text).toBe("Prüfhinweis: keine Schicht wird durch 2 Mietfahrzeuge möglich; in 1 Schicht fehlt der Fahrer, nicht das Fahrzeug");
  });
});

describe("Umorganisation : l'app n'a pas de Standorte (24.12, ligne 31)", () => {
  it("le texte dit « keine Standorte eingetragen » avec les sources lues ; sans elles, la phrase d'hier", async () => {
    const src = (await import("node:fs")).readFileSync("src/modules/v2/ansicht/inverse/reelWelt.js", "utf8");
    expect(src).toContain('"Umorganisation (keine Standorte eingetragen)"] } : {})');
    expect(src).toContain('...(mittel ? [] : ["Umorganisation (Standorte nicht gelesen)"])');
  });
});

//  TROISIÈME PAS (clé zwilling:ziel_mittel_stunden_1224) : les heures « möglich » d'un plan ne comptent plus une Schicht refusée.
describe("les heures d'un plan sans les Schichten que véhicule, lit ou matériel refusent", () => {
  it("la troisième clé ne vaut qu'avec les deux premières ; éteinte : null, les heures d'hier", () => {
    expect(zielMittelStundenAn()).toBe(false);
    _readFromFuerBank({ [ZIEL_MITTEL_STUNDEN_SCHALTER]: "an" }); expect(zielMittelStundenAn()).toBe(false);
    _readFromFuerBank({ [ZIEL_MITTEL_STUNDEN_SCHALTER]: "an", [ZIEL_ALLE_QUELLEN_SCHALTER]: "an" }); expect(zielMittelStundenAn()).toBe(false);
    _readFromFuerBank({ [ZIEL_MITTEL_STUNDEN_SCHALTER]: "an", [ZIEL_ALLE_QUELLEN_SCHALTER]: "an", [ZIEL_MITTEL_SUCHE_SCHALTER]: "an" }); expect(zielMittelStundenAn()).toBe(true);
    const mt = mittelMitTeam(mit(), { abgedeckt: ["a", "d"], zuteilungen: [] }, { an, rechnen });
    expect(ohneMittel(mt, ["a", "d"], { an: () => false })).toBeNull();
    expect(ohneMittel(null, ["a"], { an })).toBeNull();
  });
  it("chaque Schicht refusée compte une fois, avec ses heures et son domaine ; une Schicht hors du plan ne compte pas", () => {
    const v = { abgedeckt: ["a", "b", "d"], zuteilungen: [{ ressourceId: "p2", engagementId: "b", segment: SEG("2026-12-29"), rolle: "100" }] };
    const mt = mittelMitTeam(mit(), v, { an, rechnen });
    expect(ohneMittel(mt, v.abgedeckt, { an })).toEqual({ minuten: 960, schichten: 2, wegen: ["Fahrzeug", "Unterkunft"], text: "16 Std. nicht mitgezählt: Fahrzeug, Unterkunft fehlt in 2 Schichten" });
    expect(ohneMittel(mt, ["a"], { an })).toEqual({ minuten: 0, schichten: 0, wegen: [], text: "" });
    expect(ohneMittel(mt, ["a", "d", "c"], { an }).minuten).toBe(480);   // « c » n'est pas dans ce plan : mittelMitTeam ne l'a pas jugée
  });
});

//  QUATRIÈME PAS (clé zwilling:ziel_fahrer_zuerst_1224) : à valeur égale, d'abord la personne qui amène un véhicule, puis un permis valable.
describe("à valeur égale, la recherche prend d'abord qui amène un véhicule", () => {
  const seg = SEG("2026-12-28");
  const p = (id) => ({ typ: "person", id, verfuegbar: [seg], eigenschaften: { funktionen: ["100"] } });
  const zustand = { engagements: [{ engagementId: "x", baustelle: "B-x", segment: seg, posten: [{ funktion: "100", anzahl: 1 }] }], ressourcen: [p("a"), p("b"), p("c")], bestehend: [], quellen: {} };
  const stand = { fuhrpark: { zuordnungen: [{ fahrzeugId: "f1", mitarbeiterId: "c", von: "2026-12-01", bis: "" }, { fahrzeugId: "f2", mitarbeiterId: "b", von: "2026-11-01", bis: "2026-12-20" }] }, fuehrerscheine: { b: { ok: true } } };
  const werkzeuge = { fuehrerscheinStatus: (akte) => ({ fahrbereit: !!(akte && akte.ok) }) };
  const mandat = { ziel: { neue: ["x"] }, geschuetzt: [], hebel: ["intern"] };
  const wer = (suche) => suche(mandat, zustand, { analyse: false }).sparsam.zuteilungen.map((x) => x.ressourceId);
  const z = (id, tag = "2026-12-28", rolle = "100") => ({ ressourceId: id, engagementId: "x", segment: SEG(tag), rolle });
  it("la quatrième clé ne vaut qu'avec les deux premières ; éteinte : null, la recherche d'hier elle-même", () => {
    expect(zielFahrerZuerstAn()).toBe(false);
    _readFromFuerBank({ [ZIEL_FAHRER_ZUERST_SCHALTER]: "an", [ZIEL_ALLE_QUELLEN_SCHALTER]: "an" }); expect(zielFahrerZuerstAn()).toBe(false);
    _readFromFuerBank({ [ZIEL_FAHRER_ZUERST_SCHALTER]: "an", [ZIEL_ALLE_QUELLEN_SCHALTER]: "an", [ZIEL_MITTEL_SUCHE_SCHALTER]: "an" }); expect(zielFahrerZuerstAn()).toBe(true);
    expect(fahrerVorzug(stand, "2026-12-31", { an: () => false })).toBeNull();
    expect(sucheMitVorzug(zielSuche, null)).toBe(zielSuche);
    expect(fahrerVorzug({ fuhrpark: { zuordnungen: [] } }, "2026-12-31", { an, echt: () => false })).toBeNull();   // rien à départager
  });
  it("véhicule ce jour-là : 2 ; permis valable : 1 ; sinon 0 ; véhicule, lit, renfort externe : 0", () => {
    const v = fahrerVorzug(stand, "2026-12-31", { an, werkzeuge, echt: () => true });
    expect([v(z("c")), v(z("b")), v(z("a")), v(z("b", "2026-12-15")), v(z("extern:x:100:0")), v(z("c", "2026-12-28", "fahrzeug"))]).toEqual([2, 1, 0, 2, 0, 0]);
    const ohne = fahrerVorzug(stand, "2026-12-31", { an, werkzeuge, echt: () => false });   // permis non lus : le véhicule seul
    expect([ohne(z("c")), ohne(z("b")), ohne(z("a"))]).toEqual([2, 0, 0]);
  });
  it("la recherche : hier « a » (ordre alphabétique), avec la clé « c » (qui a le véhicule) ; mêmes heures, mêmes critères", () => {
    expect(wer(zielSuche)).toEqual(["a"]);
    const mit = sucheMitVorzug(zielSuche, fahrerVorzug(stand, "2026-12-31", { an, werkzeuge, echt: () => true }));
    expect(wer(mit)).toEqual(["c"]);
    expect(mit(mandat, zustand, { analyse: false }).sparsam.volumen.minuten).toBe(zielSuche(mandat, zustand, { analyse: false }).sparsam.volumen.minuten);
  });
  it("le départage ne passe jamais devant le classement 8.2 : une solution qui couvre plus reste devant", () => {
    const zwei = { ...zustand, engagements: [...zustand.engagements, { engagementId: "y", baustelle: "B-y", segment: seg, posten: [{ funktion: "100", anzahl: 1 }] }], ressourcen: [p("a"), p("c")] };
    const m2 = { ziel: { neue: ["x", "y"] }, geschuetzt: [], hebel: ["intern"] };
    const mit = sucheMitVorzug(zielSuche, fahrerVorzug(stand, "2026-12-31", { an, werkzeuge, echt: () => true }));
    expect(mit(m2, zwei, { analyse: false }).sparsam.abgedeckt).toEqual(["x", "y"]);
  });
  it("une recherche qui lève avec le départage : le résultat d'hier", () => {
    let n = 0; const suche = (m, zz, o) => { n += 1; if (m.vorzug) throw new Error("kaputt"); return zielSuche(m, zz, o); };
    expect(wer(sucheMitVorzug(suche, () => 1))).toEqual(["a"]); expect(n).toBe(2);
  });
});
