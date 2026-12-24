// ============================================================
//  AUDIT 1111 · MATERIAL A7 (MAJEURE, bloquant terrain) — banc serveur, pglite, sous RLS.
//  Cas « A7 » du banc rouge de l'audit (origin/m2/audit-material-1111 @0e4b2095da) ;
//  correctif 20261111429310, interrupteur read_from["material.ma_nicht_erhalten"]
//  (fiche docs/schalter/material-ma-nicht-erhalten.md).
//  Faute : « Material nicht erhalten » est offert au MA (SakraMappe, App.jsx:19976 →
//  materialRepository.nichtErhaltenMelden) mais la règle MA n'a pas de partie
//  nichtErhalten : 42501.
//  ① AUS (défaut) : refusé (l'état d'aujourd'hui, documenté).
//  ② EIN : le signalement NEUF à son nom passe (porte large ET vrai client) ;
//     ceux d'un autre, la modification ou le retrait d'un signalement existant
//     restent refusés ; le reste de state:material ne bouge pas.
//  ③ rejouable, ROLLBACK.  Données inventées.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { spielen } from "../bugs947/l15/_pglite-dekor.js";
import { werkbank, START, BS } from "./_material-ma.js";

vi.mock("@supabase/supabase-js", async () => {
  const m = globalThis.__auditMatNe || (globalThis.__auditMatNe = await import("../w4/_pglite-rest.js"));
  return m.supabaseModul();
});
vi.mock("../../modules/notifications/repository.js", () => ({
  notificationsRepository: { async sendeAlle(l) { return l; }, async sende(n) { return n; } },
}));
const { G } = globalThis.__auditMatNe || (globalThis.__auditMatNe = await import("../w4/_pglite-rest.js"));
const W = werkbank(G);
const SCHALTER = "material.ma_nicht_erhalten";
const MIG = "20261111429310_m2_material_ma_nicht_erhalten.sql";

const MELDUNG = (x = {}) => ({ id: "ne-aud-1", schluessel: "ne-aud-1", baustelle: BS, artikel: "Aud-Kegel", artikelId: "art-aud",
  menge: 2, person: "Berta Probe", gemeldetAm: "2026-11-11T07:00:00.000Z", gemeldetVon: "Berta Probe", ...x });
const mitMeldung = (x) => { const v = START(); v.nichtErhalten.push(MELDUNG(x)); return v; };
const FREMD = { id: "ne-dora", schluessel: "ne-dora", baustelle: BS, artikel: "Aud-Kegel", artikelId: "art-aud", menge: 1,
  person: "Dora Probe", gemeldetAm: "2026-11-10T07:00:00.000Z", gemeldetVon: "Dora Probe", zurueckgezogen: false };

/** 20261224010200 : reprendre SA propre annonce. */
const ZURUECK = { zurueckgezogen: true, zurueckGrund: "Über Wily zurückgenommen", zurueckAm: "2026-11-11T08:00:00.000Z", zurueckVon: "Berta Probe" };

beforeAll(async () => { await W.aufbauen(START()); }, 300000);
afterAll(async () => { await W.abbauen(); });

describe("AUDIT-MAT A7 ① · AUS (défaut) : l'état d'aujourd'hui", () => {
  it("le signalement neuf à son nom est refusé (42501 « nichtErhalten: dieser Teil wird hier nicht verändert »)", async () => {
    await W.schalter(SCHALTER, null);
    await W.setzen(START());
    const x = await W.breit(mitMeldung());
    expect(x.error && x.error.code).toBe("42501");
    expect(x.error.message).toContain("nichtErhalten: dieser Teil wird hier nicht verändert");
    expect(x.nachher.nichtErhalten).toEqual([]);
  }, 300000);
});

