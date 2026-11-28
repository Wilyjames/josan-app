// ============================================================
//  URLAUB-FERIES (28.11.2026) — « Les congés ou fériés suivent les réglages
//  dans l'app. » Interrupteur `lohn:urlaub_feiertage_einstellungen_1128` (AUS).
//  Fiche : docs/schalter/lohn-urlaub-feiertage-einstellungen-1128.md.
//  Données inventées (ma-1, chantier RP-1). Horloge tenue : octobre 2027.
//
//    env -u CHROME_PATH TZ=Europe/Berlin npx vitest run src/__tests__/urlaub-land-vertrag-1128/urlaub-feiertage-einstellungen.test.js
// ============================================================
import { describe, it, expect, beforeEach, afterEach, beforeAll, afterAll, vi } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { setSchreibRechteAktuell } from "../../lib/roles.js";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { verwaltungRepository } from "../../modules/verwaltung/repository.js";
import { urlaubGenehmigtWirkung, feiertageZeitraum } from "../../modules/abwesenheit/wirkung.js";
import { deutscheFeiertage, feiertageFuerJahr, ZUSCHLAG_DEF } from "../../lib/lohn.js";
import { mitBaustellenBundesland } from "../../lib/feiertageLand.js";
import { URLAUB_FEIERTAGE_EINSTELLUNGEN_SCHALTER, URLAUB_FEIERTAGE_UNGELESEN_TEXT, urlaubFeiertageEinstellungenAn,
  urlaubFeiertageEinstellungenSetzen, urlaubFeiertageStand, _bancHausFeiertageClientSetzen, _hausFeiertageVergessen,
  HAUS_FEIERTAGE_RPC } from "../../modules/abwesenheit/urlaubFeiertageQuelle.js";

beforeAll(() => { vi.useFakeTimers({ now: new Date("2027-10-15T10:00:00.000Z"), toFake: ["Date"] }); });
afterAll(() => { vi.useRealTimers(); });

const MA = { id: "ma-1", name: "Ma Eins", sprache: "de", vertrag: "vollzeit_168" };
const B = "Baustelle RP-1";
const KAL27 = deutscheFeiertage(2027, null);                       // le calendrier de la maison, 2027
const mitListe = (liste) => mitBaustellenBundesland({ mitarbeiter: [MA], zuschlaege: { regeln: ZUSCHLAG_DEF.regeln.map((r) => ({ ...r })), feiertage: liste } }, B, "RP", "2027-01-01");
const OHNE_LOHN = mitBaustellenBundesland({ mitarbeiter: [MA] }, B, "RP", "2027-01-01");   // Teamleiter / Verwaltung : pas de state:lohnsaetze
const PLUS_ALLERHEILIGEN = mitListe([...KAL27, "2027-11-01"]);   // réglage qui AJOUTE le 01.11.2027
const OHNE_OSTERMONTAG = mitListe(KAL27.filter((d) => d !== "2027-03-29"));   // réglage qui RETIRE Ostermontag 2027
const STANDARD = mitListe([]);                                     // réglages lus, liste vide = le calendrier

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false); setVerlaufAkteur(null); setSchreibRechteAktuell(null);
});
afterEach(() => { urlaubFeiertageEinstellungenSetzen(null); schalterLeserSetzen(null); _bancHausFeiertageClientSetzen(null); _hausFeiertageVergessen(); });

const konto = async () => ((await verwaltungRepository.uebersicht()).urlaubKonto || {})[MA.id] || {};
const urlaub = (von, bis, id) => ({ id, typ: "urlaub", name: MA.name, maId: MA.id, status: "genehmigt", von, bis });
async function genehmigen(sd, von, bis, id = "U-1") {
  const msgs = [];
  const r = await urlaubGenehmigtWirkung(urlaub(von, bis, id), { data: { stammdaten: sd, weeks: [] }, akteur: "Büro", sage: (t, art) => msgs.push([t, art]) });
  return { r, msgs, k: await konto() };
}

describe("① l'interrupteur", () => {
  it("absent, « ein », illisible : AUS ; « an » : AN", () => {
    expect(urlaubFeiertageEinstellungenAn()).toBe(false);
    schalterLeserSetzen(() => ({ [URLAUB_FEIERTAGE_EINSTELLUNGEN_SCHALTER]: "ein" }));
    expect(urlaubFeiertageEinstellungenAn()).toBe(false);
    schalterLeserSetzen(() => { throw new Error("x"); });
    expect(urlaubFeiertageEinstellungenAn()).toBe(false);
    schalterLeserSetzen(() => ({ [URLAUB_FEIERTAGE_EINSTELLUNGEN_SCHALTER]: "an" }));
    expect(urlaubFeiertageEinstellungenAn()).toBe(true);
  });
  it("le stand : réglages lus / non lus", () => {
    expect(urlaubFeiertageStand(STANDARD)).toBe("einstellungen");
    expect(urlaubFeiertageStand(OHNE_LOHN)).toBe("ungelesen");
    expect(urlaubFeiertageStand(null)).toBe("ungelesen");
  });
});

