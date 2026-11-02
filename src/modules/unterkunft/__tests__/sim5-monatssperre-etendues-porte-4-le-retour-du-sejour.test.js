// ============================================================
//  SIM5 — O6 · ÉTENDUES, PORTE ④ : `belegungWiederOeffnen` — LE RETOUR.
//
//  `unterkunftRepository.belegungWiederOeffnen` (repository.js:724) EFFACE le
//  `bis` d'un séjour : elle décide que l'homme dort encore là. Son propre
//  en-tête le dit mieux que moi — « ce n'est pas corriger une date : c'est
//  décider que les nuits comptent, donc que l'argent se répartit autrement ».
//
//  SA RÈGLE D'AUJOURD'HUI : elle demande UN mois, celui de la fin qu'on
//  effface (l.731). Et c'est le bon mois — mais pas le seul.
//
//  CE QUE LA MESURE DIT. Effacer `bis` ne rend pas une nuit : il en rend
//  TOUTES, de la fin effacée jusqu'à MAINTENANT. Un séjour clos au 10.07 et
//  rouvert aujourd'hui fait NAÎTRE les nuits de la fin juillet, d'août, de
//  septembre et d'octobre. La porte n'en demande qu'une : juillet. Août,
//  septembre, octobre peuvent être clos et payés — leur loyer se répartit
//  autrement dès que ce séjour revient, et personne ne l'a demandé.
//
//  LA DÉCISION : §0 bis du 23.10.2026 à 02 h 37, coordinateur cloud par
//  délégation — « tout mois dont une nuit, un loyer ou un montant change se
//  demande au verrou ». Quatrième porte du lot, une porte par commit.
//
//  UN SEUL MOIS EST CLOS DANS LA CLAUSE DE REFUS (août) : juillet — le mois
//  que la porte sait déjà nommer — reste OUVERT, sans quoi il porterait le
//  refus à sa place et le banc ne prouverait rien.
//
//  ET TROIS CLAUSES GARDENT L'AUTRE BORD : le non-geste reste un non-geste
//  (un séjour déjà ouvert ne demande AUCUN verrou — sinon rouvrir deux fois
//  échouerait la seconde), le motif reste obligatoire, et un retour dans le
//  mois courant passe même si un autre mois est clos.
//
//  Le refus reste dans `monatSperrePruefen`, seule autorité. Le calcul vit
//  dans `monatsTore.js`, non cité. La l.731 de `repository.js` PORTE UNE
//  CITATION — le contrôle CLOSED MONTH du Drehbuch du 03.12 : elle garde donc
//  l'appel au verrou, et l'acte cité reste vrai à sa ligne.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { unterkunftRepository as U } from "../repository.js";
import { abschlussRepository } from "../../abschluss/repository.js";
import { _resetDemo } from "../../notifications/repository.js";
// L'espace de noms, pas l'import nommé : les trois clauses de garde doivent se
// jouer — et être VERTES — avant que la fonction existe.
import * as Tore from "../monatsTore.js";

const AKTEUR = "SIM5-O6-Etendues-4";
const MA = { id: "sim5-etendue4-ma", name: "Tobias Kern" };
const MOTIF = "Der Mann ist nicht ausgezogen.";

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  _resetDemo();
  setVerlaufAkteur({ name: AKTEUR, rolle: "Unterkunft" });
});

const haus = (name, kostenMonat = 900) =>
  U.anlegen({ name, adresse: name + "str. 1", plaetze: 6, kostenMonat }, AKTEUR);

const clore = async (monat) => {
  await abschlussRepository.schliessen({ monat, akteur: AKTEUR, rolle: "master" });
  expect(await abschlussRepository.istGeschlossen(monat), "le mois " + monat + " est bien clos")
    .toBe(true);
};

const belegungen = async (uId) =>
  ((await U.liste()).find((x) => x.id === uId) || {}).belegungen || [];

const sejour = async (uId, von, bis) => {
  await U.belegen(uId, { maId: MA.id, name: MA.name, von, ...(bis ? { bis } : {}) }, AKTEUR);
  const bel = await belegungen(uId);
  return bel[bel.length - 1].id;
};

const ouverts = async (...mois) => {
  for (const m of mois)
    expect(await abschlussRepository.istGeschlossen(m), "le mois " + m + " reste ouvert").toBe(false);
};

const refus = async (fn) => {
  let fehler = null;
  try { await fn(); } catch (e) { fehler = e; }
  return fehler;
};

