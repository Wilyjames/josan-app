// Banc du lecteur lesen/liste.js (FENÊTRE P · H6, clé planspiel:liste_1218).
import { describe, it, expect } from "vitest";
import { ablaufInnenZiel, ABLAUF_INNEN_SCHALTER, lesenListe, kwLage, sortiere, filtere, arbeitsStand, listeAn, LISTE_SCHALTER, NUR_LISTE, SIMULATION_SATZ } from "../liste.js";
import { lesenSignale } from "../signale.js";
import { lesenAblaeufe } from "../ablaeufe.js";
import Z from "../innen/zuordnung.gen.json";
import { KATALOG_1217 } from "../katalog1217.js";

const ELEMENTE = Object.keys(Z.elemente || Z);
const BAU = {
  standard: "2026-12-14",
  wochen: [
    { montag: "2026-12-07", kw: "50", gelesen: true, mit: [], ohne: [], ohneName: null },
    { montag: "2026-12-14", kw: "51", gelesen: true,
      mit: [
        { id: "bau.nord", name: "Nordbahnhof", schichten: 3, stunden: 24.5, projekt: { text: "Projekt: Testprojekt" }, zustand: { art: "offen", zeichen: "!", wort: "1 Schicht nicht bestätigt" },
          leute: [{ name: "Test Person A" }, { name: "Test Person B" }] },
        { id: "bau.ahorn", name: "Ahornweg", schichten: 1, stunden: 8, projekt: { text: "ohne Projekt" }, zustand: { art: "ok", zeichen: "✓", wort: "alle Schichten bestätigt" }, leute: null },
      ],
      ohne: [{ id: "bau.zeder", name: "Zederstraße", zuletzt: "50", naechste: null, projekt: { text: "ohne Projekt" } }],
      ohneName: { schichten: 2 } },
  ],
};
const quellen = (mehr = {}) => ({
  baustellen: BAU,
  ablaeufe: lesenAblaeufe({}, { profil: null, heute: "2026-12-18" }),
  signale: lesenSignale({}, { profil: "chefin", heute: "2026-12-18" }),
  elemente: ELEMENTE,
  ...mehr,
});

