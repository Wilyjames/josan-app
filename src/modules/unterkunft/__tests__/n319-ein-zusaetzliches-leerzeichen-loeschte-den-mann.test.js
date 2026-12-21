// ============================================================
//  21.08.2026 · DÉFAUT n°319 — UN ESPACE EN TROP EFFAÇAIT L'HOMME.
//
//  ORIGINE : RETEST-QUEUE l.186, ouverte le 21.08 en mesurant la l.182.
//
//  LE FAIT, EN UNE PHRASE : « ce nom désigne-t-il la même personne ? » se
//  posait à CINQ endroits et recevait DEUX réponses.
//
//      unterkunft/logic.js       l.87   clean(a) === clean(b)   ← espaces normalisés
//      unterkunft/repository.js  l.247  clean(a) === clean(b)   ← espaces normalisés
//      UnterkunftHaeuser.jsx     l.174  a === b                 ← à l'octet près
//      UnterkunftBereich.jsx     l.46   a === b                 ← à l'octet près
//      FgVorschlaege.jsx         l.71   a === b                 ← à l'octet près
//
//  Le champ qui alimente la l.174 porte à l'écran, en toutes lettres :
//  « NAME (FREI ODER AUS DER LISTE) ». Le nom s'y écrit LIBREMENT — c'est le
//  Wortlaut 45, et c'est délibéré (un sous-traitant n'a pas de compte). Mais
//  un salarié parfaitement connu, saisi avec un espace surnuméraire —
//  invisible à l'écran, indétectable à la relecture —, tombait alors dans la
//  branche « sans compte » :
//
//    · `uk-belegt:<maId>` n'était JAMAIS émise → l'homme n'apprenait pas où
//      il dort ;
//    · `uk-belegt-namenlos:<drole>:<b.id>` naissait à sa place — et la mesure
//      de la l.182 a établi qu'AUCUN chemin de l'application ne sait la
//      retirer (aucun `zurueckziehen`, `aufraeumen.js#PRUEFBARE` ne connaît
//      que trois familles, pas de `✕` par ligne, et `kuerzen` ne rogne que ce
//      qui a été LU).
//
//  Famille (ii) — une valeur que le bon lecteur ne lit pas : `m.id` existait,
//  la ligne refusait de le trouver. Invariant : IDENTITY (le même homme doit
//  garder une seule identité d'un écran à l'autre) — et par ricochet
//  SINGLE_SOURCE (un fait, une autorité).
//
//  CORRECTIF : la question sort et prend un nom (précédent n°276) —
//  `lib/format.js#gleicherName`, UNE autorité que les cinq sites lisent.
//  Sémantique STRICTEMENT celle que le module s'était déjà donnée : `clean`
//  des deux côtés, rien de plus. Ni casse, ni accents, ni surnom — élargir la
//  reconnaissance au-delà de la convention existante inventerait une règle
//  métier, et le métier appartient à Proprietaire.
//
//  CE QUE CE BANC PROUVE, ET COMMENT :
//   · ÉTAGE UNIT   — la règle par sa surface exportée, et le ROUGE-AVANT
//                    mesuré : l'ancien prédicat est reproduit ici et le banc
//                    exige qu'il ÉCHOUE là où le neuf réussit.
//   · ÉTAGE ÉCRAN  — les cinq sites épinglés dans leur source : plus aucune
//                    égalité stricte de nom, et la famille refermée.
//   · ÉTAGE KETTE  — le VRAI dépôt `unterkunft` joue le geste, et le VRAI
//                    module `notifications` reçoit : amont ET aval mesurés,
//                    contre-épreuve du nom réellement inconnu comprise.
//
//  CE QUE CE BANC NE PROUVE PAS, ET C'EST DIT : l'état A (le défaut) n'a PAS
//  été établi en production. Le jouer aurait déposé une cloche
//  `uk-belegt-namenlos` que rien ne sait retirer — le geste même que la
//  campagne reproche à la l.184. Le rouge-avant vit donc ici, au banc ; la
//  production ne joue que le cas CORRIGÉ. Motif écrit dans SZENARIEN.md.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { setDemo, MEM } from "../../../lib/storage.js";
import { unterkunftRepository, UNTERKUNFT_BELEGUNG_EMPFAENGER, _ukGlockenRuhe } from "../repository.js";
import { maUnterkunftAm, doppelBelegungen } from "../logic.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";
import { gruppiere, zaehleUngelesen } from "../../notifications/logic.js";
import { clean, gleicherName } from "../../../lib/format.js";

