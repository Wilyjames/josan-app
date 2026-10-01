// ============================================================
//  Wortlaut 226 : la clause que ce banc prouve (citation exacte pour la couverture de la loi, scripts/v10/loi).
//  Z1 · ÉTAGE UNITÉ — L'ADAPTATEUR : QUATRE MAGASINS, UNE SEULE VÉRITÉ.
//  29.09.2026 · update 17, clause 226 ; phase C bis du concept (Wortlaut 219).
//
//  CE QUE CE BANC MESURE, ET POURQUOI CHAQUE CLAUSE EXISTE :
//
//   ① LA RECOMPOSITION. Une semaine INVENTÉE, ses quatre magasins remplis à
//     la main, et le Zeitbefund qui en sort : chaque fait à sa place, aucun
//     mélangé avec un autre. C'est la fondation F2 — plan, promesse, présence,
//     heures, constat et absence sont SIX champs distincts, pas un statut
//     unique qu'on interprète.
//
//   ② L'ALLER-RETOUR EXACT. Ce qui entre par les quatre clés ressort par
//     `zurueckInAlteSchluessel` à l'identique. Sans cette clause, un champ
//     pourrait tomber en silence au premier miroir — exactement ce qu'a coûté
//     [[import-excel-ecrase-le-blob]] (`Sperrregel` et `Pausenregel` perdues
//     parce que personne n'avait mesuré le retour).
//
//   ③ LA PRÉSENCE N'EST PAS UN DÉFAUT. Un magasin MUET rend `offen`, jamais
//     `anwesend`. C'est la règle ② du module et la leçon du 15e faux vert :
//     une case vide n'est pas un OK, `null` n'est pas `[]`, et `x || {}` sur
//     un champ absent fabrique des unités inertes qui se calculent très bien
//     en rendant zéro.
//
//   ④ L'ABSENCE SANS SCHICHT. Clause 226 : « par jour pour une absence sans
//     Schicht ». Un homme en Urlaub n'est pas planifié ; sans cette moitié, le
//     Zeitbefund ne serait qu'une relecture du plan.
//
//  LES DONNÉES SONT INVENTÉES ET DITES TELLES : noms de fantaisie, chantier
//  « Z1-PRÜFSTAND », semaine du 21.09.2026. Aucune donnée personnelle n'entre
//  dans le dépôt.
// ============================================================
import { describe, it, expect } from "vitest";
import { emptyBlock } from "../../../lib/woche.js";
import { dwKey, dsKey } from "../../durchfuehrung/logic.js";
import { wKey, sKey } from "../../bestaetigung/logic.js";
import { zeitbefundAus, zurueckInAlteSchluessel, zeitbefundFinden, eKey } from "../adapter.js";
import { zeitbefundId } from "../logic.js";

const TAG = "21.09-27.09.26";
const MONTAG = new Date(2026, 8, 21).toISOString();   // lundi 21.09.2026, heure locale
const MONTAG_ISO = "2026-09-21";
const DIENSTAG_ISO = "2026-09-22";

const ERFUNDEN = ["Nora Falkenbach", "Tomasz Wierzbicki", "Selin Aydemir"];

/** Une semaine inventée : un Kasten, le lundi et le mardi, trois personnes.
 *  `sid` vient de `leererTag()` (identité F1) — on ne l'invente pas, on le lit. */
function woche() {
  const b = emptyBlock();
  b.titles[0] = "Z1-PRÜFSTAND Gleis 3";
  b.titles[1] = "Z1-PRÜFSTAND Gleis 3";
  b.days[0] = { ...b.days[0], uhrzeit: "06:00-14:00", kunde: "Prüfkunde", anr: "A-0001" };
  b.days[1] = { ...b.days[1], uhrzeit: "06:00-14:00", kunde: "Prüfkunde", anr: "A-0001" };
  b.pers = ERFUNDEN.map((nom) => ({
    perDay: Array(7).fill(null).map((_, d) => ({
      funktion: d <= 1 ? "150 SA" : "",
      gemeldet: d <= 1 ? nom : "", abgerechnet: "", auto: "" })),
  }));
  return { tag: TAG, monday: MONTAG, blocks: [b] };
}

