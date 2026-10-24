// ============================================================
//  S30 — CONFIRMATION KONF2. « Vorschuss : der 15., der schneidet, und die
//  Lohnart 2000 », relu APRÈS les six vagues du 05.09.
//
//  CE QUE LE MESUREUR A RENDU (2026-09-05-KONF2/S30.confirm.json) : ROUGE sur
//  les TROIS lignes de `repariert[]`, pour UNE seule et même cause — aucun
//  Antrag Vorschuss du témoin n'a pu être déposé (le compte du témoin
//  P-KETTE-MA2-V5 n'a jamais existé : `admin-accounts` a répondu 400 puis 401,
//  défaut déjà nommé et déjà réservé à Wilfrid, décision 28). Précondition
//  d'écran inatteignable — pas une valeur fausse lue. Les trois mécanismes du
//  fix du 04.09 tiennent toujours AU BANC : `agenten-szenario-s30-vorschuss-
//  tor-und-monat.test.js`, 12/12 verts au moment de ce passage. Ce banc-ci ne
//  les recopie pas.
//
//  CE QUE LA RELECTURE A TROUVÉ, ET QUE CE BANC MESURE. En reprenant la porte
//  du 04.09 — celle que la ligne `repariert` (1) de `30.fix.json` compare mot
//  pour mot à sa voisine (« Le retour était mieux gardé que la coupe ») — LE
//  RAPPORT S'EST INVERSÉ, et personne ne l'a vu :
//
//   · S19 (« Das entzogene Recht mitten in der Lohnwoche ») a corrigé la porte
//     d'ALLER `vorschussAbziehen` TROIS fois le 05.09 : ⑦ elle jugeait
//     `abschluss` (la serrure du MOIS) au lieu de `lohn_abzuege` (le droit
//     qu'on retire) ; ⑧ elle ne lisait pas la surcharge de la matrice, donc un
//     droit retiré dans Stammdaten restait entier au dépôt ; et son refus est
//     devenu `rechtEntzogenText`, qui NOMME le droit.
//
//   · La porte de RETOUR `abzugStornieren` — le ↩ de la MÊME carte, DOUZE
//     LIGNES sous les trois boutons qui coupent — est restée sur les trois
//     défauts d'avant. Elle portait le même argent et n'a pas suivi.
//
//  Trois conséquences, chacune mesurée ci-dessous :
//
//   ⑨ DEUX DROITS SUR UN SEUL ARGENT. Retirer `lohn_abzuege` à la
//     Lohnbuchhaltung fermait la coupe (trois boutons + refus nommé) et
//     laissait le ↩ ARMÉ : on ne pouvait plus POSER la retenue, on pouvait
//     encore la DÉFAIRE.
//
//   ⑩ L'ÉCRAN FERMAIT, LA PORTE OUVRAIT. L'écran gardait déjà le ↩ avec la
//     surcharge (`rechteDienst.darf(…, schreibRechte)`) ; la porte jugeait
//     contre la liste GRAVÉE et ne recevait même pas `schreibRechte`. Le
//     bouton disparaissait, la porte réseau restait ouverte — bord (2) de S19,
//     « le refus existe AUSSI côté porte, pas seulement en cachant le bouton ».
//
//   ⑪ LE REFUS NE NOMMAIT PAS LE DROIT. « Nur die Lohnbuchhaltung storniert
//     einen Lohnabzug » : dit à la Lohnbuchhaltung à qui l'on VIENT de retirer
//     `lohn_abzuege`, il lui apprend qu'elle devrait être ce qu'elle est déjà.
//
//  CE QUI NE BOUGE POUR PERSONNE. Les deux listes standard sont identiques
//  ([master, chefin, lohn], `SCHREIB_BEREICHE`) : sans surcharge, exactement
//  les mêmes profils passent et exactement les mêmes sont refusés. Seul change
//  QUEL interrupteur de la matrice agit sur ce bouton-ci. Et le verrou du mois
//  de paie clos reste où il est — c'est une SECONDE serrure (`istGeschlossen`),
//  pas celle du droit.
//
//  DEUX ÉTAGES. UNIT/PORTE — le dépôt réel, magasin en mémoire, aucune horloge
//  simulée. SOURCE — le dépôt n'a ni jsdom ni testing-library (n°303) : le
//  branchement de l'écran se prouve sur la source, comme n°297/301/302/303.
// ============================================================
import { describe, it, expect, beforeEach, beforeAll, afterAll, vi } from "vitest";

