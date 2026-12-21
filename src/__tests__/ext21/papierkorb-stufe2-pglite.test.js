// ============================================================
//  EXT-21 · 28.10.2026 — 3.5.4 · LE PAPIERKORB, STUFE 2
//  (20261030300000_ext21_papierkorb_stufe2.sql, sur la Listen-Wache d'EXT-19,
//  20261030290000).
//
//  Inhaber-Entscheid 14:5xZ (#20 6472256730, point 1) : « Papierkorb Stufe 2
//  für dieselben Schlüssel (trg_93-Muster, Ansicht zeigt Domäne),
//  Wiederherstellen master/chefin ».
//
//  Pour CHACUNE des huit clés (sonstige_antraege : ses deux listes) :
//  ① la geste d'EXT-19 (app_state_setzen_mit_entfernen) : l'entrée retirée est
//    au Papierkorb — domaine, teil, id, texte à l'octet, qui, grund, version
//    d'avant, quelle eintraege_entfernen ; une seule ligne ;
//  ② wiederherstellen (chefin) : l'entrée revient (son texte à l'octet), le
//    reste de la valeur est intact ; une seconde fois → refusé ;
//  ③ la Wache refuse une perte sans la geste → rien au Papierkorb ;
//  ④ le service qui réécrit / la ligne supprimée : déposé (dienst / zeile_geloescht).
//  ⑤ 16 rôles : lire et restaurer = Admin, GF (la Verwaltung ne lit que les
//    dokumente) ; ⑥ Stufe 1 intacte ; ⑦ rejouable ; ⑧ coût.
//  ROUGE SANS LE FIX : EXT21_STUFE2_OHNE=1 (la base sans 300000).
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { readFileSync } from "node:fs";
import process from "node:process";
import { setzen, lesen } from "../w4/_ma-schreiben.js";
import { r32Base } from "../w4/_r32.js";
import { ROLLEN_16 } from "../../../scripts/w4/rollen-tabelle.mjs";
import { ROLLE_ZU_DROLE } from "../../lib/rechteSpeicher.js";

const MIGRATION = "20261030300000_ext21_papierkorb_stufe2.sql";
const OHNE = process.env.EXT21_STUFE2_OHNE === "1";
const ROLLEN = ROLLEN_16.map(([r]) => r);
const uid = (i) => `00000000-0000-4000-8000-0000000e30${String(i).padStart(2, "0")}`;
const SUB = Object.fromEntries(ROLLEN.map((r, i) => [r, uid(i)]));

// Les formes de src/data/kvLeseQuellen.js (comme le banc ext19/listen-wache).
const eintrag = (p, i) => ({ wert: `${p}-w${i}`, notiz: "Grüße ✓", st: "offen", n: i });
const objekt = (domaene) => ({ domaene, teil: null, istObjekt: true,
  bauen: (p, n) => Object.fromEntries(Array.from({ length: n }, (_, i) => [`${p}${i}`, eintrag(p, i)])),
  hol: (v, id) => v[id], ohne: (v, id) => { const n = { ...v }; delete n[id]; return n; },
  zurueck: (v, id, e) => ({ ...v, [id]: e }) });
const liste = (domaene, feld) => ({ domaene, teil: null,
  bauen: (p, n) => Array.from({ length: n }, (_, i) => ({ [feld]: `${p}${i}`, ...eintrag(p, i) })),
  hol: (v, id) => v.find((e) => e[feld] === id), ohne: (v, id) => v.filter((e) => e[feld] !== id),
  zurueck: (v, id, e) => [...v, e] });
const unter = (pfad, form, rest) => ({ ...form,
  bauen: (p, n) => ({ ...rest, [pfad]: form.bauen(p, n) }), hol: (v, id) => form.hol(v[pfad], id),
  ohne: (v, id) => ({ ...v, [pfad]: form.ohne(v[pfad], id) }), zurueck: (v, id, e) => ({ ...v, [pfad]: form.zurueck(v[pfad], id, e) }) });
const sonstige = (teil) => ({ domaene: "sonstige_antraege", teil,
  bauen: (p, n) => ({ antraege: liste("", "id").bauen(p + "a", n), checkins: liste("", "id").bauen(p + "c", n) }),
  hol: (v, id) => v[teil].find((e) => e.id === id), ohne: (v, id) => ({ ...v, [teil]: v[teil].filter((e) => e.id !== id) }),
  zurueck: (v, id, e) => ({ ...v, [teil]: [...v[teil], e] }), praefix: teil === "antraege" ? "a" : "c" });

