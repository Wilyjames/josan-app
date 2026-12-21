// ============================================================
//  LOHN 18.11.2026 — HOTFIX M6 (R9-D) : vitesse de la projection Sakra de state:zeitbefunde. Migration
//  20261118150100 (lohn_sakra_zb_sicht : l'ensemble des cases du MA calculé UNE fois par semaine de plan, au lieu
//  d'un app_state_ma_zelle_eigen — qui relit et re-parse plan:week — par entrée). 20261118150000 FIGÉE.
//  (i)  la sortie est IDENTIQUE À L'OCTET à celle de 150000 (le corps de 150000, rejoué sous un autre nom), sur un
//       décor piégé et sur un décor de 825 entrées, pour plusieurs noms ;
//  (ii) 825 entrées (KW47, 9 blocs, 2 % avec maId) : la porte sous claims MA, AN ≤ 1,2 × AUS ; le corps de 150000
//       remis à sa place (= b4efe44abd) dépasse 1,2 × AUS : le banc le voit.
//  Personnes et contenus INVENTÉS.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { basisAufbauen, als, KONTEN } from "../droits-fuites/_basis.js";
import { emptyBlock, packWeek } from "../../lib/woche.js";

const ALT = "20261118150000_lohn_sakra_zeitbefunde_server.sql";
const SCHALTER = "lohn:sakra_zeitbefunde_server_1118";
const TAG = "16.11-22.11.26", TAG2 = "23.11-29.11.26";
const ICH = KONTEN.ma.name;
const BLOECKE = 9, PRO_BLOCK = 13, N = 825;
const name = (b, i) => `Erfunden B${b} P${i}`;

//  Le corps de lohn_sakra_zb_sicht tel que 150000 le pose, rejoué sous le nom lohn_sakra_zb_sicht_150000.
const SQL_ALT = fs.readFileSync(path.join(process.cwd(), "supabase/migrations", ALT), "utf8");
const SICHT_ALT = (() => {
  const m = SQL_ALT.match(/create or replace function public\.lohn_sakra_zb_sicht\(p_wert jsonb, p_name text\)[\s\S]*?\n\$\$;\n/);
  if (!m) throw new Error("corps de lohn_sakra_zb_sicht introuvable dans 150000");
  return m[0];
})();

function woche(tag, monday) {
  const bl = Array.from({ length: BLOECKE }, (_, b) => {
    const x = emptyBlock();
    x.titles[0] = `BAU-${b}`;
    x.days = x.days.map((d) => ({ ...d, uhrzeit: "07:00-15:00" }));
    //  19.11 (hotfix 20261119120000) : la vue équipe n'est ouverte qu'au Sakra de la cellule. Le corps de 150000 rejoué
    //  ici ne connaît pas ce filtre : pour comparer à l'octet, toutes les cellules sont Sakra (« 150 SA »).
    const zeile = (n, n2 = "") => ({ perDay: Array(7).fill(null).map(() => ({ funktion: "150 SA", gemeldet: n, abgerechnet: n2, auto: "" })) });
    x.pers = Array.from({ length: PRO_BLOCK }, (_, i) => zeile(name(b, i)));
    if (b === 0) x.pers[0] = zeile(ICH);                       // son équipe : bloc 0
    if (b === 4) x.pers[1] = zeile("Quelqu'un Autre", ICH);    // colonne 2 remplie : c'est elle qui compte (bloc 4)
    if (b === 5) x.pers[2] = zeile(ICH, "Erfunden Ersatz");    // colonne 2 remplie par un autre : pas lui (bloc 5)
    return x;
  });
  return { tag, monday, blocks: bl };
}
const eintrag = (sid, n, wt, bi, d, extra = {}) => ({ sid, tag: "2026-11-16", person: { name: n }, ort: { weekTag: wt, bi, d },
  quellen: { praesenz: { kanal: "einsatzleiter", wer: "GEHEIM-wer" } },
  korrekturen: [{ id: `k-${sid}`, art: "abrechnung", feld: "abrechnung", minuten: 465, vorschlagMinuten: 480, abweichungMinuten: -15, text: "GEHEIM-text" }],
  klaerungRef: "GEHEIM-klaerung", ...extra });