describe("② réglages lus : le décompte suit Lohn › Konditionen — même source que le 1004", () => {
  for (const an of [false, true]) {
    it(`un réglage qui AJOUTE le 01.11.2027 : l'exemple RP compte 4 jours (clé ${an ? "AN" : "AUS"})`, async () => {
      urlaubFeiertageEinstellungenSetzen(an);
      expect(feiertageZeitraum(PLUS_ALLERHEILIGEN, "2027-11-01", "2027-11-05")).toEqual(["2027-11-01"]);
      const { k, msgs } = await genehmigen(PLUS_ALLERHEILIGEN, "2027-11-01", "2027-11-05");
      expect(k.genommen).toBe(4);
      expect(msgs.map((m) => m[0]).join("|")).not.toContain(URLAUB_FEIERTAGE_UNGELESEN_TEXT);
    });
    it(`un réglage qui RETIRE Ostermontag 2027 : 29.03–02.04 compte 5 jours (clé ${an ? "AN" : "AUS"})`, async () => {
      urlaubFeiertageEinstellungenSetzen(an);
      const { k } = await genehmigen(OHNE_OSTERMONTAG, "2027-03-29", "2027-04-02");
      expect(k.genommen).toBe(5);
    });
  }
  it("la source du solde = celle du 1004 (feiertageFuerJahr sur sd.zuschlaege.feiertage), jour par jour", () => {
    for (const sd of [PLUS_ALLERHEILIGEN, OHNE_OSTERMONTAG, STANDARD])
      expect(feiertageZeitraum(sd, "2027-01-01", "2027-12-31")).toEqual([...new Set(feiertageFuerJahr(sd.zuschlaege.feiertage, 2027, sd))].sort());
  });
  it("l'exemple RP sans réglage ajouté : 5 jours (le Land du chantier ne compte pas)", async () => {
    urlaubFeiertageEinstellungenSetzen(true);
    expect((await genehmigen(STANDARD, "2027-11-01", "2027-11-05")).k.genommen).toBe(5);
  });
});

describe("③ réglages NON lus et la fonction SQL ÉCHOUE (démo, refus, panne) : jamais Hessen en silence", () => {
  it("AUS (aujourd'hui) : calendrier codé, 5 jours, AUCUN mot sur les fériés — résultat à l'octet", async () => {
    urlaubFeiertageEinstellungenSetzen(false);
    const { r, k, msgs } = await genehmigen(OHNE_LOHN, "2027-11-01", "2027-11-05");
    expect(k.genommen).toBe(5);
    expect(Object.keys(r).sort()).toEqual(["ok", "schichten", "schonGedeckt", "tage"]);
    expect(msgs.map((m) => m[0]).join("|")).not.toContain(URLAUB_FEIERTAGE_UNGELESEN_TEXT);
  });
  it("AN : même décompte (5 jours), mais il est DIT — avertissement et feiertageUngelesen", async () => {
    urlaubFeiertageEinstellungenSetzen(true);
    const { r, k, msgs } = await genehmigen(OHNE_LOHN, "2027-11-01", "2027-11-05");
    expect(k.genommen).toBe(5);
    expect(r.feiertageUngelesen).toBe(true);
    expect(msgs).toContainEqual([`⚠ ${URLAUB_FEIERTAGE_UNGELESEN_TEXT}`, "warn"]);
  });
  it("AN, réglages lus : pas d'avertissement, pas de champ neuf", async () => {
    urlaubFeiertageEinstellungenSetzen(true);
    const { r } = await genehmigen(STANDARD, "2027-11-01", "2027-11-05");
    expect(r).not.toHaveProperty("feiertageUngelesen");
  });
});

describe("④ un congé déjà décompté ne bouge pas quand le réglage change ensuite", () => {
  it("genommen et tageListe figés à la réservation ; la même demande ne se recompte pas", async () => {
    urlaubFeiertageEinstellungenSetzen(true);
    await genehmigen(STANDARD, "2027-11-01", "2027-11-05");
    const vor = await konto();
    const { k } = await genehmigen(PLUS_ALLERHEILIGEN, "2027-11-01", "2027-11-05");   // réglage changé, même Antrag
    expect(k.genommen).toBe(vor.genommen);
    expect(k.gebuchteAntraege["U-1"]).toEqual(vor.gebuchteAntraege["U-1"]);
  });
});

