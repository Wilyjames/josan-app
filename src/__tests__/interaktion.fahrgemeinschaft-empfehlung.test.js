// ============================================================
//  JOSAN-P1-011 — LE MODULE NE RÉPONDAIT PAS À SON CONCEPT (06.08.2026).
//
//  Le concept, mot pour mot : « le but c'est de localiser les Mitarbeiter qui
//  peuvent emprunter la même voiture pour se rendre au boulot, sur la base du
//  trajet, de l'heure, l'adresse du chantier. Tu dois pouvoir localiser et
//  recommander une Fahrgemeinschaft entre Mitarbeiter PAR RAPPORT À UNE
//  BAUSTELLE DONNÉE. »
//
//  `planVorschlaege` groupait par chantier + heure et n'ANNOTAIT la proximité
//  qu'après coup, contre `personen[0]` — une ancre arbitraire. Il ne groupait
//  donc jamais par lieu d'habitation. Or c'est là toute la question : monter
//  dans la même voiture suppose d'habiter près les uns des autres, pas de
//  travailler au même endroit. Sa sortie était une feuille de présence, pas
//  une recommandation de covoiturage.
//
//  Ces tests éprouvent les QUATRE reproches, un par un, puis la nouvelle
//  recommandation.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  fahrgemeinschaftEmpfehlung, baustellenMitBedarf, zeitGrappen, wohnzone,
  sitzplaetze, SITZE_STANDARD, planVorschlaege,
} from "../modules/fahrgemeinschaft/logic.js";

// Lundi 03.08.2026. Trois habitants de 67655 Kaiserslautern, un de 76131
// Karlsruhe, tous sur le même chantier à 06:00 — sauf un qui part à 09:30.
const LUNDI = "2026-08-03";

const MITARBEITER = [
  { id: "ma-dan", name: "Enno Sandmark", start: "Hauptstr. 3, 67655 Kaiserslautern" },
  { id: "ma-ted", name: "Linus Tannreich", start: "Mainzer Str. 12, 67655 Kaiserslautern" },
  { id: "ma-ber", name: "Joris Fernbach", start: "Pirmasenser Str. 8, 67657 Kaiserslautern" },
  { id: "ma-fra", name: "Arvid Brachfeld", start: "Kaiserstr. 40, 76131 Karlsruhe" },
  { id: "ma-ohne", name: "Ohne Adresse", start: "" },
];

// La forme EXACTE que le Fuhrpark ecrit : mitarbeiterId + von, bis nullable.
// Les fixtures disaient `{maId, fahrzeugId}` — une forme que l'app ne produit
// JAMAIS. Elles passaient donc au vert sur une fiction, et c'est ce qui a laisse
// passer JOSAN-P1-012.
const ZUORDNUNG = (mitarbeiterId, fahrzeugId, von = "2026-01-01", bis = null) =>
  ({ id: "z-" + mitarbeiterId + "-" + fahrzeugId, mitarbeiterId, fahrzeugId, von, bis });

const FAHRZEUGE = [
  { id: "fz-caddy", kennzeichen: "GG-JS 214", typ: "auto", status: "verfuegbar", tuevBis: "2027-06-01" },
  { id: "fz-bus", kennzeichen: "GG-JS 88", typ: "bus", status: "verfuegbar", tuevBis: "2027-06-01" },
  { id: "fz-kaputt", kennzeichen: "GG-JS 152", typ: "auto", status: "werkstatt", tuevBis: "2027-06-01" },
];

/** Une semaine avec UN chantier le lundi et les personnes qu'on lui donne.
 *  `leute` : [{name, von, bis, baustelle?}] */