const W = woche();
const SID_MO = W.blocks[0].days[0].sid;
const SID_DI = W.blocks[0].days[1].sid;

/** Les quatre magasins d'une semaine inventée, remplis à la main. */
function magazine() {
  return {
    anwesen: {
      // Nora présente, lundi — objet complet (la forme depuis S05).
      [eKey(TAG, 0, 0, 0)]: { st: "anwesend", ts: "2026-09-21T06:02:00.000Z", name: ERFUNDEN[0] },
      // Tomasz absent, lundi, AVEC son motif (la qualification de l'Einsatzleitung).
      [eKey(TAG, 0, 0, 1)]: { st: "abwesend", grund: "Krank (AU)",
        ts: "2026-09-21T09:34:00.000Z", name: ERFUNDEN[1] },
      // Selin : RIEN. Le magasin se tait — clause ③.
    },
    ist: {
      [eKey(TAG, 0, 0, 0)]: { von: "06:00", bis: "14:40", st: "offen",
        ts: "2026-09-21T14:45:00.000Z", plan: 480 },
    },
    durchfuehrung: {
      [dwKey(TAG, ERFUNDEN[1])]: { ts: "2026-09-21T18:00:00.000Z", schichten: {
        [dsKey({ block: 0, tag: 0, pi: 1 })]: { st: "nicht_durchgefuehrt",
          ts: "2026-09-21T18:00:00.000Z", akteur: "Einsatzleitung (erfunden)",
          grundId: "krank", notiz: "AU liegt vor", maId: "ma-erfunden-2" } } },
    },
    conf: {
      [wKey(TAG, ERFUNDEN[0])]: { ts: "2026-09-18T10:00:00.000Z", schichten: {
        [sKey({ block: 0, tag: 0, pi: 0 })]: { st: "bestaetigt",
          ts: "2026-09-18T10:00:00.000Z", quelle: "app" } } },
    },
    antraege: [
      // Selin : Urlaub approuvé du mardi au jeudi — il couvre SA Schicht du
      // mardi ET deux jours où elle n'est pas planifiée (clause ④).
      { id: "antrag-erfunden-1", name: ERFUNDEN[2], typ: "urlaub",
        von: "2026-09-22", bis: "2026-09-24", status: "genehmigt" },
      // Un Antrag NON approuvé n'agit nulle part (abwesenheit/logic.js l. 68).
      { id: "antrag-erfunden-2", name: ERFUNDEN[0], typ: "krank",
        von: "2026-09-23", bis: "2026-09-23", status: "eingereicht" },
    ],
  };
}

const alle = () => zeitbefundAus({ ...magazine(), week: W });
const fuer = (nom, sid, tag) => zeitbefundFinden(alle(), { sid, tag, person: { name: nom } });

