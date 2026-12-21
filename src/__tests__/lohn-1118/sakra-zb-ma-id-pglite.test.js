// ============================================================
//  LOHN 18.11.2026 — ticket ma_id : la vue Sakra des Zeitbefunde filtre par ma_id (migration NEUVE 20261118150300,
//  clé lohn:zb_ma_id_1118 AUS), sur 150000 + 150100 + 150200 posées et intactes. Deux mondes : SANS 150300 et AVEC.
//  Vraie session JWT du compte MA (« Anna Arndt »). Personnes et contenus INVENTÉS.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { basisAufbauen, als, DROLES, KONTEN } from "../droits-fuites/_basis.js";
import { emptyBlock, packWeek } from "../../lib/woche.js";

const MIG = "20261118150300_lohn_sakra_zb_ma_id.sql";
const SAKRA = "lohn:sakra_zeitbefunde_server_1118", MAID = "lohn:zb_ma_id_1118";
const ROLLEN = [...DROLES, "ma"];
const TAG = "16.11-22.11.26";
const ICH = "Anna Arndt", TEAM = "Bert Beispiel", FREMD = "Dora Dorn";
const k = (sid, n) => `s:${sid}|p:${n}`;
const GEHEIM = "GEHEIM-";
const eintrag = (sid, person, bi) => ({ sid, tag: "2026-11-16", person, ort: { weekTag: TAG, bi, d: 0 },
  quellen: { praesenz: { kanal: "einsatzleiter", wer: GEHEIM + "wer" } }, korrekturen: [{ id: `k-${sid}`, art: "abrechnung", text: GEHEIM + "text", minuten: 465 }] });
