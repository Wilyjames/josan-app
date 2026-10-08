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
//
//  08.10.2026 — TROIS FAITS DE PLUS, LES TROIS RÉSERVES DU RELECTEUR FINAL :
//    ⑧ l'ancienne forme d'une A-Nummer se DÉRIVE ou se REFUSE : une forme du
//       sol qui ne colle pas lève en la nommant, et ne fabrique jamais un
//       « von » que rien ne porte ;
//    ⑨ une Klärung ne se renomme QUE dans son champ de nom : la frage,
//       l'antwort et l'entscheidung gardent leurs mots ; témoin contraire :
//       la même phrase dans `app:stammdaten` change bien. Et une valeur qui
//       n'est pas du JSON rend un REFUS nommé, jamais un renommage entier ;
//    ⑩ `refuseBauen` et `planBauen` ne se mélangent pas : un refus ne part
//       jamais là où un appelant écrirait.
// ============================================================
import { describe, it, expect } from "vitest";
import { refs } from "../sql-mondes.mjs";
import { formenTabelle, schluesselErlaubt, planFuerSchluessel, planBauen,
  portePruefen, ERLAUBTE_SCHLUESSEL, ERZAEHLUNG_UNBERUEHRT, PRAEFIX, auszug,
  alteAnrForm, ANR_SOL_FORM, felderVon, eintragFuer, refuseBauen } from "../lauf3-namen-formen.mjs";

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
    // 08.10.2026 — LA CLEF EST CELLE DU PRODUCTEUR. sql-mondes.mjs exporte
    // `refs.production` ; ce banc nommait `produktion`, le MÊME faux nom que la
    // garde, et il était vert pendant que la garde ne pouvait jamais tomber.
    // Un banc qui recopie l'implémentation ne prouve que la constance de
    // l'erreur : on lit la forme chez son producteur.
    expect(Object.keys(refs)).toContain("production");
    expect(() => portePruefen("production", { staging: "aaa", production: "bbb" }))
      .toThrow(/n'écrit que sur le staging/);
    expect(() => portePruefen("staging", { staging: undefined, production: "bbb" }))
      .toThrow(/ref du staging est inconnue/);
    // Le piège : un .env mal rempli où les deux mondes portent la MÊME ref.
    // Le nom du monde dirait « staging » et la requête partirait en production.
    expect(() => portePruefen("staging", { staging: "aaa", production: "aaa" }))
      .toThrow(/la MÊME/);
    // Le témoin positif : un staging distinct passe, et rend sa ref.
    expect(portePruefen("staging", { staging: "aaa", production: "bbb" })).toBe("aaa");
    // 08.10.2026, décision : sans ref de production, rien ne PROUVE que le
    // staging n'est pas elle ; la porte refuse au lieu de supposer.
    expect(() => portePruefen("staging", { staging: "aaa" })).toThrow(/production est inconnue/);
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

  // ============================================================
  //  RÉSERVE a — L'ANCIENNE FORME SE DÉRIVE, OU SE REFUSE.
  // ============================================================
  it("⑧ une A-Nummer dont la forme ne colle pas se refuse, elle ne se fabrique pas", () => {
    // Le témoin POSITIF : les sept formes du monde se dérivent.
    expect(alteAnrForm("A9001001")).toBe("A-VT2609-9001");
    expect(alteAnrForm("A9001007")).toBe("A-VT2609-9007");

    // LES TÉMOINS NÉGATIFS, et c'est là que l'ancien `replace` mentait. Chacun
    // aurait produit un « von » que RIEN ne porte, donc zéro remplacement et
    // zéro mot pour le dire :
    //   « A9002001 »  → « A-VT2609-900A9002001 » (la série suivante)
    //   « A9001010 »  → « A-VT2609-90010 »       (un dixième chantier)
    //   « A-VT2609-9001 » → la clef déjà à l'ancienne forme
    for (const mauvais of ["A9002001", "A9001010", "A-VT2609-9001", "A900100", "", null, undefined, "a9001001"]) {
      expect(alteAnrForm(mauvais), `« ${mauvais} » ne doit pas se dériver`).toBeNull();
    }
    // La forme attendue est NOMMÉE dans le module, pas devinée par le banc.
    expect(ANR_SOL_FORM.source).toBe("^A900100(\\d)$");

    // Et `formenTabelle` LÈVE en nommant le chantier et la forme trouvée,
    // au lieu d'annoncer deux A-Nummern et de n'en passer qu'une.
    expect(() => formenTabelle({ mitarbeiter: [{ id: "m01", code: "M01", name: "Jonas Weber" }],
      baustellen: [{ key: "B01", anr: "A9001001" }, { key: "B08", anr: "A9002001" }] }))
      .toThrow(/B08 = « A9002001 »/);
    expect(() => formenTabelle({ mitarbeiter: [],
      baustellen: [{ key: "B08", anr: "A9002001" }] }))
      .toThrow(/ne se dérive pas/);
    // Le témoin contraire du refus : le MÊME sol, avec la forme qui colle,
    // passe et rend ses deux lignes.
    const bon = formenTabelle({ mitarbeiter: [{ id: "m01", code: "M01", name: "Jonas Weber" }],
      baustellen: [{ key: "B01", anr: "A9001001" }, { key: "B02", anr: "A9001002" }] });
    expect(bon.filter((x) => x.art === "anr").map((x) => x.von)).toEqual(["A-VT2609-9001", "A-VT2609-9002"]);
    // Une A-Nummer ABSENTE reste ce qu'elle a toujours été : sautée sans bruit
    // (il n'y a pas de forme à dériver, donc pas de forme qui ne colle pas).
    expect(() => formenTabelle({ mitarbeiter: [{ id: "m01", code: "M01", name: "Jonas Weber" }],
      baustellen: [{ key: "B09" }] })).not.toThrow();
  });

  // ============================================================
  //  RÉSERVE b — LE CODE ET L'EN-TÊTE SE SONT MIS D'ACCORD : LES CHAMPS DE
  //  NOM SEULEMENT. Décision du 08.10, motif en tête du module §3.
  // ============================================================
  it("⑨ une Klärung ne se renomme que dans son nom — la frage et l'entscheidung gardent leurs mots", () => {
    // Les deux seules clefs à champs nommés, et elles le déclarent.
    expect(felderVon("state:lohnklaerung")).toEqual(["name"]);
    expect(felderVon("state:lnklaerung")).toEqual(["name"]);
    // Témoin contraire : toute autre clef permise se renomme en entier.
    expect(felderVon("app:stammdaten")).toBeNull();
    expect(felderVon("plan:week:30.11-06.12.26")).toBeNull();
    // Et c'est bien la liste blanche qui le porte, pas le banc.
    expect(eintragFuer("state:lohnklaerung").felder).toEqual(["name"]);

    // UN CAS DE KLÄRUNG, À LA FORME QUE `klaerung.js#anlegen` POSE.
    const fall = [{
      id: "k1", name: "M01 Jonas Weber", monat: "2026-11", schicht: "",
      nummer: "K-2026-11-001",
      grund: "Stunden von M01 Jonas Weber stimmen nicht mit dem LN überein",
      frage: "M01 Jonas Weber war laut LN auf A-VT2609-9001 — geplant war A-VT2609-9002. Welche gilt?",
      antwort: "M01 Jonas Weber war auf A-VT2609-9001.", antwortVon: "Einsatzleitung",
      entscheidung: "Die Stunden von M01 Jonas Weber gehen auf A-VT2609-9001.",
      von: "Lohn",
    }];
    const p = planFuerSchluessel("state:lohnklaerung", JSON.stringify(fall), TABELLE);
    expect(p).toBeTruthy();
    expect(p.refus).toBeUndefined();
    expect(p.felder).toEqual(["name"]);
    // Le NOM a changé — c'est par lui que la Freigabe retrouve l'homme.
    const apres = JSON.parse(p.nachher)[0];
    expect(apres.name).toBe("Jonas Weber");
    // ET LES TEXTES LIBRES N'ONT PAS BOUGÉ D'UN SIGNE. C'est le fait que
    // l'en-tête déclarait et que le code ne tenait pas avant le 08.10 : le
    // remplacement portait sur la valeur ENTIÈRE de la clef.
    expect(apres.grund).toBe(fall[0].grund);
    expect(apres.frage).toBe(fall[0].frage);
    expect(apres.antwort).toBe(fall[0].antwort);
    expect(apres.entscheidung).toBe(fall[0].entscheidung);
    // Le compte ne compte QUE le champ nommé : une occurrence, pas cinq.
    expect(p.ersetzungen.map((x) => [x.wer, x.anzahl])).toEqual([["m01", 1]]);
    // Et aucune A-Nummer n'est comptée : elles ne vivent que dans les textes.
    expect(p.ersetzungen.some((x) => x.art === "anr")).toBe(false);
    // Tout le reste de l'enregistrement est intact, champ par champ.
    for (const k of Object.keys(fall[0])) if (k !== "name") expect(apres[k], k).toEqual(fall[0][k]);

    // LE TÉMOIN CONTRAIRE, SUR LE MÊME TEXTE : dans une clef d'identité, la
    // même phrase change bien. Sans lui, le banc ne saurait pas distinguer
    // « protégé » de « l'outil ne fait rien ».
    const q = planFuerSchluessel("app:stammdaten", JSON.stringify(fall), TABELLE);
    expect(q.nachher).toContain("Jonas Weber war laut LN auf A9001001");
    expect(q.ersetzungen.find((x) => x.wer === "m01").anzahl).toBeGreaterThan(1);

    // IDEMPOTENT aussi sur les champs nommés : rejoué, le plan est vide.
    expect(planFuerSchluessel("state:lohnklaerung", p.nachher, TABELLE)).toBeNull();

    // UN CAS SANS NOM À RENOMMER NE PRODUIT RIEN, même si ses textes libres
    // portent les anciennes formes à foison.
    const recit = [{ id: "k2", name: "Jonas Weber",
      frage: "M01 Jonas Weber, M06 Andrei Popescu, A-VT2609-9001, A-VT2609-9002" }];
    expect(planFuerSchluessel("state:lnklaerung", JSON.stringify(recit), TABELLE)).toBeNull();
  });

  it("⑨b une valeur à champs nommés qui n'est pas du JSON rend un refus NOMMÉ, jamais un renommage entier", () => {
    // LE REPLI LE PLUS DANGEREUX DE TOUS : « alors on renomme tout ». Il
    // ferait tomber la garde en silence et renverrait les textes libres au
    // remplacement. Le plan rend un refus, et il nomme la clef et ses champs.
    const casse = '{"id":"k1","name":"M01 Jonas Weber","frage":"M01 Jonas Weber"';
    const r = planFuerSchluessel("state:lohnklaerung", casse, TABELLE);
    expect(r).toBeTruthy();
    expect(r.refus).toBe("kein_json");
    expect(r.nachher).toBeUndefined();
    expect(r.grund).toMatch(/state:lohnklaerung/);
    expect(r.grund).toMatch(/« name »/);
    expect(r.grund).toMatch(/récit/);
    // Témoin contraire : la MÊME valeur cassée sur une clef sans champs
    // nommés se renomme en entier, comme elle l'a toujours fait (ce n'est pas
    // du JSON pour l'outil, c'est du texte).
    const t = planFuerSchluessel("state:material", casse, TABELLE);
    expect(t.refus).toBeUndefined();
    expect(t.nachher).toContain('"name":"Jonas Weber"');
  });

  it("⑨c l'extrait d'une clef à champs nommés se prend DANS le champ qui a changé", () => {
    // Le piège : la première occurrence de « M01 Jonas Weber » dans la valeur
    // entière est ici dans `grund`, un texte libre que l'outil NE TOUCHE PAS.
    // Un extrait pris là aurait MONTRÉ un remplacement qui n'a pas lieu.
    const fall = [{ grund: "Stunden von M01 Jonas Weber", name: "M01 Jonas Weber" }];
    const p = planFuerSchluessel("state:lohnklaerung", JSON.stringify(fall), TABELLE);
    expect(JSON.stringify(fall).indexOf("M01 Jonas Weber"))
      .toBeLessThan(JSON.stringify(fall).lastIndexOf("M01 Jonas Weber"));
    const a = auszug(p, p.ersetzungen[0]);
    expect(a.vorher).toBe("name: M01 Jonas Weber");
    expect(a.nachher).toBe("name: Jonas Weber");
    // Témoin contraire : sur une clef sans champs nommés, l'extrait reste
    // celui des quarante signes autour de l'occurrence, comme avant.
    const q = planFuerSchluessel("app:stammdaten", JSON.stringify(fall), TABELLE);
    const b = auszug(q, q.ersetzungen[0]);
    expect(b.vorher).toContain("grund");
    expect(b.nachher).toContain("Stunden von Jonas Weber");
    // Et un refus ne rend aucun extrait au lieu de lever sur `p.vorher`.
    expect(auszug(planFuerSchluessel("state:lohnklaerung", '{"name":"M01 Jonas Weber"', TABELLE),
      { von: "M01 Jonas Weber", nach: "Jonas Weber" })).toBeNull();
  });

  it("⑩ un refus ne part jamais là où un appelant écrirait", () => {
    const eintraege = [
      { key: "app:stammdaten", value: JSON.stringify({ mitarbeiter: [{ name: "M01 Jonas Weber" }] }) },
      { key: "state:lohnklaerung", value: '{"name":"M01 Jonas Weber"' },
      { key: "state:lnklaerung", value: JSON.stringify([{ name: "M06 Andrei Popescu", frage: "M01 Jonas Weber" }]) },
    ];
    // `planBauen` ne rend QUE ce qui s'écrit, et chaque plan porte son `nachher`.
    const plan = planBauen(eintraege, TABELLE);
    expect(plan.map((p) => p.key)).toEqual(["app:stammdaten", "state:lnklaerung"]);
    for (const p of plan) { expect(p.refus).toBeUndefined(); expect(typeof p.nachher).toBe("string"); }
    // `refuseBauen` rend le refus, et lui seul.
    const refus = refuseBauen(eintraege, TABELLE);
    expect(refus.map((r) => r.key)).toEqual(["state:lohnklaerung"]);
    expect(refus[0].grund).toBeTruthy();
    // Et le lnklaerung lisible n'a renommé que son nom : sa frage est intacte.
    const ln = JSON.parse(plan.find((p) => p.key === "state:lnklaerung").nachher)[0];
    expect(ln.name).toBe("Andrei Popescu");
    expect(ln.frage).toBe("M01 Jonas Weber");
  });
});
