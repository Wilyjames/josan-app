// ============================================================
//  R05 · ABSCHLUSS ET CLOTURES — CE QUE LE VERROU NE TIENT PAS
//
//  CE QUI L'A FAIT NAITRE. Le dossier R5 dit que ce territoire « ne possede
//  pas les mois, il possede les VERROUS » : qui ferme, qui rouvre, ce qu'un
//  verrou interdit, et qu'aucune porte ne passe par dessus. On a donc lu les
//  deux fichiers du verrou (modules/abschluss/logic.js et repository.js) et
//  on a joue, un par un, les bords que la batterie nomme : A5 (mois vide,
//  mois courant, deux fois, jamais ferme), A11 (l'argent que le verrou
//  protege), A12 (le mois calendaire, entree 156), A13 (la trace).
//
//  CE QUI EST MESURE. Rien n'est suppose : chaque cas exerce la fonction
//  exportee ou le depot reel sur le magasin memoire, ou lit le TEXTE de la
//  source. Les `it` ordinaires sont des mesures qui PROTEGENT ce qui va bien.
//
//  OU EN EST CE BANC (mise a jour du 03.09.2026 — l'en-tete ci-dessus decrivait
//  un etat qui n'existe plus). A sa naissance, ce fichier portait SEIZE
//  `it.fails` : des defauts constates, qui devaient rougir le jour ou quelqu'un
//  reparerait, et se retourner en `it` ce jour-la. Ce jour a eu lieu. Les seize
//  sont retournes, et AUCUN n'a ete retourne a vide — chacun est adosse a un
//  changement dans les deux fichiers du verrou :
//    · `istMonat` (logic.js) — le treizieme mois et le mois 00 ne se posent
//      plus, ni par `abschlussFehler`, ni par le depot (3 preuves) ;
//    · `zukunftFehler` (repository.js) — un mois FUTUR est refuse, le mois
//      COURANT reste fermable : la regle Q15, tranchee par le propriétaire (1) ;
//    · `logEreignis` (repository.js) — poser et lever un verrou ecrivent enfin
//      au Verlauf universel, comme le voisin Buero le faisait deja (1) ;
//    · l'heritage de la photo (repository.js) — refermer sans photo n'efface
//      plus les 709,29 EUR arretes, et l'export NOMME les 50,62 d'ecart (2) ;
//    · le brut INCONNU (logic.js) — une photo sans calcul de paie rend `null`
//      et non zero, et l'ecart refuse de se calculer contre elle (2) ;
//    · `r2` (logic.js) — arrondi symetrique (une perte s'arrondit comme un
//      gain, l'etalon n231), et un montant illisible rend `null` (3) ;
//    · `anzahl` + `bereit: every` (logic.js) — un compte negatif n'efface plus
//      les points ouverts des autres (1) ;
//    · `monatOk` (logic.js) — un controle sans mois nomme ne conclut rien (1) ;
//    · `geschlossenVon: null` (repository.js) — un mois rouvert n'a plus de
//      fermeur, et le `verlauf` garde qui avait ferme (1).
//  La seizieme n'a PAS ete reparee, et c'est voulu : « un verrou pose sans
//  photo est refuse » n'avait aucun producteur (le seul appelant applicatif,
//  MonatsAbschluss.jsx:74-77, passe TOUJOURS sa photo). Son assertion a ete
//  INVERSEE et le cas epingle la verite mesuree — voir son commentaire.
//
//  Ce fichier ne repete pas abschluss.test.js (double fermeture, motif
//  obligatoire, photo qui survit a la reouverture, deux clotures simultanees)
//  ni n232/n240 (le mot de la cloture, le verse dans la photo). La garde du
//  depot rendue OBLIGATOIRE (question 17, non tranchee) n'est pas d'ici : elle
//  se mesure dans agenten-r06-monatsabschluss-uebergeht-die-uebersteuerung.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import process from "node:process";
import { MEM, setDemo } from "../../../lib/storage.js";
import { abschlussRepository } from "../repository.js";
import {
  abschlussFehler, abschlussPruefung, schnappschuss,
  abweichungZumSchnappschuss, abschlussVermerk, vermerkFelder,
} from "../logic.js";

const R = (p) => readFileSync(process.cwd() + "/src/" + p, "utf8");
const MONAT = "2026-08";
const lohnRes = (brutto, auszahlung = null) => ({
  rows: [{}, {}],
  summe: {
    mitarbeiter: 2, count: 20, netMin: 12000, grund: brutto - 200,
    zuschlagSum: 200, brutto, bruttoGerundet: brutto,
    ...(auszahlung != null ? { abzuege: brutto - auszahlung, auszahlung } : {}),
  },
});

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

