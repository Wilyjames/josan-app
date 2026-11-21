// ============================================================
//  NUIT 21.11.2026 · M8.fuhrpark · n°160 (VIVANT en prod, notifications = tables ; constat ASM 3h1o) —
//  LA CLOCHE « Fahrzeug-Anfrage » DU FUHRPARK N'EST JAMAIS RETIRÉE À LA RÉPONSE.
//
//  fahrzeugAnfrageStellen pose chez dispo:fuhrpark la cloche `fz-anfrage:<id>` ; la réponse (fahrzeugAnfrageErledigen, ou la
//  clôture par suppression du véhicule) part chez ma:<maId> sous le MÊME id, et rien ne retire celle du Fuhrpark. En tables
//  (une ligne par destinataire et par id) elle reste ouverte pour toujours. Piège : un retrait Dispo vise l'id chez TOUS
//  les destinataires (notify/index.ts:350-360) — retirer `fz-anfrage:<id>` éteindrait aussi la réponse si elle gardait cet id.
//  Sous la clé NEUVE fuhrpark:anfrage_glocke_weg_1121 (AUS = la prod) : retrait de `fz-anfrage:<id>` en tâche de fond, PUIS la
//  réponse sous un id propre `fz-anfrage-antwort:<id>`. Le geste n'attend pas ses cloches. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";

const welt = vi.hoisted(() => ({ zeilen: [], log: [], haengt: false, scheitert: false }));
vi.mock("../../modules/notifications/repository.js", () => ({
  notificationsRepository: {
    // le monde « tables » : une ligne par (an, id) ; renvoyer le même (an, id) la remplace
    sende: async (n) => { welt.log.push(["sende", n.an, n.id]); welt.zeilen = welt.zeilen.filter((z) => !(z.an === n.an && z.id === n.id)); welt.zeilen.push({ ...n }); return n; },
    // un retrait vise l'id chez TOUS les destinataires (droit Dispo)
    zurueckziehenAlle: (ids) => { welt.log.push(["weg", ...ids]);
      if (welt.haengt) return new Promise(() => {});
      if (welt.scheitert) return Promise.reject(new Error("Netz weg"));
      const vor = welt.zeilen.length; welt.zeilen = welt.zeilen.filter((z) => !ids.includes(z.id)); return Promise.resolve({ entfernt: vor - welt.zeilen.length }); },
    zurueckziehen: async () => ({ entfernt: 0 }),
  },
}));
const { MEM, setDemo, sSet } = await import("../../lib/storage.js");
const { _readFromFuerBank } = await import("../../data/backendFlag.js");
const R = await import("../../modules/fuhrpark/repository.js");
const { fuhrparkRepository: repo, FUHRPARK_KEY } = R;

const CLE = "fuhrpark:anfrage_glocke_weg_1121";
const SCHEIN = { nummer: "P-NUIT-FS-1", klasse: "B", gueltigBis: "2030-12-31" };
const ETAT = () => ({ fahrzeuge: [{ id: "F1", kennzeichen: "B-NT-1", typ: "auto", status: "verfuegbar", name: "Nuit-Caddy", tuevBis: "2030-01-01", mitarbeiterId: null }],
  zuordnungen: [], einstellungen: { verbrauchAuto: 7.5, verbrauchBus: 12.5 }, ereignisse: [], kfzKosten: [], versicherungen: [],
  fuehrerscheine: { M1: SCHEIN }, protokolle: [], dokumente: [], fahrzeugAnfragen: [] });
const ruhe = async () => { for (let i = 0; i < 20; i++) await new Promise((r) => setTimeout(r, 0)); };
const bei = (an) => welt.zeilen.filter((z) => z.an === an).map((z) => z.id);
const stellen = (x = {}) => repo.fahrzeugAnfrageStellen({ maId: "M1", maName: "Nuit-MA", grund: "Baustelle Nord ohne Anbindung", ...x });

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); await sSet(FUHRPARK_KEY, ETAT());
  welt.zeilen = []; welt.log = []; welt.haengt = false; welt.scheitert = false; _readFromFuerBank(null);
});

