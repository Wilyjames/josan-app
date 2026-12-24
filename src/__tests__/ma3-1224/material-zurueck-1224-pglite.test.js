// MA-3 · 24.12.2026 (20261224010200) — le Mitarbeiter reprend SA propre annonce « Material nicht erhalten », sous RLS, avec le vrai client.
//  Refusés : rouvrir, changer autre chose, effacer, toucher celle d'un autre ; et l'app dit quand le Lager a déjà remis l'article. Données inventées.
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { spielen } from "../bugs947/l15/_pglite-dekor.js";
import { werkbank, START, BS } from "../audit-1111/_material-ma.js";

vi.mock("@supabase/supabase-js", async () => { const m = globalThis.__matZurueck || (globalThis.__matZurueck = await import("../w4/_pglite-rest.js")); return m.supabaseModul(); });
vi.mock("../../modules/notifications/repository.js", () => ({ notificationsRepository: { async sendeAlle(l) { return l; }, async sende(n) { return n; } } }));
const { G } = globalThis.__matZurueck || (globalThis.__matZurueck = await import("../w4/_pglite-rest.js"));
const W = werkbank(G);
const SCHALTER = "material.ma_nicht_erhalten", MIG_ZURUECK = "20261224010200_material_nicht_erhalten_zurueck_1224.sql";
const ZURUECK = { zurueckgezogen: true, zurueckGrund: "Über Wily zurückgenommen", zurueckAm: "2026-11-11T08:00:00.000Z", zurueckVon: "Berta Probe" };
const MELDUNG = (x = {}) => ({ id: "ne-aud-1", schluessel: "ne-aud-1", baustelle: BS, artikel: "Aud-Kegel", artikelId: "art-aud", menge: 2, person: "Berta Probe", gemeldetAm: "2026-11-11T07:00:00.000Z", gemeldetVon: "Berta Probe", zurueckgezogen: false, ...x });
const FREMD = MELDUNG({ id: "ne-dora", schluessel: "ne-dora", menge: 1, person: "Dora Probe", gemeldetVon: "Dora Probe" });

beforeAll(async () => { await W.aufbauen(START()); }, 300000);
afterAll(async () => { await W.abbauen(); });