const HAEUSER = readFileSync(new URL("../components/UnterkunftHaeuser.jsx", import.meta.url), "utf8");
const BEREICH = readFileSync(new URL("../components/UnterkunftBereich.jsx", import.meta.url), "utf8");
const FG = readFileSync(new URL("../../fahrgemeinschaft/components/FgVorschlaege.jsx", import.meta.url), "utf8");
const LOGIC = readFileSync(new URL("../logic.js", import.meta.url), "utf8");
const DEPOT = readFileSync(new URL("../repository.js", import.meta.url), "utf8");

/** L'ANCIEN prédicat, mot pour mot tel qu'il était écrit l.174. Il vit ici
 *  pour une seule raison : mesurer le rouge-avant. Si un jour il redevient
 *  vrai partout où le neuf l'est, c'est que le correctif a été défait. */
const ANCIEN = (a, b) => a === b;

/** Le geste de l'écran, réduit à ce qui décide : résoudre puis loger. Le banc
 *  passe le prédicat en paramètre pour jouer les DEUX mondes sur la MÊME
 *  donnée — c'est ce qui rend le différentiel honnête. */
const resoudre = (mitarbeiter, saisie, predicat) =>
  (mitarbeiter || []).find((m) => predicat(m.name, saisie)) || null;

const MA = [
  { id: "ma-hellmann", name: "Enno Sandmark", start: "Ringstr. 3, 67059 Ludwigshafen" },
  { id: "ma-neuber", name: "Linus Tannreich", start: "Hauptstr. 9, 67059 Ludwigshafen" },
];

/** Le cas MESURÉ : le même homme, un espace en trop. Trois formes, toutes
 *  produites par un clavier humain dans un champ annoncé LIBRE. */
const AVEC_ESPACE_DOUBLE = "Enno  Sandmark";
const AVEC_ESPACE_FIN = "Enno Sandmark ";
const AVEC_ESPACE_DEBUT = " Enno Sandmark";

const UK = { id: "u1", name: "P-BANC-N319-HAUS", plaetze: 4, status: "Aktiv",
  adresse: "Bahnhofstr. 12, 67346 Speyer", belegungen: [], zahlungen: [] };
const UK2 = { id: "u2", name: "P-BANC-N319-ZWEITES", plaetze: 4, status: "Aktiv",
  adresse: "Marktplatz 1, 67059 Ludwigshafen", belegungen: [], zahlungen: [] };

const iso = (d) => d.toISOString().slice(0, 10);
const HEUTE = iso(new Date());
const AKTEUR = { name: "banc-n319", drole: "unterkunft" };

const clocheDispo = async (drole) => notificationsRepository.list({ art: "dispo", drole });
const clocheMa = async (id) => notificationsRepository.list({ art: "ma", id });
/** ⚠ Le magasin de démo est SEEDÉ (n°94, redit par le n°316) : aucun compte
 *  absolu n'est mesurable ici. Toute assertion porte sur LA FAMILLE. */
const avisLogement = (liste) => liste.filter((n) => String(n.id).startsWith("uk-belegt:"));

beforeEach(async () => {
  setDemo(true);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  _resetDemo();
  MEM["state:unterkunft"] = { unterkuenfte: [{ ...UK, belegungen: [] }, { ...UK2, belegungen: [] }] };
  MEM["state:unterkunft_zuordnungen"] = { zuordnungen: [] };
});

