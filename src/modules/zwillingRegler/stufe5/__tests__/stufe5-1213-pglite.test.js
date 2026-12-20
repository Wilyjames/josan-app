// ============================================================
//  Z1 · A5 (13.12.2026) — 20261213775000_zwilling_stufe5, sur l'arbre ENTIER des migrations (PGlite).
//   ① le fichier : additif, RLS sur les deux tables, classes, inverse sans effacement
//   ② clé AUS : plafond 4 et « Stufe 5 gibt es noch nicht » (0A000) comme hier ; portes neuves 55000 ; la mesure ne touche à rien
//   ③ refus : hors seuil (23514), niveau 4 pas tenu (23514), sans historique (23P01, la règle du niveau 4), pas la
//      Geschäftsführung (42501), bornes invalides (22023) ; paie et Geld : jamais
//   ④ ajustement au moment de la mesure : médiane des 28 jours, DANS les bornes seulement, une fois par jour, journal
//      (von_profil « zwilling », avant / après / pourquoi)
//   ⑤ défaire d'un geste : valeur d'avant rendue, journal, 7 jours tranquilles ; une seule fois
//   ⑥ ligne eig = true : seulement si la Geschäftsführung a posé le niveau 5 elle-même ; redescendre éteint le niveau 5
//   ⑦ inverse : plafond 4, 0A000, lignes intactes
//  DONNÉES INVENTÉES (comptes de banc _welt.js) ; aucune personne réelle, aucune donnée de paie.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../../__tests__/m2-s-droits/_welt.js";

const J = (x) => JSON.stringify(x);
const MIGRATION = "20261213775000_zwilling_stufe5.sql";
const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const MIG = lies(`supabase/migrations/${MIGRATION}`);
const INV = lies(`supabase/rollback/${MIGRATION.replace(".sql", "_inverse.sql")}`);
const REGLER = "zwilling:regler_1213";
const CLE = "zwilling:stufe5_1213";
const AUFGABE = "d7cfba763f";   // « Aufgabe überfällig » (ancre regel aufgabe_ueberfaellig) → relance aufgabe_eskalation, stunden
const NACHWEIS = "32071d350b";  // « Nachweis läuft ab » (eig = true) → vorwarnung nachweis, tage
const sub = (k) => KONTEN[k].sub;
let W;

const helfer = (db) => {
  const q = async (sql, p) => (await db.query(sql, p)).rows;
  const als = async (k, sql, p) => {
    await db.exec("begin");
    try {
      if (k === "service") await db.exec("set local role service_role");
      else {
        await q("select set_config('request.jwt.claims', $1, true)", [J(k === "anon" ? { role: "anon" } : { sub: sub(k), role: "authenticated" })]);
        await db.exec(`set local role ${k === "anon" ? "anon" : "authenticated"}`);
      }
      const r = (await q(sql, p))[0].r;
      await db.exec("commit");
      return r;
    } catch (e) { await db.exec("rollback"); return `${e.code}`; }
  };
  const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
    on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
  const ohne = (k) => q("update public.app_config set value = value - $1 where key = 'read_from'", [k]);
  const messen = (id, n = 1, e = "ausgefuehrt") => als("service", `select (select count(*) from (select public.zwilling_autonomie_messen($1, $2) from generate_series(1, ${n})) x) r`, [id, e]);
  const setzen = (k, id, st) => als(k, "select public.zwilling_autonomie_setzen($1, $2, 'Banc') r", [id, st]);
  const s5 = (k, id, min, max) => als(k, "select public.zwilling_stufe5_setzen($1, $2, $3, 'Banc') r", [id, min, max]);
  const frist = async (art, el) => (await q("select wert::float8 w, einheit, herkunft, aktiv from public.zwilling_frist where art = $1 and element = $2 and portee = 'firma'", [art, el]))[0] || null;
  const neuTag = (id) => q("update public.zwilling_stufe5 set geprueft_am = now() - interval '2 days' where katalog_id = $1", [id]);
  return { q, als, schalter, ohne, messen, setzen, s5, frist, neuTag };
};

