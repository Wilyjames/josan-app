// ============================================================
//  PLANSPIEL 1215 · BAUSTELLEN 1218 — banc du lecteur pur lesen/baustellen.js (clé planspiel:baustellen_1218).
//  ① le contrat : rien lu → « nicht gelesen », jamais une liste inventée ; ② une Baustelle par nom (norme de la maison) avec
//  Schichten geplant, Stunden, Bestätigt / nicht bestätigt, Tage ; ③ sans Schicht cette KW : nommée par une autre KW, un projet
//  ou le carnet — seulement si la source a été lue ; ④ projets : « nicht gelesen » / « ohne Projekt » / noms ; ⑤ la semaine
//  montrée d'abord ; ⑥ du carnet des Stammdaten ne sortent QUE des noms (aucun autre champ, aucune adresse) ; ⑦ ni personne,
//  ni paie dans la sortie ; ⑧ dates de KW justes en UTC et à Berlin (passage à l'heure d'été, changement d'année).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect } from "vitest";
import { lesenBaustellen, baustellenNamenAus } from "../baustellen.js";

const E = (iso, baustelle, o = {}) => ({ iso, baustelle, projekt: null, geplant: true, bestaetigt: true, stunden: 8, ...o });
const W = (montag, kw, einsaetze) => ({ montag, kw, einsaetze });
const quellen = (o = {}) => ({ baustellen: { wochen: [], projekteGelesen: false, projektBaustellen: null, namenBuch: null, standard: null, gelesenAm: "2026-12-18T09:15:00.000Z", ...o } });
const lies = (o, heute = "2026-12-18") => lesenBaustellen(quellen(o), { profil: "chefin", heute });

describe("① le contrat", () => {
  it("rien reçu → nicht gelesen, trois sources non mesurées, aucune semaine", () => {
    for (const q of [undefined, {}, { baustellen: null }]) {
      const r = lesenBaustellen(q, { profil: "chefin", heute: "2026-12-18" });
      expect(r.stand).toBe("nicht_gelesen");
      expect(r.wochen).toEqual([]);
      expect(r.nichtGemessen).toEqual(["plan", "projekte", "adressbuch"]);
      expect(r.eintraege).toEqual([]);
    }
  });
  it("semaines non lues (null) → nicht gelesen ; une semaine dont la mesure a échoué → gelesen:false, jamais 0", () => {
    expect(lies({ wochen: null }).stand).toBe("nicht_gelesen");
    const r = lies({ wochen: [W("2026-12-14", "KW 51", null)] });
    expect(r.stand).toBe("ok");
    expect(r.wochen[0]).toMatchObject({ montag: "2026-12-14", gelesen: false, mit: [], ohne: [] });
  });
});

describe("② une Baustelle par nom, avec ses Schichten de la KW", () => {
  const r = lies({ wochen: [W("2026-12-14", "KW 51", [
    E("2026-12-14", "A5 Höchst (erfunden)", { stunden: 8 }),
    E("2026-12-15", "a5  hochst (ERFUNDEN)", { stunden: 7.5, bestaetigt: false }),   // même chantier à la norme près (casse, blancs, accents)
    E("2026-12-16", "B1 Mainz (erfunden)", { stunden: 6 }),
    E("2026-12-16", "B1 Mainz (erfunden)", { stunden: 0 }),                         // 0 Std. : pas une Schicht
    E("2026-12-17", "B1 Mainz (erfunden)", { geplant: false, stunden: 8 }),         // storniert / Ausfall : pas geplant (maillon 2)
    E("2026-12-17", "—", { stunden: 4, bestaetigt: false }),                         // sans nom de Baustelle
  ])], standard: "2026-12-14" });
  const w = r.wochen[0];
  it("deux Baustellen, la plus chargée d'abord ; même id pour deux écritures du même nom", () => {
    expect(w.mit.map((b) => b.name)).toEqual(["A5 Höchst (erfunden)", "B1 Mainz (erfunden)"]);
    expect(w.mit[0].id).toMatch(/^bau\.[0-9a-f]{8}$/);
    expect(new Set(w.mit.map((b) => b.id)).size).toBe(2);
  });
  it("Schichten, Stunden, Bestätigt / nicht bestätigt, Tage", () => {
    expect(w.mit[0]).toMatchObject({ schichten: 2, stunden: 15.5, bestaetigt: { schichten: 1, stunden: 8 }, offen: { schichten: 1, stunden: 7.5 }, tage: [0, 1] });
    expect(w.mit[0].zustand).toEqual({ art: "offen", zeichen: "!", wort: "1 Schicht nicht bestätigt" });
    expect(w.mit[1]).toMatchObject({ schichten: 1, stunden: 6, tage: [2] });
    expect(w.mit[1].zustand).toEqual({ art: "ok", zeichen: "✓", wort: "alle Schichten bestätigt" });
  });
  it("les Schichten sans nom de Baustelle restent à part, comptées", () => {
    expect(w.ohneName).toEqual({ schichten: 1, stunden: 4, bestaetigt: { schichten: 0, stunden: 0 }, offen: { schichten: 1, stunden: 4 } });
  });
  it("l'en-tête de la semaine : KW et dates", () => {
    expect(w).toMatchObject({ kw: "KW 51", von: "14.12.", bis: "20.12.", gelesen: true });
  });
});

