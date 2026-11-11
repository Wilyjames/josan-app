// ============================================================
//  11.11.2026 · MOD-UNTERKUNFT-1111 — la règle serveur « Unterkunft-Bedarf offen »
//  (migration 20261111246000_uk_bedarf_soll_ohne_doppel.sql) suit le navigateur
//  sur les deux fautes corrigées par l'audit. PGlite, TOUTES les migrations,
//  DONNÉES INVENTÉES, aucune base réelle.
//   ① AVANT (la règle de 20261108250800 seule) : deux copies identiques d'une
//      Zuordnung comptent 2 × — le besoin de 5 hommes se tait ; et « 1 Personen ».
//   ② APRÈS : la copie ne compte plus, « 1 Person mit Bedarf » — et c'est
//      EXACTEMENT ce que rend glocken.js#bedarfGlocken (ids, destinataires, titres,
//      textes, ziel), sur les mêmes cas.
//   ③ CE QUI NE DOIT PAS BOUGER : deux Zuordnungen DIFFÉRENTES s'additionnent
//      toujours ; une copie « beendet » ne masque pas la vivante ; signature,
//      SECURITY DEFINER, search_path et droits de la fonction sont ceux d'avant.
//   ④ la migration se rejoue sans erreur (idempotente).
//  MUTANT : MOD1111_MUTANT=1 (la migration neuve n'est pas jouée) → ② tombe.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { bedarfGlocken, planEintraegeAb } from "../../modules/unterkunft/glocken.js";
import { baustellenAdresse } from "../../lib/baustellen-adresse.js";
import { unpackWeek } from "../../lib/woche.js";
import { isoDay } from "../../lib/dates.js";

const NEU = "20261111246000_uk_bedarf_soll_ohne_doppel.sql";
const HEUTE = isoDay(new Date());
const tagPlus = (iso, n) => { const d = new Date(iso + "T12:00:00"); d.setDate(d.getDate() + n); return isoDay(d); };
const montagVon = (iso) => { const d = new Date(iso + "T12:00:00"); const wd = (d.getDay() + 6) % 7; d.setDate(d.getDate() - wd); return isoDay(d); };
const mondayIso = (iso) => new Date(iso + "T00:00:00").toISOString();
const NAECHSTE = tagPlus(montagVon(HEUTE), 7);   // la semaine prochaine : tous ses jours sont à venir
const P = (g) => ["SIPO", g, "", ""];
const tage = (f) => Array.from({ length: 7 }, (_, d) => f(d));
const woche = (titel, namen) => ({ tag: "w-" + titel, monday: mondayIso(NAECHSTE),
  blocks: [{ a: "", t: tage(() => titel), d: tage(() => null), p: namen.map((n) => tage(() => P(n))) }] });
const FUENF = ["Anton Fern", "Berta Fern", "Carl Fern", "Dora Fern", "Emil Fern"];
const SD = {
  mitarbeiter: FUENF.map((name, i) => ({ id: "m" + i, name, start: "Musterplatz 1, 10178 Berlin" })),
  baustellenAdr: { "BS Doppelt": "Hauptstraße 1, 69117 Heidelberg", "BS Einer": "Ring 9, 50667 Köln" },
};
const Z = (id, x = {}) => ({ id, unterkunftId: "u1", baustelle: "BS Doppelt", von: HEUTE, bis: tagPlus(HEUTE, 20), geplant: 3, ...x });
const PRIO = { warnung: "info", info: "info", wichtig: "wichtig", kritisch: "kritisch" };
const js = (wochen, zuo) => bedarfGlocken({
  planEintraege: planEintraegeAb(wochen.map(unpackWeek), SD.mitarbeiter, HEUTE),
  baustellenAdr: (n) => baustellenAdresse(SD.baustellenAdr, n), zuordnungen: zuo, unterkuenfte: [],
  regeln: { bedarfAbStufe: "fern" }, heute: HEUTE }).lot
  .map((m) => ({ an: m.an, quelle: m.id, prio: PRIO[m.prioritaet], titel: m.titel, text: m.text, ziel: m.ziel }))
  .sort((x, y) => (x.quelle + x.an).localeCompare(y.quelle + y.an));

let db, vorher = {};
const q = async (sql, p) => (await db.query(sql, p)).rows;
const sql = async (wochen, zuo) => (await q(
  "select o_an an, o_quelle quelle, o_prio prio, o_titel titel, o_text text, o_ziel ziel from public._uk_bedarf_soll($1::jsonb, $2::jsonb, $3::jsonb, $4::jsonb, $5::date)",
  [JSON.stringify(wochen), JSON.stringify(SD), JSON.stringify(zuo), JSON.stringify({ bedarfAbStufe: "fern" }), HEUTE]))
  .sort((x, y) => (x.quelle + x.an).localeCompare(y.quelle + y.an));
const steckbrief = async () => (await q(`select p.prosecdef, p.provolatile, p.proconfig::text cfg, pg_get_function_result(p.oid) res,
    has_function_privilege('authenticated', p.oid, 'execute') auth, has_function_privilege('anon', p.oid, 'execute') anon,
    has_function_privilege('service_role', p.oid, 'execute') srv
  from pg_proc p where p.oid = 'public._uk_bedarf_soll(jsonb,jsonb,jsonb,jsonb,date)'::regprocedure`))[0];

