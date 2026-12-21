// ============================================================
//  BANC · SMART lot C partie 2 — LA GRAMMAIRE DÉCOUPE, ELLE NE DEVINE PAS.
//
//  07.10.2026, concept V2 §3 et §6. Trois choses se mesurent ici, et rien
//  d'autre : ce que la grammaire COMPREND (les cases et leur provenance), ce
//  qu'elle DIT ne pas avoir compris (`fehlt`), et la famille du Faktenraum
//  qu'elle pose quand les cases suffisent.
//
//  Le corpus n'est pas inventé : ce sont les 197 phrases du catalogue
//  (`lib/smart/katalog.js`), celles que l'app promet à l'écran. Une phrase du
//  catalogue que la grammaire ne lit pas n'est pas cachée : elle est comptée,
//  et le plafond ne peut que descendre.
// ============================================================
import { describe, it, expect } from "vitest";
import { lesen, zuFrage, zeitAus, spracheRaten, fastGleich, FAMILIE } from "../grammatik.js";
import { FRAGE, frageErkennen, frageStellen, woerterDerWelt } from "../faktenraum.js";
import { SMART_KATALOG } from "../../smart/katalog.js";

/** Les mots de la maison, comme l'hôte les passera : des noms, rien de plus. */
const WOERTER = {
  baustellen: ["Hanau", "Bf Lambrecht", "Niederbrechen", "Kandel"],
  kunden: ["Infrago", "FWD", "FSG"],
  personen: ["Alain Nguemnang", "Linus Tannreich", "Dylan Rühl"],
  funktionen: ["SA", "SIPO", "BÜP", "HFE"],
};
const JETZT = new Date(2026, 9, 7, 9, 0, 0);
const lire = (t) => lesen(t, { woerter: WOERTER, jetzt: JETZT });

describe("UNITÉ · ① la question du 01.10, celle qui a montré la limite", () => {
  it("« Wer am von 02.october 2026 » : le qui, la date, et la journée", () => {
    const l = lire("Wer am von 02.october 2026");
    expect(l.verb).toBe("wer");
    expect(l.zeit).not.toBeNull();
    expect(l.zeit.datum).toEqual({ tag: 2, monat: 10, jahr: 2026 });
    const f = zuFrage(l);
    expect(f.familie).toBe(FAMILIE.TAGESLAGE);
    expect(f.fehlt).toEqual([]);
  });

  it("elle dit AUSSI ce qu'elle a compris, case par case", () => {
    const l = lire("Wer am von 02.october 2026");
    const felder = l.verstanden.map((x) => x.feld);
    expect(felder).toContain("verb");
    expect(felder).toContain("zeit");
    expect(l.verstanden.find((x) => x.feld === "zeit").text).toContain("2");
  });
});

describe("UNITÉ · ② les familles sont celles du Faktenraum, pas des jumelles", () => {
  it("chaque famille de la grammaire existe dans FRAGE", () => {
    for (const v of Object.values(FAMILIE)) expect(Object.values(FRAGE)).toContain(v);
  });
});

describe("UNITÉ · ③ le temps, sous toutes ses formes", () => {
  it("la date ISO, la date pointée et le mois en toutes lettres", () => {
    expect(zeitAus("2026-10-02").datum).toEqual({ tag: 2, monat: 10, jahr: 2026 });
    expect(zeitAus("am 2.10.2026").datum).toEqual({ tag: 2, monat: 10, jahr: 2026 });
    expect(zeitAus("le 2 octobre").datum).toEqual({ tag: 2, monat: 10, jahr: null });
  });

  it("« morgen », « demain », « jutro » tombent sur le jour suivant", () => {
    for (const mot of ["morgen", "demain", "tomorrow", "yarin", "jutro", "maine"]) {
      expect(zeitAus(mot, JETZT).iso).toBe("2026-10-08");
    }
  });

  it("la semaine calendaire, la semaine prochaine, le jour et la trace", () => {
    expect(zeitAus("in KW 42").kw).toBe(42);
    expect(zeitAus("nächste Woche").naechsteWoche).toBe(true);
    expect(zeitAus("Freitag Nacht").wochentag).toBe(4);
    expect(zeitAus("Freitag Nacht").spur).toBe("N");
  });

  it("« von 22 bis 6 » est une plage, et la date ne devient pas une heure", () => {
    expect(zeitAus("am 2.10. von 22 bis 6").uhrzeit).toEqual({ von: "22:00", bis: "06:00" });
  });

  it("une phrase sans temps rend null, elle ne rend pas aujourd'hui", () => {
    expect(zeitAus("Wer hat nicht bestätigt?")).toBeNull();
  });
});

