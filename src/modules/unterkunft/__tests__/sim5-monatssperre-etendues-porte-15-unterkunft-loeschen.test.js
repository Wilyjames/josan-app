// ============================================================
//  SIM5 — TRAIN 5 · PORTE ⑮ : `unterkunft.loeschen` — UNE MAISON DONT UN
//  MOIS CLOS RELIT QUELQUE CHOSE NE PART PAS EN SILENCE.
//
//  `unterkunftRepository.loeschen` (repository.js:174) sort la maison du parc,
//  et ses séjours avec elle, après le seul motif. Décision déléguée du GEL
//  (fix/MONATSSPERRE-ETENDUES.md, « LE GEL », (b)) : la suppression d'une
//  maison portant un séjour qui touche un mois clos est refusée avec motif.
//
//  ─── 23.10.2026 · LA PRÉMISSE A CHANGÉ, SUR ORDRE ───
//
//  Le train 5 s'était tenu au mot « un séjour » et l'avait ÉCRIT plutôt que
//  caché (fix/MONATSSPERRE-ETENDUES.md, porte ⑮, « Ce que je n'ai pas
//  élargi ») : une maison SANS séjour dont un mois clos relit le repli
//  `kostenMonat` (porte ⑭) partait — c'était la clause ⑥ de ce banc, qui
//  MESURAIT ce comportement. DÉCISION DE LE PROPRIÉTAIRE, 23.10.2026 (« décide selon
//  ton vorschlag », tranchée par la coordination, campagne SIM5 lot T6-U,
//  volet A) : on interdit aussi. L'esprit de la porte est « le Soll d'un mois
//  clos ne bouge pas en silence » ; si la suppression change ce qu'un mois
//  clos RELIRAIT, elle demande ses mois, séjour ou pas.
//
//  Les clauses ⑤ et ⑥ sont donc RÉÉCRITES avec cette source — un changement
//  de prémisse ordonné, pas un oracle régénéré :
//    · l'ancienne ⑥ (« une maison sans séjour — elle part ») posait une maison
//      SANS VIE (ni vertragsBeginn, ni séjour, ni échéance) : aucun mois ne la
//      relit, elle part toujours — c'est désormais la clause ⑪, mesurée ;
//      la nouvelle ⑥ pose une maison sans séjour MAIS VIVANTE en août ;
//    · l'ancienne ⑤ (séjour mai-juin, août clos) faisait vivre la maison dès
//      mai : août relisait son repli de 900 €, et la décision la refuse. Pour
//      garder ce qu'elle mesurait (l'étendue du SÉJOUR s'arrête à juin), un
//      contrat couvre maintenant l'année : août ne relit plus le repli.
//
//  CE QU'UN MOIS CLOS RELIT D'UNE MAISON, MESURÉ AUX LECTEURS :
//    · `sollKostenMonat` (logic.js l.1333), la seule autorité du loyer : le
//      contrat actif d'abord, sinon le repli `kostenMonat` dans la vie de la
//      maison (`aktivAb` … fin de contrat) ;
//    · dans LES MOIS QUE LES LECTEURS LISENT : les mois de vie (`monateVon`)
//      et les mois d'une échéance de la maison — `zahlungsStand` (logic.js
//      l.899-900) et la Statistik (`kostenAusUnterkunft`, sammler.js l.536-
//      553) n'en lisent pas d'autre ;
//    · la maison partie, la Statistik la relit par un MANDATAIRE qui ne porte
//      que l'id (sammler.js l.588) : ses contrats restent (n°125 (c)), son
//      repli s'en va. Le calcul compare donc le Soll de la fiche à celui du
//      mandataire — un mois qu'un contrat couvre ne bouge pas (clause ⑩).
//
//  LES CLAUSES
//    ① un séjour À TRAVERS un août clos : refus, qui nomme août et le geste.
//    ② un séjour OUVERT depuis juillet traverse août : refus aussi.
//    ③ et RIEN ne part quand le verrou refuse (la maison, ses affectations).
//    ④ L'AUTRE BORD : un séjour dans des mois OUVERTS, la maison née en
//      octobre — la maison part.
//    ⑤ L'AUTRE BORD (réécrite le 23.10) : un séjour clos AVANT le mois clos,
//      un contrat couvre août — la maison part.
//    ⑥ (réécrite le 23.10) une maison SANS séjour dont août clos relit le
//      repli : refus, qui nomme août et le geste.
//    ⑦ L'AUTRE BORD : L'ORDRE DES REFUS — sans motif, c'est le motif qui
//      manque qui est nommé, pas le mois.
//    ⑧ la mesure, au lecteur réel : la Statistik chiffre août 900 € pour
//      cette maison, et plus rien une fois la maison partie.
//    ⑨ et RIEN ne part quand le repli refuse (la maison, ses affectations).
//    ⑩ L'AUTRE BORD (anti-sur-appel) : sans séjour, un contrat couvre août —
//      il reste après la maison, août ne bouge pas : elle part.
//    ⑪ L'AUTRE BORD : une maison SANS VIE (ni début, ni séjour, ni
//      échéance) — aucun mois ne la relit : elle part.
//    ⑫ une maison sans vie MAIS une échéance d'août : `zahlungsStand` relit
//      août — refus.
//    ⑬ L'AUTRE BORD : une vie finie avant août (vertragsEnde 30.06) — août
//      vaut 0 avant comme après : elle part.
//
//  Fichier cité par ligne : AUCUNE LIGNE N'EST AJOUTÉE (2271 → 2271).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import {
  unterkunftRepository as U, unterkunftZuordnungRepository as Z,
  unterkunftVertragRepository as V, unterkunftZahlungRepository as P,
} from "../repository.js";
import { abschlussRepository } from "../../abschluss/repository.js";
import { _resetDemo } from "../../notifications/repository.js";
import { kostenAusUnterkunft } from "../../statistik/sammler.js";

