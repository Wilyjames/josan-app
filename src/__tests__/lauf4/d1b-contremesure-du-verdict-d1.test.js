// ============================================================
//  LAUF 4 · D1-B · LA CONTRE-MESURE DU VERDICT DE D1
//
//  POURQUOI CE BANC EXISTE. La première fenêtre D1 a rendu un verdict fort :
//  sur 7 défauts de sa file, 1 en était un et 6 n'en étaient pas. Un verdict
//  de cette forme ne se relit pas, il se CONTRE-MESURE — par un autre chemin
//  que le sien — avant d'entrer dans un bilan. Ce banc ne relit donc aucune de
//  ses preuves : il repose les trois questions à la source, et chaque règle a
//  son TÉMOIN CONTRAIRE, le cas qui doit être vert. Un rouge sur un témoin
//  contraire dit que c'est LA MESURE qui est fausse, pas le code.
//
//  LE PIÈGE DE MESURE, écrit ici pour qu'il ne se repaie pas : le destinataire
//  de `notificationsRepository.list` est un DESCRIPTEUR — `{ art: "ma", id }`
//  ou `{ art: "dispo", drole }` — JAMAIS la chaîne « ma:<id> ». La chaîne
//  composée rend le SEED DE DÉMO et zéro avis réel : un banc qui croit mesurer
//  un silence mesure alors sa propre erreur. La clause ⓿ le prouve et le fige.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../lib/storage.js";
import { notificationsRepository, _resetDemo } from "../../modules/notifications/repository.js";
import { durchfuehrungRepository } from "../../modules/durchfuehrung/repository.js";
import { abschlussRepository } from "../../modules/abschluss/repository.js";
import { bestaetigungRepository, CONF2_KEY } from "../../modules/bestaetigung/repository.js";
import { kraftstoffRepository, FUELREQ_KEY } from "../../modules/kraftstoff/repository.js";
import { dwKey, DURCH_KEY } from "../../modules/durchfuehrung/logic.js";

const TAG = "07.09-13.09.26";
const NOM = "Ida Roth";
const MA = "ma-ida";

/** La PHOTO DU MAGASIN ENTIER — le chemin indépendant de la clause ①. On ne
 *  demande pas à la porte ce qu'elle a fait : on regarde le magasin avant et
 *  après, clef par clef. Une seule écriture, où que ce soit, se voit ici. */
const photo = () => JSON.stringify(Object.keys(MEM).sort().map((k) => [k, MEM[k]]));

const septemberSchliessen = () => abschlussRepository.schliessen({
  monat: "2026-09", akteur: "Wilfrid", rolle: "master", schnappschuss: {},
  notiz: "D1-B · contre-mesure" });

beforeEach(() => {
  setDemo(true);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  _resetDemo();
});

// ------------------------------------------------------------
describe("⓿ Le piège de mesure, figé avant de mesurer quoi que ce soit", () => {
  it("la chaîne « ma:<id> » rend le seed de démo ; le descripteur rend le vrai", async () => {
    await notificationsRepository.sende({ id: "preuve:1", an: "ma:" + MA,
      typ: "preuve_descripteur", titel: "x", text: "y" });

    const parChaine = await notificationsRepository.list("ma:" + MA);
    const parDescripteur = await notificationsRepository.list({ art: "ma", id: MA });

    expect(parChaine.filter((n) => n.typ === "preuve_descripteur")).toHaveLength(0);
    expect(parDescripteur.filter((n) => n.typ === "preuve_descripteur")).toHaveLength(1);
    // Et la chaîne ne rend pas « rien » : elle rend le seed, donc un banc qui
    // l'emploie lit une liste PLEINE et croit pourtant mesurer un silence.
    expect(parChaine.length).toBeGreaterThan(0);
  });
});

