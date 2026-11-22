// 19.11.2026 · DETTE-P90-RPC (train 44) — le renommage d'un MA EN ÉQUIPE, par la Verwaltung, et le PLAN.
// Monde : toutes les migrations de e27d61b295 (code en prod), droits de PRODUCTION (rollenrechte-produktion.json).
// Données INVENTÉES. Le compte qui renomme : « verwaltung » (schreiben.verwaltung ; plan.select, PAS plan.write).
//
// LE DÉFAUT, FIGÉ : le second essai dit ce qu'il FAUDRAIT (le plan suit le renommage) ; il ÉCHOUE sur e27d61b295,
// d'où `it.fails` (la suite reste verte, AUSSCHLUSS n'écarte pas les *.rouge.*). Le jour où le serveur renomme le
// plan, cet essai devient ROUGE : retirer `.fails` dans le même commit que la migration. Constat sur e27d61b295 :
//   · la RPC mitarbeiter_umbenennen ne touche ni les tables du plan (plan_woche_lesen) ni la copie KV plan:week:* ;
//   · la clé client stammdaten:umbenennen_plan_nachziehen (hf/1129c, déjà DANS e27d61b295, AUS) ne l'écrit pas
//     non plus pour la Verwaltung : sans droit sur le plan, elle n'écrit RIEN et affiche un toast (voulu, P019-F1b).
// Le passage au vert demande que le SERVEUR écrive le plan sous le droit de la Verwaltung : c'est un droit élargi
// (même forme que ba-09 / porte e23 pour state:warueck). Décision demandée à M6 / au propriétaire, voir le RENDU.
import { describe, it, expect, beforeAll } from "vitest";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";

const TAG = "23.11-29.11.26";
const ID = "ma-r9";
const ALT = "R9 Testperson";
const NEU = "R9 Testperson Neu";
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(wer, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: KONTEN[wer].sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
const tag7 = (sid) => ["07:00 - 15:00", "Kunde X", "A-1", "", "", "", "", "", "", "", "", "", "", sid];
// ligne 0 : la personne renommée (gemeldet ET abgerechnet, son maId) ; ligne 1 : un collègue, intouché
const WOCHE = {
  tag: TAG, monday: "2026-11-23T00:00:00.000Z",
  blocks: [{ a: "Teststr. 1", rn: "", t: ["Teststrecke", "", "", "", "", "", ""],
    d: [tag7("sa0"), tag7("sa1"), null, null, null, null, null],
    p: [[["150 SA", ALT, ALT, "", ID, ID], ["150 SA", ALT, ALT, "", ID, ID], null, null, null, null, null],
        [["SIPO", "Anna Arndt", "Anna Arndt", "", "anna-a", "anna-a"], null, null, null, null, null, null]],
    m: [] }],
};
const namenTabellen = async () => {
  const w = (await als("chefin", () => q("select public.plan_woche_lesen($1) r", [TAG])))[0].r.woche;
  return w.blocks[0].p.flat().filter(Boolean).map((z) => [z[1], z[2]]);
};
const namenKv = async () => {
  const v = JSON.parse((await q("select value from public.app_state where key = $1", ["plan:week:" + TAG]))[0].value);
  return v.blocks[0].pers.flatMap((p) => p.perDay.filter(Boolean).map((z) => [z.gemeldet, z.abgerechnet]));
};

beforeAll(async () => {
  db = await weltAufbauen();
  const r = await als("chefin", async () => (await q("select public.plan_woche_schreiben($1, $2::jsonb, null) r", [TAG, JSON.stringify(WOCHE)]))[0].r);
  if (!r || r.ok !== true) throw new Error("semaine non posée : " + JSON.stringify(r));
  // la copie KV, forme dépliée (unpackWeek) — écrite comme le fait kvKopie dans le même geste
  const cell = (n, id) => ({ funktion: "150 SA", gemeldet: n, abgerechnet: n, auto: "", maId: id, abMaId: id, zweitfunktion: "" });
  const kv = { tag: TAG, monday: WOCHE.monday, blocks: [{ adresse: "Teststr. 1", pers: [
    { perDay: [cell(ALT, ID), cell(ALT, ID), null, null, null, null, null] },
    { perDay: [{ ...cell("Anna Arndt", "anna-a"), funktion: "SIPO" }, null, null, null, null, null, null] }] }] };
  await q(`insert into public.app_state (key, value, version) values ($1, $2, 1)
           on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1`, ["plan:week:" + TAG, JSON.stringify(kv)]);
  await q(`insert into public.app_state (key, value, version) values ('app:stammdaten', $1, 1)
           on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1`,
  [JSON.stringify({ mitarbeiter: [{ id: ID, name: NEU }, { id: "anna-a", name: "Anna Arndt" }] })]);
}, 600000);

describe("DETTE-P90-RPC · Verwaltung renomme un MA placé : le plan ne suit pas (défaut figé sur e27d61b295)", () => {
  it("le monde : la Verwaltung n'a pas plan.write (droits de production) ; le plan porte l'ancien nom", async () => {
    const r = await als("verwaltung", () => q("select public.hat_recht('plan.write') w, public.hat_recht('schreiben.verwaltung') v"));
    expect(r[0]).toEqual({ w: false, v: true });
    expect(await namenTabellen()).toEqual([[ALT, ALT], [ALT, ALT], ["Anna Arndt", "Anna Arndt"]]);
    expect(await namenKv()).toEqual([[ALT, ALT], [ALT, ALT], ["Anna Arndt", "Anna Arndt"]]);
  });
  it("AUJOURD'HUI (e27d61b295) : la RPC rend nichts=false mais tables ET copie KV gardent l'ancien nom", async () => {
    await db.exec("begin");
    try {
      const r = await als("verwaltung", async () => (await q("select public.mitarbeiter_umbenennen($1, $2, $3) r", [ID, ALT, NEU]))[0].r);
      expect(r.nichts).toBe(false);
      expect(await namenTabellen()).toEqual([[ALT, ALT], [ALT, ALT], ["Anna Arndt", "Anna Arndt"]]);
      expect(await namenKv()).toEqual([[ALT, ALT], [ALT, ALT], ["Anna Arndt", "Anna Arndt"]]);
    } finally { await db.exec("rollback"); }
  });
  it.fails("VOULU, ÉCHOUE AUJOURD'HUI — après mitarbeiter_umbenennen (Verwaltung) : tables ET copie KV portent le nom neuf, le collègue est intouché", async () => {
    await db.exec("begin");
    try {
      const r = await als("verwaltung", async () => (await q("select public.mitarbeiter_umbenennen($1, $2, $3) r", [ID, ALT, NEU]))[0].r);
      expect(r.nichts).toBe(false);
      expect(r.zahlen["state:wa"] ?? 0).toBe(0);   // rien d'autre en jeu : seul le plan porte le nom
      expect(await namenTabellen()).toEqual([[NEU, NEU], [NEU, NEU], ["Anna Arndt", "Anna Arndt"]]);
      expect(await namenKv()).toEqual([[NEU, NEU], [NEU, NEU], ["Anna Arndt", "Anna Arndt"]]);
    } finally { await db.exec("rollback"); }
  });
});
