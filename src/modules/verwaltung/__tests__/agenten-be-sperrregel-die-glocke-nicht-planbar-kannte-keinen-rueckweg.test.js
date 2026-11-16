// ============================================================
//  24.09.2026 — LA CLOCHE « NICHT PLANBAR » NE SAVAIT QU'ENTRER.
//  (§11.1 · n°266, famille (iii) « le déclencheur manquant », côté SORTIE.
//   Ancre de la campagne : BE|verwaltung|verwaltung-sperrregel.)
//
//  CE QUI A ÉTÉ MESURÉ SUR LA TÊTE, AVANT LE CORRECTIF :
//   · ALLER `nur_abgelaufen` → `auch_fehlend` : l'homme dont une pièce exigée
//     MANQUE devient non planifiable et reçoit « Nicht planbar — Nachweis
//     fehlt », en « wichtig », sous l'id `nicht-planbar:auch_fehlend:<maId>` ;
//   · RETOUR `auch_fehlend` → `nur_abgelaufen` : `neuGesperrt` ne se calcule
//     que dans l'autre sens, la liste est vide, la boucle des cloches ne
//     tourne pas — et RIEN dans le dépôt ne reprend l'avis déjà posé (grep
//     « nicht_planbar » dans src/ : trois lignes, toutes dans
//     verwaltung/repository.js). Le radar « WER IST NICHT PLANBAR » ne porte
//     plus cet homme, et sa boîte affirme toujours le contraire, pour
//     toujours. C'est le « FINALTEST Funkgerät » rentré dont trois cloches
//     disaient encore « Material noch draußen » (19.08).
//
//  LA CHAÎNE, PAS LE CONTRÔLE APPELÉ À LA MAIN (③) : l'aller-retour se joue
//  comme l'écran le joue. `dokRegelWechseln` (src/legacy/App.jsx:12723-12736)
//  appelle la porte avec `schreiben: sdNeu => { setStammdaten(sdNeu); return
//  true; }` — le second sens reçoit donc les Stammdaten que le PREMIER a
//  écrites, et la preuve se relit dans la boîte de l'homme par
//  `notificationsRepository.list`, la lecture même de sa cloche à l'écran.
//
//  ET LE PIÈGE DE LA SORTIE, MESURÉ LUI AUSSI (⑨ ⑩) : un balayage ne se juge
//  pas sur un `try/catch`. `kv.uebersicht()` NE LÈVE PAS quand la lecture
//  échoue — `sGet` (lib/storage.js) rattrape hors ligne, sur un 401 et sur une
//  clé absente, et rend son repli `null`, que `norm` transforme en magasin
//  VIDE. « Personne n'est bloqué » n'y est pas un fait : c'est l'absence de la
//  question. Sans ces deux jambes, le correctif effacerait TOUTES les cloches
//  de la maison, les vraies comprises, au premier réglage joué hors ligne — et
//  rien ne les reposerait, l'id déterministe ne repartant qu'à un CHANGEMENT
//  de régime.
//
//  CONTRE-ESSAI (le banc doit rougir SANS le correctif) : ② ③ et ⑥ tombent —
//  la cloche reste dans la boîte et `zurueckgezogen` vaut `undefined`. ④ tombe
//  dès qu'on classe la sortie par l'ID de la cloche (qui porte l'estampille du
//  régime) au lieu de l'HOMME : la cloche VRAIE d'un homme encore bloqué
//  partirait avec les autres. ⑤ tombe si la sortie oublie la signature de
//  l'émetteur (le préfixe) et balaie le type entier. ⑨ et ⑩ tombent si la
//  garde de la source se contente d'un `try/catch` au lieu d'exiger que la
//  lecture ait RAPPORTÉ de quoi bloquer quelqu'un.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sSet } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { dokumentRegel, nichtPlanbar } from "../logic.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";
import { dokumentRegelSetzen, VERWALTUNG_KEY } from "../repository.js";