const AKTEUR = "SIM5-T5-Etendues-15";
const GRUND = "Mietende, Haus zurückgegeben";

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  _resetDemo();
  setVerlaufAkteur({ name: AKTEUR, rolle: "Unterkunft" });
});

const haus = (name, p = {}) =>
  U.anlegen({ name, adresse: name + "str. 1", plaetze: 6, kostenMonat: 900, ...p }, AKTEUR);

const clore = async (monat) => {
  await abschlussRepository.schliessen({ monat, akteur: AKTEUR, rolle: "master" });
  expect(await abschlussRepository.istGeschlossen(monat), "le mois " + monat + " est bien clos")
    .toBe(true);
};

const refus = async (fn) => {
  let fehler = null;
  try { await fn(); } catch (e) { fehler = e; }
  return fehler;
};

const da = async (id) => (await U.liste()).some((u) => u.id === id);

const sejour = (uId, von, bis = "") =>
  U.belegen(uId, { maId: "m1", name: "Max", von, bis }, AKTEUR);

const bail = (uId, von, bis) => V.anlegen({ unterkunftId: uId, partner: "Hausverwaltung Lindenweg",
  von, bis, betrag: 700, nebenkosten: 50 }, AKTEUR);

/** Ce que la Statistik chiffre pour CETTE maison en août — le lecteur réel. */
const augustStatistik = async (uId) => kostenAusUnterkunft({ unterkuenfte: await U.liste() },
  { bisMonat: "2026-10", unterkunftVertraege: await V.liste(), unterkunftZahlungen: await P.liste() })
  .filter((p) => p.quelleId === uId && p.datum === "2026-08-01")
  .reduce((s, p) => s + (+p.betrag || 0), 0);

