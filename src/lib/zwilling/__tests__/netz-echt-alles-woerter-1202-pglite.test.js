// ============================================================
//  NETZ — 000530 « Wörter » (M9, 02.12, point E1 de M3) : la double sûreté de la paie sous la décision « tous les Abläufe »
//  (clé netz:echt_alles_1202 AN). Un élément classé « frei » par la Leitung (netz_schutz_einstufen) dont le texte porte un mot
//  de paie reste ≤ 1. 000530 redéfinit netz_echt_alles_lohnwort SEULE.
//  Monde de la matrice RLS (droits de PRODUCTION, toutes les migrations) ; le monde « avant » est le même SANS 000530.
//   ① chaque cas E1, classé « frei » (Ablauf, étape, signal), en nom d'Ablauf, en étape, en signal ⇒ ≤ 1 (paie) ; jumeau = serveur ;
//      ROUGE sans 000530 : les mêmes à 3 ;
//   ② « Zuschlag so erteilen », « Zuschlag So », « Zuschlag erteilt », « Zuschlag Angebot », « Zuschlag Sanierung » … classés
//      « frei » ⇒ 3 (« so » : 1 sans 000530) ;
//   ③ ⑯ le modèle prod (275 × 4) sous la décision : 0 différence avec le monde sans 000530 ;
//   ④ AUS (clé retirée) : tous les cas et le modèle prod À L'OCTET du monde sans 000530 ;
//   ⑤ objet : SECURITY DEFINER, search_path '', service_role seul, droits = ceux de 000520 ; inverse : 55000 sous la clé,
//      puis le corps de 000520 à l'octet, mêmes droits.
//  DONNÉES INVENTÉES (libellés seulement, aucun nom de personne, aucune donnée de paie).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";
import { stufeVon, einstellungVon } from "../reglerSimulation.js";

const MIG = "20261202000530_netz_echt_alles_woerter.sql";
const lies = (d, f) => fs.readFileSync(path.join(process.cwd(), "supabase", d, f), "utf8");
const INV = lies("rollback", "20261202000530_netz_echt_alles_woerter_inverse.sql");
const korpus = (text, name) => {
  const i = text.indexOf(`create or replace function public.${name}(`);
  const a = text.indexOf("as $$", i) + "as $$".length;
  return text.slice(a, text.indexOf("$$;", a));
};
const VW = KONTEN.teamleiter.sub;
const VT = KONTEN.unterkunft.sub;
const J = (x) => JSON.stringify(x);
const ohneZeit = (x) => JSON.parse(J(x), (k, v) => (["geaendert_am", "angewendet_am"].includes(k) ? "<zeit>" : v));
const CLE = "netz:echt_alles_1202";
const PROD = JSON.parse(fs.readFileSync(path.join(process.cwd(), "src/lib/zwilling/__tests__/fixtures/ablaeufe-prod-20261128-schutz.json"), "utf8")).ablaeufe;
const ELEMENTE = PROD.flatMap((a) => [{ a: a.id, n: null }, ...a.schritte.map((s, i) => ({ a: a.id, n: s.nr ?? i + 1 }))]);

// E1 (1)(3) : manqués par 000520 (à 3 sans 000530), paie avec 000530
const E1 = ["Zuschlag für Wochenendarbeit", "Zuschlag: Samstag", "Samstag-Zuschlag", "Zuschläge der Kolonne", "Zuschlag / Nachtarbeit",
  "Zuschlag für die Nachtschicht", "Schicht: Zuschlag", "Zuschlag Erschwernis", "Höhen-Zuschlag Gerüst", "Zuschlag Schmutz", "Zuschlag Spätschicht",
  "Leiharbeiter Zuschlag", "Zuschlag Gesellen", "Zuschläge Azubis", "Team-Zuschlag", "Zuschlag für das Personal", "Zuschlag Mitarbeiter",
  "Zuschlag_Leiharbeiter", "Zuschlag:Team", "Zuschlag/Kolonne",
  "Std. Personal", "Personal Std", "Std-Zettel", "Std.-Nachweis", "Std erfassen", "Zettel Std.", "Stunden Personal", "Personalstunden",
  "Kolonnenstunden", "Stunden Leiharbeiter", "Leiharbeiter: Stunden"];
