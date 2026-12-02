// ============================================================
//  NETZ — NOUVELLE DÉCISION ÉCRITE DU 02.12 : « active donc le niveau 3 de tous les Ablauf … tu laisses juste la paie au
//  niveau 1 » (M9, 02.12, lot « netz-echt-alles », 20261202000520, clé serveur et client netz:echt_alles_1202).
//  Monde de la matrice RLS (droits de PRODUCTION, toutes les migrations) ; le monde « base » est le même SANS 000520
//  (l'arbre de 35c22e004f).
//   ① AUS : la porte répond 55000 et n'écrit rien ; niveaux (les 275 éléments du modèle prod × 4 actions), verlauf (et
//      son empreinte), état de l'écran, versions : À L'OCTET de la base — avant ET après la décision « echt_anwenden » ;
//   ② les refus : sans la décision du 02.12 appliquée, sans netz:schutz_erweitert_1202 → 55000 ; puis UNE version
//      (wer, grund = la citation, simulation_bericht ; aucun uuid de personne), idempotente ;
//   ③ AN : modèle prod, 275 éléments × 4 actions : 3 partout, la paie (table OU mots) à 1 ; un Ablauf créé APRÈS (non
//      classé), une étape renommée (empreinte périmée), une étape ajoutée, un signal neuf : 3 ; un Ablauf neuf de paie : 1 ;
//   ④ les lignes par élément gardent leur ordre (signal > étape > Ablauf > défaut) ; la paie plafonnée à 1 partout
//      (netz_motor_stufe, déclencheur, netz_motor_stufe_setzen) ; les autres garde-fous ne plafonnent plus ;
//   ⑤ la paie suivie et PROPOSÉE (niveau 1), JAMAIS exécutée par le moteur (ni ⓖ, ni netz_motor_ausfuehren 'motor') ;
//   ⑥ premiers passages réels : pas de salve (R3a, ≤ 10 cloches / passage, ≤ 3 / personne / jour, tranches de 3) ;
//   ⑦ R3 : une instruction sur tous les éléments et un passage = UNE évaluation de la décision ; app_config lue un
//      nombre de fois indépendant du nombre d'éléments ;
//   ⑧ le jumeau (reglerSimulation, schalter.alles) résout les mêmes niveaux ; l'écran : netz_echt_status.alles ;
//   ⑨ retour en un clic : sur la version d'avant echt_anwenden (testmodus, défaut 1, §7 d'avant) et sur la version
//      d'avant echt_alles (la décision du 02.12 telle quelle : 3 ⇔ darf_3, §7 ≤ 1, paie 0) ; aucun nouvel effet ;
//   ⑩ inverse : 55000 sous la clé ; corps d'avant à l'octet ; fonctions neuves retirées ; aucune version effacée.
//  ROUGE sans 20261202000520 (base : la porte n'existe pas, la paie reste à 0, rien à 3 hors darf_3). DONNÉES INVENTÉES
//  (modèle prod du 28.11 : libellés seulement, aucun nom de personne, aucune donnée de paie).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";
import { stufeVon, einstellungVon } from "../reglerSimulation.js";

const MIG = "20261202000520_netz_echt_alles.sql";
const lies = (d, f) => {
  const p = path.join(process.cwd(), "supabase", d, f);
  return fs.existsSync(p) ? fs.readFileSync(p, "utf8") : "";
};
const INV = lies("rollback", "20261202000520_netz_echt_alles_inverse.sql");
const korpus = (text, name) => {
  const i = text.indexOf(`create or replace function public.${name}(`);
  if (i < 0) return null;
  const a = text.indexOf("as $$", i) + "as $$".length;
  return text.slice(a, text.indexOf("$$;", a));
};

const VW = KONTEN.teamleiter.sub;
const VT = KONTEN.unterkunft.sub;
const UUID = /[0-9a-f]{8}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{12}/i;
const AKT = ["starten", "schliessen", "weitergeben", "erinnern"];
const WER = "Eigentümerin, schriftliche Entscheidung 02.12";
const ZITAT = "« active donc le niveau 3 de tous les Ablauf, c'est ça que je te demande... tu laisses juste la paie au niveau 1 »";
const J = (x) => JSON.stringify(x);
const CLE = "netz:echt_alles_1202";

const PROD = JSON.parse(fs.readFileSync(path.join(process.cwd(), "src/lib/zwilling/__tests__/fixtures/ablaeufe-prod-20261128-schutz.json"), "utf8")).ablaeufe;
/** { a, n } : chaque Ablauf du modèle prod et chacune de ses étapes (275) */
const ELEMENTE = PROD.flatMap((a) => [{ a: a.id, n: null }, ...a.schritte.map((s, i) => ({ a: a.id, n: s.nr ?? i + 1 }))]);
const PAIE_ABL = ["urlaub_antrag", "vorschuss", "monatsabschluss_lohn"];
const PROBLEM = (() => { const a = PROD.find((x) => x.id === "problem_baustelle"); return a.schritte.map((s, i) => ({ nr: s.nr ?? i + 1, funktion_id: s.funktion_id ?? s[0], titel: s.titel ?? s[1], frist_werktage: 1 })); })();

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
  /** tous les niveaux du modèle prod (× 4 actions) en UNE instruction */
  const alle = async (el = ELEMENTE) => (await eins(`select coalesce(jsonb_agg(jsonb_build_object('a', e.a, 'n', e.n, 'k', k.k, 'r', public.netz_motor_stufe(k.k, e.a, e.n, null, false))
      order by e.o, k.o), '[]'::jsonb) r from jsonb_to_recordset($1::jsonb) e(a text, n int, o int)
      cross join unnest(array['starten', 'schliessen', 'weitergeben', 'erinnern']) with ordinality k(k, o)`, [J(el.map((x, i) => ({ ...x, o: i })))])).r;
  return { q, eins, als, roh, schalter, alle };
};

