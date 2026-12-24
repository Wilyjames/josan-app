// ============================================================
//  Z1 · ÉTAPE 1 (13.12.2026) — 20261213030000_zwilling_katalog_verteilung, sur l'arbre ENTIER des migrations (PGlite).
//   ① le fichier : additif (aucun DELETE, aucun DROP, aucun ALTER d'une table existante), RLS sur les 4 tables neuves
//   ② le contenu : 1535 lignes, 91 de la propriétaire, 135 rattachements + les signaux par leur règle ; rejouable
//   ③ clé AUS : chaque porte répond 55000 ; aucune lecture directe des tables, aucune aide interne appelable
//   ④ clé AN : seuls les comptes du bureau lisent ; Mitarbeiter, compte inactif, sans profil, anonyme : refus
//   ⑤ réglage : Geschäftsführung (herkunft inhaberin) et Administrator (administrator) seulement ; trace au journal
//   ⑥ Vertretung : titulaire absent (fenêtre d'absence) → la Vertretung reçoit ; sans Vertretung : ohne_vertretung
//   ⑦ Meine Abläufe : l'étape ouverte d'un Ablauf va aux profils de SA ligne du catalogue ; titre seul, aucun montant
//   ⑧ inverse : les portes fermées, les tables et leurs lignes intactes
//  DONNÉES INVENTÉES (comptes de banc _welt.js) ; aucune personne réelle, aucune donnée de paie.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";

const J = (x) => JSON.stringify(x);
const MIGRATION = "20261213030000_zwilling_katalog_verteilung.sql";
const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const MIG = lies(`supabase/migrations/${MIGRATION}`);
const INV = lies(`supabase/rollback/${MIGRATION.replace(".sql", "_inverse.sql")}`);
const CLE = "zwilling:katalog_verteilung_1213";
const sub = (k) => KONTEN[k].sub;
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

beforeAll(async () => { W = await weltAufbauen(); }, 600000);
afterAll(async () => { if (W) await W.close(); });

describe("① ② le fichier et son contenu", () => {
  it("additif : ni DELETE, ni DROP, ni ALTER d'une table existante ; RLS sur les quatre tables", () => {
    const code = MIG.split("\n").filter((l) => !l.trim().startsWith("--")).join("\n").replace(/\$katalog\$[\s\S]*?\$katalog\$|\$anker\$[\s\S]*?\$anker\$/g, "");
    expect(code).not.toMatch(/\bdelete\s+from\b/i);
    expect(code).not.toMatch(/\bdrop\s+(table|function|policy|column)\b/i);
    expect([...code.matchAll(/alter table ([\w.]+)/gi)].map((m) => m[1]).every((t) => /^public\.zwilling_/.test(t))).toBe(true);
    for (const t of ["zwilling_katalog", "zwilling_vertretung", "zwilling_anker", "zwilling_katalog_verlauf"]) expect(code).toContain(`alter table public.${t} enable row level security`);
    expect(INV).not.toMatch(/\b(delete|drop|truncate)\b/i);
  });
  it("1539 lignes (1535 et les quatre de 20261224013200 ; 91 de la propriétaire), les rattachements, les signaux par leur règle ; rejouable", async () => {
    const H = helfer(W);
    const z = async () => (await H.q("select count(*)::int n, count(*) filter (where herkunft = 'inhaberin')::int i from public.zwilling_katalog"))[0];
    expect(await z()).toEqual({ n: 1539, i: 91 });
    const a = Object.fromEntries((await H.q("select art, count(*)::int n from public.zwilling_anker group by 1")).map((r) => [r.art, r.n]));
    expect(a).toMatchObject({ regel: 48, modell: 53, kette: 36 });
    const sig = (await H.q("select count(*)::int n from public.tagesbericht_signale s join public.zwilling_anker r on r.art = 'regel' and r.element = s.typ"))[0].n;
    expect(a.signal || 0).toBe(sig);
    await W.exec(MIG);
    expect(await z()).toEqual({ n: 1539, i: 91 });
  });
});