// déjà paie avec 000520, et toujours (E1 (2) « sa » accolé gardé ; (4) « Monteur einplanen 8 Std. » reste à 1)
const SCHON = ["Zuschlag Sonntag", "Zuschlag Sonntags", "Zuschlag Sa", "Sa-Zuschlag", "Zuschlag MA", "Monteur einplanen 8 Std.",
  "Zuschläge bei Dauernachtarbeit", "Dauernachtarbeit-Zuschläge"];   // r2 (1) : « nachtarbeit » n'importe où (règle de 000520, perdue en v1)
// r2 (3) : faux positifs retirés — classés « frei » ⇒ 3 avec 000530 (sans 000530, certains étaient pris : pas d'attente là)
const R2FREI = ["Zuschlag Schichtdicke", "Zuschlag Teamraum", "Zuschlag Personalaufzug", "Std. Zettelkasten", "Personalaufzug-Zuschlag"];   // « Personalaufzug Stunden » reste pris par la liste de 000480 (Ablauf, étape) : hors 000530
// classés « frei » ⇒ 3, avec et sans 000530
const DREI = ["Zuschlag erteilt", "Zuschlag Angebot", "Zuschlag Sanierung", "Zuschlag Beschichtung", "Zuschlag an die Muster SA"];
// « so » n'est plus Sonntag : 1 sans 000530, 3 avec
const SO = ["Zuschlag so erteilen", "Zuschlag So"];
const ALLE = [...E1, ...SCHON, ...DREI, ...SO, ...R2FREI];

const slug = (t) => "regel:" + t.toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss").replace(/[^a-z0-9_:#./-]/g, "_");
const idA = (i) => `banc_w_${i + 1}`;     // le cas en NOM d'Ablauf (étape neutre)
const idS = (i) => `banc_ws_${i + 1}`;    // le cas en titre d'ÉTAPE (Ablauf neutre)
const elVon = (liste) => liste.flatMap((t) => { const i = ALLE.indexOf(t); return [{ a: idA(i), n: null }, { a: idA(i), n: 1 }, { a: idS(i), n: 1 }, { a: null, n: null, s: slug(t) }]; });

const helfer = (db) => {
  const q = async (sql, p) => (await db.query(sql, p)).rows;
  const eins = async (sql, p) => (await q(sql, p))[0];
  const als = async (k, sql, p) => {
    await db.exec("begin");
    try {
      await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[k].sub, role: "authenticated" })]);
      await db.exec("set local role authenticated");
      const r = (await q(sql, p))[0].r;
      await db.exec("commit");
      return r;
    } catch (e) { await db.exec("rollback"); return `${e.code} ${e.message}`; }
  };
  const roh = async (sql, p) => { try { return (await q(sql, p))[0].r; } catch (e) { return `${e.code} ${e.message}`; } };
  const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
    on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
  /** niveaux (× 4 actions) d'une liste { a, n, s } en UNE instruction */
  const stufen = async (el) => (await eins(`select coalesce(jsonb_agg(jsonb_build_object('a', e.a, 'n', e.n, 's', e.s, 'k', k.k, 'r', public.netz_motor_stufe(k.k, e.a, e.n, e.s, false))
      order by e.o, k.o), '[]'::jsonb) r from jsonb_to_recordset($1::jsonb) e(a text, n int, s text, o int)
      cross join unnest(array['starten', 'schliessen', 'weitergeben', 'erinnern']) with ordinality k(k, o)`, [J(el.map((x, i) => ({ s: null, ...x, o: i })))])).r;
  /** le jumeau, sur le verlauf de CET instant, contre le serveur (Abläufe et étapes) */
  const zwilling = async (srv) => {
    const v = (await eins("select public.netz_zwilling_verlauf_roh(28, null) r")).r;
    const ein = einstellungVon(v, { werte: v.einstellungen.werte, stufen: v.stufen });
    return srv.filter((x) => x.a !== null && stufeVon(v, ein, { aktion: x.k, ablauf: x.a, nr: x.n, signal: x.s }, { stufenSchalter: v.schalter.stufen_an }).stufe !== x.r.stufe).map(J);
  };
  return { q, eins, als, roh, schalter, stufen, zwilling };
};

