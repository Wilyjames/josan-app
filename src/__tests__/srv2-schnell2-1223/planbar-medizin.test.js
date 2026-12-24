// ============================================================
//  SRV2-SCHNELL (23.12.2026, compte 4) · 20261223639000 — le oui / non du médical : un jugement par tranche entre deux échéances ; l'app demande par paquets.
//  PGlite, arbre entier, droits de PRODUCTION, 15 profils du bureau et un Mitarbeiter.
//   ① même réponse, à l'octet, pour CHAQUE profil (réponse ou refus), les deux régimes, le contrôle « après changement » allumé et éteint ; personnes sans dossier,
//      pièces sans date, dates illisibles, avec heure et fuseau, le jour même de l'échéance, la veille, le lendemain, en double, supprimées ;
//   ② mêmes refus : question mal faite, hors de l'horizon, trop de questions ; ③ 2 000 questions bien plus vite ; pose, rejeu, inverse, corps inattendu ;
//   ④ l'app : paquets de 500, l'un après l'autre, chaque question une fois ; un paquet tombé ne coûte que le sien ; un refus arrête la suite ; un autre compte ne reçoit rien.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { basisAufbauen, als, DROLES } from "../droits-fuites/_basis.js";
import { medizinProfilSetzen, medizinRpcSetzen, medizinZuruecksetzen, medizinAbwarten, medizinAbonnieren, urteilLesen, lokalerTag, MEDIZIN_PAKET } from "../../modules/verwaltung/medizinUrteil.js";

const N = "20261223639000_planbar_medizin_tranchen_1223";
const MIG = fs.readFileSync(path.join(process.cwd(), `supabase/migrations/${N}.sql`), "utf8"), INV = fs.readFileSync(path.join(process.cwd(), `supabase/rollback/${N}_inverse.sql`), "utf8");
const P = (n) => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + n); return lokalerTag(d); };
let s = 7; const r = (n) => { s = (Math.imul(s, 1103515245) + 12345) >>> 0; return (s >>> 12) % n; };
const TYPEN = [["a", "Bahnarzt", true], ["b", "Psychologische", 1], ["c", "G25", true], ["d", "Hör", false, ["SIPO", "ARB"]], ["e", "Seh", false, ["HIB", "SIPO"]], ["f", "ohne Klasse", false, ["SAS"]], ["g", "für niemand", false, []], ["h", "Schein", true]]
  .map(([id, name, pflicht, f]) => ({ id, name, pflicht, kategorie: id === "f" ? "" : id === "h" ? "schein" : "medizinisch", voraussetzungFuerFunktionen: f }));
const DOKS = []; for (let m = 0; m < 40; m++) for (const t of TYPEN) for (let k = r(4); k > 0; k--) DOKS.push({ id: `d${m}${t.id}${k}`, mitarbeiterId: "m" + m, typId: t.id, createdAt: r(2) ? "2026-01-15T08:00:00Z" : "2026-09-01T08:00:00Z",
  ablaufAm: [P(r(100) - 40), P(r(100) - 40) + "T23:30:00Z", P(r(100) - 40) + "T08:00", "", null, "quatsch", "2026-13-45", 5, P(400), P(0)][r(10)], pruefung: [null, { status: "geprueft" }, { status: "ungueltig" }, { status: "x" }][r(4)], deletedAt: r(8) ? null : "x", ...(r(5) ? {} : { pruefungOffenSeit: "x" }) });
