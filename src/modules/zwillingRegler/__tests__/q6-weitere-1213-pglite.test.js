// ============================================================
//  Z1 · Q6 ligne 166, reste (13.12.2026) — 20261213730400_q6_weitere_uebernehmen : fahrgemeinschaft, ablauf_ausfall,
//  neue_baustelle « übernehmen » par le même mécanisme que 640700. Banc RÉEL (toutes les migrations, pglite).
//   ① le fichier : rechnen = 640800 + une branche ; übernehmen / angewendet = 640700 + les sortes ; annehmen = 730300 +
//      les sortes ; l'inverse rend ces textes ; rien n'est effacé ;
//   ② AUS : 55000, rien d'enregistré ;
//   ③ enregistrer : entrées vérifiées (semaine réelle, Funktion connue) ; aucun nom en sortie ; hors Leitung : 42501 ;
//   ④ übernehmen : Rückfrage puis décision + Verlauf, une fois ; sans le droit du plan (ces sortes n'écrivent pas le plan) ;
//      annehmen d'hier les refuse ;
//   ⑤ base changée depuis la simulation : plan → « plan_geaendert », Zuordnung → « vertretung_geaendert » ; Übung : 0A000 ;
//   ⑥ angewendet : seulement la Fahrgemeinschaft, borné par les groupes, une fois ;
//   ⑦ l'inverse : les sortes neuves ne s'übernehmen plus ; les scénarios restent ; la migration se repose.
//  DONNÉES INVENTÉES (comptes de banc _welt.js ; Funktion et Baustelle inventées).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";

const J = (x) => JSON.stringify(x);
const MIGRATION = "20261213730400_q6_weitere_uebernehmen.sql";
const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const MIG = lies(`supabase/migrations/${MIGRATION}`);
const INV = lies(`supabase/rollback/${MIGRATION.replace(".sql", "_inverse.sql")}`);
const M640 = lies("supabase/migrations/20261213640800_q6_ereignis_simulation.sql");
const M647 = lies("supabase/migrations/20261213640700_q6_szenario_uebernehmen.sql");
const M733 = lies("supabase/migrations/20261213730300_q6_annehmen_t7.sql");
const RG = "zwilling:regler_1213";
const Q6 = "zwilling:q6_konzept_1213";
const TAG = "q6-weitere-woche";
const FKT = "banc_funktion";
const fn = (src, name) => { const i = src.indexOf(`create or replace function public.${name}(`); return src.slice(i, src.indexOf("$$;", i) + 3); };
let W;

const WOCHE = { tag: TAG, monday: "2026-12-14T00:00:00.000Z", blocks: [
  { t: ["Baustelle Ost (erfunden)", "", "", "", "", "", ""], p: [[["100 SI", "MA Rolle 1", "", "", "", ""], null, null, null, null, null, null]] },
] };
const FG = { woche: TAG, datum: "2026-12-14", baustelle: "Baustelle Ost (erfunden)", szenario: "B", stufe: "standard",
  signatur: "0123456789abcdef0123456789abcdef", gruppen: 2, zeilen: [{ key: "sz:b", heute: null, simuliert: 2 }] };
const AA = { funktion: FKT, ab_tag: 1, tage: 5, zeilen: [{ key: "schritte", heute: 0, simuliert: 3 }] };
const NB = { woche: TAG, personen: 3, tage: 2, stunden_je_tag: 8, funktion: "100 SI", zeilen: [{ key: "offen", heute: 0, simuliert: 6 }] };
const EIN = { fahrgemeinschaft: FG, ablauf_ausfall: AA, neue_baustelle: NB };

const helfer = (db) => {
  const q = async (sql, p) => (await db.query(sql, p)).rows;
  const als = async (k, sql, p) => {
    await db.exec("begin");
    try {
      await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[k].sub, role: "authenticated" })]);
      await db.exec("set local role authenticated");
      const r = (await q(sql, p))[0].r;
      await db.exec("commit");
      return r;
    } catch (e) { await db.exec("rollback"); return `${e.code}`; }
  };
  const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
    on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
  const ohne = (...k) => Promise.all(k.map((x) => q("update public.app_config set value = value - $1 where key = 'read_from'", [x])));
  const woche = (w) => q("insert into public.app_state (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value", [`plan:week:${TAG}`, J(w)]);
  return { q, als, schalter, ohne, woche };
};
const speichern = (H, k, art, modus = "entwurf", e = EIN[art]) =>
  H.als(k, "select public.zwilling_szenario_speichern('Banc', $1, $2, $3::jsonb) r", [art, modus, J(e)]);
const ueber = (H, k, id, ok) => H.als(k, "select public.zwilling_szenario_uebernehmen($1::uuid, $2) r", [id, ok]);
const NAMEN = /MA Rolle|@|[0-9a-f]{8}-[0-9a-f]{4}-/;