describe("UNITÉ · ④ les mots viennent de la maison, et les fautes sont tolérées", () => {
  it("le chantier, le client, la personne et la fonction se lisent dans la liste donnée", () => {
    const l = lire("Wer kann die SA in Hanau für Infrago machen?");
    expect(l.ort).toBe("Hanau");
    expect(l.kunde).toBe("Infrago");
    expect(l.funktion).toBe("SA");
  });

  it("une faute d'une lettre sur un nom est lue, et la lecture se déclare incertaine", () => {
    const l = lire("Wer arbeitet am 2.10. in Hanua?");
    expect(l.ort).toBe("Hanau");
    expect(l.sicher).toBe(false);
    expect(l.verstanden.find((x) => x.feld === "ort").text).toBe("hanua");
  });

  it("sans liste de la maison, aucun lieu n'est inventé, et le manque est nommé", () => {
    const l = lesen("Wer arbeitet am 2.10. in Hanau?", { jetzt: JETZT });
    expect(l.ort).toBeNull();
    expect(l.fehlt).toContain("ort");
  });

  it("la tolérance s'arrête à une lettre, et jamais sur un mot court", () => {
    expect(fastGleich("hanau", "hanua")).toBe(true);
    expect(fastGleich("hanau", "hamburg")).toBe(false);
    expect(fastGleich("sa", "so")).toBe(false);
  });
});

describe("UNITÉ · ⑤ les six langues, et les langues mêlées", () => {
  const questions = {
    de: "Wer arbeitet am 2.10.?",
    fr: "Qui travaille le 2 octobre ?",
    en: "Who works on October 2?",
    tr: "2 Ekim'de kim çalışıyor?",
    pl: "Kto pracuje 2 października?",
    ro: "Cine lucrează pe 2 octombrie?",
  };
  for (const [sprache, frage] of Object.entries(questions)) {
    it(`${sprache} : la question de la journée se lit et se pose`, () => {
      const l = lire(frage);
      expect(l.verb).toBe("wer");
      expect(l.zeit && l.zeit.datum).toEqual({ tag: 2, monat: 10, jahr: null });
      expect(zuFrage(l).familie).toBe(FAMILIE.TAGESLAGE);
    });
  }

  it("deux langues dans une phrase ne la font pas tomber", () => {
    const l = lire("Who kann die SIPO in Kandel am 2.10. machen?");
    expect(l.verb).toBe("wer");
    expect(l.funktion).toBe("SIPO");
    expect(zuFrage(l).familie).toBe(FAMILIE.WER_KANN);
  });

  it("la langue devinée est dite, et l'hôte peut la proposer", () => {
    expect(spracheRaten("Qui travaille demain ?")).toBe("fr");
    expect(spracheRaten("", "ro")).toBe("ro");
  });
});

describe("UNITÉ · ⑥ ce qui manque est nommé, rien n'est deviné", () => {
  it("« Wer kann die SA machen ? » sans jour : la famille attend le temps", () => {
    const f = zuFrage(lire("Wer kann die SA machen?"));
    expect(f.familie).toBeNull();
    expect(f.fehlt).toContain("zeit");
  });

  it("une phrase vide ne comprend rien, et le dit", () => {
    const l = lire("");
    expect(l.verstanden).toEqual([]);
    expect(l.sicher).toBe(false);
    expect(zuFrage(l).familie).toBeNull();
  });

  it("« Was fehlt mir noch für morgen ? » pose la Schicht, pas la journée", () => {
    expect(zuFrage(lire("Was fehlt mir noch für morgen?")).familie).toBe(FAMILIE.WAS_FEHLT);
  });

  it("« Welche Abweichungen sind offen ? » pose la qualité", () => {
    expect(zuFrage(lire("Welche Abweichungen sind offen?")).familie).toBe(FAMILIE.ABWEICHUNGEN);
  });

  it("« Bereite die Leistungsnachweise der KW 40 für Infrago vor. » pose le LN", () => {
    const f = zuFrage(lire("Bereite die Leistungsnachweise der KW 40 für Infrago vor."));
    expect(f.familie).toBe(FAMILIE.LN_VORBEREITEN);
    expect(f.parameter).toEqual({ kw: 40, kunde: "Infrago" });
  });
});