const KEYS = { "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:netz": "an", "netz:motor_1201": "an",
  "netz:stufen_1201": "an", "netz:zwilling_verlauf_1201": "an", "netz:echtbetrieb_freigabe": "an", "netz:steuerung_1201": "an",
  "netz:schutz_erweitert_1202": "an", "netz:echt_anwenden_1202": "an" };   // l'état visé par la fiche 000500/000510 (les deux décisions dans l'ordre)
async function seed(db) {
  const { q, schalter } = helfer(db);
  await q(`create or replace function public.tagesbericht_heute() returns date language sql stable set search_path = ''
    as $$ select coalesce(nullif(current_setting('tb.heute', true), ''), ((now() at time zone 'Europe/Berlin')::date)::text)::date $$`);
  await q("select set_config('tb.heute', '2026-12-02', false)");
  await schalter(KEYS);
  await q("insert into public.tagesbericht_funktionen (id, name, position) values ('verwaltung', 'Verwaltung', 1) on conflict do nothing");
  await q(`insert into public.tagesbericht_zuordnungen (id, profil_id, funktion_id, art, gueltig_ab, rang) values
    (gen_random_uuid(), $1, 'verwaltung', 'haupt', '2026-01-01', null), (gen_random_uuid(), $2, 'verwaltung', 'vertretung', '2026-01-01', 1)`, [VW, VT]);
  for (const a of PROD) {
    await q("insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values ($1, $2, 1, $3::jsonb) on conflict do nothing",
      [a.id, a.name, J(a.schritte.map((s, i) => ({ nr: s.nr ?? i + 1, funktion_id: s.funktion_id ?? s[0], titel: s.titel ?? s[1], frist_werktage: 1 })))]);
  }
}
const ohneZeit = (x) => JSON.parse(J(x), (k, v) => (["geaendert_am", "angewendet_am"].includes(k) ? "<zeit>" : v));
const SRC = async (W, n) => (await W.eins("select prosrc from pg_proc where proname = $1 and pronamespace = 'public'::regnamespace order by pronargs desc limit 1", [n])).prosrc;

let db; let base; let H; let B;
const aus = {};
beforeAll(async () => {
  db = await weltAufbauen();
  base = await weltAufbauen({ ohne: [MIG] });
  H = helfer(db); B = helfer(base);
  await seed(db); await seed(base);
  // ① AUS, avant la décision du 02.12 : tout ce qui se lit, des deux côtés
  const lesen = async (W) => ({ stufen: await W.alle(), roh: (await W.eins("select public.netz_zwilling_verlauf_roh(28, null) r")).r,
    status: await W.als("chefin", "select public.netz_echt_status() r"), versionen: await W.als("chefin", "select public.netz_steuerung_versionen() r") });
  aus.vor = [await lesen(H), await lesen(B)];
  aus.porte = await H.roh("select public.netz_echt_alles_anwenden() r");
  aus.porteBase = await B.roh("select public.netz_echt_alles_anwenden() r");
  // la porte refuse sans la décision du 02.12 (clé AN, toutes les autres gardes remplies)
  await H.schalter({ [CLE]: "an" });
  aus.ohneEchtAnwenden = await H.roh("select public.netz_echt_alles_anwenden() r");
  await H.q("update public.app_config set value = value - $1 where key = 'read_from'", [CLE]);
  // la décision du 02.12 (000500/000510), des deux côtés
  aus.echt = [await H.roh("select public.netz_echt_anwenden() r"), await B.roh("select public.netz_echt_anwenden() r")];
  aus.nach = [await lesen(H), await lesen(B)];
}, 1_800_000);
afterAll(async () => { await db?.close(); await base?.close(); });

describe("NETZ · netz-echt-alles — ① clé AUS : 55000, rien écrit, tout à l'octet de la base (35c22e004f)", () => {
  it("① la porte : 55000 (service) ; un compte de l'app ne l'exécute pas ; la base ne la connaît pas (rouge sans 000520)", async () => {
    expect(aus.porte).toMatch(/^55000 .*netz:echt_alles_1202/);
    expect(aus.porteBase).toMatch(/^42883 /);
    expect(await H.als("chefin", "select public.netz_echt_alles_anwenden() r")).toMatch(/^42501 /);
    expect(aus.ohneEchtAnwenden).toMatch(/^55000 Erst die Entscheidung vom 02\.12 anwenden/);
    expect((await H.eins("select version from public.netz_echt_alles where id = 1")).version).toBe(null);
  });
  it("① avant ET après la décision du 02.12 : 275 éléments × 4 niveaux, verlauf (empreinte), état de l'écran, versions — à l'octet", () => {
    expect(aus.echt[0]).toMatchObject({ version: 2, schon_angewendet: false });
    expect(ohneZeit(aus.echt[0])).toEqual(ohneZeit(aus.echt[1]));
    for (const [h, b] of [aus.vor, aus.nach]) {
      expect(h.stufen.length).toBe(4 * 275);
      expect(J(h.stufen)).toBe(J(b.stufen));
      expect(J(ohneZeit(h.roh))).toBe(J(ohneZeit(b.roh)));
      expect(h.roh.schalter).not.toHaveProperty("alles");
      expect(J(h.status)).toBe(J(b.status));
      expect(J(ohneZeit(h.versionen))).toBe(J(ohneZeit(b.versionen)));
    }
    // la base, sous la décision du 02.12 : la paie à 0, rien à 3 hors darf_3 — ce que 000520 change (rouge sans elle)
    const b = aus.nach[1].stufen;
    expect(b.filter((x) => PAIE_ABL.includes(x.a)).every((x) => x.r.stufe === 0)).toBe(true);
    expect(b.filter((x) => x.r.stufe === 3).every((x) => x.r.darf_3 === true)).toBe(true);
    expect(b.some((x) => x.r.stufe === 1 && x.r.schutz !== "paie")).toBe(true);
  });
});