describe("Z1 ① les quatre magasins d'une semaine inventée, recomposés", () => {
  it("chaque fait garde sa couche : plan, promesse, présence, heures, constat", () => {
    const zb = fuer(ERFUNDEN[0], SID_MO);
    expect(zb, "le Zeitbefund de Nora, lundi").toBeTruthy();
    expect(zb.id).toBe(zeitbefundId({ sid: SID_MO, person: { name: ERFUNDEN[0] } }));
    expect(zb.tag).toBe(MONTAG_ISO);
    // ① le PLAN — lu, jamais réécrit
    expect(zb.plan).toMatchObject({ von: "06:00", bis: "14:00", funktion: "150 SA",
      baustelle: "Z1-PRÜFSTAND Gleis 3" });
    // ② la PROMESSE — elle n'est ni la présence ni le constat
    expect(zb.versprechen).toMatchObject({ st: "bestaetigt", quelle: "app" });
    // ③ la PRÉSENCE
    expect(zb.praesenz.status).toBe("anwesend");
    // ④ les HEURES RÉELLES, distinctes du prévu
    expect(zb.ist).toMatchObject({ von: "06:00", bis: "14:40", abgleich: "offen", planNetto: 480 });
    expect(zb.plan.von, "le réel n'a pas recouvert le prévu").toBe("06:00");
    expect(zb.plan.bis, "le réel n'a pas recouvert le prévu").toBe("14:00");
    // ⑤ le CONSTAT — rien n'a été constaté pour elle
    expect(zb.durchfuehrung.status).toBe("offen");
  });

  it("le constat vit dans SA clé (dwKey → schichten[dsKey]) et arrive entier", () => {
    const zb = fuer(ERFUNDEN[1], SID_MO);
    expect(zb.durchfuehrung).toMatchObject({ status: "nicht_durchgefuehrt",
      grundId: "krank", notiz: "AU liegt vor", maId: "ma-erfunden-2" });
    // Le maId du constat remonte sur la personne : c'est la seule des quatre
    // clés qui le porte, et la paie en a besoin.
    expect(zb.person.maId).toBe("ma-erfunden-2");
    // …et la qualification de l'absence est restée attachée.
    expect(zb.praesenz).toMatchObject({ status: "abwesend", grund: "Krank (AU)" });
  });

  it("la promesse d'un autre n'est pas la sienne — les clés ne se mélangent pas", () => {
    expect(fuer(ERFUNDEN[1], SID_MO).versprechen, "Tomasz n'a rien promis").toBeNull();
    expect(fuer(ERFUNDEN[0], SID_DI).versprechen, "mardi n'est pas lundi").toBeNull();
  });
});

describe("Z1 ③ un magasin muet dit `offen`, JAMAIS `anwesend`", () => {
  it("Selin n'a rien dans state:anwesen : sa présence est `offen`", () => {
    const zb = fuer(ERFUNDEN[2], SID_MO);
    expect(zb.praesenz.status).toBe("offen");
    expect(zb.praesenz.grund).toBeNull();
  });

  it("aucun magasin du tout : tout est `offen`, rien n'est `anwesend`", () => {
    const liste = zeitbefundAus({ week: W });
    expect(liste.length, "les six Einsätze de la semaine inventée").toBe(6);
    for (const zb of liste) {
      expect(zb.praesenz.status, `${zb.person.name} ${zb.tag}`).toBe("offen");
      expect(zb.durchfuehrung.status).toBe("offen");
      // `null` n'est pas `{}` : les heures ABSENTES ne sont pas zéro heure.
      expect(zb.ist, "des heures absentes ne sont pas un objet vide").toBeNull();
      expect(zb.abwesenheit).toBeNull();
      expect(zb.korrekturen, "une liste vide EST une liste").toEqual([]);
    }
  });

  it("une entrée ANCIENNE de state:anwesen (chaîne nue) ne fait pas tomber la porte", () => {
    const m = magazine();
    m.anwesen[eKey(TAG, 0, 0, 2)] = "abwesend";     // forme d'avant S05
    const zb = zeitbefundFinden(zeitbefundAus({ ...m, week: W }),
      { sid: SID_MO, person: { name: ERFUNDEN[2] } });
    expect(zb.praesenz.status).toBe("abwesend");
    expect(zb.praesenz.alsText, "la forme d'origine est retenue pour le miroir").toBe(true);
  });

  it("le sidecar n'invente AUCUN fait : sans lui, les provenances sont `null`", () => {
    const zb = fuer(ERFUNDEN[0], SID_MO);
    // `null` = « pas mesuré », et c'est ce qu'il faut dire. Jamais « personne ».
    expect(zb.praesenz.quelle).toBeNull();
    expect(zb.ist.quelle).toBeNull();
    expect(zb.durchfuehrung.quelle).toBeNull();
  });

  it("le sidecar ajoute la PROVENANCE et les CORRECTIONS, et rien d'autre", () => {
    const id = zeitbefundId({ sid: SID_MO, person: { name: ERFUNDEN[0] } });
    const zusatz = { [id]: {
      quellen: { praesenz: { wer: "Sakra (erfunden)", wann: "2026-09-21T06:02:00.000Z", kanal: "sakra" },
        // un canal INCONNU ne devient pas une provenance : il rend `null`
        ist: { wer: "X", wann: "2026-09-21T14:45:00.000Z", kanal: "telepathie" } },
      korrekturen: [{ id: "k1", kategorie: "zeit_falsch", text: "40 Minuten zu viel" }],
      klaerungRef: `${TAG}|0|0`,
    } };
    const zb = zeitbefundFinden(zeitbefundAus({ ...magazine(), week: W, zusatz }),
      { sid: SID_MO, person: { name: ERFUNDEN[0] } });
    expect(zb.praesenz.quelle).toEqual({ wer: "Sakra (erfunden)",
      wann: "2026-09-21T06:02:00.000Z", kanal: "sakra" });
    expect(zb.ist.quelle, "un canal hors des six n'est pas une provenance").toBeNull();
    expect(zb.korrekturen).toHaveLength(1);
    expect(zb.klaerungRef, "le fil de Klärung est RÉFÉRENCÉ, pas copié").toBe(`${TAG}|0|0`);
    // …et le FAIT n'a pas bougé d'un octet.
    expect(zb.praesenz.status).toBe("anwesend");
    expect(zb.ist.von).toBe("06:00");
  });
});

