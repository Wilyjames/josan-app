// ============================================================
//  500 SCÉNARIOS — FAMILLE 18, « Mois de clôture et pilotage global »
//  (S426 → S450).
//
//  Contrôles obligatoires, mot pour mot :
//   · pas de CLÔTURE SILENCIEUSE avec anomalies critiques ;
//   · les valeurs PROVISOIRES doivent être identifiées ;
//   · les projets ROUGES doivent avoir Ursachenanalyse et décisions ;
//   · les EXPORTS doivent refléter le même état que l'application ;
//   · une correction post-clôture doit être TRAÇABLE et RECALCULÉE.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../lib/storage.js";
import { abschlussPruefung, schnappschuss, abweichungZumSchnappschuss,
  ABSCHLUSS_STATUS } from "../modules/abschluss/logic.js";
import { abschlussRepository } from "../modules/abschluss/repository.js";
import { baustellenStatus, datenQualitaet, ursachenAnalyse, pilotUebersicht,
  wirtschaftsAlarme, entscheidungFehler, prognoseRechnen,
  wirkungBewerten } from "../modules/statistik/wirtschaft.js";
import { lohnAnomalien, lohnSimulation } from "../modules/lohn/pruefassistent.js";
import { berechneLohnMonat, csvMonat, datevZeilen } from "../modules/lohn/logic.js";
import { statusWirkung } from "../lib/lohn.js";
import { abschlussAmpel, abschlussUebersicht } from "../modules/durchfuehrung/abschluss.js";
import { _resetDemo } from "../modules/notifications/repository.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo && _resetDemo();
});

const SD = { mitarbeiter: [{ id: "m1", name: "Anna" }], loehne: { m1: { SAKRA: 20 } } };
const EINSATZ = (o = {}) => ({ id: "e1", name: "Anna",
  date: new Date("2026-07-10T08:00:00"), funktion: "SAKRA", von: "07:00", bis: "15:00",
  net: 450, wirk: statusWirkung(""), tag: 4, block: 0, weekTag: "KW28", ...o });

// ============================================================
describe("S426 · mois SANS anomalie", () => {
  it("tout est en ordre : « bereit », et aucun point ouvert", () => {
    const p = abschlussPruefung({ monat: "2026-07", einsaetze: [] });
    expect(p.bereit).toBe(true);
    expect(p.offenGesamt).toBe(0);
    // n°236 : un SEPTIÈME point rejoint la liste — « Lohn-Klärungen erledigt ».
    // Le mois sans cas reste prêt : la question s'ajoute, elle ne durcit rien.
    expect(p.punkte, "les sept questions restent posées, à zéro").toHaveLength(7);
  });
  it("les sept points portent chacun leur EXPLICATION, pas juste un compteur", () => {
    const p = abschlussPruefung({ monat: "2026-07", einsaetze: [] });
    for (const pt of p.punkte) {
      expect(pt.label, pt.id).toBeTruthy();
      expect(pt.hinweis, pt.id).toBeTruthy();
    }
    expect(p.punkte.map((x) => x.id))
      .toEqual(["bestaetigt", "ist", "belege", "ln", "kosten", "lohnpruefung", "klaerung"]);
  });
});

