// JOSAN VOLL (Z1, 13.12.2026) — groupe « ressourcen » : chaque domaine se reconnaît (de, fr), lit,
// dit « nicht gelesen » sans source, refuse sans la vue, et rend un aperçu court.
import { describe, it, expect, vi, beforeEach } from "vitest";
// K-ROUGES-77 (21.12) : lib/woche.js est de la PAIE ; sous vitest le code non-paie que ce banc vise en reçoit un bouchon neutre
// depuis be5b6b196f1 / 9683a976dbf (garde de paie, scripts/paie-garde.vite.mjs) : le banc mesurait le bouchon. Il est nourri de la
// semaine modèle INVENTÉE (src/__tests__/_erfunden/wocheModellErfunden.js, même modèle que cbea83d3eb). Aucun fichier de paie lu ;
// seuils et assertions inchangés.
vi.mock("../../../woche.js", async (orig) => {
  const M = (await import("../../../../__tests__/_erfunden/wocheModellErfunden.js")).WOCHE_ERFUNDEN;
  // aktiveBaustellenNamen (même bouchon) — modèle INVENTÉ : le premier titre de chaque Kasten actif (blockHatEinsatz), sans doublon.
  const aktiveBaustellenNamen = (weeks) => [...new Set((weeks || []).flatMap((w) => ((w && w.blocks) || [])
    .filter((b) => M.blockHatEinsatz(b)).map((b) => String(((b.titles || []).find(Boolean)) || "").trim()).filter(Boolean)))];
  return { ...(await orig()), ...M, aktiveBaustellenNamen };
});

let karte = {};
const VIEWS = ["fzliste", "fzzuord", "fzwartung", "fzpostfach", "fzfuehrerschein", "fuel", "unterkunft", "fahrgemeinschaft",
  "material", "matverfolgung", "dokumente", "datencenter", "postfach", "stamm", "plan", "auditmappe", "qmcockpit"];
vi.mock("../../../schalterKarte.js", async (orig) => ({ ...(await orig()), schalterAn: (k) => karte[k] === "an" }));
vi.mock("../../../roles.js", async (orig) => ({ ...(await orig()), ansichtenVon: (d) => (d === "chefin" ? VIEWS : ["plan"]) }));

const { DOMAENEN } = await import("../gruppe-ressourcen.js");
const { wissenStellen, ALLE_DOMAENEN } = await import("../stellen.js");
const { absichtenAus } = await import("../vertrag.js");
const { QUELLEN } = await import("../../../../modules/assistent/wissen/quellen-ressourcen.js");

beforeEach(() => { karte = { "josan:wissen_voll_1213": "an" }; });