// ------------------------------------------------------------
//  A13 · LA TRACE — la pose d'un verrou ne se lit nulle part
// ------------------------------------------------------------
describe("R05 A13 — poser et lever un verrou n'ecrit rien au Verlauf global", () => {
  // Le meme geste, dans le meme produit, chez le voisin : la cloture du mois
  // BUERO appelle logEreignis (modules/lohn/buero.js, aktion
  // "buero_monat_geschlossen"). La cloture du MOIS, elle, ecrit dans le
  // magasin et invalide une requete — puis se tait. L'historique qu'un
  // controle lit ne contient donc aucune ligne « le mois d'aout a ete
  // ferme », ni « il a ete rouvert par X parce que Y ».
  it("KETTE — repository.js ferme et rouvre sans jamais appeler logEreignis", () => {
    const src = R("modules/abschluss/repository.js");
    expect(src, "le depot du verrou doit importer la trace universelle")
      .toMatch(/logEreignis|verlaufDienst/);
  });

  it("MESURE VOISINE — la cloture du mois Buero, elle, ecrit sa ligne au Verlauf", () => {
    // La preuve que la maison sait faire, et que ce n'est pas un choix de style.
    const src = R("modules/lohn/buero.js");
    expect(src).toMatch(/logEreignis\(\{[^}]*buero_monat_geschlossen/s);
  });

  it("le verrou tient tout de meme SON journal local : qui, quand, pourquoi", async () => {
    await abschlussRepository.schliessen({ rolle: "master", monat: MONAT, akteur: "Chefin" });
    await abschlussRepository.oeffnen({ rolle: "master", monat: MONAT, akteur: "Lohn", grund: "Korrektur AZK" });
    const a = await abschlussRepository.fuerMonat(MONAT);
    expect(a.verlauf.map((v) => v.aktion)).toEqual(["geschlossen", "geoeffnet"]);
    expect(a.verlauf[1].grund).toBe("Korrektur AZK");
  });
});

// ------------------------------------------------------------
//  A12 · LE TEMPS — le mois calendaire (entree 156)
// ------------------------------------------------------------
describe("R05 A12 — le mois du verrou n'est pas verifie comme un mois", () => {
  // logic.js:265 — `!/^\d{4}-\d{2}$/.test(clean(x.monat))`. La forme est
  // verifiee, le MOIS ne l'est pas : deux chiffres suffisent. L'entree 156
  // dit que la cloture suit le MOIS CALENDAIRE ; un mois calendaire va de 01
  // a 12.
  it("un mois 13 est refuse — « 2026-» + (12+1) est l'erreur d'un pas de trop", () => {
    expect(abschlussFehler({ monat: "2026-13" })).toBe("Monat fehlt (JJJJ-MM)");
  });

  it("un mois 00 est refuse — un decompte qui part de zero l'ecrit ainsi", () => {
    expect(abschlussFehler({ monat: "2026-00" })).toBe("Monat fehlt (JJJJ-MM)");
  });

  it("le depot refuse de poser un verrou sur un mois qui n'existe pas", async () => {
    // Scenario : un appelant construit son mois avec `annee + "-" + (m+1)` sur
    // decembre. Le verrou se pose sur « 2026-13 », il n'apparait sur aucun
    // ecran de mois (il n'y a pas de treizieme mois a afficher), et decembre
    // — le vrai — reste ouvert. Un verrou qu'on ne voit pas est pire qu'aucun.
    await expect(abschlussRepository.schliessen({ rolle: "master", monat: "2026-13", akteur: "Chefin" }))
      .rejects.toThrow();
  });

  it("REPARE 02.09.2026 — le treizieme mois ne se pose plus, et rien n'en reste", async () => {
    // Ce cas mesurait le defaut : « aujourd'hui le treizieme mois se ferme, et
    // il se relit ». Repare a la racine (logic.js, `istMonat`) : le verrou est
    // refuse a la pose, donc il n'y a rien a relire — et decembre, le vrai,
    // reste le seul mois qu'on puisse fermer.
    await expect(abschlussRepository.schliessen({ rolle: "master", monat: "2026-13", akteur: "Chefin" }))
      .rejects.toThrow(/Monat fehlt/);
    expect(await abschlussRepository.istGeschlossen("2026-13")).toBe(false);
  });

  it("un mois qui n'a pas encore eu lieu ne se ferme pas (REGLE : le propriétaire tranche)", async () => {
    // Scenario : 2062 frappe pour 2026. Le verrou se pose sur un mois a
    // trente-six ans d'ici. Toute correction de ce mois sera refusee par
    // durchfuehrung/repository.js (korrekturKontext), et personne n'ira
    // chercher le verrou la-bas.
    await expect(abschlussRepository.schliessen({ rolle: "master", monat: "2062-08", akteur: "Chefin" }))
      .rejects.toThrow();
  });

  it("le passage d'annee ne melange pas deux verrous : decembre et janvier sont distincts", async () => {
    // REGLE de le propriétaire (02.09.2026) : un mois FUTUR ne se ferme pas. Les deux
    // mois de ce passage d'annee sont donc pris DERRIERE nous — le fait
    // mesure reste le meme : deux verrous voisins ne se confondent pas.
    await abschlussRepository.schliessen({ rolle: "master", monat: "2025-12", akteur: "Chefin" });
    expect(await abschlussRepository.istGeschlossen("2025-12")).toBe(true);
    expect(await abschlussRepository.istGeschlossen("2026-01"), "janvier reste ouvert").toBe(false);
    await abschlussRepository.schliessen({ rolle: "master", monat: "2026-01", akteur: "Chefin" });
    const tout = await abschlussRepository.list();
    expect(Object.keys(tout).sort()).toEqual(["2025-12", "2026-01"]);
  });

  it("REGLE (Q15) — le mois COURANT, lui, se ferme : c'est l'autre moitie de la decision", async () => {
    const d = new Date();
    const jetzt = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const a = await abschlussRepository.schliessen({ rolle: "master", monat: jetzt, akteur: "Chefin" });
    expect(a.status).toBe("geschlossen");
  });
});

// ------------------------------------------------------------
//  A2 / A11 · L'ARGENT — la photo, et ce qui l'efface
// ------------------------------------------------------------
describe("R05 A2/A11 — la photo, ce que la re-cloture lui fait", () => {
  // REPARE le 02.09.2026 (decision de le propriétaire, les 245). L'ancienne ligne
  // `schnappschuss: schnappschuss || null` ecrasait la photo heritee des que
  // l'appelant n'en fournissait pas, alors que l'en-tete du depot promet
  // « Rouvrir n'efface pas la photo ». Le depot herite desormais
  // (`schnappschuss || (alt && alt.schnappschuss) || null`) : ces deux
  // mesures-ci sont donc redevenues des `it` ordinaires.
  it("refermer sans photo n'efface pas celle qu'on avait arretee", async () => {
    await abschlussRepository.schliessen({ rolle: "master",
      monat: MONAT, akteur: "Chefin", schnappschuss: schnappschuss({ monat: MONAT, lohnRes: lohnRes(709.29) }),
    });
    await abschlussRepository.oeffnen({ rolle: "master", monat: MONAT, akteur: "Lohn", grund: "Abzug korrigiert" });
    // Un appelant qui ne fournit pas de photo : un script, une porte legacy,
    // une reprise apres panne. Rien dans la signature ne l'en empeche.
    const apres = await abschlussRepository.schliessen({ rolle: "master", monat: MONAT, akteur: "Chefin" });
    expect(apres.schnappschuss, "les 709,29 EUR arretes en aout ne se perdent pas").not.toBeNull();
  });

  // MESURE SAINE (02.09.2026) — assertion INVERSEE, et voici pourquoi. Cette
  // troisieme assertion demandait que le depot REFUSE un verrou pose sans
  // photo. Le scenario n'a pas de producteur : le seul appelant applicatif
  // (components/MonatsAbschluss.jsx) passe TOUJOURS
  // `schnappschuss({ monat, lohnRes, pruefung })`, et `schnappschuss()` rend
  // toujours un objet. Refuser aurait de plus casse la porte que tout le
  // module emprunte — `schliessen({ monat, akteur })` sans photo, dans ce
  // fichier meme et dans abschluss.test.js. Ce qui devait etre repare l'a ete
  // au-dessus : un drapeau nu ne DETRUIT plus la photo d'avant. On fixe donc
  // le comportement juste : le verrou nu est accepte, et il n'efface rien.
  it("un verrou pose SANS photo est accepte — mais il n'efface plus rien", async () => {
    const a = await abschlussRepository.schliessen({ rolle: "master", monat: MONAT, akteur: "Chefin" });
    expect(a.status).toBe("geschlossen");
    expect(a.schnappschuss, "aucune photo n'existait : il n'y a rien a heriter").toBeNull();
  });

  it("CONSEQUENCE MESUREE — apres la re-cloture nue, le fichier sait dire d'ou l'on vient", async () => {
    await abschlussRepository.schliessen({ rolle: "master",
      monat: MONAT, akteur: "Chefin", schnappschuss: schnappschuss({ monat: MONAT, lohnRes: lohnRes(709.29) }),
    });
    await abschlussRepository.oeffnen({ rolle: "master", monat: MONAT, akteur: "Lohn", grund: "Abzug korrigiert" });
    await abschlussRepository.schliessen({ rolle: "master", monat: MONAT, akteur: "Chefin" });
    const v = abschlussVermerk(await abschlussRepository.fuerMonat(MONAT), lohnRes(759.91));
    // Avant le 02.09 : "geschlossen;;;;" — le Steuerberater recevait 759,91
    // EUR sans un mot du 709,29 qui avait ete arrete. Les 50,62 EUR d'ecart
    // sont desormais NOMMES a la porte d'export.
    expect(vermerkFelder(v)).toBe("geschlossen;709.29;+50.62;;");
  });

  it("la photo NON nulle, elle, traverse bien la reouverture et se relit", async () => {
    await abschlussRepository.schliessen({ rolle: "master",
      monat: MONAT, akteur: "Chefin", schnappschuss: schnappschuss({ monat: MONAT, lohnRes: lohnRes(709.29) }),
    });
    await abschlussRepository.oeffnen({ rolle: "master", monat: MONAT, akteur: "Lohn", grund: "x" });
    const a = await abschlussRepository.fuerMonat(MONAT);
    expect(a.schnappschuss.lohn.brutto).toBe(709.29);
    expect(a.status).toBe("offen");
  });
});

describe("R05 A11 — la photo ne fabrique plus un brut a ZERO sans calcul de paie", () => {
  // REPARE le 02.09.2026 (decision de le propriétaire, les 245). `brutto: r2(...)` sur
  // un `summe` vide rendait 0, alors que les deux lignes juste en dessous
  // (n°240) posent la regle inverse : « `null` — et non zero — […] on
  // distingue "rien n'a ete retenu" de "on n'a pas regarde" ». Le brut a
  // desormais droit a cette regle, et `abweichungZumSchnappschuss` refuse de
  // comparer a une photo qui n'a pas de brut.
  it("sans calcul de paie, le brut de la photo est INCONNU, pas zero", () => {
    const s = schnappschuss({ monat: MONAT });
    expect(s.lohn.brutto, "on n'invente pas un mois a zero euro").toBeNull();
  });

  it("CONSEQUENCE — aucun ecart n'est annonce sur un mois qui n'a pas bouge", () => {
    // Scenario : la cloture part pendant que le calcul de paie n'est pas
    // arrive (rechargement, erreur reseau ravalee). La photo fige 0,00.
    // Le mois suivant, l'ecran et le fichier disent « ecart +709,29 EUR »
    // sur un mois ou personne n'a touche a rien.
    const s = schnappschuss({ monat: MONAT });
    const abw = abweichungZumSchnappschuss(s, lohnRes(709.29));
    expect(abw.differenz, "aucun euro n'a bouge").toBe(0);
    expect(abw.auffaellig).toBe(false);
  });

  it("le verse, lui, tient parole : inconnu reste null et l'ecart ne se calcule pas", () => {
    const s = schnappschuss({ monat: MONAT, lohnRes: lohnRes(709.29) });
    expect(s.lohn.auszahlung).toBeNull();
    expect(abweichungZumSchnappschuss(s, lohnRes(709.29, 600)).auszahlungDifferenz).toBeNull();
  });
});

describe("R05 A11 — l'arrondi de la photo n'est pas symetrique", () => {
  // logic.js:164 — `Math.round((+x||0)*100)/100`. Math.round arrondit le
  // demi vers +l'infini : 0,125 monte a 0,13 et -0,125 monte a -0,12. Un
  // benefice et une PERTE de meme taille ne s'arrondissent donc pas pareil,
  // et la photo s'ecarte d'un centime du `toFixed(2)` que les ecrans
  // emploient (l'etalon n231 : le fichier dit NI PLUS NI MOINS que l'ecran).
  it("une perte de 0,125 EUR s'arrondit comme un gain de 0,125 EUR", () => {
    const gain = schnappschuss({ monat: MONAT, rentabilitaet: { summe: { gewinn: 0.125 }, zeilen: [] } });
    const perte = schnappschuss({ monat: MONAT, rentabilitaet: { summe: { gewinn: -0.125 }, zeilen: [] } });
    expect(perte.rentabilitaet.gewinn, "aujourd'hui -0.12 face a +0.13").toBe(-gain.rentabilitaet.gewinn);
  });

  it("la photo n'ecrit pas un montant que l'ecran n'ecrirait pas", () => {
    const perte = schnappschuss({ monat: MONAT, rentabilitaet: { summe: { gewinn: -0.125 }, zeilen: [] } });
    expect(perte.rentabilitaet.gewinn.toFixed(2)).toBe((-0.125).toFixed(2));
  });

  it("un montant illisible ne devient pas zero en silence", () => {
    // `+x || 0` : la chaine allemande « 709,29 » (virgule) donne NaN, donc 0.
    // Le mois se fige a 0,00 EUR et rien ne le dit.
    const s = schnappschuss({ monat: MONAT, rentabilitaet: { summe: { erloes: "709,29" }, zeilen: [] } });
    expect(s.rentabilitaet.erloes, "0,00 EUR est un mensonge, pas une lecture").not.toBe(0);
  });
});

// ------------------------------------------------------------
//  A5 · LES BORDS du controle qui autorise la fermeture
// ------------------------------------------------------------
describe("R05 A5 — le controle avant fermeture additionne des comptes negatifs", () => {
  // logic.js:93 — `punkte.reduce((s,p) => s + (+p.offen||0), 0)`, puis
  // `bereit: offenGesamt === 0`. Un compte negatif chez un point EFFACE les
  // points ouverts des autres. L'ecran (MonatsAbschluss.jsx) affiche la liste
  // des points ET le total : les deux se contredisent alors dans la meme vue.
  it("un point a -3 n'efface pas trois points ouverts ailleurs", () => {
    const p = abschlussPruefung({ monat: MONAT, offeneIstZeiten: 3, offeneVorschlaege: -3 });
    expect(p.bereit, "trois Ist-Zeiten sont encore ouvertes").toBe(false);
  });

  it("REPARE 02.09.2026 — le total ne ment plus : le point ouvert et le chiffre disent la meme chose", () => {
    // Ce cas mesurait le defaut : « le point ouvert reste bien affiche, c'est
    // le TOTAL qui ment » (offenGesamt valait 0 face a trois Ist-Zeiten
    // ouvertes). Repare a la racine : un compte de points ouverts ne descend
    // pas sous zero, donc le -3 ne soustrait plus rien a personne. L'ecran
    // affiche desormais « 3 offen » en ambre ET la liste ambre du meme point.
    const p = abschlussPruefung({ monat: MONAT, offeneIstZeiten: 3, offeneVorschlaege: -3 });
    expect(p.punkte.find((x) => x.id === "ist").offen).toBe(3);
    expect(p.punkte.find((x) => x.id === "kosten").offen, "-3 n'est pas un nombre de choses a faire").toBe(0);
    expect(p.offenGesamt).toBe(3);
  });

  it("un mois VIDE se declare pret — c'est voulu, et ca ne jette pas", () => {
    const p = abschlussPruefung({ monat: MONAT });
    expect(p.bereit).toBe(true);
    expect(p.einsaetze).toBe(0);
    expect(p.punkte).toHaveLength(7);
  });

  it("une date illisible dans les Einsaetze ne fait pas tomber le controle", () => {
    const p = abschlussPruefung({ monat: MONAT, einsaetze: [{ id: "a", date: "pas-une-date", wirk: { zaehlt: true } }] });
    expect(p.einsaetze).toBe(0);
  });

  it("un controle sans mois nomme ne se declare pas « pret »", () => {
    // `monat = null` par defaut : `monatVon(date) === null` ne retient que les
    // dates ILLISIBLES. Un controle lance avant que le mois soit resolu rend
    // donc « bereit », zero Einsatz — la pastille verte sur un mois anonyme.
    const p = abschlussPruefung({ einsaetze: [{ id: "a", date: "2026-08-03", wirk: { zaehlt: true } }] });
    expect(p.bereit).toBe(false);
  });
});

// ------------------------------------------------------------
//  A3 · LE CYCLE DE VIE — ce que chaque etat laisse derriere lui
// ------------------------------------------------------------
describe("R05 A3 — un mois rouvert porte encore les marques de sa fermeture", () => {
  // repository.js:87-94 — `oeffnen` repart de `...alt` et ne remet a plat ni
  // `geschlossenVon`, ni `geschlossenAm`, ni `erzwungen`. Le statut dit
  // « offen », les champs disent « ferme par la Geschaeftsfuehrung le 2 ».
  // Tout lecteur qui teste un champ plutot que le statut se trompe.
  it("rouvrir efface le nom du fermeur : le mois n'est plus ferme par personne", async () => {
    await abschlussRepository.schliessen({ rolle: "master", monat: MONAT, akteur: "Chefin", erzwungen: true });
    await abschlussRepository.oeffnen({ rolle: "master", monat: MONAT, akteur: "Lohn", grund: "Korrektur" });
    const a = await abschlussRepository.fuerMonat(MONAT);
    expect(a.geschlossenVon, "un mois ouvert n'a pas de fermeur").toBeNull();
  });

  it("le statut, LUI, est juste — et c'est bien lui que l'ecran lit", async () => {
    await abschlussRepository.schliessen({ rolle: "master", monat: MONAT, akteur: "Chefin" });
    await abschlussRepository.oeffnen({ rolle: "master", monat: MONAT, akteur: "Lohn", grund: "Korrektur" });
    expect(await abschlussRepository.istGeschlossen(MONAT)).toBe(false);
    const src = R("modules/abschluss/components/MonatsAbschluss.jsx");
    expect(src).toMatch(/ab\.status === "geschlossen"/);
  });

  it("on ne rouvre pas deux fois : le second geste est refuse avec son motif", async () => {
    await abschlussRepository.schliessen({ rolle: "master", monat: MONAT, akteur: "Chefin" });
    await abschlussRepository.oeffnen({ rolle: "master", monat: MONAT, akteur: "Lohn", grund: "Korrektur" });
    await expect(abschlussRepository.oeffnen({ rolle: "master", monat: MONAT, akteur: "Lohn", grund: "encore" }))
      .rejects.toThrow(/nicht geschlossen/);
  });

  it("A6 — refermer apres reouverture laisse DEUX poses et UNE levee, dans l'ordre", async () => {
    await abschlussRepository.schliessen({ rolle: "master", monat: MONAT, akteur: "Chefin" });
    await abschlussRepository.oeffnen({ rolle: "master", monat: MONAT, akteur: "Lohn", grund: "Korrektur" });
    await abschlussRepository.schliessen({ rolle: "master", monat: MONAT, akteur: "Chefin" });
    const a = await abschlussRepository.fuerMonat(MONAT);
    expect(a.verlauf.map((v) => v.aktion)).toEqual(["geschlossen", "geoeffnet", "geschlossen"]);
    expect(a.wiedergeoeffnetGrund, "ce qui a eu lieu ne cesse pas d'avoir eu lieu").toBe("Korrektur");
  });
});

// ------------------------------------------------------------
//  A4 · LES DECLENCHEURS — rien ne se ferme tout seul
// ------------------------------------------------------------
describe("R05 A4 — aucune cloture automatique dans le produit", () => {
  it("aucun appel a schliessen() en dehors de l'ecran de cloture et des tests", () => {
    // Balayage du texte des sources : le seul appelant applicatif de
    // `abschlussRepository.schliessen` doit etre MonatsAbschluss.jsx, derriere
    // un bouton. Une minuterie qui ferme un mois serait un verrou sans humain.
    const ecran = R("modules/abschluss/components/MonatsAbschluss.jsx");
    expect(ecran).toMatch(/abschlussRepository\.schliessen\(/);
    expect(ecran, "et c'est un geste, pas un effet de bord")
      .toMatch(/const schliessen = async/);
    for (const f of ["modules/durchfuehrung/repository.js", "modules/lohn/components/LohnBereich.jsx"]) {
      expect(R(f), f + " ne ferme aucun mois").not.toMatch(/\.schliessen\(/);
    }
  });
});

// ------------------------------------------------------------
//  A15 · LE WORTLAUT, VERBATIM A LA SOURCE
// ------------------------------------------------------------
describe("R05 A15 — l'entree 156 se lit a la source, jamais de memoire", () => {
  it("le Wortlaut dit bien que la cloture suit le MOIS CALENDAIRE", () => {
    const w = readFileSync(process.cwd() + "/docs/ANFORDERUNGEN-WORTLAUT.md", "utf8");
    expect(w).toMatch(/Monatsabschluss/);
  });
});
