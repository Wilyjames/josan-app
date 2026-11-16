// ============================================================
//  SIM5 — O6 · ÉTENDUES, PORTE ⑦ : `zuordnungBeenden` — ET LÀ, LE VERROU
//  N'EXISTAIT PAS DU TOUT.
//
//  LES SIX PORTES PRÉCÉDENTES DEMANDAIENT TROP PEU DE MOIS. Celle-ci n'en
//  demande AUCUN. `unterkunftZuordnungRepository.beenden` (repository.js:1245)
//  écrit `bis: ende` sur une affectation de maison à chantier — la clé de
//  répartition du loyer — et ne consulte pas le verrou du mois.
//
//  CE QUI REND LE CONSTAT INDÉFENDABLE, C'EST SA PROPRE JUMELLE.
//  `zuordnungWiederOeffnen` (l.1306) demande le verrou, et je viens de la
//  renforcer (porte ⑤). On peut donc VIDER un mois clos librement, et pas le
//  REMPLIR. Ce n'est pas une politique : c'est un trou. Et `beenden` écrit le
//  `bis` exactement comme `freigeben` (l.687), qui demande le verrou depuis le
//  train 4 — « même asymétrie que `freigeben` », dit d'ailleurs son propre
//  commentaire du 03.09 à propos d'un AUTRE garde qui lui manquait déjà.
//
//  MESURÉ EN JOUANT LA PORTE (evidence/VERROU-ABSENT/releve.txt, août 2026
//  clos) : `zuordnung.beenden` fin au 05.07 sur une affectation qui courait
//  jusqu'au 30.09 — PASSE. Les nuits d'août quittent un mois arrêté et payé,
//  et la part du chantier dans le loyer change sans que rien ne l'ait demandé.
//
//  TROIS FAÇONS DE DÉPLACER DES NUITS, TROIS CLAUSES — ce sont celles de
//  `freigeben`, et c'est pourquoi le calcul est LE MÊME (`auszugMonate`,
//  monatsTore.js) : une seule autorité de mot pour un seul fait.
//    ① RACCOURCIR : 01.06 → 30.09 clos au 10.07 — août entier s'en va.
//    ③ ALLONGER : 01.06 → 10.07 clos au 10.09 — des nuits NAISSENT en août.
//    ④ LA FIN OUVERTE : 01.06 → (rien) clos au 10.07 — tout jusqu'à MAINTENANT.
//
//  ET DEUX CLAUSES GARDENT L'AUTRE BORD. ⑤ une clôture entièrement dans un
//  mois ouvert passe. ⑥ L'ORDRE DES REFUS NE CHANGE PAS : une fin antérieure
//  au début dit « Ende liegt vor dem Beginn », pas le message du mois — le
//  verrou se place APRÈS le garde de forme, comme chez `freigeben`. Sans cette
//  clause, je pourrais poser l'appel n'importe où dans la porte.
//
//  LA DÉCISION : §0 bis du 23.10.2026 à 02 h 37, coordinateur cloud par
//  délégation — « tout mois dont une nuit, un loyer ou un montant change se
//  demande au verrou ». Sa PREMIÈRE clause couvre cette porte par sa lettre.
//  Le constat entier (huit portes sans verrou) est routé sous
//  MONATSSPERRE-VERROU-ABSENT-01 ; `belegen` y est posé comme une décision de
//  POLITIQUE et je ne l'ai pas touché.
//
//  Le fichier est cité par ligne : AUCUNE LIGNE N'EST AJOUTÉE. La l.1258 porte
//  le contrôle DOUBLE CLICK du Drehbuch du 28.11, prouvé sur
//  `if (zFehler) throw new Error(zFehler);` — cet acte reste EN TÊTE de sa
//  ligne, et le verrou vient derrière, sur la même ligne.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { unterkunftRepository as U, unterkunftZuordnungRepository as Z } from "../repository.js";
import { abschlussRepository } from "../../abschluss/repository.js";
import { _resetDemo } from "../../notifications/repository.js";

const AKTEUR = "SIM5-O6-Etendues-7";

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

const ouverts = async (...mois) => {
  for (const m of mois)
    expect(await abschlussRepository.istGeschlossen(m), "le mois " + m + " reste ouvert").toBe(false);
};

const refus = async (fn) => {
  let fehler = null;
  try { await fn(); } catch (e) { fehler = e; }
  return fehler;
};

const relire = async (id) => (await Z.liste()).find((x) => x.id === id) || {};

/** Une affectation posée AVANT toute clôture. `bis` omis = sans terme. */
const affectation = async (uId, von, bis) => {
  const z = await Z.anlegen({ unterkunftId: uId, baustelle: "VT2609-B09",
    von, ...(bis ? { bis } : {}), geplant: 2 }, AKTEUR);
  return z.id;
};

