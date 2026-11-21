// ============================================================
//  NUIT 21.11.2026 · M8.fuhrpark · n°142 (VIVANT, réparti par M6 ojns) — FUHRPARK meldeZuordnung : LA CLOCHE CONTRAIRE RESTE.
//
//  meldeZuordnung prévient le nouveau conducteur (`fz-zuordnung:<F>:<MA>`, « Fahrzeug zugeordnet ») et l'ancien
//  (`fz-entzug:<F>:<MA>`, « Fahrzeug nicht mehr zugeordnet »). Rien ne retire la cloche CONTRAIRE de la même paire :
//  après M1 → M2, M1 lit à la fois « zugeordnet » et « nicht mehr zugeordnet » ; rendu à M1, il lit encore « entzogen ».
//  Sous la clé NEUVE fuhrpark:glocke_gegenteil_zurueck_1121 (AUS = la prod) : la cloche contraire de la paire se retire,
//  en tâche de fond (le geste n'attend pas). Une période BORNÉE (historique) ne retire rien : elle ne change pas le
//  conducteur courant. Monde « tables » simulé (une ligne par destinataire et par id). DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";

const welt = vi.hoisted(() => ({ zeilen: [], log: [], haengt: false }));
vi.mock("../../modules/notifications/repository.js", () => ({
  notificationsRepository: {
    sende: async (n) => { welt.log.push(["sende", n.an, n.id]); welt.zeilen = welt.zeilen.filter((z) => !(z.an === n.an && z.id === n.id)); welt.zeilen.push({ ...n }); return n; },
    zurueckziehenAlle: (ids) => { welt.log.push(["weg", ...ids]); if (welt.haengt) return new Promise(() => {});
      const vor = welt.zeilen.length; welt.zeilen = welt.zeilen.filter((z) => !ids.includes(z.id)); return Promise.resolve({ entfernt: vor - welt.zeilen.length }); },
    zurueckziehen: async () => ({ entfernt: 0 }),
  },
}));
const { MEM, setDemo, sSet } = await import("../../lib/storage.js");
const { _readFromFuerBank } = await import("../../data/backendFlag.js");
const R = await import("../../modules/fuhrpark/repository.js");
const { fuhrparkRepository: repo, FUHRPARK_KEY } = R;

const CLE = "fuhrpark:glocke_gegenteil_zurueck_1121";
const SCHEIN = { nummer: "P-NUIT-FS-2", klasse: "B", gueltigBis: "2030-12-31" };
const ETAT = () => ({ fahrzeuge: [{ id: "F1", kennzeichen: "B-NT-2", typ: "auto", status: "verfuegbar", name: "Nuit-Bus", tuevBis: "2030-01-01", mitarbeiterId: null }],
  zuordnungen: [], einstellungen: { verbrauchAuto: 7.5, verbrauchBus: 12.5 }, ereignisse: [], kfzKosten: [], versicherungen: [],
  fuehrerscheine: { M1: SCHEIN, M2: SCHEIN }, protokolle: [], dokumente: [], fahrzeugAnfragen: [] });
const ruhe = async () => { for (let i = 0; i < 20; i++) await new Promise((r) => setTimeout(r, 0)); };
const bei = (ma) => welt.zeilen.filter((z) => z.an === "ma:" + ma).map((z) => z.id).sort();
const zu = (ma) => repo.zuordnen({ fahrzeugId: "F1", mitarbeiterId: ma, mitarbeiterName: "Nuit-" + ma, akteur: "Nuit-Chef" });

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); await sSet(FUHRPARK_KEY, ETAT());
  welt.zeilen = []; welt.log = []; welt.haengt = false; _readFromFuerBank(null);
});

describe("NUIT 21.11 · n°142 — la cloche contraire de la même paire Fahrzeug/MA se retire", () => {
  it("la clé : son nom ; lue « an » seulement (témoin des cartes)", () => {
    expect(R.FZ_GLOCKE_GEGENTEIL_SCHALTER).toBe(CLE);
    for (const k of [null, {}, { [CLE]: "" }, { [CLE]: "aus" }, { [CLE]: "ein" }, { [CLE]: true }, { [CLE]: "AN" }]) { _readFromFuerBank(k); expect(R.fzGlockeGegenteilAn(), JSON.stringify(k)).toBe(false); }
    _readFromFuerBank({ [CLE]: "an" }); expect(R.fzGlockeGegenteilAn()).toBe(true);
  });

  it("clé ALLUMÉE · M1 → M2 → M1 : chacun ne lit que la cloche VRAIE de la paire", async () => {
    _readFromFuerBank({ [CLE]: "an" });
    await zu("M1"); await ruhe();
    expect(bei("M1")).toEqual(["fz-zuordnung:F1:M1"]);
    await zu("M2"); await ruhe();
    expect(bei("M1"), "M1 a rendu la voiture : plus de « zugeordnet »").toEqual(["fz-entzug:F1:M1"]);
    expect(bei("M2")).toEqual(["fz-zuordnung:F1:M2"]);
    await zu("M1"); await ruhe();
    expect(bei("M1"), "rendue à M1 : plus de « entzogen »").toEqual(["fz-zuordnung:F1:M1"]);
    expect(bei("M2")).toEqual(["fz-entzug:F1:M2"]);
  });

  it("clé ALLUMÉE · une période BORNÉE (historique) ne retire pas la cloche « entzogen » du conducteur courant", async () => {
    _readFromFuerBank({ [CLE]: "an" });
    await zu("M1"); await zu("M2"); await ruhe();
    await repo.zuordnungPeriodeSpeichern({ fahrzeugId: "F1", mitarbeiterId: "M1", mitarbeiterName: "Nuit-M1", von: "2026-01-05", bis: "2026-01-09", akteur: "Nuit-Chef", grund: "Nachtrag Januar" }); await ruhe();
    expect(bei("M1")).toContain("fz-entzug:F1:M1");
  });

  it("clé ALLUMÉE · le geste n'attend pas ses cloches : un retrait qui pend ne bloque pas la Zuordnung", async () => {
    _readFromFuerBank({ [CLE]: "an" });
    await zu("M1"); welt.haengt = true;
    const r = await Promise.race([zu("M2").then(() => "fertig"), new Promise((res) => setTimeout(() => res("haengt"), 300))]);
    expect(r).toBe("fertig");
  });

  for (const [nom, karte] of [["carte absente", null], ['"ein"', { [CLE]: "ein" }], ['"AN"', { [CLE]: "AN" }]])
    it(`témoin — clé éteinte (${nom}) : la prod — aucun retrait, M1 garde les deux cloches contraires`, async () => {
      _readFromFuerBank(karte);
      await zu("M1"); await zu("M2"); await ruhe();
      expect(welt.log.filter((l) => l[0] === "weg")).toEqual([]);
      expect(bei("M1")).toEqual(["fz-entzug:F1:M1", "fz-zuordnung:F1:M1"]);
      expect(welt.log).toEqual([["sende", "ma:M1", "fz-zuordnung:F1:M1"], ["sende", "ma:M2", "fz-zuordnung:F1:M2"], ["sende", "ma:M1", "fz-entzug:F1:M1"]]);
    });
});