describe("lesenListe — les mêmes éléments que la ville", () => {
  it("Baustellen de la KW montrée (standard), Abläufe et Signale ; chaque ligne a son art", () => {
    const r = lesenListe(quellen(), { profil: "chefin", heute: "2026-12-18" });
    expect(r.stand).toBe("ok");
    expect(r.kw).toBe("51");
    expect(r.zahl.baustelle).toBe(4);
    expect(r.zahl.ablauf).toBeGreaterThan(10);
    expect(r.zahl.signal).toBeGreaterThan(10);
    expect(r.nichtGelesen).toEqual([]);
    expect(r.zeilen.map((z) => z.art).filter((a, i, l) => l.indexOf(a) === i)).toEqual(["baustelle", "ablauf", "signal"]);
  });
  it("une autre KW : celle passée par l'hôte", () => {
    const r = lesenListe(quellen({ kw: "2026-12-07" }), { profil: "chefin" });
    expect(r.kw).toBe("50");
    expect(r.zahl.baustelle).toBe(0);
  });
  it("Baustelle : icône + mot, Std. jamais h, « ohne Name » et sans Schicht", () => {
    const z = lesenListe(quellen(), { profil: "chefin" }).zeilen.filter((x) => x.art === "baustelle");
    const nord = z.find((x) => x.id === "bau.nord");
    expect(nord).toMatchObject({ ziel: "bau.nord", zustand: "offen", zeichen: "!", wort: "1 Schicht nicht bestätigt" });
    expect(nord.text).toBe("3 Schichten · 24,5 Std. · Projekt: Testprojekt");
    expect(z.find((x) => x.id === "bau.ohne-name").text).toBe("2 Schichten ohne Baustelle");
    expect(z.find((x) => x.id === "bau.zeder")).toMatchObject({ zustand: "ohne", zeichen: "○", text: "zuletzt KW 50 · ohne Projekt" });
    expect(JSON.stringify(z)).not.toMatch(/\d\s?h\b/);
  });
  it("les noms selon namenRegel : bureau voit les noms ; Mitarbeiter seulement « Du » ; autre profil aucun", () => {
    const wer = (profil, selbst) => lesenListe(quellen({ selbst }), { profil }).zeilen.find((x) => x.id === "bau.nord").wer;
    expect(wer("chefin")).toEqual(["Test Person A", "Test Person B"]);
    expect(wer("mitarbeiter", "Test Person B")).toEqual(["Du"]);
    expect(wer("mitarbeiter")).toBeUndefined();
    expect(wer("gast")).toBeUndefined();
  });
  it("Signale → sig.<typ>, événements → ev.<bild> : les ids de la ville ; chacun ouvre son intérieur", () => {
    const z = lesenListe(quellen(), { profil: "chefin" }).zeilen.filter((x) => x.art === "signal");
    for (const x of z) expect(ELEMENTE, x.id).toContain(x.ziel);
    expect(z.find((x) => x.id === "ereignis:krankmeldung").ziel).toBe("ev.krank");
  });
  it("les signaux de la paie : « Lohn: manuell », jamais un état réglable", () => {
    const z = lesenListe(quellen(), { profil: "chefin" }).zeilen.filter((x) => /lohn_|monat_nicht|abwesenheit_offen/.test(x.id));
    expect(z.length).toBeGreaterThan(0);
    for (const x of z) expect(x).toMatchObject({ zustand: "geschuetzt", wort: "Lohn: manuell" });
  });
  it("Abläufe : un id de la ville (abl.*) ouvre l'intérieur ; sinon « nur in der Liste », rien d'inventé", () => {
    const z = lesenListe(quellen(), { profil: "chefin" }).zeilen.filter((x) => x.art === "ablauf");
    const mit = z.filter((x) => x.ziel), ohne = z.filter((x) => !x.ziel);
    for (const x of mit) expect(ELEMENTE).toContain(x.ziel);
    for (const x of ohne) expect(x.hinweis).toBe(NUR_LISTE);
    expect(mit.length + ohne.length).toBe(z.length);
  });
  it("ablaufInnen(id) (PLANSPIEL-2) : la ligne passe à un intérieur par son id ; null ou erreur = « nur in der Liste »", () => {
    const ohne = lesenListe(quellen({ elemente: [] }), { profil: "chefin" }).zeilen.filter((x) => x.art === "ablauf");
    expect(ohne.every((x) => x.ziel === null)).toBe(true);
    const mit = lesenListe(quellen({ elemente: [], ablaufInnen: (id) => `ablauf.${id}` }), { profil: "chefin" }).zeilen.filter((x) => x.art === "ablauf");
    expect(mit.every((x) => x.ziel === `ablauf.${x.id.slice(7)}` && !x.hinweis)).toBe(true);
    const kaputt = lesenListe(quellen({ elemente: [], ablaufInnen: () => { throw new Error("x"); } }), { profil: "chefin" }).zeilen.filter((x) => x.art === "ablauf");
    expect(kaputt.every((x) => x.ziel === null && x.hinweis === NUR_LISTE)).toBe(true);
  });
  it("rien fourni : « nicht gelesen » par catégorie, jamais 0", () => {
    const r = lesenListe({}, { profil: "chefin" });
    expect(r.stand).toBe("nicht_gelesen");
    expect(r.zahl).toEqual({ baustelle: null, ablauf: null, signal: null });
    expect(r.nichtGelesen.map((x) => x.satz)).toEqual(["Baustelle: nicht gelesen", "Ablauf: nicht gelesen", "Signal: nicht gelesen"]);
    const w = lesenListe({ baustellen: { standard: "2026-12-14", wochen: [{ montag: "2026-12-14", gelesen: false }] } });
    expect(w.zahl.baustelle).toBeNull();
  });
  it("ne modifie pas ses entrées", () => {
    const q = quellen(); const avant = JSON.stringify(q.baustellen);
    lesenListe(q, { profil: "chefin" });
    expect(JSON.stringify(q.baustellen)).toBe(avant);
  });
});