describe("NETZ · netz-echt-alles — ② la porte : refus, UNE version, idempotente", () => {
  let antwort; let ohneSchutz; let vorher;
  beforeAll(async () => {
    vorher = (await H.eins("select public.netz_motor_werte() r")).r;
    await H.schalter({ [CLE]: "an", "netz:schutz_erweitert_1202": "aus" });
    ohneSchutz = await H.roh("select public.netz_echt_alles_anwenden() r");
    await H.schalter({ "netz:schutz_erweitert_1202": "an" });
    antwort = await H.roh("select public.netz_echt_alles_anwenden() r");
  });
  it("② sans netz:schutz_erweitert_1202 : 55000 (le refus de 000510 R4, même texte) ; rien écrit", () => {
    expect(ohneSchutz).toMatch(/^55000 Erst netz:schutz_erweitert_1202 einschalten/);
  });
  it("② la version : wer, grund = la citation, simulation_bericht ; geaendert_von nul ; aucun uuid ; ausgangslage gardée", async () => {
    expect(antwort, J(antwort)).toMatchObject({ version: 3, vorher_version: 2, schon_angewendet: false, in_kraft: true, testmodus: false, ausnahmen: [] });
    const v = await H.q("select version, art, grund, wer, simulation_bericht, geaendert_von, simulation_id, werte from public.netz_steuerung_versionen order by version");
    expect(v.map((x) => `${x.version}:${x.art}`)).toEqual(["1:ausgangslage", "2:anwenden", "3:anwenden"]);
    expect(v[2]).toMatchObject({ wer: WER, grund: ZITAT, geaendert_von: null, simulation_id: null });
    expect(v[2].simulation_bericht).toMatch(/Stufe 3 für alle Abläufe, Lohn Stufe 1/);
    expect(J(v[2])).not.toMatch(UUID);
    expect(v[2].werte).toEqual(vorher);   // la décision du 02.12 avait déjà posé testmodus=false, stufe_max 3, défaut 3
    expect((await H.eins("select version, vorher_version from public.netz_echt_alles where id = 1"))).toEqual({ version: 3, vorher_version: 2 });
    expect((await H.eins("select count(*)::int n from public.netz_motor_stufen")).n).toBe(0);   // aucune copie ligne par ligne
    const w = (await H.eins("select public.netz_motor_werte() r")).r;
    expect(w).toMatchObject({ testmodus: false, stufe_max: 3, max_glocken_pro_empfaenger_tag: 3, max_glocken_pro_lauf: 10 });
  });
  it("② second appel : rien (même version) ; objets : SECURITY DEFINER, search_path '', service_role seul ; table RLS", async () => {
    expect(await H.roh("select public.netz_echt_alles_anwenden() r")).toMatchObject({ version: 3, schon_angewendet: true, in_kraft: true });
    expect((await H.eins("select count(*)::int n from public.netz_steuerung_versionen")).n).toBe(3);
    const r = await H.q(`select p.proname, p.prosecdef, p.proconfig, has_function_privilege('authenticated', p.oid, 'execute') auth,
        has_function_privilege('anon', p.oid, 'execute') anon, has_function_privilege('service_role', p.oid, 'execute') srv
      from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname like 'netz_echt_alles%' order by 1`);
    expect(r.map((x) => x.proname)).toEqual(["netz_echt_alles_an", "netz_echt_alles_anwenden", "netz_echt_alles_frei", "netz_echt_alles_tx"]);
    for (const x of r) expect(x, J(x)).toMatchObject({ prosecdef: true, proconfig: ['search_path=""'], auth: false, anon: false, srv: true });
    expect(await H.eins(`select has_table_privilege('authenticated', 'public.netz_echt_alles', 'select') a, has_table_privilege('anon', 'public.netz_echt_alles', 'select') n,
        (select relrowsecurity from pg_class where oid = 'public.netz_echt_alles'::regclass) rls`)).toEqual({ a: false, n: false, rls: true });
  });
});