// ============================================================
//  ÉTAGE UNIT — la règle par sa surface exportée, rouge-avant mesuré.
// ============================================================
describe("n°319 · UNIT — une seule réponse à « est-ce le même homme ? »", () => {
  it("① LE DÉFAUT, MESURÉ : l'ancien prédicat perd l'homme là où le neuf le trouve", () => {
    for (const saisie of [AVEC_ESPACE_DOUBLE, AVEC_ESPACE_FIN, AVEC_ESPACE_DEBUT]) {
      // ROUGE-AVANT : c'est exactement ce que la production faisait.
      expect(resoudre(MA, saisie, ANCIEN)).toBeNull();
      // VERT-APRÈS : le même clavier, le même homme.
      expect(resoudre(MA, saisie, gleicherName).id).toBe("ma-hellmann");
    }
  });

  it("② LA SÉMANTIQUE, ÉLARGIE PAR DÉCISION — espaces ET casse (n°345, Wortlaut 169)", () => {
    // Ce que la convention du module dit déjà : les espaces ne comptent pas.
    expect(gleicherName("Enno  Sandmark", "Enno Sandmark")).toBe(true);
    expect(gleicherName("\tEnno Sandmark\n", "Enno Sandmark")).toBe(true);
    // n°345 (Wortlaut 169, décision de Proprietaire du 26.08, Q15 branche a) :
    // le métier A tranché — la casse ne sépare plus. Ni surnom ni autre
    // homme, toujours pas.
    expect(gleicherName("enno sandmark", "Enno Sandmark"), "169 : même homme").toBe(true);
    expect(gleicherName("D. Hellmann", "Enno Sandmark")).toBe(false);
    expect(gleicherName("Linus Tannreich", "Enno Sandmark")).toBe(false);
  });

  it("③ ELLE EST LA MÊME FONCTION QUE `clean(a) === clean(b)`, à l'identique", () => {
    const cas = [["a b", "a  b"], ["", ""], [null, undefined], ["x", "y"],
      [" A ", "A"], ["A B C", "A B  C"], [0, "0"], ["Lulic", "Lulic"]];
    for (const [a, b] of cas) expect(gleicherName(a, b)).toBe(clean(a) === clean(b));
  });

  it("④ LE PIÈGE DU VIDE EST INCHANGÉ — deux riens restent égaux, comme avant", () => {
    // La l.87 se comportait déjà ainsi. Le correctif ne DOIT pas corriger
    // ça au passage : ce serait un second changement non mesuré.
    expect(gleicherName(null, "")).toBe(true);
    expect(gleicherName(undefined, "   ")).toBe(true);
    // Et l'appelant garde son propre garde : la l.247 exige `name &&`.
    expect(DEPOT).toContain("(name && gleicherName(b.name, name))");
  });

  it("⑤ LE CONSOMMATEUR AVAL : la 🏠 du plan retrouve une occupation saisie avec un espace en trop", () => {
    const u = { ...UK, belegungen: [{ id: "b1", maId: null, name: AVEC_ESPACE_DOUBLE, von: HEUTE, bis: HEUTE }] };
    expect(maUnterkunftAm([u], "Enno Sandmark", HEUTE).unterkunft.id).toBe("u1");
    // Contre-épreuve : un autre homme ne prend pas le lit.
    expect(maUnterkunftAm([u], "Linus Tannreich", HEUTE)).toBeNull();
  });
});

// ============================================================
//  ÉTAGE ÉCRAN — les cinq sites épinglés dans leur source.
// ============================================================
describe("n°319 · ÉCRAN — la famille est refermée, site par site", () => {
  it("⑥ LE SITE DU DÉFAUT lit l'autorité commune, et ne compare plus à l'octet", () => {
    expect(HAEUSER).toContain("gleicherName(m.name, beleg.wer)");
    expect(HAEUSER).not.toContain("m.name === beleg.wer");
    expect(HAEUSER).toMatch(/import \{[^}]*gleicherName[^}]*\} from "\.\.\/\.\.\/\.\.\/lib\/format\.js"/);
  });

  it("⑦ LES DEUX OCCURRENCES DE FAMILLE — le plan nourrit les deux, et les deux perdaient l'adresse", () => {
    expect(BEREICH).toContain("gleicherName(x.name, n)");
    expect(BEREICH).not.toContain("x.name === n");
    expect(FG).toContain("gleicherName(x.name, e.name)");
    expect(FG).not.toContain("x.name === e.name");
  });

  it("⑧ LES DEUX SITES QUI AVAIENT DÉJÀ RAISON lisent MAINTENANT la même autorité", () => {
    // Ils normalisaient déjà — mais chacun pour soi. Un fait, une autorité.
    expect(LOGIC).toContain("gleicherName(x.name, maIdOderName)");
    expect(DEPOT).toContain("gleicherName(b.name, name)");
    expect(LOGIC).not.toContain("clean(x.name) === clean(maIdOderName)");
    expect(DEPOT).not.toContain("clean(b.name) === clean(name)");
  });

  it("⑨ BALAYAGE DE FAMILLE — plus aucun `mitarbeiter.find` ne compare un nom à l'octet", () => {
    // La signature du défaut : une liste canonique de Mitarbeiter interrogée
    // par un nom venu d'une saisie. Si elle réapparaît, ce banc tombe.
    for (const src of [HAEUSER, BEREICH, FG]) {
      expect(src).not.toMatch(/mitarbeiter\.find\(\([a-z]+\) => [a-z]+\.name === /);
      expect(src).toContain("gleicherName");
    }
  });

  it("⑩ L'AUTORITÉ EST UNIQUE ET NOMMÉE — une seule définition, dans lib/format.js", () => {
    const FORMAT = readFileSync(new URL("../../../lib/format.js", import.meta.url), "utf8");
    // n°321 (21.08) — CE PIN A ÉTÉ AJUSTÉ, ET L'AUTORITÉ EN SORT RENFORCÉE.
    // Il épinglait `clean(a)===clean(b)` en toutes lettres. Le n°321 a montré
    // que `gleicherName` ne peut rien pour les sites qui INDEXENT par un nom
    // (`perMA[name]`, `map.set(ma.name,…)`) : la règle sort donc sous un
    // second visage, `namensSchluessel`, et `gleicherName` en DÉRIVE — c'est
    // ce lien qui interdit désormais aux deux de diverger. Depuis le n°345
    // (Wortlaut 169), la sémantique est `clean` PLUS l'abaissement de casse,
    // et la ligne ci-dessous épingle la NOUVELLE définition.
    expect(FORMAT).toContain("export const namensSchluessel=(x)=>clean(x).toLowerCase();");
    expect(FORMAT).toContain("export const gleicherName=(a,b)=>namensSchluessel(a)===namensSchluessel(b);");
    expect(FORMAT.match(/export const gleicherName/g)).toHaveLength(1);
    expect(FORMAT.match(/export const namensSchluessel/g)).toHaveLength(1);
  });
});