// ------------------------------------------------------------
//  ① `D-MOIS-CLOS-SANS-GARDE` / `alleDurchgefuehrt`
//  L'affirmation contre-mesurée : « RIEN NE PASSE — anzahl 0, la ligne nommée
//  dans `uebersprungen`, magasin vide ».
// ------------------------------------------------------------
describe("① Mois clos et geste de masse : une seule écriture suffirait à la démentir", () => {
  const ligne = { name: NOM, schichtKey: "b0:t0:p0", maId: MA, datum: "2026-09-10" };

  it("mois clos : le magasin ENTIER est identique avant et après l'appel", async () => {
    await septemberSchliessen();
    const avant = photo();

    const res = await durchfuehrungRepository.alleDurchgefuehrt({
      tag: TAG, eintraege: [ligne], akteur: "Einsatzleitung" });

    expect(photo(), "une écriture, où que ce soit dans le magasin").toBe(avant);
    expect(res.anzahl).toBe(0);
    expect(res.uebersprungen).toHaveLength(1);
    expect(res.uebersprungen[0].name).toBe(NOM);
    // Et le constat lui-même n'existe pas : pas de ligne « durchgefuehrt ».
    // La clef est lue par son NOM (`DURCH_KEY`, logic.js) : un `sGet(undefined)`
    // rendrait `{}` et cette clause serait creuse.
    expect(DURCH_KEY).toBe("state:durchfuehrung");
    expect(await sGet(DURCH_KEY, {})).toEqual({});
  });

  it("TÉMOIN CONTRAIRE : mois OUVERT, le même appel écrit — la mesure sait voir une écriture", async () => {
    const avant = photo();
    const res = await durchfuehrungRepository.alleDurchgefuehrt({
      tag: TAG, eintraege: [ligne], akteur: "Einsatzleitung" });

    expect(res.anzahl).toBe(1);
    expect(res.uebersprungen).toHaveLength(0);
    expect(photo()).not.toBe(avant);
    const S = await sGet(DURCH_KEY, {});
    expect(S[dwKey(TAG, NOM)].schichten["b0:t0:p0"].st).toBe("durchgefuehrt");
  });

  it("la ligne INDATABLE ne traverse pas non plus, et elle est NOMMÉE", async () => {
    await septemberSchliessen();
    const avant = photo();
    const res = await durchfuehrungRepository.alleDurchgefuehrt({
      tag: TAG, eintraege: [{ name: NOM, schichtKey: "b0:t0:p0", maId: MA }],
      akteur: "Einsatzleitung" });

    expect(res.anzahl).toBe(0);
    expect(res.uebersprungen).toHaveLength(1);
    expect(photo()).toBe(avant);
  });

  it("un mois clos et un mois ouvert dans le même geste : l'un passe, l'autre est nommé", async () => {
    await septemberSchliessen();
    const res = await durchfuehrungRepository.alleDurchgefuehrt({ tag: TAG, akteur: "Einsatzleitung",
      eintraege: [ligne, { name: "Tom Berg", schichtKey: "b0:t1:p0", maId: "ma-tom", datum: "2026-10-06" }] });

    expect(res.anzahl).toBe(1);
    expect(res.uebersprungen.map((e) => e.name)).toEqual([NOM]);
    const S = await sGet(DURCH_KEY, {});
    expect(S[dwKey(TAG, NOM)]).toBeUndefined();
    expect(S[dwKey(TAG, "Tom Berg")].schichten["b0:t1:p0"].st).toBe("durchgefuehrt");
  });
});