const KANTE = [-1, 0, 1].flatMap((d) => DOKS.filter((x) => /^\d{4}-\d\d-\d\d$/.test(x.ablaufAm) && x.ablaufAm !== "2026-13-45" && x.ablaufAm < P(55) && x.ablaufAm > P(-40)).slice(0, 60).map((x) => { const t = new Date(x.ablaufAm + "T12:00:00"); t.setDate(t.getDate() + d); return { maId: x.mitarbeiterId, datum: lokalerTag(t) }; }));
const FRAGEN = [...Array.from({ length: 43 }, (_, m) => Array.from({ length: 12 }, (_, d) => ({ maId: "m" + m, datum: P(d * 8 - 38) }))).flat(), ...KANTE, { maId: " m1 ", datum: P(3) }, { maId: "m1", datum: P(3) }, { maId: 5, datum: P(3) }];
const torBauen = () => { let da, auf; const erreicht = new Promise((x) => { da = x; }), offen = new Promise((x) => { auf = x; }); return { erreicht, auf, halten: () => { da(); return offen; } }; };
let db; const q = async (t, p) => (await db.query(t, p)).rows;
const setzen = (k, v) => q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1", [k, JSON.stringify(v)]);
const ruf = async (f) => { try { return (await q("select public.planbar_medizinisch($1::jsonb)::text r", [typeof f === "string" ? f : JSON.stringify(f)]))[0].r; } catch (e) { return `${e.code} ${e.message}`; } };
const aufnahme = async () => { const o = {};
  for (const regel of ["nur_abgelaufen", "auch_fehlend"]) for (const p046 of ["an", "aus"]) { await setzen("app:stammdaten", { mitarbeiter: [], dokumentRegel: regel }); await q("update public.app_config set value = value || $1::jsonb where key = 'read_from'", [JSON.stringify({ "verwaltung:pruefung_nach_aenderung": p046 })]);
    for (const d of [...DROLES, "ma"]) o[`${regel}/${p046}/${d}`] = await als(db, d, () => ruf(FRAGEN)); }
  for (const [n, f] of Object.entries({ leer: [], objekt: "{}", ohneMa: [{ datum: P(1) }], datum: [{ maId: "m1", datum: "2026-02-31" }], form: [{ maId: "m1", datum: "morgen" }], fern: [FRAGEN[0], { maId: "m1", datum: P(300) }], viele: Array(5001).fill(FRAGEN[0]) })) o["absage/" + n] = await als(db, "einsatzleiter", () => ruf(f));
  return o; };
const form = async () => (await q("select md5(pg_get_functiondef(p.oid) || coalesce(p.proacl::text, '')) m from pg_proc p where p.oid = 'public.planbar_medizinisch(jsonb)'::regprocedure"))[0].m;

beforeAll(async () => { db = await basisAufbauen(); await db.exec(INV); await db.exec("set session_replication_role = replica"); await setzen("state:verwaltung", { dokumentTypen: TYPEN, maDokumente: DOKS, maFunktionen: {} }); }, 300000);
afterAll(async () => { await db?.close(); }); afterEach(() => { medizinZuruecksetzen(); });

