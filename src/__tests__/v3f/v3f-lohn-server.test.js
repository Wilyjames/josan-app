// ============================================================
//  V3.f (16.11.2026, DIAG, règle R9) — essai de geste de 3 clés de la vague
//  paie V3, côté SERVEUR, sous la carte read_from ENTIÈRE (jamais une clé seule) :
//    · stunden_ohne_plan_write          (« ein ») — 1950 / 1960 / 433300
//    · lohn:abrechnung_nur_lohn         (« an »)  — 431400
//    · lohn.abschluss_journal_nur_anfuegen (« ein ») — 429943
//  AVANT = carte « après V2 » ; APRES = carte « après V3 ». Les deux sont posées
//  EN ENTIER dans app_config.read_from (karteSetzen) avant chaque mesure.
//  Monde : toutes les migrations, seed, droits de PRODUCTION, 15 profils Dispo +
//  le Mitarbeiter (droits-fuites/_basis.js, via m2-zero-lohn-srv/_lohn-srv-basis.js).
//  Chaque geste se joue dans une transaction ANNULÉE (versuch : savepoint, puis
//  reset role) : rien ne reste. Les attentes sont des MESURES.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { DA, KARTEN, karteSetzen, V3_KLEFS } from "./_karte.js";
import { ZU, lohnWeltAufbauen, versuch, KV_UPDATE } from "../m2-zero-lohn-srv/_lohn-srv-basis.js";
import { KONTEN } from "../droits-fuites/_basis.js";

const K_STUNDEN = "stunden_ohne_plan_write";
const K_ABRECHNUNG = "lohn:abrechnung_nur_lohn";
const K_JOURNAL = "lohn.abschluss_journal_nur_anfuegen";

// --- Stunden (comme p082 / l14) ---
const W = "09.11-15.11.26";
const STUNDEN = {
  "state:ist": { [`${W}_0_0_0`]: { von: "07:05", bis: "19:02", st: "ok", plan: 690 } },
  "state:wa": { [`${W}_erika muster`]: "2026-11-09T18:00:00Z" },
  "state:conf": { [`${W}_Erika Muster`]: "2026-11-09T18:00:00Z" },
  "state:conf2": { [`${W}|0|0`]: { wer: "Erika Muster", ts: "2026-11-09T18:00:00Z" } },
  "state:durchfuehrung": { [`${W}_0_0`]: { st: "ok" } },
  "state:anwesen": { [`${W}_0_0`]: { da: true } },
};
const HEURES = Object.keys(STUNDEN);
const EINE_SPALTE = ["material", "kraftstoff", "fuhrpark"];   // plan.write sans plan.anlegen (prod)
const PLANER = ["einsatzleiter", "teamleiter", "master"];      // plan.anlegen

// --- Zeitbefund (comme lohn-05) ---
const ZB = "state:zeitbefunde";
const ALT_AB = { id: "k-alt", art: "abrechnung", minuten: 480, kategorie: "schicht_vor_ort_geaendert", text: "erfunden alt", akteur: "lm", rolle: "lohn", ts: "2026-11-02T18:00:00Z" };
const NOTIZ = { id: "k-n0", text: "Notiz erfunden", akteur: "el", rolle: "einsatzleiter", ts: "2026-11-02T17:00:00Z" };
const ZB_BASIS = {
  "zb-1": { ma: "anna-a", tag: "2026-11-02", stunden: 8, korrekturen: [] },
  "zb-2": { ma: "bernd-b", tag: "2026-11-02", stunden: 8, korrekturen: [NOTIZ, ALT_AB] },
};
const NEU_AB = { id: "k-x", art: "abrechnung", minuten: 600, kategorie: "schicht_vor_ort_geaendert", text: "erfunden", akteur: "x", rolle: "x", ts: "2026-11-03T08:00:00Z" };
const ZB_GESTE = {
  abrechnung_neu: { ...ZB_BASIS, "zb-1": { ...ZB_BASIS["zb-1"], korrekturen: [NEU_AB] } },
  abrechnung_entfernt: { ...ZB_BASIS, "zb-2": { ...ZB_BASIS["zb-2"], korrekturen: [NOTIZ] } },
  notiz_neu: { ...ZB_BASIS, "zb-1": { ...ZB_BASIS["zb-1"], korrekturen: [{ id: "k-n1", text: "Notiz", akteur: "x", ts: "2026-11-03T08:00:00Z" }] } },
};
const lesen = (v) => (typeof v === "string" ? JSON.parse(v) : v);
const abrechnungen = (wert, zb) => ((wert[zb] && wert[zb].korrekturen) || []).filter((k) => k && k.art === "abrechnung");
/** Le geste « part » de l'écran (app_state_eigen_schreiben) au nom de `name`, dans une transaction ANNULÉE.
 *  Savepoint autour de l'appel, puis `reset role` et lecture (postgres) de ce qui est gardé : {code, ab}. */