// 16.09.2026 — CE BANC POSAIT SES DATES EN DUR (2026-09-05, 2026-09-11, MONAT
// 2026-09) MAIS LISAIT L'HORLOGE RÉELLE PAR LE DÉPÔT (`jetzt()`) : au 16.09,
// « fällig erst im Lohn 2026-10 » et dix assertions rouges sans qu'une règle
// ait bougé. Il fige désormais sa date au dernier jour où la suite entière
// était verte, comme sept bancs du module. Seule `Date` est figée.
beforeAll(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-09-13T09:00:00.000Z")); });
afterAll(() => { vi.useRealTimers(); });
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../../lib/storage.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { SCHREIB_BEREICHE } from "../../../lib/roles.js";

const GLOCKEN = [];
vi.mock("../../notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    sende: async (n) => { GLOCKEN.push(n); return n; },
    zurueckziehen: async () => {} } };
});
const { sonstigeAntraegeRepository: repo } = await import("../repository.js");
const { abschlussRepository } = await import("../../abschluss/repository.js");

const TAB = readFileSync(
  new URL("../../lohn/components/LohnabzuegeTab.jsx", import.meta.url), "utf8");
const DEPOT = readFileSync(new URL("../repository.js", import.meta.url), "utf8");

// Le semis porte le préfixe de la maison : jamais un des 66 noms réels.
const MA = { id: "p-kette-s30k2-ma", name: "P-KETTE-S30K2 Yusuf" };
const MONAT = "2026-09";
const MOTIF = "Falscher Monat — Korrektur der Lohnbuchhaltung";
/** La surcharge de Stammdaten qui RETIRE `lohn_abzuege` à la Lohnbuchhaltung
 *  et ne touche PAS `abschluss` : c'est elle qui sépare les deux domaines. */
const OHNE_ABZUEGE = { lohn_abzuege: ["master", "chefin"] };
/** …et celle qui retire `abschluss` sans toucher `lohn_abzuege` : le miroir. */
const OHNE_ABSCHLUSS = { abschluss: ["master", "chefin"] };

beforeEach(() => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  GLOCKEN.length = 0;
});

/** Les 300,00 € du scénario, accordés puis coupés d'un premier tiers de
 *  150,00 € sur 09/2026 : l'état exact d'où part un ↩. */
async function abgezogen() {
  const a = await repo.antragStellen({ typ: "vorschuss", name: MA.name,
    mitarbeiterId: MA.id, betrag: 300, grund: "Miete Familie", datum: "2026-09-11" });
  await repo.antragBearbeiten({ id: a.id, status: "genehmigt",
    bearbeitetVon: "Frau Josan", akteur: "Frau Josan", rolle: "chefin",
    darfEntscheiden: true, notiz: "2 Monatsraten" });
  const n = await repo.vorschussAbziehen({ id: a.id, abgezogenVon: "P-KETTE-LOHN",
    rolle: "lohn", monat: MONAT, betrag: 150, aenderungsGrund: "erste Rate" });
  expect(n.abzuege, "précondition : une coupe de 150,00 € est écrite").toHaveLength(1);
  return a.id;
}
const lies = async (id) => (await repo.uebersicht()).antraege.find((x) => x.id === id);