describe("les mots d'une ligne", () => {
  const Q = { ablaeufe: { eintraege: [
    { art: "ablauf", id: "a1", name: "Ganz Lohn", von: 2, geschuetzt: true, schritte: [] },
    { art: "ablauf", id: "a2", name: "Teils", von: 3, schritte: [{ nr: 1 }, { nr: 2, geschuetzt: true }, { nr: 3 }] },
    { art: "ablauf", id: "a3", name: "Frei", von: 4, schritte: [] },
  ] }, signale: { eintraege: [{ art: "signal", id: "bestand_niedrig", name: "bestand_niedrig", an: [], anzahl: 0 }, { art: "signal", id: "ln_fehlt", name: "ln_fehlt", an: null }] } };
  it("un Ablauf entier de la paie : « Lohn: manuell » ; quelques pas protégés : l'Ablauf reste un Ablauf ; le nombre de pas une seule fois", () => {
    const z = Object.fromEntries(lesenListe(Q, { profil: "chefin" }).zeilen.map((x) => [x.id, x]));
    expect(z["ablauf:a1"]).toMatchObject({ zustand: "geschuetzt", wort: "Lohn: manuell", text: "2 Schritte" });
    expect(z["ablauf:a2"]).toMatchObject({ zustand: "katalog", wort: "3 Schritte", text: "Geschützte Schritte bleiben manuell" });
    expect(z["ablauf:a3"]).toMatchObject({ wort: "4 Schritte", text: "" });
  });
  it("un signal sans nom propre : le nom de la ville (PL.info), sinon l'id lisible", () => {
    const z = lesenListe({ ...Q, namen: (id) => (id === "sig.bestand_niedrig" ? "Bestand niedrig" : null) }, { profil: "chefin" }).zeilen;
    expect(z.find((x) => x.id === "signal:bestand_niedrig").titel).toBe("Bestand niedrig");
    expect(z.find((x) => x.id === "signal:ln_fehlt").titel).toBe("Ln fehlt");
    const k = lesenListe({ ...Q, namen: () => { throw new Error("x"); } }, { profil: "chefin" }).zeilen;
    expect(k.find((x) => x.id === "signal:bestand_niedrig").titel).toBe("Bestand niedrig");
  });
});

describe("sortiere / filtere", () => {
  const z = lesenListe(quellen(), { profil: "chefin" }).zeilen;
  it("par nom, par état (ce qui demande un geste d'abord), par art", () => {
    const n = sortiere(z, "name").map((x) => x.titel);
    expect(n).toEqual([...n].sort((a, b) => a.localeCompare(b, "de", { sensitivity: "base" })));
    expect(sortiere(z, "zustand")[0].zustand).toBe("offen");
    expect(sortiere(z, "art")[0].art).toBe("baustelle");
    expect(sortiere(z, "inconnu").length).toBe(z.length);
  });
  it("filtre par art et par texte, sans casse", () => {
    expect(filtere(z, { art: "baustelle" }).length).toBe(4);
    expect(filtere(z, { suche: "nordbahn" }).map((x) => x.id)).toEqual(["bau.nord"]);
    expect(filtere(z, { suche: "test person a" }).map((x) => x.id)).toEqual(["bau.nord"]);
    expect(filtere(z, { art: "x" }).length).toBe(z.length);
  });
});

describe("arbeitsStand — le bandeau Echt / Simulation", () => {
  it("Echt, avec l'heure de lecture ou « nicht gelesen »", () => {
    expect(arbeitsStand({ modus: "echt", stand: "22:40" })).toMatchObject({ art: "echt", wort: "Echt", satz: "Echte Daten · Stand 22:40" });
    expect(arbeitsStand({ modus: "echt" }).satz).toBe("Echte Daten · Stand: nicht gelesen");
  });
  it("Was wäre, Probe, Spiel : la phrase du bandeau de Mein Zwilling", () => {
    for (const m of ["simulation", "probe", "spiel"]) expect(arbeitsStand({ modus: m })).toMatchObject({ art: "simulation", satz: SIMULATION_SATZ });
    expect(SIMULATION_SATZ).toBe("Simulation · keine Änderungen am Einsatzplan");
  });
  it("inconnu : jamais « Echt » par défaut", () => {
    expect(arbeitsStand({}).art).toBe("nicht_gelesen");
    expect(arbeitsStand().satz).toBe("Echt oder Simulation: nicht gelesen");
  });
});