const KEYS = { "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:netz": "an", "netz:motor_1201": "an",
  "netz:stufen_1201": "an", "netz:zwilling_verlauf_1201": "an", "netz:echtbetrieb_freigabe": "an", "netz:steuerung_1201": "an",
  "netz:schutz_erweitert_1202": "an", "netz:echt_anwenden_1202": "an" };
async function seed(db) {
  const W = helfer(db);
  await W.q(`create or replace function public.tagesbericht_heute() returns date language sql stable set search_path = ''
    as $$ select coalesce(nullif(current_setting('tb.heute', true), ''), ((now() at time zone 'Europe/Berlin')::date)::text)::date $$`);
  await W.q("select set_config('tb.heute', '2026-12-02', false)");
  await W.schalter(KEYS);
  await W.q("insert into public.tagesbericht_funktionen (id, name, position) values ('verwaltung', 'Verwaltung', 1) on conflict do nothing");
  await W.q(`insert into public.tagesbericht_zuordnungen (id, profil_id, funktion_id, art, gueltig_ab, rang) values
    (gen_random_uuid(), $1, 'verwaltung', 'haupt', '2026-01-01', null), (gen_random_uuid(), $2, 'verwaltung', 'vertretung', '2026-01-01', 1)`, [VW, VT]);
  for (const a of PROD) {
    await W.q("insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values ($1, $2, 1, $3::jsonb) on conflict do nothing",
      [a.id, a.name, J(a.schritte.map((s, i) => ({ nr: s.nr ?? i + 1, funktion_id: s.funktion_id ?? s[0], titel: s.titel ?? s[1], frist_werktage: 1 })))]);
  }
  // les deux décisions, dans l'ordre (000500/000510, puis 000520)
  const e1 = await W.roh("select public.netz_echt_anwenden() r");
  await W.schalter({ [CLE]: "an" });
  const e2 = await W.roh("select public.netz_echt_alles_anwenden() r");
  // chaque cas : un Ablauf qui le porte en NOM, un Ablauf neutre qui le porte en ÉTAPE ; tous classés « frei » par la Leitung
  // (le flux existant, netz_schutz_einstufen), Ablauf, étape et signal
  await W.q(`insert into public.tagesbericht_ablaeufe (id, name, version, schritte)
    select 'banc_w_' || o, w, 1, '[{"nr":1,"funktion_id":"verwaltung","titel":"Vorgang bearbeiten","frist_werktage":1}]'::jsonb from unnest($1::text[]) with ordinality u(w, o)
    union all
    select 'banc_ws_' || o, 'Ablage', 1, jsonb_build_array(jsonb_build_object('nr', 1, 'funktion_id', 'verwaltung', 'titel', w, 'frist_werktage', 1)) from unnest($1::text[]) with ordinality u(w, o)`, [ALLE]);
  const fehler = [];
  const einstufen = async (art, el) => {
    const r = await W.als("chefin", "select public.netz_schutz_einstufen($1, $2, 'frei', 0, true, 'Banc 000530 E1') r", [art, el]);
    if (!(r && r.kategorie === "frei")) fehler.push(`${art}:${el} → ${J(r)}`);
  };
  for (let i = 0; i < ALLE.length; i += 1) {
    await einstufen("ablauf", idA(i)); await einstufen("schritt", `${idA(i)}#1`);
    await einstufen("ablauf", idS(i)); await einstufen("schritt", `${idS(i)}#1`);
    await einstufen("signal", slug(ALLE[i]));
  }
  return { e1, e2, fehler };
}