describe("NETZ · netz-echt-alles — ③ AN : 3 partout, la paie à 1", () => {
  it("③ modèle prod (275 éléments × 4 actions) : 3 pour tout, sauf la paie (table OU mots) à 1 — urlaub_antrag, vorschuss, monatsabschluss_lohn compris", async () => {
    const r = await H.alle();
    expect(r.length).toBe(4 * 275);
    const falsch = []; let drei = 0; let paie = 0; let geschuetzt = 0;
    for (const x of r) {
      const soll = x.r.schutz === "paie" ? { stufe: 1, gewollt: 3, darf_3: false } : { stufe: 3, gewollt: 3, darf_3: true };
      if (Object.entries(soll).some(([k, v]) => x.r[k] !== v)) falsch.push(J(x));
      if (x.r.schutz === "paie") paie += 1; else { drei += 1; if (x.r.schutz) geschuetzt += 1; }
    }
    expect(falsch).toEqual([]);
    for (const a of PAIE_ABL) expect(r.filter((x) => x.a === a).every((x) => x.r.stufe === 1 && x.r.schutz === "paie"), a).toBe(true);
    // la paie reconnue : la même que sous la décision du 02.12 (où elle valait 0) — rien de plus, rien de moins
    const vorPaie = aus.nach[0].stufen.filter((x) => x.r.schutz === "paie").map((x) => `${x.a}#${x.n}#${x.k}`);
    expect(r.filter((x) => x.r.schutz === "paie").map((x) => `${x.a}#${x.n}#${x.k}`)).toEqual(vorPaie);
    expect(geschuetzt).toBeGreaterThan(0);   // les garde-fous (person, kunde, geld, plan, …) restent NOMMÉS (Einstufung), mais à 3
    console.log(`③ modèle prod : ${r.length / 4} éléments × 4 — ${drei} niveaux à 3 (dont ${geschuetzt} sous un garde-fou nommé), ${paie} niveaux de paie à 1`);
  });

  it("③ créés APRÈS : un Ablauf non classé, une étape renommée (empreinte périmée), une étape ajoutée, un signal neuf, un geste sans sujet : 3 ; un Ablauf neuf de paie (mots) : 1", async () => {
    await H.q(`insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values
      ('banc_neu', 'Fotodokumentation', 1, '[{"nr":1,"funktion_id":"verwaltung","titel":"Fotos ablegen","frist_werktage":1}]'),
      ('banc_kunde', 'Angebot an den Kunden', 1, '[{"nr":1,"funktion_id":"verwaltung","titel":"Angebot schicken","frist_werktage":1}]'),
      ('banc_lohn', 'Löhne überweisen', 1, '[{"nr":1,"funktion_id":"verwaltung","titel":"Überweisung","frist_werktage":1}]')`);
    // l'étape 1 renommée : son empreinte ne correspond plus au classement (« neu ») ; une étape 4 ajoutée, jamais classée
    await H.q(`update public.tagesbericht_ablaeufe set schritte = jsonb_set(schritte, '{0,titel}', '"Umbenannt im Banc"') || '[{"nr":4,"funktion_id":"verwaltung","titel":"Nachfassen","frist_werktage":1}]'::jsonb where id = 'problem_baustelle'`);
    for (const [a, n, s] of [["banc_neu", null, null], ["banc_neu", 1, null], ["banc_kunde", 1, null], ["problem_baustelle", 1, null], ["problem_baustelle", 4, null], [null, null, "regel:banc_neu"], [null, null, null], ["banc_neu", 1, "glocke:s98_qe"]]) {
      for (const k of AKT) expect((await H.eins("select public.netz_motor_stufe($1, $2, $3, $4, false) r", [k, a, n, s])).r, J([k, a, n, s])).toMatchObject({ stufe: 3, darf_3: true });
    }
    expect((await H.eins("select public.netz_motor_stufe('starten', 'banc_neu', 1, null, false) r")).r.schutz).toBe("neu");   // toujours nommé « neu » (Einstufung)
    expect((await H.eins("select public.netz_motor_stufe('starten', 'banc_kunde', 1, null, false) r")).r.schutz).toBe("kunde");
    // la base (sans 000520) : les mêmes éléments restent à 1
    await B.q(`insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values
      ('banc_neu', 'Fotodokumentation', 1, '[{"nr":1,"funktion_id":"verwaltung","titel":"Fotos ablegen","frist_werktage":1}]') on conflict do nothing`);
    expect((await B.eins("select public.netz_motor_stufe('starten', 'banc_neu', 1, null, false) r")).r).toMatchObject({ stufe: 1, schutz: "neu", darf_3: false });
    for (const k of AKT) expect((await H.eins("select public.netz_motor_stufe($1, 'banc_lohn', 1, null, false) r", [k])).r, k).toMatchObject({ stufe: 1, schutz: "paie", darf_3: false });
    // l'Einstufung montre toujours la paie et le non classé : elle sert à repérer la paie
    const e = await H.als("chefin", "select public.netz_schutz_einstufung() r");
    expect(e.offen.map((z) => `${z.art}:${z.element}`)).toEqual(expect.arrayContaining(["ablauf:banc_neu", "ablauf:banc_lohn"]));
  });

  it("③ l'écran : netz_echt_status rend alles ; le verlauf porte schalter.alles ; stufe_max et netz:stufen_1201 plafonnent toujours", async () => {
    expect(await H.als("chefin", "select public.netz_echt_status() r")).toEqual({ echt: true, automatisch: true, alles: true });
    expect(await H.als("ma", "select public.netz_echt_status() r")).toMatch(/^42501 /);
    expect((await H.eins("select public.netz_zwilling_verlauf_roh(28, null) r")).r.schalter).toMatchObject({ standard_frei: true, alles: true });
    await H.schalter({ "netz:stufen_1201": "aus" });
    expect((await H.eins("select public.netz_motor_stufe('starten', 'banc_neu', 1, null, false) r")).r.stufe).toBe(1);
    await H.schalter({ "netz:stufen_1201": "an" });
    expect((await H.eins("select public.netz_motor_stufe('starten', 'banc_neu', 1, null, false) r")).r.stufe).toBe(3);
  });
});

