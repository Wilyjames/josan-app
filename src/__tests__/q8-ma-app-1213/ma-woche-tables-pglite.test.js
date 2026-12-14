// ============================================================
//  J2 · 13.12.2026 — « GANZE WOCHE BESTÄTIGEN » EN MODE TABLES (Z1, point c).
//
//  Constat Q8 §4 : sous `v2:write_to = tables`, la façade appelle `woche_bestaetigen(jahr, kw)`.
//  La RPC confirme TOUTES les Zuweisungen offen/pendeln envoyées de la semaine ISO, alors
//  que l'écran n'a montré (et le magasin de lecture n'écrit) que `faellige` — la liste du
//  bouton (wochenplanListe : sans les jours d'absence `planAusschluss`, sans ce qui est déjà
//  répondu). Le serveur signait donc pour des Schichten que le Mitarbeiter n'a pas vues.
//
//  ① AUS (clé éteinte, comportement d'hier) : PREUVE du défaut — 2 Schichten montrées,
//    le serveur en confirme 7 ; le magasin de lecture, 2.
//  ② AN (`bestaetigung:woche_nur_gezeigt_1213`) : le serveur ne confirme QUE les 2 montrées,
//    une par une (schicht_bestaetigen, même juge serveur) ; les 5 autres restent offen.
//  Base PGlite aux droits de PRODUCTION, client réel (cf. _ma-app-welt.js). DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { welt, schliessen, MA_UUID } from "./_ma-app-welt.js";

vi.mock("@supabase/supabase-js", async () => {
  const m = globalThis.__k4Rest || (globalThis.__k4Rest = await import("../w4/_pglite-rest.js"));
  const { glockeKlient } = await import("../k4/_glocke-rest.js");
  const { netzKlient } = await import("./_ma-app-welt.js");
  const modul = m.supabaseModul();
  return { ...modul, createClient: (...a) => netzKlient(glockeKlient(modul.createClient(...a), m.G), m.G) };
});

const SCHALTER = "bestaetigung:woche_nur_gezeigt_1213";
const ANNA = { id: "anna-a", name: "Anna Arndt" };
let W;
const fang = async (fn) => { try { return { ok: await fn() }; } catch (e) { return { fehler: String((e && e.message) || e) }; } };
/** Le lundi UTC dans `wochen` semaines : jamais « vorbei », quel que soit le jour joué. */
const montag = (wochen) => { const d = new Date(); d.setUTCHours(0, 0, 0, 0); d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7) + 7 * wochen); return d; };
const WOCHEN = {};

async function wochePosen(wochen, bau) {
  const { packWeek } = await import("../../lib/woche.js");
  const { weekTagFor } = await import("../../lib/dates.js");
  const M = montag(wochen);
  const tag = weekTagFor(M.toISOString());
  const roh = { tag, monday: M.toISOString(), blocks: [{ titles: Array(7).fill("BS Woche"), addr: "", rechnr: "",
    days: Array(7).fill(null).map((_, d) => ({ uhrzeit: "07:00-15:00", sid: `w${wochen}s${d}` })),
    pers: [{ perDay: Array(7).fill(null).map(() => ({ funktion: "SAS", gemeldet: ANNA.name, maId: ANNA.id, abgerechnet: "", auto: "" })) }], mat: [] }] };
  await W.dienst("insert into public.app_state (key, value, version) values ($1, $2, 1)", ["plan:week:" + tag, JSON.stringify(packWeek(roh))]);
  for (let d = 0; d < 7; d++) {
    const dt = new Date(M.getTime() + d * 86400000).toISOString().slice(0, 10);
    const s = (await W.dienst("insert into public.schichten (baustelle_id, datum, von, bis, source_key) values ($1, $2, '07:00', '15:00', $3) returning id", [bau, dt, `plan:${tag}:b0:t${d}`])).rows[0].id;
    await W.dienst("insert into public.zuweisungen (schicht_id, mitarbeiter_id) values ($1, $2)", [s, MA_UUID]);
  }
  WOCHEN[wochen] = tag;
  return tag;
}