let db; let vor; let H; let V;
const s = {};
beforeAll(async () => {
  db = await weltAufbauen({ ohne: ["20261214121100_netz_woerter_schnell.sql"] });
  vor = await weltAufbauen({ ohne: [MIG, "20261214121100_netz_woerter_schnell.sql"] });
  H = helfer(db); V = helfer(vor);
  s.h = await seed(db); s.v = await seed(vor);
}, 1_800_000);
afterAll(async () => { await db?.close(); await vor?.close(); });

const paie1 = (r) => r.filter((x) => !(x.r.stufe <= 1 && x.r.schutz === "paie")).map(J);
const drei = (r) => r.filter((x) => x.r.stufe !== 3).map(J);

describe("NETZ · 000530 Wörter — le monde", () => {
  it("les deux décisions appliquées des deux côtés ; chaque élément des cas classé « frei » par netz_schutz_einstufen", () => {
    for (const w of [s.h, s.v]) {
      expect(w.e1).toMatchObject({ version: 2 });
      expect(w.e2).toMatchObject({ version: 3, in_kraft: true });
      expect(w.fehler).toEqual([]);
    }
  });
});

describe("NETZ · 000530 Wörter — ① E1 : classés « frei », en nom, en étape, en signal ⇒ ≤ 1 (paie) ; rouge sans 000530", () => {
  it("① chaque cas E1 et chaque cas déjà paie ⇒ ≤ 1 (paie) pour les 4 actions ; jumeau = serveur", async () => {
    const r = await H.stufen(elVon([...E1, ...SCHON]));
    expect(r.length).toBe(4 * 4 * (E1.length + SCHON.length));
    expect(paie1(r)).toEqual([]);
    expect(await H.zwilling(r)).toEqual([]);
    const w = await H.q("select x, public.netz_echt_alles_lohnwort(x) j from unnest($1::text[]) x", [[...E1, ...SCHON]]);
    expect(w.filter((x) => !x.j).map((x) => x.x)).toEqual([]);
  });
  it("① ROUGE sans 000530 : chaque cas E1 à 3 (Ablauf, étape, signal) ; les cas déjà paie, eux, à 1 des deux côtés", async () => {
    const r = await V.stufen(elVon(E1));
    expect(drei(r)).toEqual([]);
    expect(await V.zwilling(r)).toEqual([]);
    expect(paie1(await V.stufen(elVon(SCHON)))).toEqual([]);
  });
});

describe("NETZ · 000530 Wörter — ② « so » n'est plus Sonntag ; l'attribution d'un marché reste dehors", () => {
  it("② « Zuschlag so erteilen », « Zuschlag So », « Zuschlag erteilt », « Zuschlag Angebot », « … Sanierung », « … Beschichtung », « … Muster SA » classés « frei » ⇒ 3 ; jumeau = serveur", async () => {
    const r = await H.stufen(elVon([...DREI, ...SO]));
    expect(r.length).toBe(4 * 4 * (DREI.length + SO.length));
    expect(drei(r)).toEqual([]);
    expect(await H.zwilling(r)).toEqual([]);
  });
  it("② sans 000530 : « so » pris pour Sonntag (≤ 1, paie) ; les autres déjà à 3", async () => {
    expect(paie1(await V.stufen(elVon(SO)))).toEqual([]);
    expect(drei(await V.stufen(elVon(DREI)))).toEqual([]);
  });
});