function woche(leute, baustelle = "Kaiserslautern Hbf") {
  const days = Array.from({ length: 7 }, () => ({ uhrzeit: "", kunde: "", anr: "", status: "" }));
  const titles = Array.from({ length: 7 }, () => "");
  const pers = leute.map((l) => ({
    perDay: Array.from({ length: 7 }, (_, d) => (d === 0
      ? { gemeldet: l.name, abgerechnet: "", funktion: "100 SI" }
      : { gemeldet: "", abgerechnet: "", funktion: "" })),
  }));
  // Une seule case jour : l'heure du bloc. Pour des heures DIFFÉRENTES il faut
  // des blocs distincts — c'est ainsi que l'app modélise deux départs.
  const blocks = [];
  for (const l of leute) {
    const d0 = days.map((x) => ({ ...x }));
    d0[0] = { uhrzeit: l.von + "-" + (l.bis || "15:00"), kunde: "InfraGo", anr: "A-1", status: "" };
    const t0 = [...titles]; t0[0] = l.baustelle || baustelle;
    blocks.push({ titles: t0, days: d0, mat: [],
      pers: [{ perDay: Array.from({ length: 7 }, (_, d) => (d === 0
        ? { gemeldet: l.name, abgerechnet: "", funktion: "100 SI" }
        : { gemeldet: "", abgerechnet: "", funktion: "" })) }] });
  }
  void pers;
  return { weeks: [{ tag: "KW32", monday: new Date(LUNDI + "T00:00:00").toISOString(), blocks }] };
}

// AUDIT G04 — règle 7 : personne ne conduit sans permis VALIDE le jour du
// trajet. Ces essais parlent de voitures, pas de permis : tout le monde a
// donc le sien, sauf là où le test s'intéresse justement au permis.
const SCHEINE = Object.fromEntries(MITARBEITER.map((m, i) =>
  [m.id, { nummer: "FS-" + i, gueltigBis: "2033-12-31" }]));

const BASE = {
  mitarbeiter: MITARBEITER, fahrzeuge: FAHRZEUGE, datumIso: LUNDI,
  baustelle: "Kaiserslautern Hbf", fuehrerscheine: SCHEINE,
};

describe("① on interroge une BAUSTELLE, pas un jour entier", () => {
  const data = woche([
    { name: "Enno Sandmark", von: "06:00" },
    { name: "Linus Tannreich", von: "06:00" },
    { name: "Arvid Brachfeld", von: "06:00", baustelle: "Karlsruhe Gbf" },
  ]);

  it("la recommandation ne parle QUE du chantier demandé", () => {
    const r = fahrgemeinschaftEmpfehlung({ ...BASE, weeks: data.weeks });
    expect(r.baustelle).toBe("Kaiserslautern Hbf");
    const noms = r.vorschlaege.flatMap((v) => v.mitglieder.map((m) => m.name));
    expect(noms).toContain("Enno Sandmark");
    expect(noms, "celui de Karlsruhe travaille ailleurs").not.toContain("Arvid Brachfeld");
  });

  it("un autre chantier donne une autre réponse — c'est bien une question par chantier", () => {
    const r = fahrgemeinschaftEmpfehlung({ ...BASE, weeks: data.weeks, baustelle: "Karlsruhe Gbf" });
    expect(r.baustelle).toBe("Karlsruhe Gbf");
    expect(r.vorschlaege, "il y est seul : rien à recommander").toEqual([]);
    expect(r.alleine.map((x) => x.name)).toEqual(["Arvid Brachfeld"]);
  });

  it("l'écran sait quels chantiers valent la question", () => {
    const liste = baustellenMitBedarf({ weeks: data.weeks, datumIso: LUNDI });
    expect(liste).toEqual([{ baustelle: "Kaiserslautern Hbf", anzahl: 2 }]);
  });
});