async function zbMessen(db, name, doc, zb) {
  await db.exec("begin");
  try {
    await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: KONTEN[name].sub, role: "authenticated" })]);
    await db.exec("set local role authenticated");
    let code = "ok";
    await db.exec("savepoint zb");
    try { await db.query("select public.app_state_eigen_schreiben($1, $2, 1) j", [ZB, JSON.stringify(doc)]); }
    catch (e) { code = e.code || String(e.message); await db.exec("rollback to savepoint zb"); }
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', true)");
    const w = lesen((await db.query("select value from public.app_state where key = $1", [ZB])).rows[0].value);
    return { code, ab: abrechnungen(w, zb).length };
  } finally { await db.exec("rollback"); }
}

// --- Journaux du Monatsabschluss (comme b3) ---
const JOURNAL = {
  monatsabschluss_verlauf: {
    update: "update public.monatsabschluss_verlauf set grund = 'umgeschrieben' returning id",
    insert: "insert into public.monatsabschluss_verlauf (monat, aktion, akteur_name, grund) values ($1, 'wiedergeoeffnet', 'Lena Lohn', 'Korrektur') returning id",
  },
  buero_abschluss_verlauf: {
    update: "update public.buero_abschluss_verlauf set grund = 'umgeschrieben' returning id",
    insert: "insert into public.buero_abschluss_verlauf (monat, aktion, akteur, grund) values ($1, 'wieder_geoeffnet', 'Lena Lohn', 'Korrektur') returning id",
  },
};
const ABSCHLUSS_SCHREIBER = ["master", "chefin", "lohn"];

let db;
const q = async (t, p) => (await db.query(t, p)).rows;
const KARTE = { AVANT: KARTEN.AVANT, APRES: KARTEN.APRES };
/** Pose la carte ENTIÈRE nommée et contrôle qu'elle est bien là. */
async function unter(nom) {
  await karteSetzen(db, KARTE[nom]);
  const v = (await q("select value from public.app_config where key = 'read_from'"))[0].value;
  expect(Object.keys(v).length).toBe(Object.keys(KARTE[nom]).length);
}
/** Mesure fn sous AVANT puis sous APRES : { AVANT, APRES }. */
async function beide(fn) {
  const out = {};
  for (const nom of ["AVANT", "APRES"]) { await unter(nom); out[nom] = await fn(); }
  return out;
}

