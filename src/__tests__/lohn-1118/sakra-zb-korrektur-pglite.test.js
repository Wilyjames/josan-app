// ============================================================
//  LOHN 18.11.2026 — train suivant : correctifs de la vue Sakra des Zeitbefunde (migration NEUVE 20261118150200),
//  sur 150000 + 150100 posées et intactes. Deux mondes : SANS 150200 (= 150000 + 150100) et AVEC.
//  nullif(p_name, '') et R-z2 (« clé seule »). Personnes et contenus INVENTÉS.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { basisAufbauen, als, DROLES, KONTEN } from "../droits-fuites/_basis.js";
import { emptyBlock, packWeek } from "../../lib/woche.js";

const MIG = "20261118150200_lohn_sakra_zb_korrektur.sql";
const SCHALTER = "lohn:sakra_zeitbefunde_server_1118";
const ROLLEN = [...DROLES, "ma"];
const TAG = "16.11-22.11.26";
const ICH = "Anna Arndt", TEAM = "Bert Beispiel", FREMD = "Dora Dorn";   // le compte « ma » du décor est « Anna Arndt »
const k = (sid, n) => `s:${sid}|p:${n}`;
const GEHEIM = "GEHEIM-";
const korr = (id) => ({ id, art: "abrechnung", feld: "abrechnung", text: GEHEIM + "text", akteur: GEHEIM + "akteur", minuten: 465, vorschlagMinuten: 480, abweichungMinuten: -15 });
const eintrag = (sid, person, bi) => ({ sid, tag: "2026-11-16", ...(person ? { person } : {}), ort: { weekTag: TAG, bi, d: 0 },
  quellen: { praesenz: { kanal: "einsatzleiter", wer: GEHEIM + "wer" } }, korrekturen: [korr(`k-${sid}`)], klaerungRef: GEHEIM + "klaerung" });