beforeAll(async () => {
  W = await weltAufbauen();
  const H = helfer(W);
  await H.woche(WOCHE);
  await H.q("insert into public.tagesbericht_funktionen (id, name) values ($1, 'Banc-Funktion (erfunden)') on conflict (id) do nothing", [FKT]);
  await H.q(`insert into public.tagesbericht_zuordnungen (id, profil_id, funktion_id, art, gueltig_ab)
    values (gen_random_uuid(), $1::uuid, $2, 'haupt', date '2026-12-01')`, [KONTEN.verwaltung.sub, FKT]);
}, 600000);
afterAll(async () => { if (W) await W.close(); });

describe("① le fichier", () => {
  const ohneKomm = (x) => x.split("\n").filter((l) => !l.trim().startsWith("--")).join("\n");
  it("chaque fonction reposée part de son dernier texte ; l'inverse rend ces textes ; rien n'est effacé", () => {
    for (const [src, name] of [[M640, "zwilling_szenario_rechnen"], [M647, "zwilling_szenario_uebernehmen"], [M647, "zwilling_szenario_angewendet"], [M733, "zwilling_szenario_annehmen"]]) {
      expect(fn(INV, name), name).toBe(fn(src, name));
      const neu = fn(MIG, name);
      // chaque ligne d'hier est là, sauf celles que la migration élargit (sortes, droit du plan, borne)
      const ersetzt = [/s\.art not in \('ausfall_personal', 'plan_baustelle'\)/, /plan_schreiben_plan_ok/, /'zellen', \(s\.ergebnis ->> 'zellen'\)::int\), ich, v_wer\);/,
        /p_ok \+ p_fehler > \(s\.ergebnis/, /^if s\.art in \('ausfall_personal', 'plan_baustelle'\) then/];
      for (const l of src === M733 ? fn(src, name).split("\n") : fn(src, name).split("\n")) {
        const t = l.trim();
        if (!t || t.startsWith("--") || ersetzt.some((r) => r.test(t))) continue;
        expect(neu, `${name}: ${t}`).toContain(t);
      }
    }
    for (const x of [MIG, INV]) expect(ohneKomm(x)).not.toMatch(/\b(delete\s+from|drop\s+(table|function|column)|truncate)\b/i);
    expect(INV).toMatch(/'ereignis', 'plan',\s+'ablauf_ausfall', 'fahrgemeinschaft'\)\) not valid;/);   // HF3 (arbitrage Z1) : l'union de 700000
  });
});

describe("② AUS", () => {
  it("clé q6 éteinte : 55000, rien d'enregistré", async () => {
    const H = helfer(W);
    await H.schalter({ [RG]: "an" });
    await H.ohne(Q6);
    for (const art of Object.keys(EIN)) expect(await speichern(H, "chefin", art)).toBe("55000");
    expect((await H.q("select count(*)::int n from public.zwilling_szenario where art in ('fahrgemeinschaft', 'ablauf_ausfall', 'neue_baustelle')"))[0].n).toBe(0);
  });
});

describe("③ enregistrer", () => {
  it("entrées vérifiées ; aucun nom en sortie ; hors Leitung : 42501", async () => {
    const H = helfer(W);
    await H.schalter({ [RG]: "an", [Q6]: "an" });
    for (const art of Object.keys(EIN)) {
      const r = await speichern(H, "chefin", art);
      expect(r.ergebnis.art).toBe(art);
      expect(r.ergebnis.stand).toMatch(/^[0-9a-f]{32}$/);
      expect(J(r.ergebnis)).not.toMatch(NAMEN);
    }
    expect((await speichern(H, "chefin", "ablauf_ausfall")).ergebnis).toMatchObject({ funktion: FKT, funktion_name: "Banc-Funktion (erfunden)", ab_tag: 1, tage: 5 });
    expect((await speichern(H, "chefin", "neue_baustelle")).ergebnis).toMatchObject({ schichten: 6, personen: 3, tage: 2 });
    expect(await speichern(H, "chefin", "ablauf_ausfall", "entwurf", { ...AA, funktion: "gibt_es_nicht" })).toBe("22023");
    expect(await speichern(H, "chefin", "fahrgemeinschaft", "entwurf", { ...FG, woche: "keine-woche" })).toBe("22023");
    expect(await speichern(H, "chefin", "fahrgemeinschaft", "entwurf", { ...FG, szenario: "E" })).toBe("22023");
    expect(await speichern(H, "chefin", "fahrgemeinschaft", "entwurf", { ...FG, datum: "2026-02-31" })).toBe("22023");
    expect(await speichern(H, "chefin", "neue_baustelle", "entwurf", { ...NB, tage: 6 })).toBe("22023");
    expect(await speichern(H, "lohn", "neue_baustelle")).toBe("42501");
  });
});

