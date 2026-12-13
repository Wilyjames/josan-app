// ============================================================
//  Z1 (13.12.2026) — 20261213100000_zwilling_schliessen, sur l'arbre ENTIER des migrations (PGlite).
//   ① additif : une seule fonction neuve, aucune fonction existante réécrite, ni DELETE ni DROP ; inverse sans effacement
//   ② clé AUS (ou clé du catalogue AUS) : 55000 ; hors bureau : 42501
//   ③ clé AN : le profil que la ligne du modèle nomme peut fermer (via katalog) ; un autre non ; la Vertretung du jour d'un
//      profil absent nommé peut fermer (via vertretung)
//   ④ une étape de classe paie ou geld ne se ferme jamais par le catalogue
//  DONNÉES INVENTÉES (comptes de banc _welt.js) ; aucune donnée de paie lue.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";

const J = (x) => JSON.stringify(x);
const MIGRATION = "20261213100000_zwilling_schliessen.sql";
const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const MIG = lies(`supabase/migrations/${MIGRATION}`);
const INV = lies(`supabase/rollback/${MIGRATION.replace(".sql", "_inverse.sql")}`);
const sub = (k) => KONTEN[k].sub;
const KETTE = "funktion_folge:abwesenheit_ersatz:k1";
let W;

const helfer = (db) => {
  const q = async (sql, p) => (await db.query(sql, p)).rows;
  const als = async (k, sql, p) => {
    await db.exec("begin");
    try {
      await q("select set_config('request.jwt.claims', $1, true)", [J(k === "anon" ? { role: "anon" } : { sub: sub(k), role: "authenticated" })]);
      await db.exec(`set local role ${k === "anon" ? "anon" : "authenticated"}`);
      const r = (await q(sql, p))[0].r;
      await db.exec("commit");
      return r;
    } catch (e) { await db.exec("rollback"); return `${e.code}`; }
  };
  const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
    on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
  const ohne = (k) => q("update public.app_config set value = value - $1 where key = 'read_from'", [k]);
  return { q, als, schalter, ohne };
};
const darf = (H, k, nr = 1) => H.als(k, "select public.zwilling_darf_schliessen($1, $2) r", [KETTE, nr]);

beforeAll(async () => {
  W = await weltAufbauen();
  const H = helfer(W);
  const ketten = [{ id: KETTE, kette: "funktion_folge", kontext: { folge: { modell: { id: "abwesenheit_ersatz" },
    schritte: [{ nr: 1, titel: "Ersatz suchen" }, { nr: 2, titel: "Plan anpassen" }] } } }];
  await H.q("insert into public.app_state (key, value) values ('state:ketten', $1) on conflict (key) do update set value = excluded.value", [J(ketten)]);
}, 600000);
afterAll(async () => { if (W) await W.close(); });

describe("① le fichier", () => {
  it("une seule fonction neuve, aucune réécrite, ni DELETE ni DROP ; inverse sans effacement", () => {
    const code = MIG.split("\n").filter((l) => !l.trim().startsWith("--")).join("\n");
    expect([...code.matchAll(/create or replace function public\.(\w+)/g)].map((m) => m[1])).toEqual(["zwilling_darf_schliessen"]);
    const avant = fs.readdirSync(path.join(process.cwd(), "supabase/migrations")).filter((f) => f < MIGRATION)
      .map((f) => lies(`supabase/migrations/${f}`)).join("\n");
    expect(avant).not.toContain("function public.zwilling_darf_schliessen");
    expect(code).not.toMatch(/\b(delete\s+from|drop\s+(table|function)|alter\s+table|truncate)\b/i);
    expect(INV).not.toMatch(/\b(delete|drop|truncate)\b/i);
  });
});

