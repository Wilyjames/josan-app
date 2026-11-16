// ============================================================
//  PLAN KV (audit Welle 2) — ÉTAPES 8 ET 10 : fiches, taux, plan, comptes.
//
//  Migrations 20261026231100 (app:stammdaten → mitarbeiter), 231200
//  (state:lohnsaetze → lohn_stundensaetze), 231300 (plan : la parité seule),
//  231400 (state:verwaltung.urlaubKonto → urlaub_konto). Ce banc prouve :
//   ① ÉTEINT par défaut : le KV s'écrit, aucune ligne ne bouge ;
//   ② fiches : neuve et changée posées ; la copie qui suit l'écriture de
//     l'écran ne fait PAS monter fiche_version (pas de Kollision fabriquée) ;
//     une fiche retirée du bloc n'éteint pas sa ligne ; un départ, si ;
//   ③ taux : changé posé, copie identique muette, retiré enlevé ; un bloc
//     qui en retire plus de 20 d'un coup n'enlève rien (garde PKV02) ;
//   ④ plan : aucun déclencheur sur plan:week:*, la parité compte les Kästen ;
//   ⑤ comptes de congé posés, les pièces (maDokumente) ne le sont PAS ;
//   ⑥ backfill puis parité : 0 écart ; la clause WHEN reste faite de constantes.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";
import fs from "node:fs";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
let v = 500;
async function kv(key, wert) {
  v += 1;
  await db.query(
    `insert into public.app_state (key, value, version) values ($1, $2, $3)
     on conflict (key) do update set value = excluded.value, version = excluded.version`,
    [key, JSON.stringify(wert), v]);
}
const schalter = (an) => db.query(
  `insert into public.app_config (key, value) values ('kv_spiegel', $1::jsonb)
   on conflict (key) do update set value = excluded.value`, [JSON.stringify(an)]);
const paritaet = async (dom) => (await eins("select public.kv_spiegel_angleichen($1, false) r", [dom])).r.paritaet;
const ma = (sk) => eins("select name, aktiv, start_adresse, fiche_version, deleted_at from public.mitarbeiter where source_key = $1", [sk]);
const satz = async (sk) => { const r = await eins("select satz, geaendert_am from public.lohn_stundensaetze where source_key = $1", [sk]); return r || null; };
const QS = (ref, code) => `state:lohnsaetze|loehne|${ref}|eigener_zusatz|${code}`;

