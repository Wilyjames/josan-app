// ============================================================
//  LAUF 4 · D1-B · LA CONTRE-MESURE, SUITE — LES QUATRE AUTRES VERDICTS
//
//  La première fenêtre D1 a rendu « PAS UN DÉFAUT » sur sept gestes. Trois ont
//  été contre-mesurés (banc `d1b-contremesure-du-verdict-d1`). Restent ceux-ci,
//  et un verdict ne s'archive pas sans sa contre-mesure :
//   ② `D-AVIS-QUI-NE-PART-PAS` / `setzen` — « la cloche part dès qu'il y a un
//      DESTINATAIRE ; sans `maId`, personne à prévenir ».
//   ③ `D-JOURNAL-MUET` / `setzen` — « le journal ne se tait que sur le NO-OP ».
//   ④ `D-AVIS-QUI-NE-PART-PAS` / `alleDurchgefuehrt` — « la cloche du geste de
//      masse est une DÉCISION : trente Schichten d'un clic enverraient trente
//      cloches que personne n'a demandées ».
//   ⑥ `D-AVIS-SANS-IDENTITE-AUTRES` / `sende` — « le transport ne peut PAS
//      deviner l'identité : dédupliquer sur le contenu confondrait deux faits ».
//
//  MÊME MÉTHODE QUE LA PREMIÈRE CONTRE-MESURE : un autre chemin que le sien
//  (photo du magasin entier, comptage des entrées de journal par les mêmes
//  portes que l'app, destinataires lus par DESCRIPTEUR), et un témoin contraire
//  par règle — un rouge sur un témoin contraire dirait que la mesure est
//  fausse, pas le code.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet } from "../../lib/storage.js";
import { notificationsRepository, _resetDemo } from "../../modules/notifications/repository.js";
import { durchfuehrungRepository } from "../../modules/durchfuehrung/repository.js";
import { DURCH_KEY, dwKey } from "../../modules/durchfuehrung/logic.js";
import { archivScheiben, liveScheiben } from "../../lib/verlauf.js";

const TAG = "07.09-13.09.26";
const NOM = "Ida Roth";
const MA = "ma-ida";
const SK = "b0:t0:p0";
const DISPO_DROLES = ["chefin", "master", "kraftstoff", "fuhrpark", "material",
  "verwaltung", "koordination", "lohn", "ln", "unterkunft", "einsatzleitung"];

const photo = () => JSON.stringify(Object.keys(MEM).sort().map((k) => [k, MEM[k]]));

/** Les entrées de journal, comptées par les portes de l'app (fenêtre vive et
 *  archive, tranches et anciennes clefs) — jamais par un compteur affiché. */
async function journalEintraege() {
  const n = (v) => (Array.isArray(v) ? v.length : 0);
  const [live, archiv] = [await liveScheiben(), await archivScheiben()];
  return n(await sGet("state:eventlog", [])) + n(await sGet("state:eventlog_archiv", []))
    + live.zeilen.reduce((s, z) => s + n(z.wert), 0)
    + archiv.zeilen.reduce((s, z) => s + n(z.wert), 0);
}

/** Tous les avis qui atteignent QUELQU'UN : le Mitarbeiter et chaque profil
 *  Dispo. Le destinataire est un DESCRIPTEUR — la chaîne « ma:<id> » rendrait
 *  le seed de démo (piège figé dans le banc frère). */
async function avisPartout() {
  const out = [...await notificationsRepository.list({ art: "ma", id: MA })];
  for (const drole of DISPO_DROLES) out.push(...await notificationsRepository.list({ art: "dispo", drole }));
  return out;
}
const duTyp = (liste, typ) => liste.filter((n) => n.typ === typ);

const ligne = (p = {}) => ({ tag: TAG, name: NOM, schichtKey: SK, akteur: "Nina",
  baustelle: "B01 Mainz", datumLabel: "Mi 09.09.", schichtDatum: "2026-09-09", ...p });

beforeEach(() => {
  setDemo(true);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  _resetDemo();
});