const welt = () => ({
  jetzt: "2026-12-13T10:00:00Z",
  data: { weeks: [], stammdaten: {
    mitarbeiter: [{ id: "m1", name: "Max Muster", funktionen: ["100"], tel: "4900000099", start: "Musterweg 9, Musterstadt" },
      { id: "m2", name: "Erika Beispiel", tel: "4900000098" }],
    kunden: ["Musterkunde"], baustellenAdr: { Musterbahnhof: "Musterstraße 1" } } },
  file: {
    unterkunftFehlt: [{ person: "Erika Beispiel", baustelle: "Musterbahnhof", tag: "2026-12-14", grund: "Kein Bett für diese Baustelle" }],
    fahrtNachPlanaenderung: [{ baustelle: "Musterbahnhof", tag: "2026-12-14", grund: "Nicht mehr eingeplant: Erika Beispiel", treffpunkt: "Musterplatz" }],
    materialNichtBereit: [], materialRueckgabeUeberfaellig: [{ name: "Warnbake", baustelle: "Musterbahnhof", frist: "2026-12-11" }],
    pflichtVorEinsatz: [{ person: "Erika Beispiel", titel: "Bahnarzt-Untersuchung", tag: "2026-12-14", grund: "Der Nachweis fehlt." },
      { person: "Max Muster", titel: "Sipo-Schein", tag: "2026-12-15", grund: "Der Nachweis ist abgelaufen." }],
    dokumentAuffaelligkeiten: [{ name: "Dublette Musterplan", grund: "Zusammenführen" }],
    fuehrerscheinLaeuftAb: [{ person: "Max Muster", stand: "abgelaufen", frist: "2026-11-01" }],
    fahrzeugBedarf: [], maNichtPlanbar: 1,
  },
  wissen: {
    r_fuhrpark: {
      fahrzeuge: [{ id: "f1", kennzeichen: "MU-ST 1", name: "Sprinter", status: "verfuegbar", tuevBis: "2026-12-01", mitarbeiterId: "m1" },
        { id: "f2", kennzeichen: "MU-ST 2", name: "Kleinbus", status: "werkstatt", tuevBis: "2027-12-01" }],
      zuordnungen: [{ fahrzeugId: "f1", mitarbeiterId: "m1", mitarbeiterName: "Max Muster", von: "2026-12-01" }],
      fuehrerscheine: { m1: { nummer: "X1", gueltigBis: "2026-11-01" } },
      fahrzeugAnfragen: [{ id: "a1", maName: "Erika Beispiel", status: "offen", createdAt: "2026-12-10" }], ereignisse: [],
    },
    r_kraftstoff: { anfragen: [{ id: "k1", name: "Max Muster", status: "eingereicht", betragVorschlag: 150, createdAt: "2026-12-12" }] },
    r_unterkuenfte: [{ id: "u1", name: "Haus Muster", plaetze: 4, belegungen: [{ maId: "m1", name: "Max Muster", von: "2026-12-01", bett: "B1" }] }],
    r_fahrgemeinschaften: [{ id: "g1", datum: "2026-12-14", baustelle: "Musterbahnhof", status: "Bestätigt", fahrer: { name: "Max Muster" },
      mitfahrer: [{ name: "Erika Beispiel" }], plaetze: 3, treffpunkt: "Musterplatz" }],
    r_material: { inventar: [{ id: "i1", name: "Warnbake", bestand: 10, mindest: 5 }],
      bewegungen: [{ id: "b1", artikelId: "i1", typ: "ausgabe", menge: 7, baustelle: "Musterbahnhof", empfaenger: "Max Muster", ts: "2026-12-10T08:00:00Z" }],
      rueckgaben: [], nichtErhalten: [] },
    r_verwaltung: { dokumentTypen: [{ id: "t1", name: "Sipo-Schein", kategorie: "schein" }, { id: "t2", name: "Aufenthaltstitel", kategorie: "aufenthalt_arbeit" }],
      maDokumente: [{ id: "d1", mitarbeiterId: "m1", typId: "t1", ablaufAm: "2026-12-01", pruefung: { status: "geprueft" } },
        { id: "d2", mitarbeiterId: "m2", typId: "t2", ablaufAm: "2026-12-20", pruefung: { status: "geprueft" } }], maFunktionen: {} },
    r_postfachOffen: 2, r_postfachStatus: { x: { status: "in_bearbeitung" } },
  },
});