describe("② on groupe par LIEU D'HABITATION — c'est cela, covoiturer", () => {
  it("deux voisins de la même PLZ forment une proposition ; l'éloigné reste seul", () => {
    const data = woche([
      { name: "Enno Sandmark", von: "06:00" },   // 67655
      { name: "Linus Tannreich", von: "06:00" },      // 67655
      { name: "Arvid Brachfeld", von: "06:00" },       // 76131 — même chantier, loin de chez eux
    ]);
    const r = fahrgemeinschaftEmpfehlung({ ...BASE, weeks: data.weeks });
    expect(r.vorschlaege).toHaveLength(1);
    expect(r.vorschlaege[0].mitglieder.map((m) => m.name).sort())
      .toEqual(["Enno Sandmark", "Linus Tannreich"]);
    expect(r.vorschlaege[0].zone.label).toBe("67655");
    expect(r.vorschlaege[0].zone.stufe).toBe("nah");
    expect(r.alleine.map((x) => x.name),
      "l'ancien code l'aurait mis dans le même groupe : même chantier, même heure")
      .toEqual(["Arvid Brachfeld"]);
  });

  it("deux isolés de la même RÉGION se rejoignent plutôt que de partir chacun", () => {
    const data = woche([
      { name: "Enno Sandmark", von: "06:00" },   // 67655
      { name: "Joris Fernbach", von: "06:00" },  // 67657 — même région 67
    ]);
    const r = fahrgemeinschaftEmpfehlung({ ...BASE, weeks: data.weeks });
    expect(r.vorschlaege).toHaveLength(1);
    expect(r.vorschlaege[0].zone.stufe).toBe("mittel");
    expect(r.vorschlaege[0].mitglieder).toHaveLength(2);
  });

  it("l'ancien code, lui, mélangeait les habitations — la preuve du reproche", () => {
    const data = woche([
      { name: "Enno Sandmark", von: "06:00" },
      { name: "Arvid Brachfeld", von: "06:00" },   // habite à 200 km de Dorian
    ]);
    const alt = planVorschlaege({ weeks: data.weeks, datumIso: LUNDI, mitarbeiter: MITARBEITER });
    expect(alt.length, "il proposait quand même de les mettre ensemble").toBe(1);
    expect(alt[0].mitglieder).toHaveLength(2);
    // …et le nouveau ne le fait pas.
    const neu = fahrgemeinschaftEmpfehlung({ ...BASE, weeks: data.weeks });
    expect(neu.vorschlaege).toEqual([]);
  });
});

describe("③ la fenêtre d'heure ne s'enchaîne plus de proche en proche", () => {
  it("05:00 · 06:00 · 07:00 · 08:00 ne forment PAS un seul départ", () => {
    const m = (h) => ({ min: h * 60, name: "p" + h });
    const grappes = zeitGrappen([m(5), m(6), m(7), m(8)], 60);
    expect(grappes.map((g) => g.length),
      "l'ancien chaînage donnait [4] — trois heures d'amplitude").toEqual([2, 2]);
  });

  it("l'amplitude se mesure depuis le PREMIER de la grappe", () => {
    const m = (min, name) => ({ min, name });
    const g = zeitGrappen([m(360, "a"), m(400, "b"), m(420, "c"), m(430, "d")], 60);
    expect(g[0].map((x) => x.name)).toEqual(["a", "b", "c"]);   // 6:00 → 7:00 inclus
    expect(g[1].map((x) => x.name)).toEqual(["d"]);             // 7:10 ouvre une grappe
  });

  it("sur le terrain : deux voisins à 06:00 et 09:30 ne covoiturent pas", () => {
    const data = woche([
      { name: "Enno Sandmark", von: "06:00" },
      { name: "Linus Tannreich", von: "09:30" },
    ]);
    const r = fahrgemeinschaftEmpfehlung({ ...BASE, weeks: data.weeks });
    expect(r.vorschlaege).toEqual([]);
    expect(r.alleine).toHaveLength(2);
  });
});