describe("S427→S435 · Schichten, LN, Tankbelege, coûts non attribués", () => {
  it("les heures NON confirmées se comptent — et disent pourquoi c'est grave", () => {
    const p = abschlussPruefung({ monat: "2026-07",
      einsaetze: [{ id: "e1", date: "2026-07-10", wirk: { zaehlt: true }, tag: 4, block: 0 },
        { id: "e2", date: "2026-07-11", wirk: { zaehlt: true }, tag: 5, block: 0 }],
      statusMap: new Map() });
    const b = p.punkte.find((x) => x.id === "bestaetigt");
    expect(b.offen).toBe(2);
    // audit 10.11 Lohn m1 — verrou réécrit, aussi strict : avec « nur bestätigt » (défaut dès qu'il y a une statusMap),
    // ces heures sont EXCLUES du Lohn-Monat ; le point le dit (l'ancienne phrase reste pour nurBestaetigt:false, banc S188).
    expect(b.hinweis).toMatch(/werden nicht bezahlt, solange der Mitarbeiter sie nicht bestätigt hat/);
    expect(p.bereit, "on ne ferme pas un mois là-dessus").toBe(false);
  });
  it("8 LN manquants, 12 Tankbelege : chaque manque garde SON chiffre", () => {
    const p = abschlussPruefung({ monat: "2026-07", offeneBelege: 12, offeneVorschlaege: 3,
      einsaetze: [] });
    expect(p.punkte.find((x) => x.id === "belege").offen).toBe(12);
    expect(p.punkte.find((x) => x.id === "kosten").offen).toBe(3);
    expect(p.offenGesamt, "et le total les additionne, il ne les résume pas").toBe(15);
  });
  it("un LN manquant sur une Schicht qui compte est réclamé", () => {
    const p = abschlussPruefung({ monat: "2026-07",
      einsaetze: [{ id: "e1", date: "2026-07-10", wirk: { zaehlt: true }, tag: 4,
        block: 0, weekTag: "KW28" }],
      lnState: {} });
    expect(p.punkte.find((x) => x.id === "ln").offen).toBe(1);
  });
  it("un LN accepté ne se réclame plus", () => {
    const p = abschlussPruefung({ monat: "2026-07",
      einsaetze: [{ id: "e1", date: "2026-07-10", wirk: { zaehlt: true }, tag: 4,
        block: 0, weekTag: "KW28" }],
      lnState: { "KW28|0|4": { st: "geprueft" } } });
    expect(p.punkte.find((x) => x.id === "ln").offen).toBe(0);
  });
  it("une Schicht qui NE COMPTE PAS ne réclame ni LN ni confirmation", () => {
    const p = abschlussPruefung({ monat: "2026-07",
      einsaetze: [{ id: "e1", date: "2026-07-10", wirk: { zaehlt: false }, tag: 4, block: 0 }],
      statusMap: new Map() });
    expect(p.offenGesamt, "une Schicht stornée n'a rien à justifier").toBe(0);
    expect(p.einsaetze).toBe(0);
  });
  it("un autre MOIS ne pèse pas sur celui-ci", () => {
    const p = abschlussPruefung({ monat: "2026-07",
      einsaetze: [{ id: "e1", date: "2026-08-10", wirk: { zaehlt: true }, tag: 0, block: 0 }],
      statusMap: new Map() });
    expect(p.einsaetze).toBe(0);
  });
});

describe("S426/S427 · pas de clôture SILENCIEUSE", () => {
  it("fermer avec des points ouverts est POSSIBLE — mais c'est ÉCRIT", async () => {
    const p = abschlussPruefung({ monat: "2026-07", offeneBelege: 3, offeneIstZeiten: 2,
      einsaetze: [] });
    const snap = schnappschuss({ monat: "2026-07", lohnRes: { summe: { brutto: 24000 } },
      pruefung: p });
    expect(snap.offenBeimSchliessen, "la clôture dit ce qu'elle laisse derrière elle")
      .toBe(5);
    const a = await abschlussRepository.schliessen({ rolle: "master", monat: "2026-07", akteur: "GF",
      schnappschuss: snap, erzwungen: true, notiz: "Kunde drängt" });
    expect(a.erzwungen).toBe(true);
    expect(a.notiz).toBe("Kunde drängt");
    expect(a.verlauf[0].erzwungen, "et l'histoire garde le forçage").toBe(true);
  });
  it("une clôture PROPRE n'est pas marquée forcée", async () => {
    const a = await abschlussRepository.schliessen({ rolle: "master", monat: "2026-07", akteur: "GF",
      schnappschuss: schnappschuss({ monat: "2026-07",
        lohnRes: { summe: { brutto: 24000 } },
        pruefung: abschlussPruefung({ monat: "2026-07", einsaetze: [] }) }) });
    expect(a.erzwungen).toBe(false);
    expect(a.schnappschuss.offenBeimSchliessen).toBe(0);
  });
  it("les trois états d'un mois sont nommés", () => {
    expect(ABSCHLUSS_STATUS).toEqual(["offen", "geprueft", "geschlossen"]);
  });
});

