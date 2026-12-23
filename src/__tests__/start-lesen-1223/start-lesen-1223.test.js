// Z5-SERVER · 23.12.2026 — perf:start_lesen_1223 : à l'ouverture, une même lecture ne part qu'une fois, et les documents ne redescendent plus en entier.
//  ① clé AUS : `dokumente_koepfe_stand_seit` part sans argument, comme hier ; clé AN : le « depuis » arrive au serveur ;
//  ② la fenêtre partage une lecture du démarrage dont le nom ne suit pas la règle, et ne l'ouvre qu'une fois ;
//  ③ une écriture des moteurs (tables du Zwilling) laisse le plan lu, oublie le reste ; toute autre écriture oublie tout ;
//  ⑥ une carte relue au même contenu ne relance pas le calcul des semaines ; un vrai changement, oui ;
//  ④ un canal temps réel qui se branche vide la fenêtre ; ⑤ après son temps, l'app lit comme hier et le client d'origine est rendu.  DONNÉES INVENTÉES.
import { describe, it, expect, vi, beforeEach } from "vitest";
const h = vi.hoisted(() => ({ rufe: [], antwort: null }));
vi.mock("../../supabase.js", () => ({ supabase: { rpc: async (...a) => { h.rufe.push(a); return h.antwort(...a); } } }));
import { dokumenteKoepfe, _koepfeVergessen } from "../../lib/dokument/koepfe.js";
import { _kopfStandVergessen } from "../../lib/dokument/kopfStand.js";
import { perfStartLeserSetzen } from "../../lib/imLeerlauf.js";
import { startFensterAuf, _startFensterVergessen, START_FENSTER_MS, START_LESER, START_NUR_ZWILLING, START_LESEN_SCHALTER } from "../../lib/startLesen1223.js";
import { kanalStatusLeser, kanalRegisterLeeren } from "../../lib/kanalstatus.js";
import { istTeamModus } from "../../lib/storage.js"; import { einsatzWeltGeaendert, einsatzWeltStand, einsatzWeltWert } from "../../lib/einsatzWelt.js"; import { weltFehlerFrageSetzen } from "../../lib/weltGuete1222.js";
vi.mock("../../lib/storage.js", async (o) => ({ ...(await o()), istTeamModus: () => true, DEMO: false, kontoAktuell: () => "konto-a", ausstehendeSchreibungen: () => [] }));

const U = "https://bank.invalid/rest/v1/", J = { method: "POST", headers: { authorization: "Bearer a" } };
const client = () => { const l = [], c = { rest: { fetch: async (u, o) => { l.push(`${(o && o.method) || "GET"} ${u.slice(U.length)} ${(o && o.body) || ""}`.trim()); return new Response(JSON.stringify({ n: l.length }), { status: 200 }); } } }; return { c, l, echt: c.rest.fetch }; };
const rpc = (c, n, b = {}) => c.rest.fetch(U + "rpc/" + n, { ...J, body: JSON.stringify(b) }).then((r) => r.json());
const plan = (c) => c.rest.fetch(U + "plan_wochen?select=tag", { headers: J.headers }).then((r) => r.json());
beforeEach(() => { _startFensterVergessen(); kanalRegisterLeeren(); _koepfeVergessen(); _kopfStandVergessen(); h.rufe.length = 0; });