/** Cinq faits « Aufgabe überfällig » clos dans les 28 jours, durées en heures. */
async function fakten(H, praefix, regel, stunden) {
  let i = 0;
  for (const h of stunden) {
    i += 1;
    await H.q(`insert into public.zwilling_fakten (id, quelle, herkunft, regel, titel, offen, erste_am, letzte_am, geschlossen_am)
      values ($1, 'kompass', 'banc_s5', $2, 'Banc', false, now() - interval '3 days', now() - interval '3 days' + make_interval(secs => $3::float8 * 3600), now() - interval '3 days' + make_interval(secs => $3::float8 * 3600))`,
      [`banc_s5:${praefix}:${i}`, regel, h]);
  }
}

beforeAll(async () => { W = await weltAufbauen(); }, 600000);
afterAll(async () => { if (W) await W.close(); });

describe("① le fichier", () => {
  it("additif, RLS, classes, inverse sans effacement, aucune paie lue", async () => {
    const code = MIG.split("\n").filter((l) => !l.trim().startsWith("--")).join("\n");
    expect(code).not.toMatch(/\bdelete\s+from\b/i);
    expect(code).not.toMatch(/\b(drop|truncate)\s+(table|function|policy|column)?/i);
    expect([...code.matchAll(/alter table ([\w.]+)/gi)].map((m) => m[1]).every((t) => /^public\.zwilling_stufe5/.test(t))).toBe(true);
    for (const t of ["zwilling_stufe5", "zwilling_stufe5_anpassung"]) expect(code).toContain(`alter table public.${t} enable row level security`);
    expect(code).not.toMatch(/public\.lohn|lohnsaetze|kvs:/i);
    expect(INV).not.toMatch(/\b(delete|drop|truncate)\b/i);
    const H = helfer(W);
    expect((await H.q("select count(*)::int n from public.tabellen_klassen where tabelle in ('zwilling_stufe5', 'zwilling_stufe5_anpassung')"))[0].n).toBe(2);
    const f = await H.q(`select p.proname, p.prosecdef, p.proconfig::text cfg, has_function_privilege('anon', p.oid, 'execute') anon
      from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname like 'zwilling_stufe5%'`);
    expect(f.length).toBe(9);   // Z1 (14.12) : + zwilling_stufe5_tx de 20261214110000 (la clé une fois par instruction) — vérifiée elle aussi ci-dessous
    for (const x of f) expect([x.proname, x.prosecdef, x.cfg, x.anon]).toEqual([x.proname, true, '{"search_path=\\"\\""}', false]);
    for (const t of ["zwilling_stufe5", "zwilling_stufe5_anpassung"]) {
      expect(await H.als("chefin", `select count(*) r from public.${t}`)).toBe("42501");
    }
  });
});

describe("② clé AUS : l'app d'hier", () => {
  it("plafond 4, 0A000, portes 55000, la mesure ne change rien", async () => {
    const H = helfer(W);
    await H.schalter({ [REGLER]: "an" });
    await H.ohne(CLE);
    expect(await H.als("service", "select public.zwilling_autonomie_grenze($1) r", [AUFGABE])).toBe(4);
    expect(await H.setzen("chefin", AUFGABE, 5)).toBe("0A000");
    expect(await H.s5("chefin", AUFGABE, 12, 20)).toBe("55000");
    expect(await H.als("chefin", "select public.zwilling_stufe5_lesen() r")).toBe("55000");
    expect(await H.als("chefin", "select public.zwilling_stufe5_rueckgaengig(1) r")).toBe("55000");
    const vor = (await H.q("select count(*)::int n from public.zwilling_regler_verlauf"))[0].n;
    await H.messen(AUFGABE, 2);
    expect((await H.q("select count(*)::int n from public.zwilling_regler_verlauf"))[0].n).toBe(vor);
    expect(await H.als("service", "select public.zwilling_stufe5_anpassen($1) r", [AUFGABE])).toBe(null);
    await H.q("delete from public.zwilling_autonomie_messung where katalog_id = $1", [AUFGABE]);   // banc : remettre l'historique à zéro
  });
});

