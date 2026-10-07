// ============================================================
//  SMART · LOT E, PARTIE 1 — LE BANC DE « VERBUNDEN ».
//  (Concept Assistent V5 + SMART, version 2, §2.4.)
//
//  CE QU'IL DÉFEND, dans l'ordre d'importance :
//   ① LES TROIS ÉTATS NE SE CONFONDENT PAS. Un groupe LU avec zéro entrée
//     (« rien n'est relié ») n'est pas un groupe NON LU (« je ne sais pas »),
//     et un groupe non lu faute de source n'est pas un groupe non lu faute de
//     code. Trois faits, et le §2.4 n'en nomme qu'un : c'est à ce fichier de
//     tenir les trois distincts.
//   ② AUCUN CALCUL NEUF. Le volet appelle `weekEinsaetze`, `maPlanbar`,
//     `nkFuerProbe`, `entscheidungenFuer`. Les cas ci-dessous construisent un
//     monde, appellent AUSSI la fonction d'origine, et comparent : si le volet
//     se mettait à juger par lui-même, les deux divergeraient.
//   ③ AUCUN NOMBRE DANS UN TEXTE, AUCUNE VUE INVENTÉE. Une phrase qui porte
//     son nombre n'est pas traduisible ; un `ziel.view` qui n'existe pas dans
//     la matrice mène à un écran blanc.
// ============================================================
import { describe, it, expect } from "vitest";
import { verbundenFuer, verbundenStand, VERBUNDEN_DIMENSIONEN, VERBUNDEN_GRUND }
  from "../verbunden.js";
import { DISPO_ALLOW } from "../../roles.js";
import { emptyBlock, weekEinsaetze, setBestaetigungsTor } from "../../woche.js";
import { maPlanbar } from "../../../modules/verwaltung/logic.js";

const ALLE_ANSICHTEN = new Set(Object.values(DISPO_ALLOW).flat());