describe.skipIf(!DA)("V3.f · paie serveur · 3 clés sous la carte read_from ENTIÈRE", () => {
  beforeAll(async () => {
    db = await lohnWeltAufbauen();
    await q("insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing");
    for (const [k, v] of Object.entries(STUNDEN))
      await q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value", [k, JSON.stringify(v)]);
    await q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = 1", [ZB, JSON.stringify(ZB_BASIS)]);
    await q("insert into public.monatsabschluss_verlauf (monat, aktion, akteur_name, akteur, grund) values ($1, 'geschlossen', 'Lena Lohn', $2, 'fertig')", [ZU, KONTEN.lohn.sub]);
    await q("insert into public.buero_monatsabschluss (monat, status, von, schnappschuss) values ($1, 'geschlossen', 'Lena Lohn', '{}'::jsonb) on conflict do nothing", [ZU]);
    await q("insert into public.buero_abschluss_verlauf (monat, aktion, akteur, akteur_id, grund) values ($1, 'geschlossen', 'Lena Lohn', $2, 'fertig')", [ZU, KONTEN.lohn.sub]);
  }, 600000);
  afterAll(async () => { if (db) await db.close(); });

  it("les cartes : les 3 clés sont ABSENTES d'AVANT et posées par APRES (valeur attendue) ; matrice d'écriture armée", async () => {
    expect([K_STUNDEN, K_ABRECHNUNG, K_JOURNAL].map((k) => [k, KARTEN.AVANT[k], KARTEN.APRES[k]])).toEqual([
      [K_STUNDEN, undefined, "ein"], [K_ABRECHNUNG, undefined, "an"], [K_JOURNAL, undefined, "ein"],
    ]);
    for (const k of [K_STUNDEN, K_ABRECHNUNG, K_JOURNAL]) expect(V3_KLEFS).toContain(k);
    const s = (await q("select scharf, schreiben_scharf from public.app_state_matrix_schalter"))[0];
    expect(s).toEqual({ scharf: true, schreiben_scharf: true });
    // les interrupteurs serveur lisent la carte posée
    const schalter = () => q("select public.lohn_abrechnung_nur_lohn_an() ab, public.abschluss_journal_nur_anfuegen_an() j, (select value ->> 'stunden_ohne_plan_write' from public.app_config where key = 'read_from') st");
    expect(await beide(async () => (await schalter())[0])).toEqual({
      AVANT: { ab: false, j: false, st: null },
      APRES: { ab: true, j: true, st: "ein" },
    });
  }, 120000);

  // ------------------------------------------------------------------ 1
  describe("① stunden_ohne_plan_write (« ein »)", () => {
    it("geste attendu : qui planifie (Einsatzleitung, Teamleiter, Admin) écrit les Stunden — AVANT et APRES", async () => {
      const r = await beide(async () => {
        const out = [];
        for (const d of PLANER) for (const k of HEURES) out.push(`${d} ${k} ${await versuch(db, d, KV_UPDATE, [k, JSON.stringify(STUNDEN[k])])}`);
        return out;
      });
      const ok = PLANER.flatMap((d) => HEURES.map((k) => `${d} ${k} ok:1`));
      expect(r).toEqual({ AVANT: ok, APRES: ok });
    }, 180000);

    it("garde : un profil plan.write seul (Material, Kraftstoff, Fuhrpark) n'écrit plus les Stunden sous APRES ; AVANT il les écrivait", async () => {
      const r = await beide(async () => {
        const out = {};
        for (const d of EINE_SPALTE) for (const k of HEURES) out[`${d} ${k}`] = await versuch(db, d, KV_UPDATE, [k, "{}"]);
        return out;
      });
      for (const [g, v] of Object.entries(r.AVANT)) expect([g, v]).toEqual([g, "ok:1"]);
      // forme MESURÉE du refus : la RLS d'écriture (app_state_schreibbar) cache la ligne → 0 ligne, sans SQLSTATE
      for (const [g, v] of Object.entries(r.APRES)) expect([g, v]).toEqual([g, "0"]);
    }, 180000);

    it("garde : rien n'est écrit — la Ist-Zeit validée reste 19:02 après la tentative de Material sous APRES", async () => {
      await unter("APRES");
      const neu = { [`${W}_0_0_0`]: { ...STUNDEN["state:ist"][`${W}_0_0_0`], bis: "23:59" } };
      const r = await versuch(db, "material", KV_UPDATE, ["state:ist", JSON.stringify(neu)]);
      expect(r).toBe("0");
      const w = lesen((await q("select value from public.app_state where key = 'state:ist'"))[0].value);
      expect(w[`${W}_0_0_0`].bis).toBe("19:02");
    }, 60000);

    it("témoins APRES : le LN-Manager garde state:wa (1960) ; Material garde son domaine state:material", async () => {
      await q("insert into public.app_state (key, value, version) values ('state:material', '[]', 1) on conflict (key) do nothing");
      const r = await beide(async () => ({
        lnbWa: await versuch(db, "lnb", KV_UPDATE, ["state:wa", JSON.stringify(STUNDEN["state:wa"])]),
        matMaterial: await versuch(db, "material", KV_UPDATE, ["state:material", JSON.stringify([{ id: "v3f-artikel", name: "Absperrbake" }])]),
      }));
      expect(r).toEqual({ AVANT: { lnbWa: "ok:1", matMaterial: "ok:1" }, APRES: { lnbWa: "ok:1", matMaterial: "ok:1" } });
    }, 60000);
  });

  // ------------------------------------------------------------------ 2
  describe("② lohn:abrechnung_nur_lohn (« an »)", () => {
    it("geste attendu : la Lohnbuchhaltung écrit son décompte (Abrechnung) — AVANT et APRES", async () => {
      const r = await beide(() => zbMessen(db, "lohn", ZB_GESTE.abrechnung_neu, "zb-1"));
      expect(r).toEqual({ AVANT: { code: "ok", ab: 1 }, APRES: { code: "ok", ab: 1 } });
    }, 60000);

    it("garde : l'Einsatzleitung (sans sonder.zeit_abrechnen) n'écrit pas d'Abrechnung sous APRES (42501, rien gardé) ; AVANT elle passait", async () => {
      const r = await beide(() => zbMessen(db, "einsatzleiter", ZB_GESTE.abrechnung_neu, "zb-1"));
      expect(r).toEqual({ AVANT: { code: "ok", ab: 1 }, APRES: { code: "42501", ab: 0 } });
    }, 60000);

    it("garde : l'Einsatzleitung ne retire pas un décompte sous APRES (42501, le décompte reste) ; AVANT il disparaissait", async () => {
      const r = await beide(() => zbMessen(db, "einsatzleiter", ZB_GESTE.abrechnung_entfernt, "zb-2"));
      expect(r).toEqual({ AVANT: { code: "ok", ab: 0 }, APRES: { code: "42501", ab: 1 } });
    }, 60000);

    it("témoin : la NOTE de l'Einsatzleitung (art ≠ abrechnung) passe AVANT et APRES", async () => {
      const r = await beide(() => zbMessen(db, "einsatzleiter", ZB_GESTE.notiz_neu, "zb-1"));
      expect(r).toEqual({ AVANT: { code: "ok", ab: 0 }, APRES: { code: "ok", ab: 0 } });
    }, 60000);
  });

  // ------------------------------------------------------------------ 3
  describe("③ lohn.abschluss_journal_nur_anfuegen (« ein »)", () => {
    it("geste attendu : Admin, GF, Lohn AJOUTENT au journal (INSERT) — AVANT et APRES", async () => {
      const r = await beide(async () => {
        const out = [];
        for (const p of ABSCHLUSS_SCHREIBER) for (const [t, s] of Object.entries(JOURNAL)) out.push(`${p} ${t} ${await versuch(db, p, s.insert, [ZU])}`);
        return out;
      });
      const ok = ABSCHLUSS_SCHREIBER.flatMap((p) => Object.keys(JOURNAL).map((t) => `${p} ${t} ok:1`));
      expect(r).toEqual({ AVANT: ok, APRES: ok });
    }, 120000);

    it("garde : le journal ne se RÉÉCRIT plus sous APRES (UPDATE → 0 ligne, sans SQLSTATE) ; AVANT Admin, GF, Lohn le réécrivaient", async () => {
      const r = await beide(async () => {
        const out = [];
        for (const p of ABSCHLUSS_SCHREIBER) for (const [t, s] of Object.entries(JOURNAL)) out.push(`${p} ${t} ${await versuch(db, p, s.update)}`);
        return out;
      });
      expect(r.AVANT).toEqual(ABSCHLUSS_SCHREIBER.flatMap((p) => Object.keys(JOURNAL).map((t) => `${p} ${t} ok:1`)));
      expect(r.APRES).toEqual(ABSCHLUSS_SCHREIBER.flatMap((p) => Object.keys(JOURNAL).map((t) => `${p} ${t} 0`)));
      const g = await q("select grund from public.monatsabschluss_verlauf union all select grund from public.buero_abschluss_verlauf");
      expect(g.map((x) => x.grund)).toEqual(["fertig", "fertig"]);
    }, 120000);

    it("garde (inchangée) : un profil sans droit de clôture (Teamleiter, Einsatzleitung, Mitarbeiter) n'ajoute rien — 42501 AVANT et APRES", async () => {
      const r = await beide(async () => {
        const out = [];
        for (const p of ["teamleiter", "einsatzleiter", "ma"]) for (const [t, s] of Object.entries(JOURNAL)) out.push(`${p} ${t} ${await versuch(db, p, s.insert, [ZU])}`);
        return out;
      });
      const nein = ["teamleiter", "einsatzleiter", "ma"].flatMap((p) => Object.keys(JOURNAL).map((t) => `${p} ${t} 42501`));
      expect(r).toEqual({ AVANT: nein, APRES: nein });
    }, 120000);
  });
});