function gross() {
  const W = {};
  for (let i = 0; i < N; i++) {
    const b = i % BLOECKE, d = Math.floor(i / BLOECKE) % 7, p = i % PRO_BLOCK;
    const n = b === 0 && p === 0 ? ICH : name(b, p);
    W[`s:z${i}|p:${n}`] = eintrag(`z${i}`, n, TAG, b, d, i % 50 === 0 ? { person: { name: n, maId: `ma-${i}` } } : {});
  }
  return W;
}
//  Décor piégé : formes d'ort bizarres, semaines absentes, colonne 2, clé |p: sans person.
function piege() {
  return {
    "s:a|p:x": eintrag("a", "Erfunden B0 P1", TAG, 0, 0),
    "s:b|p:x": eintrag("b", "Erfunden B0 P1", TAG, "01", "0"),
    "s:c|p:x": eintrag("c", "Erfunden B0 P1", TAG, "0", "07"),
    "s:d|p:x": eintrag("d", "Erfunden B0 P1", TAG, 0, 7),
    "s:e|p:x": eintrag("e", "Erfunden B0 P1", TAG, 99, 0),
    "s:f|p:x": eintrag("f", "Erfunden B0 P1", TAG, -1, 0),
    "s:g|p:x": eintrag("g", "Erfunden B0 P1", TAG, "x", 0),
    "s:h|p:x": eintrag("h", "Erfunden B0 P1", null, 0, 0),
    "s:i|p:x": eintrag("i", "Erfunden B0 P1", "01.01-07.01.26", 0, 0),
    "s:j|p:x": eintrag("j", "Erfunden B0 P1", TAG2, 0, 0),
    "s:k|p:x": { ...eintrag("k", "Erfunden B0 P1", TAG, 0, 0), ort: "kein Objekt" },
    "s:l|p:x": { ...eintrag("l", "Erfunden B0 P1", TAG, 0, 0), ort: [1, 2] },
    "s:m|p:x": "keine Zeile",
    "s:n|p:x": eintrag("n", "Erfunden B4 P3", TAG, 4, 2),
    "s:o|p:x": eintrag("o", "Erfunden B5 P3", TAG, 5, 2),
    [`s:p|p:${ICH}`]: { sid: "p", ort: { weekTag: TAG, bi: 3, d: 1 } },
    "s:q|p:x": eintrag("q", ICH.toUpperCase() + "  ", TAG, 8, 6),
    "s:r|p:x": eintrag("r", "Erfunden B0 P2", TAG, 0.5, 0),
    "s:s|p:x": eintrag("s", "Erfunden B0 P2", TAG, 0, 3, { person: "kein Objekt" }),
    "s:t|p:x": eintrag("t", "Erfunden B0 P2", TAG2, 1, 6),
    "s:u|p:x": eintrag("u", "anna\tARNDT", TAG, 7, 1),                        // blancs et casse : la sienne
    "s:v|p:x": eintrag("v", " Anna  Arndtner", TAG, 7, 1),                     // nom proche : pas la sienne
    "s:w|p:Anna  ARNDT ": eintrag("w", "Jemand Anders", TAG, 7, 1),           // la clé |p: normalisée : la sienne
    "s:x|p:x": eintrag("x", "Arndt Anna", TAG, 7, 1),                          // mots inversés : pas la sienne
    "s:y|p:x": eintrag("y", "Ännä Ärndt", TAG, 7, 1),                          // trémas : pas la sienne
    "s:aa|p:x": { ...eintrag("aa", "Erfunden B0 P3", TAG, 0, 2), person: { name: 42 } },
  };
}

let db;
async function decor() {
  await db.query("insert into public.app_state (key, value, version) values ($1, $2, 1)", ["plan:week:" + TAG, JSON.stringify(packWeek(woche(TAG, new Date(2026, 10, 16).toISOString())))]);
  //  TAG2 : une semaine où il n'est planifié que le dimanche du bloc 1
  const w2 = woche(TAG2, new Date(2026, 10, 23).toISOString());
  w2.blocks.forEach((b) => { b.pers = b.pers.map((z) => ({ perDay: z.perDay.map((c) => (c.gemeldet === ICH || c.abgerechnet === ICH ? { ...c, gemeldet: "Erfunden X", abgerechnet: "" } : c)) })); });
  w2.blocks[1].pers[0].perDay[6] = { funktion: "150 SA", gemeldet: ICH, abgerechnet: "", auto: "" };
  await db.query("insert into public.app_state (key, value, version) values ($1, $2, 1)", ["plan:week:" + TAG2, JSON.stringify(packWeek(w2))]);
  await db.query("insert into public.app_state (key, value, version) values ('state:zeitbefunde', $1, 1)", [JSON.stringify(gross())]);
  const sd = (await db.query("select value from public.app_state where key = 'app:stammdaten'")).rows[0];
  const S = sd ? JSON.parse(sd.value) : {};
  S.mitarbeiter = [...(Array.isArray(S.mitarbeiter) ? S.mitarbeiter : []).filter((m) => m && m.id !== KONTEN.ma.maId), { id: KONTEN.ma.maId, name: ICH }];
  await db.query("insert into public.app_state (key, value, version) values ('app:stammdaten', $1, 1) on conflict (key) do update set value = excluded.value", [JSON.stringify(S)]);
  await db.exec(SICHT_ALT.replace("public.lohn_sakra_zb_sicht(p_wert jsonb, p_name text)", "public.lohn_sakra_zb_sicht_150000(p_wert jsonb, p_name text)"));
}
const schalter = (an) => db.exec(an
  ? `insert into public.app_config (key, value) values ('read_from', '{"${SCHALTER}": "an"}'::jsonb) on conflict (key) do update set value = public.app_config.value || '{"${SCHALTER}": "an"}'::jsonb`
  : `update public.app_config set value = value - '${SCHALTER}' where key = 'read_from'`);
