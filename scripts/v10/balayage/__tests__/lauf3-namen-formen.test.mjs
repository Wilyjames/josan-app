// ============================================================
//  LAUF 3 · LE PASSAGE AUX FORMES RÉELLES, MESURÉ SUR UN PETIT MONDE EN MÉMOIRE
//
//  BANC PUR. Aucune base, aucun réseau, aucune horloge : il n'appelle que le
//  CŒUR de `lauf3-namen-formen.mjs` (`formenTabelle`, `schluesselErlaubt`,
//  `planFuerSchluessel`, `planBauen`, `portePruefen`), et il lui donne un petit
//  monde écrit ici, à la forme que `app_state` porte sur le staging.
//
//  CE QU'IL PROUVE, chaque fait avec son témoin contraire :
//    ① la table des formes se DÉDUIT du sol : quinze noms, sept A-Nummern, et
//       l'ancienne forme est bien « nr + nom » ; témoin contraire : un sol dont
//       les noms ne portent plus leur code ne produit aucune ligne de nom ;
//    ② une clef permise se renomme, champ par champ, avec le compte exact ;
//    ③ une clef du RÉCIT et une SAUVEGARDE ne bougent pas, et c'est la liste
//       BLANCHE qui le dit, pas une liste noire ;
//    ④ un Mitarbeiter qui n'est pas des quinze ne bouge pas, même quand son nom
//       ressemble (« M16 Lars Frei », « M010 Jonas Weber ») ;
//    ⑤ le passage est IDEMPOTENT : rejoué sur son propre résultat, le plan est
//       vide ; témoin contraire : sur l'entrée d'origine il n'est pas vide ;
//    ⑥ la porte refuse la production, et elle refuse aussi un staging qui
//       porterait la MÊME ref que la production ;
//    ⑦ rien n'est perdu : hors les formes remplacées, le texte d'avant et
//       celui d'après sont le même texte.
// ============================================================
import { describe, it, expect } from "vitest";
import { formenTabelle, schluesselErlaubt, planFuerSchluessel, planBauen,
  portePruefen, ERLAUBTE_SCHLUESSEL, ERZAEHLUNG_UNBERUEHRT, PRAEFIX } from "../lauf3-namen-formen.mjs";

/** Un sol minuscule, à la forme du vrai : `nr` et `name` séparés, l'A-Nummer à
 *  la forme réelle. Trois hommes et deux chantiers suffisent à mesurer. */
const SOL = {
  mitarbeiter: [
    // Le sol écrit le code sous `code` ; le dernier porte `nr`, l'écriture du
    // générateur, pour que les deux voies soient mesurées.
    { id: "m01", code: "M01", name: "Jonas Weber" },
    { id: "m06", code: "M06", name: "Andrei Popescu" },
    { id: "m15", nr: "M15", name: "Burak Şahin" },
  ],
  baustellen: [
    { key: "B01", anr: "A9001001" },
    { key: "B02", anr: "A9001002" },
  ],
};

const TABELLE = formenTabelle(SOL);