describe("la clé", () => {
  it("seul true allume ; erreur = AUS", () => {
    expect(LISTE_SCHALTER).toBe("planspiel:liste_1218");
    expect(listeAn((k) => k === LISTE_SCHALTER)).toBe(true);
    expect(listeAn(() => "an")).toBe(false);
    expect(listeAn(() => { throw new Error("x"); })).toBe(false);
    expect(listeAn(null)).toBe(false);
  });
});

// ---- LA LISTE SUIT LA KW (curseur de la ville) : passée = lu, courante, future = plan ; rien n'est relu ----------------------
describe("la KW du curseur : passée, courante, future", () => {
  const HEUTE = "2026-12-18";   // KW 51
  const WOCHEN = { standard: "2026-12-14", wochen: [
    { montag: "2026-12-07", kw: "50", gelesen: true, mit: [{ id: "bau.alt", name: "Altweg", schichten: 2, stunden: 16, projekt: { text: "ohne Projekt" }, zustand: { art: "ok", zeichen: "✓", wort: "alle Schichten bestätigt" }, leute: null }], ohne: [], ohneName: null },
    { montag: "2026-12-14", kw: "51", gelesen: true, mit: [{ id: "bau.jetzt", name: "Jetztweg", schichten: 1, stunden: 8, projekt: { text: "ohne Projekt" }, zustand: { art: "offen", zeichen: "!", wort: "1 Schicht nicht bestätigt" }, leute: null }], ohne: [], ohneName: null },
    { montag: "2026-12-21", kw: "52", gelesen: true, mit: [{ id: "bau.neu", name: "Neuweg", schichten: 3, stunden: 24, projekt: { text: "ohne Projekt" }, zustand: { art: "offen", zeichen: "!", wort: "3 Schichten nicht bestätigt" }, leute: null }], ohne: [], ohneName: null },
    { montag: "2026-12-28", kw: "53", gelesen: false },
  ] };
  const k = (id, frist) => ({ kette: { id, kette: "funktion_folge", kontext: { folge: { modell: { id: "a_test", name: "Test-Ablauf A" }, schritte: [{ nr: 1, titel: "Erfassen", profil: "teamleiter" }, { nr: 2, titel: "Prüfen", profil: "chefin" }] } } },
    lage: [{ nr: 1, stand: "erledigt" }, { nr: 2, stand: "offen", titel: "Prüfen", aufgabe: { deadline: frist } }] });
  const DOSSIERS = { ketten: [k("k1", "2026-12-09"), k("k2", "2026-12-16"), k("k3", "2026-12-17"), k("k4", "2026-12-22")] };
  const STARTS = { starts: [{ art: "planaenderung", am: "2026-12-16T09:00:00Z", gestartet: true }, { art: "planaenderung", am: "2026-12-08T09:00:00Z", gestartet: true },
    { art: "neuer_auftrag", am: "2026-12-13T23:30:00Z", gestartet: true } /* dimanche 00:30 à Berlin = KW 51 */] };
  const Q = (kw) => ({ baustellen: WOCHEN, kw,
    ablaeufe: { eintraege: [{ art: "ablauf", id: "a_test", name: "Test-Ablauf A", von: 2, schritte: [] }, { art: "ablauf", id: "a_lohn", name: "Lohnlauf", von: 3, geschuetzt: true, schritte: [] }] },
    signale: { eintraege: [{ art: "signal", id: "aufgabe_blockiert", name: "Aufgabe blockiert", an: ["chefin"], anzahl: 1 },
      { art: "ereignis", id: "planaenderung", fakt: "planaenderung", bild: "planaenderung", name: "Planänderung", an: ["chefin"], anzahl: 1 },
      { art: "ereignis", id: "neuer_auftrag", fakt: "neuer_auftrag", bild: "auftrag", name: "Neuer Auftrag", an: ["chefin"], anzahl: 1 }] },
    dossiers: DOSSIERS, ereignisStarts: STARTS });
  const zeile = (r, id) => r.zeilen.find((z) => z.id === id);

  it("kwLage : la KW du curseur, sinon la semaine de départ ; passée / courante / future d'après heute", () => {
    expect(kwLage(Q("2026-12-07"), HEUTE)).toMatchObject({ montag: "2026-12-07", kw: "50", zeit: "vergangen" });
    expect(kwLage(Q(null), HEUTE)).toMatchObject({ montag: "2026-12-14", kw: "51", zeit: "aktuell" });
    expect(kwLage(Q("2026-12-21"), HEUTE)).toMatchObject({ kw: "52", zeit: "zukunft" });
    expect(kwLage(Q("2026-12-21"), null).zeit).toBeNull();
    expect(kwLage(Q(null), HEUTE).wochen.map((w) => w.kw)).toEqual(["50", "51", "52", "53"]);
    expect(kwLage({}, HEUTE)).toMatchObject({ montag: null, kw: null, wochen: [] });
  });
  it("KW passée : les Baustellen lues de cette KW ; Fristen verpasst encore ouvertes ; l'erledigt « nicht gelesen » ; starts lus", () => {
    const r = lesenListe(Q("2026-12-07"), { profil: "chefin", heute: HEUTE });
    expect(r).toMatchObject({ kw: "50", zeit: "vergangen" });
    expect(r.zeilen.filter((z) => z.art === "baustelle").map((z) => z.id)).toEqual(["bau.alt"]);
    expect(zeile(r, "ablauf:a_test")).toMatchObject({ zustand: "offen", kwZahl: 1, kwWort: "KW 50: 1 Frist verpasst, noch offen · Erledigtes: nicht gelesen" });
    expect(zeile(r, "ereignis:planaenderung")).toMatchObject({ kwZahl: 1, kwWort: "KW 50: 1 Start" });
    expect(zeile(r, "ereignis:neuer_auftrag").kwWort).toBe("KW 50: kein Start");
  });
  it("KW courante : Fristen ouvertes et dossiers en cours ; l'heure de Berlin range un start de dimanche soir", () => {
    const r = lesenListe(Q("2026-12-14"), { profil: "chefin", heute: HEUTE });
    expect(r.zeilen.filter((z) => z.art === "baustelle").map((z) => z.id)).toEqual(["bau.jetzt"]);
    expect(zeile(r, "ablauf:a_test")).toMatchObject({ zustand: "offen", kwWort: "KW 51: 2 offene Fristen · 4 laufen" });
    expect(zeile(r, "ereignis:planaenderung").kwWort).toBe("KW 51: 1 Start");
    expect(zeile(r, "ereignis:neuer_auftrag").kwWort).toBe("KW 51: 1 Start");
    expect(zeile(r, "signal:aufgabe_blockiert").kwWort).toBe("KW 51: Auftreten nicht gelesen");
  });
  it("KW future : le plan des Baustellen ; Fristen geplant ; un événement n'est pas encore arrivé", () => {
    const r = lesenListe(Q("2026-12-21"), { profil: "chefin", heute: HEUTE });
    expect(r.zeilen.filter((z) => z.art === "baustelle").map((z) => z.id)).toEqual(["bau.neu"]);
    expect(zeile(r, "ablauf:a_test")).toMatchObject({ zustand: "katalog", kwWort: "KW 52: 1 Frist geplant" });
    expect(zeile(r, "ereignis:planaenderung")).toMatchObject({ kwZahl: null, kwWort: "KW 52: noch nicht geschehen" });
  });
  it("KW non lue (53) : Baustellen « nicht gelesen », jamais 0", () => {
    const r = lesenListe(Q("2026-12-28"), { profil: "chefin", heute: HEUTE });
    expect(r.kw).toBe("53");
    expect(r.zahl.baustelle).toBeNull();
    expect(r.nichtGelesen.map((x) => x.art)).toEqual(["baustelle"]);
  });
  it("la paie : « Lohn: manuell », aucun compte ; dossiers ou starts non lus : « nicht gelesen »", () => {
    const r = lesenListe({ ...Q("2026-12-14"), dossiers: null, ereignisStarts: { fehler: true } }, { profil: "chefin", heute: HEUTE });
    expect(zeile(r, "ablauf:a_lohn")).toMatchObject({ kwWort: "KW 51: Lohn: manuell", kwZahl: null });
    expect(zeile(r, "ablauf:a_test")).toMatchObject({ kwWort: "KW 51: nicht gelesen", kwZahl: null, zustand: "katalog" });
    expect(zeile(r, "ereignis:planaenderung").kwWort).toBe("KW 51: Starts nicht gelesen");
  });
  it("les 50 derniers starts : une KW plus ancienne que le plus ancien lu = « nicht gelesen »", () => {
    const viele = { starts: Array.from({ length: 50 }, (_, i) => ({ art: "planaenderung", am: `2026-12-${String(15 + (i % 3)).padStart(2, "0")}T08:00:00Z` })) };
    const r = lesenListe({ ...Q("2026-12-07"), ereignisStarts: viele }, { profil: "chefin", heute: HEUTE });
    expect(zeile(r, "ereignis:planaenderung")).toMatchObject({ kwZahl: null, kwWort: "KW 50: Starts nicht gelesen (älter als die letzten 50)" });
    expect(zeile(lesenListe({ ...Q("2026-12-14"), ereignisStarts: viele }, { profil: "chefin", heute: HEUTE }), "ereignis:planaenderung").kwZahl).toBeNull();
    const gedeckt = { starts: [...viele.starts.slice(1), { art: "planaenderung", am: "2026-12-10T08:00:00Z" }] };
    expect(zeile(lesenListe({ ...Q("2026-12-14"), ereignisStarts: gedeckt }, { profil: "chefin", heute: HEUTE }), "ereignis:planaenderung")).toMatchObject({ kwZahl: 49, kwWort: "KW 51: 49 Starts" });
  });
  it("changer de KW ne touche pas aux entrées (même lecture, regardée autrement)", () => {
    const q = Q("2026-12-07"); const avant = JSON.stringify(q);
    for (const kw of ["2026-12-07", "2026-12-14", "2026-12-21"]) lesenListe({ ...q, kw }, { profil: "chefin", heute: HEUTE });
    expect(JSON.stringify(q)).toBe(avant);
  });
});