const FAELLE = {
  fuhrpark_fahrzeuge: ["Welche Fahrzeuge haben wir?", "Quels véhicules avons-nous ?"],
  fuhrpark_zuordnung: ["Zeig die Zuordnungen", "Quelles affectations ?"],
  fuhrpark_tuev: ["Wann ist der nächste TÜV?", "Contrôle technique bientôt ?"],
  fuhrpark_anfragen: ["Offene Fahrzeuganfragen?", "Les demandes de véhicule ?"],
  fuhrpark_fuehrerschein: ["Wer hat keinen gültigen Führerschein?", "Permis de conduire expirés ?"],
  kraftstoff_anfragen: ["Wie viele Kraftstoff-Anfragen sind offen?", "Combien de demandes de carburant ?"],
  kraftstoff_belege: ["Welche Tankbelege fehlen?", "Tickets de carburant manquants ?"],
  kraftstoff_plausibel: ["Wie ist die Plausibilität?", "La plausibilité des demandes ?"],
  unterkunft_betten: ["Wie viele Betten sind frei?", "Combien de lits libres ?"],
  unterkunft_fehlt: ["Wer ist ohne Unterkunft?", "Logements manquants pour le plan ?"],
  fahrgemeinschaft: ["Wo ist der Treffpunkt?", "Le covoiturage de demain ?"],
  material_bestand: ["Wie viel Material ist im Lager?", "Le stock du dépôt ?"],
  material_nachbestellung: ["Was muss nachbestellt werden?", "Réapprovisionnement nécessaire ?"],
  material_ausgabe: ["Zeig die Materialausgabe", "Matériel chez qui ?"],
  dokumente_ablauf: ["Welche Dokumente laufen ab?", "Documents expirés ?"],
  dokument_auffaelligkeiten: ["Gibt es Dubletten?", "Des anomalies de documents ?"],
  postfach: ["Was liegt im Postfach?", "Quoi dans la boîte de réception ?"],
  pflicht_vor_einsatz: ["Welche Pflichten sind offen?", "Obligations non couvertes ?"],
  qualifikationen: ["Welche Qualifikationen sind abgelaufen?", "Les titres échus ?"],
  stamm_mitarbeiter: ["Wie viele aktive Mitarbeiter?", "La liste des employés ?"],
  stamm_funktionen: ["Welche Funktionen gibt es?", "La liste des fonctions ?"],
  stamm_baustellen: ["Welche Baustellen sind aktiv?", "Les chantiers actifs ?"],
  stamm_kunden: ["Welche Kunden haben wir?", "La liste des clients ?"],
};
const alleTexte = (a) => [a.kopf, a.grenze || "", ...(a.zeilen || []).map((z) => z.text)].join("\n");