describe("NETZ · netz-echt-alles — ④ lignes par élément : l'ordre tient, la paie plafonnée à 1", () => {
  it("④ signal > étape > Ablauf > défaut ; un 0 quelque part = 0 ; une ligne de paie à 3 → 1 (déclencheur) ; un garde-fou à 3 reste 3", async () => {
    await H.q(`insert into public.netz_motor_stufen (art, element, aktion, stufe) values
      ('ablauf', 'banc_neu', 'alle', 1), ('schritt', 'banc_neu#1', 'starten', 2), ('signal', 'regel:banc_sig', 'alle', 1),
      ('ablauf', 'urlaub_antrag', 'alle', 3), ('ablauf', 'banc_kunde', 'alle', 3), ('ablauf', 'vorschuss', 'erinnern', 0)`);
    const z = await H.q("select element, aktion, stufe, gewollt, schutz from public.netz_motor_stufen order by element, aktion");
    expect(z.find((x) => x.element === "urlaub_antrag")).toMatchObject({ stufe: 1, gewollt: 3, schutz: "paie" });
    expect(z.find((x) => x.element === "banc_kunde")).toMatchObject({ stufe: 3, gewollt: null, schutz: "kunde" });
    const st = async (k, a, n, s = null) => (await H.eins("select public.netz_motor_stufe($1, $2, $3, $4, false) r", [k, a, n, s])).r.stufe;
    expect(await st("erinnern", "banc_neu", 1)).toBe(1);                       // Ablauf (1) sur le défaut (3)
    expect(await st("starten", "banc_neu", 1)).toBe(2);                        // étape (2) sur l'Ablauf
    expect(await st("starten", "banc_neu", 1, "regel:banc_sig")).toBe(1);      // signal (1) sur l'étape
    expect(await st("starten", "urlaub_antrag", 1)).toBe(1);                   // paie : jamais au-dessus de 1
    expect(await st("erinnern", "vorschuss", 1)).toBe(0);                      // un 0 : 0
    expect(await st("starten", "banc_kunde", 1)).toBe(3);
    await H.q("delete from public.netz_motor_stufen where element in ('banc_neu', 'banc_neu#1', 'regel:banc_sig', 'urlaub_antrag', 'banc_kunde', 'vorschuss')");
  });
  it("④ netz_motor_stufe_setzen (la Leitung) : paie > 1 → 22023 « höchstens auf Stufe 1 » ; paie 1 et un garde-fou à 3 acceptés", async () => {
    await H.schalter({ "netz:steuerung_1201": "aus" });   // le setter direct (sans le jeton de la Steuerung) — rétabli plus bas
    const set = (a, s) => H.als("chefin", `select public.netz_motor_stufe_setzen('ablauf', $1, 'alle', $2, 'banc') r`, [a, s]);
    expect(await set("urlaub_antrag", 2)).toMatch(/^22023 Schutz \(paie\): dieses Element bleibt höchstens auf Stufe 1 \(Vorschlagen\)/);
    expect(await set("urlaub_antrag", 1)).toMatchObject({ stufe: 1, schutz: "paie" });
    expect(await set("banc_kunde", 3)).toMatchObject({ stufe: 3, schutz: "kunde" });
    // la base (sans 000520) : la paie au-dessus de 0 refusée, le garde-fou au-dessus de 1 refusé
    await B.schalter({ "netz:steuerung_1201": "aus" });
    expect(await B.als("chefin", "select public.netz_motor_stufe_setzen('ablauf', 'urlaub_antrag', 'alle', 1, 'banc') r")).toMatch(/^22023 Schutz \(paie\): .*Stufe 0 \(Aus\)/);
    await B.schalter({ "netz:steuerung_1201": "an" });
    await H.schalter({ "netz:steuerung_1201": "an" });
    await H.q("delete from public.netz_motor_stufen where element in ('urlaub_antrag', 'banc_kunde')");
  });
});

