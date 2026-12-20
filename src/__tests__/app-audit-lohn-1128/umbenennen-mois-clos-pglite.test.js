// ============================================================
//  AUDIT LOT LOHN (28.11.2026) — le renommage d'un MA (mitarbeiter_umbenennen, Verwaltung) face aux cinq
//  gardes de paie, chacune sous son interrupteur. Migration 20261128250000, porte
//  read_from["lohn:umbenennen_empreinte_1128"] (AUS). Octobre 2026 clos. DONNÉES INVENTÉES.
//  Rouge avant la migration (renommage refusé 42501 sous chaque interrupteur), vert après sous la porte EIN ;
//  porte AUS : le refus d'aujourd'hui ; une écriture directe (sans empreinte) reste refusée sous EIN.
// ============================================================
import { describe, it, expect, beforeAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { weltAufbauen, als } from "../m2-s-droits/_welt.js";

let db, nk;
const NAME = "Bert Beispiel", NEU = "Bert Neuname", ID = "bert-b", WK = "12.10-18.10.26";
const PORTE = { "lohn:umbenennen_empreinte_1128": "an" };
const setze = (k, v) => db.query("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1", [k, JSON.stringify(v)]);
const schalter = (an) => db.query(`insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = (case when jsonb_typeof(public.app_config.value) = 'object' then public.app_config.value else '{}'::jsonb end) || $1::jsonb`, [JSON.stringify(an)]);
const fehler = (e) => (e.code || "") + " " + String(e.message).slice(0, 90);

async function welt(daten, an, fn) {
  await db.exec("begin");
  try {
    await schalter(an);
    await setze("app:stammdaten", { mitarbeiter: [{ id: ID, name: NAME, aktiv: true }] });
    await setze("state:monatsabschluss", { "2026-10": { status: "geschlossen" } });
    for (const [k, v] of Object.entries(daten)) await setze(k, v);
    return await fn();
  } finally { await db.exec("rollback"); }
}
const umbenennen = (daten, an) => welt(daten, an, async () => {
  const r = await als(db, "verwaltung", async () => {
    await db.exec("savepoint u");
    try { await db.query("select public.mitarbeiter_umbenennen($1, $2, $3)", [ID, NAME, NEU]); return "ok"; }
    catch (e) { await db.exec("rollback to savepoint u"); return fehler(e); }
  });
  if (r !== "ok") return r;
  const out = {};
  for (const k of Object.keys(daten)) out[k] = JSON.parse((await db.query("select value from public.app_state where key = $1", [k])).rows[0].value);
  return out;
});

const FAELLE = () => ({
  antraege: [{ "state:antraege": [{ id: "a-okt", name: NAME, maId: ID, typ: "urlaub", status: "genehmigt", von: "2026-10-12", bis: "2026-10-14" }] },
    { "lohn:monat_zu_antraege_1118": "an" }],
  conf2: [{ "state:conf2": { [WK + "_" + nk]: { schichten: { "b0:t0": { status: "bestaetigt", ts: "2026-10-12T18:00:00.000Z" } } } } },
    { "lohn:monat_zu_conf2_durchfuehrung_1118": "an" }],
  durchfuehrung: [{ "state:durchfuehrung": { [WK + "_" + nk]: { schichten: { "b0:t0": { status: "durchgefuehrt", ts: "2026-10-12T18:00:00.000Z" } } } } },
    { "lohn:monat_zu_conf2_durchfuehrung_1118": "an" }],
  lohnfreigabe: [{ "state:lohnfreigabe": { ["2026-10|" + nk]: { monat: "2026-10", name: NAME, freigegeben: true } } },
    { "lohn:freigabe_monat_garde": "an" }],
  zeitbefunde: [{ "state:zeitbefunde": { ["s:sid-1|p:" + nk]: { id: "s:sid-1|p:" + nk, sid: "sid-1", tag: "2026-10-12", person: { name: NAME, maId: ID },
    korrekturen: [{ art: "abrechnung", minuten: 480, kategorie: "sonstiges", text: "erfunden", akteur: "Lohn", ts: "2026-10-13T08:00:00.000Z" }] } } },
    { "lohn:abrechnung_nur_lohn": "an" }],
});

beforeAll(async () => {
  db = await weltAufbauen();
  nk = (await db.query("select public.namens_schluessel($1) k", [NAME])).rows[0].k;
}, 600000);

describe("mitarbeiter_umbenennen × gardes de paie (20261128250000)", () => {
  for (const fall of ["antraege", "conf2", "durchfuehrung", "lohnfreigabe", "zeitbefunde"]) {
    it(`${fall} : garde EIN + porte EIN → le renommage passe, et donne ce qu'il donne garde AUS`, async () => {
      const [daten, garde] = FAELLE()[fall];
      const ohneGarde = await umbenennen(daten, {});
      expect(typeof ohneGarde).toBe("object");
      expect(await umbenennen(daten, { ...garde, ...PORTE })).toEqual(ohneGarde);
    });
    it(`${fall} : garde EIN, porte AUS → le refus d'aujourd'hui (42501)`, async () => {
      const [daten, garde] = FAELLE()[fall];
      expect(String(await umbenennen(daten, garde))).toMatch(/^42501 /);
    });
  }

  it("porte EIN : une écriture directe sans empreinte (le nom d'un congé d'octobre clos) reste refusée", async () => {
    const [daten, garde] = FAELLE().antraege;
    const r = await welt(daten, { ...garde, ...PORTE }, () => als(db, "chefin", async () => {
      await db.exec("savepoint d");
      try {
        await db.query("update public.app_state set value = $1, version = version + 1 where key = 'state:antraege'",
          [JSON.stringify([{ ...daten["state:antraege"][0], name: "Jemand Anders" }])]);
        return "ok";
      } catch (e) { await db.exec("rollback to savepoint d"); return fehler(e); }
    }));
    expect(String(r)).toMatch(/^42501 /);
  });

  it("l'empreinte ne survit pas au renommage, et ne s'exécute pas par un compte", async () => {
    const [daten, garde] = FAELLE().antraege;
    const reste = await welt(daten, { ...garde, ...PORTE }, () => als(db, "verwaltung", async () => {
      await db.query("select public.mitarbeiter_umbenennen($1, $2, $3)", [ID, NAME, NEU]);
      return (await db.query("select coalesce(current_setting('josan.umbenennen_lohn', true), '') s")).rows[0].s;
    }));
    expect(reste).toBe("");
    const priv = (await db.query("select has_function_privilege('authenticated', 'public.lohn_umbenennen_empreinte_passt(text)', 'execute') p")).rows[0].p;
    expect(priv).toBe(false);
  });
  it("la migration se rejoue sans rien changer", async () => {
    const FN = ["mitarbeiter_umbenennen(text, text, text)", "lohn_monat_antraege_garde()", "lohn_monat_conf2_ds_garde()",
      "lohn_freigabe_monat_garde()", "zeitbefund_abrechnung_nur_lohn_garde()"];
    const defs = async () => Promise.all(FN.map(async (f) => (await db.query("select pg_get_functiondef(to_regprocedure($1)) d", ["public." + f])).rows[0].d));
    const vorher = await defs();
    for (const d of vorher) expect(d.split("/* 20261128250000 */").length - 1).toBeGreaterThan(0);
    await db.exec(fs.readFileSync(path.join(process.cwd(), "supabase/migrations/20261128250000_lohn_umbenennen_mois_clos_empreinte.sql"), "utf8"));
    expect(await defs()).toEqual(vorher);
  });
});