describe("24.12.2026 (20261224010200) · reprendre sa propre annonce", () => {
  beforeAll(async () => { await W.schalter(SCHALTER, "ein"); });
  const mitBeiden = () => { const v = START(); v.nichtErhalten = [MELDUNG(), { ...FREMD }]; return v; };

  it("la sienne passe à « zurückgezogen » ; rouverte, elle est refusée", async () => {
    await W.setzen(mitBeiden());
    const v = mitBeiden(); Object.assign(v.nichtErhalten[0], ZURUECK);
    const x = await W.breit(v);
    expect(x.error, JSON.stringify(x.error)).toBeNull(); expect(x.nachher.nichtErhalten).toEqual(v.nichtErhalten);
    const auf = JSON.parse(JSON.stringify(v)); auf.nichtErhalten[0].zurueckgezogen = false;
    expect((await W.breit(auf)).error.code).toBe("42501");
  }, 300000);

  it("autre chose que la reprise, celle d'un autre, un effacement, clé éteinte : refusés, rien n'est écrit", async () => {
    for (const aendern of [(v) => Object.assign(v.nichtErhalten[0], ZURUECK, { menge: 0 }), (v) => { v.nichtErhalten[0].menge = 0; }, (v) => Object.assign(v.nichtErhalten[1], ZURUECK), (v) => { v.nichtErhalten.pop(); }]) {
      await W.setzen(mitBeiden()); const v = mitBeiden(); aendern(v); const x = await W.breit(v);
      expect((x.error && x.error.code) || (x.data && x.data.unveraendert && "unveraendert"), aendern.toString()).toMatch(/^(42501|unveraendert)$/); expect(x.nachher.nichtErhalten).toEqual(mitBeiden().nichtErhalten);
    }
    await W.schalter(SCHALTER, null); await W.setzen(mitBeiden()); const v = mitBeiden(); Object.assign(v.nichtErhalten[0], ZURUECK); expect((await W.breit(v)).error.code).toBe("42501"); await W.schalter(SCHALTER, "ein");
  }, 300000);

  it("vrai client : annoncer puis reprendre ; le journal garde les deux", async () => {
    await W.setzen(START());
    const B = await W.berta(); const g = await W.geste(() => B.M.nichtErhaltenMelden({ sid: "s-aud", weekTag: "2026-W46", block: 0, tag: 2, datum: "2026-11-11", beginn: "07:00", baustelle: BS, artikel: "Aud-Kegel", artikelId: "art-aud", menge: 2, person: "Berta Probe", wer: "Berta Probe", rolle: "mitarbeiter" }));
    expect(g.fehler).toBeNull();
    const z = await W.geste(() => B.M.nichtErhaltenZuruecknehmen(g.wert.id, "Über Wily zurückgenommen", "Berta Probe", { rolle: "mitarbeiter", nurOffen: true }));
    expect(z.fehler).toBeNull(); expect(z.s.nichtErhalten[0]).toMatchObject({ zurueckgezogen: true, zurueckVon: "Berta Probe" });
    expect(z.s.audit.map((a) => a.aktion)).toEqual(["material_nicht_erhalten_gemeldet", "material_nicht_erhalten_zurueckgezogen"]);
  }, 300000);

  it("le Lager (Mona) reprend toujours celle d'un autre, comme avant", async () => {
    await W.setzen(mitBeiden()); const M = await W.mona(); const z = await W.geste(() => M.M.nichtErhaltenZuruecknehmen("ne-dora", "doppelt gemeldet", "Mona Lager", { rolle: "material" }));
    expect(z.fehler).toBeNull(); expect(z.s.nichtErhalten[1]).toMatchObject({ zurueckgezogen: true, zurueckVon: "Mona Lager" });
  }, 300000);

  it("le Lager a remis l'article entre-temps : la reprise le dit et n'écrit rien", async () => {
    const v = mitBeiden(); Object.assign(v.nichtErhalten[0], { datum: "2026-11-11", weekTag: "2026-W46", block: "0", tag: "2" });
    v.bewegungen.push({ id: "b-neu", artikelId: "art-aud", typ: "ausgabe", menge: 2, baustelle: BS, wer: "Lager Test", empfaenger: "Berta Probe", empfaengerId: "ma-berta", uebergabeArt: "direkt", ts: "2026-11-11T09:00:00.000Z" });
    await W.setzen(v);
    const B = await W.berta(); const z = await W.geste(() => B.M.nichtErhaltenZuruecknehmen("ne-aud-1", "Über Wily zurückgenommen", "Berta Probe", { rolle: "mitarbeiter", nurOffen: true }));
    expect(z.fehler).toMatch(/inzwischen ausgegeben/); expect(z.s.nichtErhalten[0].zurueckgezogen).toBe(false);
  }, 300000);

  it("rejouée : rien de plus ; retour : la règle d'avant, mot pour mot", async () => {
    const lire = async () => (await W.admin("select regel #> '{teile,nichtErhalten,ein}' r from public.app_state_ma_schreibregel where muster = 'state:material'"))[0].r;
    const a = await lire(); await spielen(G.db, MIG_ZURUECK); expect(await lire()).toEqual(a);
    await W.admin(`update public.app_state_ma_schreibregel set regel = jsonb_set(regel, '{teile,nichtErhalten,ein}', '{"form":"liste","nur_neu":true,"kein_weg":true,"eigen":"name:gemeldetVon||name:person"}') where muster = 'state:material'`);
    await W.setzen(mitBeiden()); const v = mitBeiden(); Object.assign(v.nichtErhalten[0], ZURUECK); expect((await W.breit(v)).error.code).toBe("42501");
    await spielen(G.db, MIG_ZURUECK); expect(await lire()).toEqual(a);
  }, 300000);
});