// ------------------------------------------------------------
describe("② `setzen` sans `maId` : l'écriture a-t-elle lieu, et qui l'apprend", () => {
  it("constat NÉGATIF sans `maId` : le magasin est écrit, et PERSONNE n'est prévenu", async () => {
    const r = await durchfuehrungRepository.setzen(ligne({ status: "nicht_durchgefuehrt", grundId: "krank" }));
    expect(r).toBeTruthy();

    const S = await sGet(DURCH_KEY, {});
    expect(S[dwKey(TAG, NOM)].schichten[SK].st, "l'écriture a bien lieu").toBe("nicht_durchgefuehrt");
    // Ni le Mitarbeiter, ni AUCUN profil Dispo : la décision qui retire une
    // journée de paie ne sonne nulle part quand le nom manque.
    expect(duTyp(await avisPartout(), "schicht_nicht_durchgefuehrt")).toHaveLength(0);
    // Le silence ne vient pas d'un refus : le journal, lui, porte la décision.
    expect(await journalEintraege()).toBeGreaterThan(0);
  });

  it("TÉMOIN CONTRAIRE : avec `maId`, la cloche part, `kritisch`, à lui seul", async () => {
    await durchfuehrungRepository.setzen(ligne({ maId: MA, status: "nicht_durchgefuehrt", grundId: "krank" }));
    const avis = duTyp(await notificationsRepository.list({ art: "ma", id: MA }), "schicht_nicht_durchgefuehrt");
    expect(avis).toHaveLength(1);
    expect(avis[0].prioritaet).toBe("kritisch");
    expect(avis[0].id).toBe(`durchfuehrung:${TAG}:${SK}`);
  });

  it("re-constater LE MÊME fait remplace la cloche au lieu d'en empiler une", async () => {
    const appel = () => durchfuehrungRepository.setzen(ligne({ maId: MA, status: "nicht_durchgefuehrt", grundId: "krank" }));
    await appel();
    await appel();
    expect(duTyp(await notificationsRepository.list({ art: "ma", id: MA }), "schicht_nicht_durchgefuehrt")).toHaveLength(1);
  });
});

// ------------------------------------------------------------
describe("③ `D-JOURNAL-MUET` : le journal se tait-il seulement sur le no-op", () => {
  it("un vrai changement écrit UNE ligne ; le MÊME statut reposé n'en écrit AUCUNE", async () => {
    await durchfuehrungRepository.setzen(ligne({ maId: MA, status: "durchgefuehrt" }));
    const apresUn = await journalEintraege();
    expect(apresUn).toBeGreaterThan(0);

    const avantNoop = photo();
    const horodatageAvant = (await sGet(DURCH_KEY, {}))[dwKey(TAG, NOM)].schichten[SK];
    await durchfuehrungRepository.setzen(ligne({ maId: MA, status: "durchgefuehrt" }));

    expect(await journalEintraege(), "le no-op ne journalise pas").toBe(apresUn);

    // MAIS LE NO-OP N'EST PAS NEUTRE DANS LE MAGASIN, et c'est une mesure que
    // son verdict ne porte pas : hors horodatages, tout est identique…
    const sansHorodatage = (p) => p.replace(/20\d\d-\d\d-\d\dT[\d:.]+Z/g, "<ts>");
    expect(sansHorodatage(photo()), "rien d'autre ne change").toBe(sansHorodatage(avantNoop));
    const apres = (await sGet(DURCH_KEY, {}))[dwKey(TAG, NOM)].schichten[SK];
    expect(apres.st, "le constat lui-même ne bouge pas").toBe(horodatageAvant.st);
    // …et `ts` / `zugeordnetAm` SONT RÉÉCRITS : le magasin datera donc le
    // constat du dernier clic, pendant que le journal — seule trace datée de
    // la décision — reste à la première fois. Deux lecteurs, deux dates.
    expect(apres.ts).not.toBe(horodatageAvant.ts);
    expect(apres.zugeordnetAm).not.toBe(horodatageAvant.zugeordnetAm);
  });

  it("TÉMOIN CONTRAIRE : un statut DIFFÉRENT journalise de nouveau", async () => {
    await durchfuehrungRepository.setzen(ligne({ maId: MA, status: "durchgefuehrt" }));
    const un = await journalEintraege();
    await durchfuehrungRepository.setzen(ligne({ maId: MA, status: "nicht_durchgefuehrt", grundId: "krank" }));
    expect(await journalEintraege()).toBeGreaterThan(un);
  });
});