describe("SIM5 T5 — porte ⑮ : une maison dont un mois clos relit quelque chose ne part pas", () => {
  it("① un séjour À TRAVERS un août clos : refus, qui nomme août et le geste", async () => {
    const u = await haus("Lindenweg");
    await sejour(u.id, "2026-07-01", "2026-09-30");
    await clore("2026-08");
    const f = await refus(() => U.loeschen(u.id, AKTEUR, GRUND));
    expect(f, "les nuits d'août partaient avec la maison").toBeTruthy();
    expect(String(f && f.message)).toContain("2026-08");
    expect(String(f && f.message)).toContain("Unterkunft löschen");
  });

  it("② un séjour OUVERT depuis juillet traverse août : refus aussi", async () => {
    const u = await haus("Lindenweg");
    await sejour(u.id, "2026-07-01");
    await clore("2026-08");
    const f = await refus(() => U.loeschen(u.id, AKTEUR, GRUND));
    expect(f, "ouvert depuis juillet, il compte en août").toBeTruthy();
    expect(String(f && f.message)).toContain("2026-08");
  });

  it("③ et RIEN ne part quand le verrou refuse", async () => {
    const u = await haus("Lindenweg");
    await sejour(u.id, "2026-07-01", "2026-09-30");
    await Z.anlegen({ unterkunftId: u.id, baustelle: "B-1", von: "2026-10-01", bis: "2026-10-31",
      geplant: 2 }, AKTEUR);
    const zVorher = (await Z.liste()).length;
    expect(zVorher, "l'affectation est posée").toBe(1);
    await clore("2026-08");
    await refus(() => U.loeschen(u.id, AKTEUR, GRUND));
    expect(await da(u.id), "la maison reste").toBe(true);
    expect((await Z.liste()).length, "ses affectations restent").toBe(zVorher);
  });

  it("④ L'AUTRE BORD : un séjour dans des mois OUVERTS — la maison part", async () => {
    const u = await haus("Lindenweg");
    await sejour(u.id, "2026-10-01", "2026-10-31");
    await clore("2026-08");
    await U.loeschen(u.id, AKTEUR, GRUND);
    expect(await da(u.id)).toBe(false);
  });

  it("⑤ L'AUTRE BORD (réécrite le 23.10) : un séjour clos AVANT le mois clos, un contrat couvre août — la maison part", async () => {
    const u = await haus("Lindenweg");
    await bail(u.id, "2026-01-01", "2026-12-31");
    await sejour(u.id, "2026-05-01", "2026-06-30");
    await clore("2026-08");
    await U.loeschen(u.id, AKTEUR, GRUND);
    expect(await da(u.id)).toBe(false);
  });

  it("⑥ (réécrite le 23.10) une maison SANS séjour dont août clos relit le repli : refus", async () => {
    const u = await haus("Lindenweg", { vertragsBeginn: "2026-01-01" });
    await clore("2026-08");
    const f = await refus(() => U.loeschen(u.id, AKTEUR, GRUND));
    expect(f, "le Soll d'août (900 €, repli) partait avec la maison").toBeTruthy();
    expect(String(f && f.message)).toContain("2026-08");
    expect(String(f && f.message)).toContain("Unterkunft löschen");
  });

  it("⑦ L'AUTRE BORD : L'ORDRE DES REFUS — sans motif, c'est le motif qui est nommé", async () => {
    const u = await haus("Lindenweg");
    await sejour(u.id, "2026-07-01", "2026-09-30");
    await clore("2026-08");
    const f = await refus(() => U.loeschen(u.id, AKTEUR, ""));
    expect(f).toBeTruthy();
    expect(String(f && f.message), "c'est SA faute qui est nommée").toContain("Grund der Löschung ist Pflicht.");
  });

  it("⑧ la mesure, au lecteur réel : la Statistik chiffre août, puis plus rien la maison partie", async () => {
    const u = await haus("Lindenweg", { vertragsBeginn: "2026-01-01" });
    expect(await augustStatistik(u.id), "août relit le repli").toBe(900);
    await U.loeschen(u.id, AKTEUR, GRUND);            // août OUVERT : le geste passe
    expect(await augustStatistik(u.id), "la maison partie, août ne chiffre plus rien").toBe(0);
  });

  it("⑨ et RIEN ne part quand le repli refuse", async () => {
    const u = await haus("Lindenweg", { vertragsBeginn: "2026-01-01" });
    await Z.anlegen({ unterkunftId: u.id, baustelle: "B-1", von: "2026-10-01", bis: "2026-10-31",
      geplant: 2 }, AKTEUR);
    await clore("2026-08");
    await refus(() => U.loeschen(u.id, AKTEUR, GRUND));
    expect(await da(u.id), "la maison reste").toBe(true);
    expect((await Z.liste()).length, "ses affectations restent").toBe(1);
    expect(await augustStatistik(u.id), "août chiffre toujours ses 900 €").toBe(900);
  });

  it("⑩ L'AUTRE BORD : sans séjour, un contrat couvre août — il reste, août ne bouge pas : elle part", async () => {
    const u = await haus("Lindenweg", { vertragsBeginn: "2026-01-01" });
    await bail(u.id, "2026-01-01", "2026-12-31");
    const avant = await augustStatistik(u.id);
    expect(avant, "le contrat fait août").toBe(750);
    await clore("2026-08");
    await U.loeschen(u.id, AKTEUR, GRUND);
    expect(await da(u.id)).toBe(false);
    expect(await augustStatistik(u.id), "août relit le contrat, inchangé").toBe(avant);
  });

  it("⑪ L'AUTRE BORD : une maison SANS VIE — aucun mois ne la relit : elle part", async () => {
    const u = await haus("Lindenweg");
    expect(await augustStatistik(u.id), "aucun lecteur ne chiffre août").toBe(0);
    await clore("2026-08");
    await U.loeschen(u.id, AKTEUR, GRUND);
    expect(await da(u.id)).toBe(false);
  });

  it("⑫ une maison sans vie MAIS une échéance d'août : août la relit — refus", async () => {
    const u = await haus("Lindenweg");
    await P.planen({ unterkunftId: u.id, monat: "2026-08", faelligAm: "2026-08-03", betragSoll: 900 }, AKTEUR);
    await clore("2026-08");
    const f = await refus(() => U.loeschen(u.id, AKTEUR, GRUND));
    expect(f, "l'échéance d'août relisait le Soll de la maison").toBeTruthy();
    expect(String(f && f.message)).toContain("2026-08");
  });

  it("⑬ L'AUTRE BORD : une vie finie avant août — août vaut 0 avant comme après : elle part", async () => {
    const u = await haus("Lindenweg", { vertragsBeginn: "2026-01-01", vertragsEnde: "2026-06-30" });
    await clore("2026-08");
    await U.loeschen(u.id, AKTEUR, GRUND);
    expect(await da(u.id)).toBe(false);
  });
});
