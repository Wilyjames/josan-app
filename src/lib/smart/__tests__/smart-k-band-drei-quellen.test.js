// ============================================================
//  SMART v2 · LOT J PARTIE 2 — LA BANDE TIENT TROIS SOURCES EN UN SEUL RANG.
//  (Concept version 2, §5 et §7.4.7 ; clauses 384 réponse 5, 385.)
//
//  Avant ce lot, la bande ne lisait que le Kompass. Le Beifahrer du plan
//  (lib/smart/beifahrerPlan.js) et les leçons de l'Erfahrung
//  (lib/smart/erfahrungSaetze.js) existaient, mesurés chacun par leur banc,
//  mais AUCUN écran ne les montrait : une promesse du concept écrite dans un
//  fichier que personne ne lit. Ce banc défend le branchement :
//   ① sur le plan, les phrases du Beifahrer du plan entrent DERRIÈRE celles du
//      Kompass, à la forme de la bande, et jamais sur un autre écran ;
//   ② les leçons entrent en dernier, deux au plus, et les trois états de leur
//      source voyagent (undefined, null : pas de phrase, et pas de « rien ») ;
//   ③ trois phrases au plus, le reste compté dans « weitere » ;
//   ④ la bande du Mitarbeiter a la forme que JosanBand rend, et son geste est
//      un onglet.
//  Le monde est inventé : aucune personne réelle.
// ============================================================
import { describe, it, expect } from "vitest";
import { beifahrerFuer, fremderSatz, BEIFAHRER_MAX, BEIFAHRER_GRUND } from "../beifahrer.js";
import { beifahrerMitarbeiterBand, BEIFAHRER_TEXT } from "../beifahrerMitarbeiter.js";
import { DIMENSION } from "../dimensionen.js";

const JETZT = "2026-10-07T08:00:00.000Z";

/** Une Einweisung manque sur le plan : UNE tâche du Kompass atterrit sur « plan ». */
const welt = () => ({
  jetzt: JETZT,
  einweisungFehlt: [{ sid: "s3", baustelle: "Hanau", tag: "2026-10-08", name: "Malik Probe" }],
});

/** Deux phrases du Beifahrer du plan, dans la forme de sa source. */
const PLAN = [
  { id: "plan|plan_ruhe|KW41|0|2|malik probe", regel: "plan_ruhe", dimension: DIMENSION.KOMPASS,
    text: "Ruhezeit unterschritten", ursache: "Gemessen an den Schichten dieser Woche.",
    namen: ["Hanau", "2026-10-08", "Malik Probe"], wochentag: "Mi", anzahl: null, schwere: "rot",
    aktion: { view: "plan", anker: "wp-k-0-2" } },
  { id: "plan|plan_unterkunft|KW41|1|3", regel: "plan_unterkunft", dimension: DIMENSION.KETTE,
    text: "Kein Bett für diese Baustelle", ursache: null, namen: ["Kandel", "2026-10-09"],
    wochentag: "Do", anzahl: null, schwere: "orange", aktion: { view: "plan", anker: "wp-k-1-3" } },
];

/** Trois leçons, dont une incertaine : deux au plus doivent entrer. */
const LEKTIONEN = [
  { id: "l1", bereich: "ln", text: "Nachweis vor Freitag einreichen.", baustelle: "Hanau", kunde: "Musterbahn", stand: "treffen", fehlt: [], ziel: { view: "ln", anker: "erfahrung.lehren" } },
  { id: "l2", bereich: "unterkunft", text: "Pension Beispiel verlangt Vorkasse.", baustelle: "Hanau", kunde: "Musterbahn", stand: "unklar", fehlt: ["unterkunft"], ziel: { view: "unterkunft", anker: "erfahrung.lehren" } },
  { id: "l3", bereich: "material", text: "Kabeltrommeln vor Ort zählen.", baustelle: "Hanau", kunde: "Musterbahn", stand: "treffen", fehlt: [], ziel: { view: "material", anker: "erfahrung.lehren" } },
];