const FAELLE = [
  ["state:ln", objekt("ln")],
  ["state:zeitbefunde", objekt("zeitbefunde")],
  ["state:dokumentregister", liste("dokumentregister", "wurzel")],
  ["state:dokumentregister_zeiger", liste("dokumentregister_zeiger", "id")],
  ["state:akten", { ...unter("eintraege", liste("akten", "nummer"), { zaehler: { "akte|2026": 3 } }), domaene: "akten" }],
  ["state:lnanfragen", liste("lnanfragen", "id")],
  ["state:antraege", liste("antraege", "id")],
  ["state:sonstige_antraege", sonstige("antraege")],
  ["state:sonstige_antraege", sonstige("checkins")],
];

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(rolle, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)",
    [JSON.stringify({ sub: SUB[rolle], user_role: rolle, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
const fehler = async (p) => { try { await p; return null; } catch (e) { return { code: e.code, message: String(e.message || e) }; } };
/** Une instruction sous un rôle, dans une transaction ANNULÉE : rend null ou { code, message }. */
async function versuch(rolle, sql, p) {
  await db.exec("begin");
  try {
    await db.query("select set_config('request.jwt.claims', $1, true)",
      [JSON.stringify({ sub: SUB[rolle], user_role: rolle, role: "authenticated" })]);
    await db.exec("set local role authenticated; savepoint s");
    return await fehler(db.query(sql, p));
  } finally { await db.exec("rollback"); }
}
const version = async (key) => Number((await q("select version from public.app_state where key = $1", [key]))[0].version);
const roh = async (key) => (await q("select value from public.app_state where key = $1", [key]))[0]?.value ?? null;
const gesteAls = async (rolle, key, wert, ids, grund = null) => als(rolle, async () =>
  (await q("select public.app_state_setzen_mit_entfernen($1, $2, $3, $4, $5) r", [key, JSON.stringify(wert), await version(key), ids, grund]))[0].r);
const korb = (key, id) => q("select * from public.papierkorb where schluessel = $1 and eintrag_id = $2 order by entfernt_am", [key, id]);
const zurueckAls = async (rolle, id) => als(rolle, async () => (await q("select public.papierkorb_wiederherstellen($1) r", [id]))[0].r);

beforeAll(async () => {
  db = await r32Base(OHNE ? { ohne: [MIGRATION] } : undefined);
  for (const [i, r] of ROLLEN.entries()) {
    const ma = r === "mitarbeiter";
    await db.query("insert into auth.users (id, email) values ($1, $2) on conflict do nothing", [uid(i), `${r}.ext21s2@test`]);
    await db.query("insert into public.profiles (id, email, role, drole) values ($1, $2, $3, $4) on conflict (id) do nothing",
      [uid(i), `${r}.ext21s2@test`, ma ? "mitarbeiter" : "disposition", ma ? null : ROLLE_ZU_DROLE[r]]);
  }
}, 300000);
afterAll(async () => { if (db) await db.close(); });

for (const [key, F] of FAELLE) {
  const name = `${key}${F.teil ? " · " + F.teil : ""}`;
  const P = (s) => s + (F.teil ? F.teil[0] : "");          // un préfixe par cas : les deux teile de sonstige_antraege
  const pre = (s) => P(s) + (F.praefix || "");
  describe(name, () => {
    it("① la geste : l'entrée retirée est au Papierkorb, à l'octet, une seule fois", async () => {
      const V = F.bauen(P("p1"), 5);
      await setzen(db, key, V);
      const id = pre("p1") + "2", E = F.hol(V, id);
      expect(E, "le banc retire une entrée qui existe").toBeTruthy();
      const v0 = await version(key);
      expect(await gesteAls("administrator", key, F.ohne(V, id), [id], "Probe Stufe 2")).toMatchObject({ ok: true });
      const k = await korb(key, id);
      expect(k.length, "une seule ligne").toBe(1);
      expect(k[0]).toMatchObject({ domaene: F.domaene, teil: F.teil, quelle: "eintraege_entfernen", grund: "Probe Stufe 2",
        entfernt_von: SUB.administrator, daten_text: JSON.stringify(E) });
      expect(k[0].daten).toEqual(E);
      expect(k[0].rolle).toMatch(/administrator/);
      expect(Number(k[0].kv_version_vorher)).toBe(v0);
    }, 120000);

    it("② wiederherstellen (chefin) : l'entrée revient, le reste ne bouge pas ; une seconde fois refusé", async () => {
      const V = F.bauen(P("p2"), 4);
      await setzen(db, key, V);
      const id = pre("p2") + "1", E = F.hol(V, id), ohne = F.ohne(V, id);
      expect((await gesteAls("administrator", key, ohne, [id])).ok).toBe(true);
      const vorher = await roh(key);
      const [z] = await korb(key, id);
      const r = await zurueckAls("geschaeftsfuehrung", z.id);
      expect(r, JSON.stringify(r)).toMatchObject({ ok: true, id });
      const nachher = await roh(key);
      expect(nachher, "le texte de l'entrée, à l'octet").toContain(JSON.stringify(E));
      expect(JSON.parse(nachher)).toEqual(F.zurueck(ohne, id, E));
      // les autres membres gardent leur texte : la valeur d'avant, l'entrée en plus
      const kopf = F.istObjekt ? JSON.stringify(id).length + 1 : 0;   // objekt : « "id": » devant
      expect(nachher.length).toBe(vorher.length + kopf + JSON.stringify(E).length + 1);
      const [z2] = await korb(key, id);
      expect(z2.wiederhergestellt_von).toBe(SUB.geschaeftsfuehrung);
      expect(Number(z2.wiederhergestellt_version)).toBe(Number(r.version));
      expect(await zurueckAls("administrator", z.id)).toMatchObject({ ok: false, grund: "schon_wiederhergestellt" });
    }, 120000);

    it("③ la Wache refuse une perte sans la geste : rien au Papierkorb", async () => {
      const V = F.bauen(P("p3"), 3);
      await setzen(db, key, V);
      const id = pre("p3") + "0", v = await version(key);
      const r = await fehler(als("administrator", () =>
        q("update public.app_state set value = $2, version = $3 + 1 where key = $1 and version = $3", [key, JSON.stringify(F.ohne(V, id)), v])));
      expect(r && r.code).toBe("P0001");
      expect((await lesen(db, key)).value).toEqual(V);
      expect(await korb(key, id)).toEqual([]);
    }, 120000);

    it("④ le service qui réécrit : déposé (dienst)", async () => {
      const V = F.bauen(P("p4"), 3);
      await setzen(db, key, V);
      const id = pre("p4") + "1";
      await setzen(db, key, F.ohne(V, id));
      const k = await korb(key, id);
      expect(k.map((z) => [z.quelle, z.rolle, z.daten_text])).toEqual([["dienst", "service", JSON.stringify(F.hol(V, id))]]);
    }, 120000);
  });
}

describe("④b la ligne supprimée (service) : toutes ses entrées au Papierkorb", () => {
  it("demo:state:antraege supprimée → ses trois entrées, domaine antraege", async () => {
    const L = liste("antraege", "id").bauen("p4d", 3);
    await setzen(db, "demo:state:antraege", L);
    await db.query("delete from public.app_state where key = 'demo:state:antraege'");
    const k = await q("select domaene, quelle, eintrag_id, daten_text from public.papierkorb where schluessel = 'demo:state:antraege' order by eintrag_id");
    expect(k).toEqual(L.map((e) => ({ domaene: "antraege", quelle: "zeile_geloescht", eintrag_id: e.id, daten_text: JSON.stringify(e) })));
  });
  it("restaurer dans une ligne disparue : la ligne renaît avec l'entrée", async () => {
    const [z] = await q("select id from public.papierkorb where schluessel = 'demo:state:antraege' and eintrag_id = 'p4d1'");
    expect(await zurueckAls("administrator", z.id)).toMatchObject({ ok: true });
    expect(JSON.parse(await roh("demo:state:antraege"))).toEqual([liste("antraege", "id").bauen("p4d", 3)[1]]);
  });
});

describe("⑤ 16 rôles : lire et restaurer = Admin, GF", () => {
  let zid;
  beforeAll(async () => {
    const F = liste("lnanfragen", "id"), V = F.bauen("p5", 3);
    await setzen(db, "state:lnanfragen", V);
    await gesteAls("administrator", "state:lnanfragen", F.ohne(V, "p51"), ["p51"]);
    zid = (await korb("state:lnanfragen", "p51"))[0]?.id;
  }, 120000);
  for (const rolle of ROLLEN) {
    const darf = ["administrator", "geschaeftsfuehrung"].includes(rolle);
    it(`${rolle} : ${darf ? "lit et restaure" : "ni l'un ni l'autre"}`, async () => {
      expect(zid).toBeTruthy();
      const n = await als(rolle, async () => (await q("select count(*)::int n from public.papierkorb where id = $1", [zid]))[0].n);
      expect(n, `${rolle} : lecture`).toBe(darf ? 1 : 0);
      const w = await versuch(rolle, "select public.papierkorb_wiederherstellen($1)", [zid]);
      if (darf) expect(w, `${rolle} : ${w && w.message}`).toBeNull();
      else expect(w && w.code, `${rolle} : restauration refusée`).toBe("42501");
    });
  }
});

describe("⑥ Stufe 1 (state:dokumente) inchangée", () => {
  it("dokumente_entfernen dépose une fois (loeschgeste), pas de doublon par la Stufe 2", async () => {
    const d = { id: "d6", vorlage: "lnw", zustand: "Entwurf", felder: {}, verlauf: [] };
    await setzen(db, "state:dokumente", [d, { ...d, id: "d7" }]);
    const r = await als("administrator", async () => (await q("select public.dokumente_entfernen('state:dokumente', $1, $2) r", [["d6"], await version("state:dokumente")]))[0].r);
    expect(r).toMatchObject({ ok: true });
    const k = await korb("state:dokumente", "d6");
    expect(k.map((z) => [z.domaene, z.quelle, z.teil])).toEqual([["dokumente", "loeschgeste", null]]);
  });
});

describe("⑥b app_state_probe (EXT-19 fb33744da) : une sonde ne laisse rien au Papierkorb", () => {
  it("probe avec entfernen : « ok », la valeur ne bouge pas, aucun dépôt (la sonde s'annule, trg_93 avec elle)", async () => {
    const F = liste("antraege", "id"), V = F.bauen("p6p", 3);
    await setzen(db, "state:antraege", V);
    const r = await als("administrator", async () => (await q("select public.app_state_probe($1, $2, $3) r",
      ["state:antraege", JSON.stringify(F.ohne(V, "p6p1")), ["p6p1"]]))[0].r);
    expect(r).toBe("ok");
    expect((await lesen(db, "state:antraege")).value).toEqual(V);
    expect(await korb("state:antraege", "p6p1")).toEqual([]);
  });
});

describe("⑦ rejouable", () => {
  it("la migration jouée deux fois : un déclencheur, la contrainte, les lignes gardées", async () => {
    const n0 = (await q("select count(*)::int n from public.papierkorb"))[0].n;
    await db.exec(__anwenden(() => readFileSync("supabase/migrations/" + MIGRATION, "utf8")));
    expect((await q("select count(*)::int n from pg_trigger where tgrelid = 'public.app_state'::regclass and tgname = 'trg_93_app_state_listen_papierkorb'"))[0].n).toBe(1);
    expect((await q("select count(*)::int n from public.papierkorb"))[0].n).toBe(n0);
    const F = liste("antraege", "id"), V = F.bauen("p7", 2);
    await setzen(db, "state:antraege", V);
    expect((await gesteAls("administrator", "state:antraege", F.ohne(V, "p70"), ["p70"])).ok).toBe(true);
    expect((await korb("state:antraege", "p70")).length).toBe(1);
  });
  it("ordre : trg_19 (Wache) AVANT ; trg_93 (Papierkorb) APRÈS, avant trg_95", async () => {
    const t = await q(`select tgname, (tgtype & 2) <> 0 as vorher from pg_trigger where tgrelid = 'public.app_state'::regclass and not tgisinternal
                        and tgname in ('trg_19_app_state_listen_wache', 'trg_93_app_state_listen_papierkorb', 'trg_95_kv_spiegel') order by tgname`);
    expect(t).toEqual([{ tgname: "trg_19_app_state_listen_wache", vorher: true },
      { tgname: "trg_93_app_state_listen_papierkorb", vorher: false }, { tgname: "trg_95_kv_spiegel", vorher: false }]);
  });
});

describe("⑧ coût (trg_93 Stufe 2 allumé − éteint, médiane de 5 paires)", () => {
  it("écriture client sans perte ≤ +5 ms ; la geste ≤ +60 ms (500 entrées)", async () => {
    const key = "state:antraege", F = liste("antraege", "id"), V = F.bauen("p8", 500);
    await setzen(db, key, V);
    const median = (a) => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)];
    const T = "trg_93_app_state_listen_papierkorb";
    let n = 0;
    const patch = async () => { const t = performance.now(); const v = await version(key);
      await als("administrator", () => q("update public.app_state set value = $2, version = $3 + 1 where key = $1 and version = $3",
        [key, JSON.stringify(V.map((e, j) => (j === 7 ? { ...e, st: "r" + n++ } : e))), v])); return performance.now() - t; };
    const geste = async () => { const cur = JSON.parse(await roh(key)); const id = cur[0].id;
      const t = performance.now(); await gesteAls("administrator", key, cur.slice(1), [id]); return performance.now() - t; };
    const mess = async (f) => { const d = []; for (let i = 0; i < 5; i++) {
      await db.exec(`alter table public.app_state disable trigger ${T}`); const aus = await f();
      await db.exec(`alter table public.app_state enable trigger ${T}`); d.push((await f()) - aus); } return median(d); };
    const dPatch = await mess(patch), dGeste = await mess(geste);
    console.log(`⑧ trg_93 Stufe 2 : écriture client +${dPatch.toFixed(1)} ms ; geste +${dGeste.toFixed(1)} ms (500 entrées)`);
    expect(dPatch).toBeLessThan(5);
    expect(dGeste).toBeLessThan(60);
  }, 300000);
});