describe("NETZ · netz-echt-alles — ⑤⑥ la paie suivie, proposée, jamais exécutée ; pas de salve", () => {
  const notif = [];
  beforeAll(async () => {
    // un arriéré : 6 étapes « frei »/garde-fou, 3 étapes de paie, échéance passée (herkunft motor : sans dossier)
    const rows = [["problem_baustelle", 2], ["nachtrag", 1], ["neue_baustelle", 1], ["banc_neu", 1], ["banc_kunde", 1], ["fahrzeug", 1],
      ["urlaub_antrag", 1], ["vorschuss", 1], ["monatsabschluss_lohn", 1]];
    for (const [a, n] of rows) {
      for (let i = 0; i < 2; i += 1) {
        await H.q(`insert into public.netz_motor_vorgaenge (ablauf_id, nr, anlass, herkunft, funktion_id, traeger, frist, eroeffnet_am)
          values ($1, $2, $3, 'motor', 'verwaltung', $4, '2026-10-01', '2026-10-01 08:00+00')`, [a, n, `banc${i}`, VW]);
      }
    }
    const heute0 = (await H.eins("select (now() at time zone 'Europe/Berlin')::date::text t")).t;
    notif.vorUhr = await H.eins("select echt_seit from public.netz_motor_uhr where id = 1");
    const proEmpf = async () => new Map((await H.q("select empfaenger_id::text e, count(*)::int n from public.notifications where typ = 'netz_motor' group by 1")).map((x) => [x.e, x.n]));
    for (let d = 0; d < 8; d += 1) {
      const tag = (await H.eins("select ($1::date + $2::int)::text t", [heute0, d])).t;
      await H.q("select set_config('tb.heute', $1, false)", [tag]);
      const vorE = await proEmpf();
      for (let k = 0; k < 2; k += 1) {
        const n0 = (await H.eins("select count(*)::int n from public.notifications where typ = 'netz_motor'")).n;
        const z = (await H.eins("select public.netz_motor_ticken() r")).r;
        const n1 = (await H.eins("select count(*)::int n from public.notifications where typ = 'netz_motor'")).n;
        notif.push({ tag, k, z, neu: n1 - n0 });
      }
      const nachE = await proEmpf();
      notif.push({ tag, tagSumme: true, proPerson: [...nachE].map(([e, n]) => n - (vorE.get(e) || 0)) });
    }
    await H.q("select set_config('tb.heute', '2026-12-02', false)");
  }, 600_000);

  it("⑥ R3a : le premier passage réel fixe echt_seit et ne sonne pas ; ≤ 10 cloches / passage, ≤ 3 / personne / jour", async () => {
    expect(notif.vorUhr.echt_seit).toBe(null);
    const p = notif.filter((x) => !x.tagSumme); const t = notif.filter((x) => x.tagSumme);
    expect(p.every((x) => x.z.lauf === "echt")).toBe(true);
    expect(p.filter((x) => x.tag === p[0].tag).map((x) => x.neu)).toEqual([0, 0]);
    expect(p.map((x) => x.neu).reduce((a, b) => a + b, 0)).toBeGreaterThan(0);   // le réel sonne vraiment ensuite
    for (const x of p) expect(x.neu, J(x)).toBeLessThanOrEqual(10);
    for (const x of t) for (const n of x.proPerson) expect(n, J(x)).toBeLessThanOrEqual(3);
  });

  it("⑤ paie : des gestes PROPOSÉS (niveau 1, « vorgeschlagen »), AUCUN exécuté par le moteur ; les garde-fous d'hier, eux, exécutés", async () => {
    const paie = await H.q(`select ablauf_id, aktion, stufe, zustand, erledigt_von, schutz from public.netz_motor_aktionen
      where ablauf_id = any ($1) and not simuliert`, [PAIE_ABL]);
    expect(paie.length).toBeGreaterThan(0);
    expect(paie.every((x) => x.stufe === 1 && x.schutz === "paie"), J(paie)).toBe(true);
    expect(paie.filter((x) => x.zustand === "ausgefuehrt" || x.erledigt_von === "motor")).toEqual([]);
    expect(paie.some((x) => x.zustand === "vorgeschlagen")).toBe(true);
    // la base n'en crée aucun (paie = 0) — c'est 000520 qui la fait suivre
    const k = await H.eins(`select count(*) filter (where zustand = 'ausgefuehrt' and stufe = 3)::int n from public.netz_motor_aktionen where ablauf_id in ('nachtrag', 'banc_kunde', 'banc_neu') and not simuliert`);
    expect(k.n).toBeGreaterThan(0);
  });

  it("⑤ aucun chemin d'exécution du moteur pour la paie : un geste de paie forcé « wartet » échu → netz_motor_ausfuehren(…, 'motor') = « vorgeschlagen »", async () => {
    const id = (await H.eins(`insert into public.netz_motor_aktionen (schluessel, aktion, ablauf_id, nr, anlass, stufe, zustand, simuliert, faellig_ab, erstellt_am)
      values ('erinnern:banc:paie_forciert', 'erinnern', 'urlaub_antrag', 1, 'banc', 3, 'wartet', false, now() - interval '1 hour', now()) returning id`)).id;
    expect((await H.eins("select public.netz_motor_ausfuehren($1, 'motor') r", [id])).r).toBe("vorgeschlagen");
    expect(await H.eins("select stufe, zustand, empfaenger from public.netz_motor_aktionen where id = $1", [id])).toEqual({ stufe: 1, zustand: "vorgeschlagen", empfaenger: null });
    // un passage complet ne l'exécute pas non plus
    await H.q("select public.netz_motor_ticken()");
    expect((await H.eins("select zustand from public.netz_motor_aktionen where id = $1", [id])).zustand).toBe("vorgeschlagen");
    // l'étape de paie s'ouvre (suivie) ; la base ne l'ouvre pas
    expect((await H.eins("select public.netz_motor_vorgang_oeffnen('vorschuss', 2, 'banc_offen', null, 'motor', null) r")).r).toMatch(UUID);
    expect((await B.eins("select public.netz_motor_vorgang_oeffnen('vorschuss', 2, 'banc_offen', null, 'motor', null) r")).r).toBe(null);
  });
});