describe("③ sans Schicht cette KW : seulement si une source lue la nomme", () => {
  const wochen = [
    W("2026-11-30", "KW 49", [E("2026-12-01", "C3 Bonn (erfunden)")]),
    W("2026-12-07", "KW 50", [E("2026-12-08", "A5 Höchst (erfunden)")]),
    W("2026-12-14", "KW 51", [E("2026-12-14", "A5 Höchst (erfunden)")]),
    W("2026-12-21", "KW 52", [E("2026-12-22", "C3 Bonn (erfunden)")]),
  ];
  it("une autre KW du plan : zuletzt / wieder", () => {
    const w = lies({ wochen, standard: "2026-12-14" }).wochen.find((x) => x.montag === "2026-12-14");
    expect(w.ohne).toEqual([expect.objectContaining({ name: "C3 Bonn (erfunden)", zuletzt: "KW 49", naechste: "KW 52", quellen: ["plan"] })]);
  });
  it("le carnet et les projets ne comptent que lus ; ils ne créent aucune Schicht", () => {
    const sans = lies({ wochen, projekteGelesen: false, projektBaustellen: [{ projekt: "Projekt (erfunden)", baustellen: ["D4 Köln (erfunden)"] }], namenBuch: null }).wochen[2];
    expect(sans.ohne.map((o) => o.name)).toEqual(["C3 Bonn (erfunden)"]);
    const mit = lies({ wochen, projekteGelesen: true, projektBaustellen: [{ projekt: "Projekt (erfunden)", baustellen: ["D4 Köln (erfunden)"] }], namenBuch: ["E5 Trier (erfunden)", "c3 bonn (erfunden)"] }).wochen[2];
    expect(mit.ohne.map((o) => [o.name, o.quellen])).toEqual([["C3 Bonn (erfunden)", ["plan", "adressbuch"]], ["D4 Köln (erfunden)", ["projekt"]], ["E5 Trier (erfunden)", ["adressbuch"]]]);
    expect(mit.mit.map((b) => b.name)).toEqual(["A5 Höchst (erfunden)"]);
    expect(mit.mit[0].imAdressbuch).toBe(false);
    expect(sans.mit[0].imAdressbuch).toBeNull();   // carnet non lu : ni oui ni non
  });
});

describe("④ le projet", () => {
  const wochen = [W("2026-12-14", "KW 51", [E("2026-12-14", "A (erfunden)", { projekt: "Projekt Nord (erfunden)" }), E("2026-12-15", "A (erfunden)"), E("2026-12-15", "B (erfunden)")])];
  it("projets non lus pour ce profil → « Projekt: nicht gelesen », jamais « ohne Projekt »", () => {
    const w = lies({ wochen, projekteGelesen: false }).wochen[0];
    expect(w.mit.map((b) => b.projekt.text)).toEqual(["Projekt: nicht gelesen", "Projekt: nicht gelesen"]);
  });
  it("lus → le nom, les Schichten sans projet comptées ; une Baustelle sans projet → « ohne Projekt »", () => {
    const w = lies({ wochen, projekteGelesen: true, projektBaustellen: [] }).wochen[0];
    expect(w.mit[0].projekt).toMatchObject({ art: "projekt", namen: ["Projekt Nord (erfunden)"], text: "Projekt: Projekt Nord (erfunden) · 1 Schicht ohne Projekt" });
    expect(w.mit[1].projekt).toMatchObject({ art: "ohne", text: "ohne Projekt" });
  });
});

