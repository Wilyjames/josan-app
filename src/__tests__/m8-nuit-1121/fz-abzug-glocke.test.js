// ============================================================
//  NUIT 21.11.2026 (M8.fuhrpark, n°91, OUI de M3) — FUHRPARK → LOHNABZUG : LA CLOCHE « Lohnabzug prüfen » MORTE,
//  ET LES GESTES QUI ATTENDENT LEURS CLOCHES.
//
//  (a) abzugZurueckziehen : le Fuhrpark retire sa proposition avant la décision du Lohn. La cloche du Lohn
//      (`fp-lohnabzug:<id>`, « … erst deine Bestätigung zieht ab ») n'était PAS retirée : la Lohnbuchhaltung
//      gardait une cloche pour une proposition qui n'existe plus. Retrait SOUS CLÉ NEUVE (AUS = hier).
//  (b) abzugVorschlagen / abzugZurueckziehen ATTENDAIENT leurs cloches : une cloche muette figeait le geste
//      du Fuhrpark-Manager après l'écriture. Règle du train n°1 : tâche de fond, file ordonnée, borne.
//  Aucun chiffre de paie n'est touché : ce banc ne regarde que les cloches. Magasin en mémoire. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

const karte = {};
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => karte[d] === "an" }));

import { MEM, setDemo, sSet, sGet } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { _resetDemo, notificationsRepository } from "../../modules/notifications/repository.js";
import { fuhrparkRepository } from "../../modules/fuhrpark/repository.js";
import * as TUER from "../../modules/fuhrpark/abzugTuer.js";
import { BUSSGELD_ABZUG_SCHALTER } from "../../modules/fuhrpark/bussgeld.js";

const { fuhrparkAbzugTuer } = TUER;
const WEG = "fuhrpark:abzug_glocke_zurueck_1121";
const ruhe = () => (TUER._fpAbzugGlockenRuhe ? TUER._fpAbzugGlockenRuhe() : Promise.resolve());
const FZ = { id: "fz-1", kennzeichen: "SP-JO 1", typ: "auto", status: "aktiv" };
const A = { id: "ma-a", name: "Fahrer A" };
const lohnGlocken = async () => (await notificationsRepository.list({ art: "dispo", drole: "lohn" })).filter((n) => n.typ === "fuhrpark_lohnabzug");
const maGlocken = async () => (await notificationsRepository.list({ art: "ma", id: A.id })).filter((n) => n.typ === "fuhrpark_lohnabzug");
async function vorschlag() {
  const e = await fuhrparkRepository.ereignisSpeichern({ fahrzeugId: FZ.id, typ: "bussgeld", datum: "2026-11-03", uhrzeit: "10:00",
    beschreibung: "Probe", kosten: 7, dateiId: "file-bescheid", fname: "bescheid.pdf", fahrerMaId: A.id, fahrerName: A.name, fahrerQuelle: "protokoll", wer: "Büro" });
  await fuhrparkAbzugTuer.abzugVorschlagen({ ereignisId: e.id, betrag: 7, monat: "2026-11", bearbeiter: "Büro" }); await ruhe();
  return e;
}
const status = async (id) => (await sGet("state:fuhrpark", {})).ereignisse.find((x) => x.id === id).abzug.status;

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  for (const k of Object.keys(karte)) delete karte[k];
  karte[BUSSGELD_ABZUG_SCHALTER] = "an";
  setDemo(true); _resetDemo();
  setVerlaufAkteur({ name: "Büro", rolle: "Fuhrpark" });
  await sSet("state:fuhrpark", { fahrzeuge: [FZ], zuordnungen: [], protokolle: [], ereignisse: [], kfzKosten: [], versicherungen: [], einstellungen: {} });
});
afterEach(() => { vi.restoreAllMocks(); });

describe("NUIT 21.11 · Fuhrpark → Lohnabzug (a) — la proposition retirée emporte la cloche du Lohn (sous clé)", () => {
  it("témoin : la proposition sonne chez le Lohn et chez le salarié", async () => {
    await vorschlag();
    const l = await lohnGlocken(); expect(l).toHaveLength(1); expect(l[0].id).toMatch(/^fp-lohnabzug:fpa-/); expect(l[0].titel).toMatch(/^Lohnabzug prüfen: /);
    expect(await maGlocken()).toHaveLength(1);
  });
  it("clé ALLUMÉE : le Fuhrpark retire sa proposition → plus de cloche « Lohnabzug prüfen » chez le Lohn ; le salarié lit « Lohnabzug zurückgezogen »", async () => {
    karte[WEG] = "an";
    const e = await vorschlag();
    await fuhrparkAbzugTuer.abzugZurueckziehen({ ereignisId: e.id, grund: "Halter ermittelt", bearbeiter: "Büro" }); await ruhe();
    expect(await status(e.id)).toBe("zurueckgezogen");
    expect(await lohnGlocken()).toEqual([]);
    const m = await maGlocken(); expect(m).toHaveLength(1); expect(m[0].titel).toBe("Lohnabzug zurückgezogen");
  });
  for (const [nom, wert] of [["clé absente", undefined], ['""', ""], ['"aus"', "aus"], ['"ein"', "ein"], ["true", true], ['"AN"', "AN"]])
    it(`témoin des cartes — ${nom} : éteint, la cloche du Lohn reste (l'app d'hier)`, async () => {
      if (wert !== undefined) karte[WEG] = wert;
      const e = await vorschlag();
      await fuhrparkAbzugTuer.abzugZurueckziehen({ ereignisId: e.id, grund: "Halter ermittelt", bearbeiter: "Büro" }); await ruhe();
      expect(await status(e.id)).toBe("zurueckgezogen");
      expect(await lohnGlocken()).toHaveLength(1);
    });
  it("la clé du lot porte bien ce nom, et le module l'exporte", () => { expect(TUER.FP_ABZUG_GLOCKE_ZURUECK_SCHALTER).toBe(WEG); });
});