describe("NETZ · netz-echt-alles — ⑦ R3 : une évaluation par transaction, rien par élément", () => {
  it("⑦ tous les niveaux (275 × 4) en une instruction : UNE évaluation de la décision ; app_config lue autant de fois pour 20 que pour 275 éléments ; un passage : UNE", async () => {
    const scans = "(select sum(pg_stat_get_xact_numscans(x))::int from (select 'public.app_config'::regclass::oid x union all select i.indexrelid from pg_index i where i.indrelid = 'public.app_config'::regclass) y)";
    const zaehlen = async (sql, p) => {
      await db.exec("begin");
      try {
        const v = (await H.eins(`select ${scans} ac`)).ac;
        const r = await H.eins(sql, p);
        const n = await H.eins(`select ${scans} ac, current_setting('josan.netz_echt_alles_lesungen', true) a, current_setting('josan.netz_echt_lesungen', true) e,
          current_setting('josan.netz_schutz_lesungen', true) l`);
        return { ac: n.ac - v, a: n.a, e: n.e, l: n.l, r };
      } finally { await db.exec("commit"); }
    };
    const sql = `select count(*)::int n, count(*) filter (where (s ->> 'stufe')::int = 3)::int drei from (select public.netz_motor_stufe(k.aktion, e.a, e.n, null, false) s
      from jsonb_to_recordset($1::jsonb) e(a text, n int) cross join unnest(array['starten', 'schliessen', 'weitergeben', 'erinnern']) k(aktion)) x`;
    const klein = await zaehlen(sql, [J(ELEMENTE.slice(0, 20))]);
    const gross = await zaehlen(sql, [J(ELEMENTE)]);
    expect(gross.r.n).toBe(4 * 275);
    for (const z of [klein, gross]) expect({ a: z.a, e: z.e, l: z.l }, J(z)).toEqual({ a: "1", e: "1", l: "1" });
    expect(gross.ac).toBe(klein.ac);
    // un passage avec du travail : des étapes échues (paie, garde-fou, non classé) à juger
    for (const [i, a] of ["urlaub_antrag", "nachtrag", "banc_neu", "fahrzeug", "vorschuss", "banc_kunde"].entries()) {
      await H.q(`insert into public.netz_motor_vorgaenge (ablauf_id, nr, anlass, herkunft, funktion_id, traeger, frist, eroeffnet_am)
        values ($1, 1, $2, 'motor', 'verwaltung', $3, '2026-11-20', '2026-11-20 08:00+00')`, [a, `r3_${i}`, VW]);
    }
    const a0 = (await H.eins("select count(*)::int n from public.netz_motor_aktionen")).n;
    await H.q("select set_config('tb.heute', '2026-12-14', false)");
    const lauf = await zaehlen("select public.netz_motor_ticken() r");
    await H.q("select set_config('tb.heute', '2026-12-02', false)");
    expect((await H.eins("select count(*)::int n from public.netz_motor_aktionen")).n - a0, J(lauf.r)).toBeGreaterThan(1);
    expect(lauf.a, J(lauf)).toBe("1");
    console.log(`⑦ ${gross.r.n} niveaux en une instruction : décision évaluée ${gross.a} fois, app_config ${gross.ac} lecture(s) (${klein.r.n} niveaux : ${klein.ac}) ; un passage : ${lauf.a}`);
  });
});

describe("NETZ · netz-echt-alles — ⑧ le jumeau suit (schalter.alles)", () => {
  it("⑧ reglerSimulation résout les mêmes niveaux que le serveur (paie 1, garde-fous et « neu » 3) ; sans le drapeau, l'ancien plafond", async () => {
    const v = await H.als("chefin", "select public.netz_zwilling_verlauf(28) r");
    expect(v.schalter).toMatchObject({ alles: true, standard_frei: true, testmodus: false });
    expect(v.stand).toBe((await H.eins("select md5(public.netz_zwilling_verlauf_roh(28, null)::text) s")).s);
    const ein = einstellungVon(v, { werte: v.einstellungen.werte, stufen: v.stufen });
    const raster = [...ELEMENTE.filter((e) => ["urlaub_antrag", "nachtrag", "problem_baustelle", "fahrzeug", "austritt"].includes(e.a)), { a: "banc_neu", n: 1 }, { a: "banc_kunde", n: 1 }];
    const srv = await H.alle(raster);
    const falsch = srv.filter((x) => stufeVon(v, ein, { aktion: x.k, ablauf: x.a, nr: x.n, signal: null }, { stufenSchalter: v.schalter.stufen_an }).stufe !== x.r.stufe);
    expect(falsch.map(J)).toEqual([]);
    expect(srv.some((x) => x.r.stufe === 1) && srv.some((x) => x.r.stufe === 3)).toBe(true);
    const ohne = { ...v, schalter: { ...v.schalter, alles: undefined } };
    expect(stufeVon(ohne, ein, { aktion: "starten", ablauf: "urlaub_antrag", nr: 1 }).stufe).toBe(0);
  });
});