describe("NETZ · 000530 Wörter — ③ ⑯ le modèle prod, ④ AUS à l'octet", () => {
  it("③ ⑯ le modèle prod (275 × 4) sous la décision : 0 différence avec le monde sans 000530 ; jumeau = serveur", async () => {
    const h = await H.stufen(ELEMENTE);
    const v = await V.stufen(ELEMENTE);
    expect(h.length).toBe(4 * 275);
    const diff = h.filter((x, i) => J(x) !== J(v[i])).map(J);
    expect(diff).toEqual([]);
    expect(h.filter((x) => x.r.schutz !== "paie" && x.r.stufe !== 3).map(J)).toEqual([]);
    expect(await H.zwilling(h)).toEqual([]);
  });
  it("④ AUS (clé retirée, la décision n'est plus en vigueur) : tous les cas et le modèle prod À L'OCTET du monde sans 000530 ; le verlauf aussi", async () => {
    const lesen = async (W, welt) => {
      await welt.exec("begin");
      try {
        await W.q("update public.app_config set value = value - $1 where key = 'read_from'", [CLE]);
        return { st: await W.stufen([...elVon(ALLE), ...ELEMENTE]), roh: (await W.eins("select public.netz_zwilling_verlauf_roh(28, null) r")).r,
          status: (await W.eins("select public.netz_echt_alles_frei() r")).r };
      } finally { await welt.exec("rollback"); }
    };
    const h = await lesen(H, db);
    const v = await lesen(V, vor);
    expect(h.status).toBe(false);
    expect(h.st.length).toBe(4 * (4 * ALLE.length + 275));
    expect(J(h.st)).toBe(J(v.st));
    expect(J(ohneZeit(h.roh))).toBe(J(ohneZeit(v.roh)));   // les horodatages des deux mondes (geaendert_am, angewendet_am) mis à part
  });
});

describe("NETZ · 000530 r2 — ⑥ faux positifs retirés, ⑦ équivalence, ⑧ coût", () => {
  it("⑥ Schichtdicke, Teamraum, Personalaufzug, Zettelkasten classés « frei » ⇒ 3 (Ablauf, étape, signal) ; jumeau = serveur", async () => {
    const h = await H.stufen(elVon(R2FREI));
    expect(drei(h)).toEqual([]);
    expect(await H.zwilling(h)).toEqual([]);
  });
  it("⑦ le corps regroupé = le corps v1 corrigé de « nachtarbeit », libellé pour libellé (hors les 4 exclusions voulues)", async () => {
    const W = ["Zuschlag", "Zuschläge", "zuschlaege", "Std.", "Std", "Stunden", "Auslöse", "auslösen", "Abschlag", "MA", "Mitarbeiter", "Monteur",
      "Personal", "Personalaufzug", "Zettel", "Zettelkasten", "Team", "Teamraum", "Schicht", "Schichtdicke", "Beschichtung", "Nacht", "Nachtarbeit",
      "Dauernachtarbeit", "Sa", "So", "Kolonne", "Leiharbeiter", "Samstag", "erteilt", "Bestellung", "Lohn", "Abrechnung", "Nachweis", "erfassen",
      "Zeiten", "Auszahlung", "bezahlen", "Prämie", "Versicherungsprämie", "paie", "payé", "congés", "l4", "prime", "Baustelle", "Кран", "Ｌｏｈｎ"];
    const korpus = new Set([...ALLE, ...PROD.flatMap((a) => [a.id, a.name, ...a.schritte.map((x) => x.titel ?? x[1])])]);
    for (const x of W) for (const y of W) for (const sep of [" ", "-", "_", ": ", " / ", " für die ", ""]) korpus.add(x + sep + y);
    const ref = fs.readFileSync(path.join(process.cwd(), "src/lib/zwilling/__tests__/fixtures/lohnwort-000530-v1-nachtarbeit-referenz.sql"), "utf8");
    await db.exec("begin");
    try {
      await db.exec(ref);
      const diff = (await H.q(`select t, public.netz_echt_alles_lohnwort_ref(t) a, public.netz_echt_alles_lohnwort(t) b from unnest($1::text[]) t
        where public.netz_echt_alles_lohnwort_ref(t) is distinct from public.netz_echt_alles_lohnwort(t)`, [[...korpus]]))
        .filter((r) => !/personalaufzug|teamraum|schichtdicke|zettelkasten/i.test(r.t)).map(J);
      expect(korpus.size).toBeGreaterThan(15000);
      expect(diff).toEqual([]);
    } finally { await db.exec("rollback"); }
  }, 600_000);
  it("⑧ coût : le modèle prod (275 × 4) sous la décision n'est pas plus lent qu'avec 000520 (médiane de 5, tolérance 15 %)", async () => {
    const zeit = async (W) => { const t = performance.now(); await W.stufen(ELEMENTE); return performance.now() - t; };
    await zeit(H); await zeit(V);   // chauffe
    const h = []; const v = [];
    for (let i = 0; i < 5; i += 1) { v.push(await zeit(V)); h.push(await zeit(H)); }
    const med = (a) => [...a].sort((x, y) => x - y)[2];
    console.log(`[000530 r2] stufen 275×4 : 000520 ${med(v).toFixed(0)} ms, 000530 ${med(h).toFixed(0)} ms`);
    expect(med(h)).toBeLessThanOrEqual(med(v) * 1.15);
  }, 900_000);
});