describe("③ les refus", () => {
  it("hors seuil, niveau 4 pas tenu, sans historique, pas la Geschäftsführung, bornes invalides", async () => {
    const H = helfer(W);
    await H.schalter({ [REGLER]: "an", [CLE]: "an" });
    const ids = (await H.q(`select (select id from public.zwilling_katalog where art = 'aktion' and modul <> 'lohn' and domaene <> 'geld' and id not in (select katalog_id from public.zwilling_anker) limit 1) a,
      (select id from public.zwilling_katalog where modul = 'lohn' limit 1) l, (select id from public.zwilling_katalog where domaene = 'geld' limit 1) g`))[0];
    expect(await H.als("service", "select public.zwilling_autonomie_grenze($1) r", [AUFGABE])).toBe(5);
    expect(await H.als("service", "select public.zwilling_autonomie_grenze($1) r", [ids.a])).toBe(4);
    expect(await H.als("service", "select public.zwilling_autonomie_grenze($1) r", [ids.l])).toBe(1);
    for (const id of [ids.a, ids.l, ids.g]) {
      expect(await H.s5("chefin", id, 1, 10)).toBe("23514");   // aucune Schwelle : jamais de niveau 5
      expect(await H.setzen("chefin", id, 5)).toBe("23514");   // par la porte d'hier aussi
    }
    expect(await H.s5("master", AUFGABE, 12, 20)).toBe("42501");
    expect(await H.s5("lohn", AUFGABE, 12, 20)).toBe("42501");
    expect(await H.s5("chefin", AUFGABE, 12, 20)).toBe("23514");   // niveau 2 : le 4 n'est pas tenu
    await H.messen(AUFGABE, 30);
    expect(await H.setzen("chefin", AUFGABE, 3)).toMatchObject({ stufe: 3 });
    expect(await H.setzen("chefin", AUFGABE, 4)).toMatchObject({ stufe: 4 });
    await H.q("update public.zwilling_autonomie_messung set am = now() - interval '40 days' where katalog_id = $1", [AUFGABE]);
    expect(await H.s5("chefin", AUFGABE, 12, 20)).toBe("23P01");   // niveau 4 tenu, mais plus d'historique mesuré
    await H.q("update public.zwilling_autonomie_messung set am = now() - interval '1 day' where katalog_id = $1", [AUFGABE]);
    for (const [a, b] of [[0, 10], [20, 12], [1, 721], [1.5, 10]]) expect(await H.s5("chefin", AUFGABE, a, b)).toBe("22023");
    expect(await H.setzen("chefin", AUFGABE, 5)).toBe("22023");   // « Für Stufe 5 zuerst die Grenzen festlegen »
    expect(await H.q("select count(*)::int n from public.zwilling_stufe5")).toEqual([{ n: 0 }]);
  });
});

describe("④ l'ajustement, dans les bornes seulement", () => {
  it("médiane des 28 jours, bornée, journal, une fois par jour", async () => {
    const H = helfer(W);
    await H.schalter({ [REGLER]: "an", [CLE]: "an" });
    const r = await H.s5("chefin", AUFGABE, 16, 20);
    expect(r).toMatchObject({ stufe: 5, vorher: 4, min: 16, max: 20, einheit: "stunden" });
    expect(await H.als("service", "select public.zwilling_autonomie_darf($1, 4) r", [AUFGABE])).toBe(true);
    // trop peu de cas : rien ne change
    await fakten(H, "a", "aufgabe_ueberfaellig", [10, 12]);
    await H.messen(AUFGABE);
    expect(await H.frist("relance", "aufgabe_eskalation")).toBe(null);
    expect((await H.q("select geprueft ->> 'grund' g from public.zwilling_stufe5 where katalog_id = $1", [AUFGABE]))[0].g).toBe("zu_wenig_daten");
    // cinq cas, médiane 13,x h → 14 proposé ; borne basse 16 → 16
    await fakten(H, "b", "aufgabe_ueberfaellig", [13.5, 40, 50]);
    await H.neuTag(AUFGABE);
    await H.messen(AUFGABE);
    expect(await H.frist("relance", "aufgabe_eskalation")).toEqual({ w: 16, einheit: "stunden", herkunft: "abgeleitet", aktiv: true });
    const v = (await H.q("select vorher, nachher, grund, von, von_profil from public.zwilling_regler_verlauf where von_profil = 'zwilling' order by id desc limit 1"))[0];
    expect(v).toMatchObject({ vorher: { wert: 24, einheit: "stunden" }, nachher: { wert: 16, einheit: "stunden" }, von: null, von_profil: "zwilling" });
    expect(v.grund).toMatch(/^Zwilling, Stufe 5: Median der letzten 4 Wochen 13,5 Stunden \(5 Fälle\), begrenzt auf 16–20$/);
    // même jour : pas de second ajustement
    await H.q("update public.zwilling_stufe5 set minimum = 12 where katalog_id = $1", [AUFGABE]);
    await H.messen(AUFGABE);
    expect((await H.frist("relance", "aufgabe_eskalation")).w).toBe(16);
    // le lendemain, bornes 12–20 : 14, dans les bornes
    await H.neuTag(AUFGABE);
    await H.messen(AUFGABE);
    expect((await H.frist("relance", "aufgabe_eskalation")).w).toBe(14);
    // médiane au-dessus du maximum : le maximum, jamais plus
    await fakten(H, "c", "aufgabe_ueberfaellig", [60, 70, 80, 90, 100, 110]);
    await H.neuTag(AUFGABE);
    await H.messen(AUFGABE);
    expect((await H.frist("relance", "aufgabe_eskalation")).w).toBe(20);
    const a = await H.q("select vorher ->> 'wert' v, nachher::float8 n from public.zwilling_stufe5_anpassung where katalog_id = $1 order by id", [AUFGABE]);
    expect(a).toEqual([{ v: null, n: 16 }, { v: "16", n: 14 }, { v: "14", n: 20 }]);
    const l = await H.als("lohn", "select public.zwilling_stufe5_lesen() r");
    const z = l.zeilen.find((x) => x.id === AUFGABE);
    expect(z).toMatchObject({ stufe: 5, wert: 20, schwelle: { art: "relance", element: "aufgabe_eskalation", einheit: "stunden" }, grenzen: { min: 12, max: 20, aktiv: true }, letzte: { vorher: 14, nachher: 20 } });
    expect(l).toMatchObject({ darf_setzen: false, darf_zurueck: false });
    expect(l.zeilen.map((x) => x.id).sort()).toEqual(["32071d350b", "816767e15f", "d7cfba763f"]);
  });
});

