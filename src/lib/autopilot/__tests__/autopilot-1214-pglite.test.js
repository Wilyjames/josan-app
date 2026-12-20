// ============================================================
//  Z1 · AUTO-1214 (14.12.2026) — 20261214120000 (clé maîtresse, lecteur commun) et 20261214120100 (le Netz seul, sauf la paie),
//  sur l'arbre ENTIER des migrations (PGlite). Modèles d'Abläufe : l'instantané prod du 28.11 (déjà au banc 000900).
//   ① les fichiers : additifs, aucun DELETE, search_path '', REVOKE public/anon, RLS + tabellen_klassen, inverses sans effacement
//   ② autopilot_an / autopilot_tx : maîtresse ET domaine ; netz = maîtresse seule ; lohn / paie / inconnu → faux ; droits
//   ③ clé AUS : netz_motor_stufe, netz_vorschlaege_folgen_an, netz_automatik_heute À L'OCTET des corps d'hier (inverse joué)
//   ④ clé AN : paie jamais au-dessus d'hier ; « neu » jamais promu ; hors paie = le niveau du réglage ; unumkehrbar / kunde ≤ 2 ;
//      la clé des niveaux du Netz AUS → rien n'est promu
//   ⑤ les gestes « vorgeschlagen » repris (wartet ; niveau 2 = Einspruch) ; paie reste ; les propositions suivent ; Cockpit
//  NB (17.12.2026) : « Projekte garde son niveau » et « lignes de la propriétaire intouchées » sont remplacées par la décision du
//  17.12 (AUTO-MAX, clé vernetzung:auto_max_1217, 20261217202100) — voir les deux notes dans le corps ; aucun test retiré.
//  DONNÉES INVENTÉES (comptes de banc _welt.js) ; aucune personne réelle, aucune donnée de paie lue.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";

const J = (x) => JSON.stringify(x);
const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const M0 = "20261214120000_autopilot_meister.sql";
const M1 = "20261214120100_autopilot_netz.sql";
const M2 = "20261214120200_autopilot_autonomie.sql";
const PROD = JSON.parse(lies("src/lib/zwilling/__tests__/fixtures/ablaeufe-prod-20261128-schutz.json")).ablaeufe;
const MEISTER = "zwilling:autopilot_1214";
const KEYS = { "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:netz": "an", "netz:motor_1201": "an",
  "netz:stufen_1201": "an", "netz:zwilling_verlauf_1201": "an", "netz:echtbetrieb_freigabe": "an", "netz:steuerung_1201": "an",
  "netz:schutz_erweitert_1202": "an", "netz:echt_anwenden_1202": "an" };
const ALT = "2026-11-29T08:00:00Z";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
const als = async (k, sql, p) => {
  await db.exec("begin");
  try {
    if (k === "anon") await db.exec("set local role anon");
    else {
      await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[k].sub, role: "authenticated" })]);
      await db.exec("set local role authenticated");
    }
    const r = (await q(sql, p))[0].r;
    await db.exec("commit");
    return r;
  } catch (e) { await db.exec("rollback"); return `${e.code}`; }
};
const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
const ohne = (k) => q("update public.app_config set value = value - $1 where key = 'read_from'", [k]);
const vorschlag = async (tun, ablauf, nr, anlass, quelle, erstellt = ALT) => (await eins(
  `insert into public.tagesbericht_netz_vorschlaege (tun, ablauf_id, nr, anlass, quelle, stufe, erstellt_am) values ($1, $2, $3, $4, $5, 1, $6) returning id`,
  [tun, ablauf, nr, anlass, quelle, erstellt])).id;

/** Le juge sur toute la grille : chaque Ablauf × étape × geste (signal nul), et les départs. */
const GRILLE = `select a.id ablauf, g.aktion, s.nr, public.netz_motor_stufe(g.aktion, a.id, s.nr, null, false) r
  from public.tagesbericht_ablaeufe a
  cross join lateral (select (e ->> 'nr')::int nr from jsonb_array_elements(a.schritte) e) s
  cross join (values ('starten'), ('erinnern'), ('weitergeben'), ('schliessen')) g(aktion)
  order by 1, 2, 3`;
const grille = async () => q(GRILLE);