describe("perf:start_lesen_1223", () => {
  it("① documents : AUS sans argument comme hier, AN avec le « depuis »", async () => {
    expect(istTeamModus()).toBe(true);
    h.antwort = (n, a) => ({ data: a && a.p_zug === 7 ? { ganz: false, neu: [], weg: [], laenge: 1, n: 0, version: 4, am: "2026-12-23T08:00:00Z", zug: 7 } : { ganz: true, liste: [{ id: "d1", vorlage: "ln" }], n: 0, version: 3, am: "2026-12-23T07:00:00Z", zug: 7 }, error: null, status: 200 });
    const zweimal = async () => { h.rufe.length = 0; _koepfeVergessen(); _kopfStandVergessen(); const a = await dokumenteKoepfe(), b = await dokumenteKoepfe(); expect(b.map((d) => d.id)).toEqual(a.map((d) => d.id)); return h.rufe.filter((x) => x[0] === "dokumente_koepfe_stand_seit"); };
    perfStartLeserSetzen(() => false); for (const x of await zweimal()) expect(x).toEqual(["dokumente_koepfe_stand_seit"]);
    perfStartLeserSetzen((k) => k === START_LESEN_SCHALTER); expect((await zweimal()).map((x) => x[1])).toEqual([{ p_zug: null }, { p_zug: 7 }]);
    perfStartLeserSetzen(null);
  });
  it("② une même lecture part une fois ; la fenêtre ne s'ouvre qu'une fois par page", async () => {
    const { c, l } = client(), f = startFensterAuf(c, { uhr: () => 0 }); expect(startFensterAuf(c)).toBeNull(); expect(startFensterAuf(null)).toBeNull();
    for (const n of START_LESER) { const [a, b] = await Promise.all([rpc(c, n), rpc(c, n)]); expect(b).toEqual(a); }
    expect(l).toHaveLength(START_LESER.length); await rpc(c, "zwilling_glocke_ziele", { p_ids: ["x"] }); expect(l).toHaveLength(START_LESER.length + 1); f.zu();
  });
  it("③ ce que les moteurs écrivent laisse le plan lu et oublie le reste ; une autre écriture oublie tout", async () => {
    const { c, l } = client(), f = startFensterAuf(c, { uhr: () => 0 });
    for (const n of START_NUR_ZWILLING) { await plan(c); await rpc(c, "zwilling_fakten_lesen"); l.length = 0; await rpc(c, n); await plan(c); await rpc(c, "zwilling_fakten_lesen"); expect(l.map((x) => x.split(" ")[1]), n).toEqual(["rpc/" + n, "rpc/zwilling_fakten_lesen"]); }
    l.length = 0; await rpc(c, "dokument_setzen"); await plan(c); expect(l).toHaveLength(2); f.zu();
  });
  it("④ un canal qui se branche : on redemande ; un refus de canal n'y change rien", async () => {
    const { c, l } = client(), f = startFensterAuf(c, { uhr: () => 0 }), st = kanalStatusLeser("app_state_rt", () => {});
    await plan(c); await plan(c); expect(l).toHaveLength(1); st("CHANNEL_ERROR"); await plan(c); expect(l).toHaveLength(1);
    st("SUBSCRIBED"); await plan(c); expect(l).toHaveLength(2); st("SUBSCRIBED"); await plan(c); expect(l).toHaveLength(2); f.zu();
  });
  it("⑤ passé son temps : le client d'origine, chaque lecture repart", async () => {
    const { c, l, echt } = client(); let zu = null, ms = 0; startFensterAuf(c, { uhr: (fn, t) => { zu = fn; ms = t; } }); expect(ms).toBe(START_FENSTER_MS); expect(c.rest.fetch).not.toBe(echt);
    await plan(c); zu(); zu(); expect(c.rest.fetch).toBe(echt); await plan(c); await plan(c); expect(l).toHaveLength(3); kanalStatusLeser("app_state_rt", () => {})("SUBSCRIBED");
  });
  it("⑥ même contenu, objet neuf : AUS on recalcule comme hier, AN non ; un vrai changement ou une carte changée en place : toujours", () => {
    const k = () => ({ a: { st: "bestaetigt" }, b: { st: "offen" } }), bewegt = (x) => { const v = einsatzWeltStand(); einsatzWeltGeaendert("banc:conf2", x); return einsatzWeltStand() !== v; };
    perfStartLeserSetzen(() => false); expect([bewegt(k()), bewegt(k())]).toEqual([true, true]);
    perfStartLeserSetzen((n) => n === START_LESEN_SCHALTER); const m = k(); expect([bewegt(k()), bewegt(k()), bewegt(m)]).toEqual([true, false, false]); expect(einsatzWeltWert("banc:conf2")).toBe(m);
    m.a.st = "abgelehnt"; expect(bewegt(JSON.parse(JSON.stringify(m)))).toBe(true); expect(bewegt({ ...k(), c: 1 })).toBe(true); expect(bewegt(null)).toBe(true); expect(bewegt(k())).toBe(true);
    let faellt = true; weltFehlerFrageSetzen(() => faellt); const c = (x) => { const v = einsatzWeltStand(); einsatzWeltGeaendert("tor:conf2", x); return einsatzWeltStand() !== v; }; expect([c({}), c({})]).toEqual([true, false]); faellt = false; expect([c({}), c({})]).toEqual([true, false]);   // tombée, puis vraiment lue
    weltFehlerFrageSetzen(null); perfStartLeserSetzen(null);
  });
  it("⑦ un autre compte sur le même appareil, ou la déconnexion : rien de la première personne n'est resservi", async () => {
    const o = { headers: { accept: "application/json" } };   // comme en vrai : le jeton n'est pas encore là
    for (const wechsel of [[["SIGNED_IN", { user: { id: "b" } }]], [["SIGNED_OUT", null]]]) {
      _startFensterVergessen(); const { c, l } = client(); let sag = null; const weg = vi.fn();
      c.auth = { onAuthStateChange: (f) => { sag = f; return { data: { subscription: { unsubscribe: weg } } }; } };
      const echt = c.rest.fetch, f = startFensterAuf(c, { uhr: () => 0 }), lies = () => c.rest.fetch(U + "app_state?select=value", o).then((r) => r.json());
      sag("INITIAL_SESSION", { user: { id: "a" } }); sag("TOKEN_REFRESHED", { user: { id: "a" } }); await lies(); await lies(); expect(l).toHaveLength(1);
      for (const x of wechsel) sag(...x);
      await lies(); expect(l).toHaveLength(2); await new Promise((r) => setTimeout(r, 5));
      expect(c.rest.fetch).toBe(echt); expect(weg).toHaveBeenCalledTimes(1); f.zu();
    }
  });
});