// ---- le bouton « Innen » (PLANSPIEL-2, lesen/innen/ablauf.js, clé planspiel:ablauf_innen_1218) ------------------------------
describe("l'intérieur d'un Ablauf (PLANSPIEL-2)", () => {
  const K = { ablaeufe: lesenAblaeufe({ verteilung: KATALOG_1217 }, { profil: null, heute: "2026-12-18" }), elemente: [] };   // la ville sous planspiel:katalog_1217_1218
  it("clé AUS (ou absente) : aucun bouton, « nur in der Liste » comme avant", () => {
    for (const an of [undefined, false, "an"]) {
      const z = lesenListe({ ...K, ablaufInnenAn: an }, { profil: "chefin" }).zeilen.filter((x) => x.art === "ablauf");
      expect(z.some((x) => x.innenZiel)).toBe(false);
      expect(z.every((x) => x.hinweis === NUR_LISTE)).toBe(true);
    }
  });
  it("clé AN : chaque Ablauf qui a un intérieur porte « ablauf.<id 1217> » ; plus de « nur in der Liste » pour lui", () => {
    const z = lesenListe({ ...K, ablaufInnenAn: true }, { profil: "chefin" }).zeilen.filter((x) => x.art === "ablauf");
    const mit = z.filter((x) => x.innenZiel);
    expect(mit.length).toBe(KATALOG_1217.ablaeufe.length);   // les 700 : chacun son intérieur
    for (const x of mit) { expect(x.innenZiel).toMatch(/^ablauf\./); expect(x.hinweis).toBeUndefined(); expect(x.innenZiel).toBe(ablaufInnenZiel(x.id.slice(7))); }
    for (const x of z.filter((y) => !y.innenZiel)) expect(x.hinweis).toBe(NUR_LISTE);
  });
  it("un id inconnu : aucun intérieur inventé", () => {
    expect(ablaufInnenZiel("gibt_es_nicht")).toBeNull();
    const z = lesenListe({ ablaeufe: { eintraege: [{ art: "ablauf", id: "gibt_es_nicht", name: "X", von: 1, schritte: [] }] }, ablaufInnenAn: true }, { profil: "chefin" }).zeilen;
    expect(z[0]).toMatchObject({ ziel: null, hinweis: NUR_LISTE });
    expect(z[0].innenZiel).toBeUndefined();
  });
  it("la clé est celle de PLANSPIEL-2", () => { expect(ABLAUF_INNEN_SCHALTER).toBe("planspiel:ablauf_innen_1218"); });
});
