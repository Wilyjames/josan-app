// JUMEAU-3 (25.12.2026) : le retour d'un Blatt vorbereitet va au Papierkorb (la base refuse « archiviert » à qui n'a que « dateien »), le retour d'un rangement rend l'état d'avant, et un refus de droit se dit comme tel. Données inventées.
import { beforeEach, describe, expect, it, vi } from "vitest";
const { M } = vi.hoisted(() => ({ M: { kv: {}, weg: [], spur: [] } }));
vi.mock("../../storage.js", async (orig) => { const o = await orig(), klon = (x) => (x == null ? x : structuredClone(x)); return { ...o, sGet: async (k, d) => klon(k in M.kv ? M.kv[k] : d), sSet: async (k, v) => { M.kv[k] = klon(v); return true; }, sEntfernen: async (k, ids) => { M.weg.push(...ids); M.kv[k] = M.kv[k].filter((d) => !ids.includes(d.id)); return { ok: true, entfernt: ids }; }, seriellesRepository: (_k, roh) => roh }; });
vi.mock("../../verlauf.js", async (orig) => ({ ...(await orig()), logEreignis: async (e) => { M.spur.push(e); } }));
import { dokumentRueckweg as R } from "../rueckweg1224.js";
import { D_ZUORDNUNG, normDokument, Z_ZU_ERGAENZEN, Z_ZURUECK } from "../objekt.js";
import { ergebnisRein } from "../../zwilling/loesen/ausfuehren.js";
import { LOESUNGEN } from "../../zwilling/loesen/u-nachweise.js";
const DOK = "state:dokumente", AM = "2026-12-25T08:00:00.000Z", dok = (x) => normDokument({ id: "d1", vorlage: "LNW-FWD", version: 1, erstelltAm: AM, geaendertAm: AM, zustand: Z_ZU_ERGAENZEN, felder: {}, tabellen: {}, verlauf: [], ...x });
beforeEach(() => { M.kv = {}; M.weg = []; M.spur = []; });
describe("le Blatt vorbereitet repart au Papierkorb", () => {
  it("intouché : retiré par la porte qui garde la fiche, avec sa trace", async () => { M.kv[DOK] = [dok(), dok({ id: "d2" })]; await R.unberuehrtesInDenPapierkorb({ id: "d1", am: AM, akteur: "A", grund: "g" }); expect(M.weg).toEqual(["d1"]); expect(M.kv[DOK].map((d) => d.id)).toEqual(["d2"]); expect(M.spur).toHaveLength(1); });
  it("touché depuis, d'un autre moment, ou suivi d'une version : rien ne bouge", async () => {
    for (const l of [[dok({ geaendertAm: "2026-12-25T09:00:00.000Z" })], [dok({ zustand: Z_ZURUECK })], [dok(), dok({ id: "d9", vorgaenger: "d1" })]]) { M.kv[DOK] = l; await expect(R.unberuehrtesInDenPapierkorb({ id: "d1", am: AM, grund: "g" })).rejects.toThrow(); }
    M.kv[DOK] = [dok()]; await expect(R.unberuehrtesInDenPapierkorb({ id: "d1", am: "2026-01-01T00:00:00.000Z", grund: "g" })).rejects.toThrow(); expect(M.weg).toEqual([]);
  });
});
describe("le rangement repart", () => {
  const zu = (x) => dok({ zustand: Z_ZURUECK, baustelle: "21.12-27.12.26|3", geaendertAm: AM, entscheidungen: [{ art: D_ZUORDNUNG, am: AM, von: "A", version: 1, grund: "g", vorher: { baustelle: null, zeitraum: null, sids: null, kunde: "K" }, nachher: { baustelle: "21.12-27.12.26|3" } }], ...x });
  it("la Baustelle vide d'avant revient, la décision reste dans l'histoire", async () => { M.kv[DOK] = [zu()]; await R.zuordnungZuruecknehmen({ id: "d1", am: AM, akteur: "B", grund: "g" }); const d = M.kv[DOK][0]; expect(d.baustelle).toBeNull(); expect(d.zeitraum).toBeNull(); expect(d.entscheidungen).toHaveLength(2); });
  it("une main plus récente n'est pas écrasée", async () => { M.kv[DOK] = [zu({ geaendertAm: "2026-12-25T09:00:00.000Z" })]; await expect(R.zuordnungZuruecknehmen({ id: "d1", am: AM, grund: "g" })).rejects.toThrow(); expect(M.kv[DOK][0].baustelle).toBe("21.12-27.12.26|3"); });
});
describe("ce que la personne lit", () => {
  const lies = (t) => ergebnisRein({ getan: [], nicht: [["a", t]] }, [{ id: "a" }]).nicht[0][1];
  it("un refus de droit n'est pas « gleichzeitig geändert »", () => { expect(lies("Keine Berechtigung — dieser Teil von state:dokumente gehört nicht zum eigenen Schreibbereich")).toBe("Dein Profil darf das nicht schreiben. Gib es als Aufgabe weiter."); expect(lies("Kollision: state:dokumente")).toMatch(/gleichzeitig/); });
  it("la Baustelle choisie arrive à la porte, comme la page l'envoie", () => { const l = LOESUNGEN.find((x) => x.id === "ln-zuordnen"); expect(l.args([{ id: "x" }], { eingabe: { kasten: "2026-12-21|3" } }).kasten).toBe("2026-12-21|3"); });
});