// ------------------------------------------------------------
describe("④ Le geste de masse contre le geste nommé, sur LA MÊME Schicht", () => {
  const masse = () => durchfuehrungRepository.alleDurchgefuehrt({ tag: TAG, akteur: "Nina",
    eintraege: [{ name: NOM, schichtKey: SK, maId: MA, datum: "2026-09-09" }] });

  it("le geste NOMMÉ sonne : `schicht_erfasst`, une fois, id déterministe", async () => {
    await durchfuehrungRepository.setzen(ligne({ maId: MA, status: "durchgefuehrt" }));
    const avis = duTyp(await notificationsRepository.list({ art: "ma", id: MA }), "schicht_erfasst");
    expect(avis).toHaveLength(1);
    expect(avis[0].id).toBe(`durchfuehrung-ok:${TAG}:${SK}`);
  });

  it("LE MÊME ÉTAT, posé par le geste de MASSE : le magasin dit la même chose, et PERSONNE ne l'apprend", async () => {
    await masse();
    const S = await sGet(DURCH_KEY, {});
    expect(S[dwKey(TAG, NOM)].schichten[SK].st, "même résultat dans le magasin").toBe("durchgefuehrt");
    expect(duTyp(await avisPartout(), "schicht_erfasst"), "aucune cloche, chez personne").toHaveLength(0);
    // Le journal, lui, porte bien la décision : le silence est celui de la
    // CLOCHE, pas celui de la trace.
    expect(await journalEintraege()).toBeGreaterThan(0);
  });

  it("LA MESURE QUI PRÉCISE SON VERDICT : à UNE seule Schicht, l'argument du volume ne s'applique pas", async () => {
    // Son verdict dit : « confirmer trente Schichten d'un clic enverrait
    // trente cloches que personne n'a demandées ». Mesuré ici : le geste de
    // masse portant UNE seule ligne ne sonne pas davantage — la cloche
    // manquante ne dépend donc pas du nombre, et pour n = 1 les deux chemins
    // donnent le même magasin et des boîtes différentes.
    await masse();
    expect(duTyp(await avisPartout(), "schicht_erfasst")).toHaveLength(0);

    Object.keys(MEM).forEach((k) => delete MEM[k]);
    _resetDemo();
    await durchfuehrungRepository.setzen(ligne({ maId: MA, status: "durchgefuehrt" }));
    expect(duTyp(await avisPartout(), "schicht_erfasst")).toHaveLength(1);
  });
});

// ------------------------------------------------------------
describe("⑥ Le transport ne peut pas deviner l'identité : la mesure de son verdict", () => {
  const avisKs = async (typ) => duTyp(await notificationsRepository.list({ art: "dispo", drole: "kraftstoff" }), typ);

  it("DEUX FAITS DISTINCTS au MÊME texte font bien DEUX lignes — dédupliquer les confondrait", async () => {
    const corps = { an: "dispo:kraftstoff", typ: "deux_faits", prioritaet: "info",
      titel: "Beleg fehlt", text: "Beleg fehlt — 50,00 €" };
    await notificationsRepository.sende({ ...corps, id: "fait:tx-1" });
    await notificationsRepository.sende({ ...corps, id: "fait:tx-2" });
    expect(await avisKs("deux_faits"), "deux transactions, deux avis").toHaveLength(2);
  });

  it("et LE MÊME fait réémis à l'identique n'en fait qu'une : c'est l'`id` qui le dit, pas le texte", async () => {
    const un = { an: "dispo:kraftstoff", typ: "un_fait", prioritaet: "info",
      id: "fait:tx-9", titel: "Beleg fehlt", text: "Beleg fehlt — 50,00 €" };
    await notificationsRepository.sende(un);
    await notificationsRepository.sende(un);
    expect(await avisKs("un_fait")).toHaveLength(1);
  });

  it("TÉMOIN CONTRAIRE : sans `id`, les deux mêmes textes empilent — le transport ne tranche rien", async () => {
    const sans = { an: "dispo:kraftstoff", typ: "sans_id", prioritaet: "info",
      titel: "Beleg fehlt", text: "Beleg fehlt — 50,00 €" };
    await notificationsRepository.sende(sans);
    await notificationsRepository.sende(sans);
    expect(await avisKs("sans_id")).toHaveLength(2);
  });
});
