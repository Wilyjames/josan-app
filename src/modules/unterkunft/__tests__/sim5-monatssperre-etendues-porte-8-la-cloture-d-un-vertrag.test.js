// ============================================================
//  SIM5 — O6 · PORTE ⑧ : `vertragBeenden` — LA DERNIÈRE ASYMÉTRIE DE LA PAIRE.
//
//  `unterkunftVertragRepository.beenden` (repository.js:1438) écrit
//  `status: "Beendet"` et `bis: ende` sur un bail. Elle ne consultait AUCUN
//  verrou de mois.
//
//  ET SA JUMELLE, SI. `vertragWiederOeffnen` (l.1412) demande le verrou — je
//  l'ai renforcée à la porte ⑥, et son propre en-tête écrit « LE LOYER D'UN
//  MOIS CLOS NE SE RALLUME PAS EN SILENCE ». Or il s'ÉTEIGNAIT en silence :
//  on pouvait couper le loyer d'un mois arrêté librement, et pas le rallumer.
//  La même paire, les deux sens, deux règles. C'est la dernière des deux
//  asymétries que le constat MONATSSPERRE-VERROU-ABSENT-01 nomme.
//
//  POURQUOI C'EST DE L'ARGENT, ET MESURÉ : LE TERME FAIT AUTORITÉ SUR LE
//  MONTANT depuis le n°253 (`monatsKostenAm`) — le commentaire de `beenden`
//  lui-même le rappelle, l.1445-1448 : « un contrat terminé AVANT son propre
//  début rend `monatsKostenAm` à 0 pour tous ses mois, et la dette déjà
//  planifiée cesse d'être réclamée. Un loyer ne s'efface pas parce qu'on ferme
//  mal un contrat. » Il le dit pour un garde de FORME ; la même phrase vaut
//  mot pour mot pour le verrou du MOIS, qui manquait.
//
//  TROIS FAÇONS DE DÉPLACER DU LOYER, TROIS CLAUSES — ce sont celles de
//  `freigeben` et de `zuordnungBeenden`, et c'est pourquoi le calcul est LE
//  MÊME (`auszugMonate`) : une seule autorité de mot pour un seul fait.
//    ① RACCOURCIR : 01.06 → 30.09 clos au 10.07 — le loyer d'AOÛT s'éteint.
//    ③ ALLONGER : 01.06 → 10.07 clos au 10.09 — du loyer NAÎT en août.
//    ④ LE TERME OUVERT : 01.06 → (rien) clos au 10.07 — tout jusqu'à MAINTENANT.
//
//  ET DEUX CLAUSES GARDENT L'AUTRE BORD. ⑤ une clôture entièrement dans un
//  mois ouvert passe. ⑥ L'ORDRE DES REFUS : une fin antérieure au début dit
//  « Vertragsende liegt vor dem Beginn », pas le message du mois — le verrou
//  se place APRÈS le garde de forme. Sans cette clause, l'appel pourrait se
//  poser n'importe où dans la porte.
//
//  Fichier cité par ligne : AUCUNE LIGNE N'EST AJOUTÉE. La l.1450 porte une
//  citation, sur `if (vFehler) throw new Error(vFehler);` — cet acte reste EN
//  TÊTE de sa ligne, le verrou vient derrière.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { unterkunftRepository as U, unterkunftVertragRepository as V } from "../repository.js";
import { abschlussRepository } from "../../abschluss/repository.js";
import { _resetDemo } from "../../notifications/repository.js";

const AKTEUR = "SIM5-O6-Etendues-8";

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

const relire = async (id) => (await V.liste()).find((x) => x.id === id) || {};

/** Un bail posé AVANT toute clôture. `bis` omis = sans terme (le cas ④). */
const bail = async (uId, von, bis) => {
  const v = await V.anlegen({ unterkunftId: uId, partner: "Hausverwaltung Lindenweg",
    von, ...(bis ? { bis } : {}), betrag: 900 }, AKTEUR);
  return v.id;
};