const FA = { id: "sp-a", name: "Anna Probe", start: "Weg 1", funktionen: ["SAKRA"] };
const FB = { id: 7001, name: "Bert Probe", email: "b@probe.test" };
const sd = (mitarbeiter, austritte = {}) => ({ mitarbeiter, austritte });
const loehne = (n, wert = 1) => ({ loehne: Object.fromEntries(Array.from({ length: n }, (_, i) =>
  ["r" + i, { zusaetze: { "100": wert } }])) });

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("Plan KV · étapes 8 et 10, miroirs coupés par défaut", () => {
  it("① éteint : le KV s'écrit, aucune ligne ne naît", async () => {
    await kv("app:stammdaten", sd([{ ...FA, start: "Weg 0" }]));   // éteint : seul le backfill la rattraperait
    await kv("state:lohnsaetze", loehne(2));
    await kv("state:verwaltung", { urlaubKonto: {} });
    expect(await ma("sp-a")).toBeUndefined();
    expect(await satz(QS("r0", "100"))).toBeNull();
  });

  it("② fiches : neuve, changée, copie muette, retirée gardée, départ éteint", async () => {
    await schalter({ stammdaten: "an" });
    await kv("app:stammdaten", sd([FA, FB]));
    expect(await ma("sp-a")).toMatchObject({ name: "Anna Probe", aktiv: true, start_adresse: "Weg 1" });
    expect(await ma("7001")).toMatchObject({ name: "Bert Probe" });

    await kv("app:stammdaten", sd([{ ...FA, start: "Weg 2" }, FB]));
    const nach = await ma("sp-a");
    expect(nach.start_adresse).toBe("Weg 2");

    // L'écran écrit la ligne D'ABORD (stammdaten_fiche_schreiben → sd_fiche_ablegen),
    // puis la copie du bloc au KV : la copie change le KV, pas la ligne — la
    // version lue par l'écran doit rester la bonne.
    await q("select public.sd_fiche_ablegen($1::jsonb, 'app')", [JSON.stringify({ ...FA, start: "Weg 3" })]);
    const version = Number((await ma("sp-a")).fiche_version);
    await kv("app:stammdaten", sd([{ ...FA, start: "Weg 3" }, FB]));
    await kv("app:stammdaten", sd([FB, { ...FA, start: "Weg 3" }]));   // autre ordre, même fiche
    expect(Number((await ma("sp-a")).fiche_version)).toBe(version);
    expect((await ma("sp-a")).start_adresse).toBe("Weg 3");

    await kv("app:stammdaten", sd([FB]));
    expect((await ma("sp-a")).aktiv).toBe(true);   // retirée du bloc : la ligne reste

    await kv("app:stammdaten", sd([FB], { "sp-a": { name: "Anna Probe", datum: "2026-10-31" } }));
    expect((await ma("sp-a")).aktiv).toBe(false);
    expect((await q("select count(*)::int n from public.kv_spiegel_fehler where domaene = 'stammdaten'"))[0].n).toBe(0);
  });

  it("③ taux : changé posé, copie muette, retiré enlevé, garde au-delà de 20", async () => {
    await schalter({ stammdaten: "an", lohnsaetze: "an" });
    await kv("state:lohnsaetze", loehne(25, 2));
    expect(Number((await satz(QS("r3", "100"))).satz)).toBe(2);

    const vorher = (await satz(QS("r3", "100"))).geaendert_am;
    await kv("state:lohnsaetze", { ...loehne(25, 2), stand: 1 });     // autre bloc, mêmes taux
    expect((await satz(QS("r3", "100"))).geaendert_am).toEqual(vorher);

    const l = loehne(25, 2); delete l.loehne.r24;
    await kv("state:lohnsaetze", l);
    expect(await satz(QS("r24", "100"))).toBeNull();

    await kv("state:lohnsaetze", { loehne: {} });                      // 24 retirés d'un coup
    expect(Number((await satz(QS("r3", "100"))).satz)).toBe(2);
    expect((await eins("select count(*)::int n from public.kv_spiegel_fehler where domaene = 'lohnsaetze' and sqlstate = 'PKV02'")).n).toBe(1);
    expect((await paritaet("lohnsaetze")).ueberzaehlig).toBe(24);
  });

  it("④ plan : aucun déclencheur sur plan:week:*, la parité compte", async () => {
    const d = (await eins("select pg_get_triggerdef(oid) d from pg_trigger where tgname = 'trg_95_kv_spiegel'")).d;
    expect(d).not.toMatch(/plan:week/);
    const p = (await eins("select public.kvs_plan_paritaet() r")).r;
    expect(p).toMatchObject({ abweichend: 0, unlesbar: 0 });
  });

  it("⑤ comptes de congé posés, pièces non miroitées", async () => {
    await schalter({ stammdaten: "an", lohnsaetze: "an", verwaltung: "an" });
    await kv("state:verwaltung", {
      urlaubKonto: { "7001": { jahr: 2026, anspruch: 30, genommen: 4, uebertrag: 2 }, "inconnu": { jahr: 2026, anspruch: 1 } },
      maDokumente: [{ id: "d1", mitarbeiterId: "7001", typId: "t1", ablaufAm: "2020-01-01" }],
    });
    const k = await eins(`select u.anspruch, u.verbraucht, u.uebertrag from public.urlaub_konto u
                           join public.mitarbeiter m on m.id = u.mitarbeiter_id where m.source_key = '7001'`);
    expect(k).toMatchObject({ anspruch: "30", verbraucht: "4", uebertrag: "2" });
    expect((await eins("select count(*)::int n from public.ma_dokumente")).n).toBe(0);
    const p = await paritaet("verwaltung");
    expect(p).toMatchObject({ kv: 2, fehlt: 0, abweichend: 0, ohne_mitarbeiter: 1 });
    expect(p.nicht_gespiegelt.maDokumente).toBe(1);
  });

  it("⑥ backfill puis parité : 0 écart ; WHEN sans appel de fonction", async () => {
    await db.exec("delete from public.lohn_stundensaetze where source_key like 'state:lohnsaetze|loehne|r%'");
    await kv("state:lohnsaetze", loehne(3, 5));   // miroir allumé : 3 posés
    await db.exec("update public.lohn_stundensaetze set satz = 9 where source_key = '" + QS("r1", "100") + "'");
    expect((await paritaet("lohnsaetze")).abweichend).toBe(1);
    const r = (await eins("select public.kv_spiegel_angleichen('lohnsaetze', true) r")).r;
    expect(r.paritaet).toMatchObject({ fehlt: 0, abweichend: 0, ueberzaehlig: 0 });
    expect((await eins("select public.kv_spiegel_angleichen('stammdaten', true) r")).r.paritaet).toMatchObject({ fehlt: 0, abweichend: 0 });
    const d = (await eins("select pg_get_triggerdef(oid) d from pg_trigger where tgname = 'trg_95_kv_spiegel'")).d;
    const when = d.slice(d.indexOf("WHEN"), d.indexOf("EXECUTE"));
    expect(when).toMatch(/'app:stammdaten'/);
    expect(when).toMatch(/'state:lohnsaetze'/);
    expect(when).toMatch(/'state:verwaltung'/);
    expect(when).not.toMatch(/kv_spiegel_an|\(\s*new\.key\s*\)/);
  });
});
