// ============================================================
//  EXT-19 · 28.10.2026 — 3.5.4 · LA LISTEN-WACHE (20261030290000).
//  Inhaber-Entscheid 14:5xZ (Koordinator #20 6472256730, point 1) : la règle
//  de la Notbremse (state:dokumente) pour les clés de priorité. Pour CHAQUE clé :
//   ① 16 rôles : une écriture entière qui perd une entrée est refusée (P0001
//     schrumpfen_verboten) pour chaque rôle qui peut écrire la clé ; la valeur
//     ne bouge pas. ROUGE SANS LA MIGRATION (EXT19_LISTEN_OHNE=1) ;
//   ② ce qui passe : ajouter, changer une entrée ; le service ;
//   ③ la geste app_state_setzen_mit_entfernen : retire EXACTEMENT les ids
//     nommés ; un id non nommé reste refusé ; les drapeaux locaux s'effacent ;
//     version périmée → kollision ;
//   ④ coût : écriture entière qui change une entrée, garde allumée − éteinte,
//     médiane de 5 paires, 2 000 entrées ≈ 1 ko par clé (rapporté par clé).
//  Plus : DELETE de la ligne refusé ; trg_19 listen après la Notbremse
//  dokumente, avant trg_95 ; rejouable. DONNÉES INVENTÉES.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { readFileSync } from "node:fs";
import process from "node:process";
import { setzen, lesen } from "../w4/_ma-schreiben.js";
import { r32Base } from "../w4/_r32.js";
import { ROLLEN_16 } from "../../../scripts/w4/rollen-tabelle.mjs";
import { ROLLE_ZU_DROLE } from "../../lib/rechteSpeicher.js";

const MIGRATION = "20261030290000_ext19_listen_wache.sql";
const OHNE = process.env.EXT19_LISTEN_OHNE === "1";
const ROLLEN = ROLLEN_16.map(([r]) => r);
const uid = (i) => `00000000-0000-4000-8000-0000000e29${String(i).padStart(2, "0")}`;
const SUB = Object.fromEntries(ROLLEN.map((r, i) => [r, uid(i)]));
const TRIGGER = "trg_19_app_state_listen_wache";

const eintrag = (i, gross = false) => ({ wert: "w" + i, notiz: gross ? "x".repeat(900) : "x", st: "offen" });
/** Les formes de src/data/kvLeseQuellen.js : bauen(n) → valeur ; ohne(v, id) → v sans l'entrée ; plus(v, id) ; aendern(v, id). */
const objekt = { bauen: (n, g) => Object.fromEntries(Array.from({ length: n }, (_, i) => ["k" + i, eintrag(i, g)])),
  ohne: (v, id) => { const n = { ...v }; delete n[id]; return n; }, plus: (v, id) => ({ ...v, [id]: eintrag(9999) }),
  aendern: (v, id) => ({ ...v, [id]: { ...v[id], st: "geaendert" } }), ids: (n) => ["k" + (n - 1), "k0"] };
const liste = (feld) => ({ bauen: (n, g) => Array.from({ length: n }, (_, i) => ({ [feld]: "k" + i, ...eintrag(i, g) })),
  ohne: (v, id) => v.filter((e) => e[feld] !== id), plus: (v, id) => [...v, { [feld]: id, ...eintrag(9999) }],
  aendern: (v, id) => v.map((e) => (e[feld] === id ? { ...e, st: "geaendert" } : e)), ids: (n) => ["k" + (n - 1), "k0"] });
const unter = (pfad, form, rest = {}) => ({ bauen: (n, g) => ({ ...rest, [pfad]: form.bauen(n, g) }),
  ohne: (v, id) => ({ ...v, [pfad]: form.ohne(v[pfad], id) }), plus: (v, id) => ({ ...v, [pfad]: form.plus(v[pfad], id) }),
  aendern: (v, id) => ({ ...v, [pfad]: form.aendern(v[pfad], id) }), ids: form.ids });
const zwei = { bauen: (n, g) => ({ antraege: liste("id").bauen(n, g), checkins: liste("id").bauen(n, g).map((e) => ({ ...e, id: "c" + e.id })) }),
  ohne: (v, id) => ({ ...v, checkins: v.checkins.filter((e) => e.id !== id) }), plus: (v, id) => ({ ...v, antraege: [...v.antraege, { id, ...eintrag(9999) }] }),
  aendern: (v, id) => ({ ...v, antraege: v.antraege.map((e) => (e.id === id ? { ...e, st: "geaendert" } : e)) }), ids: (n) => ["ck" + (n - 1), "ck0"] };

