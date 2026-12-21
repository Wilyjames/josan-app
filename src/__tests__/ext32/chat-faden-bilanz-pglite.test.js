// ============================================================
//  EXT-32 · 28.10.2026 — Audit 26.10 P10/P11 : chat_faden_bilanz (20261030390200).
//   ① le bilan du serveur == celui du client d'aujourd'hui (chatBilanz, et
//     zusammenLegen pour le badge) sur des fils variés : doublons d'id entre
//     fragments et dans un fil, ids « faux », messages nuls, gelesenVon absent
//     ou en chaîne, vonId numérique, sans lecteur ;
//   ② la dernière ligne et le nom de l'homme comme `abteilungPosteingang` ;
//   ③ 16 rôles : la RPC rend exactement les groupes dont le rôle lit au moins
//     une clé par un SELECT direct (même RLS, aucun droit en plus ni en moins) ;
//   ④ anon refusé ; hors chat:konv:% ignoré ; bornes ; rien d'écrit ; rejouable.
//  ROUGE SANS LA MIGRATION (EXT32_CHAT_OHNE=1). DONNÉES INVENTÉES.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { readFileSync } from "node:fs";
import process from "node:process";
import { r32Base } from "../w4/_r32.js";
import { ROLLEN_16 } from "../../../scripts/w4/rollen-tabelle.mjs";
import { ROLLE_ZU_DROLE } from "../../lib/rechteSpeicher.js";
import { chatBilanz } from "../../modules/chat/logic.js";

const MIGRATION = "20261030390200_ext32_chat_faden_bilanz.sql";
const OHNE = process.env.EXT32_CHAT_OHNE === "1";
const ROLLEN = ROLLEN_16.map(([r]) => r);
const uid = (i) => `00000000-0000-4000-8000-0000000e34${String(i).padStart(2, "0")}`;
const SUB = Object.fromEntries(ROLLEN.map((r, i) => [r, uid(i)]));
const K = (id) => "chat:konv:" + id;

