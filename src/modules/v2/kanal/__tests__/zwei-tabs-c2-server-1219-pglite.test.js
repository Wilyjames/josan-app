// ============================================================
//  CORRIGÉ (fenêtre DOSSIER, 19.12, patch C2-PATCHS-SQL 07 → 20261218595600, clé fix:ereignis_frist_vorwaerts_1219 AN ici) : les 2 « BESOIN » en `it`, le « constat » en `it.fails`.
//  V2 · C2-ZWEI-TABS-C2 (compte 2, lot F44, 19.12.2026) — LA PERTE QUI RESTE : DEUX APPAREILS (concept 16.8, 18.2).
//  Arbre ENTIER (PGlite). La porte zwilling_ereignis_melden (20261213730700, COMPTE 1 — non redéfinie ici) fait
//  `frist = excluded.frist` et rouvre le fait dès que la frist change : un second appareil qui envoie la frist PLUS
//  ANCIENNE de la même Baustelle la fait reculer, et rouvre un fait déjà fermé. Le correctif client
//  (concept:v2_zwei_tabs_c2_1219) ne couvre que les onglets d'UN navigateur.
//  it.fails = la perte est LISTÉE pour le compte 1 (BESOIN COMPTE 1 : `frist = greatest(z.frist, excluded.frist)` et
//  rouvrir seulement si la frist AVANCE). Le jour où la porte est corrigée, ces bancs deviennent rouges : les passer en it.
//  DONNÉES INVENTÉES (comptes de banc _welt.js).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../../__tests__/m2-s-droits/_welt.js";

const J = (x) => JSON.stringify(x);
let W;
const q = async (sql, p) => (await W.query(sql, p)).rows;
const als = async (k, sql, p) => {
  await W.exec("begin");
  try {
    await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[k].sub, role: "authenticated" })]);
    await W.exec("set local role authenticated");
    const r = (await q(sql, p))[0].r;
    await W.exec("commit");
    return r;
  } catch (e) { await W.exec("rollback"); return `${e.code}`; }
};
const melden = (ref, frist) => als("einsatzleiter", "select public.zwilling_ereignis_melden('chat_problem', 'baustelle', $1, 'x', $2::date) r", [ref, frist]);
const fakt = async (ref) => (await q("select frist::text frist, offen from public.zwilling_fakten where id = $1", [`ereignis:chat_problem:baustelle:${ref}`]))[0];

beforeAll(async () => {
  W = await weltAufbauen();
  await q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
    on conflict (key) do update set value = public.app_config.value || excluded.value`, [J({ "zwilling:ein_zustand_1213": "an", "zwilling:chat_ereignis_1219": "an", "fix:ereignis_frist_vorwaerts_1219": "an" })]);
}, 600000);
afterAll(async () => { if (W) await W.close(); });

describe("concept 16.8 · deux appareils sur zwilling_ereignis_melden (porte du compte 1)", () => {
  it.fails("constat : appareil A écrit le 18.12, appareil B écrit le 11.12 sans relire → la base garde le 11.12", async () => {
    expect(await melden("geraet01", "2026-12-18")).toMatchObject({ id: "ereignis:chat_problem:baustelle:geraet01" });
    await melden("geraet01", "2026-12-11");
    expect(await fakt("geraet01")).toEqual({ frist: "2026-12-11", offen: true });
  });
  it("BESOIN COMPTE 1 · la frist ne recule pas quand un second appareil écrit une frist plus ancienne", async () => {
    await melden("geraet02", "2026-12-18");
    await melden("geraet02", "2026-12-11");
    expect(await fakt("geraet02")).toEqual({ frist: "2026-12-18", offen: true });
  });
  it("BESOIN COMPTE 1 · un fait fermé n'est pas rouvert par une frist plus ancienne", async () => {
    await melden("geraet03", "2026-12-18");
    await q("update public.zwilling_fakten set offen = false, geschlossen_am = now() where id = 'ereignis:chat_problem:baustelle:geraet03'");
    await melden("geraet03", "2026-12-11");
    expect((await fakt("geraet03")).offen).toBe(false);
  });
  it("ce qui marche déjà : une frist plus RÉCENTE rouvre le fait (nouveau problème) ; la même frist ne rouvre pas", async () => {
    await melden("geraet04", "2026-12-11");
    await q("update public.zwilling_fakten set offen = false, geschlossen_am = now() where id = 'ereignis:chat_problem:baustelle:geraet04'");
    await melden("geraet04", "2026-12-11");
    expect(await fakt("geraet04")).toEqual({ frist: "2026-12-11", offen: false });
    await melden("geraet04", "2026-12-18");
    expect(await fakt("geraet04")).toEqual({ frist: "2026-12-18", offen: true });
  });
});
