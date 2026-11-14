// ============================================================
//  LAUF 4 · LOT D1 · `D-AVIS-QUI-NE-PART-PAS` — LA PRÜFUNG SANS CORRECTION
//  NE SONNE CHEZ PERSONNE.
//
//  LE DÉFAUT, TEL QUE LA FILE DE M4 LE RANGE. `BEFUNDE-M4-PART-D-APP.jsonl`,
//  `chez: "D1"`, `defaut: "D-AVIS-QUI-NE-PART-PAS"`,
//  `tor: "kraftstoffRepository.belegPruefen"`, 3 gestes :
//  `2026-12-03|kraftstoff|beleg-pruefen|nr7#v3`, `nr11#v3`, `nr26#v3`.
//  La définition de la famille, dans `FILE-DES-DEFAUTS.md` : « le registre dit
//  qu'un avis part, la porte accepte, AUCUN avis ne part », et M4 la nomme
//  « le plus grave de la file ».
//
//  LA CAUSE, LUE DANS LE CORPS DE LA PORTE (`kraftstoff/repository.js`). L'avis
//  au Mitarbeiter est sous condition d'argent :
//
//      if (delta !== 0)
//        await melde({ an: "ma:" + a.maId, typ: "tankbeleg_korrektur", … });
//
//  Quand le montant contrôlé ÉGALE ce qui avait été versé, `delta` vaut 0 et
//  rien ne part. Or la porte n'a pas rien fait : elle a mis le ticket à
//  `geprueft`, FERMÉ la demande (`status: "abgeschlossen"`), fixé le montant
//  qui compte et classé le justificatif. Le Mitarbeiter ne l'apprend jamais.
//
//  L'ASYMÉTRIE EST INTERNE AU MODULE, et c'est elle qui tranche : les trois
//  autres décisions sur une demande sonnent SANS condition — `annehmen`
//  (`kraftstoff_anfrage_angenommen`), `ablehnen`
//  (`kraftstoff_anfrage_abgelehnt`), `revisionAnfordern`
//  (`kraftstoff_anfrage_revision`). Seule la Prüfung se tait, et seulement
//  quand tout va bien : LA BONNE NOUVELLE EST MUETTE, la correction sonne.
//  C'est le code N1 du catalogue — « le tore décide et ne prévient personne » —
//  et c'est le même défaut que D1 a déjà corrigé sur
//  `backup.adminProtokolleLoeschen` (Befund 09).
//
//  CE QUE CE BANC N'ADMET PAS. Faire partir l'avis ne doit NI inventer une
//  correction qui n'existe pas (le texte doit dire « sans correction » quand
//  `delta` vaut 0), NI faire deux avis quand il y en avait un, NI toucher à
//  l'argent : `delta`, le solde et les `bewegungen` sont mesurés inchangés.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { MEM, setDemo } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { kraftstoffRepository, FUELREQ_KEY } from "../../modules/kraftstoff/repository.js";
import { _resetDemo, notificationsRepository } from "../../modules/notifications/repository.js";

const MA = { id: "P-D1-04", name: "Fiktiv Tankfahrer" };
const CHEF = "Kraftstoff-Manager";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
  setVerlaufAkteur({ name: "Fiktiv Admin", rolle: "Administrator" });
  _readFromFuerBank({ "kraftstoff:pruefung_glocke_immer": "ein" });   // KS-11 : la cloche sans correction est derrière cet interrupteur (STANDARD AUS)
});

const S = async () => MEM[FUELREQ_KEY];
// Le destinataire est un DESCRIPTEUR, pas une chaîne : `notifKey` le compose
// (`{ art: "ma", id }` → « ma:<id> »). Lui passer la chaîne déjà composée rend
// la liste du seed de démo et jamais les avis du Mitarbeiter — mesuré.
const glocke = () => notificationsRepository.list({ art: "ma", id: MA.id });

const ANFRAGE = {
  maId: MA.id, name: MA.name, maName: MA.name,
  besonderheit: true, besonderheitGrund: "Sonderfahrt Speyer",
  startAdresse: "Bahnhofstr. 5, 67346 Speyer",
  zielAdresse: "Hauptstr. 12, 68159 Mannheim",
  kmBerechnet: 42.4, betragVorschlag: 61.63,
  fahrzeugId: "DA-AB 1100",
};