describe("⑤ AN, réglages non lus : l'avertissement ne sonne qu'au décompte réel", () => {
  it("second clic sur la même demande : pas de second avertissement", async () => {
    urlaubFeiertageEinstellungenSetzen(true);
    await genehmigen(OHNE_LOHN, "2027-11-01", "2027-11-05");
    const { r, msgs } = await genehmigen(OHNE_LOHN, "2027-11-01", "2027-11-05");
    expect(r).not.toHaveProperty("feiertageUngelesen");
    expect(msgs.map((m) => m[0]).join("|")).not.toContain(URLAUB_FEIERTAGE_UNGELESEN_TEXT);
  });
});

/** Un client simulé : rend `liste` (ou une erreur), et compte les appels. */
const client = (antwort) => { const rufe = []; return { rufe, rpc: async (name, args) => { rufe.push([name, args]); return antwort; } }; };

describe("⑥ Teamleiter / Verwaltung sans state:lohnsaetze : la liste des réglages par urlaub_hausfeiertage_lesen", () => {
  it("AN : le réglage ajoute le 01.11 → l'exemple RP compte 4 jours, sans avertissement", async () => {
    urlaubFeiertageEinstellungenSetzen(true);
    const c = client({ data: [...KAL27, "2027-11-01"], error: null }); _bancHausFeiertageClientSetzen(c);
    const { r, k, msgs } = await genehmigen(OHNE_LOHN, "2027-11-01", "2027-11-05");
    expect(k.genommen).toBe(4);
    expect(k.gebuchteAntraege["U-1"].tageListe).toEqual(["2027-11-02", "2027-11-03", "2027-11-04", "2027-11-05"]);
    expect(c.rufe).toEqual([[HAUS_FEIERTAGE_RPC, {}]]);
    expect(r).not.toHaveProperty("feiertageUngelesen");
    expect(msgs.map((m) => m[0]).join("|")).not.toContain(URLAUB_FEIERTAGE_UNGELESEN_TEXT);
  });
  it("AN : le réglage retire Ostermontag → 29.03–02.04 compte 5 jours", async () => {
    urlaubFeiertageEinstellungenSetzen(true);
    _bancHausFeiertageClientSetzen(client({ data: KAL27.filter((d) => d !== "2027-03-29"), error: null }));
    expect((await genehmigen(OHNE_LOHN, "2027-03-29", "2027-04-02")).k.genommen).toBe(5);
  });
  it("AN : la fonction refuse (42501) → calendrier codé, 5 jours, DIT ; une lecture réussie d'avant ne sert pas", async () => {
    urlaubFeiertageEinstellungenSetzen(true);
    _bancHausFeiertageClientSetzen(client({ data: [...KAL27, "2027-11-01"], error: null }));
    expect(await genehmigen(OHNE_LOHN, "2027-03-01", "2027-03-01", "U-0")).toBeTruthy();   // une lecture réussie
    _bancHausFeiertageClientSetzen(client({ data: null, error: { code: "42501" } }));
    const { r, k, msgs } = await genehmigen(OHNE_LOHN, "2027-11-01", "2027-11-05");
    expect(k.gebuchteAntraege["U-1"].tage).toBe(5);
    expect(r.feiertageUngelesen).toBe(true);
    expect(msgs).toContainEqual([`⚠ ${URLAUB_FEIERTAGE_UNGELESEN_TEXT}`, "warn"]);
  });
  it("AUS : aucun appel, 5 jours, comme aujourd'hui", async () => {
    urlaubFeiertageEinstellungenSetzen(false);
    const c = client({ data: [...KAL27, "2027-11-01"], error: null }); _bancHausFeiertageClientSetzen(c);
    expect((await genehmigen(OHNE_LOHN, "2027-11-01", "2027-11-05")).k.genommen).toBe(5);
    expect(c.rufe).toEqual([]);
    expect(feiertageZeitraum(OHNE_LOHN, "2027-11-01", "2027-11-05")).toEqual([]);
  });
  it("réglages lus (Lohn) : aucun appel — state:lohnsaetze fait foi", async () => {
    urlaubFeiertageEinstellungenSetzen(true);
    const c = client({ data: [], error: null }); _bancHausFeiertageClientSetzen(c);
    expect((await genehmigen(PLUS_ALLERHEILIGEN, "2027-11-01", "2027-11-05")).k.genommen).toBe(4);
    expect(c.rufe).toEqual([]);
  });
  it("après une lecture réussie, les écrans (feiertageZeitraum) voient la même liste sous AN, le calendrier sous AUS", async () => {
    urlaubFeiertageEinstellungenSetzen(true);
    _bancHausFeiertageClientSetzen(client({ data: [...KAL27, "2027-11-01"], error: null }));
    await genehmigen(OHNE_LOHN, "2027-11-01", "2027-11-05");
    expect(feiertageZeitraum(OHNE_LOHN, "2027-11-01", "2027-11-05")).toEqual(["2027-11-01"]);
    urlaubFeiertageEinstellungenSetzen(false);
    expect(feiertageZeitraum(OHNE_LOHN, "2027-11-01", "2027-11-05")).toEqual([]);
  });
});