describe("SIM5 O6 — étendues porte ④ : rouvrir un séjour fait NAÎTRE des nuits jusqu'à aujourd'hui", () => {
  it("① la fonction pure nomme TOUS les mois où les nuits reviennent, pas seulement la fin effacée", () => {
    const m = Tore.wiederOeffnenMonate({ bis: "2026-07-10", jetzt: "2026-10-23" });
    expect(m, "de la fin effacee jusqu'a maintenant")
      .toEqual(["2026-07", "2026-08", "2026-09", "2026-10"]);
  });

  it("② LE TERME RENDU : quand le retour repose une fin connue, l'étendue s'arrête à ELLE", () => {
    // Les deux portes de retour voisines (`zuordnungWiederOeffnen` l.1306,
    // `vertragWiederOeffnen` l.1412) ne vident pas la fin : elles REPOSENT
    // celle d'avant la clôture (`beendetVorherBis`). Le même calcul doit donc
    // savoir s'arrêter à une borne quand elle existe — sinon il demanderait
    // des mois que RIEN ne change, et un sur-appel rendrait le geste
    // impossible dans tout mois clos ultérieur.
    const m = Tore.wiederOeffnenMonate({ bis: "2026-07-10", neuBis: "2026-09-05", jetzt: "2026-12-01" });
    expect(m, "juillet, aout, septembre — et PAS octobre ni novembre")
      .toEqual(["2026-07", "2026-08", "2026-09"]);
  });

  it("③ un AOÛT clos refuse le retour, et le refus nomme août", async () => {
    const u = await haus("Lindenweg");
    const bId = await sejour(u.id, "2026-06-25", "2026-07-10");
    await clore("2026-08");
    await ouverts("2026-06", "2026-07", "2026-09", "2026-10");
    const f = await refus(() => U.belegungWiederOeffnen(u.id, bId, MOTIF, AKTEUR));
    expect(f, "les nuits d'aout renaissaient : le retour doit etre refuse").toBeTruthy();
    expect(String(f && f.message)).toContain("2026-08");
    expect(String(f && f.message)).toContain("Auszug zurücknehmen");
  });

  it("④ et RIEN n'est écrit quand le verrou refuse : la fin est toujours là", async () => {
    const u = await haus("Lindenweg");
    const bId = await sejour(u.id, "2026-06-25", "2026-07-10");
    await clore("2026-08");
    await refus(() => U.belegungWiederOeffnen(u.id, bId, MOTIF, AKTEUR));
    expect((await belegungen(u.id))[0].bis, "la fin n'a pas ete effacee").toBe("2026-07-10");
  });

  it("⑤ L'AUTRE BORD : le NON-GESTE reste un non-geste — un séjour déjà ouvert ne demande aucun verrou", async () => {
    // Sans ce garde, rouvrir deux fois echouerait la seconde fois : la porte
    // rend `b` AVANT de toucher au verrou (l.729), et c'est voulu — on ne
    // trace pas, et on ne demande pas, ce qui ne change rien.
    const u = await haus("Lindenweg");
    const bId = await sejour(u.id, "2026-06-25", null);
    await clore("2026-08");
    const r = await U.belegungWiederOeffnen(u.id, bId, MOTIF, AKTEUR);
    expect(r && r.bis, "un sejour deja ouvert est rendu tel quel").toBeFalsy();
  });

  it("⑥ L'AUTRE BORD : le MOTIF reste obligatoire, et il est demandé avant le verrou", async () => {
    const u = await haus("Lindenweg");
    const bId = await sejour(u.id, "2026-06-25", "2026-07-10");
    const f = await refus(() => U.belegungWiederOeffnen(u.id, bId, "   ", AKTEUR));
    expect(String(f && f.message)).toContain("Grund der Wiedereröffnung ist Pflicht");
  });

  it("⑦ L'AUTRE BORD : un retour dont toutes les nuits sont dans le mois courant passe", async () => {
    const u = await haus("Lindenweg");
    const bId = await sejour(u.id, "2026-10-02", "2026-10-20");
    await clore("2026-06");
    await ouverts("2026-10");
    const r = await U.belegungWiederOeffnen(u.id, bId, MOTIF, AKTEUR);
    expect(r, "le retour dans le mois courant passe").toBeTruthy();
    expect((await belegungen(u.id))[0].bis, "la fin est bien effacee").toBeFalsy();
  });
});