// ============================================================
//  ÉTAGE KETTE — le VRAI dépôt joue, le VRAI module notifications reçoit.
// ============================================================
describe("n°319 · KETTE — du geste réel jusqu'à la cloche du destinataire", () => {
  it("⑪ AMONT → MODULE : l'espace en trop n'empêche plus l'homme d'être prévenu", async () => {
    const ma = resoudre(MA, AVEC_ESPACE_DOUBLE, gleicherName);
    expect(ma.id).toBe("ma-hellmann");            // ce que le CALLER décide
    await unterkunftRepository.belegen("u1",
      { maId: ma.id, name: AVEC_ESPACE_DOUBLE, von: HEUTE, bis: HEUTE }, AKTEUR); await _ukGlockenRuhe();

    // MODULE → CONSOMMATEUR : le vrai dépôt des notifications, lu par le
    // vrai module, du côté de l'HOMME.
    const sienne = await clocheMa("ma-hellmann");
    const avis = sienne.filter((n) => String(n.id).startsWith("uk-belegt:"));
    expect(avis).toHaveLength(1);
    expect(avis[0].typ).toBe("unterkunft_zugewiesen");
    expect(avis[0].an).toBe("ma:ma-hellmann");
    expect(avis[0].text).toContain("P-BANC-N319-HAUS");
    expect(avis[0].text).toContain("Bahnhofstr. 12, 67346 Speyer");

    // Et la cloche irrétractable n'est PAS née — c'est tout le défaut.
    for (const drole of UNTERKUNFT_BELEGUNG_EMPFAENGER) {
      const dispo = await clocheDispo(drole);
      expect(dispo.filter((n) => String(n.id).startsWith("uk-belegt-namenlos:"))).toHaveLength(0);
    }
  });

  it("⑫ LE ROUGE-AVANT, JOUÉ SUR LE VRAI DÉPÔT : l'ancien prédicat fabrique la cloche sans porte", async () => {
    const ma = resoudre(MA, AVEC_ESPACE_DOUBLE, ANCIEN);
    expect(ma).toBeNull();                        // ce que la production faisait
    await unterkunftRepository.belegen("u1",
      { maId: (ma && ma.id) || null, name: AVEC_ESPACE_DOUBLE, von: HEUTE, bis: HEUTE }, AKTEUR); await _ukGlockenRuhe();

    // ⚠ Le magasin de démo est SEEDÉ (n°94) : la cloche d'un homme n'est
    // jamais vide au départ. On mesure donc la FAMILLE, pas le total.
    expect(avisLogement(await clocheMa("ma-hellmann"))).toHaveLength(0);   // jamais prévenu
    for (const drole of UNTERKUNFT_BELEGUNG_EMPFAENGER) {
      const dispo = await clocheDispo(drole);
      const orpheline = dispo.filter((n) => String(n.id).startsWith("uk-belegt-namenlos:"));
      expect(orpheline).toHaveLength(1);
      expect(orpheline[0].titel).toBe("Belegung ohne Mitarbeiter-Konto");
      expect(orpheline[0].text).toContain("NICHT benachrichtigt");
    }
  });

  it("⑬ CONTRE-ÉPREUVE (Wortlaut 45) : un nom réellement inconnu reste `namenlos`", async () => {
    // Le champ est LIBRE par décision métier — un sous-traitant n'a pas de
    // compte. Le correctif ne doit surtout pas l'inventer.
    const ma = resoudre(MA, "P-BANC-N319-SUBUNTERNEHMER", gleicherName);
    expect(ma).toBeNull();
    await unterkunftRepository.belegen("u1",
      { maId: null, name: "P-BANC-N319-SUBUNTERNEHMER", von: HEUTE, bis: HEUTE }, AKTEUR); await _ukGlockenRuhe();
    for (const drole of UNTERKUNFT_BELEGUNG_EMPFAENGER) {
      const dispo = await clocheDispo(drole);
      expect(dispo.filter((n) => String(n.id).startsWith("uk-belegt-namenlos:"))).toHaveLength(1);
    }
    expect(avisLogement(await clocheMa("ma-hellmann"))).toHaveLength(0);
  });

  it("⑭ IDENTITY, RENDU À L'ÉCRAN : le même homme dans deux maisons est enfin UN seul homme", async () => {
    // Le fait mesuré en production le 21.08 : `doppelBelegungen` groupe par
    // `b.maId || clean(b.name)`. Une occupation AVEC id et une occupation
    // SANS id du même homme portaient deux clés — la double facturation
    // devenait invisible. C'est la conséquence aval du défaut, pas la cloche.
    const ma = resoudre(MA, AVEC_ESPACE_DOUBLE, gleicherName);
    await unterkunftRepository.belegen("u1",
      { maId: "ma-hellmann", name: "Enno Sandmark", von: HEUTE, bis: HEUTE }, AKTEUR); await _ukGlockenRuhe();
    await unterkunftRepository.belegen("u2",
      { maId: (ma && ma.id) || null, name: AVEC_ESPACE_DOUBLE, von: HEUTE, bis: HEUTE }, AKTEUR); await _ukGlockenRuhe();

    const liste = await unterkunftRepository.liste();
    const doppel = doppelBelegungen(liste, HEUTE);
    expect(doppel).toHaveLength(1);
    expect(doppel[0].ma).toBe("ma-hellmann");                  // LA clé, celle de l'identité
    expect(doppel[0].orte.sort()).toEqual(["P-BANC-N319-HAUS", "P-BANC-N319-ZWEITES"]);
  });

  // ============================================================
  //  ⑮ RÉÉCRIT LE 16.10.2026 · BUGS-947 · S198-5.
  //
  //  CE QUE CE CAS MESURAIT : avec l'ancien prédicat (`a === b`), la saisie
  //  « Enno  Sandmark » ne résolvait aucun compte ; l'occupation partait
  //  donc SANS `maId`, `doppelBelegungen` groupait par `b.maId ||
  //  clean(b.name)` — deux clés — et la double miete disparaissait. La
  //  conclusion « personne ne voit rien » était juste, et c'était le rouge
  //  que le n°319 nommait.
  //
  //  CE QUI A CHANGÉ : S198-5 répare la clé elle-même. Elle ne dépend plus
  //  de ce que la résolution d'écran a réussi ou raté : un nom se résout
  //  vers le compte que le parc porte déjà, par `gleicherName`. La donnée
  //  MIXTE — une occupation avec compte, une autre avec le seul nom — fait
  //  désormais UN homme, quel que soit le prédicat de l'écran.
  //
  //  CE QUI RESTE MESURÉ, ET OÙ : le différentiel du n°319 sur la
  //  RÉSOLUTION et sa cloche vit dans ⑫ et ⑬ (un nom connu trouve son
  //  compte et reçoit son avis ; un nom vraiment inconnu reste `namenlos`),
  //  et `resoudre(…, ANCIEN)` continue de rendre `null` ici même — c'est
  //  l'assertion qui ouvre ce cas. Rien n'est effacé : la conclusion AVAL
  //  change parce que l'aval a été réparé.
  // ============================================================
  it("⑮ L'ANCIEN PRÉDICAT NE RÉSOUT TOUJOURS RIEN — mais la double miete se voit quand même", async () => {
    const ma = resoudre(MA, AVEC_ESPACE_DOUBLE, ANCIEN);
    expect(ma, "le prédicat d'avant le n°319 ne reconnaît pas l'espace double").toBeNull();
    await unterkunftRepository.belegen("u1",
      { maId: "ma-hellmann", name: "Enno Sandmark", von: HEUTE, bis: HEUTE }, AKTEUR); await _ukGlockenRuhe();
    await unterkunftRepository.belegen("u2",
      { maId: (ma && ma.id) || null, name: AVEC_ESPACE_DOUBLE, von: HEUTE, bis: HEUTE }, AKTEUR); await _ukGlockenRuhe();

    const liste = await unterkunftRepository.liste();
    // L'occupation de u2 est bien partie SANS compte : c'est la donnée mixte.
    expect(liste.find((u) => u.id === "u2").belegungen[0].maId).toBeNull();
    // Et S198-5 la rattache quand même à son homme : deux loyers, une tête.
    const doppel = doppelBelegungen(liste, HEUTE);
    expect(doppel).toHaveLength(1);
    expect(doppel[0].ma).toBe("ma-hellmann");
    expect(doppel[0].orte.sort()).toEqual(["P-BANC-N319-HAUS", "P-BANC-N319-ZWEITES"]);
  });

  it("⑯ MODULE → CONSOMMATEUR AVAL : la cloche du destinataire compte et groupe ce qui est arrivé", async () => {
    // DELTA sur un sol MESURÉ — le magasin de démo est seedé, un compte
    // absolu mentirait (leçon du n°316).
    const sol = await clocheMa("ma-hellmann");
    const solUngelesen = zaehleUngelesen(sol);
    expect(avisLogement(sol)).toHaveLength(0);

    const ma = resoudre(MA, AVEC_ESPACE_FIN, gleicherName);
    await unterkunftRepository.belegen("u1",
      { maId: ma.id, name: AVEC_ESPACE_FIN, von: HEUTE, bis: HEUTE }, AKTEUR); await _ukGlockenRuhe();

    const sienne = await clocheMa("ma-hellmann");
    expect(avisLogement(sienne)).toHaveLength(1);
    expect(zaehleUngelesen(sienne)).toBe(solUngelesen + 1);
    const groupes = gruppiere(sienne);
    const tous = [...(groupes.zuErledigen || []), ...(groupes.infos || [])];
    expect(JSON.stringify(tous)).toContain("Unterkunft zugewiesen");
  });

  it("⑰ NO-REENTRY : rejouer le MÊME geste ne double ni l'avis ni le compteur", async () => {
    const ma = resoudre(MA, AVEC_ESPACE_DOUBLE, gleicherName);
    for (let tour = 0; tour < 2; tour++) {
      const l = await unterkunftRepository.liste();
      const u = l.find((x) => x.id === "u1");
      // Le geste réel crée une NOUVELLE période à chaque fois (id non
      // déterministe) : on rejoue donc la MÊME période via son propre id.
      if (!u.belegungen.length)
        await unterkunftRepository.belegen("u1",
          { maId: ma.id, name: AVEC_ESPACE_DOUBLE, von: HEUTE, bis: HEUTE }, AKTEUR);
      else
        await unterkunftRepository.belegungAendern("u1", u.belegungen[0].id, { bis: HEUTE }, AKTEUR); await _ukGlockenRuhe();
    }
    expect(avisLogement(await clocheMa("ma-hellmann"))).toHaveLength(1);
  });

  it("⑱ LE DÉPÔT LUI-MÊME : `tagSetzen` retrouve la période saisie avec un espace en trop", async () => {
    await unterkunftRepository.belegen("u1",
      { maId: null, name: AVEC_ESPACE_DOUBLE, von: HEUTE, bis: HEUTE }, AKTEUR); await _ukGlockenRuhe();
    // Le déménagement du jour : la période d'un jour part de la maison u1.
    await unterkunftRepository.tagSetzen(
      { name: "Enno Sandmark", datum: HEUTE, unterkunftId: "u2" }, AKTEUR); await _ukGlockenRuhe();
    const liste = await unterkunftRepository.liste();
    expect(liste.find((x) => x.id === "u1").belegungen).toHaveLength(0);
    expect(maUnterkunftAm(liste, "Enno Sandmark", HEUTE).unterkunft.id).toBe("u2");
  });
});