describe("⑤ défaire d'un geste", () => {
  it("valeur d'avant, journal, 7 jours tranquilles, une seule fois", async () => {
    const H = helfer(W);
    await H.schalter({ [REGLER]: "an", [CLE]: "an" });
    const [{ id }] = await H.q("select max(id)::int id from public.zwilling_stufe5_anpassung where katalog_id = $1", [AUFGABE]);
    const [{ alt }] = await H.q("select min(id)::int alt from public.zwilling_stufe5_anpassung where katalog_id = $1", [AUFGABE]);
    expect(await H.als("lohn", "select public.zwilling_stufe5_rueckgaengig($1) r", [id])).toBe("42501");
    expect(await H.als("chefin", "select public.zwilling_stufe5_rueckgaengig($1) r", [alt])).toBe("22023");   // pas la dernière
    expect(await H.als("master", "select public.zwilling_stufe5_rueckgaengig($1, 'Zu lang') r", [id])).toMatchObject({ zurueck: true, wert: 14 });
    expect((await H.frist("relance", "aufgabe_eskalation")).w).toBe(14);
    const v = (await H.q("select vorher, nachher, grund, von_profil from public.zwilling_regler_verlauf order by id desc limit 1"))[0];
    expect(v).toMatchObject({ vorher: { wert: 20 }, nachher: { wert: 14 }, grund: "Anpassung des Zwillings zurückgenommen: Zu lang", von_profil: "master" });
    expect(await H.als("chefin", "select public.zwilling_stufe5_rueckgaengig($1) r", [id])).toBe("22023");   // une seule fois
    await H.neuTag(AUFGABE);
    await H.messen(AUFGABE);
    expect((await H.frist("relance", "aufgabe_eskalation")).w).toBe(14);   // 7 jours tranquilles
    expect(await H.als("service", "select public.zwilling_stufe5_anpassen($1) ->> 'grund' r", [AUFGABE])).toBe("gesperrt");
    // la toute première anpassung défaite : la Frist redevient absente (aktiv = false), jamais effacée
    await H.q("update public.zwilling_stufe5 set gesperrt_bis = null where katalog_id = $1", [AUFGABE]);
    const [{ zwei }] = await H.q("select id::int zwei from public.zwilling_stufe5_anpassung where katalog_id = $1 order by id offset 1 limit 1", [AUFGABE]);
    expect(await H.als("chefin", "select public.zwilling_stufe5_rueckgaengig($1) r", [zwei])).toMatchObject({ zurueck: true, wert: 16 });
    expect(await H.als("chefin", "select public.zwilling_stufe5_rueckgaengig($1) r", [alt])).toMatchObject({ zurueck: true, wert: null });
    expect(await H.frist("relance", "aufgabe_eskalation")).toMatchObject({ w: 16, aktiv: false });
  });
});