describe("① le Beifahrer du plan entre sur le plan, derrière le Kompass, et nulle part ailleurs", () => {
  it("sur « plan », la tâche du Kompass vient d'abord, puis les phrases du plan, à la forme de la bande", () => {
    const b = beifahrerFuer("einsatzleiter", "plan", welt(), { jetzt: JETZT, planSaetze: PLAN });
    expect(b.gelesen).toBe(true);
    expect(b.saetze.map((s) => s.regel)).toEqual(["einweisung_fehlt", "plan_ruhe", "plan_unterkunft"]);
    const p = b.saetze[1];
    expect(p.dimension).toBe(DIMENSION.KOMPASS);
    expect(p.dimensionBekannt).toBe(true);
    expect(p.aktion).toEqual({ view: "plan", anker: "wp-k-0-2" });
    expect(p.schwere).toBe("rot");
    expect(p.namen).toContain("Malik Probe");
    // Les champs que JosanBand lit existent tous, même vides.
    for (const k of ["ic", "ursache", "wochentag", "anzahl", "verantwortlichLabel", "frist", "abschluss"]) expect(k in p).toBe(true);
  });

  it("sur un autre écran, les mêmes phrases n'entrent pas : elles parleraient d'une case que l'écran ne montre pas", () => {
    const b = beifahrerFuer("einsatzleiter", "unbest", welt(), { jetzt: JETZT, planSaetze: PLAN });
    expect(b.saetze.map((s) => s.regel)).not.toContain("plan_ruhe");
  });

  it("la semaine non lue (undefined) ne fait ni phrase ni « rien à dire » : le Kompass parle seul", () => {
    const b = beifahrerFuer("einsatzleiter", "plan", welt(), { jetzt: JETZT, planSaetze: undefined });
    expect(b.saetze.map((s) => s.regel)).toEqual(["einweisung_fehlt"]);
    expect(b.grund).toBeNull();
  });

  it("une phrase déjà portée (même identifiant) ne se dit pas deux fois", () => {
    const b = beifahrerFuer("einsatzleiter", "plan", welt(), { jetzt: JETZT, planSaetze: [PLAN[0], PLAN[0]] });
    expect(b.saetze.filter((s) => s.regel === "plan_ruhe")).toHaveLength(1);
  });
});

describe("② les leçons de l'Erfahrung entrent en dernier, deux au plus, et leurs trois états voyagent", () => {
  it("sur le plan, après le Kompass : deux leçons, la certaine avant l'incertaine", () => {
    const b = beifahrerFuer("einsatzleiter", "plan", welt(), { jetzt: JETZT, lektionen: LEKTIONEN, baustellen: ["Hanau"] });
    const lek = b.saetze.filter((s) => s.dimension === DIMENSION.ERFAHRUNG);
    expect(b.saetze[0].regel).toBe("einweisung_fehlt");
    expect(lek).toHaveLength(2);
    // Deux certaines d'abord : l'incertaine ne passe que s'il reste une place.
    expect(lek.map((s) => s.text)).toEqual(["Lektion gilt hier", "Lektion gilt hier"]);
    const b2 = beifahrerFuer("einsatzleiter", "plan", welt(), { jetzt: JETZT, lektionen: [LEKTIONEN[1], LEKTIONEN[0]], baustellen: ["Hanau"] });
    expect(b2.saetze.filter((s) => s.dimension === DIMENSION.ERFAHRUNG).map((s) => s.text))
      .toEqual(["Lektion gilt hier", "Lektion vielleicht einschlägig"]);
    // Le texte de l'homme voyage dans les noms, jamais dans la clé.
    expect(lek[0].namen.join(" ")).toContain("Nachweis vor Freitag");
    expect(lek[0].aktion).toEqual({ view: "ln", anker: "erfahrung.lehren" });
  });

  it("source non demandée (undefined) ou magasin muet (null) : aucune leçon, et pas un zéro", () => {
    for (const lektionen of [undefined, null]) {
      const b = beifahrerFuer("einsatzleiter", "plan", welt(), { jetzt: JETZT, lektionen });
      expect(b.saetze.filter((s) => s.dimension === DIMENSION.ERFAHRUNG)).toHaveLength(0);
      expect(b.saetze).toHaveLength(1);
    }
  });

  it("hors des écrans de planification, une leçon n'a pas sa place", () => {
    const b = beifahrerFuer("einsatzleiter", "unbest", welt(), { jetzt: JETZT, lektionen: LEKTIONEN, baustellen: ["Hanau"] });
    expect(b.saetze.filter((s) => s.dimension === DIMENSION.ERFAHRUNG)).toHaveLength(0);
  });
});