// ------------------------------------------------------------
//  ⓪ CE QUI NE BOUGE POUR PERSONNE — les deux listes sont la même
// ------------------------------------------------------------
describe("S30 · changer d'interrupteur ne donne ni ne retire un droit", () => {
  it("`abschluss` et `lohn_abzuege` portent la MÊME liste standard", () => {
    expect(SCHREIB_BEREICHE.lohn_abzuege.standard)
      .toEqual(SCHREIB_BEREICHE.abschluss.standard);
    // 24.10.2026, RE-VISEE T11 (ordre de Wilfrid : « il doit avoir acces a tout
    // dans le lohn et ecrire ») : un QUATRIEME nom entre dans les deux listes a
    // la fois — et c'est precisement ce que mesure la clause au-dessus. Les deux
    // listes restent LA MEME, c'est le seul fait que ce point tient. Clause
    // remplacee 1:1 ; les trois profils d'hier n'ont rien perdu.
    expect(SCHREIB_BEREICHE.lohn_abzuege.standard).toEqual(["master", "chefin", "teamleiter", "lohn"]);
  });

  // 24.10.2026, RE-VISEE T11 : ils sont QUATRE depuis l'ordre de Wilfrid, et le
  // quatrieme est joue comme les trois autres — un droit qu'on ne rejoue pas est
  // un droit qu'on croit sur parole.
  it("sans surcharge, les quatre profils de la maison défont toujours une coupe", async () => {
    for (const rolle of ["master", "chefin", "teamleiter", "lohn"]) {
      const id = await abgezogen();
      const n = await repo.abzugStornieren({ id, abzugIndex: 0, grund: MOTIF,
        akteur: "P-KETTE-" + rolle, rolle });
      expect(n.abzuege, `${rolle} : la paie ne retient plus rien`).toHaveLength(0);
      expect(n.abzugStornos, "rien n'est détruit — la coupe est déplacée").toHaveLength(1);
      for (const k of Object.keys(MEM)) delete MEM[k];
    }
  });

  it("sans surcharge, l'Einsatzleiter reste refusé — et n'écrit rien", async () => {
    const id = await abgezogen();
    await expect(repo.abzugStornieren({ id, abzugIndex: 0, grund: MOTIF,
      akteur: "P-KETTE-EL", rolle: "einsatzleiter" })).rejects.toThrow();
    expect((await lies(id)).abzuege, "un refus n'efface pas la coupe").toHaveLength(1);
  });

  it("un ↩ sous un profil ANONYME reste refusé — l'argent d'une paie ne se défait pas sans nom", async () => {
    const id = await abgezogen();
    await expect(repo.abzugStornieren({ id, abzugIndex: 0, grund: MOTIF,
      akteur: "P-KETTE-?", rolle: null })).rejects.toThrow();
    expect((await lies(id)).abzuege).toHaveLength(1);
  });
});

