// ============================================================
//  Z1, audit du serveur (24.12.2026) · 20261224006600 : kv_zeilen_neu_lesen + lib/liesZeile.js (PGlite, monde de banc).
//   ① après chaque écriture tirée au sort (texte entier, une ligne changée, ajoutée, ôtée, forme, droit, clé de domaine, retour en arrière), l'app qui garde
//      ses valeurs lit exactement ce que kv_zeilen_lesen rend au même instant ; ② une valeur inchangée revient sans valeur, avec la version et l'heure du
//      jour ; ③ une clé refusée n'est jamais « inchangée », même avec la bonne empreinte ; l'empreinte seule ne s'appelle pas ; ④ l'app sans la porte : le
//      chemin d'hier, un seul essai ; un autre compte : rien de gardé ; l'inverse s'en va.   DONNÉES INVENTÉES.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { weltBauen, KONTEN } from "../../../scripts/r33/boot-bank/welt.mjs";

vi.mock("../../data/backendFlag.js", async (o) => ({ ...(await o()), liesZeile: () => true }));
const { zeilenLesenUmhuellen } = await import("../../lib/liesZeile.js");
const { ZEILEN_DOMAENEN } = await import("../../lib/schreibZeile.js"); for (const d of ["msgs", "antraege", "ln", "fuelreq", "notifv2", "gibtsnicht"]) if (!ZEILEN_DOMAENEN.has(d)) ZEILEN_DOMAENEN.set(d, { domaene: d, re: new RegExp(`^state:${d}$`) });
const NAME = "20261224006600_kv_zeilen_neu_lesen_1224", lies = (f) => __anwenden(() => fs.readFileSync(path.join(process.cwd(), "supabase", f), "utf8"));
const MIG = lies(`migrations/${NAME}.sql`), INV = lies(`rollback/${NAME}_inverse.sql`);
const KEYS = ["state:msgs", "state:antraege", "state:ln", "state:fuelreq", "state:notifv2", "state:dokumente", "state:gibtsnicht"], WER = ["chefin", "einsatzleiter", "lohn", "mitarbeiter"].map((d) => KONTEN.find((k) => k.drole === d));
let db; const q = async (s, p) => (await db.query(s, p)).rows;
let s = 5; const zufall = () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; }, eins = (a) => a[Math.floor(zufall() * a.length)];
const als = async (k, sql, p) => { await db.exec("begin"); try { await q("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: k.id, role: "authenticated" })]); await db.exec("set local role authenticated"); return await q(sql, p); } finally { await db.exec("rollback"); } };
const dienst = async (fn) => { await db.exec("begin"); await q("select set_config('request.jwt.claims', '{\"role\":\"service_role\"}', true)"); await fn(); await db.exec("commit"); };
const text = (n) => Array.from({ length: n }, () => "wort" + Math.floor(zufall() * 9999)).join(" ");
const werte = { "state:msgs": () => Array.from({ length: 30 }, (_, i) => ({ id: "m" + i, text: text(9) })), "state:antraege": () => Array.from({ length: 12 }, (_, i) => ({ id: "a" + i, maId: "x", text: text(6) })),
  "state:ln": () => Object.fromEntries(Array.from({ length: 12 }, (_, i) => ["ln" + i, { id: "ln" + i, text: text(6) }])), "state:fuelreq": () => ({ anfragen: Array.from({ length: 9 }, (_, i) => ({ id: "f" + i, text: text(6) })), konten: { a: { n: 1 } } }),
  "state:notifv2": () => Array.from({ length: 9 }, (_, i) => ({ id: "n" + i, text: text(5) })), "state:dokumente": () => Array.from({ length: 9 }, (_, i) => ({ id: "d" + i, nummer: "R" + i, text: text(5) })) };
const schreiben = async (k, w) => dienst(() => q("insert into public.app_state (key, value, version, updated_at) values ($1, $2, 1, clock_timestamp()) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1, updated_at = clock_timestamp()", [k, JSON.stringify(w)]));
/** Eine App : der echte Umhüller, der Speicher darunter sagt nur « blob ». */
const app = (k, { ohneTuer = false } = {}) => {
  const rufe = [], st = { get: async () => "blob", getViele: async (l) => Object.fromEntries(l.map((x) => [x, "blob"])) }, wer = { k };
  zeilenLesenUmhuellen(st, { konto: () => wer.k.id, rpc: async (f, a) => { let data = null, error = null;
    if (ohneTuer && f === "kv_zeilen_neu_lesen") error = { code: "PGRST202", message: "fehlt" };
    else try { data = await als(wer.k, f === "kv_zeilen_neu_lesen" ? "select * from public.kv_zeilen_neu_lesen($1, $2)" : "select * from public.kv_zeilen_lesen($1)", f === "kv_zeilen_neu_lesen" ? [a.p_keys, a.p_staende] : [a.p_keys]); } catch (e) { error = { code: e.code, message: e.message }; }
    rufe.push([f, a, data, error]); return { data, error }; } });
  return { st, rufe, wer };
};
const einfach = (r) => (r && typeof r === "object" ? { value: r.value, version: r.version, am: r.am && new Date(r.am).toISOString(), da: r.da } : r);
const soll = async (k, key) => { const [z] = await als(k, "select * from public.kv_zeilen_lesen($1)", [[key]]); return z.quelle === "zeilen" && z.da ? { value: JSON.stringify(JSON.parse(z.value)), version: Number(z.version), am: new Date(z.am).toISOString(), da: true } : z.grund === "fehlt" ? null : "blob"; };

beforeAll(async () => {
  db = (await weltBauen({ log: () => {} })).db; await db.exec(MIG);
  await q("update public.app_config set value = value || $1::jsonb where key = 'read_from'", [JSON.stringify(Object.fromEntries((await q("select domaene d from public.kv_zeilen_domaenen")).flatMap((r) => [["lies_zeile." + r.d, "ein"], ["schreib_zeile." + r.d, "ein"]])))]);
  for (const k of Object.keys(werte)) await schreiben(k, werte[k]());
}, 300000);
afterAll(async () => { await db?.close(); });

describe("nur, was neu ist", () => {
  it("① ② nach jeder Änderung liest die App dasselbe wie die volle Tür, und nur Neues reist", async () => {
    const apps = WER.map((k) => app(k)); let gespart = 0, voll = 0, vergleiche = 0;
    for (let i = 0; i < 60; i++) {
      const k = eins(Object.keys(werte)), was = Math.floor(zufall() * 9);
      if (was === 0) await schreiben(k, werte[k]());
      else if (was === 1) await dienst(() => q("update public.kv_zeilen set daten = '{\"id\":\"neu\"}'::jsonb where (schluessel, teil, eintrag_id) in (select schluessel, teil, eintrag_id from public.kv_zeilen where schluessel = $1 limit 1)", [k]));
      else if (was === 2) await dienst(() => q("delete from public.kv_zeilen where (schluessel, teil, eintrag_id) in (select schluessel, teil, eintrag_id from public.kv_zeilen where schluessel = $1 limit 1)", [k]));
      else if (was === 3) await dienst(() => q("update public.kv_zeilen_form set form = form || jsonb_build_object('l', $2::int) where schluessel = $1", [k, i]));
      else if (was === 4) await q("update public.app_config set value = value || jsonb_build_object('lies_zeile.msgs', case when value ->> 'lies_zeile.msgs' = 'ein' then 'aus' else 'ein' end) where key = 'read_from'");
      else if (was === 5) await dienst(() => q("update public.app_state set updated_at = clock_timestamp() where key = $1", [k]));
      for (const a of apps) {
        const n = a.rufe.length; let ist;
        if (zufall() < 0.5) { ist = {}; for (const x of KEYS) ist[x] = await a.st.get(x); } else ist = await a.st.getViele(KEYS);
        for (const x of KEYS) { const w = await soll(a.wer.k, x), e = einfach(ist[x]) ?? null; vergleiche += 1; expect(e, `${i} ${a.wer.k.drole} ${x} ${was}`).toEqual(w); }
        for (const [, , d] of a.rufe.slice(n)) for (const z of d || []) { if (z.quelle === "unveraendert") { gespart += 1; expect(z.value).toBe(null); } else if (z.da) voll += 1; }
      }
    }
    expect(vergleiche).toBe(60 * 4 * KEYS.length); expect(gespart).toBeGreaterThan(voll * 3); expect(voll).toBeGreaterThan(20);
  }, 300000);

  it("③ das Recht zuerst ; der Abdruck allein ist nicht zu haben", async () => {
    await q("update public.app_config set value = value || '{\"lies_zeile.msgs\":\"ein\"}' where key = 'read_from'"); await schreiben("state:msgs", werte["state:msgs"]());
    const [voll] = await als(WER[0], "select * from public.kv_zeilen_neu_lesen($1)", [["state:msgs"]]); expect(voll.quelle).toBe("zeilen"); expect(voll.stand).toMatch(/^[0-9a-f]{32}$/);
    expect((await als(WER[0], "select quelle from public.kv_zeilen_neu_lesen($1, $2)", [["state:msgs"], [voll.stand]]))[0].quelle).toBe("unveraendert");
    const [ma] = await als(WER[3], "select * from public.kv_zeilen_neu_lesen($1, $2)", [["state:msgs"], [voll.stand]]);
    expect([ma.quelle, ma.grund, ma.da, ma.value, ma.stand, ma.version]).toEqual(["blob", "verweigert", false, null, null, null]);
    await expect(als(WER[0], "select public.kv_zeilen_lesestand('state:msgs')")).rejects.toThrow(/permission denied/);
    await expect(als(WER[0], "select * from public.kv_zeilen_neu_lesen($1)", [Array.from({ length: 61 }, (_, i) => "k" + i)])).rejects.toThrow(/zu viele/);
    expect((await q("select has_function_privilege('anon', 'public.kv_zeilen_neu_lesen(text[],text[])', 'execute') a"))[0].a).toBe(false);
  });

  it("④ ohne die Tür wie gestern, ein Versuch ; anderes Konto : nichts gemerkt ; Inverse", async () => {
    const a = app(WER[0], { ohneTuer: true }); const eins1 = einfach(await a.st.get("state:msgs")); await a.st.get("state:msgs");
    expect(eins1).toEqual(await soll(WER[0], "state:msgs")); expect(a.rufe.map((r) => r[0])).toEqual(["kv_zeilen_neu_lesen", "kv_zeilen_lesen", "kv_zeilen_lesen"]);
    const b = app(WER[0]); await b.st.get("state:msgs"); await b.st.get("state:msgs"); b.wer.k = WER[1]; await b.st.get("state:msgs");
    expect(b.rufe.map((r) => r[1].p_staende[0] !== null)).toEqual([false, true, false]);
    await db.exec(INV); await expect(q("select * from public.kv_zeilen_neu_lesen('{}')")).rejects.toThrow(/does not exist/);
  });
});