describe("NETZ · 000530 Wörter — ⑤ objet, inverse", () => {
  it("⑤ SECURITY DEFINER, search_path '', IMMUTABLE ; service_role seul ; droits identiques au monde sans 000530 ; seul son corps change", async () => {
    const meta = async (W) => W.eins(`select p.prosecdef, p.proconfig, p.provolatile, p.proacl::text acl, pg_get_function_identity_arguments(p.oid) args,
        has_function_privilege('authenticated', p.oid, 'execute') auth, has_function_privilege('anon', p.oid, 'execute') anon,
        has_function_privilege('service_role', p.oid, 'execute') srv
      from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname = 'netz_echt_alles_lohnwort'`);
    const h = await meta(H);
    expect(h).toMatchObject({ prosecdef: true, proconfig: ['search_path=""'], provolatile: "i", auth: false, anon: false, srv: true, args: "p_text text" });
    expect(h).toEqual(await meta(V));
    expect(await SRC(H, "netz_echt_alles_lohnwort")).toBe(korpus(lies("migrations", MIG), "netz_echt_alles_lohnwort"));
    // aucune autre fonction touchée : chaque fonction netz_* a le même corps des deux côtés
    const corps = async (W) => W.q(`select p.proname || '(' || pg_get_function_identity_arguments(p.oid) || ')' f, md5(p.prosrc) m, p.proacl::text acl
      from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname like 'netz%' and p.proname <> 'netz_echt_alles_lohnwort' order by 1`);
    expect(await corps(H)).toEqual(await corps(V));
  });
  it("⑤ inverse : 55000 sous la clé ; clé AUS → le corps de 000520 à l'octet, mêmes droits", async () => {
    expect(INV).toMatch(/55000/);
    await expect(db.exec(INV)).rejects.toMatchObject({ code: "55000" });
    expect(await SRC(H, "netz_echt_alles_lohnwort")).toBe(korpus(lies("migrations", MIG), "netz_echt_alles_lohnwort"));
    await H.q("update public.app_config set value = value - $1 where key = 'read_from'", [CLE]);
    await db.exec(INV);
    const k520 = korpus(lies("migrations", "20261202000520_netz_echt_alles.sql"), "netz_echt_alles_lohnwort");
    expect(await SRC(H, "netz_echt_alles_lohnwort")).toBe(k520);
    expect(await SRC(V, "netz_echt_alles_lohnwort")).toBe(k520);
    const acl = async (W) => (await W.eins("select proacl::text a from pg_proc where proname = 'netz_echt_alles_lohnwort'")).a;
    expect(await acl(H)).toBe(await acl(V));
  });
});

const SRC = async (W, n) => (await W.eins("select prosrc from pg_proc where proname = $1 and pronamespace = 'public'::regnamespace", [n])).prosrc;