// ------------------------------------------------------------
//  ⑨⑩ LE DROIT RETIRÉ ATTEINT ENFIN LA PORTE DE RETOUR
// ------------------------------------------------------------
describe("S30 · le ↩ obéit au droit de la coupe, surcharge comprise", () => {
  it("`lohn_abzuege` retiré à la Lohnbuchhaltung ferme AUSSI le retour", async () => {
    const id = await abgezogen();
    // AVANT ce correctif : la porte lisait `abschluss` — intact ici — et
    // ignorait de toute façon la surcharge. Les 150,00 € se défaisaient.
    await expect(repo.abzugStornieren({ id, abzugIndex: 0, grund: MOTIF,
      akteur: "P-KETTE-LOHN", rolle: "lohn", schreibRechte: OHNE_ABZUEGE }))
      .rejects.toThrow(/lohn_abzuege/);
    expect((await lies(id)).abzuege, "refus = zéro écriture").toHaveLength(1);
  });

  it("ALLER et RETOUR répondent la MÊME chose au MÊME droit retiré", async () => {
    const id = await abgezogen();
    const verdikt = async (fn) => { try { await fn(); return "passe"; }
      catch (e) { return "refus:" + (/lohn_abzuege/.test(e.message) ? "nommé" : "muet"); } };
    // la coupe du second tiers…
    const aller = await verdikt(() => repo.vorschussAbziehen({ id, abgezogenVon: "P-KETTE-LOHN",
      rolle: "lohn", monat: "2026-10", betrag: 150, aenderungsGrund: "zweite Rate",
      schreibRechte: OHNE_ABZUEGE }));
    // …et le retour de la première.
    const retour = await verdikt(() => repo.abzugStornieren({ id, abzugIndex: 0,
      grund: MOTIF, akteur: "P-KETTE-LOHN", rolle: "lohn", schreibRechte: OHNE_ABZUEGE }));
    expect(retour, "un seul argent, un seul droit").toBe(aller);
    expect(retour).toBe("refus:nommé");
  });

  it("la Geschäftsführung, elle, garde le droit dans cette même surcharge", async () => {
    const id = await abgezogen();
    const n = await repo.abzugStornieren({ id, abzugIndex: 0, grund: MOTIF,
      akteur: "Frau Josan", rolle: "chefin", schreibRechte: OHNE_ABZUEGE });
    expect(n.abzuege, "la surcharge nomme master+chefin : la chefin passe").toHaveLength(0);
  });

  it("retirer `abschluss` seul ne ferme plus le ↩ : la serrure du MOIS n'est pas celle du DROIT", async () => {
    const id = await abgezogen();
    const n = await repo.abzugStornieren({ id, abzugIndex: 0, grund: MOTIF,
      akteur: "P-KETTE-LOHN", rolle: "lohn", schreibRechte: OHNE_ABSCHLUSS });
    expect(n.abzuege).toHaveLength(0);
    // …et le mois ARRÊTÉ, lui, refuse toujours — deuxième serrure, intacte.
    const id2 = await abgezogen();
    await abschlussRepository.schliessen({ monat: MONAT, akteur: "Frau Josan", rolle: "master" });
    await expect(repo.abzugStornieren({ id: id2, abzugIndex: 0, grund: MOTIF,
      akteur: "P-KETTE-LOHN", rolle: "lohn" })).rejects.toThrow(/abgeschlossen|geschlossen/);
    expect((await lies(id2)).abzuege).toHaveLength(1);
  });
});

// ------------------------------------------------------------
//  ⑪ LE REFUS NOMME LE DROIT — et un refus ne trace ni ne sonne
// ------------------------------------------------------------
describe("S30 · ce que le refus du ↩ dit, et ce qu'il ne fait pas", () => {
  it("le refus porte la clef technique ET le libellé du tableau des SCHREIBRECHTE", async () => {
    const id = await abgezogen();
    const e = await repo.abzugStornieren({ id, abzugIndex: 0, grund: MOTIF,
      akteur: "P-KETTE-EL", rolle: "einsatzleiter" }).catch((x) => x);
    expect(e).toBeInstanceOf(Error);
    // la clef qu'on lit au tableau…
    expect(e.message).toMatch(/lohn_abzuege/);
    // …le libellé du domaine…
    expect(e.message).toContain(SCHREIB_BEREICHE.lohn_abzuege.label);
    // …et QUI le porte encore, pour ne pas avoir à deviner.
    expect(e.message).toMatch(/Lohnbuchhaltung/);
    // La phrase générique d'avant a QUITTÉ le dépôt : deux formulations pour
    // un seul droit divergent au premier correctif.
    expect(DEPOT).not.toContain("Nur die Lohnbuchhaltung storniert einen Lohnabzug");
  });

  it("un refus de droit ne trace rien et ne sonne chez personne", async () => {
    const id = await abgezogen();
    GLOCKEN.length = 0;
    const avant = (await verlaufListe()).length;
    await expect(repo.abzugStornieren({ id, abzugIndex: 0, grund: MOTIF,
      akteur: "P-KETTE-LOHN", rolle: "lohn", schreibRechte: OHNE_ABZUEGE })).rejects.toThrow();
    expect((await verlaufListe()).length, "n°158 : un acte REFUSÉ n'est pas un acte")
      .toBe(avant);
    expect(GLOCKEN, "personne n'apprend un retour qui n'a pas eu lieu").toHaveLength(0);
  });

  it("le ↩ qui PASSE, lui, trace et sonne encore — le correctif n'a rien éteint", async () => {
    const id = await abgezogen();
    GLOCKEN.length = 0;
    await repo.abzugStornieren({ id, abzugIndex: 0, grund: MOTIF,
      akteur: "P-KETTE-LOHN", rolle: "lohn" });
    const sp = (await verlaufListe()).find((x) => x.aktion === "vorschuss_abzug_storniert");
    expect(sp, "n°158 : aucun acte sans trace").toBeTruthy();
    expect(sp.grund).toBe(MOTIF);
    expect(GLOCKEN.some((n) => String(n.an) === "ma:" + MA.id),
      "c'est SON salaire : il apprend que la coupe ne vaut plus").toBe(true);
    expect(GLOCKEN.some((n) => String(n.an) === "dispo:lohn"),
      "…et le Lohn retrouve le travail à faire").toBe(true);
  });
});