// ------------------------------------------------------------
//  LE SOL — semé sous préfixe P-, jamais un nom réel (REZEPTE §1.3).
//  Trois hommes, et c'est le minimum qui sépare les trois cas :
//   · MA1 dossier complet          → planifiable sous les DEUX régimes ;
//   · MA2 une pièce PÉRIMÉE        → bloqué sous les DEUX régimes ;
//   · MA3 une pièce qui MANQUE     → bloqué sous le SEUL régime strict.
//  Seul MA3 change d'état quand le régime bascule : c'est lui, et lui seul,
//  que la cloche doit atteindre à l'aller et quitter au retour.
// ------------------------------------------------------------
const JETZT = new Date("2026-09-27T20:40:00");

const T1 = { id: "P-RW-T1", name: "T1 Sicherheitsunterweisung", pflicht: true };
const T2 = { id: "P-RW-T2", name: "T2 Aufenthaltstitel", pflicht: true }; /* restes 2 A (10.11.2026) : un homme sans fonction se lit Helfer — le décor porte donc un Pflicht NON exempté (le Bahnarzt ne le fermerait plus) */
const T3 = { id: "P-RW-T3", name: "T3 Erste-Hilfe", pflicht: true };
const TYPEN = [T1, T2, T3];

const MA = [
  { id: "p-rw-ma1", name: "P-RW-MA1 Vollstaendig" },
  { id: "p-rw-ma2", name: "P-RW-MA2 Abgelaufen" },
  { id: "p-rw-ma3", name: "P-RW-MA3 Fehlend" },
];

const dok = (maId, typId, ablaufAm) => ({
  id: `P-RW-D-${maId}-${typId}`, mitarbeiterId: maId, typId, ablaufAm,
  pruefung: { status: "geprueft" },
});

const DOKUMENTE = [
  dok("p-rw-ma1", T1.id, "2027-06-30"), dok("p-rw-ma1", T2.id, "2027-06-30"), dok("p-rw-ma1", T3.id, "2027-06-30"),
  dok("p-rw-ma2", T1.id, "2027-06-30"), dok("p-rw-ma2", T2.id, "2026-09-12"), dok("p-rw-ma2", T3.id, "2027-06-30"),
  // MA3 : T3 n'existe pas à son dossier — « fehlt », et rien d'autre.
  dok("p-rw-ma3", T1.id, "2027-06-30"), dok("p-rw-ma3", T2.id, "2027-06-30"),
];

const SD = (regel) => ({ mitarbeiter: MA, ...(regel ? { dokumentRegel: regel } : {}) });

/** Les cloches « nicht planbar » que CET homme a dans sa boîte — la lecture
 *  de son écran, pas celle de l'émetteur. */
const glocken = async (id) => (await notificationsRepository.list({ art: "ma", id }))
  .filter((n) => n.typ === "nicht_planbar");

const hin = () => dokumentRegelSetzen("auch_fehlend", {
  drole: "verwaltung", stammdaten: SD("nur_abgelaufen"), jetzt: JETZT, schreiben: async () => true });
const zurueck = (sd) => dokumentRegelSetzen("nur_abgelaufen", {
  drole: "verwaltung", stammdaten: sd, jetzt: JETZT, schreiben: async () => true });

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
  setVerlaufAkteur({ name: "P-RW-VW Reuter", rolle: "Verwaltung" });
  await sSet(VERWALTUNG_KEY, { dokumentTypen: TYPEN, maDokumente: DOKUMENTE, maFunktionen: {} });
});

