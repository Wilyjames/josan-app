// ============================================================
//  SIM5 — O6 · ÉTENDUES, PORTE ② : LE ✎ DES DATES D'UNE BELEGUNG.
//
//  `unterkunftRepository.belegungAendern` (repository.js:437) est le crayon
//  du tableau des Belegungen : il change `von`, `bis`, le lit, le nom. Quand
//  il touche une DATE, il déplace des nuits — donc des loyers.
//
//  C'EST LA PORTE DONT J'AVAIS EMPRUNTÉ LA RÈGLE, et c'est pourquoi elle
//  vient en deuxième. Son commentaire du train 4 (18.10.2026, l.445-449)
//  énonce la convention que `monatsTore.js` a suivie au mot : « les mois
//  CHANGÉS se demandent au verrou — l'ancienne borne comme la nouvelle ».
//  Je refusais de rendre ma porte plus stricte que celle-ci ; la décision du
//  23.10 (§0 bis, 02 h 37, coordinateur cloud par délégation) les rend
//  TOUTES DEUX plus strictes : tout mois dont une nuit change se demande.
//
//  LES BORNES MENTENT DE TROIS FAÇONS ICI, et chacune a sa clause :
//
//    ① RACCOURCIR — 25.05 → 10.09 ramené au 27.05. Les nuits de fin mai, de
//      JUIN, de JUILLET, d'AOÛT et du début septembre s'en vont. Les bornes
//      demandent {05, 09}. Juin, juillet, août : rien.
//
//    ② ALLONGER — 25.05 → 10.06 poussé au 10.09. Des nuits APPARAISSENT en
//      juin, JUILLET, AOÛT, septembre. Les bornes demandent {06, 09}.
//      Juillet et août : rien. Un loyer qui NAÎT dans un mois arrêté le
//      fausse autant qu'un loyer qui en part.
//
//    ③ DÉPLACER LE DÉBUT — 25.05 → 10.09 commencé au 20.08. Les nuits de mai,
//      JUIN, JUILLET et du début août s'en vont. Les bornes demandent
//      {05, 08}. Juin et juillet : rien.
//
//  UN SEUL MOIS EST CLOS DANS CHAQUE CLAUSE, et c'est ce qui rend le rouge
//  concluant : si les mois des bornes étaient clos eux aussi, ils porteraient
//  le refus à la place du mois du milieu et le banc ne prouverait rien.
//
//  ET DEUX CLAUSES GARDENT L'AUTRE BORD. ④ un patch qui ne touche AUCUNE
//  date (un lit) passe sous un mois clos — c'est écrit noir sur blanc dans le
//  commentaire du train 4, « il ne déplace aucun euro », et un correctif qui
//  le casserait rendrait le crayon inutilisable. ⑤ un patch de date
//  entièrement dans un mois ouvert passe, même si un autre mois est clos.
//
//  Le refus reste dans `monatSperrePruefen`, seule autorité.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { unterkunftRepository as U } from "../repository.js";
import { abschlussRepository } from "../../abschluss/repository.js";
import { _resetDemo } from "../../notifications/repository.js";

const AKTEUR = "SIM5-O6-Etendues-2";
const MA = { id: "sim5-etendue2-ma", name: "Tobias Kern" };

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

/** Un séjour posé AVANT toute clôture, et son identifiant. */
const sejour = async (uId, von, bis) => {
  await U.belegen(uId, { maId: MA.id, name: MA.name, von, bis }, AKTEUR);
  const bel = await belegungen(uId);
  return bel[bel.length - 1].id;
};

/** Les mois qui doivent RESTER OUVERTS pour que le rouge prouve quelque chose. */
const ouverts = async (...mois) => {
  for (const m of mois)
    expect(await abschlussRepository.istGeschlossen(m), "le mois " + m + " reste ouvert").toBe(false);
};

const refus = async (fn) => {
  let fehler = null;
  try { await fn(); } catch (e) { fehler = e; }
  return fehler;
};