beforeAll(async () => {
  db = await weltAufbauen();
  await q(`create or replace function public.tagesbericht_heute() returns date language sql stable set search_path = ''
    as $$ select coalesce(nullif(current_setting('tb.heute', true), ''), ((now() at time zone 'Europe/Berlin')::date)::text)::date $$`);
  await q("select set_config('tb.heute', '2026-12-14', false)");
  await schalter(KEYS);
  const funktionen = [...new Set(PROD.flatMap((a) => a.schritte.map((x) => x.funktion_id ?? x[0])))];
  for (const [i, f] of funktionen.entries()) {
    await q("insert into public.tagesbericht_funktionen (id, name, position) values ($1, $1, $2) on conflict do nothing", [f, i + 1]);
    await q(`insert into public.tagesbericht_zuordnungen (id, profil_id, funktion_id, art, gueltig_ab, rang) values
      (gen_random_uuid(), $1, $2, 'haupt', '2026-01-01', null)`, [KONTEN.teamleiter.sub, f]);
  }
  for (const a of PROD) {
    await q("insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values ($1, $2, 1, $3::jsonb) on conflict do nothing",
      [a.id, a.name, J(a.schritte.map((s, i) => ({ nr: s.nr ?? i + 1, funktion_id: s.funktion_id ?? s[0], titel: s.titel ?? s[1], frist_werktage: 1 })))]);
  }
  await eins("select public.netz_echt_anwenden() r");   // la décision du 02.12 (niveau 3 par défaut), SANS « tous les Abläufe » : les classes brident
  await q(`insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values ('banc_neu', 'Banc neu', 1,
    '[{"nr":1,"funktion_id":"verwaltung","titel":"Vorgang bearbeiten","frist_werktage":1}]') on conflict do nothing`);
  await eins("select public.netz_motor_ticken() r");
}, 1_800_000);
afterAll(async () => { await db?.close(); });

