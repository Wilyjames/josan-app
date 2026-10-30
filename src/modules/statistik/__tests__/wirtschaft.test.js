// ============================================================
//  BAUSTELLEN-WIRTSCHAFTLICHKEIT — le concept 07.08 au banc.
//  (docs/KONZEPT-STATISTIK-2026-08-07.md §E/G/H/I/K/L/O)
// ============================================================
import { describe, it, expect } from "vitest";
import {
  kostenId, doppelVerdacht, WIRTSCHAFT_REGELN_STANDARD,
  pilotUebersicht, ursachenAusVergleich, wirtschaftsAlarme, verwaltungsPauschale,
  wirtschaftRegelnMitStandard, baustellenStatus, prognoseRechnen,
  ursachenAnalyse, simulation, datenQualitaet,
  ENTSCHEIDUNG_STATUS, entscheidungFehler, wirkungBewerten,
} from "../wirtschaft.js";

describe("§E — l'identifiant économique stable et la chasse aux doublons", () => {
  it("le même coût donne le même id ; une composante changée le change", () => {
    const a = kostenId({ kostenart: "kraftstoff", quellmodul: "fuel",
      quellobjektId: "kfa-1", zeitraum: "2026-08", baustelleId: "b1" });
    expect(a).toBe("kraftstoff|fuel|kfa-1|2026-08|b1");
    expect(kostenId({ kostenart: "kraftstoff", quellmodul: "fuel",
      quellobjektId: "kfa-1", zeitraum: "2026-09", baustelleId: "b1" })).not.toBe(a);
  });
  it("la même source sous DEUX catégories est signalée — jamais absorbée", () => {
    const v = doppelVerdacht([
      { id: "p1", kategorie: "kraftstoff", quelle: "fuel", quelleId: "beleg-7", betrag: 80, datum: "2026-08-03" },
      { id: "p2", kategorie: "fremdleistung", quelle: "fuel", quelleId: "beleg-7", betrag: 80, datum: "2026-08-03" },
    ]);
    expect(v.some((x) => x.typ === "gleiche_quelle" && x.positionen.includes("p1"))).toBe(true);
  });
  it("même art + même mois + même montant depuis DEUX modules → alerte", () => {
    const v = doppelVerdacht([
      { id: "p1", kategorie: "unterkunft", quelle: "unterkunft", quelleId: "u1", betrag: 1350, datum: "2026-08-01", baustelle: "Speyer" },
      { id: "p2", kategorie: "unterkunft", quelle: "verwaltung", quelleId: "k9", betrag: 1350, datum: "2026-08-15", baustelle: "Speyer" },
    ]);
    expect(v.some((x) => x.typ === "gleicher_betrag")).toBe(true);
  });
  it("des positions distinctes ne bruitent pas", () => {
    expect(doppelVerdacht([
      { id: "p1", kategorie: "lohn", quelle: "lohn", quelleId: "l1", betrag: 100, datum: "2026-08-01", baustelle: "A" },
      { id: "p2", kategorie: "material", quelle: "material", quelleId: "m1", betrag: 200, datum: "2026-08-01", baustelle: "A" },
    ])).toEqual([]);
  });
});

describe("§H — Grün/Orange/Rot : seuils réglables, la Prognose peut dégrader", () => {
  it("l'exemple du concept : ≥12 vert, 5–11,99 orange, <5 rouge", () => {
    expect(baustellenStatus({ marge: 14 }).stufe).toBe("gruen");
    expect(baustellenStatus({ marge: 8.5 }).stufe).toBe("orange");
    expect(baustellenStatus({ marge: 3.2 }).stufe).toBe("rot");
  });
  it("rentable AUJOURD'HUI mais Prognose négative → ROUGE, motivé", () => {
    const s = baustellenStatus({ marge: 8.5, prognoseMarge: -2.2 });
    expect(s.stufe).toBe("rot");
    expect(s.gruende.join(" ")).toContain("Prognose");
  });
  it("la Prognose ne peut qu'aggraver, jamais embellir", () => {
    expect(baustellenStatus({ marge: 3, prognoseMarge: 20 }).stufe).toBe("rot");
  });
  it("règle 11 : verte mais données très incomplètes = PROVISOIRE", () => {
    const s = baustellenStatus({ marge: 15, datenQualitaet: 55 });
    expect(s.stufe).toBe("gruen");
    expect(s.provisorisch).toBe(true);
  });
  it("sans marge calculable : unvollstaendig — pas un faux vert", () => {
    expect(baustellenStatus({ marge: null }).stufe).toBe("unvollstaendig");
  });
  it("les seuils se règlent — rien n'est codé en dur", () => {
    expect(baustellenStatus({ marge: 8, regeln: { margeGruen: 6 } }).stufe).toBe("gruen");
    expect(wirtschaftRegelnMitStandard({ margeGruen: 20 }).margeOrange)
      .toBe(WIRTSCHAFT_REGELN_STANDARD.margeOrange);
  });
});