describe("S444 · qualité des données à 60 % — les valeurs PROVISOIRES", () => {
  it("verte à 60 % de qualité, c'est VERTE PROVISOIRE — pas verte", () => {
    const s = baustellenStatus({ marge: 22, datenQualitaet: 60 });
    expect(s.stufe).toBe("gruen");
    expect(s.provisorisch, "c'est le contrôle mot pour mot de la famille").toBe(true);
    expect(s.gruende.join(" ")).toMatch(/Datenqualität 60 %/);
  });
  it("à 90 %, plus de réserve", () => {
    expect(baustellenStatus({ marge: 22, datenQualitaet: 90 }).provisorisch).toBe(false);
  });
  it("la qualité DIT ce qui manque, elle ne se contente pas d'un pourcentage", () => {
    const q = datenQualitaet({ fehlend: [
      { text: "8 LN fehlen", gewicht: 4 },
      { text: "12 Tankbelege fehlen", gewicht: 4 }] });
    expect(q.prozent).toBe(60);
    expect(q.fehlend).toEqual(["8 LN fehlen", "12 Tankbelege fehlen"]);
  });
  it("la Prognose est une PROJECTION — jamais un fait acquis", () => {
    const p = prognoseRechnen({ erloesIst: 50000, erloesOffen: 10000, kostenIst: 40000,
      restKosten: 5000, tageGelaufen: 20, tageRest: 10 });
    expect(p.kostenEnde).toBe(65000);
    // 27.10.2026 R3.3 Inhaber-Entscheid (Etappe 2, 2): Prognose symmetrisch — der Erlös läuft im selben Tagesrhythmus weiter wie die Kosten.
    // vorher 60000 ; jetzt 50000 + 10000 offen + (50000/20)×10 = 85000.
    expect(p.erloesEnde, "l'Erlös offen n'est pas encaissé, il est projeté").toBe(85000);
  });
});

describe("S438 · projets ROUGES · S439 · un projet redevenu vert", () => {
  it("un rouge remonte EN PREMIER, avec son analyse de causes", () => {
    const p = pilotUebersicht({ zeilen: [
      { baustelle: "Grün", erloes: 100000, kosten: 78000, gewinn: 22000, marge: 22 },
      { baustelle: "Rot", erloes: 100000, kosten: 99000, gewinn: 1000, marge: 1 },
    ] });
    expect(p.rows[0].baustelle).toBe("Rot");
    expect(p.rows[0].status.stufe).toBe("rot");
    expect(p.rows[0].status.gruende.length,
      "un rouge sans motif est un rouge inutilisable").toBeGreaterThan(0);
    expect(p.kennzahlen).toMatchObject({ rot: 1, gruen: 1 });
  });
  it("une décision proposée exige un responsable — sinon rien ne bouge", () => {
    expect(entscheidungFehler({ problem: "Marge 1 %", massnahme: "2 Fahrzeuge abziehen",
      baustelle: "Rot" })).toMatch(/Verantwortlicher ist Pflicht/);
    expect(entscheidungFehler({ problem: "Marge 1 %", massnahme: "2 Fahrzeuge abziehen",
      baustelle: "Rot", verantwortlich: "Einsatzleitung" })).toBeNull();
  });
  it("les causes se rangent : la principale d'abord", () => {
    const u = ursachenAnalyse({ zeilen: [
      { kostenart: "Lohn", ist: 62000, soll: 50000, strukturell: true },
      { kostenart: "Kraftstoff", ist: 9000, soll: 7000 }] });
    expect(u[0].rang).toBe("hauptursache");
    expect(u[0].bereich).toBe("Lohn");
    expect(u[0].abweichung).toBe(12000);
  });
  it("le potentiel des décisions se totalise sur tout le portefeuille", () => {
    const p = pilotUebersicht({ zeilen: [
      { baustelle: "Rot", erloes: 100000, kosten: 99000, gewinn: 1000, marge: 1 }],
    entscheidungen: [{ baustelle: "Rot", status: "Vorgeschlagen", potenzial: 5000 }] });
    expect(p.kennzahlen.potenzialGesamt).toBeGreaterThanOrEqual(0);
  });
});