describe("⑤ la semaine montrée d'abord", () => {
  const wochen = [W("2026-12-07", "KW 50", []), W("2026-12-14", "KW 51", []), W("2026-12-21", "KW 52", [])];
  it("celle de la ville si l'hôte la donne ; sinon celle qui contient « heute » ; sinon aucune", () => {
    expect(lies({ wochen, standard: "2026-12-07" }).standard).toBe("2026-12-07");
    expect(lies({ wochen, standard: "2027-01-04" }).standard).toBe("2026-12-14");   // pas lue → la semaine de heute
    expect(lies({ wochen }, "2026-12-20").standard).toBe("2026-12-14");             // dimanche
    expect(lies({ wochen }, "2026-12-21").standard).toBe("2026-12-21");
    expect(lies({ wochen }, "2027-03-01").standard).toBeNull();
  });
  it("les semaines sont triées, quelle que soit l'ordre reçu", () => {
    expect(lies({ wochen: [wochen[2], wochen[0], wochen[1]] }).wochen.map((w) => w.kw)).toEqual(["KW 50", "KW 51", "KW 52"]);
  });
});

describe("⑥ du carnet des Stammdaten ne sortent QUE des noms", () => {
  const sd = {
    baustellenAdr: { "A5 Höchst (erfunden)": "Musterweg 1, 12345 Musterstadt (erfunden)", "  B1 Mainz (erfunden) ": "Beispielallee 9 (erfunden)" },
    baustellenAdrFelder: { "C3 Bonn (erfunden)": { strasse: "Probegasse 3 (erfunden)", plz: "54321", ort: "Probeort (erfunden)", lat: 50.1, lon: 7.1 }, "A5 Höchst (erfunden)": { strasse: "x" } },
    lohnsaetze: { "150": 99.99 }, personal: [{ name: "Person A (erfunden)", iban: "DE00 0000 (erfunden)" }], firma: { steuernummer: "000/000 (erfunden)" },
  };
  it("les clés des deux carnets, une fois chacune, sans rien d'autre", () => {
    expect(baustellenNamenAus(sd)).toEqual(["A5 Höchst (erfunden)", "B1 Mainz (erfunden)", "C3 Bonn (erfunden)"]);
  });
  it("aucune valeur d'un autre champ ni aucune adresse ne sort, même par le lecteur", () => {
    const namen = baustellenNamenAus(sd);
    const r = lies({ wochen: [W("2026-12-14", "KW 51", [])], namenBuch: namen });
    const s = JSON.stringify([namen, r]);
    for (const verboten of ["Musterweg", "12345", "Beispielallee", "Probegasse", "54321", "Probeort", "50.1", "99.99", "IBAN", "DE00", "Person A", "steuernummer", "000/000", "lohnsaetze", "personal", "firma", "strasse"]) expect(s).not.toContain(verboten);
  });
  it("pas lu → null (« nicht gelesen »), jamais []", () => {
    for (const x of [null, undefined, "x", 3, []]) expect(baustellenNamenAus(x)).toBeNull();
    expect(baustellenNamenAus({})).toEqual([]);
  });
});

describe("⑦ ni personne, ni paie dans la sortie", () => {
  it("le lecteur ne lit que les champs prévus : un nom ou un montant glissé dans une Schicht ne sort pas", () => {
    const r = lies({ wochen: [W("2026-12-14", "KW 51", [{ ...E("2026-12-14", "A (erfunden)"), name: "Person A (erfunden)", gm: "Person A (erfunden)", lohn: 123.45, betrag: 77 }])], projekteGelesen: true, projektBaustellen: [] });
    const s = JSON.stringify(r);
    for (const v of ["Person A", "123.45", "\"betrag\"", "\"lohn\"", "\"name\":\"Person"]) expect(s).not.toContain(v);
    expect(s).not.toMatch(/\d h\b/);   // « Std. », jamais « h » (le texte vient du lecteur)
  });
});