describe("③ trois phrases au plus, le reste compté", () => {
  it("Kompass + plan + leçons : trois phrases montrées, les autres dans « weitere »", () => {
    const b = beifahrerFuer("einsatzleiter", "plan", welt(), { jetzt: JETZT, planSaetze: PLAN, lektionen: LEKTIONEN, baustellen: ["Hanau"] });
    expect(b.saetze).toHaveLength(BEIFAHRER_MAX);
    // 1 (Kompass) + 2 (plan) + 2 (leçons) = 5, dont 3 montrées.
    expect(b.weitere).toBe(2);
    expect(b.grund).toBeNull();
  });

  it("fremderSatz garde ce que la source a écrit et complète ce qui manque", () => {
    const s = fremderSatz({ id: "x", regel: "plan_fahrzeug", dimension: DIMENSION.KETTE, text: "Kein Fahrzeug zugeordnet", aktion: { view: "plan" } });
    expect(s.dimension).toBe(DIMENSION.KETTE);
    expect(s.dimensionBekannt).toBe(true);
    expect(s.schwere).toBe("info");
    expect(s.aktion).toEqual({ view: "plan", anker: null });
    expect(s.namen).toEqual([]);
    // Sans dimension écrite par la source, c'est le lexique qui répond, comme
    // pour une tâche du Kompass : le Kompass par défaut, et le lexique DIT s'il
    // connaissait la règle.
    const u = fremderSatz({ id: "y", regel: "regel_die_niemand_kennt", text: "Kein Fahrzeug zugeordnet" });
    expect(u.dimension).toBe(DIMENSION.KOMPASS);
    expect(u).toHaveProperty("dimensionBekannt");
  });
});

describe("④ la bande du Mitarbeiter, à la forme de JosanBand", () => {
  it("rien n'a été lu : trois phrases qui le disent, chacune avec un onglet pour geste", () => {
    const b = beifahrerMitarbeiterBand({ data: null, person: { name: "Malik Probe" }, welt: null, vorschau: null, tab: "heute" });
    expect(b.gelesen).toBe(true);
    expect(b.grund).toBeNull();
    expect(b.saetze.map((s) => s.text)).toEqual([
      BEIFAHRER_TEXT.FILE_NICHT_GELESEN, BEIFAHRER_TEXT.VORSCHAU_NICHT_GELESEN, BEIFAHRER_TEXT.ANTRAEGE_NICHT_GELESEN,
    ]);
    for (const s of b.saetze) {
      expect(s.id).toBeTruthy();
      expect(["heute", "plan", "stunden", "material", "antr"]).toContain(s.aktion.view);
      expect(s.schwere).toBe("info");
      expect(s.text).not.toMatch(/\d/);
    }
    // Deux phrases ne partagent jamais un identifiant : JosanBand les range par clé.
    expect(new Set(b.saetze.map((s) => s.id)).size).toBe(b.saetze.length);
  });

  it("une demande en attente mène à l'onglet des Anträge", () => {
    const b = beifahrerMitarbeiterBand({
      data: { antraege: [{ name: "Malik Probe", typ: "urlaub", status: "eingereicht" }] },
      person: { name: "Malik Probe" }, welt: { jetzt: JETZT }, vorschau: { dossiers: [] }, tab: "antr",
    });
    const a = b.saetze.find((s) => s.text === BEIFAHRER_TEXT.ANTRAG_OFFEN);
    expect(a).toBeTruthy();
    expect(a.aktion.view).toBe("antr");
    expect(a.namen).toContain("Urlaub");   // 04.11.2026 · AUD-D06-G2-011 : le nom du type, jamais le code
  });

  it("le mot du silence est celui de la bande", () => {
    expect(BEIFAHRER_GRUND.NICHTS).toBe("nichts");
  });
});