describe("20261223639000 : planbar_medizinisch, un jugement par tranche", () => {
  it("①②③", async () => {
    const vf = await form(), vor = await aufnahme(); await db.exec(MIG); expect(await form()).not.toBe(vf); const nach = await aufnahme();
    for (const k of Object.keys(vor)) expect(nach[k], k).toBe(vor[k]);
    const antwort = JSON.parse(vor["auch_fehlend/an/einsatzleiter"]); expect(antwort.length).toBe(FRAGEN.length); expect(new Set(antwort.map((x) => JSON.stringify(x.gruende))).size).toBeGreaterThan(20); expect(antwort.some((x) => x.planbar) || JSON.parse(vor["nur_abgelaufen/aus/einsatzleiter"]).some((x) => x.planbar)).toBe(true);
    expect(vor["auch_fehlend/an/einsatzleiter"]).not.toBe(vor["nur_abgelaufen/an/einsatzleiter"]); expect(vor["nur_abgelaufen/an/einsatzleiter"]).not.toBe(vor["nur_abgelaufen/aus/einsatzleiter"]);
    expect(vor["auch_fehlend/an/ma"]).toMatch(/^42501/); expect(Object.entries(vor).filter(([k]) => k.startsWith("absage/")).filter(([, v]) => /^22023/.test(v)).length).toBe(6);
    // un jour à la fois, dans le désordre : pareil que tout ensemble
    const einzeln = await als(db, "lohn", async () => { const o = []; for (const f of FRAGEN.slice(0, 120).reverse()) o.unshift(JSON.parse(await ruf([f]))[0]); return o; }); expect(einzeln).toEqual(JSON.parse(await als(db, "lohn", () => ruf(FRAGEN.slice(0, 120)))));
    const VIELE = Array.from({ length: 2000 }, (_, i) => ({ maId: "m" + (i % 40), datum: P((i / 40 | 0) - 20) })), zeit = async () => { const a = performance.now(); await als(db, "lohn", () => ruf(VIELE)); return performance.now() - a; };
    const neu = Math.min(await zeit(), await zeit()); const mit = await form(); await db.exec(MIG); expect(await form()).toBe(mit); await db.exec(INV); expect(await form()).toBe(vf); await db.exec(INV); expect(await form()).toBe(vf); const alt = await zeit(); expect(alt / neu).toBeGreaterThan(4);
    await db.exec("begin"); await db.exec("create or replace function public.planbar_medizinisch(p_fragen jsonb) returns jsonb language plpgsql stable security definer set search_path = public, pg_temp as $$ begin return null; end $$"); await db.exec(MIG); expect((await q("select prosrc s from pg_proc where proname = 'planbar_medizinisch'"))[0].s).toBe(" begin return null; end "); await db.exec("rollback"); await db.exec(MIG);
  }, 300000);

  const fragen = (n, ab = 0) => { const l = Array.from({ length: n }, (_, i) => ({ maId: "p" + (i + ab), datum: P(1) })); return { l, stand: () => l.map((f) => urteilLesen(f).stand) }; };
  it("④ paquets l'un après l'autre, chaque question une fois", async () => {
    const pakete = []; let offen = 0, zugleich = 0, gemeldet = 0; medizinProfilSetzen("einsatzleiter"); await Promise.resolve(); const ab = medizinAbonnieren(() => { gemeldet++; });
    const tor = torBauen();   // le deuxième paquet attend un signal, jamais une durée : la machine peut être lente
    medizinRpcSetzen(async (f) => { offen++; zugleich = Math.max(zugleich, offen); pakete.push(f); if (pakete.length === 2) await tor.halten(); else await Promise.resolve(); offen--; return f.map(() => ({ planbar: true, gruende: [] })); });
    const x = fragen(1800); x.stand(); await tor.erreicht; expect(new Set(x.stand())).toEqual(new Set(["da", "offen"])); tor.auf(); await medizinAbwarten();   // relues pendant la route : pas renvoyées
    expect(new Set(x.stand())).toEqual(new Set(["da"])); expect(pakete.map((p) => p.length)).toEqual([500, 500, 500, 300]); expect(MEDIZIN_PAKET).toBe(500); expect(zugleich).toBe(1); expect(new Set(pakete.flat().map((f) => f.maId)).size).toBe(1800); expect(gemeldet).toBe(1); ab();
  });
  it("④ un paquet tombé ne coûte que le sien ; un refus arrête la suite ; jamais la réponse d'un autre compte", async () => {
    medizinProfilSetzen("lohn"); let n = 0; medizinRpcSetzen(async (f) => { if (++n === 2) throw Object.assign(new Error("timeout"), { code: "57014" }); return f.map(() => ({ planbar: false, gruende: [{ motiv: "fehlt", funktionen: [] }] })); });
    const x = fragen(1500); x.stand(); await medizinAbwarten(); expect(n).toBe(3); expect(x.stand().map((v) => v[0]).join("")).toBe("d".repeat(500) + "f".repeat(500) + "d".repeat(500));
    medizinZuruecksetzen(); medizinProfilSetzen("lohn"); n = 0; medizinRpcSetzen(async () => { n++; throw Object.assign(new Error("nein"), { code: "42501" }); }); const y = fragen(1500); y.stand(); await medizinAbwarten(); expect(n).toBe(1); expect(new Set(y.stand())).toEqual(new Set(["fehler"]));
    medizinZuruecksetzen(); medizinProfilSetzen("lohn"); n = 0; const tor = torBauen(); medizinRpcSetzen(async (f) => { n++; await tor.halten(); return f.map(() => ({ planbar: true, gruende: [] })); }); const z = fragen(1200); z.stand(); await tor.erreicht; medizinProfilSetzen("einsatzleiter"); tor.auf(); await new Promise((f) => setTimeout(f, 50)); expect(n).toBe(1); medizinRpcSetzen(async (f) => f.map(() => ({ planbar: false, gruende: [] }))); expect(new Set(z.stand())).toEqual(new Set(["offen"])); await medizinAbwarten(); expect(urteilLesen(z.l[0]).urteil.planbar).toBe(false);
  });
});