const WERT = {
  [k("s1", ICH)]: eintrag("s1", { name: ICH }, 0),                 // la sienne : entière
  [k("s2", TEAM)]: eintrag("s2", { name: TEAM }, 0),               // son équipe : réduite
  [k("s4", FREMD)]: eintrag("s4", { name: FREMD }, 1),             // ni l'une ni l'autre : absente
  //  R-z2 : la clé dit « Anna Arndt », person.name dit un AUTRE nom
  [k("s6", ICH)]: eintrag("s6", { name: FREMD }, 1),               // autre bloc → absente
  [k("s7", ICH)]: eintrag("s7", { name: TEAM }, 0),                // son équipe → réduite, jamais entière
  //  clé seule, SANS nom : la clé décide encore (inchangé)
  [k("s8", ICH)]: eintrag("s8", null, 1),
  [k("s9", ICH)]: eintrag("s9", { name: "   " }, 1),
  [k("s10", FREMD)]: eintrag("s10", null, 1),                     // clé seule d'un AUTRE, autre bloc : pas la sienne
};
function woche() {
  const b0 = emptyBlock(), b1 = emptyBlock();
  b0.titles[0] = "BANK-TEAM"; b1.titles[0] = "BANK-ANDERE";
  b0.days[0] = { ...b0.days[0], uhrzeit: "07:00-15:00" }; b1.days[0] = { ...b1.days[0], uhrzeit: "07:00-15:00" };
  const zeile = (n, funktion = "100 SI") => ({ perDay: Array(7).fill(null).map((_, d) => (d === 0 ? { funktion, gemeldet: n, abgerechnet: "", auto: "" } : { funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) });
  //  19.11 (hotfix 20261119120000) : la vue équipe n'est ouverte qu'au Sakra de la cellule — le lecteur est « 150 SA »
  b0.pers = [zeile(ICH, "150 SA"), zeile(TEAM)];
  b1.pers = [zeile(FREMD)];
  return { tag: TAG, monday: new Date(2026, 10, 16).toISOString(), blocks: [b0, b1] };
}
let alt, neu;
async function decor(db) {
  await db.query("insert into public.app_state (key, value, version) values ($1, $2, 1)", ["plan:week:" + TAG, JSON.stringify(packWeek(woche()))]);
  await db.query("insert into public.app_state (key, value, version) values ('state:zeitbefunde', $1, 1)", [JSON.stringify(WERT)]);
  const sd = (await db.query("select value from public.app_state where key = 'app:stammdaten'")).rows[0];
  const S = sd ? JSON.parse(sd.value) : {};
  S.mitarbeiter = [...(Array.isArray(S.mitarbeiter) ? S.mitarbeiter : []).filter((m) => m && m.id !== KONTEN.ma.maId), { id: KONTEN.ma.maId, name: ICH }];
  await db.query("insert into public.app_state (key, value, version) values ('app:stammdaten', $1, 1) on conflict (key) do update set value = excluded.value", [JSON.stringify(S)]);
}
const schalter = (db, an) => db.exec(an
  ? `insert into public.app_config (key, value) values ('read_from', '{"${SCHALTER}": "an"}'::jsonb) on conflict (key) do update set value = public.app_config.value || '{"${SCHALTER}": "an"}'::jsonb`
  : `update public.app_config set value = value - '${SCHALTER}' where key = 'read_from'`);
const lesen = (db, wer) => als(db, wer, async () => {
  const t = (await db.query("select public.app_state_eigen_lesen('state:zeitbefunde') v")).rows[0].v;
  return t ? JSON.parse(t.value) : null;
});
const sicht = async (db, wert, name) => (await db.query("select public.lohn_sakra_zb_sicht($1::jsonb, $2) v", [JSON.stringify(wert), name])).rows[0].v;
const geheim = (o) => JSON.stringify(o || {}).includes(GEHEIM);
const MIGS = fs.readdirSync(path.join(process.cwd(), "supabase/migrations"));

beforeAll(async () => {
  alt = await basisAufbauen({ ohne: [MIG] });
  neu = await basisAufbauen();
  await decor(alt); await decor(neu);
}, 300000);
afterAll(async () => { await alt?.close(); await neu?.close(); });

describe("vue Sakra des Zeitbefunde · correctifs 150200 (sur 150000 + 150100)", () => {
  it("150000 et 150100 sont posées et intactes dans les deux mondes ; 150200 est neuve et datée après", () => {
    const md5 = (f) => require("node:crypto").createHash("md5").update(fs.readFileSync(path.join(process.cwd(), "supabase/migrations", f))).digest("hex").slice(0, 12);
    expect(md5("20261118150000_lohn_sakra_zeitbefunde_server.sql")).toBe("bda757016af7");
    expect(md5("20261118150100_lohn_sakra_zeitbefunde_tempo.sql")).toBe("acce3ee963a0");
    expect(MIGS.filter((f) => f.slice(0, 14) > "20261118150100" && f.slice(0, 14) < "20261118150200")).toEqual([]);
  });
  it("nullif(p_name, '') : un nom vide ou blanc ne rend AUCUNE entrée (avant : les entrées sans nom, entières)", async () => {
    const ohneName = { [`s:x1|p:`]: eintrag("x1", null, 1), [`s:x2`]: eintrag("x2", { name: "" }, 1), [k("s1", ICH)]: WERT[k("s1", ICH)] };
    const vorher = await sicht(alt, ohneName, "");
    expect(Object.keys(vorher).sort(), "constat : nom vide").toEqual(["s:x1|p:", "s:x2"]);
    expect(geheim(vorher)).toBe(true);
    for (const n of ["", "   "]) expect(await sicht(neu, ohneName, n), `« ${n} »`).toEqual({});
    expect(await sicht(neu, ohneName, null)).toEqual({});
  });
  it("R-z2 · AN, vraie session MA : la clé seule ne rend plus ENTIÈRE l'entrée d'un autre nom", async () => {
    await schalter(alt, true); await schalter(neu, true);
    try {
      const vorher = await lesen(alt, "ma"), nachher = await lesen(neu, "ma");
      //  constat (monde SANS 150200) : s6 et s7 arrivent entières par la clé
      expect(geheim(vorher[k("s6", ICH)])).toBe(true);
      expect(geheim(vorher[k("s7", ICH)])).toBe(true);
      //  AVEC : s6 (autre bloc) absente ; s7 (son équipe) réduite ; s1 entière ; s8/s9 (sans nom) décidées par la clé
      expect(Object.keys(nachher).sort()).toEqual([k("s1", ICH), k("s2", TEAM), k("s7", ICH), k("s8", ICH), k("s9", ICH)].sort());
      expect(geheim(nachher[k("s7", ICH)])).toBe(false);
      expect(nachher[k("s7", ICH)].person).toEqual({ name: TEAM });
      expect(nachher[k("s1", ICH)]).toEqual(WERT[k("s1", ICH)]);
      expect(nachher[k("s8", ICH)]).toEqual(WERT[k("s8", ICH)]);
      expect(geheim(nachher[k("s2", TEAM)])).toBe(false);
      //  le reste de la vue ne bouge pas
      for (const key of [k("s1", ICH), k("s2", TEAM), k("s8", ICH), k("s9", ICH)]) expect(nachher[key], key).toEqual(vorher[key]);
    } finally { await schalter(alt, false); await schalter(neu, false); }
  });
  it("R-z2 · chemin « clé seule » (M3.paie m6e6) : entrée SANS person.name — |p:<mon nom> → mienne entière ; |p:<autre> → pas mienne (les deux mondes)", async () => {
    await schalter(alt, true); await schalter(neu, true);
    try {
      for (const db of [alt, neu]) {
        const v = await lesen(db, "ma");
        expect(v[k("s8", ICH)]).toEqual(WERT[k("s8", ICH)]);
        expect(v[k("s9", ICH)]).toEqual(WERT[k("s9", ICH)]);
        expect(v[k("s10", FREMD)]).toBeUndefined();
      }
    } finally { await schalter(alt, false); await schalter(neu, false); }
  });
  it("R-z3 (M3.paie m6e6, décision M6 : variante) : session MA sans nom d'akte → {} (figé ; le ticket ma_id viendra à part)", async () => {
    expect(await sicht(neu, WERT, null)).toEqual({});
    await schalter(neu, true);
    await neu.exec("begin");
    try {
      const sd = JSON.parse((await neu.query("select value from public.app_state where key = 'app:stammdaten'")).rows[0].value);
      sd.mitarbeiter = sd.mitarbeiter.map((m) => (m && m.id === KONTEN.ma.maId ? { ...m, name: "" } : m));
      await neu.query("update public.app_state set value = $1 where key = 'app:stammdaten'", [JSON.stringify(sd)]);
      await neu.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: KONTEN.ma.sub, role: "authenticated" })]);
      const ich = (await neu.query("select ma_id, ma_name from public.app_state_ma_akte()")).rows[0];
      await neu.query("select set_config('request.jwt.claims', '', true)");
      expect(ich.ma_name).toBeNull();
      expect(await lesen(neu, "ma")).toEqual({});
    } finally { await neu.exec("rollback"); await schalter(neu, false); }
  });
  it("AUS (défaut) : les 16 profils lisent exactement ce qu'ils lisent sans 150200", async () => {
    for (const w of ROLLEN) expect(await lesen(neu, w), w).toEqual(await lesen(alt, w));
  });
  it("AN : les profils Dispo lisent exactement ce qu'ils lisent sans 150200 (la vue Sakra ne concerne que le MA)", async () => {
    await schalter(alt, true); await schalter(neu, true);
    try { for (const w of DROLES) expect(await lesen(neu, w), w).toEqual(await lesen(alt, w)); }
    finally { await schalter(alt, false); await schalter(neu, false); }
  });
  it("la migration est additive et rejouable : aucun DELETE, aucune greffe ; jouée deux fois, même vue", async () => {
    const sql = fs.readFileSync(path.join(process.cwd(), "supabase/migrations", MIG), "utf8");
    expect(sql.replace(/--[^\n]*/g, "")).not.toMatch(/\bdelete\s+from\b|\btruncate\b|\bdrop\s+table\b|pg_get_functiondef/i);
    const vorher = await sicht(neu, WERT, "anna arndt");
    await neu.exec(sql); await neu.exec(sql);
    expect(await sicht(neu, WERT, "anna arndt")).toEqual(vorher);
  });
});