const DOPPELT = [woche("BS Doppelt", FUENF)];
const ZUO_DOPPELT = [Z("z1"), Z("z2")];                       // la même affectation, deux fois : 3 places, pas 6
const EINER = [woche("BS Einer", ["Anton Fern"])];

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  const alle = migrationsListe();
  const iNeu = alle.findIndex((f) => path.basename(String(f)) === NEU);
  expect(iNeu, "la migration neuve est dans la liste").toBeGreaterThan(-1);
  for (const f of alle.slice(0, iNeu)) await spielen(db, f);
  // ① l'état d'AVANT, mesuré sur la règle telle qu'elle est posée aujourd'hui
  vorher = { doppelt: await sql(DOPPELT, ZUO_DOPPELT), einer: await sql(EINER, []), steckbrief: await steckbrief() };
  for (const f of alle.slice(iNeu)) {
    if (process.env.MOD1111_MUTANT === "1" && path.basename(String(f)) === NEU) continue;
    await spielen(db, f);
  }
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("MOD-1111 · _uk_bedarf_soll : la copie ne compte pas, et un seul se dit au singulier", () => {
  it("① AVANT : 5 hommes, deux copies de 3 places → 6 « vorgesehen », aucune cloche ; et « 1 Personen »", () => {
    expect(vorher.doppelt, "2 × 3 = 6 places comptées pour 5 hommes : la règle d'avant se taisait").toEqual([]);
    expect(vorher.einer.map((r) => r.text)).toEqual(Array(2).fill("BS Einer: 1 Personen mit Bedarf, 0 Plätze vorgesehen — 1 ohne Unterkunft"));
  });

  it("② APRÈS : 3 places, 2 hommes sans lit — et le serveur dit EXACTEMENT ce que dit le navigateur", async () => {
    const s = await sql(DOPPELT, ZUO_DOPPELT);
    expect(s.map((r) => r.text)).toEqual(Array(2).fill("BS Doppelt: 5 Personen mit Bedarf, 3 Plätze vorgesehen — 2 ohne Unterkunft"));
    expect(s).toEqual(js(DOPPELT, ZUO_DOPPELT));
    const e = await sql(EINER, []);
    expect(e.map((r) => r.text)).toEqual(Array(2).fill("BS Einer: 1 Person mit Bedarf, 0 Plätze vorgesehen — 1 ohne Unterkunft"));
    expect(e).toEqual(js(EINER, []));
  });

  it("③ deux Zuordnungen DIFFÉRENTES s'additionnent toujours ; « beendet » ne masque pas la vivante", async () => {
    const faelle = {
      "autre maison": [Z("z1"), Z("z2", { unterkunftId: "u2" })],                    // 6 places : couvert
      "autre période": [Z("z1"), Z("z2", { bis: tagPlus(HEUTE, 30) })],               // 6 places : couvert
      "copie beendet d'abord": [Z("z0", { beendet: true }), Z("z1")],                 // la vivante compte : 3
      "trois copies": [Z("z1"), Z("z2"), Z("z3")],                                    // 3
      "casse et blancs du chantier": [Z("z1"), Z("z2", { baustelle: "bs  doppelt " })], // la même : 3
      "copie d'un autre chantier": [Z("z1"), Z("z2", { baustelle: "BS Einer" })],      // 3 ici
      "sans unterkunftId (ancien)": [Z("z1", { unterkunftId: undefined }), Z("z2", { unterkunftId: undefined })],   // 3
    };
    for (const [nom, zuo] of Object.entries(faelle)) {
      const s = await sql(DOPPELT, zuo);
      expect(s, nom).toEqual(js(DOPPELT, zuo));
    }
    expect(await sql(DOPPELT, faelle["autre maison"]), "6 places pour 5 hommes : rien ne manque").toEqual([]);
    expect((await sql(DOPPELT, faelle["copie beendet d'abord"])).map((r) => r.text)[0]).toContain("3 Plätze vorgesehen — 2 ohne Unterkunft");
  });

  it("③ la fonction garde sa fiche : SECURITY DEFINER, STABLE, search_path vide, même type rendu, exécutable par personne", async () => {
    const jetzt = await steckbrief();
    expect(jetzt).toEqual(vorher.steckbrief);
    expect([jetzt.prosecdef, jetzt.provolatile, jetzt.auth, jetzt.anon, jetzt.srv]).toEqual([true, "s", false, false, false]);
    expect(jetzt.cfg).toContain("search_path=");
  });

  it("④ la migration se rejoue sans erreur et sans rien changer", async () => {
    if (process.env.MOD1111_MUTANT === "1") return;
    const neu = migrationsListe().find((f) => path.basename(String(f)) === NEU);
    const avant = await sql(DOPPELT, ZUO_DOPPELT);
    await spielen(db, neu);
    expect(await sql(DOPPELT, ZUO_DOPPELT)).toEqual(avant);
    expect(await steckbrief()).toEqual(vorher.steckbrief);
  });
});
