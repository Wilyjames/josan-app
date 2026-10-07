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
// Les producteurs eux-mêmes : chaque cas compare le volet à SA source.
import { lnWarteschlange, dossierMeta } from "../../../modules/ln/dossier.js";
import { wasFehlt, zeitbefundId } from "../../../modules/zeitbefund/logic.js";
import { fahrzeugFuerMitarbeiterAm } from "../../../modules/fuhrpark/logic.js";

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
    // « Fahrgemeinschaft » n'a pas encore de lecteur : sa dette est ICI, pas
    // chez l'écran. (« Fahrzeug » tenait ce rôle jusqu'au 07.10 ; il est
    // branché depuis, et le cas ㉒ garde qu'il ne retombe pas dans la liste.)
    expect(g["Fahrgemeinschaft"].grund, "le lecteur n'est pas écrit : c'est une dette de code, pas une absence")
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

// ============================================================
//  LES SIX SOURCES BRANCHÉES LE 07.10, CHACUNE CONTRE SON PRODUCTEUR.
//
//  Pour chacune : un monde SANS la source (le groupe se tait et dit pourquoi),
//  puis un monde AVEC (le groupe parle, et dit ce que la fonction d'origine
//  dit). Un fixture dont la forme est inventée rendrait un zéro MESURÉ, donc
//  muet — c'est la faute que [[lire-la-forme-chez-son-producteur]] nomme, et
//  ces cas sont écrits pour qu'elle se voie.
// ============================================================
describe("SMART · E1 · les six sources branchées", () => {
  const PERSON = { art: "person", name: "Adel Mansour" };

  it("⑬  les Leistungsnachweise : sans `lnState`, le groupe se tait", () => {
    const g = nachTitel(verbundenFuer(PERSON, { weeks: [WOCHE] }))["Offene Leistungsnachweise"];
    expect(g.gelesen).toBe(false);
    expect(g.grund).toBe("quelle_fehlt");
  });

  it("⑭  …et avec lui, il lit `lnWarteschlange`, destinataire par destinataire", () => {
    setBestaetigungsTor(null);
    const welt = { weeks: [WOCHE], lnState: {}, stammdaten: { mitarbeiter: [] } };
    // La SOURCE, appelée ici : le volet ne doit jamais en voir plus qu'elle.
    const direkt = lnWarteschlange(welt.weeks, welt.lnState, { stammdaten: welt.stammdaten });
    const g = nachTitel(verbundenFuer(PERSON, welt))["Offene Leistungsnachweise"];
    expect(g.gelesen).toBe(true);
    const gezaehlt = g.eintraege.reduce((s, e) => s + (e.zahl || 0), 0);
    const fuerIhn = direkt.filter((d) => d.empfaenger && d.empfaenger.name === "Adel Mansour"
      && !dossierMeta(d.status).zaehltAlsErledigt).length;
    expect(gezaehlt).toBe(fuerIhn);
  });

  it("⑮  la Bestätigung d'une Schicht : sans `conf2`, aucun verdict fabriqué", () => {
    // Sans les magasins du tri-état, `wochenStatus` répondrait « offen » pour
    // tout le monde : ce serait un verdict inventé, pas une lecture.
    const g = nachTitel(verbundenFuer({ art: "schicht", sid: "s-1" }, { weeks: [WOCHE] }))["Bestätigung"];
    expect(g.gelesen).toBe(false);
    expect(g.grund).toBe("quelle_fehlt");
  });

  it("⑯  …et avec eux, elle porte le nom EFFECTIF et l'état, jamais dans la phrase", () => {
    setBestaetigungsTor(null);
    const eins = weekEinsaetze(WOCHE);
    expect(eins.length, "le fixture porte des vacations").toBeGreaterThan(0);
    const welt = { weeks: [WOCHE], conf: {}, conf2: {} };
    const g = nachTitel(verbundenFuer({ art: "schicht", sid: eins[0].id }, welt))["Bestätigung"];
    expect(g.gelesen).toBe(true);
    expect(g.eintraege.length).toBeGreaterThan(0);
    // Le nom et l'état voyagent à CÔTÉ : la phrase reste traduisible.
    expect(g.eintraege[0].namen).toContain(eins[0].name);
    expect(g.eintraege[0].text).not.toContain(eins[0].name);
  });

  it("⑰  les Ist-Zeiten : la clé du magasin se relit par `idTeile`, pas à la main", () => {
    const id = zeitbefundId({ sid: "s-9", person: "Adel Mansour" });
    expect(id, "le producteur fabrique bien une clé").toBeTruthy();
    const zb = { praesenz: { status: "anwesend" }, durchfuehrung: { status: "offen" }, ist: null };
    const welt = { zeitbefunde: { [id]: zb } };
    const g = nachTitel(verbundenFuer(PERSON, welt))["Ist-Zeiten"];
    expect(g.gelesen).toBe(true);
    // Autant de manques que `wasFehlt` en nomme — pas un de plus.
    const direkt = wasFehlt(zb);
    expect(direkt.length, "le fixture produit bien des manques").toBeGreaterThan(0);
    expect(g.eintraege.reduce((s, e) => s + (e.zahl || 0), 0)).toBe(direkt.length);
    for (const e of g.eintraege) expect(direkt).toContain(e.namen[0]);
  });

  it("⑱  …et la même Schicht les retrouve par son `sid`", () => {
    const id = zeitbefundId({ sid: "s-9", person: "Adel Mansour" });
    const welt = { zeitbefunde: { [id]: { praesenz: { status: "offen" } } } };
    const g = nachTitel(verbundenFuer({ art: "schicht", sid: "s-9" }, welt))["Ist-Zeiten"];
    expect(g.gelesen).toBe(true);
    expect(g.eintraege.length).toBeGreaterThan(0);
  });

  it("⑲  le Lohn : les anomalies du Prüfassistent, leur TYPE en clé", () => {
    const g = nachTitel(verbundenFuer(PERSON, {}))["Lohn des Monats"];
    expect(g.gelesen).toBe(false);
    expect(g.grund).toBe("quelle_fehlt");
    // Avec un résultat de paie vide, le groupe se lit — et ne trouve rien.
    const mit = nachTitel(verbundenFuer(PERSON, { lohnRes: { rows: [] } }))["Lohn des Monats"];
    expect(mit.gelesen).toBe(true);
    expect(mit.eintraege).toEqual([]);
  });

  it("⑳  le logement : `belegungAm` au jour dit, jamais « en général »", () => {
    const welt = {
      jetzt: "2026-10-07",
      unterkuenfte: [{ id: "u1", name: "Haus Kandel",
        belegungen: [{ name: "Adel Mansour", von: "2026-10-01", bis: "2026-10-31", bett: "B2" }] }],
    };
    const g = nachTitel(verbundenFuer(PERSON, welt))["Unterkunft"];
    expect(g.gelesen).toBe(true);
    expect(g.eintraege.length).toBe(1);
    expect(g.eintraege[0].namen).toContain("Haus Kandel");
    // Hors période, le même monde ne trouve plus rien — et le DIT.
    const spaeter = nachTitel(verbundenFuer(PERSON, { ...welt, jetzt: "2026-12-01" }))["Unterkunft"];
    expect(spaeter.gelesen).toBe(true);
    expect(spaeter.eintraege).toEqual([]);
  });

  it("㉑  le véhicule : jugé par IDENTIFIANT, via la fiche — jamais par le nom", () => {
    const welt = {
      jetzt: "2026-10-07",
      stammdaten: { mitarbeiter: [{ id: "m1", name: "Adel Mansour" }] },
      fzZuordnungen: [{ mitarbeiterId: "m1", fahrzeugId: "f1", von: "2026-09-01", bis: "" }],
      fahrzeuge: [{ id: "f1", kennzeichen: "KL-JO 123" }],
    };
    const g = nachTitel(verbundenFuer(PERSON, welt))["Fahrzeug"];
    expect(g.gelesen).toBe(true);
    expect(g.eintraege[0].namen).toContain("KL-JO 123");
    // La même affectation lue par `fahrzeugFuerMitarbeiterAm` : même réponse.
    expect(fahrzeugFuerMitarbeiterAm(welt.fzZuordnungen, "m1", "2026-10-07")).toBe("f1");
    // Sans fiche, on ne devine pas : le groupe est LU, et vide.
    const ohneAkte = nachTitel(verbundenFuer(PERSON,
      { ...welt, stammdaten: { mitarbeiter: [] } }))["Fahrzeug"];
    expect(ohneAkte.gelesen).toBe(true);
    expect(ohneAkte.eintraege).toEqual([]);
  });

  it("㉒  les six groupes ont QUITTÉ la liste des non branchés", () => {
    const r = verbundenFuer(PERSON, {});
    const g = nachTitel(r);
    for (const titel of ["Offene Leistungsnachweise", "Lohn des Monats", "Fahrzeug", "Unterkunft"])
      expect(g[titel].grund, `« ${titel} » se dit encore non branché`).not.toBe("nicht_angeschlossen");
    const s = nachTitel(verbundenFuer({ art: "schicht", sid: "x" }, {}));
    expect(s["Bestätigung"].grund).not.toBe("nicht_angeschlossen");
    expect(s["Ist-Zeiten"].grund).not.toBe("nicht_angeschlossen");
    // …et ceux qui restent le disent toujours, sans se déguiser en absence.
    expect(g["Fahrgemeinschaft"].grund).toBe("nicht_angeschlossen");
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