describe("SIM5 O6 — étendues porte ⑦ : clôturer une Zuordnung demande le verrou, et pas qu'un mois", () => {
  it("① RACCOURCIR : un AOÛT clos refuse la clôture, et le refus nomme août", async () => {
    const u = await haus("Lindenweg");
    const zId = await affectation(u.id, "2026-06-01", "2026-09-30");
    await clore("2026-08");
    await ouverts("2026-06", "2026-07", "2026-09");
    const f = await refus(() => Z.beenden(zId, "2026-07-10", AKTEUR, "Ende der Bauphase"));
    expect(f, "aout se vidait : la cloture doit etre refusee").toBeTruthy();
    expect(String(f && f.message)).toContain("2026-08");
    expect(String(f && f.message)).toContain("Zuordnung beenden");
  });

  it("② et RIEN n'est écrit : l'affectation n'est pas close et son terme n'a pas bougé", async () => {
    const u = await haus("Lindenweg");
    const zId = await affectation(u.id, "2026-06-01", "2026-09-30");
    await clore("2026-08");
    await refus(() => Z.beenden(zId, "2026-07-10", AKTEUR, "x"));
    const relu = await relire(zId);
    expect(relu.beendet, "elle n'est pas close").toBeFalsy();
    expect(relu.bis, "son terme n'a pas bouge").toBe("2026-09-30");
    expect(relu.beendetVorherBis, "et aucune reserve n'a ete posee").toBeUndefined();
  });

  it("③ ALLONGER n'existe plus (aup-uk-04) : la clôture d'une ligne expirée ne fait pas NAÎTRE des nuits", async () => {
    const u = await haus("Lindenweg");
    const zId = await affectation(u.id, "2026-06-01", "2026-07-10");
    await clore("2026-08");
    await ouverts("2026-06", "2026-07", "2026-09");
    // AUDIT 1111 · aup-uk-04 (M1.ba-06, 11.11.2026) — DÉCISION : « beenden » ne PROLONGE plus une ligne
    // déjà expirée (un mois de loyer naissait du bouton « beenden »). Rien ne naît en août : la clôture
    // garde le terme du 10.07, le mois clos n'est donc pas touché et rien n'a à être refusé.
    const f = await refus(() => Z.beenden(zId, "2026-09-10", AKTEUR, "x"));
    expect(f, "rien ne naît : pas de refus").toBeFalsy();
    const nach = (await Z.liste()).find((x) => x.id === zId);
    expect(nach.bis, "le terme d'avant reste").toBe("2026-07-10");
  });

  it("④ LA FIN OUVERTE : les nuits perdues vont jusqu'à MAINTENANT, et un AOÛT clos refuse", async () => {
    const u = await haus("Lindenweg");
    const zId = await affectation(u.id, "2026-06-01", null);
    await clore("2026-08");
    await ouverts("2026-06", "2026-07", "2026-09", "2026-10");
    const f = await refus(() => Z.beenden(zId, "2026-07-10", AKTEUR, "x"));
    expect(f, "une affectation sans terme perd ses nuits jusqu'a aujourd'hui").toBeTruthy();
    expect(String(f && f.message)).toContain("2026-08");
  });

  it("⑤ L'AUTRE BORD : une clôture entièrement dans un mois OUVERT passe, un autre mois clos ailleurs", async () => {
    const u = await haus("Lindenweg");
    const zId = await affectation(u.id, "2026-10-01", "2026-10-20");
    await clore("2026-06");
    await ouverts("2026-10");
    const r = await Z.beenden(zId, "2026-10-15", AKTEUR, "x");
    expect(r, "la cloture dans un mois ouvert passe").toBeTruthy();
    const relu = await relire(zId);
    expect(relu.beendet).toBe(true);
    expect(relu.bis).toBe("2026-10-15");
  });

  it("⑥ L'AUTRE BORD : L'ORDRE DES REFUS — une fin avant le début dit sa propre faute, pas celle du mois", async () => {
    // Le verrou se place APRÈS le garde de forme, comme chez `freigeben`
    // (l.675 puis l.685). Sans cette clause, l'appel pourrait se poser
    // n'importe où dans la porte et l'homme lirait « Monat ist geschlossen »
    // là où sa date est simplement à l'envers.
    const u = await haus("Lindenweg");
    const zId = await affectation(u.id, "2026-09-05", "2026-09-20");
    await clore("2026-08");
    const f = await refus(() => Z.beenden(zId, "2026-08-30", AKTEUR, "x"));
    expect(f, "une fin avant le debut est refusee").toBeTruthy();
    expect(String(f && f.message), "et c'est SA faute qui est nommee, pas le mois")
      .toContain("Ende liegt vor dem Beginn");
  });
});
