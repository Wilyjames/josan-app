// ============================================================
//  C14 (17.12.2026) · SÉCURITÉ ③ — 20261217410200_c14_hand_beweis sur l'arbre ENTIER (PGlite).
//  DONNÉES INVENTÉES (comptes de banc _welt.js ; dossiers de Kette inventés).
//   ① le fichier : ni DELETE, ni table, ni paie ; l'inverse n'efface aucune ligne ;
//   ② l'empreinte du serveur (c14_huelle) = celle du client (eineHand.js), clé construite par le VRAI eineHandMessen ;
//   ③ clé AUS : chaque mesure rend ce que rend le corps de 650100 (inverse) ; une clé inventée passe, comme hier ;
//   ④ clé AN : seule une exécution présente dans state:ketten (type, empreinte, étape, rang, stand) est mesurée ; toute
//      autre est refusée (« ohne_beleg »), journalisée, et ne compte ni pour l'autonomie (zwilling_autonomie_messung) ni pour
//      la trace (zwilling_eine_hand_spur) ; hors Leitung : 42501 comme hier ;
//   ⑤ inverse : corps de 650100 à l'octet, fonctions retirées, journal conservé.
// ============================================================
import fs from "node:fs";
import crypto from "node:crypto";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";
import { eineHandMessen } from "../../lib/ketten/eineHand.js";

const J = (x) => JSON.stringify(x);
const DATEI = "20261217410200_c14_hand_beweis.sql";
const MIG = fs.readFileSync(`supabase/migrations/${DATEI}`, "utf8");
const INV = fs.readFileSync(`supabase/rollback/${DATEI.replace(".sql", "_inverse.sql")}`, "utf8");
const CLE = "sicherheit:eine_hand_beweis_1217";
const SINNE = "zwilling:alle_sinne_1213";
const FN = "public.zwilling_eine_hand_messen(text,text,text)";
let W, HIER, KETTE, NR, KAT, KAT2;
const q = async (sql, p) => (await W.query(sql, p)).rows;
const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
const ohne = (k) => q("update public.app_config set value = value - $1 where key = 'read_from'", [k]);
const def = async (fn) => (await q("select pg_get_functiondef(to_regprocedure($1)) d", [fn]))[0].d;
async function als(k, sql, p) {
  await W.exec("begin");
  try {
    await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[k].sub, role: "authenticated" })]);
    await W.exec("set local role authenticated");
    const r = (await q(sql, p))[0].r;
    await W.exec("commit");
    return r;
  } catch (e) { await W.exec("rollback"); return `${e.code}`; }
}
/** La clé que le client enverrait : le vrai eineHandMessen, avec un rpc qui la capture. */
const GEFANGEN = new Map();   // le client ne mesure une clé qu'une fois (Set du module) : la clé capturée est gardée
async function schluessel(kette, nr, id, rang, stand) {
  const k = J([kette, nr, id, rang, stand]);
  if (!GEFANGEN.has(k)) {
    let args = null;
    await eineHandMessen(kette, nr, id, rang, stand, { an: () => true, rpc: async (_n, a) => { args = a; return null; } });
    GEFANGEN.set(k, args);
  }
  return GEFANGEN.get(k);
}
const messen = (k, a) => als(k, "select public.zwilling_eine_hand_messen($1, $2, $3) r", [a.p_element, a.p_schluessel, a.p_ergebnis]);
const zaehlen = async () => (await q(`select (select count(*)::int from public.zwilling_autonomie_messung where katalog_id in ($1, $2)) m,
  (select count(*)::int from public.zwilling_eine_hand_spur where katalog_id in ($1, $2)) s`, [KAT, KAT2]))[0];
const journal = async () => q("select geste, wer, ergebnis, detail from public.sicherheit_journal_1217 where punkt = 'eine_hand' order by id");
/** Un dossier : l'étape NR exécutée (rang 7), l'étape suivante en erreur (rang 8). */
async function dossier(id) {
  const alt = JSON.parse((await q("select coalesce(nullif(value, ''), '[]') v from public.app_state where key = 'state:ketten'"))[0]?.v || "[]");
  const schritte = Array.from({ length: NR + 1 }, (_, i) => ({ code: `s${i + 1}`, stand: "offen", rang: 0 }));
  schritte[NR - 1] = { code: `s${NR}`, stand: "erledigt", rang: 7 };
  schritte[NR] = { code: `s${NR + 1}`, stand: "fehlgeschlagen", rang: 8 };
  await q("insert into public.app_state (key, value) values ('state:ketten', $1) on conflict (key) do update set value = excluded.value",
    [J([...alt, { id, kette: KETTE, schritte }])]);
}
/** La même suite chaque fois (dossier neuf) : vraie exécution, vraie erreur, clé inventée, mauvais rang, mauvais stand, doublon. */
async function suite(id) {
  await dossier(id);
  const echt = await schluessel(KETTE, NR, id, 7, "erledigt");
  const fehler = await schluessel(KETTE, NR + 1, id, 8, "fehlgeschlagen");
  const erfunden = { ...echt, p_schluessel: `${crypto.createHash("md5").update(id).digest("hex").slice(0, 16)}|${KETTE}#${NR}|7` };   // une empreinte inventée, neuve à chaque suite
  const rang = await schluessel(KETTE, NR, id, 9, "erledigt");
  const stand = { ...fehler, p_ergebnis: "ausgefuehrt" };   // l'étape est en erreur, la mesure dit « ausgefuehrt »
  const out = [];
  for (const a of [echt, fehler, erfunden, rang, stand, echt]) out.push(await messen("chefin", a));
  out.push(await messen("ma", echt));
  return out;
}