describe("Wily voll — groupe ressourcen", () => {
  it("chaque domaine a un banc, des ids uniques, six langues et une vue réelle", () => {
    expect(Object.keys(FAELLE).sort()).toEqual(DOMAENEN.map((d) => d.id).sort());
    const ids = ALLE_DOMAENEN.map((d) => d.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const d of DOMAENEN) {
      expect(Object.keys(d.objekte).sort()).toEqual(["de", "en", "fr", "pl", "ro", "tr"]);
      for (const a of [].concat(d.ansicht)) expect(VIEWS).toContain(a);
    }
  });

  for (const [id, [de, fr]] of Object.entries(FAELLE)) {
    describe(id, () => {
      it("reconnaît une phrase en allemand et en français", () => {
        expect(wissenStellen(de, { drole: "chefin" }, welt()).frage).toBe(`wissen:${id}`);
        expect(wissenStellen(fr, { drole: "chefin" }, welt()).frage).toBe(`wissen:${id}`);
      });
      it("lit la source et répond en allemand, avec une vue du menu", () => {
        const e = wissenStellen(de, { drole: "chefin" }, welt());
        expect(e.refus).toBeNull();
        expect(e.antwort.gemessen).toBe(true);
        expect(e.antwort.kopf).toMatch(/\S/);
        for (const z of e.antwort.zeilen) if (z.ziel) expect(VIEWS).toContain(z.ziel.view);
        expect(alleTexte(e.antwort)).not.toMatch(/€|undefined|null|NaN|\[object/);
      });
      it("dit « nicht gelesen » quand la source manque", () => {
        const e = wissenStellen(de, { drole: "chefin" }, {});
        expect(e.antwort.gemessen).toBe(false);
      });
      it("refuse sans la vue (Relais)", () => {
        const e = wissenStellen(de, { drole: "lnb" }, welt());
        expect(e.refus.code).toBe("kein_recht");
        expect(e.antwort).toBeUndefined();
      });
      it("aperçu : un kopf court, au plus cinq lignes ouvertes", () => {
        const d = DOMAENEN.find((x) => x.id === id);
        const a = d.leser({ text: "Überblick", absichten: absichtenAus("Überblick"), ueberblick: true, drole: "chefin" }, welt());
        expect(a.gemessen).toBe(true);
        expect(a.kopf.length).toBeLessThan(120);
        expect(a.zeilen.length).toBeLessThanOrEqual(6);
      });
    });
  }

  it("« wer hat welches Fahrzeug / Material » lit le titulaire dans les données", () => {
    const fz = wissenStellen("Wer fährt welches Fahrzeug?", { drole: "chefin" }, welt()).antwort;
    expect(alleTexte(fz)).toContain("MU-ST 1 · Sprinter → Max Muster (seit 01.12.2026)");
    expect(alleTexte(wissenStellen("Welche Fahrzeuge haben wir?", { drole: "chefin" }, welt()).antwort)).toContain("MU-ST 1 · Sprinter — verfügbar — Max Muster");
    expect(wissenStellen("Welches Fahrzeug hat Muster?", { drole: "chefin" }, welt()).antwort.kopf).toBe("Max Muster fährt heute MU-ST 1 · Sprinter.");
    const mat = wissenStellen("Wer hat welches Material draußen?", { drole: "chefin" }, welt()).antwort;
    expect(alleTexte(mat)).toContain("Max Muster: 7 × Warnbake (Musterbahnhof)");
  });
  it("délègue un sous-sujet (TÜV des véhicules) au bon lecteur", () => {
    const a = wissenStellen("Welche Fahrzeuge haben TÜV fällig?", { drole: "chefin" }, welt()).antwort;
    expect(a.kopf).toMatch(/TÜV/);
    expect(alleTexte(a)).toContain("MU-ST 1 · Sprinter: TÜV abgelaufen seit 01.12.2026");
  });
  it("Nachbestellung : sous le Mindestbestand par la règle du module", () => {
    expect(alleTexte(wissenStellen("Was muss nachbestellt werden?", { drole: "chefin" }, welt()).antwort)).toContain("Warnbake: verfügbar 3, Mindestbestand 5");
  });
  it("santé : une pièce médicale n'est jamais nommée", () => {
    const t = alleTexte(wissenStellen("Welche Pflichten sind offen?", { drole: "chefin" }, welt()).antwort);
    expect(t).not.toMatch(/Bahnarzt|Untersuchung/);
    expect(t).toContain("vertraulicher Nachweis");
    expect(t).toContain("Sipo-Schein");
  });
  it("Stammdaten : noms et fonctions, jamais téléphone ni adresse", () => {
    const t = alleTexte(wissenStellen("Zeig alle Mitarbeiter", { drole: "chefin" }, welt()).antwort);
    expect(t).toContain("Max Muster — 100 SI");
    expect(t).not.toMatch(/4900000|Musterweg|Musterstraße/);
  });
  it("Z0 : un permis encore valable aujourd'hui n'est jamais dit « abgelaufen »", () => {
    const w = welt(); w.file.fuehrerscheinLaeuftAb = [{ person: "Max Muster", stand: "abgelaufen", frist: "2026-11-01" }, { person: "Erika Beispiel", stand: "abgelaufen", frist: "2027-01-05" }];
    const t = alleTexte(wissenStellen("Wer hat keinen gültigen Führerschein?", { drole: "chefin" }, w).antwort);
    expect(t).toContain("Max Muster: Führerschein abgelaufen seit 01.11.2026"); expect(t).toContain("Erika Beispiel: Führerschein läuft am 05.01.2027 ab — fährt danach an geplanten Schichttagen");
    expect(t).toContain("1 eingeplanter Fahrer hat keinen gültigen Führerschein. 1 eingeplanter Fahrer hat an einer späteren Schicht keinen gültigen Führerschein mehr."); expect(t).not.toContain("seit 05.01.2027");
  });
  it("Kraftstoff : aucun montant dans la réponse", () => {
    const t = alleTexte(wissenStellen("Welche Tankanfragen sind unplausibel?", { drole: "chefin" }, welt()).antwort);
    expect(t).not.toMatch(/\d+,\d\d|€|150/);
  });
  it("les chargeurs ne lèvent jamais : sans la vue → null", async () => {
    for (const laden of Object.values(QUELLEN)) await expect(laden({ drole: "lnb" })).resolves.toBeNull();
  });
});