// ------------------------------------------------------------
//  SOURCE — l'écran nomme le même droit et passe la surcharge
// ------------------------------------------------------------
describe("S30 · KETTE écran → porte (source : ni jsdom ni testing-library, n°303)", () => {
  it("l'appel du ↩ porte `schreibRechte` — sinon la porte juge la liste gravée", () => {
    expect(TAB).toMatch(/abzugStornieren\(\{[\s\S]{0,240}?schreibRechte\s*\}\)/);
  });

  it("le ↩ se garde avec `darfAbzug`, comme les trois boutons qui coupent", () => {
    expect(TAB).toMatch(/\{darfAbzug && \(Array\.isArray\(a\.abzuege\)/);
    expect(TAB, "l'ancien interrupteur ne garde plus les coupes du Vorschuss")
      .not.toMatch(/\{darfZurueck && \(Array\.isArray\(a\.abzuege\)/);
  });

  it("quand le droit manque, l'écran le DIT au lieu de faire disparaître le bouton", () => {
    // Le même repère que S19 pose sur les trois boutons de la coupe.
    const chips = TAB.match(/data-recht="lohn_abzuege"/g) || [];
    expect(chips.length, "la coupe ET le retour portent l'explication")
      .toBeGreaterThanOrEqual(3);
  });

  it("la porte de retour ne lit plus `abschluss` pour juger un droit", () => {
    // 16.10.2026 · BUGS-947 / L12 — LA FENÊTRE EST LA FONCTION, PAS 1200
    // CARACTÈRES. Les trois mesures ci-dessous portent sur `abzugStornieren`
    // ENTIÈRE ; les compter sur une tranche de longueur fixe les faisait
    // dépendre de la longueur des commentaires qui les précèdent — S091-7 a
    // documenté la lecture rétrocompatible de la liste des coupes juste
    // au-dessus du verrou du mois, et `istGeschlossen` est sorti du cadre sans
    // que rien n'ait bougé dans le code mesuré. La borne est désormais la
    // méthode SUIVANTE du dépôt : la promesse mesurée est la même, en plus
    // large.
    const von = DEPOT.indexOf("async abzugStornieren(");
    expect(von, "la porte de retour existe toujours").toBeGreaterThan(-1);
    const bis = DEPOT.indexOf("\n  async ", von + 1);
    const bloc = DEPOT.slice(von, bis > von ? bis : DEPOT.length);
    expect(bloc).toContain('darfLohn("lohn_abzuege"');
    expect(bloc).not.toContain('darfSchreiben("abschluss"');
    // …mais elle interroge toujours la clôture du mois : seconde serrure.
    expect(bloc).toContain("istGeschlossen");
  });
});