describe("§G — la Prognose zum Projektende, marquée geschaetzt", () => {
  it("le rythme couru se projette sur le reste + Restkosten connus", () => {
    // 60 jours courus à 1 000 €/jour, 30 jours restants, 5 000 € de restes connus
    const p = prognoseRechnen({ erloesIst: 90000, erloesOffen: 10000,
      kostenIst: 60000, restKosten: 5000, tageGelaufen: 60, tageRest: 30 });
    expect(p.kostenEnde).toBe(95000);
    // 27.10.2026 R3.3 Inhaber-Entscheid (Etappe 2, 2): Prognose symmetrisch — der Erlös läuft im selben Tagesrhythmus weiter wie die Kosten.
    // vorher erloesEnde 100000 / ergebnis 5000 / marge 5 ; jetzt 90000 + 10000 + 90000/60×30.
    expect(p.erloesEnde).toBe(145000);
    expect(p.ergebnis).toBe(50000);
    expect(p.marge).toBe(34.48);
    expect(p.art, "une projection assumée, jamais un fait").toBe("geschaetzt");
  });
  it("sans jours restants : pas d'extrapolation inventée", () => {
    const p = prognoseRechnen({ erloesIst: 100, kostenIst: 50, tageGelaufen: 10, tageRest: 0 });
    expect(p.kostenEnde).toBe(50);
  });
});

describe("§I — les causes, triées, la principale nommée", () => {
  it("l'écart le plus lourd devient Hauptursache ; les Erlöse ouverts comptent", () => {
    const u = ursachenAnalyse({
      zeilen: [
        { kostenart: "Lohn", soll: 50000, ist: 68400, hinweis: "126 Überstunden" },
        { kostenart: "Fuhrpark", soll: 8000, ist: 12200, hinweis: "5 statt 3 Fahrzeuge", strukturell: true },
        { kostenart: "Material", soll: 5000, ist: 4200 },
      ],
      erloesOffen: 11800, erloesGruende: ["2 LN fehlen", "kein Nachtrag"] });
    expect(u[0].rang).toBe("hauptursache");
    expect(u[0].bereich).toBe("Lohn");
    expect(u[0].text).toContain("126 Überstunden");
    expect(u.find((x) => x.bereich === "Fuhrpark").art).toBe("strukturell");
    expect(u.find((x) => x.bereich === "Erlöse").text).toContain("2 LN fehlen");
    expect(u.some((x) => x.bereich === "Material"), "sous le plan = pas une cause").toBe(false);
  });
});

describe("§L — le simulateur : jamais le réel, étape par étape", () => {
  it("l'exemple du concept : Rot → Orange → Grün, étape par étape", () => {
    const s = simulation({ erloes: 100000, kosten: 96800,   // marge 3,2 % → Rot
      massnahmen: [
        { label: "Fuhrpark reduzieren", kostenDelta: -2000 },
        { label: "Unterkunft zusammenlegen", kostenDelta: -2400 },
        { label: "Nachtrag 8.000 €", erloesDelta: 8000 },
      ] });
    expect(s.vorher.marge).toBe(3.2);
    expect(s.schritte[0].status).toBe("orange");
    expect(s.nachher.status).toBe("gruen");
    expect(s.nachher.marge).toBeGreaterThan(12);
  });
  it("les entrées ne sont pas mutées — lecture seule par construction", () => {
    const massnahmen = [{ label: "x", kostenDelta: -100 }];
    const vorher = JSON.stringify(massnahmen);
    simulation({ erloes: 1000, kosten: 900, massnahmen });
    expect(JSON.stringify(massnahmen)).toBe(vorher);
  });
});

describe("§O — la Datenqualität dit ce qui MANQUE", () => {
  it("chaque manque nommé pèse ; la liste reste lisible", () => {
    const q = datenQualitaet({ fehlend: [
      { text: "2 Tankbelege" }, { text: "1 LN" },
      { text: "Fuhrparkkosten August vorläufig", gewicht: 2 }] });
    expect(q.prozent).toBe(80);
    expect(q.fehlend).toContain("1 LN");
  });
  it("rien ne manque : 100 %", () => {
    expect(datenQualitaet({ fehlend: [] }).prozent).toBe(100);
  });
});