describe("⑧ les dates de KW, à l'heure d'été et au changement d'année", () => {
  it("28.03.2027 (passage à l'heure d'été) et KW 53 / KW 1", () => {
    const r = lies({ wochen: [W("2027-03-22", "KW 12", []), W("2026-12-28", "KW 53", []), W("2027-01-04", "KW 1", [])] }, "2027-03-28");
    expect(r.wochen.map((w) => [w.kw, w.von, w.bis])).toEqual([["KW 53", "28.12.", "03.01."], ["KW 1", "04.01.", "10.01."], ["KW 12", "22.03.", "28.03."]]);
    expect(r.standard).toBe("2027-03-22");
  });
  it("le jour d'une Schicht au dimanche du passage à l'heure d'été", () => {
    const r = lies({ wochen: [W("2027-03-22", "KW 12", [E("2027-03-28", "A (erfunden)")])] }, "2027-03-28");
    expect(r.wochen[0].mit[0].tage).toEqual([6]);
  });
});

describe("⑨ les noms des Mitarbeiter : pour le bureau seulement (règle de la Chefin, 18.12. 19:23)", () => {
  const plan = [W("2026-12-14", "KW 51", [
    E("2026-12-14", "Nord (erfunden)", { person: "Person A (erfunden)" }),
    E("2026-12-15", "Nord (erfunden)", { person: "person  a (erfunden)", bestaetigt: false }),   // même personne, autre casse et blancs
    E("2026-12-15", "Nord (erfunden)", { person: "Person B (erfunden)", stunden: 4 }),
    E("2026-12-16", "West (erfunden)", { person: "Person B (erfunden)" }),
    E("2026-12-16", "West (erfunden)", { person: "" }),   // une Schicht sans nom : comptée à la Baustelle, pas une personne
    E("2026-12-17", "West (erfunden)", { person: "Person C (erfunden)", geplant: false }),   // pas « Geplant » : ne compte pas
  ])];
  it("namen: true → chaque Baustelle dit qui y travaille (jours, Schichten, Std., bestätigt / offen), la plus chargée d'abord", () => {
    const w = lies({ wochen: plan, namen: true }).wochen[0];
    const nord = w.mit.find((b) => b.name === "Nord (erfunden)"), west = w.mit.find((b) => b.name === "West (erfunden)");
    expect(nord.leute.map((l) => [l.name, l.tage, l.schichten, l.stunden, l.bestaetigt.schichten, l.offen.schichten, l.zustand.art])).toEqual([
      ["Person A (erfunden)", [0, 1], 2, 16, 1, 1, "offen"], ["Person B (erfunden)", [1], 1, 4, 1, 0, "ok"]]);
    expect(west.schichten).toBe(2);   // la Schicht sans nom reste une Schicht de la Baustelle
    expect(west.leute.map((l) => l.name)).toEqual(["Person B (erfunden)"]);
    expect(w.leute).toBe(2);   // deux personnes distinctes dans la KW (A, B ; C n'a pas de Schicht « Geplant »)
    expect(JSON.stringify(w)).not.toContain("Person C");
  });
  it("sans « namen » (ou namen ≠ true) → aucune liste de personnes, aucun nom, même si le plan en porte", () => {
    for (const namen of [undefined, false, "ja", 1]) {
      const w = lies({ wochen: plan, namen }).wochen[0];
      expect(w.leute).toBeNull();
      expect(w.mit.every((b) => b.leute === null)).toBe(true);
      expect(JSON.stringify(w)).not.toContain("Person");
    }
  });
  it("une semaine non lue n'a pas de personnes (null, jamais 0)", () => {
    expect(lies({ wochen: [W("2026-12-14", "KW 51", null)], namen: true }).wochen[0].leute).toBeNull();
  });
});