describe("SIM5 O6 — porte ⑧ : clôturer un bail éteint du loyer, et demande donc le verrou", () => {
  it("① RACCOURCIR : un AOÛT clos refuse la clôture, et le refus nomme août", async () => {
    const u = await haus("Lindenweg");
    const vId = await bail(u.id, "2026-06-01", "2026-09-30");
    await clore("2026-08");
    await ouverts("2026-06", "2026-07", "2026-09");
    const f = await refus(() => V.beenden(vId, "2026-07-10", AKTEUR, "Kündigung"));
    expect(f, "le loyer d'aout s'eteignait : la cloture doit etre refusee").toBeTruthy();
    expect(String(f && f.message)).toContain("2026-08");
    expect(String(f && f.message)).toContain("Vertrag beenden");
  });

  it("② et RIEN n'est écrit : le bail est toujours « Aktiv » et son terme n'a pas bougé", async () => {
    const u = await haus("Lindenweg");
    const vId = await bail(u.id, "2026-06-01", "2026-09-30");
    await clore("2026-08");
    await refus(() => V.beenden(vId, "2026-07-10", AKTEUR, "x"));
    const relu = await relire(vId);
    expect(relu.status || "Aktiv", "il n'est pas clos").toBe("Aktiv");
    expect(relu.bis, "son terme n'a pas bouge").toBe("2026-09-30");
    expect(relu.beendetVorherBis, "et aucune reserve n'a ete posee").toBeUndefined();
  });

  it("③ ALLONGER n'existe plus (aup-uk-04) : la clôture d'une ligne expirée ne fait pas NAÎTRE du loyer", async () => {
    const u = await haus("Lindenweg");
    const vId = await bail(u.id, "2026-06-01", "2026-07-10");
    await clore("2026-08");
    await ouverts("2026-06", "2026-07", "2026-09");
    // AUDIT 1111 · aup-uk-04 (M1.ba-06, 11.11.2026) — DÉCISION : « beenden » ne PROLONGE plus une ligne
    // déjà expirée (un mois de loyer naissait du bouton « beenden »). Rien ne naît en août : la clôture
    // garde le terme du 10.07, le mois clos n'est donc pas touché et rien n'a à être refusé.
    const f = await refus(() => V.beenden(vId, "2026-09-10", AKTEUR, "x"));
    expect(f, "rien ne naît : pas de refus").toBeFalsy();
    const nach = (await V.liste()).find((x) => x.id === vId);
    expect(nach.bis, "le terme d'avant reste").toBe("2026-07-10");
  });

  it("④ LE TERME OUVERT : l'extinction va jusqu'à MAINTENANT, et un AOÛT clos refuse", async () => {
    const u = await haus("Lindenweg");
    const vId = await bail(u.id, "2026-06-01", null);
    await clore("2026-08");
    await ouverts("2026-06", "2026-07", "2026-09", "2026-10");
    const f = await refus(() => V.beenden(vId, "2026-07-10", AKTEUR, "x"));
    expect(f, "un bail sans terme s'eteint jusqu'a aujourd'hui").toBeTruthy();
    expect(String(f && f.message)).toContain("2026-08");
  });

  it("⑤ L'AUTRE BORD : une clôture entièrement dans un mois OUVERT passe, un autre mois clos ailleurs", async () => {
    const u = await haus("Lindenweg");
    const vId = await bail(u.id, "2026-10-01", "2026-10-20");
    await clore("2026-06");
    await ouverts("2026-10");
    const r = await V.beenden(vId, "2026-10-15", AKTEUR, "x");
    expect(r, "la cloture dans un mois ouvert passe").toBeTruthy();
    const relu = await relire(vId);
    expect(relu.status).toBe("Beendet");
    expect(relu.bis).toBe("2026-10-15");
    expect(relu.beendetVorherBis, "et le terme d'avant est garde pour le retour").toBe("2026-10-20");
  });

  it("⑥ L'AUTRE BORD : L'ORDRE DES REFUS — une fin avant le début dit sa propre faute", async () => {
    // Le verrou se place APRÈS le garde de forme, comme chez `freigeben`
    // (l.675 puis l.685) et chez `zuordnungBeenden` (porte ⑦). Sinon l'homme
    // lit « Monat ist geschlossen » là où sa date est simplement à l'envers.
    const u = await haus("Lindenweg");
    const vId = await bail(u.id, "2026-09-05", "2026-09-20");
    await clore("2026-08");
    const f = await refus(() => V.beenden(vId, "2026-08-30", AKTEUR, "x"));
    expect(f, "une fin avant le debut est refusee").toBeTruthy();
    expect(String(f && f.message), "et c'est SA faute qui est nommee, pas le mois")
      .toContain("Vertragsende liegt vor dem Beginn");
  });
});