beforeAll(async () => {
  W = await weltAufbauen({ ohne: [DATEI] });
  HIER = await def(FN);
  await W.close();
  W = await weltAufbauen();
  // une Kette dont deux étapes consécutives ont leur ligne du catalogue
  const z = await q(`select a.element e, a.katalog_id k from public.zwilling_anker a where a.art = 'kette' and a.element ~ '^[a-z_]+#[0-9]+$'
    and exists (select 1 from public.zwilling_anker b where b.art = 'kette'
                 and b.element = split_part(a.element, '#', 1) || '#' || (split_part(a.element, '#', 2)::int + 1)) order by a.element limit 1`);
  [KETTE, NR] = [z[0].e.split("#")[0], Number(z[0].e.split("#")[1])];
  KAT = z[0].k;
  KAT2 = (await q("select katalog_id k from public.zwilling_anker where art = 'kette' and element = $1", [`${KETTE}#${NR + 1}`]))[0].k;
  await schalter({ [SINNE]: "an" });
}, 1200000);
afterAll(async () => { if (W) await W.close(); });

describe("① ② le fichier, l'empreinte", () => {
  it("ni DELETE, ni table, ni paie ; l'inverse n'efface aucune ligne", () => {
    const code = MIG.split("\n").filter((l) => !l.trim().startsWith("--")).join("\n");
    expect(code).not.toMatch(/\b(delete\s+from|truncate|create\s+table|alter\s+table|update\s+public)\b/i);
    expect(code).not.toMatch(/public\.lohn|\blohn\w*\s*\(/i);
    expect(INV).not.toMatch(/\b(delete\s+from|truncate|drop\s+table)\b/i);
  });
  it("c14_huelle = l'empreinte du client, caractère pour caractère (ASCII, umlauts, hors BMP, vide)", async () => {
    for (const id of ["abwesenheit:k1", "abwesenheit:Prüfung Ä ß:2026-12-10", "ersatz \u{1F600} x", "", "a".repeat(300)]) {
      const a = await schluessel("abwesenheit", 2, id, 1, "erledigt");
      expect((await q("select public.c14_huelle($1) h", [id]))[0].h, id).toBe(a.p_schluessel.split("|")[0]);
    }
  });
});

describe("sicherheit:eine_hand_beweis_1217", () => {
  let hier;
  it("③ clé AUS : la sortie de 650100 pour chaque mesure ; une clé inventée passe, comme hier ; journal vide", async () => {
    expect(KETTE && NR && KAT).toBeTruthy();
    await ohne(CLE);
    const n0 = await zaehlen();
    hier = await suite(`${KETTE}:aus-1`);
    expect(hier.map((r) => (typeof r === "string" ? r : r.gemessen ? "ja" : r.grund))).toEqual(["ja", "ja", "ja", "ja", "schon_gemessen", "schon_gemessen", "42501"]);
    expect(await zaehlen()).toEqual({ m: n0.m + 4, s: n0.s + 4 });   // hier : la clé inventée et le mauvais rang comptent
    await W.exec(INV);
    expect(await suite(`${KETTE}:aus-2`)).toEqual(hier);
    await W.exec(MIG);
    expect(await suite(`${KETTE}:aus-3`)).toEqual(hier);
    expect(await journal()).toEqual([]);
  });

  it("④ clé AN : seule l'exécution du dossier est mesurée ; le reste refusé, journalisé, jamais compté", async () => {
    await schalter({ [CLE]: "an" });
    const n0 = await zaehlen();
    const r = await suite(`${KETTE}:an-1`);
    expect(r.map((x) => (typeof x === "string" ? x : x.gemessen ? "ja" : x.grund))).toEqual(["ja", "ja", "ohne_beleg", "ohne_beleg", "ohne_beleg", "schon_gemessen", "42501"]);
    expect(await zaehlen()).toEqual({ m: n0.m + 2, s: n0.s + 2 });   // l'autonomie (donc la Stufe 5) ne voit que les deux vraies
    const j = await journal();
    expect(j).toHaveLength(3);
    expect(j.every((x) => x.geste === "messen" && x.ergebnis === "abgelehnt" && x.wer === KONTEN.chefin.sub && x.detail.grund === "ohne_beleg")).toBe(true);
    // la même vraie exécution, rejouée sous une autre étape du même dossier : refusée
    const id = `${KETTE}:an-1`;
    const echt = await schluessel(KETTE, NR, id, 7, "erledigt");
    const autre = { ...echt, p_element: `${KETTE}#${NR + 1}`, p_schluessel: echt.p_schluessel.replace(`#${NR}|`, `#${NR + 1}|`) };
    expect((await messen("chefin", autre)).grund).toBe("ohne_beleg");
    // un dossier d'un autre type, même empreinte : refusé
    expect((await messen("chefin", { ...echt, p_element: `zz_aucune#${NR}`, p_schluessel: echt.p_schluessel.replace(`${KETTE}#`, "zz_aucune#") })).gemessen).toBe(false);
    expect(await zaehlen()).toEqual({ m: n0.m + 2, s: n0.s + 2 });
    expect(await als("chefin", "select count(*)::int r from public.sicherheit_journal_1217")).toBe("42501");
  });

  it("⑤ inverse : corps de 650100 à l'octet, fonctions retirées, journal conservé", async () => {
    const n = (await journal()).length;
    await W.exec(INV);
    expect(await def(FN)).toBe(HIER);
    for (const f of ["c14_hand_beweis_an()", "c14_huelle(text)", "c14_hand_beleg(text,text,text)", "c14_hand_abgelehnt(text,text,text)"]) {
      expect((await q("select to_regprocedure($1) is null x", [`public.${f}`]))[0].x, f).toBe(true);
    }
    expect(await journal()).toHaveLength(n);
    await W.exec(MIG);
  });
});