describe("④ übernehmen", () => {
  it("Rückfrage puis décision + Verlauf, une fois ; annehmen d'hier refuse", async () => {
    const H = helfer(W);
    await H.schalter({ [RG]: "an", [Q6]: "an" });
    for (const art of Object.keys(EIN)) {
      const { id } = await speichern(H, "chefin", art);
      expect(await H.als("chefin", "select public.zwilling_szenario_annehmen($1::uuid) r", [id])).toBe("22023");
      const rf = await ueber(H, "chefin", id, false);
      expect(rf).toMatchObject({ rueckfrage: true, art });
      expect(rf).not.toHaveProperty("stand");
      expect((await H.q("select angenommen_am from public.zwilling_szenario where id = $1", [id]))[0].angenommen_am).toBeNull();
      const ja = await ueber(H, "chefin", id, true);
      expect(ja).toMatchObject({ angenommen: true, art });
      expect(J({ ...ja, id: null })).not.toMatch(NAMEN);
      const v = await H.q("select nachher from public.zwilling_regler_verlauf where art = 'szenario' and ziel = $1", [id]);
      expect(v).toHaveLength(1);
      expect(v[0].nachher).toMatchObject({ titel: "Banc", art });
      expect(await ueber(H, "chefin", id, true)).toBe("22023");
      expect(await ueber(H, "lohn", id, false)).toBe("42501");
    }
    const fg = await speichern(H, "chefin", "fahrgemeinschaft");
    expect(await ueber(H, "chefin", fg.id, true)).toMatchObject({ datum: FG.datum, baustelle: FG.baustelle, stufe: "standard", szenario: "B", signatur: FG.signatur, gruppen: 2 });
    const nb = await speichern(H, "chefin", "neue_baustelle");
    expect(await ueber(H, "chefin", nb.id, true)).toMatchObject({ woche: TAG, personen: 3, tage: 2, stunden_je_tag: 8, schichten: 6 });
  });
});

describe("⑤ base changée, Übung", () => {
  it("plan changé → plan_geaendert ; Zuordnung changée → vertretung_geaendert ; Übung : 0A000", async () => {
    const H = helfer(W);
    await H.schalter({ [RG]: "an", [Q6]: "an" });
    const fg = await speichern(H, "chefin", "fahrgemeinschaft");
    const nb = await speichern(H, "chefin", "neue_baustelle");
    await H.woche({ ...WOCHE, blocks: [{ ...WOCHE.blocks[0], t: ["Baustelle Ost (erfunden)", "Neu", "", "", "", "", ""] }] });
    for (const s of [fg, nb]) expect(await ueber(H, "chefin", s.id, true)).toMatchObject({ angenommen: false, grund: "plan_geaendert" });
    await H.woche(WOCHE);
    const aa = await speichern(H, "chefin", "ablauf_ausfall");
    await H.q("update public.tagesbericht_zuordnungen set gueltig_bis = date '2026-12-31', geaendert_am = clock_timestamp() where funktion_id = $1", [FKT]);
    expect(await ueber(H, "chefin", aa.id, true)).toMatchObject({ angenommen: false, grund: "vertretung_geaendert" });
    for (const s of [fg, nb, aa]) expect((await H.q("select angenommen_am from public.zwilling_szenario where id = $1", [s.id]))[0].angenommen_am).toBeNull();
    for (const art of Object.keys(EIN)) {
      const ub = await speichern(H, "chefin", art, "training");
      expect(await ueber(H, "chefin", ub.id, true)).toBe("0A000");
    }
  });
});

describe("⑥ angewendet", () => {
  it("Fahrgemeinschaft seulement, borné par les groupes, une fois", async () => {
    const H = helfer(W);
    await H.schalter({ [RG]: "an", [Q6]: "an" });
    const ang = (id, ok, f) => H.als("chefin", "select public.zwilling_szenario_angewendet($1::uuid, $2, $3) r", [id, ok, f]);
    const fg = await speichern(H, "chefin", "fahrgemeinschaft");
    expect(await ang(fg.id, 1, 0)).toBe("22023");   // pas encore übernommen
    await ueber(H, "chefin", fg.id, true);
    expect(await ang(fg.id, 3, 0)).toBe("22023");   // plus que de groupes
    expect(await ang(fg.id, 2, 0)).toMatchObject({ angewendet: 2, abgelehnt: 0 });
    expect(await ang(fg.id, 2, 0)).toBe("22023");
    const v = await H.q("select nachher from public.zwilling_regler_verlauf where ziel = $1", [`${fg.id}:angewendet`]);
    expect(v[0].nachher).toMatchObject({ angewendet: 2, abgelehnt: 0, gruppen: 2 });
    const nb = await speichern(H, "chefin", "neue_baustelle");
    await ueber(H, "chefin", nb.id, true);
    expect(await ang(nb.id, 1, 0)).toBe("22023");   // rien n'est appliqué par l'app : la personne enregistre
  });
});

describe("⑦ l'inverse", () => {
  it("les sortes neuves ne s'übernehmen plus ; les scénarios restent ; la migration se repose", async () => {
    const H = helfer(W);
    await H.schalter({ [RG]: "an", [Q6]: "an" });
    const { id } = await speichern(H, "chefin", "neue_baustelle");
    const vorher = (await H.q("select count(*)::int n from public.zwilling_szenario"))[0].n;
    await W.exec(INV);
    expect(await ueber(H, "chefin", id, false)).toBe("22023");
    expect(await speichern(H, "chefin", "neue_baustelle")).toBe("22023");
    expect((await H.q("select count(*)::int n from public.zwilling_szenario"))[0].n).toBe(vorher);
    await W.exec(MIG);
    expect(await ueber(H, "chefin", id, false)).toMatchObject({ rueckfrage: true });
  });
});