// ------------------------------------------------------------
//  ② `D-MOTIF-NON-EXIGE` / `zeileEntfernt`
//  L'affirmation contre-mesurée : « la garde est présente et MORDANTE, un
//  motif d'espaces ne vaut pas un motif », et la distinction sur laquelle tout
//  repose : EFFACE contre DÉCALE.
// ------------------------------------------------------------
describe("② La rangée effacée sans motif : la garde mord-elle, et sur quoi", () => {
  /** Une réponse de Mitarbeiter posée sur la rangée `p` du bloc 0. */
  const conf2Mit = (p) => sSet(CONF2_KEY, {
    [`${TAG}_${NOM}`]: { schichten: { [`b0:t0:p${p}`]: { st: "ja", ts: "2026-09-08T06:00:00.000Z" } } },
  });

  it("EFFACE sans motif : refus `ohne_grund`, et le magasin ne bouge pas", async () => {
    await conf2Mit(1);
    const avant = photo();

    const r = await bestaetigungRepository.zeileEntfernt(TAG, 0, 1);

    expect(r.refus).toBe("ohne_grund");
    expect(r.entfernt).toBe(1);
    expect(photo(), "un refus n'écrit rien, pas même une trace").toBe(avant);
  });

  it("EFFACE avec un motif d'ESPACES : même refus — un blanc n'est pas un motif", async () => {
    await conf2Mit(1);
    const avant = photo();
    const r = await bestaetigungRepository.zeileEntfernt(TAG, 0, 1, "   \t  ");
    expect(r.refus).toBe("ohne_grund");
    expect(photo()).toBe(avant);
  });

  it("TÉMOIN CONTRAIRE : avec un vrai motif, la porte efface — la mesure sait voir un passage", async () => {
    await conf2Mit(1);
    const avant = photo();
    const r = await bestaetigungRepository.zeileEntfernt(TAG, 0, 1, "Rangée saisie deux fois");
    expect(r.refus).toBeUndefined();
    expect(r.entfernt).toBe(1);
    expect(photo()).not.toBe(avant);
    const S = await sGet(CONF2_KEY, {});
    expect(S[`${TAG}_${NOM}`].schichten[`b0:t0:p1`]).toBeUndefined();
  });

  it("LA DISTINCTION, mesurée : DÉCALE sans motif PASSE — rien ne disparaît", async () => {
    await conf2Mit(2);                      // la réponse est SOUS la rangée ôtée
    const avant = photo();

    const r = await bestaetigungRepository.zeileEntfernt(TAG, 0, 1);

    expect(r.refus, "un décalage n'a rien à justifier").toBeUndefined();
    expect(r.entfernt).toBe(0);
    expect(r.verschoben).toBe(1);
    expect(photo()).not.toBe(avant);
    const S = await sGet(CONF2_KEY, {});
    expect(S[`${TAG}_${NOM}`].schichten[`b0:t0:p1`]).toBeTruthy();
    expect(S[`${TAG}_${NOM}`].schichten[`b0:t0:p2`]).toBeUndefined();
  });

  it("et une rangée SANS réponse ne demande rien du tout", async () => {
    await sSet(CONF2_KEY, {});
    const r = await bestaetigungRepository.zeileEntfernt(TAG, 0, 1);
    expect(r.refus).toBeUndefined();
    expect(r).toEqual({ verschoben: 0, entfernt: 0 });
  });
});

