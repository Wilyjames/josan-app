// ============================================================
//  12.08 · DEUX DÉFAUTS SORTIS DE LA MÊME MESURE — LA VUE « TAG ».
//
//  Bascule Tag / Woche / Monat / Jahr, jamais jouée à l'écran. Les quatre
//  périodes filtrent juste (Erlös 5 800 € sur l'année et le mois d'août,
//  4 900 € sur la KW 33, 0 € le 12.08). Mais le 12.08.2026 — aucun Einsatz —
//  le tableau n'affichait qu'une ligne :
//
//      FINALTEST-BAU-007 · Pauschal 3 570,24 € · Gewinn −3 570,24 €
//
//  C'est le chantier dont l'unique Schicht est **stornierte**. Celui-là même
//  qui, au n°76, recevait −0,02 € sans rien porter.
//
//  n°86 — le repli « parts égales » (gesamtTage = 0 → 1/n, n = 1) lui donnait
//         100 % des frais généraux de la période.
//
//  12.08, DÉCISION DE LE PROPRIÉTAIRE : « pas forcément en parts égales, mais divisés
//  PROPORTIONNELLEMENT ». Ma première correction ne répartissait plus rien dès
//  que les Einsatztage manquaient — trop large. La règle est : toujours au
//  prorata, la clé demandée d'abord, sinon la première base qui existe
//  réellement (Schichten, Erlös, coûts déjà portés). Le pool ne reste non
//  réparti que si AUCUNE base ne se mesure.
//  n°87 — et la Defizit-Analyse annonçait, en vert : « ✅ Profitabel — Gewinn
//         −3 570,24 € ». Le verdict n'avait que deux branches quand le moteur
//         en porte trois depuis le n°46 (`erloesFehlt`).
//
//  Les deux se tiennent : le premier fabrique un chiffre faux, le second le
//  décore d'une coche verte.
// ============================================================
import { describe, it, expect } from "vitest";
import { rentabilitaetJeBaustelle, traegtLast } from "../logic.js";

const wirk = (zaehlt) => ({ zaehlt, status: zaehlt ? "ok" : "storniert" });
// `baustellenBasis` compte les Einsatz-TAGE par la clé `baustelle|wi|tag` :
// sans ces deux champs, deux journées distinctes n'en feraient qu'une et le
// banc mesurerait son propre fixture au lieu du moteur.
const einsatz = (baustelle, iso, id, zaehlt = true) => ({
  id, baustelle, kunde: "InfraGo", anr: "", date: new Date(iso + "T08:00:00"),
  wi: 0, tag: iso, stunden: 7.5, wirk: wirk(zaehlt),
});
const pauschal = (betrag, id) => ({ id, kategorie: "psa_kleidung", betrag,
  datum: "2026-08-12", bezeichnung: "Gemeinkosten", wirkung: "pauschal_tage" });

const lauf = (einsaetze, kosten, periode = "tag") => rentabilitaetJeBaustelle({
  einsaetze, lohnBy: {}, fuelBy: {}, erloes: {},
  kostenPositionen: kosten, periode, ankerIso: new Date(2026, 7, 12),
});

describe("n°86 · le pool ne tombe plus sur un chantier qui ne porte rien", () => {
  it("① le défaut, reproduit : seule ligne du jour, Schicht stornierte", () => {
    const r = lauf([einsatz("Z", "2026-08-12", "e1", false)], [pauschal(3570.24, "k1")]);
    const z = r.zeilen.find((x) => x.baustelle === "Z");
    expect(z.pauschalUmlage, "il n'a pas travaillé ce jour-là").toBe(0);
    expect(z.gewinn, "et il ne perd donc rien").toBe(0);
  });

  it("② aucune base ne se mesure → le montant ne disparaît pas, il se dit non réparti", () => {
    const r = lauf([einsatz("Z", "2026-08-12", "e1", false)], [pauschal(3570.24, "k1")]);
    expect(r.pauschal.gesamt).toBe(3570.24);
    expect(r.pauschal.verteilt).toBe(0);
    expect(r.pauschal.gesamt - r.pauschal.verteilt, "l'écart que le bandeau annonce").toBe(3570.24);
    expect(r.pauschal.basen.tage, "et le bandeau ne prétend appliquer aucune clé").toBe(null);
  });

  it("③ un jour NORMAL réparti comme avant — la règle ne casse pas le cas courant", () => {
    const r = lauf([einsatz("A", "2026-08-12", "e1"), einsatz("B", "2026-08-12", "e2")],
      [pauschal(1000, "k1")]);
    const p = Object.fromEntries(r.zeilen.map((x) => [x.baustelle, x.pauschalUmlage]));
    expect(p.A).toBe(500);
    expect(p.B).toBe(500);
    expect(r.pauschal.verteilt).toBe(1000);
  });

  it("④ mélange : celui qui porte prend tout, le spectateur reste à zéro", () => {
    const r = lauf([einsatz("A", "2026-08-12", "e1"), einsatz("Z", "2026-08-12", "e2", false)],
      [pauschal(900, "k1")]);
    const p = Object.fromEntries(r.zeilen.map((x) => [x.baustelle, x.pauschalUmlage]));
    expect(p.A).toBe(900);
    expect(p.Z).toBe(0);
  });

  it("⑤ `traegtLast` dit ce qu'elle nomme — jours OU Schichten", () => {
    expect(traegtLast({ tage: 1, anzahl: 0 })).toBe(true);
    expect(traegtLast({ tage: 0, anzahl: 2 })).toBe(true);
    expect(traegtLast({ tage: 0, anzahl: 0 })).toBe(false);
    expect(traegtLast(null)).toBe(false);
  });
});