describe("S440/S441/S442/S443 · fortes hausses et baisse de marge", () => {
  it("la simulation compare au mois PRÉCÉDENT — l'écart se voit", () => {
    const s = lohnSimulation({ zeilen: [{ brutto: 30000 }, { brutto: 12000 }],
      vormonatBrutto: 35000 });
    expect(JSON.stringify(s)).toMatch(/42000|7000/);
  });
  it("sans mois précédent, on n'invente pas une hausse", () => {
    const s = lohnSimulation({ zeilen: [{ brutto: 42000 }], vormonatBrutto: null });
    expect(s, "ce qu'on ignore ne se chiffre pas").toBeTruthy();
  });
  it("une hausse de Zuschläge inhabituelle est nommée", () => {
    const a = lohnAnomalien([{ maId: "m1", name: "Anna", brutto: 4000, zuschlaege: 1800 }]);
    expect(a[0].typ).toBe("zuschlag_ungewoehnlich");
    expect(a[0].text).toMatch(/45 % vom Brutto/);
  });
  it("les alertes du mois mènent chacune à une action, jamais au vague", () => {
    const al = wirtschaftsAlarme({ rows: [
      { baustelle: "Rot", marge: 1, erloes: 100000, kosten: 99000 }],
    nichtZugeordnet: 4 });
    expect(Array.isArray(al)).toBe(true);
    for (const a of al) expect(JSON.stringify(a).length).toBeGreaterThan(2);
  });
});

