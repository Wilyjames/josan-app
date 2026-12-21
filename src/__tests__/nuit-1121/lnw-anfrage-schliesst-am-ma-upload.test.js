// ============================================================
//  NUIT 1121 · M8.lnw — LA RÉCLAMATION DE LN SE REFERME AU DÉPÔT DU
//  MITARBEITER, ET SA CLOCHE S'ÉTEINT À LA CLÔTURE.
//
//  Circuit : Disposition « 📨 LN anfordern » → carte « Leistungsnachweis
//  angefordert · offen » dans les Anträge du Sakra + cloche « bitte den
//  Leistungsnachweis hochladen » → le Sakra dépose → la Disposition juge.
//
//  Constat (lecture du code, base 5e218490a6) :
//   ① `lnAnfrageRepository.erledigen` n'a que deux appelants, tous deux du
//      côté Disposition (hooks.js, `lnSelbstHochladen`, `lnAusDatencenter`).
//      Le dépôt du Mitarbeiter (`lnRepository.einreichen`) ne referme rien :
//      sa carte reste « offen » après qu'il a livré — l'en-tête du magasin
//      promet pourtant « refermée AUTOMATIQUEMENT dès que le LN est déposé ».
//      Le Mitarbeiter ne peut pas écrire `state:lnanfragen` (il n'en lit que
//      sa part) : c'est sa LECTURE qui doit savoir qu'il a livré.
//   ② `erledigen` ne retire pas la cloche `ln-anfrage:<id>:<ma>` : la demande
//      close continue de sonner « bitte hochladen » chez l'homme (§11.1 : la
//      notification disparaît quand le problème est RÉSOLU).
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { notificationsRepository, _resetDemo } from "../../modules/notifications/repository.js";
import { lnRepository } from "../../modules/ln/repository.js";
import { lnManagementRepository } from "../../modules/ln/managementRepository.js";
import { lnAnfrageRepository } from "../../modules/ln/anfrageRepository.js";

const MA = { id: "ma-sakra", name: "Arvid Brachfeld" };
const LNB = "LN-Management";
const TAG = "20.07-26.07";
const BOX = `${TAG}|0`;
const KEY = `${BOX}|1`;
const ANDERE = `${TAG}|1|1`;

const glocken = async () => (await notificationsRepository.list({ art: "ma", id: MA.id }))
  .filter((n) => n.typ === "ln_angefordert");
const meine = () => lnAnfrageRepository.fuerMitarbeiter(MA.id, MA.name);
const warte = (ms = 8) => new Promise((r) => setTimeout(r, ms));
const fordern = (mehr = {}) => lnAnfrageRepository.anfordern({
  key: BOX, tag: TAG, bi: 0, titel: "Speyer Bf", anr: "A-4711",
  von: "2026-07-20", bis: "2026-07-24",
  empfaenger: [{ id: MA.id, name: MA.name }], wer: LNB, ...mehr,
});
const ablegen = (key = KEY) => lnRepository.einreichen({ key, fileId: "f-" + key, fname: "LN.pdf", wer: MA.name, quelle: "ma" });

const SCHALTER = "ln:anfrage_ma_erfuellt_1121";
beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
  _readFromFuerBank({ [SCHALTER]: "an" });   // le comportement neuf vit sous la clé ; les témoins AUS sont en fin de fichier
});
afterEach(() => { _readFromFuerBank(null); vi.restoreAllMocks(); });

describe("① le dépôt du Mitarbeiter referme SA réclamation", () => {
  it("demandé, puis déposé par le Sakra : la carte « offen » n'est plus dans ses Anträge", async () => {
    await fordern();
    expect(await meine()).toHaveLength(1);
    await warte();
    await ablegen();
    expect(await meine(), "er hat geliefert — die Anfrage darf nicht mehr « offen » bei ihm stehen").toHaveLength(0);
  });

  it("un dépôt sur une AUTRE Baustellenbox ne referme rien", async () => {
    await fordern();
    await warte();
    await ablegen(ANDERE);
    expect(await meine()).toHaveLength(1);
  });

  it("un dépôt d'AVANT la demande ne la referme pas (la Disposition réclame en le voyant)", async () => {
    await ablegen();
    await warte();
    await fordern();
    expect(await meine()).toHaveLength(1);
  });

  it("le dépôt REFUSÉ rouvre la carte : il doit corriger", async () => {
    await fordern();
    await warte();
    await ablegen();
    const cur = await lnRepository.list();
    await lnManagementRepository.ablehnen({ key: KEY, rec: cur[KEY], grundId: "unleserlich", note: "Unterschrift fehlt",
      akteur: LNB, baustelle: "Speyer Bf", wer: MA.name, maId: MA.id });
    expect(await meine()).toHaveLength(1);
  });

  it("une relance VOULUE après le dépôt rouvre la carte (la Disposition réclame encore)", async () => {
    await fordern({ clientRequestId: "a" });
    await warte();
    await ablegen();
    expect(await meine()).toHaveLength(0);
    // la garde des 60 s (Gate Sweep ⑦) ne joue pas sur une première relance : `letzteMahnung` est vide
    await warte();
    await fordern({ clientRequestId: "b" });
    expect(await meine()).toHaveLength(1);
  });
});