// Le fusionneur du client (chat/repository.js zusammenLegen), recopié tel quel pour la référence.
function zusammenLegen(speicher) {
  const gesehen = new Set(); const messages = [];
  for (const s of speicher) for (const m of (s.store && s.store.messages) || []) {
    const k = m && m.id ? String(m.id) : null;
    if (k) { if (gesehen.has(k)) continue; gesehen.add(k); }
    messages.push(m);
  }
  return { messages };
}
const msg = (id, ts, extra = {}) => ({ id, ts, text: "t" + id, vonName: "M1 Muster", vonId: "ma1", gelesenVon: [], ...extra });
const FAEDEN = {
  "a_lohn_m1": { messages: [msg("1", "2026-10-28T08:00Z"), msg("2", "2026-10-28T09:00Z", { vonRolle: "lohn", vonName: "Büro", vonId: "gf", gelesenVon: ["ma1"] }),
    msg("3", "2026-10-28T10:00Z", { gelesenVon: ["gf"] }), msg("3", "2026-10-28T10:00Z"), null, msg("", "2026-10-28T11:00Z", { text: "ohne id" }),
    msg(0, "2026-10-28T11:30Z"), msg("4", "2026-10-28T12:00Z", { gelesenVon: "gf,xy" }), msg("5", "2026-10-28T12:30Z", { gelesenVon: undefined, vonId: 7 })],
    archiviertAm: "2026-10-28T13:00Z", archiviertVon: "gf" },
  "b_baustelle-x_b1": { messages: [msg("f1", "2026-10-27T08:00Z"), msg("f2", "2026-10-27T09:00Z", { vonId: "gf" })] },
  "b_baustelle-x_b1_frag": { messages: [msg("f2", "2026-10-27T09:00Z", { gelesenVon: ["gf"] }), msg("f3", "2026-10-27T10:00Z", { vonName: "—" })] },
  "leer": { messages: [] },
  "kaputt": { messages: "nein" },
};
const GRUPPEN = [["a_lohn_m1"], ["b_baustelle-x_b1", "b_baustelle-x_b1_frag"], ["fehlt"], ["leer"], ["kaputt"], ["fehlt", "b_baustelle-x_b1_frag"]];
const json = (o) => JSON.parse(JSON.stringify(o));   // ce que le serveur a vraiment (undefined tombe)

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(rolle, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: SUB[rolle], user_role: rolle, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
const bilanz = (gruppen, mich, dedup = true) =>
  q("select * from public.chat_faden_bilanz($1::jsonb, $2, $3) order by gruppe", [JSON.stringify(gruppen.map((g) => g.map(K))), mich, dedup]);

beforeAll(async () => {
  db = await r32Base(OHNE ? { ohne: [MIGRATION] } : undefined);
  for (const [i, r] of ROLLEN.entries()) {
    const ma = r === "mitarbeiter";
    await db.query("insert into auth.users (id, email) values ($1, $2) on conflict do nothing", [uid(i), `${r}.ext32c@test`]);
    await db.query("insert into public.profiles (id, email, role, drole) values ($1, $2, $3, $4) on conflict (id) do nothing",
      [uid(i), `${r}.ext32c@test`, ma ? "mitarbeiter" : "disposition", ma ? null : ROLLE_ZU_DROLE[r]]);
  }
  for (const [id, store] of Object.entries(FAEDEN))
    await db.query("insert into public.app_state (key, value, version) values ($1, $2, 3) on conflict (key) do update set value = excluded.value", [K(id), JSON.stringify(store)]);
  await db.query("insert into public.app_state (key, value) values ('state:ext32-chat', '{\"messages\":[1]}') on conflict (key) do nothing");
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("EXT-32 P10/P11 — chat_faden_bilanz", () => {
  it("① le compte et le non-lu du serveur == chatBilanz du client (badge : fusion ; boîte : fil tel quel)", async () => {
    for (const mich of ["gf", "ma1", null]) {
      for (const dedup of [true, false]) {
        const z = await bilanz(GRUPPEN, mich, dedup);
        const erwartet = [];
        GRUPPEN.forEach((g, gi) => {
          const da = g.filter((id) => FAEDEN[id]);
          if (!da.length) return;
          const speicher = da.map((id) => ({ id, store: json(FAEDEN[id]) }));
          // Un `messages` qui n'est pas un tableau (donnée corrompue) : la boîte le lit vide ; le badge d'aujourd'hui
          // itérait sur les CARACTÈRES d'une chaîne (`for…of`). Le serveur le lit vide partout — écart voulu, voir ⑤.
          const roh = dedup ? zusammenLegen(speicher.map((s) => ({ ...s, store: { messages: Array.isArray(s.store.messages) ? s.store.messages : [] } }))).messages
            : speicher.flatMap((s) => (Array.isArray(s.store.messages) ? s.store.messages : []));
          const b = chatBilanz({ messages: roh.filter(Boolean) }, mich);
          erwartet.push({ gruppe: gi, anzahl: b.gesamt, ungelesen: b.ungelesen });
        });
        expect(z.map((r) => ({ gruppe: r.gruppe, anzahl: r.anzahl, ungelesen: r.ungelesen })), `mich=${mich} dedup=${dedup}`).toEqual(erwartet);
      }
    }
  });
  it("② dernière ligne, nom de l'homme, archive, versions", async () => {
    const [a] = await bilanz([["a_lohn_m1"]], "gf", false);
    const ms = FAEDEN.a_lohn_m1.messages.filter(Boolean);
    const letzte = json(ms[ms.length - 1]);
    expect(a.letzte).toEqual({ ts: letzte.ts, text: letzte.text, vonName: letzte.vonName, vonRolle: null });
    const vonMa = [...ms].reverse().find((m) => m && !m.vonRolle && m.vonName && m.vonName !== "—");
    expect(a.von_ma[0]).toEqual({ vonName: vonMa.vonName, vonId: vonMa.vonId });
    expect(a.archiviert_am).toBe("2026-10-28T13:00Z");
    expect(a.archiviert_von).toBe("gf");
    expect(a.versionen).toEqual({ [K("a_lohn_m1")]: 3 });
    const [b] = await bilanz([["b_baustelle-x_b1_frag"]], "gf", false);
    expect(b.von_ma.map((x) => x.vonName)).toEqual(["M1 Muster"]);   // « — » n'est pas un nom
    expect(JSON.stringify(a)).not.toContain("gelesenVon");
  });
  it("③ 16 rôles : les groupes rendus == ceux dont le rôle lit une clé en direct", async () => {
    const lesend = [];
    for (const r of ROLLEN) {
      const direkt = new Set((await als(r, () => q("select key from public.app_state where key like 'chat:konv:%'"))).map((x) => x.key));
      const erwartet = GRUPPEN.map((g, i) => (g.some((id) => direkt.has(K(id))) ? i : null)).filter((x) => x != null);
      const z = await als(r, () => bilanz(GRUPPEN, "gf"));
      expect(z.map((x) => x.gruppe), r).toEqual(erwartet);
      if (erwartet.length) lesend.push(r);
    }
    expect(lesend.length, "aucun rôle ne lit un fil").toBeGreaterThan(0);
  });
  it("⑤ écart voulu, nommé : `messages` non-tableau compte 0 (le badge d'avant comptait les caractères d'une chaîne)", async () => {
    const z = await bilanz([["kaputt"]], "gf", true);
    expect(z.map((r) => [r.anzahl, r.ungelesen])).toEqual([[0, 0]]);
    expect(zusammenLegen([{ store: FAEDEN.kaputt }]).messages).toHaveLength(4);   // ce que faisait le client
  });
  it("④ anon refusé ; hors chat:konv:% ignoré ; bornes ; STABLE, invoker ; rejouable", async () => {
    expect((await q("select has_function_privilege('anon', 'public.chat_faden_bilanz(jsonb, text, boolean)', 'execute') d"))[0].d).toBe(false);
    expect(await q("select * from public.chat_faden_bilanz('[[\"state:ext32-chat\"]]'::jsonb, 'gf')")).toEqual([]);
    expect(await q("select * from public.chat_faden_bilanz('\"kein array\"'::jsonb, 'gf')")).toEqual([]);
    const viele = Array.from({ length: 205 }, (_, i) => (i === 202 ? [K("a_lohn_m1")] : [K("fehlt" + i)]));
    expect(await q("select gruppe from public.chat_faden_bilanz($1::jsonb, 'gf')", [JSON.stringify(viele)])).toEqual([]);
    expect((await q("select provolatile v, prosecdef s from pg_proc where proname = 'chat_faden_bilanz'"))[0]).toEqual({ v: "s", s: false });
    await db.exec(__anwenden(() => readFileSync(`supabase/migrations/${MIGRATION}`, "utf8")));
    expect((await q("select count(*)::int n from pg_proc where proname = 'chat_faden_bilanz'"))[0].n).toBe(1);
  });
});