describe("NUIT 21.11 · Fuhrpark → Lohnabzug (b) — aucun geste n'attend sa cloche", () => {
  const rennen = (p) => Promise.race([p.then(() => "rendu", (e) => "levé: " + e.message), new Promise((r) => setTimeout(() => r("figé"), 1500))]);
  it("porte MUETTE (sende ne répond jamais) : abzugVorschlagen rend la main, la proposition est écrite", async () => {
    vi.spyOn(notificationsRepository, "sende").mockImplementation(() => new Promise(() => {}));
    const e = await fuhrparkRepository.ereignisSpeichern({ fahrzeugId: FZ.id, typ: "bussgeld", datum: "2026-11-03", uhrzeit: "10:00",
      beschreibung: "Probe", kosten: 7, dateiId: "file-bescheid", fname: "bescheid.pdf", fahrerMaId: A.id, fahrerName: A.name, fahrerQuelle: "protokoll", wer: "Büro" });
    expect(await rennen(fuhrparkAbzugTuer.abzugVorschlagen({ ereignisId: e.id, betrag: 7, monat: "2026-11" }))).toBe("rendu");
    expect(await status(e.id)).toBe("vorgeschlagen");
  }, 20000);
  it("porte MUETTE : abzugZurueckziehen rend la main, le retrait est écrit", async () => {
    karte[WEG] = "an";
    const e = await vorschlag();
    vi.spyOn(notificationsRepository, "sende").mockImplementation(() => new Promise(() => {}));
    vi.spyOn(notificationsRepository, "zurueckziehen").mockImplementation(() => new Promise(() => {}));
    expect(await rennen(fuhrparkAbzugTuer.abzugZurueckziehen({ ereignisId: e.id, grund: "Halter ermittelt" }))).toBe("rendu");
    expect(await status(e.id)).toBe("zurueckgezogen");
  }, 20000);
  it("porte qui LÈVE : les deux gestes réussissent (comme hier, l'erreur de cloche est avalée)", async () => {
    karte[WEG] = "an";
    vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.spyOn(notificationsRepository, "sende").mockImplementation(async () => { throw new Error("42501"); });
    vi.spyOn(notificationsRepository, "zurueckziehen").mockImplementation(async () => { throw new Error("42501"); });
    const e = await vorschlag();
    expect(await status(e.id)).toBe("vorgeschlagen");
    expect(await rennen(fuhrparkAbzugTuer.abzugZurueckziehen({ ereignisId: e.id, grund: "Halter ermittelt" }))).toBe("rendu");
    expect(await status(e.id)).toBe("zurueckgezogen");
  }, 20000);
  it("l'ordre est gardé : la cloche du Lohn part AVANT celle du salarié, le retrait AVANT « zurückgezogen »", async () => {
    karte[WEG] = "an";
    const folge = [];
    const sende = notificationsRepository.sende.bind(notificationsRepository), weg = notificationsRepository.zurueckziehen.bind(notificationsRepository);
    vi.spyOn(notificationsRepository, "sende").mockImplementation(async (n) => { await new Promise((r) => setTimeout(r, n.an === "dispo:lohn" ? 30 : 0)); folge.push("sende " + n.an.split(":")[0] + " " + n.titel.split(":")[0]); return sende(n); });
    vi.spyOn(notificationsRepository, "zurueckziehen").mockImplementation(async (id) => { await new Promise((r) => setTimeout(r, 30)); folge.push("weg " + String(id).split(":")[0]); return weg(id); });
    const e = await vorschlag();
    await fuhrparkAbzugTuer.abzugZurueckziehen({ ereignisId: e.id, grund: "Halter ermittelt" }); await ruhe();
    expect(folge).toEqual(["sende dispo Lohnabzug prüfen", "sende ma Bußgeld", "weg fp-lohnabzug", "sende ma Lohnabzug zurückgezogen"]);
  }, 20000);
  it("condition CTRL — un ENVOI lent (plus long que la borne de la file) puis le RETRAIT : la cloche du Lohn ne reste pas", async () => {
    karte[WEG] = "an";
    const echt = notificationsRepository.sende.bind(notificationsRepository), spaet = [];
    vi.spyOn(notificationsRepository, "sende").mockImplementation((n) => { if (n.an !== "dispo:lohn") return echt(n); const p = new Promise((r) => setTimeout(r, TUER.FP_ABZUG_GLOCKE_FRIST_MS + 500)).then(() => echt(n)); spaet.push(p); return p; });
    const e = await vorschlag();
    await fuhrparkAbzugTuer.abzugZurueckziehen({ ereignisId: e.id, grund: "Halter ermittelt" }); await ruhe();
    await Promise.allSettled(spaet); await new Promise((r) => setTimeout(r, 200)); await ruhe();
    expect(await lohnGlocken()).toEqual([]);
  }, 60000);
});