describe("NUIT 21.11 · n°160 — la cloche « Fahrzeug-Anfrage » du Fuhrpark se retire à la réponse", () => {
  it("la clé : son nom ; lue « an » seulement (témoin des cartes)", () => {
    expect(R.FZ_ANFRAGE_GLOCKE_WEG_SCHALTER).toBe(CLE);
    for (const k of [null, {}, { [CLE]: "" }, { [CLE]: "aus" }, { [CLE]: "ein" }, { [CLE]: true }, { [CLE]: "AN" }]) { _readFromFuerBank(k); expect(R.fzAnfrageGlockeWegAn(), JSON.stringify(k)).toBe(false); }
    _readFromFuerBank({ [CLE]: "an" }); expect(R.fzAnfrageGlockeWegAn()).toBe(true);
  });

  it("clé ALLUMÉE · réponse : le Fuhrpark n'a plus la cloche ; le MA a « beantwortet » sous un id propre ; retrait AVANT l'envoi", async () => {
    _readFromFuerBank({ [CLE]: "an" });
    const a = await stellen(); await ruhe();
    expect(bei("dispo:fuhrpark")).toEqual(["fz-anfrage:" + a.id]);
    await repo.fahrzeugAnfrageErledigen({ id: a.id, antwort: "B-NT-1 ab Montag" }); await ruhe();
    expect(bei("dispo:fuhrpark")).toEqual([]);
    expect(bei("ma:M1")).toEqual(["fz-anfrage-antwort:" + a.id]);
    expect(welt.zeilen.find((z) => z.an === "ma:M1")).toMatchObject({ titel: "Fahrzeug-Anfrage beantwortet", text: "B-NT-1 ab Montag", typ: "fz_anfrage" });
    const iWeg = welt.log.findIndex((l) => l[0] === "weg"), iAntwort = welt.log.findIndex((l) => l[1] === "ma:M1");
    expect(welt.log[iWeg]).toEqual(["weg", "fz-anfrage:" + a.id]); expect(iWeg).toBeLessThan(iAntwort);
  });

  it("clé ALLUMÉE · la même réponse reposée : rien ne bouge (ni retrait, ni seconde cloche)", async () => {
    _readFromFuerBank({ [CLE]: "an" });
    const a = await stellen(); await repo.fahrzeugAnfrageErledigen({ id: a.id, antwort: "ok" }); await ruhe();
    const n = welt.log.length;
    await repo.fahrzeugAnfrageErledigen({ id: a.id, antwort: "ok" }); await ruhe();
    expect(welt.log.length).toBe(n);
  });

  it("clé ALLUMÉE · suppression du véhicule : la demande ouverte se ferme, la cloche du Fuhrpark part, le MA est prévenu", async () => {
    _readFromFuerBank({ [CLE]: "an" });
    const a = await stellen({ fahrzeugId: "F1" }); await ruhe();
    await repo.loeschen("F1", "Nuit-Chef", { grund: "verkauft" }); await ruhe();
    expect(bei("dispo:fuhrpark")).toEqual([]);
    expect(bei("ma:M1")).toEqual(["fz-anfrage-antwort:" + a.id]);
  });

  it("clé ALLUMÉE · le geste n'attend pas ses cloches : un retrait qui pend ne bloque pas la réponse ; un retrait en échec n'empêche pas la cloche du MA", async () => {
    _readFromFuerBank({ [CLE]: "an" });
    const a = await stellen(); welt.haengt = true;
    const fertig = await Promise.race([repo.fahrzeugAnfrageErledigen({ id: a.id, antwort: "ja" }).then(() => "fertig"), new Promise((r) => setTimeout(() => r("haengt"), 200))]);
    expect(fertig).toBe("fertig");
    const b = await stellen({ clientRequestId: "zwei" }); welt.haengt = false; welt.scheitert = true;
    await expect(repo.fahrzeugAnfrageErledigen({ id: b.id, antwort: "nein" })).resolves.toMatchObject({ status: "erledigt" }); await ruhe();
    expect(bei("ma:M1")).toContain("fz-anfrage-antwort:" + b.id);
  });

  for (const [nom, karte] of [["carte absente", null], ['"ein"', { [CLE]: "ein" }], ['"AN"', { [CLE]: "AN" }]])
    it(`témoin — clé éteinte (${nom}) : la prod — aucune retrait, la réponse garde l'id fz-anfrage:<id>, la cloche du Fuhrpark reste`, async () => {
      _readFromFuerBank(karte);
      const a = await stellen({ fahrzeugId: "F1" }); await repo.fahrzeugAnfrageErledigen({ id: a.id, antwort: "ok" }); await ruhe();
      expect(welt.log.filter((l) => l[0] === "weg")).toEqual([]);
      expect(bei("ma:M1")).toEqual(["fz-anfrage:" + a.id]);
      expect(bei("dispo:fuhrpark")).toEqual(["fz-anfrage:" + a.id]);
      expect(welt.log).toEqual([["sende", "dispo:fuhrpark", "fz-anfrage:" + a.id], ["sende", "ma:M1", "fz-anfrage:" + a.id]]);
    });
});