beforeAll(async () => {
  W = await welt();
  const { wKey } = await import("../../modules/bestaetigung/logic.js");
  const bau = (await W.dienst("insert into public.baustellen (name) values ('BS Woche') returning id")).rows[0].id;
  const a = await wochePosen(2, bau), b = await wochePosen(3, bau);
  // « Plan senden » : les deux semaines sont envoyées à Anna (state:wa)
  const vorhin = new Date(Date.now() - 3600000).toISOString();
  await W.dienst("insert into public.app_state (key, value, version) values ('state:wa', $1, 1) on conflict (key) do update set value = excluded.value",
    [JSON.stringify({ [wKey(a, ANNA.name)]: vorhin, [wKey(b, ANNA.name)]: vorhin })]);
}, 600000);
afterAll(async () => { await schliessen(W && W.G); }, 20000);

const serverStand = async (tag) => (await W.dienst(`select s.source_key k, z.status::text st from public.zuweisungen z join public.schichten s on s.id = z.schicht_id
  where s.source_key like $1 order by s.datum`, [`plan:${tag}:%`])).rows.map((r) => r.st);

/** Anna, en mode tables, clique « Ganze Woche bestätigen » ; l'écran n'a montré que lundi et mardi. */
async function ganzeWoche(tag) {
  const D = await W.sitzung("ma");
  await W.im(D, () => localStorage.setItem("v2:write_to", "tables"));
  expect(await W.im(D, () => D.S.dualSchreiben())).toBe(true);
  const { unpackWeek, weekEinsaetze, schnappschuss } = await W.im(D, () => import("../../lib/woche.js"));
  const wk = await W.im(D, async () => unpackWeek(await D.S.sGet("plan:week:" + tag, null)));
  const ein = weekEinsaetze(wk);
  expect(ein.length).toBe(7);
  const gezeigt = ein.slice(0, 2).map((e) => ({ schichtKey: `b0:t${e.tag}:p0`, snap: schnappschuss(e, wk.monday), maId: ANNA.id }));
  const B = await W.im(D, () => import("../../modules/bestaetigung/befehle.js"));
  const vor = W.G.protokoll.length;
  const r = await W.im(D, () => fang(() => B.wocheBestaetigen({ week: wk, name: ANNA.name, faellige: gezeigt })));
  const rpcs = W.G.protokoll.slice(vor).filter((x) => x.rpc && /^(schicht_|woche_)/.test(x.rpc)).map((x) => [x.rpc, x.status]);
  const conf2 = await W.im(D, () => D.S.sGet("state:conf2", {}));
  const kv = Object.entries(conf2).filter(([k, e]) => e && e.schichten && k.includes(tag)).map(([, e]) => e)
    .flatMap((e) => Object.entries(e.schichten)).filter(([, v]) => v && v.st === "bestaetigt").map(([k]) => k).sort();
  return { r, rpcs, kv };
}

describe("« Ganze Woche bestätigen » en mode tables : le serveur ne signe que ce que l'écran a montré", () => {
  it("① AUS (hier) — PREUVE : 2 Schichten montrées → woche_bestaetigen en confirme 7 au serveur ; le magasin de lecture, 2", async () => {
    const tag = WOCHEN[2];
    expect(await serverStand(tag)).toEqual(Array(7).fill("offen"));
    const { r, rpcs, kv } = await ganzeWoche(tag);
    expect(r.fehler).toBeUndefined();
    expect(r.ok.ergebnis).toBe(2);
    expect(kv).toEqual(["b0:t0:p0", "b0:t1:p0"]);
    expect(rpcs).toEqual([["woche_bestaetigen", 200]]);
    // le défaut : les 5 Schichten que le Mitarbeiter n'a pas vues sont confirmées au serveur
    expect(await serverStand(tag)).toEqual(Array(7).fill("bestaetigt"));
  }, 180000);

  it(`② AN (${SCHALTER}) — seulement les 2 montrées, une par une (schicht_bestaetigen) ; les 5 autres restent offen`, async () => {
    await W.dienst(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
      on conflict (key) do update set value = public.app_config.value || excluded.value`, [JSON.stringify({ [SCHALTER]: "an" })]);
    const tag = WOCHEN[3];
    expect(await serverStand(tag)).toEqual(Array(7).fill("offen"));
    const { r, rpcs, kv } = await ganzeWoche(tag);
    expect(r.fehler).toBeUndefined();
    expect(r.ok.ergebnis).toBe(2);
    expect(kv).toEqual(["b0:t0:p0", "b0:t1:p0"]);
    expect(rpcs).toEqual([["schicht_bestaetigen", 200], ["schicht_bestaetigen", 200]]);
    expect(await serverStand(tag)).toEqual(["bestaetigt", "bestaetigt", "offen", "offen", "offen", "offen", "offen"]);
  }, 180000);
});