describe("NETZ · netz-echt-alles — ⑨ retour en un clic, ⑩ inverse", () => {
  it("⑨ retour sur la version d'AVANT echt_anwenden (1) : testmodus, défaut 1, §7 d'avant (paie 0), la décision éteinte", async () => {
    // dans une transaction annulée : le même monde sert ensuite au retour sur la version 2
    await db.exec("begin");
    let r; let w; let t; let st; let frei; let roh;
    try {
      await H.q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN.chefin.sub, role: "authenticated" })]);
      await db.exec("set local role authenticated");
      r = (await H.q("select public.netz_steuerung_zurueck(1, 'Zurück in den Testmodus') r"))[0].r;
      await db.exec("reset role");
      w = (await H.eins("select public.netz_motor_werte() r")).r;
      t = (await H.eins("select public.netz_motor_testmodus() r")).r;
      frei = (await H.eins("select public.netz_echt_alles_frei() r")).r;
      st = await H.alle();
      roh = (await H.eins("select public.netz_zwilling_verlauf_roh(28, null) r")).r;
    } finally { await db.exec("rollback"); }
    expect(r).toMatchObject({ zurueck_auf: 1, mit_simulation: false });
    expect(t).toBe(true);
    expect(frei).toBe(false);
    expect(w.stufen_standard).toEqual({ starten: 1, schliessen: 1, erinnern: 1, weitergeben: 1 });
    expect(st.every((x) => x.r.stufe <= 1)).toBe(true);
    expect(st.filter((x) => x.r.schutz === "paie").every((x) => x.r.stufe === 0)).toBe(true);
    expect(st.filter((x) => x.r.schutz !== "paie").every((x) => x.r.stufe === 1)).toBe(true);
    expect(roh.schalter).not.toHaveProperty("alles");
    expect((await H.eins("select public.netz_echt_alles_frei() r")).r).toBe(true);   // annulé : toujours en vigueur
  });

  it("⑨ retour sur la version d'AVANT echt_alles (2) : la décision du 02.12 telle quelle — réel, défaut 3 ⇔ darf_3, §7 ≤ 1, paie 0 ; un nouvel appel ne réapplique rien", async () => {
    const r = await H.als("chefin", "select public.netz_steuerung_zurueck(2, 'Zurück auf die Entscheidung 02.12') r");
    expect(r, J(r)).toMatchObject({ zurueck_auf: 2, mit_simulation: false });
    expect((await H.eins("select public.netz_motor_testmodus() r")).r).toBe(false);
    expect((await H.eins("select public.netz_motor_werte() r")).r.stufen_standard).toEqual({ starten: 3, schliessen: 3, erinnern: 3, weitergeben: 3 });
    expect((await H.eins("select public.netz_echt_alles_frei() r")).r).toBe(false);
    expect((await H.eins("select public.netz_echt_standard_frei() r")).r).toBe(true);
    // les mêmes niveaux que sous la décision du 02.12 avant 000520 (les 275 éléments, à l'octet) — le modèle d'avant (étape ajoutée retirée)
    await H.q("update public.tagesbericht_ablaeufe a set schritte = b.schritte from (select $1::jsonb schritte) b where a.id = 'problem_baustelle'", [J(PROBLEM)]);
    expect(J(await H.alle())).toBe(J(aus.nach[0].stufen));
    expect(await H.als("chefin", "select public.netz_echt_status() r")).toEqual({ echt: true, automatisch: true });
    expect((await H.eins("select public.netz_zwilling_verlauf_roh(28, null) r")).r.schalter).not.toHaveProperty("alles");
    expect(await H.roh("select public.netz_echt_alles_anwenden() r")).toMatchObject({ version: 3, schon_angewendet: true, in_kraft: false });
    expect((await H.q("select version, art, zurueck_auf from public.netz_steuerung_versionen order by version")).map((x) => `${x.version}:${x.art}:${x.zurueck_auf ?? "-"}`))
      .toEqual(["1:ausgangslage:-", "2:anwenden:-", "3:anwenden:-", "4:zurueck:2"]);
  });

  it("⑩ inverse : 55000 sous la clé ; clé AUS → corps d'avant à l'octet, quatre fonctions retirées, AUCUNE version effacée", async () => {
    expect(INV).toMatch(/55000/);
    await expect(db.exec(INV)).rejects.toMatchObject({ code: "55000" });
    await H.q("update public.app_config set value = value - $1 where key = 'read_from'", [CLE]);
    await db.exec(INV);
    const avant = {
      netz_motor_stufe: "20261202000510_netz_echt_anwenden_2.sql", netz_motor_stufen_schutz: "20261201001300_netz_motor_schutz_stufen.sql",
      netz_motor_stufe_setzen: "20261201003400_netz_steuerung_4.sql", netz_motor_vorgang_oeffnen: "20261202000400_netz_perf_lauf.sql",
      netz_steuerung_zurueck: "20261201003700_netz_steuerung_5.sql", netz_zwilling_verlauf_roh: "20261202000500_netz_echt_anwenden.sql",
      netz_echt_status: "20261202000500_netz_echt_anwenden.sql",
    };
    for (const [n, f] of Object.entries(avant)) {
      expect(await SRC(H, n), n).toBe(korpus(lies("migrations", f), n));
      expect(await SRC(H, n), n).toBe(await SRC(B, n));   // = la base (35c22e004f)
    }
    expect((await H.eins("select count(*)::int n from pg_proc where proname like 'netz_echt_alles%'")).n).toBe(0);
    expect((await H.eins("select count(*)::int n from public.netz_steuerung_versionen")).n).toBe(4);
    expect((await H.eins("select version from public.netz_echt_alles where id = 1")).version).toBe(3);
    // les droits d'avant, réémis à l'identique
    const recht = async (W) => W.q(`select p.proname, p.proacl::text acl from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname = any ($1) order by 1`, [Object.keys(avant)]);
    expect(await recht(H)).toEqual(await recht(B));
  });
});