const SCHLUESSEL = {
  "state:ln": objekt,
  "state:zeitbefunde": objekt,
  "state:dokumentregister": liste("wurzel"),
  "state:dokumentregister_zeiger": liste("id"),
  "state:akten": unter("eintraege", liste("nummer"), { zaehler: { "akte|2026": 3 } }),
  "state:lnanfragen": liste("id"),
  "state:antraege": liste("id"),
  "state:sonstige_antraege": zwei,
};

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
const version = async (key) => Number((await q("select version from public.app_state where key = $1", [key]))[0].version);
async function patchAls(rolle, key, wert) {
  const v = await version(key);
  return als(rolle, async () => {
    const r = await q("update public.app_state set value = $2, version = $3 + 1 where key = $1 and version = $3 returning version", [key, JSON.stringify(wert), v]);
    if (!r.length) { const e = new Error("0 Zeilen (RLS)"); e.code = "0ROWS"; throw e; }
    return r;
  });
}
const gesteAls = async (rolle, key, wert, ids, v = null) => als(rolle, async () =>
  (await q("select public.app_state_setzen_mit_entfernen($1, $2, $3, $4) r", [key, JSON.stringify(wert), v == null ? await version(key) : v, ids]))[0].r);
async function kannSchreiben(rolle, key, wert) {
  await db.exec("begin");
  try { return (await fehler(patchAls(rolle, key, wert))) === null; } finally { await db.exec("rollback"); }
}

beforeAll(async () => {
  db = await r32Base(OHNE ? { ohne: [MIGRATION] } : undefined);
  for (const [i, r] of ROLLEN.entries()) {
    const ma = r === "mitarbeiter";
    await db.query("insert into auth.users (id, email) values ($1, $2) on conflict do nothing", [uid(i), `${r}.ext19l@test`]);
    await db.query("insert into public.profiles (id, email, role, drole) values ($1, $2, $3, $4) on conflict (id) do nothing",
      [uid(i), `${r}.ext19l@test`, ma ? "mitarbeiter" : "disposition", ma ? null : ROLLE_ZU_DROLE[r]]);
  }
}, 300000);
afterAll(async () => { if (db) await db.close(); });