// ------------------------------------------------------------
//  ③ LES AVIS SANS `id` STABLE — trois portes appelées DEUX FOIS
//  L'affirmation contre-mesurée : « un avis n'empile que si sa porte peut
//  REJOUER ». Les trois portes sont prises dans le domaine de D1 (Kraftstoff),
//  parmi celles dont l'avis part sans `id`.
// ------------------------------------------------------------
describe("③ Trois portes de Kraftstoff, appelées deux fois", () => {
  const TX = "tx-0413", ANFRAGE = "a-0413", MAID = "P-MA-KOWALSKI";
  const grundzustand = () => sSet(FUELREQ_KEY, {
    anfragen: [{ id: ANFRAGE, status: "genehmigt", maId: MAID, name: MAID,
      schichtId: `${TAG}_0_5`, schichtInfo: { baustelle: "P-S41" }, betragFreigegeben: 100 }],
    transaktionen: [{ id: TX, anfrageId: ANFRAGE, maId: MAID, betrag: 100 }],
    belege: [], bewegungen: [], konten: {}, chats: [],
    rueckzahlungen: [], lohnabzuege: [], belegverluste: [],
  });
  const avisDispo = async (typ) => (await notificationsRepository.list({ art: "dispo", drole: "kraftstoff" }))
    .filter((n) => n.typ === typ);
  const einreichen = () => kraftstoffRepository.belegEinreichen({
    maId: MAID, transaktionId: TX, dateiId: "f-foto-aral", belegBetrag: 87.43,
    ocrBetrag: 87.43, tankstelle: "Aral", kmStand: 84494, baustellen: [] });

  it("porte 1 — `belegEinreichen` : le second dépôt est REFUSÉ, l'avis ne peut pas doubler", async () => {
    await grundzustand();
    await einreichen();
    expect(await avisDispo("tankbeleg_eingereicht")).toHaveLength(1);

    await expect(einreichen(), "un second Beleg sur la même transaction").rejects.toThrow();
    expect(await avisDispo("tankbeleg_eingereicht"), "toujours un seul avis").toHaveLength(1);
  });

  it("porte 2 — `belegErgaenzen` : la porte REJOUE, et l'avis DOUBLE", async () => {
    await grundzustand();
    await einreichen();

    await kraftstoffRepository.belegErgaenzen({ transaktionId: TX, dateiId: "f-scan-aral", belegBetrag: 0 }, MAID);
    const unAvis = await avisDispo("tankbeleg_ergaenzt");
    const unBeleg = (await sGet(FUELREQ_KEY, {})).belege[0];

    // LE MÊME fichier, redéposé : le magasin ne bouge pas…
    await kraftstoffRepository.belegErgaenzen({ transaktionId: TX, dateiId: "f-scan-aral", belegBetrag: 0 }, MAID);
    const deuxBelege = (await sGet(FUELREQ_KEY, {})).belege[0];
    expect(deuxBelege.dateien, "la pièce n'est pas comptée deux fois").toEqual(unBeleg.dateien);

    // …et c'est là que la mesure tranche : l'avis, lui, repart.
    const deuxAvis = await avisDispo("tankbeleg_ergaenzt");
    expect(unAvis).toHaveLength(1);
    expect(deuxAvis.length, "l'avis sans `id` empile là où le magasin ne bouge pas").toBe(2);
    expect(new Set(deuxAvis.map((n) => n.id)).size, "deux id fabriqués, aucun stable").toBe(2);
  });

  it("porte 3 — `annehmen` : la seconde acceptation est refusée, l'avis ne double pas", async () => {
    await grundzustand();
    const appel = () => kraftstoffRepository.annehmen({ anfrageId: ANFRAGE, betragFreigegeben: 100,
      notiz: "", bearbeiter: "Kraftstoff-Manager" });
    await appel().catch(() => {});
    const avisMa = async () => (await notificationsRepository.list({ art: "ma", id: MAID }))
      .filter((n) => n.typ === "kraftstoff_anfrage_angenommen");
    const un = (await avisMa()).length;

    await appel().catch(() => {});
    expect((await avisMa()).length, "pas de second avis d'acceptation").toBe(un);
  });

  it("TÉMOIN CONTRAIRE du transport : avec un `id`, réémettre n'empile pas ; sans `id`, si", async () => {
    const avec = { id: "stable:1", an: "dispo:kraftstoff", typ: "temoin_avec", titel: "a", text: "b" };
    await notificationsRepository.sende(avec);
    await notificationsRepository.sende(avec);
    expect(await avisDispo("temoin_avec")).toHaveLength(1);

    const sans = { an: "dispo:kraftstoff", typ: "temoin_sans", titel: "a", text: "b" };
    await notificationsRepository.sende(sans);
    await notificationsRepository.sende(sans);
    expect(await avisDispo("temoin_sans")).toHaveLength(2);
  });
});