describe("⑥ ligne eig = true, redescendre", () => {
  it("la Geschäftsführung seule ; sinon rien ; sous 5 : éteint", async () => {
    const H = helfer(W);
    await H.schalter({ [REGLER]: "an", [CLE]: "an" });
    expect((await H.q("select herkunft from public.zwilling_katalog where id = $1", [NACHWEIS]))[0].herkunft).toBe("inhaberin");
    await H.messen(NACHWEIS, 30);
    await H.setzen("chefin", NACHWEIS, 3);
    await H.setzen("chefin", NACHWEIS, 4);
    expect(await H.s5("chefin", NACHWEIS, 2, 10)).toMatchObject({ stufe: 5, einheit: "tage" });
    for (let i = 1; i <= 5; i++) {
      await H.q(`insert into public.zwilling_fakten (id, quelle, herkunft, regel, titel, offen, erste_am, letzte_am, geschlossen_am)
        values ($1, 'kompass', 'banc_s5', 'nachweis_laeuft_ab', 'Banc', false, now() - interval '20 days', now() - interval '15 days', now() - interval '20 days' + make_interval(days => $2))`, [`banc_s5:n:${i}`, i + 1]);
    }
    // posé par quelqu'un d'autre que la Geschäftsführung (impossible par les portes ; banc) : rien
    await H.q("update public.zwilling_stufe5 set gesetzt_von = $2 where katalog_id = $1", [NACHWEIS, sub("master")]);
    await H.neuTag(NACHWEIS);
    expect(await H.als("service", "select public.zwilling_stufe5_anpassen($1) ->> 'grund' r", [NACHWEIS])).toBe("nicht_erlaubt");
    expect(await H.frist("vorwarnung", "nachweis")).toBe(null);
    await H.q("update public.zwilling_stufe5 set gesetzt_von = $2 where katalog_id = $1", [NACHWEIS, sub("chefin")]);
    await H.neuTag(NACHWEIS);
    await H.messen(NACHWEIS);
    expect(await H.frist("vorwarnung", "nachweis")).toMatchObject({ w: 4, einheit: "tage" });   // médiane 4 jours
    // le catalogue n'a pas bougé
    expect((await H.q("select herkunft, geaendert_am from public.zwilling_katalog where id = $1", [NACHWEIS]))[0]).toMatchObject({ herkunft: "inhaberin" });
    expect(await H.setzen("chefin", NACHWEIS, 4)).toMatchObject({ stufe: 4, vorher: 5 });
    expect((await H.q("select aktiv from public.zwilling_stufe5 where katalog_id = $1", [NACHWEIS]))[0].aktiv).toBe(false);
    await H.neuTag(NACHWEIS);
    expect(await H.als("service", "select public.zwilling_stufe5_anpassen($1) r", [NACHWEIS])).toBe(null);
  });
});

describe("⑦ l'inverse", () => {
  it("plafond 4, 0A000, lignes intactes", async () => {
    const H = helfer(W);
    const vor = (await H.q("select (select count(*) from public.zwilling_stufe5)::int a, (select count(*) from public.zwilling_stufe5_anpassung)::int b"))[0];
    await W.exec(INV);
    await H.schalter({ [REGLER]: "an", [CLE]: "an" });
    expect(await H.als("service", "select public.zwilling_autonomie_grenze($1) r", [AUFGABE])).toBe(4);
    expect(await H.als("service", "select public.zwilling_autonomie_stufe($1) r", [AUFGABE])).toBe(4);
    expect(await H.setzen("chefin", AUFGABE, 5)).toBe("0A000");
    expect(await H.als("chefin", "select public.zwilling_stufe5_lesen() r")).toBe("42501");
    expect((await H.q("select (select count(*) from public.zwilling_stufe5)::int a, (select count(*) from public.zwilling_stufe5_anpassung)::int b"))[0]).toEqual(vor);
    await W.exec(INV);   // rejouable
  });
});