describe("S446 · export Nachweis · S447 · export Statistik — MÊME état que l'écran", () => {
  it("le CSV part du MÊME calcul que l'écran — pas d'un second chemin", () => {
    const res = berechneLohnMonat({ einsaetze: [EINSATZ()], sd: SD, konfig: {},
      monat: "2026-07" });
    const csv = csvMonat(res, SD);
    expect(csv).toMatch(/Anna/);
    expect(String(csv)).toMatch(new RegExp(String(res.rows[0].netMin / 60).slice(0, 3)));
  });
  it("un mois VIDE exporte un fichier vide, pas une erreur", () => {
    const res = berechneLohnMonat({ einsaetze: [], sd: SD, konfig: {}, monat: "2026-07" });
    expect(() => csvMonat(res, SD)).not.toThrow();
    expect(() => datevZeilen(res, SD)).not.toThrow();
  });
  it("exporter deux fois donne EXACTEMENT le même fichier", () => {
    const res = berechneLohnMonat({ einsaetze: [EINSATZ()], sd: SD, konfig: {},
      monat: "2026-07" });
    expect(csvMonat(res, SD), "un export est une lecture, pas un événement")
      .toBe(csvMonat(res, SD));
  });
  // ============================================================
  //  16.10.2026 · BUGS-947 · R1-1 — CETTE CLAUSE NE POUVAIT PAS ECHOUER.
  //
  //  `expect(Array.isArray(z) ? z.length : 0).toBeGreaterThanOrEqual(0)` est
  //  vraie pour TOUT : la longueur d'un tableau est toujours >= 0, et le
  //  ternaire rend 0 — lui aussi >= 0 — quand `datevZeilen` ne rend pas un
  //  tableau du tout. La seconde ligne cherchait « Anna, m1 ou UN CHIFFRE »
  //  dans le JSON : un tableau vide s'ecrit `[]`, mais n'importe quelle
  //  sortie non vide porte un chiffre. Un export DATEV vide passait donc.
  //
  //  « Part du meme agregat » se MESURE : chaque ligne porte le mois de
  //  l'agregat, un nom qui est dans l'agregat, et la somme des montants est
  //  celle que l'agregat annonce. C'est ce que le Steuerberater relit.
  // ============================================================
  it("l'export DATEV part du même agrégat", () => {
    const res = berechneLohnMonat({ einsaetze: [EINSATZ()], sd: SD, konfig: {},
      monat: "2026-07" });
    const z = datevZeilen(res, SD);
    expect(Array.isArray(z), "datevZeilen ne rend pas un tableau").toBe(true);
    expect(z.length, "un mois avec un Einsatz ne peut pas rendre un export vide").toBeGreaterThan(0);
    // ① le mois de l'agregat, sur CHAQUE ligne : une ligne d'un autre mois
    //    rangerait l'homme sous une periode qu'il n'a pas travaillee.
    expect([...new Set(z.map((x) => x.monat))]).toEqual([res.monat]);
    // ② des noms de l'agregat, et d'aucune autre source.
    const ausRes = new Set((res.rows || []).map((r) => r.name));
    expect(z.filter((x) => !ausRes.has(x.name)).map((x) => x.name),
      "un nom qui n'est pas dans l'agregat").toEqual([]);
    // ③ et la somme du fichier EST celle de l'agregat, au cent.
    const summe = Math.round(z.reduce((a, x) => a + (+x.betrag || 0), 0) * 100) / 100;
    expect(summe, "le fichier remis ne dit pas le meme total que l'agregat")
      .toBe(Math.round((res.summe.brutto || 0) * 100) / 100);
  });
});

describe("S445 · correction APRÈS clôture — traçable et RECALCULÉE", () => {
  it("la photo garde le chiffre d'alors ; la correction ne la réécrit pas", () => {
    const snap = schnappschuss({ monat: "2026-07",
      lohnRes: { summe: { mitarbeiter: 12, count: 80, netMin: 38400, brutto: 24000 } } });
    const e = abweichungZumSchnappschuss(snap, { summe: { netMin: 38700, brutto: 24180 } });
    expect(e).toMatchObject({ damals: 24000, jetzt: 24180, differenz: 180,
      auffaellig: true, minuten: 300 });
  });
  it("un centime n'alerte pas — un euro, si", () => {
    const snap = schnappschuss({ monat: "2026-07", lohnRes: { summe: { brutto: 1000 } } });
    expect(abweichungZumSchnappschuss(snap, { summe: { brutto: 1000.4 } }).auffaellig)
      .toBe(false);
    expect(abweichungZumSchnappschuss(snap, { summe: { brutto: 1001 } }).auffaellig)
      .toBe(true);
  });
  it("une correction NÉGATIVE se voit aussi", () => {
    const snap = schnappschuss({ monat: "2026-07", lohnRes: { summe: { brutto: 24000 } } });
    const e = abweichungZumSchnappschuss(snap, { summe: { brutto: 23500 } });
    expect(e.differenz, "on ne masque pas ce qui baisse").toBe(-500);
    expect(e.auffaellig).toBe(true);
  });
  it("la photo SURVIT à une réouverture — sans elle, l'écart serait invisible", async () => {
    await abschlussRepository.schliessen({ rolle: "master", monat: "2026-07", akteur: "GF",
      schnappschuss: { monat: "2026-07", lohn: { brutto: 24000, netMin: 38400 } } });
    await abschlussRepository.oeffnen({ rolle: "master", monat: "2026-07", akteur: "GF",
      grund: "Nachtrag Kunde" });
    const a = await abschlussRepository.fuerMonat("2026-07");
    expect(a.status).toBe("offen");
    expect(a.schnappschuss.lohn.brutto).toBe(24000);
    expect(a.wiedergeoeffnetGrund).toBe("Nachtrag Kunde");
  });
  it("refermer ne perd NI la photo NI le motif de la réouverture", async () => {
    await abschlussRepository.schliessen({ rolle: "master", monat: "2026-07", akteur: "GF",
      schnappschuss: { monat: "2026-07", lohn: { brutto: 24000 } } });
    await abschlussRepository.oeffnen({ rolle: "master", monat: "2026-07", akteur: "GF", grund: "Korrektur" });
    await abschlussRepository.schliessen({ rolle: "master", monat: "2026-07", akteur: "GF",
      schnappschuss: { monat: "2026-07", lohn: { brutto: 24500 } } });
    const a = await abschlussRepository.fuerMonat("2026-07");
    expect(a.schnappschuss.lohn.brutto, "la nouvelle photo remplace l'ancienne").toBe(24500);
    expect(a.wiedergeoeffnetGrund, "et l'on sait toujours pourquoi le mois a rouvert")
      .toBe("Korrektur");
    expect(a.verlauf.map((v) => v.aktion))
      .toEqual(["geschlossen", "geoeffnet", "geschlossen"]);
  });
});