// ============================================================
//  n°87 — le verdict à trois branches.
// ============================================================
/** Le verdict de la Defizit-Analyse, extrait de la même décision que le JSX. */
const verdikt = (row) => (row.defizit ? "defizit" : row.erloesFehlt ? "unvollstaendig" : "profitabel");

describe("n°87 · aucun chiffre négatif ne porte de coche verte", () => {
  it("① une perte SANS recette est « incomplet », plus « profitable »", () => {
    const r = lauf([einsatz("A", "2026-08-12", "e1")], [pauschal(500, "k1")]);
    const a = r.zeilen.find((x) => x.baustelle === "A");
    expect(a.gewinn).toBeLessThan(0);
    expect(verdikt(a), "en vert, c'était un mensonge").toBe("unvollstaendig");
  });

  it("② une perte AVEC recette reste un déficit — le n°46 n'est pas défait", () => {
    const r = rentabilitaetJeBaustelle({
      einsaetze: [einsatz("A", "2026-08-12", "e1")], erloes: { e1: 100 },
      kostenPositionen: [pauschal(500, "k1")], periode: "tag", ankerIso: new Date(2026, 7, 12) });
    const a = r.zeilen.find((x) => x.baustelle === "A");
    expect(a.erloes).toBe(100);
    expect(verdikt(a)).toBe("defizit");
  });

  it("③ un vrai bénéfice reste profitable", () => {
    const r = rentabilitaetJeBaustelle({
      einsaetze: [einsatz("A", "2026-08-12", "e1")], erloes: { e1: 900 },
      kostenPositionen: [pauschal(100, "k1")], periode: "tag", ankerIso: new Date(2026, 7, 12) });
    const a = r.zeilen.find((x) => x.baustelle === "A");
    expect(a.gewinn).toBeGreaterThan(0);
    expect(verdikt(a)).toBe("profitabel");
  });

  it("④ AUCUNE ligne du tableau ne peut être « profitabel » avec un Gewinn < 0", () => {
    const r = lauf([einsatz("A", "2026-08-12", "e1"), einsatz("B", "2026-08-12", "e2"),
      einsatz("Z", "2026-08-12", "e3", false)], [pauschal(777, "k1")]);
    for (const z of r.zeilen)
      if (verdikt(z) === "profitabel")
        expect(z.gewinn, `${z.baustelle} annoncée profitable`).toBeGreaterThanOrEqual(0);
  });

  it("⑤ les trois verdicts existent bel et bien — sinon la troisième branche est morte", () => {
    const vus = new Set();
    vus.add(verdikt({ defizit: true }));
    vus.add(verdikt({ erloesFehlt: true }));
    vus.add(verdikt({}));
    expect(vus.size).toBe(3);
  });
});

// ============================================================
//  Le compteur du bandeau — corrigé dans la foulée du n°86.
//  « 3570,24 € auf 1 Baustellen verteilt … — 3570,24 € nicht verteilt » :
//  la phrase se contredisait en dix mots.
// ============================================================
describe("n°86 bis · le bandeau compte les Baustellen qui reçoivent vraiment", () => {
  it("⑥ personne ne porte → « auf 0 Baustellen verteilt »", () => {
    const r = lauf([einsatz("Z", "2026-08-12", "e1", false)], [pauschal(3570.24, "k1")]);
    expect(r.zeilen.length, "la ligne existe au tableau…").toBe(1);
    expect(r.pauschal.anzahlBaustellen, "…mais elle ne reçoit rien").toBe(0);
  });

  it("⑦ deux porteuses et un spectateur → 2, pas 3", () => {
    const r = lauf([einsatz("A", "2026-08-12", "e1"), einsatz("B", "2026-08-12", "e2"),
      einsatz("Z", "2026-08-12", "e3", false)], [pauschal(1000, "k1")]);
    expect(r.zeilen.length).toBe(3);
    expect(r.pauschal.anzahlBaustellen).toBe(2);
  });
});