const schluessel = async (n) => (await db.query("select public.app_state_ma_namensschluessel($1) s", [n])).rows[0].s;
async function beide(wert, n) {
  const r = (await db.query(`select public.lohn_sakra_zb_sicht($1::jsonb, $2)::text a, public.lohn_sakra_zb_sicht_150000($1::jsonb, $2)::text b`,
    [wert === null ? null : JSON.stringify(wert), n])).rows[0];
  return r;
}
async function median(fn, n = 9) {
  await fn(); await fn();   // chauffe
  const t = [];
  for (let i = 0; i < n; i++) { const a = performance.now(); await fn(); t.push(performance.now() - a); }
  t.sort((x, y) => x - y);
  return t[Math.floor(n / 2)];
}
const tuer = () => als(db, "ma", async () => (await db.query("select public.app_state_eigen_lesen('state:zeitbefunde') v")).rows[0].v);

beforeAll(async () => { db = await basisAufbauen({ ohne: ["20261118150200_lohn_sakra_zb_korrektur.sql"] }); await decor(); }, 300000);   // 150200 (correctifs R-z2/nullif, banc lohn-1118/sakra-zb-korrektur) change la sortie AN exprès : ce banc mesure 150100 contre 150000
afterAll(async () => { await db?.close(); });

describe("state:zeitbefunde · vitesse de la projection Sakra (20261118150100)", () => {
  it("(i) sortie identique À L'OCTET à 150000 : décor piégé et décor de 825 entrées, plusieurs noms", async () => {
    const namen = [await schluessel(ICH), await schluessel("Erfunden B0 P1"), await schluessel("Erfunden B4 P3"), await schluessel("Niemand Hier"), "", null];
    let team = 0;
    for (const wert of [piege(), gross(), {}, [], "x", null]) {
      for (const n of namen) {
        const { a, b } = await beide(wert, n);
        expect(a, `${JSON.stringify(n)} / ${Array.isArray(wert) ? "array" : typeof wert}`).toBe(b);
        if (a && n === namen[0]) team += Object.keys(JSON.parse(a)).length;
      }
    }
    expect(team, "le décor touche bien l'équipe (le test n'est pas vide)").toBeGreaterThan(100);
    const p = JSON.parse((await beide(piege(), namen[0])).a);
    //  témoins : colonne 2 (bloc 4) oui, colonne 2 d'un autre (bloc 5) non, « 01 » = 1 non (bloc 1 sans lui), « 07 » hors semaine non,
    //  TAG2 : dimanche du bloc 1 oui, bloc 0 non ; clé |p: sans person : la sienne ; nom normalisé : le sien
    expect(Object.keys(p).sort()).toEqual(["s:a|p:x", "s:aa|p:x", "s:n|p:x", `s:p|p:${ICH}`, "s:q|p:x", "s:s|p:x", "s:t|p:x", "s:u|p:x", "s:w|p:Anna  ARNDT "].sort());
  }, 300000);
  it("(ii) 825 entrées, porte sous claims MA : AN ≤ 1,2 × AUS ; le corps de 150000 (b4ef) dépasse", async () => {
    await schalter(false);
    const aus = await median(tuer);
    await schalter(true);
    let an, alt;
    try {
      const v = JSON.parse((await tuer()).value);
      expect(Object.keys(v).length, "la porte AN rend bien l'équipe").toBeGreaterThan(50);
      an = await median(tuer);
      await db.exec("begin");
      try {
        await db.exec(SICHT_ALT);   // b4ef : le corps de 150000 remis à sa place, le temps de la mesure
        const v0 = JSON.parse((await tuer()).value);
        expect(JSON.stringify(v0)).toBe(JSON.stringify(v));
        alt = await median(tuer, 5);
      } finally { await db.exec("rollback"); }
    } finally { await schalter(false); }
    const mess = `[tempo 825] AUS ${aus.toFixed(1)} ms · AN 150100 ${an.toFixed(1)} ms (×${(an / aus).toFixed(2)}) · AN 150000 ${alt.toFixed(1)} ms (×${(alt / aus).toFixed(2)})`;
    console.log(mess); if (process.env.TEMPO_AUS) fs.appendFileSync(process.env.TEMPO_AUS, mess + "\n");
    expect(alt / aus, "b4ef : rouge").toBeGreaterThan(1.2);
    expect(an / aus, "150100 : AN ≤ 1,2 × AUS").toBeLessThanOrEqual(1.2);
  }, 300000);
  it("150000 n'est pas modifiée ; 150100 rejouable et sans DELETE", async () => {
    const crypto = await import("node:crypto");
    expect(crypto.createHash("md5").update(SQL_ALT).digest("hex").slice(0, 12)).toBe("bda757016af7");
    const neu = fs.readFileSync(path.join(process.cwd(), "supabase/migrations/20261118150100_lohn_sakra_zeitbefunde_tempo.sql"), "utf8");
    expect(neu.replace(/--[^\n]*/g, "")).not.toMatch(/\bdelete\s+from\b|\btruncate\b|\bdrop\s+table\b/i);
    await db.exec(neu); await db.exec(neu);
    const { a, b } = await beide(piege(), await schluessel(ICH));
    expect(a).toBe(b);
  }, 120000);
});
