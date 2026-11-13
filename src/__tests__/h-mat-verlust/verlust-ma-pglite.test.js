// ============================================================
//  H-MAT-VERLUST · VOLET MA — banc serveur, pglite, toutes migrations, sous RLS.
//  Correctif 20261112418530, interrupteur read_from["material.ma_verlust_melden"]
//  (fiche docs/schalter/material-ma-verlust-melden.md).
//  ① AUS (défaut) : la déclaration du MA est refusée (l'état d'aujourd'hui).
//  ② EIN : la déclaration NEUVE à son nom passe (porte large ET vrai client) ; celle
//     au nom d'un autre, la modification ou le retrait d'une déclaration, l'écriture
//     du MA dans le tiroir du bureau (verlustMeldungenMaEntscheid) ou dans
//     verlusteNachtraeglich restent refusés ; le Bestand ne bouge pas ; idempotence.
//  ③ rejouable, ROLLBACK.  Données inventées (noms fictifs du banc d'audit).
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { spielen } from "../bugs947/l15/_pglite-dekor.js";
import { werkbank, START, BS } from "../audit-1111/_material-ma.js";

vi.mock("@supabase/supabase-js", async () => {
  const m = globalThis.__hmatVerlustMa || (globalThis.__hmatVerlustMa = await import("../w4/_pglite-rest.js"));
  return m.supabaseModul();
});
vi.mock("../../modules/notifications/repository.js", () => ({
  notificationsRepository: { async sendeAlle(l) { return l; }, async sende(n) { return n; } },
}));
const { G } = globalThis.__hmatVerlustMa || (globalThis.__hmatVerlustMa = await import("../w4/_pglite-rest.js"));
const W = werkbank(G);
const SCHALTER = "material.ma_verlust_melden";
const MIG = "20261112418530_material_ma_verlust_melden.sql";

const MELDUNG = (x = {}) => ({ id: "vm-aud-1", artikelId: "art-aud", artikel: "Aud-Kegel", menge: 1, baustelle: BS,
  grund: "auf der Baustelle liegen geblieben", feststellungsDatum: "2026-11-11", fotoId: null, fotoName: null,
  gemeldetVon: "Berta Probe", gemeldetAm: "2026-11-11T07:00:00.000Z", clientRequestId: "ruf-1", ...x });
const mit = (x) => { const v = START(); v.verlustMeldungenMa = [MELDUNG(x)]; return v; };
const bestand = (s) => (s.inventar.find((a) => a.id === "art-aud") || {}).bestand;

beforeAll(async () => { await W.aufbauen(START()); }, 300000);
afterAll(async () => { await W.abbauen(); });

describe("H-MAT volet MA ① · AUS (défaut) : l'état d'aujourd'hui", () => {
  it("la déclaration neuve à son nom est refusée (42501), rien n'est écrit", async () => {
    await W.schalter(SCHALTER, null);
    await W.setzen(START());
    const x = await W.breit(mit());
    expect(x.error && x.error.code).toBe("42501");
    expect(x.nachher.verlustMeldungenMa || []).toEqual([]);
  }, 300000);
});