// ============================================================
//  LA RÈGLE DE LE PROPRIÉTAIRE, 12.08 : « pas forcément en parts égales, mais
//  divisés PROPORTIONNELLEMENT ».
//
//  Ce que ces bancs gardent : dès qu'une base se mesure, le pool se répartit
//  AU PRORATA de cette base — jamais en parts égales, jamais sur une ligne
//  qui ne porte rien. La cascade descend : Einsatztage → Schichten → Erlös →
//  coûts déjà portés. Le « non réparti » n'est plus la règle du cas dégradé,
//  c'est le dernier recours quand plus rien ne se mesure.
// ============================================================
describe("n°86 ter · toujours au prorata, jamais en parts égales", () => {
  it("⑧ des jours INÉGAUX donnent des parts inégales — le cas nominal", () => {
    // A travaille DEUX jours, B un seul → 2/3 et 1/3, pas la moitié chacun.
    const r = lauf([einsatz("A", "2026-08-11", "e1"), einsatz("A", "2026-08-12", "e2"),
      einsatz("B", "2026-08-13", "e3")], [pauschal(900, "k1")], "monat");
    const p = Object.fromEntries(r.zeilen.map((x) => [x.baustelle, x.pauschalUmlage]));
    expect(p.A).toBe(600);
    expect(p.B).toBe(300);
    expect(p.A, "surtout pas 450 / 450").not.toBe(450);
    expect(r.pauschal.basen.tage).toBe("tage");
  });

  it("⑨ sans aucun jour comptant, le prorata prend la base SUIVANTE", () => {
    // Deux lignes sans Einsatztag mais avec des coûts directs très différents :
    // 1 000 € et 3 000 € → le pool se partage 25 / 75, pas 50 / 50.
    const r = rentabilitaetJeBaustelle({
      einsaetze: [], erloes: {}, periode: "jahr", ankerIso: new Date(2026, 7, 12),
      kostenPositionen: [
        { id: "d1", kategorie: "material", betrag: 1000, datum: "2026-08-12",
          baustelle: "A", wirkung: "direkt" },
        { id: "d2", kategorie: "material", betrag: 3000, datum: "2026-08-12",
          baustelle: "B", wirkung: "direkt" },
        pauschal(400, "k1"),
      ] });
    const p = Object.fromEntries(r.zeilen.map((x) => [x.baustelle, x.pauschalUmlage]));
    expect(p.A, "un quart de la charge, comme un quart des coûts").toBe(100);
    expect(p.B).toBe(300);
    expect(p.A, "et surtout PAS la moitié chacun").not.toBe(200);
    expect(r.pauschal.basen.tage, "la base réellement employée est nommée").toBe("direkt");
  });

  it("⑩ le pool « nach Umsatz » retombe sur les jours quand aucun Erlös n'existe", () => {
    const r = lauf([einsatz("A", "2026-08-12", "e1"), einsatz("A", "2026-08-12", "e2"),
      einsatz("B", "2026-08-13", "e3")],
      [{ id: "u1", kategorie: "psa_kleidung", betrag: 300, datum: "2026-08-12",
        bezeichnung: "Umsatzpool", wirkung: "pauschal_umsatz" }], "monat");
    const p = Object.fromEntries(r.zeilen.map((x) => [x.baustelle, x.pauschalUmlage]));
    expect(r.pauschal.basen.umsatz, "pas un euro d'Erlös : on proratise sur les jours").toBe("tage");
    expect(p.A + p.B).toBe(300);
  });

  it("⑪ un spectateur ne reçoit toujours rien — la cascade ne le ressuscite pas", () => {
    const r = lauf([einsatz("A", "2026-08-12", "e1"), einsatz("Z", "2026-08-12", "e2", false)],
      [pauschal(900, "k1")]);
    const p = Object.fromEntries(r.zeilen.map((x) => [x.baustelle, x.pauschalUmlage]));
    expect(p.Z).toBe(0);
    expect(p.A).toBe(900);
  });

  it("⑫ la somme des parts vaut le pool au centime, quelle que soit la base", () => {
    for (const betrag of [100.01, 999.99, 3570.24]) {
      const r = lauf([einsatz("A", "2026-08-12", "e1"), einsatz("B", "2026-08-12", "e2"),
        einsatz("C", "2026-08-12", "e3")], [pauschal(betrag, "k1")]);
      const somme = Math.round(r.zeilen.reduce((s, x) => s + x.pauschalUmlage, 0) * 100) / 100;
      expect(somme, `pool ${betrag}`).toBe(betrag);
    }
  });
});