const KOSTEN = {};
for (const [key, F] of Object.entries(SCHLUESSEL)) {
  describe(`${key}`, () => {
    it("① 16 rôles : perdre une entrée par une écriture entière → refusé, la valeur ne bouge pas", async () => {
      const schreiber = [], bremse = [];
      const [weg] = F.ids(12);
      for (const rolle of ROLLEN) {
        const V = F.bauen(12);
        await setzen(db, key, V);
        const darf = await kannSchreiben(rolle, key, F.plus(V, "neu-sonde"));
        if (darf) schreiber.push(rolle);
        const r = await fehler(patchAls(rolle, key, F.ohne(V, weg)));
        // rien n'est perdu, jamais : refusé, ou (Mitarbeiter) la garde MA (trg_15) a recousu l'entrée cachée
        expect((await lesen(db, key)).value, `${rolle} a perdu ${weg} dans ${key}`).toEqual(V);
        if (darf && !(r === null && rolle === "mitarbeiter")) {   // MA : trg_15 recoud sa vue, la perte ne passe pas (vérifié juste au-dessus)
          expect(r, `${rolle} écrit ${key} et a pu perdre ${weg}`).not.toBeNull();
          // la part de la règle (trg_16, AVANT) peut refuser la première (42501) ; sinon la Listen-Wache
          expect(["P0001", "42501"], `${rolle} : ${r.message}`).toContain(r.code);
          if (r.code === "P0001") {
            bremse.push(rolle);
            expect(r.message).toMatch(new RegExp(`schrumpfen_verboten: 1 Eintrag/Einträge fehlen in ${key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`));
          }
        }
      }
      expect(schreiber.length, `personne n'écrit ${key} : le banc ne mesurerait rien`).toBeGreaterThan(0);
      expect(bremse, "administrator (master) : la Listen-Wache — le cas du VORFALL").toContain("administrator");
    }, 300000);

    it("② ajouter, changer une entrée : admis ; le service n'est pas jugé ; DELETE de la ligne refusé", async () => {
      const V = F.bauen(12);
      await setzen(db, key, V);
      const [, autre] = F.ids(12);
      const schreiber = (await Promise.resolve(ROLLEN)).find((r) => r === "administrator");
      expect(await fehler(patchAls(schreiber, key, F.aendern(F.plus(V, "neu-1"), autre)))).toBeNull();
      await setzen(db, key, F.ohne(V, F.ids(12)[0]));   // service
      const r = await fehler(als("administrator", () => q("delete from public.app_state where key = $1", [key])));
      if (r) expect(["P0001", "42501"]).toContain(r.code);
      expect((await lesen(db, key))).not.toBeNull();
    }, 120000);

    it("③ la geste : retire exactement les ids nommés ; un id non nommé reste refusé ; drapeaux effacés ; version périmée → kollision", async () => {
      const V = F.bauen(12);
      const [weg, auch] = F.ids(12);
      await setzen(db, key, V);
      expect(await gesteAls("administrator", key, F.ohne(V, weg), [weg])).toMatchObject({ ok: true });
      expect((await lesen(db, key)).value).toEqual(F.ohne(V, weg));
      await setzen(db, key, V);
      const r = await fehler(gesteAls("administrator", key, F.ohne(F.ohne(V, weg), auch), [weg]));
      expect(r && r.code, "un id non annoncé").toBe("P0001");
      expect((await lesen(db, key)).value).toEqual(V);
      await db.exec("begin");
      try {
        await gesteAls("administrator", key, F.ohne(V, weg), [weg]);
        const g = (await q("select current_setting('josan.eintraege_entfernen', true) a"))[0];
        expect(g.a || "").toBe("");
      } finally { await db.exec("rollback"); }
      expect(await gesteAls("administrator", key, F.ohne(V, weg), [weg], (await version(key)) - 1)).toEqual({ ok: false, grund: "kollision" });
      expect((await lesen(db, key)).value).toEqual(V);
    }, 120000);

    it("④ coût : écriture entière (une entrée changée), garde allumée − éteinte, 2 000 entrées ≈ 1 ko", async () => {
      const V = F.bauen(2000, true);
      const [, autre] = F.ids(2000);
      const mehr = [];
      const messen = async (an, k) => {
        await db.exec(`alter table public.app_state ${an ? "enable" : "disable"} trigger ${TRIGGER}`);
        await setzen(db, key, V);
        const t0 = performance.now();
        const r = await fehler(patchAls("administrator", key, F.aendern(V, autre)));
        const dt = performance.now() - t0;
        expect(r, JSON.stringify(r)).toBeNull();
        return dt + k * 0;
      };
      try {
        await messen(true, 0); await messen(false, 0);
        for (let k = 1; k <= 5; k++) { const aus = await messen(false, k); const an = await messen(true, k); mehr.push(an - aus); }
      } finally { await db.exec(`alter table public.app_state enable trigger ${TRIGGER}`); }
      const t = [...mehr].sort((a, b) => a - b)[2];
      KOSTEN[key] = { median_ms: Math.round(t), mb: +(JSON.stringify(V).length / 1e6).toFixed(2) };
      console.log(`EXT-19 Listen-Wache Kosten ${key} : ${JSON.stringify(KOSTEN[key])}`);
      expect(t, `${key} : ${Math.round(t)} ms`).toBeLessThan(150);
    }, 600000);
  });
}

describe("ordre et reprise", () => {
  it("trg_19 listen est AVANT, après la Notbremse dokumente ; trg_95 APRÈS", async () => {
    const t = (await q(`select tgname, (tgtype & 2) <> 0 as vorher from pg_trigger where tgrelid = 'public.app_state'::regclass
                         and not tgisinternal order by (tgtype & 2) = 0, tgname`));
    const namen = t.map((r) => r.tgname);
    expect(namen.indexOf(TRIGGER)).toBeGreaterThan(namen.indexOf("trg_19_app_state_dokumente_notbremse"));
    expect(namen.indexOf(TRIGGER)).toBeGreaterThan(namen.indexOf("trg_16_app_state_teilrecht"));
    expect(t.find((r) => r.tgname === TRIGGER).vorher).toBe(true);
    expect(t.find((r) => r.tgname === "trg_95_kv_spiegel").vorher).toBe(false);
  });
  it("une clé hors configuration n'est pas jugée (state:hinweise perd une entrée)", async () => {
    await setzen(db, "state:hinweise", { a: 1, b: 2 });
    expect(await fehler(patchAls("administrator", "state:hinweise", { a: 1 }))).toBeNull();
  });
  it("rejouable : la migration une seconde fois, une seule garde, même configuration", async () => {
    const vor = await q("select * from public.app_state_listen_wache order by 1, 2");
    await db.exec(__anwenden(() => readFileSync("supabase/migrations/" + MIGRATION, "utf8")));
    expect(await q("select * from public.app_state_listen_wache order by 1, 2")).toEqual(vor);
    expect((await q(`select count(*)::int n from pg_trigger where tgname = '${TRIGGER}'`))[0].n).toBe(1);
  });
});