describe("④ une Fahrt déjà créée ne fait plus disparaître les autres", () => {
  it("celui qui roule déjà sort du lot ; les autres restent recommandés", () => {
    const data = woche([
      { name: "Enno Sandmark", von: "06:00" },
      { name: "Linus Tannreich", von: "06:00" },
      { name: "Joris Fernbach", von: "06:00" },
    ]);
    const fahrten = [{ datum: LUNDI, baustelle: "Kaiserslautern Hbf",
      fahrerId: "ma-dan", fahrerName: "Enno Sandmark", mitfahrer: [] }];
    const r = fahrgemeinschaftEmpfehlung({ ...BASE, weeks: data.weeks, fahrten });
    expect(r.bereitsUnterwegs.map((x) => x.name)).toEqual(["Enno Sandmark"]);
    expect(r.vorschlaege, "l'ancien code rendait [] pour tout le monde").toHaveLength(1);
    expect(r.vorschlaege[0].mitglieder.map((m) => m.name).sort())
      .toEqual(["Joris Fernbach", "Linus Tannreich"]);
  });

  it("un passager déjà embarqué compte aussi comme parti", () => {
    const data = woche([
      { name: "Enno Sandmark", von: "06:00" },
      { name: "Linus Tannreich", von: "06:00" },
    ]);
    const fahrten = [{ datum: LUNDI, baustelle: "X", fahrerId: "autre",
      mitfahrer: [{ maId: "ma-ted", name: "Linus Tannreich" }] }];
    const r = fahrgemeinschaftEmpfehlung({ ...BASE, weeks: data.weeks, fahrten });
    expect(r.bereitsUnterwegs.map((x) => x.name)).toEqual(["Linus Tannreich"]);
    expect(r.vorschlaege).toEqual([]);
  });
});

describe("qui conduit, avec quelle voiture, et ce que ça économise", () => {
  const data = woche([
    { name: "Enno Sandmark", von: "06:00" },
    { name: "Linus Tannreich", von: "06:00" },
  ]);

  it("une voiture de service attribuée fait de son détenteur un conducteur", () => {
    const r = fahrgemeinschaftEmpfehlung({ ...BASE, weeks: data.weeks,
      zuordnungen: [ZUORDNUNG("ma-dan", "fz-caddy")] });
    const v = r.vorschlaege[0];
    expect(v.fahrerKandidaten).toHaveLength(1);
    expect(v.fahrerKandidaten[0]).toMatchObject({ name: "Enno Sandmark", art: "dienst", kennzeichen: "GG-JS 214" });
    expect(v.einsparung, "deux personnes, une voiture : une d'économisée").toBe(1);
    expect(v.reichtPlatz).toBe(true);
  });

  it("la voiture privée compte aussi — le Führerschein le dit", () => {
    const r = fahrgemeinschaftEmpfehlung({ ...BASE, weeks: data.weeks,
      fuehrerscheine: { ...SCHEINE, "ma-ted": { ...SCHEINE["ma-ted"], privatAuto: true } } });
    expect(r.vorschlaege[0].fahrerKandidaten[0]).toMatchObject({ art: "privat", fahrzeugId: "privat" });
  });

  it("permis PÉRIMÉ le jour du trajet : la voiture privée ne suffit pas (règle 7)", () => {
    // AUDIT G04 — le permis expire l'AVANT-VEILLE du trajet. L'app jugeait
    // au jour d'aujourd'hui : elle laissait donc partir. Elle juge désormais
    // au jour où la voiture roule.
    const veille = new Date(new Date(LUNDI + "T00:00:00").getTime() - 2 * 86400000)
      .toISOString().slice(0, 10);
    const r = fahrgemeinschaftEmpfehlung({ ...BASE, weeks: data.weeks,
      fuehrerscheine: { ...SCHEINE,
        "ma-ted": { nummer: "FS-1", gueltigBis: veille, privatAuto: true } } });
    const k = r.vorschlaege[0].fahrerKandidaten.find((f) => f.name === "Linus Tannreich");
    expect(k.gesperrt, "le motif est nommé, le candidat reste visible").toMatch(/abgelaufen/);
  });

  it("une voiture au garage ne compte pas comme conducteur utilisable", () => {
    const r = fahrgemeinschaftEmpfehlung({ ...BASE, weeks: data.weeks,
      zuordnungen: [ZUORDNUNG("ma-dan", "fz-kaputt")] });
    const v = r.vorschlaege[0];
    expect(v.fahrerKandidaten[0].gesperrt).toMatch(/Werkstatt/);
    expect(v.einsparung, "aucune voiture utilisable : rien d'économisé").toBe(0);
    expect(v.hinweis).toMatch(/gesperrt/);
  });

  it("personne n'a de voiture : on le DIT, on ne masque pas le groupe", () => {
    const r = fahrgemeinschaftEmpfehlung({ ...BASE, weeks: data.weeks });
    expect(r.vorschlaege).toHaveLength(1);
    expect(r.vorschlaege[0].hinweis).toMatch(/niemand in dieser Gruppe hat ein Auto/);
  });

  it("plus de monde que de places : un second véhicule est annoncé", () => {
    const gros = woche([
      { name: "Enno Sandmark", von: "06:00" }, { name: "Linus Tannreich", von: "06:00" },
      { name: "P3", von: "06:00" }, { name: "P4", von: "06:00" },
      { name: "P5", von: "06:00" }, { name: "P6", von: "06:00" },
    ]);
    const ma = [...MITARBEITER, ...["P3", "P4", "P5", "P6"].map((n) => (
      { id: "id-" + n, name: n, start: "Weg 1, 67655 Kaiserslautern" }))];
    const r = fahrgemeinschaftEmpfehlung({ ...BASE, weeks: gros.weeks, mitarbeiter: ma,
      zuordnungen: [ZUORDNUNG("ma-dan", "fz-caddy")] });   // 4 places passagers
    const v = r.vorschlaege[0];
    expect(v.mitglieder).toHaveLength(6);
    expect(v.reichtPlatz).toBe(false);
    expect(v.autosMit, "1 conducteur + 4 passagers, il reste 1 personne").toBe(2);
    expect(v.hinweis).toMatch(/zweites Auto/);
  });
});