describe("Sperrregel · la cloche « nicht planbar » a maintenant une sortie", () => {
  it("le sol dit bien ce qu'il doit dire : SEUL MA3 sépare les deux régimes", () => {
    const sous = (r) => nichtPlanbar(MA, DOKUMENTE, TYPEN, {}, JETZT, SD(r)).map((x) => x.id).sort();
    expect(sous("nur_abgelaufen")).toEqual(["p-rw-ma2"]);
    expect(sous("auch_fehlend")).toEqual(["p-rw-ma2", "p-rw-ma3"]);
  });

  it("① l'ALLER sonne — à celui-là seul, et l'id porte le régime", async () => {
    const r = await hin();
    expect(r.neuGesperrt.map((x) => x.id)).toEqual(["p-rw-ma3"]);
    const boite = await glocken("p-rw-ma3");
    expect(boite, "l'homme nouvellement bloqué l'apprend").toHaveLength(1);
    expect(boite[0].id).toBe("nicht-planbar:auch_fehlend:p-rw-ma3");
    expect(boite[0].prioritaet).toBe("wichtig");
    expect(boite[0].text, "et il sait QUELLE pièce").toContain("T3 Erste-Hilfe");
    // Celui qui était DÉJÀ bloqué hier n'apprend rien de neuf.
    expect(await glocken("p-rw-ma2")).toHaveLength(0);
    expect(r.zurueckgezogen, "rien à reprendre à l'aller").toBe(0);
  });

  it("② le RETOUR au régime souple REPREND la cloche devenue fausse", async () => {
    const a = await hin();
    expect(await glocken("p-rw-ma3")).toHaveLength(1);
    const z = await zurueck(a.stammdaten);
    expect(z.zurueckgezogen, "la porte dit ce qu'elle a repris").toBe(1);
    expect(await glocken("p-rw-ma3"),
      "l'homme est redevenu planifiable : plus rien ne doit dire le contraire").toHaveLength(0);
  });

  it("③ KETTE · l'aller-retour joué comme l'écran le joue ne laisse RIEN derrière", async () => {
    // `setStammdaten` de l'écran : ce qui est écrit au premier sens est ce que
    // le second reçoit. Aucun contrôle appelé à la main dans cette jambe.
    let sd = SD("nur_abgelaufen");
    const ecran = (regel) => dokumentRegelSetzen(regel, {
      drole: "verwaltung", stammdaten: sd, jetzt: JETZT,
      schreiben: async (sdNeu) => { sd = sdNeu; return true; },
    });
    const aller = await ecran("auch_fehlend");
    expect(dokumentRegel(sd)).toBe("auch_fehlend");
    expect(aller.neuGesperrt).toHaveLength(1);
    expect(await glocken("p-rw-ma3")).toHaveLength(1);

    const retour = await ecran("nur_abgelaufen");
    expect(dokumentRegel(sd), "le régime est rendu").toBe("nur_abgelaufen");
    expect(retour.zurueckgezogen).toBe(1);
    expect(await glocken("p-rw-ma3"), "la boîte de l'homme est rendue, elle aussi").toHaveLength(0);
    expect(await notificationsRepository.meldungenVomTyp(["nicht_planbar"]),
      "et la famille entière est sortie : l'aller-retour ne laisse aucune cloche").toHaveLength(0);
  });

  it("④ la cloche d'un homme ENCORE bloqué SURVIT — on classe par l'homme, pas par l'id", async () => {
    // Un avis de la même famille, posé sous le régime strict, pour l'homme
    // dont la pièce est PÉRIMÉE : le retour au souple ne le libère pas, son
    // avis reste vrai. Une sortie qui comparerait les ids (l'estampille du
    // régime a changé) l'emporterait avec les autres.
    await notificationsRepository.sende({
      an: "ma:p-rw-ma2", typ: "nicht_planbar", prioritaet: "wichtig",
      id: "nicht-planbar:auch_fehlend:p-rw-ma2",
      titel: "Nicht planbar — Nachweis fehlt", text: "T2 Aufenthaltstitel", ziel: { tab: "profil" },
    });
    const a = await hin();
    const z = await zurueck(a.stammdaten);
    expect(z.zurueckgezogen, "une seule : celle de l'homme redevenu planifiable").toBe(1);
    expect(await glocken("p-rw-ma2"), "lui est toujours bloqué : son avis reste").toHaveLength(1);
    expect(await glocken("p-rw-ma3")).toHaveLength(0);
  });

  it("⑤ un avis du même TYPE sans la marque de l'émetteur n'est jamais touché", async () => {
    await notificationsRepository.sende({
      an: "ma:p-rw-ma3", typ: "nicht_planbar", prioritaet: "info",
      id: "von-hand:p-rw-ma3", titel: "Nicht planbar — Nachweis fehlt",
      text: "eine Hand hat das geschrieben", ziel: { tab: "profil" },
    });
    const a = await hin();
    const z = await zurueck(a.stammdaten);
    expect(z.zurueckgezogen).toBe(1);
    expect((await glocken("p-rw-ma3")).map((n) => n.id),
      "le préfixe EST la signature : ce qui n'a pas été posé ici n'est pas retiré ici")
      .toEqual(["von-hand:p-rw-ma3"]);
  });

  it("⑥ la trace compte ce que chaque sens a posé ET repris", async () => {
    const a = await hin();
    const z = await zurueck(a.stammdaten);
    expect(z.geaendert).toBe(true);
    const log = (await verlaufListe("verwaltung"))
      .filter((e) => e.aktion === "dokumentregel_geaendert");
    expect(log, "un sens, une ligne — jamais deux").toHaveLength(2);
    const ligneHin = log.find((e) => e.details.nachher === "auch_fehlend");
    const ligneZurueck = log.find((e) => e.details.nachher === "nur_abgelaufen");
    expect(ligneHin.details.neuGesperrt).toBe(1);
    expect(ligneHin.details.zurueckgezogen).toBe(0);
    expect(ligneZurueck.details.neuGesperrt).toBe(0);
    expect(ligneZurueck.details.zurueckgezogen,
      "le journal dit aussi ce que le retour a repris").toBe(1);
  });

  it("⑦ une écriture REFUSÉE ne reprend aucune cloche", async () => {
    const a = await hin();
    await expect(dokumentRegelSetzen("nur_abgelaufen", {
      drole: "verwaltung", stammdaten: a.stammdaten, jetzt: JETZT, schreiben: async () => false,
    })).rejects.toThrow(/nicht gespeichert/);
    expect(await glocken("p-rw-ma3"),
      "le régime n'a pas bougé : la cloche de l'aller est toujours vraie").toHaveLength(1);
  });

  it("⑧ le MÊME régime redemandé ne reprend rien non plus", async () => {
    const a = await hin();
    const r = await dokumentRegelSetzen("auch_fehlend", {
      drole: "verwaltung", stammdaten: a.stammdaten, jetzt: JETZT, schreiben: async () => true });
    expect(r.geaendert).toBe(false);
    expect(r.zurueckgezogen, "aucune décision, aucun effet").toBe(0);
    expect(await glocken("p-rw-ma3")).toHaveLength(1);
  });

  it("⑨ un magasin de Nachweise qu'on N'A PAS LU ne balaie RIEN", async () => {
    const a = await hin();
    expect(await glocken("p-rw-ma3")).toHaveLength(1);
    // Hors ligne, sur un 401, sur une clé absente : la lecture NE JETTE PAS,
    // elle rend son repli. Le magasin paraît alors vide — donc « personne
    // n'est bloqué », donc TOUTES les cloches paraissent fausses. C'est le
    // seul état où ce correctif pourrait détruire plus qu'il ne répare.
    for (const k of Object.keys(MEM)) if (k.includes(VERWALTUNG_KEY)) delete MEM[k];
    const z = await zurueck(a.stammdaten);
    expect(z.zurueckgezogen, "on ne balaie pas sur ce qu'on n'a pas vu").toBe(0);
    expect(await glocken("p-rw-ma3"),
      "une donnée absente ressemble trait pour trait à un problème résolu : `null` n'est pas `[]`").toHaveLength(1);
  });

  it("⑩ des Stammdaten illisibles (le « Bords » de la fiche) ne balaient rien non plus", async () => {
    await hin();
    expect(await glocken("p-rw-ma3")).toHaveLength(1);
    // La fiche le dit : « un magasin de Stammdaten illisible à la lecture ne
    // casse pas la porte (elle continue avec sd = stammdaten || {}) ». Sans
    // effectif, la règle ne peut refuser personne — et ce vide-là ne doit pas
    // se lire comme « plus personne n'est bloqué ».
    const z = await dokumentRegelSetzen("nur_abgelaufen", {
      drole: "verwaltung", stammdaten: { dokumentRegel: "auch_fehlend" },
      jetzt: JETZT, schreiben: async () => true });
    expect(z.geaendert, "la décision, elle, est bien prise").toBe(true);
    expect(z.zurueckgezogen).toBe(0);
    expect(await glocken("p-rw-ma3")).toHaveLength(1);
  });
});