describe("SIM5 O6 — étendues porte ② : le ✎ des dates demande tous les mois qu'il déplace", () => {
  it("① RACCOURCIR : un JUIN clos refuse, et le refus nomme juin", async () => {
    const u = await haus("Lindenweg");
    const bId = await sejour(u.id, "2026-05-25", "2026-09-10");
    await clore("2026-06");
    await ouverts("2026-05", "2026-07", "2026-08", "2026-09");
    const f = await refus(() => U.belegungAendern(u.id, bId, { bis: "2026-05-27" }, AKTEUR));
    expect(f, "juin se vidait : le patch doit etre refuse").toBeTruthy();
    expect(String(f && f.message)).toContain("2026-06");
    expect(String(f && f.message)).toContain("Belegung ändern");
    // ET RIEN N'EST ECRIT : la borne tient.
    expect((await belegungen(u.id))[0].bis, "la borne n'a pas bouge").toBe("2026-09-10");
  });

  it("② ALLONGER : un JUILLET clos refuse — un loyer qui naît dans un mois arrêté le fausse aussi", async () => {
    const u = await haus("Lindenweg");
    const bId = await sejour(u.id, "2026-05-25", "2026-06-10");
    await clore("2026-07");
    await ouverts("2026-05", "2026-06", "2026-08", "2026-09");
    const f = await refus(() => U.belegungAendern(u.id, bId, { bis: "2026-09-10" }, AKTEUR));
    expect(f, "des nuits naissaient en juillet : le patch doit etre refuse").toBeTruthy();
    expect(String(f && f.message)).toContain("2026-07");
    expect((await belegungen(u.id))[0].bis, "la borne n'a pas bouge").toBe("2026-06-10");
  });

  it("③ DÉPLACER LE DÉBUT : un JUIN clos refuse quand le séjour commence plus tard", async () => {
    const u = await haus("Lindenweg");
    const bId = await sejour(u.id, "2026-05-25", "2026-09-10");
    await clore("2026-06");
    await ouverts("2026-05", "2026-07", "2026-08", "2026-09");
    const f = await refus(() => U.belegungAendern(u.id, bId, { von: "2026-08-20" }, AKTEUR));
    expect(f, "juin se vidait : le patch doit etre refuse").toBeTruthy();
    expect(String(f && f.message)).toContain("2026-06");
    expect((await belegungen(u.id))[0].von, "le debut n'a pas bouge").toBe("2026-05-25");
  });

  it("④ L'AUTRE BORD : un patch qui ne touche AUCUNE date passe sous un mois clos", async () => {
    // Le commentaire du train 4 le dit lui-meme : « un patch qui ne touche pas
    // aux dates (un lit, un nom) passe comme hier : il ne deplace aucun euro ».
    // Un correctif qui demanderait le verrou pour un lit rendrait le crayon
    // inutilisable sur tout mois clos.
    const u = await haus("Lindenweg");
    const bId = await sejour(u.id, "2026-05-25", "2026-09-10");
    await clore("2026-06");
    const r = await U.belegungAendern(u.id, bId, { bett: "M10" }, AKTEUR);
    expect(r && r.bett, "le lit est bien change").toBe("M10");
    const bel = await belegungen(u.id);
    expect(bel[0].von, "et les dates sont intactes").toBe("2026-05-25");
    expect(bel[0].bis).toBe("2026-09-10");
  });

  it("⑤ L'AUTRE BORD : un patch de date dans un mois OUVERT passe, un autre mois clos ailleurs", async () => {
    const u = await haus("Lindenweg");
    const bId = await sejour(u.id, "2026-09-05", "2026-09-20");
    await clore("2026-06");
    await ouverts("2026-09");
    const r = await U.belegungAendern(u.id, bId, { bis: "2026-09-25" }, AKTEUR);
    expect(r && r.bis, "la borne est bien deplacee dans le mois ouvert").toBe("2026-09-25");
  });
});