const MO = 0, DI = 1;
const machePers = (funktion, name) => {
  const perDay = Array.from({ length: 7 }, () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" }));
  [MO, DI].forEach((d) => { perDay[d] = { funktion, gemeldet: name, abgerechnet: "", auto: "" }; });
  return { perDay };
};

/** Une semaine inventée, et elle le dit : deux hommes, deux jours, un chantier. */
function macheWoche() {
  const b = emptyBlock();
  b.titles[MO] = "Kandel";
  b.titles[DI] = "Kandel";
  [MO, DI].forEach((d) => {
    b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", kunde: "InfraGO", anr: "A-9001" };
  });
  b.pers = [machePers("100 SI", "Adel Mansour"), machePers("150 SA", "Bea Bauer")];
  return { tag: "05.10-11.10.26", monday: new Date(2026, 9, 5).toISOString(), blocks: [b] };
}

const WOCHE = macheWoche();

const DOK_TYPEN = [
  { id: "t1", name: "Bahnübergangsposten-Schein", voraussetzung: true, funktionen: [] },
];
const MA_DOKUMENTE = [
  { id: "d1", maName: "Adel Mansour", typId: "t1", ablaufAm: "2020-01-01", pruefung: "geprueft" },
];

/** Tous les groupes d'un résultat, à plat, par titre. */
const nachTitel = (r) => Object.fromEntries(r.gruppen.map((g) => [g.titel, g]));

describe("SMART · E1 · les trois états d'un groupe", () => {
  it("①  un monde VIDE ne rend aucun groupe lu — et nomme la source qui manque", () => {
    const r = verbundenFuer({ art: "person", name: "Adel Mansour" }, {});
    expect(r.gruppen.length, "les groupes sont nommés même quand ils sont muets")
      .toBeGreaterThan(5);
    for (const g of r.gruppen) {
      expect(g.gelesen, `« ${g.titel} » prétend avoir lu un monde vide`).toBe(false);
      expect(g.grund, `« ${g.titel} » est muet sans dire pourquoi`).toBeTruthy();
      expect(VERBUNDEN_GRUND[g.grund], `motif inconnu : ${g.grund}`).toBeTruthy();
      expect(g.eintraege, "un groupe non lu ne porte JAMAIS d'entrée").toEqual([]);
    }
    const stand = verbundenStand(r);
    expect(stand.gelesen).toBe(0);
    expect(stand.gesamt).toBe(r.gruppen.length);
  });

  it("②  « pas de source » et « pas encore branché » ne se confondent pas", () => {
    const r = verbundenFuer({ art: "person", name: "Adel Mansour" }, {});
    const g = nachTitel(r);
    expect(g["Schichten"].grund, "la source manque au monde").toBe("quelle_fehlt");
    expect(g["Fahrzeug"].grund, "le lecteur n'est pas écrit : c'est une dette de code, pas une absence")
      .toBe("nicht_angeschlossen");
    // `{}` EST un monde lu — c'est la règle de `fileGelesen` (« `null` ≠ un
    // objet vide ») : ce qui manque alors n'est pas la file, c'est le profil.
    expect(g["Offene Aufgaben"].grund).toBe("ohne_profil");
    // Et un monde ABSENT, lui, manque bien de source.
    const ohneWelt = nachTitel(verbundenFuer({ art: "person", name: "Adel Mansour" }, null,
      { profil: "einsatzleiter" }));
    expect(ohneWelt["Offene Aufgaben"].grund).toBe("quelle_fehlt");
  });

  it("③  un groupe LU et VIDE dit « rien », pas « je ne sais pas »", () => {
    setBestaetigungsTor(null);
    // Le monde porte bien les semaines ; simplement, cet homme n'y est pas.
    const r = verbundenFuer({ art: "person", name: "Niemand Hier" }, { weeks: [WOCHE] });
    const g = nachTitel(r)["Schichten"];
    expect(g.gelesen, "la source a été lue").toBe(true);
    expect(g.grund).toBe(null);
    expect(g.eintraege, "…et elle ne contient rien pour lui").toEqual([]);
  });

  it("④  sans profil, la file des tâches ne se lit pas — elle porte des droits", () => {
    // `kompass.js` garde `entscheidungenAlle` PRIVÉE, « pour qu'on voie qu'aucun
    // droit n'est contourné ». Le volet n'a aucune liste fermée pour le borner :
    // il exige donc le profil, et le dit.
    const ohne = nachTitel(verbundenFuer({ art: "person", name: "Adel Mansour" }, { jetzt: "2026-10-07" }));
    expect(ohne["Offene Aufgaben"].gelesen).toBe(false);
    expect(ohne["Offene Aufgaben"].grund).toBe("ohne_profil");
    const mit = nachTitel(verbundenFuer({ art: "person", name: "Adel Mansour" },
      { jetzt: "2026-10-07" }, { profil: "einsatzleiter" }));
    expect(mit["Offene Aufgaben"].gelesen, "avec un profil, elle se lit").toBe(true);
  });
});

describe("SMART · E1 · le volet n'établit aucun fait", () => {
  it("⑤  les vacations viennent de `weekEinsaetze`, au nom EFFECTIF", () => {
    setBestaetigungsTor(null);
    const r = nachTitel(verbundenFuer({ art: "person", name: "Adel Mansour" }, { weeks: [WOCHE] }));
    const g = r["Schichten"];
    expect(g.gelesen).toBe(true);
    // La SOURCE, appelée ici même : si le volet jugeait par lui-même, les deux
    // nombres divergeraient au premier changement de la règle du nom.
    const direkt = weekEinsaetze(WOCHE).filter((e) => e.name === "Adel Mansour").length;
    expect(direkt, "le fixture porte bien des vacations").toBeGreaterThan(0);
    expect(g.eintraege.reduce((s, e) => s + (e.zahl || 0), 0)).toBe(direkt);
  });

  it("⑥  les pièces viennent de `maPlanbar`, motif par motif", () => {
    const welt = { maDokumente: MA_DOKUMENTE, dokumentTypen: DOK_TYPEN, jetzt: "2026-10-07" };
    const g = nachTitel(verbundenFuer({ art: "person", name: "Adel Mansour" }, welt))["Unterlagen & Fristen"];
    expect(g.gelesen).toBe(true);
    const direkt = maPlanbar(MA_DOKUMENTE, DOK_TYPEN, [], new Date("2026-10-07"), null);
    // Autant d'entrées que de motifs — pas une de plus, pas une de moins.
    if (direkt.gruende.length) {
      expect(g.eintraege.length).toBe(direkt.gruende.length);
      expect(g.eintraege.some((e) => e.namen.includes("Bahnübergangsposten-Schein"))).toBe(true);
    } else {
      expect(g.eintraege.length).toBe(1);
    }
  });

  it("⑦  les personnes d'une Baustelle sortent du plan, dédoublonnées", () => {
    setBestaetigungsTor(null);
    const g = nachTitel(verbundenFuer({ art: "baustelle", name: "Kandel" }, { weeks: [WOCHE] }))["Personen"];
    expect(g.gelesen).toBe(true);
    expect(g.eintraege).toHaveLength(1);
    expect(g.eintraege[0].namen.sort()).toEqual(["Adel Mansour", "Bea Bauer"]);
    expect(g.eintraege[0].zahl, "le nombre voyage à côté du texte").toBe(2);
  });
});

describe("SMART · E1 · ce qui sort est montrable", () => {
  const alleGruppen = () => [
    ...verbundenFuer({ art: "person", name: "Adel Mansour" },
      { weeks: [WOCHE], maDokumente: MA_DOKUMENTE, dokumentTypen: DOK_TYPEN, jetzt: "2026-10-07" },
      { profil: "einsatzleiter" }).gruppen,
    ...verbundenFuer({ art: "baustelle", name: "Kandel" },
      { weeks: [WOCHE], nichtkonformitaeten: [], jetzt: "2026-10-07" },
      { profil: "einsatzleiter" }).gruppen,
    ...verbundenFuer({ art: "schicht", sid: "s-1" },
      { weeks: [WOCHE], jetzt: "2026-10-07" }, { profil: "einsatzleiter" }).gruppen,
  ];

  it("⑧  aucune phrase ne porte de nombre ni de nom propre", () => {
    setBestaetigungsTor(null);
    for (const g of alleGruppen()) {
      for (const e of g.eintraege) {
        expect(e.text, `« ${e.text} » porte un chiffre : elle ne se traduit plus`)
          .not.toMatch(/\d/);
        for (const n of e.namen)
          expect(e.text, `« ${e.text} » contient le nom « ${n} »`).not.toContain(n);
      }
    }
  });

  it("⑨  chaque `ziel.view` existe dans la matrice des vues", () => {
    setBestaetigungsTor(null);
    let gesehen = 0;
    for (const g of alleGruppen()) {
      for (const e of g.eintraege) {
        if (!e.ziel || !e.ziel.view) continue;
        gesehen += 1;
        expect(ALLE_ANSICHTEN.has(e.ziel.view), `vue inconnue : « ${e.ziel.view} »`).toBe(true);
      }
    }
    // Un balayage qui ne voit aucune cible rendrait « aucune vue inventée »
    // sans rien mesurer — le faux vert que ce dépôt traque depuis le n°97.
    expect(gesehen, "aucune cible parcourue : le garde est aveugle").toBeGreaterThan(0);
  });

  it("⑩  chaque dimension est l'une des sept du §2.5", () => {
    setBestaetigungsTor(null);
    for (const g of alleGruppen())
      expect(VERBUNDEN_DIMENSIONEN, `« ${g.titel} » porte « ${g.dimension} »`)
        .toContain(g.dimension);
  });

  it("⑪  chaque entrée porte les quatre champs, et `zahl` n'est jamais 0 déguisé", () => {
    setBestaetigungsTor(null);
    for (const g of alleGruppen()) {
      for (const e of g.eintraege) {
        expect(Object.keys(e).sort()).toEqual(["namen", "text", "zahl", "ziel"]);
        expect(Array.isArray(e.namen)).toBe(true);
        expect(e.zahl === null || Number.isFinite(e.zahl),
          "un nombre inconnu est `null`, jamais 0").toBe(true);
      }
    }
  });
});

describe("SMART · E1 · un objet qu'on ne sait pas lire", () => {
  it("⑫  ne reçoit AUCUN groupe — un volet vide affirmerait que rien n'est relié", () => {
    for (const quoi of [null, {}, { art: "person" }, { art: "haus", name: "X" }, { art: "schicht" }]) {
      const r = verbundenFuer(quoi, { weeks: [WOCHE] });
      expect(r.gruppen, `« ${JSON.stringify(quoi)} » a reçu des groupes`).toEqual([]);
    }
  });
});