describe("CHAÎNE · ⑦ le Faktenraum prend la grammaire comme SECOND lecteur", () => {
  const WELT = {
    jetzt: JETZT,
    data: {
      stammdaten: {
        mitarbeiter: [{ name: "Alain Nguemnang" }, { name: "Linus Tannreich" }],
        kunden: ["Infrago", "FWD"],
      },
      weeks: [{ monday: "2026-10-05", blocks: [{ titles: ["Kandel", "", "", "", "", "", ""] }] }],
    },
  };
  const KONTEXT = { drole: "qm", schreibRechte: {}, person: null };

  it("les mots de la maison se lisent là où ils vivent déjà", () => {
    const w = woerterDerWelt(WELT);
    expect(w.baustellen).toContain("Kandel");
    expect(w.kunden).toContain("Infrago");
    expect(w.personen).toContain("Alain Nguemnang");
    expect(w.funktionen.length).toBeGreaterThan(0);
  });

  //  CE QUE LA GRAMMAIRE AJOUTE, mesuré et pas raconté : quand les motifs
  //  tombent sur leur règle LARGE (« le mot et la date suffisent »), elle lit
  //  la fonction nommée et pose la question des candidats. La phrase porte en
  //  plus deux fautes de frappe, que les motifs ne pardonnent pas.
  it("la règle large des motifs est affinée par la grammaire", () => {
    const satz = "Wer kan morgen die BÜP in Kandel ubernehmn?";
    const motiv = frageErkennen(satz);
    expect(motiv.id).toBe(FRAGE.TAGESLAGE);
    expect(motiv.nurWortUndDatum).toBe(true);
    const r = frageStellen(satz, { drole: "einsatzleiter", schreibRechte: {} }, WELT);
    expect(r.erkannt).toBe(true);
    expect(r.frage).toBe(FRAGE.WER_KANN);
  });

  it("un motif précis garde la main, la grammaire ne le contredit jamais", () => {
    const satz = "Welche Maßnahmen sind überfällig?";
    expect(frageErkennen(satz).id).toBe(FRAGE.ABWEICHUNGEN);
    expect(frageStellen(satz, KONTEXT, WELT).frage).toBe(FRAGE.ABWEICHUNGEN);
  });

  it("une phrase que personne ne lit reste non reconnue, sans réponse devinée", () => {
    const r = frageStellen("Mach mir einen Kaffee", KONTEXT, WELT);
    expect(r.erkannt).toBe(false);
    expect(r.antwort).toBeNull();
    expect(r.refus).not.toBeNull();
  });

  it("une source absente ne fabrique aucun mot", () => {
    const w = woerterDerWelt({ data: {} });
    expect(w.baustellen).toEqual([]);
    expect(w.personen).toEqual([]);
    expect(w.kunden).toEqual([]);
  });
});

describe("CHAÎNE · ⑧ le corpus du catalogue, phrase par phrase", () => {
  const gelesen = SMART_KATALOG.map((e) => ({ e, l: lire(e.satz) }));
  const stumm = gelesen.filter(({ l }) => l.verstanden.length === 0);

  it("chaque phrase du catalogue rend au moins une case comprise", () => {
    // Le plafond ne monte jamais. Les phrases muettes sont NOMMÉES, pour que
    // personne n'ait à deviner lesquelles le jour où il le fait descendre.
    expect(stumm.map(({ e }) => `${e.id}: ${e.satz}`)).toEqual([]);
  });

  //  LE PLAFOND EST À ZÉRO, et il ne peut que le rester : les 197 phrases du
  //  catalogue portent toutes un verbe que la grammaire connaît. Une phrase
  //  ajoutée demain avec un verbe inconnu rougit ici, et c'est le but : le
  //  catalogue promet à l'écran ce que Josan sait entendre.
  it("chaque phrase du catalogue porte un verbe reconnu", () => {
    const ohneVerb = gelesen.filter(({ l }) => !l.verb);
    expect(ohneVerb.map(({ e }) => `${e.id}: ${e.satz}`)).toEqual([]);
  });

  //  UNE PHRASE DU CATALOGUE EST UN MODÈLE, PAS UNE QUESTION. « Wer arbeitet
  //  an einem bestimmten Tag ? » ne porte aucun jour : c'est la question
  //  RÉELLE qui en portera un. La grammaire a donc raison de ne pas poser de
  //  famille, et elle doit dire ce qu'elle attend. Ce que ce banc interdit,
  //  c'est de poser une AUTRE famille que celle annoncée.
  it("une phrase du catalogue pose sa famille, ou nomme ce qui lui manque", () => {
    const mitFamilie = SMART_KATALOG.filter((e) => e.familie);
    expect(mitFamilie.length).toBeGreaterThan(0);
    const falsch = mitFamilie
      .map((e) => ({ e, f: zuFrage(lire(e.satz)) }))
      .filter(({ e, f }) => (f.familie ? f.familie !== e.familie : f.fehlt.length === 0));
    expect(falsch.map(({ e, f }) => `${e.id}: ${e.familie} lu comme ${f.familie}`)).toEqual([]);
  });

  it("la même phrase, remplie de vraies valeurs, pose bien sa famille", () => {
    const fallbeispiele = [
      ["Wer arbeitet am 2.10.?", FAMILIE.TAGESLAGE],
      ["Wer ist am 2.10. frei?", FAMILIE.TAGESLAGE],
      ["Wer kann die SIPO in Kandel am 2.10. übernehmen?", FAMILIE.WER_KANN],
      ["Bereite die Leistungsnachweise der KW 40 für Infrago vor.", FAMILIE.LN_VORBEREITEN],
      ["Welche Maßnahmen sind überfällig?", FAMILIE.ABWEICHUNGEN],
      ["Welche Abweichungen gibt es in Kandel?", FAMILIE.ABWEICHUNGEN],
    ];
    for (const [satz, familie] of fallbeispiele) {
      expect(`${satz} → ${zuFrage(lire(satz)).familie}`).toBe(`${satz} → ${familie}`);
    }
  });
});