const WERT = {
  [k("s1", ICH)]: eintrag("s1", { name: ICH }, 0),                                          // sans maId, mon nom
  [k("s2", TEAM)]: eintrag("s2", { name: TEAM }, 0),                                        // mon équipe
  [k("m1", "anna arndt umbenannt")]: eintrag("m1", { name: "Anna Arndt-Umbenannt", maId: null }, 1),
  [k("m3", FREMD)]: eintrag("m3", { name: FREMD }, 1),                                      // ni l'un ni l'autre
};
WERT[k("m1", "anna arndt umbenannt")].person.maId = "__ICH__";                             // posé au décor (KONTEN.ma.maId)
WERT[k("m2", ICH)] = eintrag("m2", { name: ICH, maId: "ma-anderer-erfunden" }, 1);           // mon nom, AUTRE maId, autre bloc
function woche() {
  const b0 = emptyBlock(), b1 = emptyBlock();
  b0.titles[0] = "BANK-TEAM"; b1.titles[0] = "BANK-ANDERE";
  b0.days[0] = { ...b0.days[0], uhrzeit: "07:00-15:00" }; b1.days[0] = { ...b1.days[0], uhrzeit: "07:00-15:00" };
  const zeile = (n, maId = "", funktion = "100 SI") => ({ perDay: Array(7).fill(null).map((_, d) => (d === 0 ? { funktion, gemeldet: n, abgerechnet: "", auto: "", maId } : { funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) });
  //  19.11 (hotfix 20261119120000) : la vue équipe n'est ouverte qu'au Sakra de la cellule — le lecteur est « 150 SA »
  b0.pers = [zeile(ICH, KONTEN.ma.maId, "150 SA"), zeile(TEAM)];
  b1.pers = [zeile(FREMD)];
  return { tag: TAG, monday: new Date(2026, 10, 16).toISOString(), blocks: [b0, b1] };
}
let alt, neu;
const wert = () => JSON.parse(JSON.stringify(WERT).replaceAll("__ICH__", KONTEN.ma.maId));
async function decor(db) {
  await db.query("insert into public.app_state (key, value, version) values ($1, $2, 1)", ["plan:week:" + TAG, JSON.stringify(packWeek(woche()))]);
  await db.query("insert into public.app_state (key, value, version) values ('state:zeitbefunde', $1, 1)", [JSON.stringify(wert())]);
  await stamm(db, [{ id: KONTEN.ma.maId, name: ICH }]);
}
async function stamm(db, liste) {
  const sd = (await db.query("select value from public.app_state where key = 'app:stammdaten'")).rows[0];
  const S = sd ? JSON.parse(sd.value) : {};
  const ids = new Set(liste.map((m) => m.id));
  S.mitarbeiter = [...(Array.isArray(S.mitarbeiter) ? S.mitarbeiter : []).filter((m) => m && !ids.has(m.id)), ...liste];
  await db.query("insert into public.app_state (key, value, version) values ('app:stammdaten', $1, 1) on conflict (key) do update set value = excluded.value", [JSON.stringify(S)]);
}
const schalter = (db, key, an) => db.exec(an
  ? `insert into public.app_config (key, value) values ('read_from', '{"${key}": "an"}'::jsonb) on conflict (key) do update set value = public.app_config.value || '{"${key}": "an"}'::jsonb`
  : `update public.app_config set value = value - '${key}' where key = 'read_from'`);
async function mit(an, fn) {   // an : liste des clés allumées dans les DEUX mondes, le temps de fn
  for (const db of [alt, neu]) for (const key of [SAKRA, MAID]) await schalter(db, key, an.includes(key));
  try { return await fn(); } finally { for (const db of [alt, neu]) for (const key of [SAKRA, MAID]) await schalter(db, key, false); }
}
const lesen = (db, wer) => als(db, wer, async () => {
  const t = (await db.query("select public.app_state_eigen_lesen('state:zeitbefunde') v")).rows[0].v;
  return t ? JSON.parse(t.value) : null;
});
const geheim = (o) => JSON.stringify(o || {}).includes(GEHEIM);
const keys = (o) => Object.keys(o || {}).sort();

beforeAll(async () => {
  alt = await basisAufbauen({ ohne: [MIG] });
  neu = await basisAufbauen();
  await decor(alt); await decor(neu);
}, 300000);
afterAll(async () => { await alt?.close(); await neu?.close(); });

describe("vue Sakra · filtre par ma_id (150300, lohn:zb_ma_id_1118)", () => {
  it("150000, 150100, 150200 intactes ; 150300 neue et datée après", () => {
    const md5 = (f) => require("node:crypto").createHash("md5").update(fs.readFileSync(path.join(process.cwd(), "supabase/migrations", f))).digest("hex").slice(0, 12);
    expect(md5("20261118150000_lohn_sakra_zeitbefunde_server.sql")).toBe("bda757016af7");
    expect(md5("20261118150100_lohn_sakra_zeitbefunde_tempo.sql")).toBe("acce3ee963a0");
    expect(md5("20261118150200_lohn_sakra_zb_korrektur.sql")).toBe("89e5da22ac0e");
  });
  it("AUS de la clé neuve : les 16 profils lisent comme sans 150300 — Sakra AUS, puis Sakra AN", async () => {
    for (const an of [[], [SAKRA]]) await mit(an, async () => { for (const w of ROLLEN) expect(await lesen(neu, w), `${an} · ${w}`).toEqual(await lesen(alt, w)); });
  });
  it("AN : les profils Dispo lisent comme sans 150300 (la vue ne concerne que le MA)", async () => {
    await mit([SAKRA, MAID], async () => { for (const w of DROLES) expect(await lesen(neu, w), w).toEqual(await lesen(alt, w)); });
  });
  it("AN : l'entrée porteuse de MON ma_id est mienne (même renommée) ; mon nom avec un AUTRE ma_id ne l'est plus", async () => {
    await mit([SAKRA, MAID], async () => {
      const a = await lesen(alt, "ma"), n = await lesen(neu, "ma");
      //  constat SANS : m1 (mon ma_id, autre nom) absente ; m2 (mon nom, autre ma_id) entière
      expect(a[k("m1", "anna arndt umbenannt")]).toBeUndefined();
      expect(geheim(a[k("m2", ICH)])).toBe(true);
      //  AVEC
      expect(n[k("m1", "anna arndt umbenannt")]).toEqual(wert()[k("m1", "anna arndt umbenannt")]);
      expect(n[k("m2", ICH)]).toBeUndefined();
      expect(n[k("s1", ICH)]).toEqual(wert()[k("s1", ICH)]);
      expect(geheim(n[k("s2", TEAM)])).toBe(false);
      expect(keys(n)).toEqual([k("m1", "anna arndt umbenannt"), k("s1", ICH), k("s2", TEAM)].sort());
    });
  });
  it("AN : mon nom porté par DEUX fiches (ambiguïté) — sans ma_id on CACHE ; avec mon ma_id, toujours mienne ; l'équipe par le maId de ma cellule", async () => {
    await mit([SAKRA, MAID], async () => {
      for (const db of [alt, neu]) { await db.exec("begin"); await stamm(db, [{ id: "ma-homonym-erfunden", name: "anna  ARNDT" }]); }
      try {
        const a = await lesen(alt, "ma"), n = await lesen(neu, "ma");
        expect(geheim(a[k("s1", ICH)])).toBe(true);                       // constat SANS : l'homonyme verrait s1 entière
        expect(n[k("s1", ICH)]).toBeTruthy();                             // de mon équipe : RÉDUITE, jamais entière
        expect(geheim(n[k("s1", ICH)])).toBe(false);
        expect(n[k("m1", "anna arndt umbenannt")]).toEqual(wert()[k("m1", "anna arndt umbenannt")]);
        expect(n[k("s2", TEAM)] && geheim(n[k("s2", TEAM)])).toBe(false);  // mon équipe (cellule à mon maId) : réduite
        expect(n[k("s2", TEAM)]).toBeTruthy();
      } finally { for (const db of [alt, neu]) await db.exec("rollback"); }
    });
  });
  it("AN : R-z3 fermé sous la clé — fiche sans nom mais avec ma_id : ses entrées porteuses de son ma_id, rien d'autre", async () => {
    await mit([SAKRA, MAID], async () => {
      for (const db of [alt, neu]) { await db.exec("begin"); await stamm(db, [{ id: KONTEN.ma.maId, name: "" }]); }
      try {
        expect(await lesen(alt, "ma")).toEqual({});                       // constat SANS (150200 : {})
        const n = await lesen(neu, "ma");
        expect(keys(n)).toEqual([k("m1", "anna arndt umbenannt"), k("s1", ICH), k("s2", TEAM)].sort());   // s1, s2 : l'équipe par le maId de ma cellule
        expect(n[k("m1", "anna arndt umbenannt")]).toEqual(wert()[k("m1", "anna arndt umbenannt")]);
        expect(geheim(n[k("s1", ICH)])).toBe(false);
        expect(geheim(n[k("s2", TEAM)])).toBe(false);
      } finally { for (const db of [alt, neu]) await db.exec("rollback"); }
    });
  });
  it("la greffe est comptée et rejouable : une seule marque ; la migration jouée deux fois ne change rien ; aucun DELETE", async () => {
    const sql = fs.readFileSync(path.join(process.cwd(), "supabase/migrations", MIG), "utf8");
    expect(sql.replace(/--[^\n]*/g, "")).not.toMatch(/\bdelete\s+from\b|\btruncate\b|\bdrop\s+table\b/i);
    const def = async () => (await neu.query("select pg_get_functiondef('public.app_state_ma_zeitbefunde_sicht(jsonb, text, text)'::regprocedure) d")).rows[0].d;
    const vorher = await def();
    expect(vorher.split("20261118150300 zb_ma_id").length - 1).toBe(1);
    await neu.exec(sql); await neu.exec(sql);
    expect(await def()).toBe(vorher);
    await mit([SAKRA, MAID], async () => expect(keys(await lesen(neu, "ma"))).toEqual([k("m1", "anna arndt umbenannt"), k("s1", ICH), k("s2", TEAM)].sort()));
  });
});