/**
 *  La chaîne jusqu'au ticket déposé, par les PORTES RÉELLES : demande,
 *  accord, versement, dépôt du ticket. `verse` est ce que la maison a versé,
 *  `beleg` ce que le ticket porte.
 */
async function jusquAuBeleg({ verse, beleg }) {
  const a = await kraftstoffRepository.einreichen({ ...ANFRAGE });
  const tx = await kraftstoffRepository.annehmen({
    anfrageId: a.id, betragFreigegeben: verse, notiz: "ok", bearbeiter: CHEF });
  await kraftstoffRepository.belegEinreichen({
    maId: MA.id, transaktionId: tx.transaktionId, dateiId: "d-1",
    belegBetrag: beleg, ocrBetrag: beleg });
  const bel = (await S()).belege.find((b) => b.transaktionId === tx.transaktionId);
  expect(bel, "le ticket déposé").toBeTruthy();
  return { anfrageId: a.id, beleg: bel };
}

/** Les avis du Mitarbeiter, moins ceux qui sont déjà partis avant la Prüfung
 *  (l'accord, et l'avis de différence au dépôt) : on ne mesure QUE ce que la
 *  Prüfung elle-même a fait sonner. */
async function avisDeLaPruefung(fait) {
  const avant = (await glocke()).map((m) => m.id);
  await fait();
  return (await glocke()).filter((m) => !avant.includes(m.id));
}

describe("① Le ticket contrôlé SANS correction — le cas des trois gestes", () => {
  it("la porte a bien tout fait : ticket geprueft, demande CLOSE, montant fixé", async () => {
    const { anfrageId, beleg } = await jusquAuBeleg({ verse: 50, beleg: 50 });
    const p = await kraftstoffRepository.belegPruefen({
      belegId: beleg.id, betragFinal: 50, bearbeiter: CHEF });
    expect(p.korrektur, "aucune correction : c'est tout le cas").toBe(0);
    const st = await S();
    expect(st.belege.find((b) => b.id === beleg.id).status).toBe("geprueft");
    expect(st.anfragen.find((x) => x.id === anfrageId).status).toBe("abgeschlossen");
  });

  it("ET LE MITARBEITER EN EST AVERTI — c'est ce que le registre promet", async () => {
    const { beleg } = await jusquAuBeleg({ verse: 50, beleg: 50 });
    const neufs = await avisDeLaPruefung(() => kraftstoffRepository.belegPruefen({
      belegId: beleg.id, betragFinal: 50, bearbeiter: CHEF }));
    expect(neufs, "la Prüfung doit faire partir UN avis").toHaveLength(1);
  });

  it("l'avis ne MENT pas : sans correction, il ne parle pas de correction", async () => {
    const { beleg } = await jusquAuBeleg({ verse: 50, beleg: 50 });
    const [avis] = await avisDeLaPruefung(() => kraftstoffRepository.belegPruefen({
      belegId: beleg.id, betragFinal: 50, bearbeiter: CHEF }));
    expect(avis.typ, "son propre type, pas celui de la correction").toBe("tankbeleg_geprueft");
    const texte = `${avis.titel || ""} ${avis.text || ""}`;
    expect(texte, "le montant retenu est dit").toMatch(/50/);
    expect(texte, "aucun ajustement de compte annoncé").not.toMatch(/angepasst/i);
  });

  it("et l'argent n'a PAS bougé : faire parler la porte ne la fait pas payer", async () => {
    const { beleg } = await jusquAuBeleg({ verse: 50, beleg: 50 });
    const avant = (await kraftstoffRepository.uebersicht(MA.id)).saldo;
    const bewAvant = (await S()).bewegungen.length;
    const p = await kraftstoffRepository.belegPruefen({
      belegId: beleg.id, betragFinal: 50, bearbeiter: CHEF });
    expect(p.korrektur).toBe(0);
    expect((await kraftstoffRepository.uebersicht(MA.id)).saldo).toBe(avant);
    expect((await S()).bewegungen.length, "aucune ligne d'argent de plus").toBe(bewAvant);
  });
});