describe("Z1 ② l'aller-retour est EXACT — aucun champ ne tombe au miroir", () => {
  const m = magazine();
  const liste = zeitbefundAus({ ...m, week: W });

  it("state:anwesen : ce qui entre ressort à l'identique", () => {
    for (const zb of liste) {
      if (!zb.ort) continue;
      const k = eKey(TAG, zb.ort.bi, zb.ort.d, zb.ort.pi);
      const zurueck = zurueckInAlteSchluessel(zb).anwesen;
      expect(zurueck.schluessel).toBe(k);
      // `offen` n'est pas une valeur du magasin : c'est son SILENCE.
      if (m.anwesen[k] === undefined) expect(zurueck.wert).toBeNull();
      else expect(zurueck.wert).toEqual(m.anwesen[k]);
    }
  });

  it("state:ist : von, bis, st, ts et plan reviennent tous", () => {
    for (const zb of liste) {
      if (!zb.ort) continue;
      const k = eKey(TAG, zb.ort.bi, zb.ort.d, zb.ort.pi);
      const zurueck = zurueckInAlteSchluessel(zb).ist;
      if (m.ist[k] === undefined) expect(zurueck.wert).toBeNull();
      else expect(zurueck.wert).toEqual(m.ist[k]);
    }
  });

  it("state:durchfuehrung : la clé DOUBLE et l'entrée entière", () => {
    const zb = zeitbefundFinden(liste, { sid: SID_MO, person: { name: ERFUNDEN[1] } });
    const d = zurueckInAlteSchluessel(zb).durchfuehrung;
    expect(d.schluessel).toBe(dwKey(TAG, ERFUNDEN[1]));
    expect(d.schichtSchluessel).toBe(dsKey({ block: 0, tag: 0, pi: 1 }));
    expect(d.wert).toEqual(m.durchfuehrung[dwKey(TAG, ERFUNDEN[1])]
      .schichten[dsKey({ block: 0, tag: 0, pi: 1 })]);
  });

  it("un constat `offen` rend `null` — le magasin ne range RIEN pour lui", () => {
    const zb = zeitbefundFinden(liste, { sid: SID_MO, person: { name: ERFUNDEN[0] } });
    expect(zurueckInAlteSchluessel(zb).durchfuehrung.wert).toBeNull();
  });

  it("une PAUSE neuve voyage dans les deux sens sans rien chasser", () => {
    const m2 = magazine();
    const k = eKey(TAG, 0, 0, 0);
    m2.ist[k] = { ...m2.ist[k], pause: 45 };
    const zb = zeitbefundFinden(zeitbefundAus({ ...m2, week: W }),
      { sid: SID_MO, person: { name: ERFUNDEN[0] } });
    expect(zb.ist.pause).toBe(45);
    expect(zurueckInAlteSchluessel(zb).ist.wert).toEqual(m2.ist[k]);
  });

  it("un Zeitbefund de JOUR n'a pas de case dans les trois clés, et le DIT", () => {
    const zb = zeitbefundFinden(liste, { tag: "2026-09-23", person: { name: ERFUNDEN[2] } });
    expect(zb, "le mercredi de Selin, sans Schicht").toBeTruthy();
    expect(zurueckInAlteSchluessel(zb)).toEqual({ anwesen: null, ist: null, durchfuehrung: null });
  });
});