describe("§K — les décisions : huit statuts, la Wirkung mesurée", () => {
  it("les huit statuts du concept existent", () => {
    expect(ENTSCHEIDUNG_STATUS).toEqual(["Vorgeschlagen", "In Prüfung", "Entschieden",
      "In Umsetzung", "Umgesetzt", "Abgelehnt", "Wirkung bestätigt", "Ohne Wirkung"]);
  });
  it("sans responsable, pas de décision (règle 14)", () => {
    expect(entscheidungFehler({ problem: "x", massnahme: "y", baustelle: "b" })).toMatch(/Verantwortlicher/);
    expect(entscheidungFehler({ problem: "x", massnahme: "y", verantwortlich: "EL", baustelle: "b",
      frist: "2026-11-10" })).toBe(null);
  });
  // 30.10.2026 · QCM K20.15 — la Frist rejoint les quatre autres ; le
  // potentiel chiffré, non (« effet attendu facultatif »).
  it("ni sans Frist — et le potentiel reste facultatif (K20.15)", () => {
    expect(entscheidungFehler({ problem: "x", massnahme: "y", verantwortlich: "EL", baustelle: "b" }))
      .toMatch(/Frist ist Pflicht/);
    expect(entscheidungFehler({ problem: "x", massnahme: "y", verantwortlich: "EL", baustelle: "b",
      frist: "2026-11-10", potenzialKosten: 0, potenzialErloes: 0 })).toBe(null);
  });
  it("l'exemple du concept : prévu 1 150, obtenu 820 → Wirkung bestätigt", () => {
    const w = wirkungBewerten({ geplant: 1150, erreicht: 820 });
    expect(w.urteil).toBe("Wirkung bestätigt");
    expect(w.quote).toBe(71.3);
  });
  it("obtenu dérisoire → Ohne Wirkung ; pas encore mesuré → offen", () => {
    expect(wirkungBewerten({ geplant: 1000, erreicht: 100 }).urteil).toBe("Ohne Wirkung");
    expect(wirkungBewerten({ geplant: 1000, erreicht: null }).urteil).toBe("offen");
  });
});

describe("§M — le tableau de pilotage : rouges d'abord, potentiel chiffré", () => {
  const Z = (baustelle, o = {}) => ({ baustelle, erloes: 100000, kosten: 90000,
    gewinn: 10000, marge: 10, anzahl: 20, tage: 40, ...o });
  it("trie rot → orange → unvollständig → grün, et somme le potentiel ouvert", () => {
    const r = pilotUebersicht({
      zeilen: [Z("Gruene", { marge: 15, gewinn: 15000 }), Z("Rote", { marge: 2, gewinn: 2000 }),
        Z("Orange", { marge: 8 }), Z("Leere", { marge: null, erloes: 0 })],
      entscheidungen: [
        { baustelle: "Rote", status: "Vorgeschlagen", potenzialKosten: 1150 },
        { baustelle: "Rote", status: "In Umsetzung", potenzialErloes: 9600 },
        { baustelle: "Rote", status: "Abgelehnt", potenzialKosten: 99999 }] });
    expect(r.rows.map((x) => x.baustelle)).toEqual(["Rote", "Orange", "Leere", "Gruene"]);
    expect(r.rows[0].potenzial, "les décisions closes ne comptent plus").toBe(10750);
    expect(r.rows[0].entscheidungenOffen).toBe(2);
    expect(r.kennzahlen).toMatchObject({ rot: 1, orange: 1, unvollstaendig: 1, gruen: 1 });
  });
  it("l'exemple §G : positive aujourd'hui, la Prognose la rougit — motivé", () => {
    const r = pilotUebersicht({
      zeilen: [Z("Frankfurt 102", { erloes: 120000, kosten: 109800, gewinn: 10200, marge: 8.5 })],
      erloesOffenBy: { "frankfurt 102": 18000 },
      restKostenBy: { "frankfurt 102": 30900 } });
    expect(r.rows[0].prognose.ergebnis).toBe(-2700);
    expect(r.rows[0].status.stufe).toBe("rot");
    expect(r.rows[0].status.gruende.join(" ")).toContain("Prognose");
  });
  it("sans base de projection, la Prognose se tait — pas de faux signal", () => {
    const r = pilotUebersicht({ zeilen: [Z("Ruhig", { marge: 15 })] });
    expect(r.rows[0].prognose).toBe(null);
    expect(r.rows[0].status.stufe).toBe("gruen");
  });
});