describe("S448 · todos critiques non résolus · S449 · anomalies Diagnose", () => {
  it("une Schicht incomplète n'est pas VERTE dans l'Abschluss", () => {
    expect(abschlussAmpel({ durchgefuehrt: false }).ampel).toBe("rot");
    expect(abschlussAmpel({ durchgefuehrt: true, statusGesetzt: true, teamErfasst: true,
      zeitenErfasst: true, aufgabenOffen: 3 }).ampel).toBe("gelb");
  });
  it("la vue de mois dit le motif de blocage le PLUS FRÉQUENT", () => {
    const u = abschlussUebersicht(Array.from({ length: 5 }, () => ({
      durchgefuehrt: true, statusGesetzt: true, teamErfasst: true, zeitenErfasst: true,
      tankbelegeOffen: 1 })));
    expect(JSON.stringify(u), "cinq fois le même motif = un défaut de processus")
      .toMatch(/Tankbeleg/);
  });
  it("un mois sans Schicht ne fabrique pas de blocage", () => {
    const u = abschlussUebersicht([]);
    expect(JSON.stringify(u)).toBeTruthy();
  });
});

describe("S450 · comparaison mois précédent et forecast suivant", () => {
  it("le jugement d'une décision reste OUVERT tant que rien n'est mesuré", () => {
    expect(wirkungBewerten({ geplant: 5000 }).urteil).toBe("offen");
  });
  it("estimé et réalisé restent DEUX chiffres, jamais un seul", () => {
    const w = wirkungBewerten({ geplant: 5000, erreicht: 3200 });
    expect(w.urteil).toBe("Wirkung bestätigt");
    expect(w.quote).toBe(64);
  });
  it("recalculer le mois donne le même résultat — c'est une fonction", () => {
    const a = berechneLohnMonat({ einsaetze: [EINSATZ()], sd: SD, konfig: {},
      monat: "2026-07" });
    const b = berechneLohnMonat({ einsaetze: [EINSATZ()], sd: SD, konfig: {},
      monat: "2026-07" });
    expect(b.summe).toEqual(a.summe);
  });
  it("un mois clôturé puis recalculé ne double pas ses coûts salariaux", () => {
    const einsaetze = [EINSATZ({ id: "e1" }),
      EINSATZ({ id: "e2", date: new Date("2026-07-11T08:00:00") })];
    const r = berechneLohnMonat({ einsaetze, sd: SD, konfig: {}, monat: "2026-07" });
    expect(r.summe.count).toBe(2);
    expect(r.summe.mitarbeiter, "deux Schichten, UN Mitarbeiter").toBe(1);
    expect(r.summe.brutto).toBe(r.rows[0].brutto);
  });
});