describe("② ③ ④ le droit de fermer", () => {
  it("clé AUS : 55000 ; clé du catalogue AUS : 55000 ; hors bureau : 42501", async () => {
    const H = helfer(W);
    await H.schalter({ "zwilling:katalog_verteilung_1213": "an" });
    await H.ohne("zwilling:schliessen_katalog_1213");
    expect(await darf(H, "lohn")).toBe("55000");
    await H.schalter({ "zwilling:schliessen_katalog_1213": "an" });
    await H.ohne("zwilling:katalog_verteilung_1213");
    expect(await darf(H, "lohn")).toBe("55000");
    await H.schalter({ "zwilling:katalog_verteilung_1213": "an" });
    for (const k of ["ma", "inaktiv", "ohne", "anon"]) expect(await darf(H, k), k).toBe("42501");
  });
  it("clé AN : le profil nommé par la ligne du modèle ferme ; un autre non ; étape inconnue : 22023", async () => {
    const H = helfer(W);
    await H.schalter({ "zwilling:katalog_verteilung_1213": "an", "zwilling:schliessen_katalog_1213": "an" });
    const zeile = (await H.q(`select public.zwilling_zeile_profile(k.profile) p from public.zwilling_anker a join public.zwilling_katalog k on k.id = a.katalog_id
      where a.art = 'modell' and a.element = 'abwesenheit_ersatz'`))[0].p;
    const drin = zeile.find((p) => p !== "mitarbeiter" && p !== "sakra");
    const draussen = ["qm", "statistiker", "material", "lnb", "teamleiter"].find((p) => !zeile.includes(p));
    expect(drin && draussen).toBeTruthy();
    expect(await darf(H, drin)).toMatchObject({ darf: true, via: "katalog", profil: drin });
    expect(await darf(H, draussen)).toMatchObject({ darf: false, grund: "nicht_im_katalog" });
    expect(await H.als(drin, "select public.zwilling_darf_schliessen('kein_format', 1) r")).toBe("22023");
    expect(await H.als(drin, "select public.zwilling_darf_schliessen($1, 9) r", [KETTE])).toBe("22023");
    expect(await H.als(drin, "select public.zwilling_darf_schliessen('funktion_folge:gibtsnicht:k9', 1) r")).toMatchObject({ darf: false, grund: "unbekannt" });
    // la Vertretung du jour : le profil nommé absent, sa Vertretung = draussen
    await H.q(`insert into public.tagesbericht_fenster (id, profil_id, von, bis, quelle)
      values (gen_random_uuid(), $1, (now() at time zone 'Europe/Berlin')::date - 1, null, 'leitung')`, [sub(drin)]);
    await H.q("insert into public.zwilling_vertretung (profil, vertretung) values ($1, $2) on conflict (profil) do update set vertretung = excluded.vertretung", [drin, draussen]);
    expect(await darf(H, draussen)).toMatchObject({ darf: true, via: "vertretung", profil: drin });
    await H.q("update public.zwilling_vertretung set vertretung = null where profil = $1", [drin]);
    expect(await darf(H, draussen)).toMatchObject({ darf: false });
  });
  it("paie ou geld : jamais par le catalogue", async () => {
    const H = helfer(W);
    await H.schalter({ "zwilling:katalog_verteilung_1213": "an", "zwilling:schliessen_katalog_1213": "an" });
    const zeile = (await H.q(`select public.zwilling_zeile_profile(k.profile) p from public.zwilling_anker a join public.zwilling_katalog k on k.id = a.katalog_id
      where a.art = 'modell' and a.element = 'abwesenheit_ersatz'`))[0].p;
    const drin = zeile.find((p) => p !== "mitarbeiter" && p !== "sakra" && p !== "chefin") || zeile[0];
    await H.q(`delete from public.tagesbericht_fenster where quelle = 'leitung'`);   // banc seulement : l'absence posée plus haut
    // la classe ne vaut que si son empreinte est celle de l'étape du modèle (md5(funktion_id|titel)), comme en prod
    await H.q("insert into public.tagesbericht_funktionen (id, name, position) values ('verwaltung', 'Verwaltung', 1) on conflict do nothing");
    await H.q(`insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values ('abwesenheit_ersatz', 'Abwesenheit · Ersatz', 1, $1)
      on conflict (id) do update set schritte = excluded.schritte`, [J([{ nr: 1, funktion_id: "verwaltung", titel: "Ersatz suchen", frist_werktage: 2 },
      { nr: 2, funktion_id: "verwaltung", titel: "Plan anpassen", frist_werktage: 2 }])]);
    expect(await darf(H, drin, 2)).toMatchObject({ darf: true });   // sans classe : le catalogue donne le droit
    for (const kl of ["paie", "geld"]) {
      await H.q(`insert into public.netz_schutz_klassen (art, element, kategorie, grund, fingerabdruck) values ('schritt', 'abwesenheit_ersatz#2', $1, 'Banc Z1', md5('verwaltung|Plan anpassen'))
        on conflict (art, element) do update set kategorie = excluded.kategorie, fingerabdruck = excluded.fingerabdruck`, [kl]);
      expect(await darf(H, drin, 2)).toMatchObject({ darf: false, grund: "geschuetzt", klasse: kl });
    }
  });
});

describe("⑤ inverse", () => {
  it("ferme la porte", async () => {
    const H = helfer(W);
    await W.exec(INV);
    expect(await darf(H, "lohn")).toBe("42501");
  });
});