describe("① les fichiers", () => {
  for (const f of [M0, M1, M2]) {
    it(`${f} : additif, aucun DELETE, search_path '', REVOKE ; inverse sans effacement de ligne`, () => {
      const code = lies(`supabase/migrations/${f}`).split("\n").filter((l) => !l.trim().startsWith("--")).join("\n");
      expect(code).not.toMatch(/\bdelete\s+from\b/i);
      expect(code).not.toMatch(/\b(drop|truncate)\s+(table|function|policy|column)/i);
      expect(code).not.toMatch(/public\.(lohn|abwesenheit|stundenzettel|zeitbefund|urlaub)|lohnsaetze|kvs:/i);   // aucune table de paie lue (les NOMS d'ancres de paie, eux, sont cités pour les exclure)
      const defs = [...code.matchAll(/create or replace function public\.(\w+)\(/g)].map((m) => m[1]);
      expect(defs.length).toBeGreaterThan(0);
      const securityDefiner = (code.match(/security definer/g) || []).length;
      expect((code.match(/set search_path = ''/g) || []).length).toBe(securityDefiner);
      for (const d of new Set(defs)) expect(code, d).toMatch(new RegExp(`revoke all on function public\\.%s|revoke all on function public\\.${d}\\(`));
      const inv = lies(`supabase/rollback/${f.replace(".sql", "_inverse.sql")}`);
      expect(inv).not.toMatch(/\bdelete\s+from\b|\btruncate\b|drop\s+table/i);
    });
  }
  it("la table neuve : RLS, aucun accès direct pour le client, tabellen_klassen", async () => {
    expect((await eins("select relrowsecurity r from pg_class where oid = 'public.zwilling_autopilot_uhr'::regclass")).r).toBe(true);
    expect((await eins("select klasse r from public.tabellen_klassen where tabelle = 'zwilling_autopilot_uhr'")).r).toBe("system");
    expect(await als("master", "select count(*)::int r from public.zwilling_autopilot_uhr")).toBe("42501");
    expect(await als("anon", "select count(*)::int r from public.zwilling_autopilot_uhr")).toBe("42501");
  });
});

describe("② le lecteur commun", () => {
  const an = async (d) => (await eins("select public.autopilot_an($1) a, public.autopilot_tx($1) t", [d]));
  it("AUS : tout faux ; maîtresse seule : netz vrai, domaines faux ; maîtresse + domaine : vrai ; lohn / paie / inconnu : faux", async () => {
    for (const d of ["netz", "plan", "geld", "lohn", "paie", "x", null]) expect(await an(d)).toEqual({ a: false, t: false });
    expect((await eins("select public.zwilling_autopilot_an() a, public.zwilling_autopilot_tx() t"))).toEqual({ a: false, t: false });
    await schalter({ [MEISTER]: "an" });
    expect(await an("netz")).toEqual({ a: true, t: true });
    for (const d of ["plan", "terrain", "ln", "geld", "res", "verw", "komm"]) expect(await an(d)).toEqual({ a: false, t: false });
    await schalter({ "autopilot:plan_1214": "an", "autopilot:lohn_1214": "an", "autopilot:paie_1214": "an" });
    expect(await an("plan")).toEqual({ a: true, t: true });
    expect(await an("geld")).toEqual({ a: false, t: false });
    for (const d of ["lohn", "paie"]) expect(await an(d)).toEqual({ a: false, t: false });
    await schalter({ [MEISTER]: "ein" });
    expect(await an("plan")).toEqual({ a: false, t: false });
    await ohne(MEISTER); for (const k of ["autopilot:plan_1214", "autopilot:lohn_1214", "autopilot:paie_1214"]) await ohne(k);
  });
  it("une bascule dans la transaction est vue tout de suite (cache de l'instruction)", async () => {
    await db.exec("begin");
    const a = (await eins("select public.zwilling_autopilot_tx() r")).r;
    await schalter({ [MEISTER]: "an" });
    const b = (await eins("select public.zwilling_autopilot_tx() r")).r;
    await db.exec("rollback");
    expect([a, b]).toEqual([false, true]);
  });
  it("refus · anon et authenticated : 42501 sur chaque lecteur", async () => {
    for (const k of ["anon", "master", "ma"]) {
      for (const f of ["public.zwilling_autopilot_an()", "public.autopilot_an('netz')", "public.autopilot_tx('netz')", "public.zwilling_autopilot_tx()",
        "public.netz_autopilot_nachziehen()", "public.zwilling_autopilot_seit()"]) expect(await als(k, `select ${f}::text r`), `${k} ${f}`).toBe("42501");
    }
  });
});

describe("③ clé AUS : les corps d'hier, à l'octet", () => {
  it("netz_motor_stufe sur toute la grille, netz_vorschlaege_folgen_an : identiques avec l'inverse joué", async () => {
    const jetzt = J(await grille());
    const folgenAn = (await eins("select public.netz_vorschlaege_folgen_an() r")).r;
    await db.exec("begin");
    await db.exec(lies(`supabase/rollback/${M1.replace(".sql", "_inverse.sql")}`));
    const hier = J(await grille());
    const folgenHier = (await eins("select public.netz_vorschlaege_folgen_an() r")).r;
    await db.exec("rollback");
    expect(jetzt).toBe(hier);
    expect(folgenAn).toBe(folgenHier);
    expect(jetzt).not.toContain("autopilot");
  });
});

describe("④ clé AN : le Netz seul, sauf la paie", () => {
  let aus; let an; let projekte;
  beforeAll(async () => {
    projekte = new Set((await q("select a.id from public.tagesbericht_ablaeufe a where public.netz_autopilot_projekte(a.id)")).map((x) => x.id));
    aus = await grille();
    await schalter({ [MEISTER]: "an" });
    an = await grille();
    await ohne(MEISTER);
  });
  it("la grille a de la paie, des classes bridées et du libre (sinon le banc ne prouve rien)", () => {
    const sch = new Set(aus.map((z) => z.r.schutz));
    expect(sch.has("paie")).toBe(true);
    expect(aus.some((z) => z.r.schutz && z.r.schutz !== "paie" && z.r.stufe === 1 && z.r.gewollt === 3)).toBe(true);
  });
  it("paie : exactement le niveau d'hier (≤ 1), jamais promue ; « neu » : identique", () => {
    aus.forEach((z, i) => {
      if (z.r.schutz === "paie" || z.r.schutz === "neu") {
        expect(an[i].r.stufe, `${z.ablauf} ${z.aktion} ${z.nr}`).toBe(z.r.stufe);
        expect(an[i].r.stufe).toBeLessThanOrEqual(1);
        expect(an[i].r.autopilot).toBeUndefined();
      }
    });
  });
  it("hors paie : le niveau du réglage (gewollt) ; unumkehrbar / kunde au plus 2 (Einspruch) ; jamais en dessous d'hier", () => {
    let promu = 0;
    aus.forEach((z, i) => {
      const r = an[i].r;
      expect(r.stufe).toBeGreaterThanOrEqual(z.r.stufe);
      if (z.r.schutz === "paie" || z.r.schutz === "neu") return;
      if (projekte.has(z.ablauf)) { expect(r.stufe, `Projekte ${z.ablauf}`).toBe(z.r.stufe); expect(r.autopilot).toBeUndefined(); return; }   // décision de la propriétaire : Projekte garde son niveau d'hier
      const ziel = Math.min(z.r.gewollt, ["unumkehrbar", "kunde"].includes(z.r.schutz) ? 2 : 3);
      expect(r.stufe, `${z.ablauf} ${z.aktion} ${z.nr} ${z.r.schutz}`).toBe(Math.max(z.r.stufe, ziel));
      expect(r.autopilot).toBe(true);
      expect(r.darf_3).toBe(r.stufe >= 3);
      if (r.stufe > z.r.stufe) promu += 1;
    });
    expect(promu).toBeGreaterThan(0);
  });
  it("Projekte : la grille en a (nachtrag, projekt_…), aucun de leurs gestes n'est promu", () => {
    expect(projekte.size).toBeGreaterThan(0);
    expect(aus.some((z) => projekte.has(z.ablauf))).toBe(true);
    aus.forEach((z, i) => { if (projekte.has(z.ablauf)) expect(an[i].r.stufe, `${z.ablauf} ${z.aktion} ${z.nr}`).toBe(z.r.stufe); });
  });
  it("une seule échelle : le domaine Abläufe sous 4 (réglage Selbstständigkeit) → le Netz fait comme hier", async () => {
    await q("insert into public.zwilling_selbststaendigkeit (bereich, stufe, version, grund) values ('ablaeufe', 3, 900, 'Banc')");
    await schalter({ [MEISTER]: "an" });
    const drei = await grille();
    await q("insert into public.zwilling_selbststaendigkeit (bereich, stufe, version, grund) values ('ablaeufe', null, 901, 'Banc')");
    const wieder = await grille();
    await ohne(MEISTER);
    expect(J(drei)).toBe(J(aus));
    expect(J(wieder)).toBe(J(an));
  });
  it("garde-fou : la clé des niveaux du Netz AUS → rien n'est promu", async () => {
    await schalter({ [MEISTER]: "an", "netz:stufen_1201": "aus" });
    const g = await grille();
    await schalter({ "netz:stufen_1201": "an" }); await ohne(MEISTER);
    expect(g.every((z) => z.r.stufe <= 1)).toBe(true);
  });
});

describe("⑤ gestes repris, propositions, Cockpit", () => {
  let lohnGeste; let freiGeste; let einspruchGeste; let V;
  beforeAll(async () => {
    const zeile = (aus) => aus;
    void zeile;
    const g = await grille();
    const pick = (f) => g.find((z) => f(z.r) && z.aktion === "erinnern");
    const lohn = pick((r) => r.schutz === "paie");
    const frei = pick((r) => r.schutz && !["paie", "neu", "unumkehrbar", "kunde"].includes(r.schutz) && r.stufe === 1 && r.gewollt === 3);
    const unum = pick((r) => ["unumkehrbar", "kunde"].includes(r.schutz) && r.stufe === 1 && r.gewollt === 3);
    const ins = async (key, z) => (await eins(`insert into public.netz_motor_aktionen (schluessel, aktion, ablauf_id, nr, anlass, stufe, gewollt, schutz, simuliert, zustand, erstellt_am)
      values ($1, 'erinnern', $2, $3, 'banc:auto', 1, 3, $4, false, 'vorgeschlagen', now() - interval '3 days') returning id`, [key, z.ablauf, z.nr, z.r.schutz])).id;
    lohnGeste = await ins("banc:auto:lohn", lohn);
    freiGeste = await ins("banc:auto:frei", frei);
    einspruchGeste = unum ? await ins("banc:auto:unum", unum) : null;
    V = {
      lohn: await vorschlag("starten", "monatsabschluss_lohn", 1, "monatlich:2026-12", "kalender:monatlich"),
      neu: await vorschlag("melden", "banc_neu", 1, "banc:n-1", "glocke:banc_signal"),
    };
  });
  const zustand = async (id) => eins("select zustand, stufe, faellig_ab is not null f, faellig_ab > now() + interval '1 hour' spaet from public.netz_motor_aktionen where id = $1", [id]);
  it("clé AUS : rien n'est repris ; netz_autopilot_nachziehen ne fait rien", async () => {
    expect((await eins("select public.netz_autopilot_nachziehen() r")).r).toMatchObject({ nachgezogen: 0, lauf: "aus" });
    expect((await zustand(freiGeste)).zustand).toBe("vorgeschlagen");
  });
  it("clé AN : libre → wartet dû tout de suite ; irréversible / client → wartet après le délai d'Einspruch ; paie → reste", async () => {
    await schalter({ [MEISTER]: "an" });
    const r = (await eins("select public.netz_vorschlaege_folgen() r")).r;
    expect(r.lauf).toBe("gelaufen");
    expect(r.nachgezogen).toBeGreaterThanOrEqual(1);
    expect(await zustand(lohnGeste)).toMatchObject({ zustand: "vorgeschlagen", stufe: 1 });
    expect(await zustand(freiGeste)).toMatchObject({ zustand: "wartet", stufe: 3, f: true, spaet: false });
    if (einspruchGeste) expect(await zustand(einspruchGeste)).toMatchObject({ zustand: "wartet", stufe: 2, spaet: true });
    expect((await eins("select an_seit is not null r from public.zwilling_autopilot_uhr")).r).toBe(true);
  });
  it("point 3 : étape morte (fermeture refusée, 14 jours sans rien) → nicht mehr verfolgt par le moteur ; paie et étape récente : restent", async () => {
    await ohne(MEISTER);
    const g = await grille();
    const lohn = g.find((z) => z.r.schutz === "paie");
    const frei = g.find((z) => z.r.schutz !== "paie" && z.r.schutz !== "neu");
    const vg = async (z, tage, key) => {
      const id = (await eins(`insert into public.netz_motor_vorgaenge (ablauf_id, nr, anlass, herkunft, eroeffnet_am) values ($1, $2, $3, 'motor', now() - make_interval(days => $4)) returning id`, [z.ablauf, z.nr, "banc:tot:" + key, tage + 1])).id;
      await q(`insert into public.netz_motor_aktionen (schluessel, aktion, vorgang_id, ablauf_id, nr, anlass, stufe, simuliert, zustand, erstellt_am, erledigt_am, erledigt_von)
        values ($1, 'schliessen', $2, $3, $4, $5, 1, false, 'abgelehnt', now() - make_interval(days => $6), now() - make_interval(days => $6), $7)`,
        ["banc:tot:" + key, id, z.ablauf, z.nr, "banc:tot:" + key, tage, KONTEN.master.sub]);
      return id;
    };
    const tot = await vg(frei, 20, "frei"); const totLohn = await vg(lohn, 20, "lohn"); const jung = await vg(frei, 3, "jung");
    expect((await eins("select public.netz_autopilot_aufraeumen() r")).r).toBe(0);   // clé AUS : rien
    await schalter({ [MEISTER]: "an" });
    expect((await eins("select public.netz_autopilot_aufraeumen() r")).r).toBe(1);
    const st = async (id) => eins("select stand, grund, geschlossen_von from public.netz_motor_vorgaenge where id = $1", [id]);
    expect(await st(tot)).toEqual({ stand: "geschlossen", grund: "tot_autopilot", geschlossen_von: "motor" });
    expect((await st(totLohn)).stand).toBe("offen");
    expect((await st(jung)).stand).toBe("offen");
  });
  it("propositions : paie et non classé restent « offen » ; le Cockpit les dit humaines (lohn / neu)", async () => {
    for (const id of [V.lohn, V.neu]) expect((await eins("select stand r from public.tagesbericht_netz_vorschlaege where id = $1", [id])).r).toBe("offen");
    const h = await als("master", "select public.netz_automatik_heute() r");
    expect(h).toMatchObject({ autopilot: true });
    expect(Number.isInteger(h.automatisch_heute) && Number.isInteger(h.einspruch)).toBe(true);
    const m = Object.fromEntries(h.mensch.map((x) => [x.id, x.grund]));
    expect(m[V.lohn]).toBe("lohn");
    expect(m[V.neu]).toBe("neu");
    expect(J(h)).not.toMatch(/name|titel|profil/i);
  });
  it("clé remise AUS : netz_automatik_heute rend les nombres d'hier seulement (sous la clé d'hier) ; l'horloge s'efface", async () => {
    await ohne(MEISTER);
    expect(await als("master", "select public.netz_automatik_heute() r")).toBe("55000");
    await schalter({ "netz:vorschlaege_folgen_1202": "an" });
    const h = await als("master", "select public.netz_automatik_heute() r");
    expect(Object.keys(h).sort()).toEqual(["laeuft", "motor_heute", "vorschlaege_heute"]);
    await eins("select public.zwilling_autopilot_seit() r");
    expect((await eins("select an_seit r from public.zwilling_autopilot_uhr")).r).toBeNull();
    await ohne("netz:vorschlaege_folgen_1202");
  });
});

describe("⑥ l'autonomie du Zwilling, action par action (§14)", () => {
  const STUFEN = `select k.id, k.art, k.modul, k.domaene, k.herkunft, public.zwilling_autonomie_stufe(k.id) s,
      exists (select 1 from public.zwilling_anker a where a.katalog_id = k.id and a.art = 'regel'
              and a.element in ('lohn_ist_abweichung', 'monat_nicht_abschliessbar', 'lohn_abrechnung_ungesehen', 'abwesenheit_offen')) paie,
      (k.modul in ('projekte', 'projektierung', 'dokumentation', 'bautagebuch') or k.id = '6d7add5cc7'
       or exists (select 1 from public.zwilling_anker a where a.katalog_id = k.id
                  and a.element ~ '^(nachtrag|lv_|abruf|projekt|baustellen_register|neue_baustelle)')) projekte
    from public.zwilling_katalog k order by k.id`;
  it("clé AUS : à l'octet de l'inverse, sur tout le catalogue", async () => {
    const jetzt = J(await q(STUFEN));
    await db.exec("begin");
    await db.exec(lies(`supabase/rollback/${M2.replace(".sql", "_inverse.sql")}`));
    const hier = J(await q(STUFEN));
    await db.exec("rollback");
    expect(jetzt).toBe(hier);
  });
  it("clé AN : chaque action hors paie et hors ligne de la propriétaire ≥ 4 ; paie, lignes eig, alertes et décisions : comme hier", async () => {
    const aus = await q(STUFEN);
    await schalter({ [MEISTER]: "an" });
    const an = await q(STUFEN);
    await ohne(MEISTER);
    expect(aus.length).toBeGreaterThan(1000);
    let frei = 0;
    aus.forEach((z, i) => {
      const ok = z.art === "aktion" && z.modul !== "lohn" && z.herkunft !== "inhaberin" && !z.paie && !z.projekte;
      if (ok) { frei += 1; expect(an[i].s, z.id).toBeGreaterThanOrEqual(4); expect(an[i].s).toBeGreaterThanOrEqual(z.s); }
      else expect(an[i].s, z.id).toBe(z.s);
      if (z.modul === "lohn") expect(an[i].s).toBe(1);
      if (z.paie) expect(an[i].s).toBeLessThanOrEqual(2);
    });
    expect(frei).toBeGreaterThan(500);
  });
  // DÉCISION DU 17.12.2026 (Chefin : « tout selon l'autonomie la plus élevée, sauf la paie ») — elle REMPLACE la décision
  // ci-dessous : sous vernetzung:auto_max_1217, 20261217202100_auto_max_katalog pose chaque ligne hors paie à sa grenze, Projekte et
  // lignes de la Leitung comprises (banc src/__tests__/b51-auto-max/auto-max-pglite.test.js). Ce banc garde l'autopilote SEUL
  // (clé auto_max AUS) : ce qu'il vérifie reste vrai tant que la clé du 17.12 est absente.
  it("Projekte (décision de la propriétaire) : chaque ligne Projekte garde son niveau d'aujourd'hui sous la clé ; la liste est celle du rendu", async () => {
    const aus = await q(STUFEN);
    await schalter({ [MEISTER]: "an" });
    const an = await q(STUFEN);
    await ohne(MEISTER);
    const pa = aus.map((z, i) => [z, an[i]]).filter(([z]) => z.projekte && z.art === "aktion");
    expect(pa.length).toBeGreaterThan(40);                       // le banc doit voir des lignes Projekte
    for (const [z, a] of pa) { expect(a.s, z.id).toBe(z.s); expect(a.s, z.id).toBeLessThanOrEqual(2); }
    for (const id of ["816767e15f", "570320b9c1", "4e19221872", "3a8b9f99c7", "6d7add5cc7", "a833080193"]) {
      const i = aus.findIndex((z) => z.id === id);
      if (i >= 0 && aus[i].herkunft !== "inhaberin") expect(an[i].s, id).toBe(aus[i].s);
    }
    expect((await eins("select public.zwilling_autopilot_projekte('6d7add5cc7') r")).r).toBe(true);
    expect(await als("master", "select public.zwilling_autopilot_projekte('6d7add5cc7')::text r")).toBe("42501");
  });
  it("zwilling_eine_hand_netz : darf vrai pour un Ablauf libre, faux pour un Ablauf Projekte ; paie inchangée", async () => {
    const hand = async (m) => (await eins("select public.zwilling_eine_hand_netz($1) r", [m])).r;
    const libre = (await eins(`select a.element m from public.zwilling_anker a join public.zwilling_katalog k on k.id = a.katalog_id
      where a.art = 'modell' and k.art = 'aktion' and k.herkunft <> 'inhaberin' and public.zwilling_autopilot_frei(k.id) order by a.element limit 1`)).m;
    await schalter({ "zwilling:regler_1213": "an", [MEISTER]: "an" });
    const l = await hand(libre), n = await hand("nachtrag"), pk = await hand("projekt_controlling");
    await ohne(MEISTER);
    const nAus = await hand("nachtrag");
    await ohne("zwilling:regler_1213");
    expect(l.hand.darf, libre).toBe(true);
    expect(n.hand.darf).toBe(false);
    expect(pk.hand.darf).toBe(false);
    expect(n.hand.stufe).toBe(nAus.hand.stufe);
  });
});

describe("⑦ la Selbstständigkeit : un seul réglage 1–5 (global, domaine, Projekte), une seule échelle", () => {
  const FREI = `select k.id from public.zwilling_katalog k where public.zwilling_autopilot_frei(k.id) and not public.zwilling_autopilot_projekte(k.id)
    and k.domaene = $1 and not exists (select 1 from public.zwilling_autonomie a where a.katalog_id = k.id)
    and public.zwilling_stufe5_schwelle(k.id) is null order by k.id limit 1`;
  const stufe = async (id) => (await eins("select public.zwilling_autonomie_stufe($1) r", [id])).r;
  const setzen = (k, st, d = null) => als(k, "select public.zwilling_selbststaendigkeit_setzen($1, $2, 'Banc')::text r", [st, d]);
  const lesen = async (k) => { const r = await als(k, "select public.zwilling_selbststaendigkeit_lesen()::text r"); return r && r[0] === "{" ? JSON.parse(r) : r; };
  it("départs : global 4, projekte 2 ; la table versionnée : RLS, tabellen_klassen, aucun accès direct", async () => {
    expect(await q("select bereich, stufe, version from public.zwilling_selbststaendigkeit where version < 900 order by id")).toEqual([
      { bereich: "global", stufe: 4, version: 1 }, { bereich: "projekte", stufe: 2, version: 1 }]);
    expect((await eins("select klasse r from public.tabellen_klassen where tabelle = 'zwilling_selbststaendigkeit'")).r).toBe("system");
    for (const k of ["master", "anon"]) expect(await als(k, "select count(*)::int r from public.zwilling_selbststaendigkeit")).toBe("42501");
  });
  it("clé AUS : les deux portes répondent 55000 ; le lecteur des fenêtres reste faux", async () => {
    await schalter({ "zwilling:regler_1213": "an" });
    expect(String(await setzen("chefin", 3))).toMatch(/^55000/);
    expect(String(await lesen("chefin"))).toMatch(/^55000/);
    expect((await eins("select public.autopilot_an('plan') r")).r).toBe(false);
  });
  it("droits : seule la Geschäftsführung règle (42501 sinon) ; anon sans porte ; Lohn n'est pas réglable (22023)", async () => {
    await schalter({ "zwilling:regler_1213": "an", [MEISTER]: "an" });
    expect(String(await setzen("master", 3))).toMatch(/^42501/);
    expect(String(await setzen("ma", 3))).toMatch(/^42501/);
    expect(String(await setzen("anon", 3))).toMatch(/^42501/);
    expect(String(await setzen("chefin", 1, "lohn"))).toMatch(/^22023/);
    expect(String(await setzen("chefin", 6))).toMatch(/^22023/);
    expect(String(await setzen("chefin", null))).toMatch(/^22023/);
    await ohne(MEISTER);
  });
  // DÉCISION DU 17.12.2026 (Chefin : « tout selon l'autonomie la plus élevée, sauf la paie ») — elle REMPLACE la décision
  // ci-dessous : sous vernetzung:auto_max_1217, 20261217202100_auto_max_katalog pose chaque ligne hors paie à sa grenze, Projekte et
  // lignes de la Leitung comprises (banc src/__tests__/b51-auto-max/auto-max-pglite.test.js). Ce banc garde l'autopilote SEUL
  // (clé auto_max AUS) : ce qu'il vérifie reste vrai tant que la clé du 17.12 est absente.
  it("global 1→5 : le niveau effectif suit ; Projekte reste 2 ; lohn 1 et ancres de paie ≤ 2 ; lignes de la propriétaire intouchées", async () => {
    await schalter({ "zwilling:regler_1213": "an", [MEISTER]: "an" });
    const frei = (await eins(FREI, ["planung"])).id;
    const proj = (await eins("select k.id from public.zwilling_katalog k where k.modul = 'projekte' and k.art = 'aktion' and k.herkunft <> 'inhaberin' order by k.id limit 1")).id;
    const lohn = (await eins("select k.id from public.zwilling_katalog k where k.modul = 'lohn' order by k.id limit 1")).id;
    const eig = await q("select k.id from public.zwilling_katalog k where k.herkunft = 'inhaberin' order by k.id");
    await ohne(MEISTER);
    const eigAus = []; for (const z of eig) eigAus.push(await stufe(z.id));
    await schalter({ [MEISTER]: "an" });
    const gesehen = [];
    for (const g of [1, 2, 3, 4, 5]) {
      expect(String(await setzen("chefin", g))).toMatch(/^\{/);
      gesehen.push(await stufe(frei));
      expect(await stufe(proj), `projekte @${g}`).toBe(2);
      expect(await stufe(lohn), `lohn @${g}`).toBe(1);
      for (const [i, z] of eig.entries()) expect(await stufe(z.id), `eig ${z.id} @${g}`).toBe(eigAus[i]);
      const paie = await q(`select public.zwilling_autonomie_stufe(a.katalog_id) s from public.zwilling_anker a where a.art = 'regel'
        and a.element in ('lohn_ist_abweichung', 'monat_nicht_abschliessbar', 'lohn_abrechnung_ungesehen', 'abwesenheit_offen')`);
      for (const p of paie) expect(p.s).toBeLessThanOrEqual(2);
    }
    expect(gesehen).toEqual([1, 2, 3, 4, 4]);   // 5 seulement pour une ligne à seuil (zwilling_stufe5)
    await setzen("chefin", 4);
    await ohne(MEISTER); await ohne("zwilling:regler_1213");
  });
  it("un domaine remplace le global ; vide = il suit de nouveau ; le lecteur des fenêtres lit le même niveau (≥ 4)", async () => {
    await schalter({ "zwilling:regler_1213": "an", [MEISTER]: "an", "autopilot:plan_1214": "an" });
    const frei = (await eins(FREI, ["planung"])).id;
    expect((await eins("select public.autopilot_an('plan') a, public.autopilot_tx('plan') t, public.autopilot_stufe('plan') s"))).toEqual({ a: true, t: true, s: 4 });
    await setzen("chefin", 3, "planung");
    expect(await stufe(frei)).toBe(3);
    expect((await eins("select public.autopilot_an('plan') a, public.autopilot_tx('plan') t, public.autopilot_stufe('plan') s"))).toEqual({ a: false, t: false, s: 3 });
    await setzen("chefin", null, "planung");
    expect(await stufe(frei)).toBe(4);
    expect((await eins("select public.autopilot_an('plan') r")).r).toBe(true);
    expect(await q("select stufe, version from public.zwilling_selbststaendigkeit where bereich = 'planung' and version < 900 order by version")).toEqual([
      { stufe: 3, version: 1 }, { stufe: null, version: 2 }]);
    expect((await eins("select count(*)::int r from public.zwilling_regler_verlauf where ziel like 'bereich:%'")).r).toBeGreaterThanOrEqual(8);
    await ohne("autopilot:plan_1214"); await ohne(MEISTER); await ohne("zwilling:regler_1213");
  });
  it("eine_hand : darf vrai au niveau 4, faux au niveau 2 (une seule échelle)", async () => {
    await schalter({ "zwilling:regler_1213": "an", [MEISTER]: "an" });
    const libre = (await eins(`select a.element m from public.zwilling_anker a join public.zwilling_katalog k on k.id = a.katalog_id
      where a.art = 'modell' and public.zwilling_autopilot_frei(k.id) and not public.zwilling_autopilot_projekte(k.id)
        and not exists (select 1 from public.zwilling_autonomie x where x.katalog_id = k.id) order by a.element limit 1`)).m;
    const hand = async () => (await eins("select public.zwilling_eine_hand_netz($1) r", [libre])).r.hand.darf;
    expect(await hand()).toBe(true);
    await setzen("chefin", 2);
    expect(await hand()).toBe(false);
    await setzen("chefin", 4);
    expect(await hand()).toBe(true);
    await ohne(MEISTER); await ohne("zwilling:regler_1213");
  });
  it("l'aperçu : juste pour chaque niveau ; les raisons font le compte ; Lohn affiché 1", async () => {
    await schalter({ "zwilling:regler_1213": "an", [MEISTER]: "an" });
    const r = await lesen("master");
    expect(r.global).toBe(4); expect(r.lohn).toBe(1); expect(r.darf).toBe(false);
    expect((await lesen("chefin")).darf).toBe(true);
    expect(r.vorschau.map((v) => v.stufe)).toEqual([1, 2, 3, 4, 5]);
    const echt = (await eins(`select count(*) filter (where public.zwilling_autonomie_stufe(k.id) >= 4)::int a, count(*)::int n
      from public.zwilling_katalog k where k.art = 'aktion'`));
    expect(r.jetzt.allein).toBe(echt.a);
    expect(r.jetzt.aktionen).toBe(echt.n);
    for (const v of r.vorschau) {
      expect(v.allein + v.bleiben).toBe(v.aktionen);
      expect(Object.values(v.warum).reduce((a, b) => a + b, 0)).toBe(v.bleiben);
      expect(v.allein + v.nach_ja + v.vorschlag).toBe(v.aktionen);
    }
    expect(r.vorschau[0].allein).toBe(0);
    expect(r.vorschau[3]).toEqual(r.jetzt);
    expect(r.jetzt.warum.projekte).toBeGreaterThan(40);
    expect(r.jetzt.warum.lohn).toBeGreaterThanOrEqual(14);
    expect(r.bereiche.find((b) => b.bereich === "projekte")).toMatchObject({ stufe: 2, wirksam: 2 });
    expect(r.bereiche.find((b) => b.bereich === "planung")).toMatchObject({ wirksam: 4 });
    await ohne(MEISTER); await ohne("zwilling:regler_1213");
  });
  it("le réglage ligne par ligne : plus de 23P01 sous la clé ; AUS : 23P01 comme hier", async () => {
    await schalter({ "zwilling:regler_1213": "an" });
    const id = (await eins(FREI, ["ressourcen"])).id;
    const z = (st) => als("chefin", "select public.zwilling_autonomie_setzen($1, $2, 'Banc')::text r", [id, st]);
    expect(String(await z(4))).toMatch(/^23P01/);
    await schalter({ [MEISTER]: "an" });
    expect(String(await z(4))).toMatch(/^\{/);
    expect(await stufe(id)).toBe(4);
    expect(String(await z(2))).toMatch(/^\{/);
    expect(await stufe(id)).toBe(2);      // la ligne garde SON réglage, même sous un global 4
    await ohne(MEISTER); await ohne("zwilling:regler_1213");
  });
});

describe("⑧ l'interface du lecteur unique (20261214120400)", () => {
  it("autopilot_darf : maîtresse + domaine + niveau ≥ nötig ; lohn / inconnu / hors 1..5 : faux ; fermé au client", async () => {
    const darf = async (d, n) => (await eins("select public.autopilot_darf($1, $2) r", [d, n])).r;
    expect(await darf("netz", 4)).toBe(false);
    await schalter({ [MEISTER]: "an", "autopilot:plan_1214": "an" });
    expect([await darf("netz", 4), await darf("netz", 5), await darf("plan", 4), await darf("geld", 1)]).toEqual([true, false, true, false]);
    await q("insert into public.zwilling_selbststaendigkeit (bereich, stufe, version, grund) values ('planung', 3, 950, 'Banc')");
    expect([await darf("plan", 3), await darf("plan", 4)]).toEqual([true, false]);
    for (const [d, n] of [["lohn", 1], ["paie", 1], ["x", 1], ["plan", 0], ["plan", 6], [null, 1]]) expect(await darf(d, n), `${d} ${n}`).toBe(false);
    await q("insert into public.zwilling_selbststaendigkeit (bereich, stufe, version, grund) values ('planung', null, 951, 'Banc')");
    for (const k of ["master", "anon"]) expect(await als(k, "select public.autopilot_darf('netz', 1)::text r")).toBe("42501");
    await ohne(MEISTER); await ohne("autopilot:plan_1214");
  });
  it("autopilot_stufen_lesen : {} AUS ; les huit niveaux AN ; anon et sans profil refusés", async () => {
    expect(await als("master", "select public.autopilot_stufen_lesen()::text r")).toBe("{}");
    await schalter({ [MEISTER]: "an" });
    const r = JSON.parse(await als("ma", "select public.autopilot_stufen_lesen()::text r"));
    expect(Object.keys(r).sort()).toEqual(["geld", "komm", "ln", "netz", "plan", "res", "terrain", "verw"]);
    for (const v of Object.values(r)) expect(v).toBeGreaterThanOrEqual(1);
    expect(String(await als("anon", "select public.autopilot_stufen_lesen()::text r"))).toMatch(/^42501/);
    expect(String(await als("ohne", "select public.autopilot_stufen_lesen()::text r"))).toMatch(/^42501/);
    await ohne(MEISTER);
  });
});