describe("§I bis — les causes depuis la comparaison aux médianes", () => {
  it("au-dessus de la médiane = cause ; ×1,5 = structurel ; sans base = incertain", () => {
    const u = ursachenAusVergleich({ posten: [
      { label: "Lohn", wert: 60000, median: 40000 },
      { label: "Kraftstoff", wert: 5000, median: 4500 },
      { label: "Material", wert: 3000, median: 0 },
      { label: "Sonstige", wert: 100, median: 500 }] });
    expect(u[0].bereich).toBe("Lohn");
    expect(u[0].rang).toBe("hauptursache");
    expect(u[0].art, "60k contre 40k de médiane : structurel").toBe("strukturell");
    expect(u.find((x) => x.bereich === "Material").unsicher).toBe(true);
    expect(u.some((x) => x.bereich === "Sonstige"), "sous la médiane = pas une cause").toBe(false);
  });
});

describe("§P — les alertes mènent quelque part", () => {
  it("vert-aujourd'hui-rouge-demain, rot sans décision, Erlöse ouverts, données", () => {
    const rows = [
      { baustelle: "A", status: { stufe: "gruen" }, prognose: { marge: 2 }, marge: 15,
        erloes: 100000, erloesOffen: 0, qualitaet: { prozent: 90, fehlend: [] }, entscheidungenOffen: 0 },
      { baustelle: "B", status: { stufe: "rot" }, prognose: null,
        erloes: 50000, erloesOffen: 11800, qualitaet: { prozent: 60, fehlend: ["2 Tankbelege"] }, entscheidungenOffen: 0 },
    ];
    const a = wirtschaftsAlarme({ rows, nichtZugeordnet: 18400,
      offeneStundenText: "62 Stunden geleistet, aber ohne LN nicht fakturierbar." });
    const typen = a.map((x) => x.typ);
    expect(typen).toContain("prognose_rot");
    expect(typen).toContain("rot_ohne_entscheidung");
    expect(typen).toContain("erloes_offen");
    expect(typen).toContain("daten_unvollstaendig");
    expect(a.find((x) => x.typ === "nicht_zugeordnet").text).toContain("18400");
    expect(a.find((x) => x.typ === "stunden_ohne_ln").text).toContain("62 Stunden");
    expect(a[0].prio, "les wichtig d'abord").toBe("wichtig");
  });
  it("tout va bien : aucune alerte fabriquée", () => {
    expect(wirtschaftsAlarme({ rows: [{ baustelle: "A", status: { stufe: "gruen" },
      prognose: null, erloes: 1000, erloesOffen: 0,
      qualitaet: { prozent: 100, fehlend: [] }, entscheidungenOffen: 0 }] })).toEqual([]);
  });
});

describe("§B.9 — la Verwaltungspauschale par règle, à id stable", () => {
  const Z = [{ baustelle: "A", erloes: 100000, anzahl: 20 }, { baustelle: "B", erloes: 50000, anzahl: 10 }];
  it("pourcentage des Erlöse — recalculée, jamais dédoublée", () => {
    const p = verwaltungsPauschale({ zeilen: Z, monat: "2026-08",
      regeln: { verwaltungMethode: "prozent_erloes", verwaltungWert: 4 } });
    expect(p).toHaveLength(2);
    expect(p[0].betrag).toBe(4000);
    expect(p[0].id).toBe("verwaltung:pauschale:a:2026-08");
    expect(p[0].pauschalisiert).toBe(true);
  });
  it("par Schicht et par mois aussi ; méthode keine = rien", () => {
    expect(verwaltungsPauschale({ zeilen: Z, regeln: { verwaltungMethode: "je_schicht", verwaltungWert: 15 } })[0].betrag).toBe(300);
    expect(verwaltungsPauschale({ zeilen: Z, regeln: { verwaltungMethode: "je_monat", verwaltungWert: 500 } })[1].betrag).toBe(500);
    expect(verwaltungsPauschale({ zeilen: Z, regeln: { verwaltungMethode: "keine", verwaltungWert: 99 } })).toEqual([]);
  });
});

describe("finitions revue — §E identité, §B.4 Leerstand", () => {
  it("la MÊME identité économique portée deux fois = double CERTAIN", () => {
    const v = doppelVerdacht([
      { id: "a", kategorie: "kraftstoff", quelle: "fuel", quelleId: "kfa-1", betrag: 80, datum: "2026-08-03", baustelle: "Speyer" },
      { id: "b", kategorie: "kraftstoff", quelle: "fuel", quelleId: "kfa-1", betrag: 80, datum: "2026-08-12", baustelle: "Speyer" },
    ]);
    expect(v.some((x) => x.typ === "gleiche_identitaet" && x.positionen.includes("a") && x.positionen.includes("b"))).toBe(true);
  });
  it("une identité unique ne bruit pas", () => {
    const v = doppelVerdacht([
      { id: "a", kategorie: "lohn", quelle: "lohn", quelleId: "l1", betrag: 100, datum: "2026-08-01", baustelle: "A" }]);
    expect(v.filter((x) => x.typ === "gleiche_identitaet")).toEqual([]);
  });
});