describe("Z1 ④ l'absence sans Schicht existe — sinon ce n'est qu'une relecture du plan", () => {
  const liste = alle();

  it("l'Urlaub approuvé couvre la Schicht du mardi ET les jours non planifiés", () => {
    const surSchicht = zeitbefundFinden(liste, { sid: SID_DI, person: { name: ERFUNDEN[2] } });
    expect(surSchicht.abwesenheit).toMatchObject({ art: "urlaub", von: "2026-09-22",
      bis: "2026-09-24", antragId: "antrag-erfunden-1" });
    for (const t of ["2026-09-23", "2026-09-24"]) {
      const jour = zeitbefundFinden(liste, { tag: t, person: { name: ERFUNDEN[2] } });
      expect(jour, `le ${t} de Selin`).toBeTruthy();
      expect(jour.sid, "un jour sans Schicht n'a pas de sid").toBeNull();
      // Une absence APPROUVÉE est un FAIT : la présence vaut `abwesend`, et
      // elle porte le motif que l'Antrag nomme. C'est une décision humaine
      // déjà prise, pas une déduction.
      expect(jour.praesenz).toMatchObject({ status: "abwesend", grund: "urlaub" });
    }
  });

  it("un Antrag NON approuvé n'agit nulle part", () => {
    const jour = zeitbefundFinden(liste, { tag: "2026-09-23", person: { name: ERFUNDEN[0] } });
    expect(jour, "aucun Zeitbefund de jour pour un Antrag seulement déposé").toBeNull();
  });

  it("le mardi de Selin n'est compté qu'une fois — jamais deux (n°144)", () => {
    const pour = liste.filter((z) => z.person.name === ERFUNDEN[2] && z.tag === DIENSTAG_ISO);
    expect(pour, "une Schicht couverte par un Urlaub reste UN Zeitbefund").toHaveLength(1);
    expect(pour[0].sid).toBe(SID_DI);
  });
});

describe("Z1 · la porte ne tombe jamais, quoi qu'elle lise", () => {
  it("sans semaine, sans magasin, sur des sottises", () => {
    expect(zeitbefundAus()).toEqual([]);
    expect(zeitbefundAus({ week: null })).toEqual([]);
    expect(() => zeitbefundAus({ week: W, anwesen: 42, ist: "x",
      durchfuehrung: [], antraege: "non", conf: null })).not.toThrow();
    expect(zurueckInAlteSchluessel(null))
      .toEqual({ anwesen: null, ist: null, durchfuehrung: null });
    expect(zurueckInAlteSchluessel({ ort: { weekTag: TAG, bi: 0, d: 0 } }))
      .toEqual({ anwesen: null, ist: null, durchfuehrung: null });
    expect(zeitbefundFinden(null, {})).toBeNull();
  });

  it("sans personne, il n'y a pas d'identité — et on n'en fabrique pas", () => {
    expect(zeitbefundId({ sid: "s-1" })).toBe("");
    expect(zeitbefundId({ person: { name: "Nora Falkenbach" } }),
      "ni sid ni jour : rien à ranger").toBe("");
  });
});