describe("H-MAT volet MA ② · EIN : le MA déclare lui-même une perte", () => {
  beforeAll(async () => { await W.schalter(SCHALTER, "ein"); });

  it("une déclaration neuve à son nom est acceptée ; le Bestand ne bouge pas", async () => {
    await W.setzen(START());
    const x = await W.breit(mit());
    expect(x.error, JSON.stringify(x.error)).toBeNull();
    expect(x.nachher.verlustMeldungenMa.map((m) => m.id)).toEqual(["vm-aud-1"]);
    expect(bestand(x.nachher)).toBe(bestand(START()));
  }, 300000);

  it("au nom d'un autre : refusée", async () => {
    await W.setzen(START());
    const x = await W.breit(mit({ gemeldetVon: "Dora Probe" }));
    expect(x.error && x.error.code).toBe("42501");
    expect(x.nachher.verlustMeldungenMa || []).toEqual([]);
  }, 300000);

  it("une déclaration existante ne se change ni ne se retire", async () => {
    const basis = mit();
    for (const aendern of [
      (v) => { v.verlustMeldungenMa[0].menge = 9; },
      (v) => { v.verlustMeldungenMa[0].grund = "anders"; },
      (v) => { v.verlustMeldungenMa = []; },
    ]) {
      await W.setzen(basis);
      const v = JSON.parse(JSON.stringify(basis)); aendern(v);
      const x = await W.breit(v);
      expect((x.error && x.error.code) || (x.data && x.data.unveraendert && "unveraendert"), aendern.toString() + " " + JSON.stringify([x.error, x.data])).toMatch(/^(42501|unveraendert)$/);
      expect(x.version[1]).toBe(x.version[0]);
      expect(x.nachher.verlustMeldungenMa).toEqual(basis.verlustMeldungenMa);
    }
  }, 300000);

  it("le MA n'écrit ni la décision du bureau, ni une perte qui baisse le Bestand", async () => {
    for (const aendern of [
      (v) => { v.verlustMeldungenMaEntscheid = [{ id: "e1", meldungId: "vm-aud-1", entscheid: "abgelehnt", grund: "x", wer: "Berta Probe", ts: "2026-11-11T08:00:00.000Z" }]; },
      (v) => { v.verlusteNachtraeglich = [{ id: "vn1", artikelId: "art-aud", menge: 1, baustelle: BS, grund: "x", wer: "Berta Probe" }]; },
      (v) => { v.inventar = v.inventar.map((a) => (a.id === "art-aud" ? { ...a, bestand: (Number(a.bestand) || 0) - 1 } : a)); },
    ]) {
      const basis = mit();
      await W.setzen(basis);
      const v = JSON.parse(JSON.stringify(basis)); aendern(v);
      const x = await W.breit(v);
      expect(x.error && x.error.code, aendern.toString()).toBe("42501");
      expect(x.version[1]).toBe(x.version[0]);
    }
  }, 300000);

  it("vrai client (verlustMaMelden, comme l'app du MA) : la déclaration et sa ligne d'audit sont au serveur ; un 2e appel ne double rien", async () => {
    await W.setzen(START());
    const B = await W.berta();
    const args = { artikelId: "art-aud", baustelle: BS, menge: 2, grund: "verloren beim Abbau", feststellungsDatum: "2026-11-11",
      wer: "Berta Probe", clientRequestId: "ruf-echt" };
    const g = await W.geste(() => B.M.verlustMaMelden(args));
    expect(g.fehler).toBeNull();
    const m = (g.s.verlustMeldungenMa || []).find((x) => x.id === (g.wert && g.wert.id));
    expect(m && { gemeldetVon: m.gemeldetVon, menge: m.menge, baustelle: m.baustelle }).toEqual({ gemeldetVon: "Berta Probe", menge: 2, baustelle: BS });
    expect(g.s.audit.some((a) => a.aktion === "material_verlust_ma_gemeldet" && a.zielId === m.id)).toBe(true);
    expect(bestand(g.s)).toBe(bestand(START()));
    expect(g.s.bewegungen).toEqual(START().bewegungen);
    expect(B.S.teilAbgelehnteSchreibungen()).toEqual([]);
    const g2 = await W.geste(() => B.M.verlustMaMelden(args));
    expect(g2.fehler).toBeNull();
    expect(g2.wert && g2.wert.wiederholt).toBe(true);
    expect((g2.s.verlustMeldungenMa || []).length).toBe(1);
  }, 300000);
});

describe("H-MAT volet MA ④ · les trois cas de clés, côté serveur (la règle MA ne lit que material.ma_verlust_melden)", () => {
  const essai = async (karte) => {
    for (const k of ["material:verlust_nachtraeglich", "material.ma_verlust_melden"]) await W.schalter(k, karte[k] == null ? null : karte[k]);
    await W.setzen(START());
    return W.breit(mit());
  };
  it("seule material:verlust_nachtraeglich = an : la déclaration du MA est refusée", async () => {
    const x = await essai({ "material:verlust_nachtraeglich": "an" });
    expect(x.error && x.error.code).toBe("42501");
  }, 300000);
  it("seule material.ma_verlust_melden = ein : le serveur l'accepte — d'où l'ORDRE D'ALLUMAGE (H-MAT d'abord) de la fiche", async () => {
    const x = await essai({ "material.ma_verlust_melden": "ein" });
    expect(x.error, JSON.stringify(x.error)).toBeNull();
  }, 300000);
  it("les deux : acceptée", async () => {
    const x = await essai({ "material:verlust_nachtraeglich": "an", "material.ma_verlust_melden": "ein" });
    expect(x.error, JSON.stringify(x.error)).toBeNull();
  }, 300000);
});

describe("H-MAT volet MA ③ · rejouable, ROLLBACK", () => {
  it("418530 rejouée : règle identique ; AUS refuse de nouveau", async () => {
    const lire = async () => (await W.admin("select regel::text r from public.app_state_ma_schreibregel where muster = 'state:material'"))[0].r;
    const a = await lire();
    expect(a).toContain("verlustMeldungenMa");
    await spielen(G.db, MIG);
    expect(await lire()).toBe(a);
    await W.schalter(SCHALTER, null);
    await W.setzen(START());
    expect((await W.breit(mit())).error.code).toBe("42501");
  }, 300000);
});