describe("③ ④ clé et droits", () => {
  it("clé AUS : 55000 partout", async () => {
    const H = helfer(W);
    await H.ohne(CLE);
    for (const f of ["zwilling_katalog_stand()", "zwilling_katalog_lesen()", "zwilling_meine_ablaeufe()", "zwilling_verteilung('75626bf8d8')"]) {
      expect(await H.als("chefin", `select public.${f} r`)).toBe("55000");
    }
  });
  it("aucune lecture directe, aucune aide interne", async () => {
    const H = helfer(W);
    await H.schalter({ [CLE]: "an" });
    expect(await H.als("chefin", "select count(*) r from public.zwilling_katalog")).toBe("42501");
    expect(await H.als("chefin", "select count(*) r from public.zwilling_vertretung")).toBe("42501");
    expect(await H.als("chefin", "select public.zwilling_konto_profile(auth.uid()) r")).toBe("42501");
    expect(await H.als("chefin", "select public.zwilling_profil_abwesend('lohn', current_date) r")).toBe("42501");
  });
  it("clé AN : les 15 profils du bureau lisent ; Mitarbeiter, inactif, sans profil, anonyme : refus", async () => {
    const H = helfer(W);
    await H.schalter({ [CLE]: "an" });
    for (const p of ["master", "chefin", "teamleiter", "einsatzleiter", "unterkunft", "fahrgemeinschaft", "statistiker", "projektmanager", "lohn", "kraftstoff", "fuhrpark", "verwaltung", "material", "lnb", "qm"]) {
      const r = await H.als(p, "select public.zwilling_katalog_stand() r");
      expect(typeof r, p).toBe("object");
      expect(r.zeilen.length).toBeGreaterThan(30);
    }
    for (const k of ["ma", "inaktiv", "ohne"]) expect(await H.als(k, "select public.zwilling_katalog_stand() r"), k).toBe("42501");
    expect(await H.als("anon", "select public.zwilling_katalog_stand() r")).toBe("42501");
  });
});

describe("⑤ ⑥ réglage et Vertretung", () => {
  it("seules la Geschäftsführung et l'Administrator règlent ; chaque changement au journal", async () => {
    const H = helfer(W);
    await W.exec(lies("supabase/migrations/20261213110500_zwilling_ausfall.sql"));   // ② a rejoué 030000 : la version d'aujourd'hui (audit A) revient, comme dans l'arbre
    await H.schalter({ [CLE]: "an" });
    expect(await H.als("lohn", "select public.zwilling_katalog_setzen('75626bf8d8', array['lohn'], null) r")).toBe("42501");
    expect(await H.als("qm", "select public.zwilling_vertretung_setzen('lohn', 'qm') r")).toBe("42501");
    expect(await H.als("chefin", "select public.zwilling_katalog_setzen('75626bf8d8', array['einsatzleiter','lohn'], 'Banc') r")).toMatchObject({ herkunft: "inhaberin", v: ["einsatzleiter", "lohn"] });
    // correctif 13.12 (audit A, migration 20261213110000) : une ligne choisie par la propriétaire ne se règle que par elle
    expect(await H.als("master", "select public.zwilling_katalog_setzen('75626bf8d8', array['cockpit'], null) r")).toBe("42501");
    expect(await H.als("chefin", "select public.zwilling_katalog_setzen('75626bf8d8', array['cockpit'], null) r")).toMatchObject({ herkunft: "inhaberin", v: ["cockpit"] });
    const vorschlag = (await H.q("select id, profile from public.zwilling_katalog where herkunft = 'vorschlag' order by id limit 1"))[0];
    expect(await H.als("master", "select public.zwilling_katalog_setzen($1, $2, null) r", [vorschlag.id, vorschlag.profile])).toMatchObject({ herkunft: "administrator" });
    expect(await H.als("chefin", "select public.zwilling_katalog_setzen('75626bf8d8', array['gibtsnicht'], null) r")).toBe("22023");
    expect(await H.als("chefin", "select public.zwilling_katalog_setzen('ffffffffff', array['lohn'], null) r")).toBe("22023");
    const l = await H.als("chefin", "select public.zwilling_katalog_lesen() r");
    expect(l.darf_regeln).toBe(true);
    expect(l.zeilen.length).toBe(1539);
    expect(l.verlauf.slice(0, 2).map((h) => h.von_profil)).toEqual(["master", "chefin"]);
    expect((await H.als("lohn", "select public.zwilling_katalog_lesen() r")).darf_regeln).toBe(false);
  });
  it("titulaire absent → la Vertretung reçoit ; sans Vertretung : ohne_vertretung ; retrait = null, jamais effacé", async () => {
    const H = helfer(W);
    await H.schalter({ [CLE]: "an" });
    await H.q(`insert into public.tagesbericht_fenster (id, profil_id, von, bis, quelle)
      values (gen_random_uuid(), $1, (now() at time zone 'Europe/Berlin')::date - 1, null, 'leitung')`, [sub("fuhrpark")]);
    const id = (await H.q("select id from public.zwilling_katalog where profile = '{fuhrpark}' limit 1"))[0].id;
    const ohneV = await H.als("chefin", "select public.zwilling_verteilung($1) r", [id]);
    expect(ohneV.empfang[0]).toMatchObject({ profil: "fuhrpark", abwesend: true, ohne_vertretung: true, vertretung: null });
    expect(await H.als("chefin", "select public.zwilling_vertretung_setzen('fuhrpark', 'einsatzleiter') r")).toMatchObject({ vertretung: "einsatzleiter" });
    const mitV = await H.als("chefin", "select public.zwilling_verteilung($1) r", [id]);
    expect(mitV.empfang[0].vertretung).toMatchObject({ profil: "einsatzleiter", konten: [sub("einsatzleiter")] });
    expect((await H.als("einsatzleiter", "select public.zwilling_katalog_stand() r")).vertreten).toEqual([{ profil: "fuhrpark", durch: "einsatzleiter" }]);
    expect((await H.als("lohn", "select public.zwilling_katalog_stand() r")).vertreten).toEqual([]);
    expect(await H.als("chefin", "select public.zwilling_vertretung_setzen('fuhrpark', null) r")).toMatchObject({ vertretung: null });
    expect((await H.q("select count(*)::int n from public.zwilling_vertretung where profil = 'fuhrpark' and vertretung is null"))[0].n).toBe(1);
  });
});