describe("② TÉMOIN CONTRAIRE — avec correction, rien ne change de ce qui marchait", () => {
  it("l'avis de correction part toujours, et il reste SEUL", async () => {
    const { beleg } = await jusquAuBeleg({ verse: 55, beleg: 48.9 });
    const neufs = await avisDeLaPruefung(() => kraftstoffRepository.belegPruefen({
      belegId: beleg.id, betragFinal: 50, bearbeiter: CHEF }));
    expect(neufs, "un seul avis, pas deux").toHaveLength(1);
    expect(neufs[0].typ).toBe("tankbeleg_korrektur");
    expect(`${neufs[0].titel} ${neufs[0].text}`).toMatch(/angepasst/i);
  });

  it("et la correction passe encore au compte, au centime", async () => {
    const { beleg } = await jusquAuBeleg({ verse: 55, beleg: 48.9 });
    const p = await kraftstoffRepository.belegPruefen({
      belegId: beleg.id, betragFinal: 50, bearbeiter: CHEF });
    expect(p.korrektur).toBe(1.1);
    expect((await kraftstoffRepository.uebersicht(MA.id)).saldo).toBe(-5);
  });
});

describe("③ La porte reste une porte : aucune garde contournée", () => {
  it("un ticket déjà contrôlé est encore refusé, et ce refus ne sonne pas", async () => {
    const { beleg } = await jusquAuBeleg({ verse: 50, beleg: 50 });
    await kraftstoffRepository.belegPruefen({ belegId: beleg.id, betragFinal: 50, bearbeiter: CHEF });
    const neufs = await avisDeLaPruefung(async () => {
      await expect(kraftstoffRepository.belegPruefen({
        belegId: beleg.id, betragFinal: 1, bearbeiter: CHEF })).rejects.toThrow(/nicht prüfbar/i);
    });
    expect(neufs, "un refus n'avertit personne de rien").toHaveLength(0);
  });

  it("un ticket introuvable lève encore, sans avis", async () => {
    const neufs = await avisDeLaPruefung(async () => {
      await expect(kraftstoffRepository.belegPruefen({
        belegId: "n-existe-pas", betragFinal: 1, bearbeiter: CHEF })).rejects.toThrow(/nicht gefunden/i);
    });
    expect(neufs).toHaveLength(0);
  });
});

describe("KS-11 · interrupteur kraftstoff:pruefung_glocke_immer (STANDARD AUS)", () => {
  it("AUS (carte vide) : la Prüfung sans correction ne sonne pas — l'app d'aujourd'hui", async () => {
    _readFromFuerBank({});
    const { anfrageId, beleg } = await jusquAuBeleg({ verse: 50, beleg: 50 });
    const neufs = await avisDeLaPruefung(() => kraftstoffRepository.belegPruefen({
      belegId: beleg.id, betragFinal: 50, bearbeiter: CHEF }));
    expect(neufs).toHaveLength(0);
    const st = await S();
    expect(st.anfragen.find((x) => x.id === anfrageId).status).toBe("abgeschlossen");
  });
  it("AUS : la correction sonne toujours, comme aujourd'hui", async () => {
    _readFromFuerBank({});
    const { beleg } = await jusquAuBeleg({ verse: 50, beleg: 50 });
    const neufs = await avisDeLaPruefung(() => kraftstoffRepository.belegPruefen({
      belegId: beleg.id, betragFinal: 45, bearbeiter: CHEF }));
    expect(neufs.map((m) => m.typ)).toEqual(["tankbeleg_korrektur"]);
  });
  it("« ein » seulement", async () => {
    const { pruefGlockeImmerAn, PRUEF_GLOCKE_SCHALTER } = await import("../../modules/kraftstoff/repository.js");
    for (const v of [undefined, "an", "aus", ""]) expect(pruefGlockeImmerAn({ [PRUEF_GLOCKE_SCHALTER]: v })).toBe(false);
    expect(pruefGlockeImmerAn({ [PRUEF_GLOCKE_SCHALTER]: "ein" })).toBe(true);
  });
});