describe("AUDIT-MAT A7 ② · EIN : le salarié peut écrire son propre signalement « Material nicht erhalten »", () => {
  beforeAll(async () => { await W.schalter(SCHALTER, "ein"); });

  it("un signalement neuf à son nom dans nichtErhalten est accepté (le geste est offert dans sa Sakra-Mappe)", async () => {
    await W.setzen(START());
    const x = await W.breit(mitMeldung());
    expect(x.nachher.nichtErhalten.some((m) => m.id === "ne-aud-1"), JSON.stringify(x.error)).toBe(true);
  }, 300000);

  it("déclaré par un autre nom mais pour lui (person = Berta) : accepté ; ni l'un ni l'autre lui : refusé", async () => {
    await W.setzen(START());
    let x = await W.breit(mitMeldung({ gemeldetVon: "Sakra Probe" }));
    expect(x.error, JSON.stringify(x.error)).toBeNull();
    await W.setzen(START());
    x = await W.breit(mitMeldung({ gemeldetVon: "Dora Probe", person: "Dora Probe" }));
    expect(x.error && x.error.code).toBe("42501");
    expect(x.nachher.nichtErhalten).toEqual([]);
  }, 300000);

  it("un signalement existant ne se change ni ne s'efface ; celui d'un autre ne se reprend pas", async () => {
    const basis = START(); basis.nichtErhalten = [MELDUNG({ zurueckgezogen: false }), FREMD];
    for (const aendern of [
      (v) => { v.nichtErhalten[0].menge = 0; },
      (v) => { Object.assign(v.nichtErhalten[0], ZURUECK, { menge: 0 }); },
      (v) => { Object.assign(v.nichtErhalten[1], ZURUECK); },
      (v) => { v.nichtErhalten[1].menge = 9; },
      (v) => { v.nichtErhalten = [v.nichtErhalten[0]]; },
    ]) {
      await W.setzen(basis);
      const v = JSON.parse(JSON.stringify(basis)); aendern(v);
      const x = await W.breit(v);
      // refusé (42501), ou — pour un retrait — la porte large ne retire rien (« unveraendert ») : rien n'est écrit
      expect((x.error && x.error.code) || (x.data && x.data.unveraendert && "unveraendert"), aendern.toString() + " " + JSON.stringify([x.error, x.data])).toMatch(/^(42501|unveraendert)$/);
      expect(x.version[1]).toBe(x.version[0]);
      expect(x.nachher.nichtErhalten).toEqual(basis.nichtErhalten);
    }
  }, 300000);

  it("vrai client (nichtErhaltenMelden, comme SakraMappe) : la Meldung et sa ligne de journal sont au serveur", async () => {
    await W.setzen(START());
    const B = await W.berta();
    const g = await W.geste(() => B.M.nichtErhaltenMelden({ sid: "s-aud", weekTag: "2026-W46", block: 0, tag: 2, datum: "2026-11-11",
      beginn: "07:00", baustelle: BS, artikel: "Aud-Kegel", artikelId: "art-aud", menge: 2, person: "Berta Probe", wer: "Berta Probe", rolle: "mitarbeiter" }));
    expect(g.fehler).toBeNull();
    const m = g.s.nichtErhalten.find((x) => x.id === (g.wert && g.wert.id));
    expect(m && { gemeldetVon: m.gemeldetVon, person: m.person, menge: m.menge }).toEqual({ gemeldetVon: "Berta Probe", person: "Berta Probe", menge: 2 });
    expect(g.s.audit.some((a) => a.aktion === "material_nicht_erhalten_gemeldet" && a.zielId === m.id)).toBe(true);
    expect(g.s.bewegungen).toEqual(START().bewegungen);
    expect(B.S.teilAbgelehnteSchreibungen()).toEqual([]);
  }, 300000);
});

describe("AUDIT-MAT A7 ③ · rejouable, ROLLBACK", () => {
  it("429310 rejouée : règle identique ; AUS refuse de nouveau", async () => {
    const lire = async () => (await W.admin("select regel::text r from public.app_state_ma_schreibregel where muster = 'state:material'"))[0].r;
    const a = await lire();
    await spielen(G.db, MIG);
    expect(await lire()).toBe(a);
    await W.schalter(SCHALTER, null);
    await W.setzen(START());
    expect((await W.breit(mitMeldung())).error.code).toBe("42501");
  }, 300000);
});