describe("⑦ Meine Abläufe", () => {
  it("l'étape ouverte va aux profils de la ligne du modèle ; titre seul", async () => {
    const H = helfer(W);
    await H.schalter({ [CLE]: "an" });
    const zeile = (await H.q("select k.profile from public.zwilling_anker a join public.zwilling_katalog k on k.id = a.katalog_id where a.art = 'modell' and a.element = 'abwesenheit_ersatz'"))[0].profile;
    expect(zeile.length).toBeGreaterThan(0);
    const ketten = [{ id: "funktion_folge:abwesenheit_ersatz:k1", kette: "funktion_folge",
      kontext: { folge: { modell: { id: "abwesenheit_ersatz" }, schritte: [{ nr: 1, titel: "Ersatz suchen" }, { nr: 2, titel: "Plan anpassen" }] } } }];
    const todos = { todos: [{ id: "kette:funktion_folge:abwesenheit_ersatz:k1:folge_1", status: "offen", deadline: "2026-12-15T10:00" },
      { id: "kette:funktion_folge:abwesenheit_ersatz:k1:folge_2", status: "erledigt" }] };
    await H.q("insert into public.app_state (key, value) values ('state:ketten', $1) on conflict (key) do update set value = excluded.value", [J(ketten)]);
    await H.q("insert into public.app_state (key, value) values ('state:koordination', $1) on conflict (key) do update set value = excluded.value", [J(todos)]);
    const p = zeile.find((x) => x !== "cockpit" && x !== "mitarbeiter" && x !== "sakra") || "chefin";
    const r = await H.als(p, "select public.zwilling_meine_ablaeufe() r");
    expect(r.gelesen).toBe(true);
    expect(r.schritte).toHaveLength(1);
    expect(r.schritte[0]).toMatchObject({ nr: 1, anzahl: 2, titel: "Ersatz suchen", frist: "2026-12-15", via: "katalog", profil: p });
    expect(Object.keys(r.schritte[0]).sort()).toEqual(["ablauf_id", "anzahl", "aufgabe_id", "frist", "funktion", "kette_id", "name", "nr", "profil", "titel", "vertretung", "via"].sort());
    const fremd = ["master", "teamleiter", "qm", "statistiker"].find((x) => !zeile.includes(x) && !zeile.includes("cockpit"));
    if (fremd) expect((await H.als(fremd, "select public.zwilling_meine_ablaeufe() r")).schritte).toEqual([]);
  });
});

describe("⑧ inverse", () => {
  it("ferme les portes, garde les tables et leurs lignes", async () => {
    const H = helfer(W);
    await W.exec(INV);
    expect(await H.als("chefin", "select public.zwilling_katalog_stand() r")).toBe("42501");
    expect((await H.q("select count(*)::int n from public.zwilling_katalog"))[0].n).toBe(1539);
    expect((await H.q("select count(*)::int n from public.zwilling_katalog_verlauf"))[0].n).toBeGreaterThan(0);
  });
});