describe("② la clôture éteint la cloche de la demande", () => {
  it("`erledigen` retire « Leistungsnachweis angefordert » de la cloche du Sakra", async () => {
    await fordern();
    await warte();
    expect(await glocken()).toHaveLength(1);
    await lnAnfrageRepository.erledigen({ key: BOX, grund: "hochgeladen" });
    await warte();
    expect(await glocken(), "die Anfrage ist geschlossen — die Glocke « bitte hochladen » muss weg").toHaveLength(0);
  });

  it("clore une AUTRE box ne retire rien", async () => {
    await fordern();
    await warte();
    await lnAnfrageRepository.erledigen({ key: `${TAG}|1`, grund: "hochgeladen" });
    await warte();
    expect(await glocken()).toHaveLength(1);
  });
});

describe("③ le Mitarbeiter qui a livré éteint SA cloche (sa copie, pas celle des autres)", () => {
  it("après son dépôt, « bitte hochladen » de cette box n'est plus dans sa cloche", async () => {
    const { lnAnfrageGlockeNachUpload } = await import("../../modules/ln/anfrageRepository.js");
    const ZWEI = { id: "ma-zwei", name: "Benno Feldkamp" };
    await fordern({ empfaenger: [{ id: MA.id, name: MA.name }, { id: ZWEI.id, name: ZWEI.name }] });
    await warte();
    expect(await glocken()).toHaveLength(1);
    await ablegen();
    expect(await lnAnfrageGlockeNachUpload({ key: KEY, name: MA.name })).toBe(1);
    expect(await glocken()).toHaveLength(0);
    const andere = (await notificationsRepository.list({ art: "ma", id: ZWEI.id })).filter((n) => n.typ === "ln_angefordert");
    expect(andere, "die Glocke des Kollegen gehört ihm").toHaveLength(1);
  });

  it("une clé d'une autre box, ou illisible : rien ne tombe, rien ne jette", async () => {
    const { lnAnfrageGlockeNachUpload } = await import("../../modules/ln/anfrageRepository.js");
    await fordern();
    await warte();
    expect(await lnAnfrageGlockeNachUpload({ key: ANDERE, name: MA.name })).toBe(0);
    expect(await lnAnfrageGlockeNachUpload({ key: "", name: MA.name })).toBe(0);
    expect(await glocken()).toHaveLength(1);
  });
});

describe("④ hors ligne : la clôture n'attend pas le retrait de la cloche", () => {
  it("`erledigen` rend la main alors que le retrait ne répond jamais", async () => {
    await fordern();
    await warte();
    const haengt = vi.spyOn(notificationsRepository, "zurueckziehenAlle").mockImplementation(() => new Promise(() => {}));
    try {
      const r = await Promise.race([
        lnAnfrageRepository.erledigen({ key: BOX, grund: "hochgeladen" }),
        new Promise((res) => setTimeout(() => res("haengt"), 400)),
      ]);
      expect(r).toEqual({ geaendert: 1 });
      expect(haengt).toHaveBeenCalledTimes(1);
    } finally { haengt.mockRestore(); }
  });

  it("le hook du dépôt n'attend pas la cloche (appel sans await, épinglé)", async () => {
    const { readFileSync } = await import("node:fs");
    const quelle = readFileSync(new URL("../../modules/ln/hooks.js", import.meta.url), "utf8");
    expect(quelle).toMatch(/void lnAnfrageGlockeNachUpload\(/);
    expect(quelle).not.toMatch(/await lnAnfrageGlockeNachUpload\(/);
  });
});

describe("⑤ TÉMOIN — clé AUS (défaut) : aujourd'hui, rien de plus", () => {
  for (const karte of [{}, { [SCHALTER]: "aus" }, { [SCHALTER]: "ein" }, null]) {
    it(`carte ${JSON.stringify(karte)} : la carte reste « offen » après le dépôt, aucune cloche n'est retirée`, async () => {
      _readFromFuerBank(karte);
      const { lnAnfrageGlockeNachUpload, LN_ANFRAGE_MA_ERFUELLT_SCHALTER } = await import("../../modules/ln/anfrageRepository.js").then(async (m) => ({ ...m, ...(await import("../../modules/ln/anfrageErfuellt.js")) }));
      expect(LN_ANFRAGE_MA_ERFUELLT_SCHALTER).toBe(SCHALTER);
      const retrait = vi.spyOn(notificationsRepository, "zurueckziehenAlle");
      await fordern();
      await warte();
      await ablegen();
      expect(await meine(), "AUS : comme sur la base").toHaveLength(1);
      expect(await lnAnfrageGlockeNachUpload({ key: KEY, name: MA.name })).toBe(0);
      await lnAnfrageRepository.erledigen({ key: BOX, grund: "hochgeladen" });
      await warte();
      expect(retrait).not.toHaveBeenCalled();
      expect(await glocken(), "AUS : la cloche reste, comme sur la base").toHaveLength(1);
    });
  }
});