describe("LAUF 3 · le passage du staging aux formes réelles", () => {
  it("① la table des formes se déduit du sol, et l'ancienne forme est « nr + nom »", () => {
    expect(TABELLE).toEqual([
      { von: "M01 Jonas Weber", nach: "Jonas Weber", art: "name", wer: "m01" },
      { von: "M06 Andrei Popescu", nach: "Andrei Popescu", art: "name", wer: "m06" },
      { von: "M15 Burak Şahin", nach: "Burak Şahin", art: "name", wer: "m15" },
      { von: "A-VT2609-9001", nach: "A9001001", art: "anr", wer: "B01" },
      { von: "A-VT2609-9002", nach: "A9001002", art: "anr", wer: "B02" },
    ]);
    // Le témoin contraire : un homme SANS code ne produit aucune ligne de nom.
    // Sans cela la table aurait porté « undefined Jonas Weber », une forme que
    // rien ne porte, et l'outil aurait annoncé un travail qui n'existe pas.
    const deja = formenTabelle({ mitarbeiter: [{ id: "m01", name: "Jonas Weber" }],
      baustellen: [{ key: "B01", anr: "A9001001" }] });
    expect(deja.filter((x) => x.art === "name")).toEqual([]);
    expect(deja).toHaveLength(1);
    // Et une table vide est une erreur FRANCHE, pas un outil muet.
    expect(() => formenTabelle({ mitarbeiter: [], baustellen: [] })).toThrow(/table des formes est vide/);
  });

  it("② une clef permise se renomme, avec le compte exact de chaque forme", () => {
    const texte = JSON.stringify({ mitarbeiter: [
      { id: "m01", name: "M01 Jonas Weber" }, { id: "m06", name: "M06 Andrei Popescu" }] });
    const p = planFuerSchluessel("app:stammdaten", texte, TABELLE);
    expect(p).toBeTruthy();
    expect(p.ersetzungen.map((x) => [x.wer, x.anzahl])).toEqual([["m01", 1], ["m06", 1]]);
    expect(JSON.parse(p.nachher).mitarbeiter.map((m) => m.name)).toEqual(["Jonas Weber", "Andrei Popescu"]);
    // Un plan de semaine porte le même homme plusieurs fois : le compte suit.
    const semaine = JSON.stringify({ blocks: [{ pers: [
      { gemeldet: "M01 Jonas Weber" }, { gemeldet: "M01 Jonas Weber" }, { gemeldet: "M06 Andrei Popescu" }] }],
      kunde: "DB InfraGO A-VT2609-9001" });
    const q = planFuerSchluessel("plan:week:30.11-06.12.26", semaine, TABELLE);
    expect(q.ersetzungen.find((x) => x.wer === "m01").anzahl).toBe(2);
    expect(q.ersetzungen.find((x) => x.wer === "B01").anzahl).toBe(1);
    expect(q.nachher).toContain("DB InfraGO A9001001");
  });

  it("③ le récit et les sauvegardes ne bougent pas, et c'est la liste blanche qui le dit", () => {
    const phrase = JSON.stringify([{ text: "M01 Jonas Weber hat die Schicht bestätigt (A-VT2609-9001)" }]);
    // Les deux clefs de l'archive par tranches de jour, nées de la clause 480,
    // sont du RÉCIT comme le journal lui-même ; leurs noms se lisent chez leur
    // producteur (src/lib/verlauf.js : `EVENTLOG_ARCHIV_TAG_PRAEFIX` et
    // `EVENTLOG_ARCHIV_STAND_KEY`), jamais devinés.
    for (const key of ["state:eventlog", "state:eventlog_archiv",
      "state:eventlog_archiv_tag_2026-12-01", "state:eventlog_archiv_stand",
      "state:notifv2", "state:msgs",
      "chat:konv:b_21-09-27-09-26_b0",
      "chat:konv:d_b_28-09-04-10-26_b0_m01-jonas-weber__m02-emre-kaya",
      `${PRAEFIX}:app:stammdaten:2026-10-08T00-00-00-000Z`,
      "backup:admin_reset:latest", "backup:semis-staging:app:stammdaten:x",
      "backup:vor_wiederherstellung:t:state:material"]) {
      expect(schluesselErlaubt(key), `${key} ne doit pas être permise`).toBe(false);
      expect(planFuerSchluessel(key, phrase, TABELLE), `${key} ne doit produire aucun plan`).toBeNull();
    }
    // Le témoin contraire, sur LE MÊME TEXTE : une clef permise, elle, change.
    expect(planFuerSchluessel("app:stammdaten", phrase, TABELLE)).toBeTruthy();
    // La liste blanche est bien une liste blanche : une clef inconnue est
    // refusée par défaut, et non acceptée faute d'être interdite.
    expect(schluesselErlaubt("state:une_clef_que_personne_n_a_prevue")).toBe(false);
    // Et le récit reste NOMMÉ dans le fichier, pour que le choix se lise.
    expect(ERZAEHLUNG_UNBERUEHRT).toContain("state:eventlog");
    expect(ERZAEHLUNG_UNBERUEHRT).toContain("state:eventlog_archiv_tag_*");
    expect(ERZAEHLUNG_UNBERUEHRT).toContain("state:eventlog_archiv_stand");
    expect(ERZAEHLUNG_UNBERUEHRT).toContain("backup:*");
    expect(ERLAUBTE_SCHLUESSEL.length).toBeGreaterThan(10);
  });

  it("④ un homme qui n'est pas des quinze ne bouge pas, même quand son nom ressemble", () => {
    const texte = JSON.stringify({ mitarbeiter: [
      { id: "m16", name: "M16 Lars Frei" },
      { id: "x", name: "M010 Jonas Weber" },
      { id: "y", name: "Jonas Weber" },
      { id: "m01", name: "M01 Jonas Weber" }] });
    const p = planFuerSchluessel("app:stammdaten", texte, TABELLE);
    const apres = JSON.parse(p.nachher).mitarbeiter.map((m) => m.name);
    // « M16 Lars Frei » n'est pas des quinze : intact. « Jonas Weber » seul est
    // déjà à la forme : intact. Seul « M01 Jonas Weber » change.
    expect(apres[0]).toBe("M16 Lars Frei");
    expect(apres[2]).toBe("Jonas Weber");
    expect(apres[3]).toBe("Jonas Weber");
    // LE CAS QUI MORD, et il est gardé exprès : « M010 Jonas Weber » contient
    // « M01 » suivi de « 0 Jonas Weber », donc la forme exacte « M01 Jonas
    // Weber » ne s'y trouve PAS, et l'homme reste intact. C'est le découpage
    // sur la chaîne ENTIÈRE qui le garantit, pas une frontière de mot.
    expect(apres[1]).toBe("M010 Jonas Weber");
    expect(p.ersetzungen).toHaveLength(1);
    expect(p.ersetzungen[0].anzahl).toBe(1);
  });

  it("⑤ le passage est idempotent : rejoué sur son résultat, le plan est vide", () => {
    const eintraege = [
      { key: "app:stammdaten", value: JSON.stringify({ mitarbeiter: [{ name: "M01 Jonas Weber" }] }) },
      { key: "state:projekte", value: JSON.stringify([{ anr: "A-VT2609-9002" }]) },
      { key: "state:eventlog", value: JSON.stringify([{ text: "M01 Jonas Weber" }]) },
    ];
    const premier = planBauen(eintraege, TABELLE);
    // Témoin positif : le premier passage trouve bien quelque chose, et il
    // laisse le récit tranquille.
    expect(premier.map((p) => p.key)).toEqual(["app:stammdaten", "state:projekte"]);
    const apres = eintraege.map((e) => {
      const p = premier.find((x) => x.key === e.key);
      return { key: e.key, value: p ? p.nachher : e.value };
    });
    expect(planBauen(apres, TABELLE)).toEqual([]);
    // Et le récit a gardé son mot, après comme avant.
    expect(apres[2].value).toContain("M01 Jonas Weber");
  });

  it("⑥ la porte refuse la production, et refuse deux refs identiques", () => {
    expect(() => portePruefen("production", { staging: "aaa", produktion: "bbb" }))
      .toThrow(/n'écrit que sur le staging/);
    expect(() => portePruefen("staging", { staging: undefined, produktion: "bbb" }))
      .toThrow(/ref du staging est inconnue/);
    // Le piège : un .env mal rempli où les deux mondes portent la MÊME ref.
    // Le nom du monde dirait « staging » et la requête partirait en production.
    expect(() => portePruefen("staging", { staging: "aaa", produktion: "aaa" }))
      .toThrow(/la MÊME/);
    // Le témoin positif : un staging distinct passe, et rend sa ref.
    expect(portePruefen("staging", { staging: "aaa", produktion: "bbb" })).toBe("aaa");
    // Et un monde sans production du tout passe aussi : l'absence d'une ref de
    // production n'est pas une ref de production.
    expect(portePruefen("staging", { staging: "aaa" })).toBe("aaa");
  });

  it("⑦ rien n'est perdu : hors les formes remplacées, les deux textes sont le même", () => {
    const texte = JSON.stringify({ a: 1, b: "M01 Jonas Weber", c: ["A-VT2609-9001", "rien"],
      d: { e: "M06 Andrei Popescu", f: 42.17 } });
    const p = planFuerSchluessel("state:dokumente", texte, TABELLE);
    // On rejoue le remplacement À L'ENVERS sur le résultat : on doit retomber
    // EXACTEMENT sur le texte d'origine. C'est la preuve qu'aucun autre signe
    // n'a été touché, et elle ne recopie pas l'implémentation.
    let retour = p.nachher;
    for (const f of [...p.ersetzungen].reverse()) retour = retour.split(f.nach).join(f.von);
    expect(retour).toBe(texte);
    // Et les nombres n'ont pas bougé d'un centime : 42,17 est encore là.
    expect(JSON.parse(p.nachher).d.f).toBe(42.17);
    expect(JSON.parse(p.nachher).a).toBe(1);
  });
});
