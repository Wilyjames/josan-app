// ============================================================
//  12.11.2026 · SMART CH3 — 20261112420100 : l'Auftragsbuch et les « Später » sur le COMPTE,
//  sous un vrai Postgres (PGlite), monde team-t2k (comptes INVENTÉS), et le vrai client
//  (`src/modules/smart/auftragRepository.js`) avec les vraies fonctions de `lib/`.
//  ① AUS (défaut) : les deux portes refusent (42501), rien n'est rangé ;
//  ② EIN : un ordre posé sur l'appareil A de Tom se lit sur l'appareil B de Tom ;
//  ③ jamais sur un autre compte (Eva), jamais pour anon, ni pour un compte inactif ;
//  ④ deux appareils qui écrivent en même temps : rien ne se perd (PT409 → relire, fusionner ; 40001 avant 420800) ;
//  ⑤ la migration : additive, rejouable, table illisible en direct.
//  Rouge sans 420100 (M_ROT=1).
// ============================================================
import process from "node:process";
import { readFileSync } from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als, KONTEN } from "../team-t2k/_welt.js";
import { migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";
import { kontoSpeicher, KONTO_ERBE_KEY, kontoSchluessel } from "../../modules/smart/auftragRepository.js";
import { auftragNeu, auftragMerken, auftraegeLesen, auftragSetzen, AUFTRAEGE_KEY, STUFE, STAND } from "../../lib/assistent/auftraege.js";
import { spaeter, aufschuebeLesen } from "../../lib/smart/aufschub.js";

export const ABLAGE = "20261112420100_smart_konto_ablage.sql";
const ROT = process.env.M_ROT === "1";
let db;

const schalter = (wert) => db.query(
  "insert into public.app_config (key, value) values ('read_from', jsonb_build_object('smart.auftragsbuch_server', $1::text)) "
  + "on conflict (key) do update set value = coalesce(public.app_config.value, '{}'::jsonb) || jsonb_build_object('smart.auftragsbuch_server', $1::text)", [wert]);

/** Un appareil : son localStorage à lui, et la porte du compte `wer`. */
function geraet(wer) {
  const m = new Map();
  const lokal = { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => { m.set(k, String(v)); }, removeItem: (k) => { m.delete(k); }, _m: m };
  const rpc = (name, args) => als(db, wer, () => db.query(`select public.${name}(${Object.keys(args).map((k, i) => `${k} => $${i + 1}`).join(", ")}) r`,
    Object.values(args).map((v) => (v !== null && typeof v === "object" ? JSON.stringify(v) : v)))).then((x) => x.rows[0].r, (e) => { const f = new Error(e.message); f.code = e.code; throw f; });
  const sp = kontoSpeicher({ lokal, rpc, konto: async () => (wer ? KONTEN[wer].sub : null) });
  return { sp, lokal, rpc };
}
const code = (p) => p.then(() => "ok", (e) => e.code);
const neu = (titel, zeit) => auftragNeu({ titel, stufe: STUFE.VORBEREITEN, person: "Tom Leiter", zeit });

beforeAll(async () => {
  if (!ROT) expect(migrationsListe()).toContain(ABLAGE);
  db = await weltAufbauen({ ohne: ROT ? [ABLAGE] : [] });
}, 600000);
afterAll(async () => { await db?.close(); });

describe("① AUS par défaut", () => {
  it("les deux portes refusent 42501 ; rien n'est rangé", async () => {
    const { rpc } = geraet("tom");
    expect(await code(rpc("smart_konto_lesen", { p_art: "auftraege" }))).toBe("42501");
    expect(await code(rpc("smart_konto_schreiben", { p_art: "auftraege", p_wert: [], p_stand: 0 }))).toBe("42501");
    expect((await db.query("select count(*)::int n from public.smart_konto_ablage")).rows[0].n).toBe(0);
  });
});

describe("② ③ EIN : le même compte sur deux appareils, et lui seul", () => {
  it("un ordre posé sur l'appareil A se lit sur l'appareil B du même compte", async () => {
    await schalter("ein");
    const a = geraet("tom"), b = geraet("tom");
    expect(await a.sp.laden()).toBe(true);
    expect(auftragMerken(a.sp, neu("LN der Woche vorbereiten", "2026-11-12T08:00:00.000Z"))).toHaveLength(1);
    await a.sp.warten();
    expect(auftraegeLesen(b.sp)).toEqual([]);                     // B n'a pas encore lu le compte
    expect(await b.sp.laden()).toBe(true);
    const l = auftraegeLesen(b.sp);
    expect(l.map((x) => x.titel)).toEqual(["LN der Woche vorbereiten"]);
    // B le solde ; A le lit soldé.
    expect(auftragSetzen(b.sp, l[0].id, STAND.ERLEDIGT).auftrag.stand).toBe(STAND.ERLEDIGT);
    await b.sp.warten();
    expect(await a.sp.laden()).toBe(true);
    expect(auftraegeLesen(a.sp)[0].stand).toBe(STAND.ERLEDIGT);
  });
  it("les « Später » voyagent aussi", async () => {
    const a = geraet("tom"), b = geraet("tom");
    await a.sp.laden();
    expect(spaeter(a.sp, { aufgabe: { id: "regel:x", stand: "offen", anzahl: 1 }, wer: "Tom Leiter", jetzt: "2026-11-12T09:00:00.000Z" })).toHaveLength(1);
    await a.sp.warten();
    await b.sp.laden();
    expect(aufschuebeLesen(b.sp).map((x) => x.id)).toEqual(["regel:x"]);
  });
  it("Eva ne lit rien de Tom ; anon et un compte inactif sont refusés ; la table est illisible en direct", async () => {
    const e = geraet("eva");
    expect(await e.sp.laden()).toBe(true);
    expect(auftraegeLesen(e.sp)).toEqual([]);
    expect(aufschuebeLesen(e.sp)).toEqual([]);
    expect(await code(geraet(null).rpc("smart_konto_lesen", { p_art: "auftraege" }))).toBe("42501");
    expect(await code(geraet(null).rpc("smart_konto_schreiben", { p_art: "auftraege", p_wert: [], p_stand: 0 }))).toBe("42501");   // 420800 : REVOKE ALL FROM public, anon
    expect((await db.query("select has_function_privilege('anon', 'public.smart_konto_schreiben(text, jsonb, integer)', 'execute') a")).rows[0].a).toBe(false);
    expect(await code(geraet("alt").rpc("smart_konto_lesen", { p_art: "auftraege" }))).toBe("42501");
    expect(await code(geraet("tom").rpc("smart_konto_lesen", { p_art: "passwoerter" }))).toBe("22023");
    expect(["42501", 0]).toContain(await als(db, "eva", () => db.query("select count(*)::int r from public.smart_konto_ablage")).then((x) => x.rows[0].r, (er) => er.code));
  });
  it("le Mitarbeiter range ses ordres comme le bureau (16 profils)", async () => {
    const a = geraet("anna"), b = geraet("anna");
    await a.sp.laden();
    auftragMerken(a.sp, auftragNeu({ titel: "Stunden bestätigen", stufe: STUFE.VORBEREITEN, person: "Anna Arndt", zeit: "2026-11-12T07:00:00.000Z" }));
    await a.sp.warten();
    await b.sp.laden();
    expect(auftraegeLesen(b.sp).map((x) => x.titel)).toEqual(["Stunden bestätigen"]);
  });
  it("la porte refuse une liste mal formée (22023)", async () => {
    const { rpc } = geraet("eva");
    expect(await code(rpc("smart_konto_schreiben", { p_art: "auftraege", p_wert: { a: 1 }, p_stand: 0 }))).toBe("22023");
    expect(await code(rpc("smart_konto_schreiben", { p_art: "auftraege", p_wert: [1, 2], p_stand: 0 }))).toBe("22023");
    expect(await code(rpc("smart_konto_schreiben", { p_art: "auftraege", p_wert: Array.from({ length: 201 }, () => ({})), p_stand: 0 }))).toBe("22023");
  });
});

describe("④ deux appareils en même temps", () => {
  it("chacun pose un ordre sans avoir lu l'autre : les deux restent", async () => {
    const a = geraet("eva"), b = geraet("eva");
    await a.sp.laden(); await b.sp.laden();
    auftragMerken(a.sp, auftragNeu({ titel: "A", stufe: STUFE.VORBEREITEN, person: "Eva Einsatz", zeit: "2026-11-12T10:00:00.000Z" }));
    auftragMerken(b.sp, auftragNeu({ titel: "B", stufe: STUFE.VORBEREITEN, person: "Eva Einsatz", zeit: "2026-11-12T10:01:00.000Z" }));
    await Promise.all([a.sp.warten(), b.sp.warten()]);
    await a.sp.laden(); await b.sp.laden();
    expect(auftraegeLesen(a.sp).map((x) => x.titel)).toEqual(["B", "A"]);
    expect(auftraegeLesen(b.sp).map((x) => x.titel)).toEqual(["B", "A"]);
    expect(await code(geraet("eva").rpc("smart_konto_schreiben", { p_art: "auftraege", p_wert: [], p_stand: 0 }))).toBe("PT409");   // 20261112420800 : PT409, jamais 40001 (PostgREST rejoue les 40001, règle CPU 21.10)
  });
  it("432560 (remplace 420800) : un « stand » périmé reçoit PT409 (jamais 40001) ; le client relit, fusionne, rien ne se perd", async () => {
    const a = geraet("eva"), b = geraet("eva");
    await a.sp.laden(); await b.sp.laden();
    const codes = [];
    const echt = a.sp;
    auftragMerken(b.sp, auftragNeu({ titel: "C", stufe: STUFE.VORBEREITEN, person: "Eva Einsatz", zeit: "2026-11-12T10:02:00.000Z" }));
    await b.sp.warten();
    // a écrit sur son stand d'avant : le serveur refuse une fois en PT409, a relit et réécrit
    const spion = kontoSpeicher({ lokal: a.lokal, konto: async () => KONTEN.eva.sub,
      rpc: (n, x) => a.rpc(n, x).catch((e) => { codes.push(e.code); throw e; }) });
    await spion.laden();
    await b.sp.laden();
    auftragMerken(b.sp, auftragNeu({ titel: "D", stufe: STUFE.VORBEREITEN, person: "Eva Einsatz", zeit: "2026-11-12T10:03:00.000Z" }));
    await b.sp.warten();
    auftragMerken(spion, auftragNeu({ titel: "E", stufe: STUFE.VORBEREITEN, person: "Eva Einsatz", zeit: "2026-11-12T10:04:00.000Z" }));
    await spion.warten();
    expect(codes).toEqual(["PT409"]);
    await echt.laden();
    expect(auftraegeLesen(echt).map((x) => x.titel).slice(0, 3)).toEqual(["E", "D", "C"]);
  });
  it("la vieille liste de l'appareil passe au premier compte, et à lui seul", async () => {
    const g = geraet("tom");
    g.lokal.setItem(AUFTRAEGE_KEY, JSON.stringify([neu("vom Gerät", "2026-11-01T08:00:00.000Z")]));
    await g.sp.laden();
    expect(g.lokal.getItem(KONTO_ERBE_KEY)).toBe(KONTEN.tom.sub);
    expect(auftraegeLesen(g.sp).map((x) => x.titel)).toContain("vom Gerät");
    // Le même appareil, ouvert ensuite par Eva : elle n'hérite pas de la liste de l'appareil.
    const e = kontoSpeicher({ lokal: g.lokal, rpc: geraet("eva").rpc, konto: async () => KONTEN.eva.sub });
    await e.laden();
    expect(auftraegeLesen(e).map((x) => x.titel)).not.toContain("vom Gerät");
    expect(g.lokal.getItem(kontoSchluessel(AUFTRAEGE_KEY, KONTEN.eva.sub))).not.toContain("vom Gerät");
  });
});

describe("⑤ la migration", () => {
  it("rejouable, additive, rien pour anon", async () => {
    await spielen(db, ABLAGE);
    const sql = readFileSync(new URL("../../../supabase/migrations/" + ABLAGE, import.meta.url), "utf8");
    expect(sql).not.toMatch(/\bdelete\s+from\b/i);
    expect(sql).not.toMatch(/\bdrop\s+(table|policy|function)\b/i);
    expect(sql).not.toMatch(/grant[^;]*\banon\b/i);
    expect((await db.query("select count(*)::int n from public.smart_konto_ablage")).rows[0].n).toBeGreaterThan(0);
  });
});