describe("personne n'est escamoté", () => {
  it("sans adresse, la personne est rendue à part avec son motif", () => {
    const data = woche([
      { name: "Enno Sandmark", von: "06:00" },
      { name: "Linus Tannreich", von: "06:00" },
      { name: "Ohne Adresse", von: "06:00" },
    ]);
    const r = fahrgemeinschaftEmpfehlung({ ...BASE, weeks: data.weeks });
    expect(r.ohneAdresse.map((x) => x.name)).toEqual(["Ohne Adresse"]);
    expect(r.ohneAdresse[0].grund).toMatch(/keine Wohnadresse/);
    expect(r.vorschlaege[0].mitglieder).toHaveLength(2);
  });

  it("une Schicht stornierte ne compte pas", () => {
    const data = woche([
      { name: "Enno Sandmark", von: "06:00" },
      { name: "Linus Tannreich", von: "06:00" },
    ]);
    data.weeks[0].blocks[1].days[0].status = "Storniert";
    const r = fahrgemeinschaftEmpfehlung({ ...BASE, weeks: data.weeks });
    expect(r.vorschlaege).toEqual([]);
  });

  it("données absentes : aucune exception, aucune recommandation inventée", () => {
    expect(fahrgemeinschaftEmpfehlung({}).vorschlaege).toEqual([]);
    expect(fahrgemeinschaftEmpfehlung({ datumIso: LUNDI }).vorschlaege).toEqual([]);
    expect(fahrgemeinschaftEmpfehlung({ ...BASE, weeks: [] }).vorschlaege).toEqual([]);
    expect(baustellenMitBedarf({})).toEqual([]);
  });
});

describe("les petites règles nommées", () => {
  it("la zone d'habitation vient de la PLZ, sinon de la ville", () => {
    expect(wohnzone("Hauptstr. 3, 67655 Kaiserslautern")).toMatchObject({ label: "67655", region: "67" });
    expect(wohnzone("")).toBeNull();
  });

  it("les places sont un ordre de grandeur par type, et la fiche prime", () => {
    expect(sitzplaetze({ typ: "auto" })).toBe(SITZE_STANDARD.auto);
    expect(sitzplaetze({ typ: "bus" })).toBe(SITZE_STANDARD.bus);
    expect(sitzplaetze({ typ: "auto", sitze: 6 }), "la fiche l'emporte").toBe(6);
    expect(sitzplaetze({}), "type inconnu : on retombe sur la voiture").toBe(SITZE_STANDARD.auto);
  });
});
