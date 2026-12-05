// ============================================================
//  M14 (05.12) — LA GARDE LOHN / GELD SUR LA PROD afd5b1e51c, CLÉS DE L'INT5 AN. BANC SEUL, LECTURE SEULE : aucun code de prod,
//  aucune donnée de paie (le monde est inventé : volume du réseau + modèles prod du 28.11 — ids, noms, titres, aucune personne).
//  CARTE : la carte EXACTE de la prod (bus @612e8ef832, travail/M4/controle/carte-prod-afd5b1e51c-0801.json, md5 ef46ff04285f), plus
//  les deux changements d'après (netz:qe_saisie_1202 = aus ; netz:zurueck_garde_1205 = an, lot 29 posé 08:09Z) :
//  fixtures/carte-prod-20261205-0810.json (1 371 clés ; drapeaux et dates seulement, aucun secret, aucune personne).
//   ① aucune fonction du réseau (netz_*, tagesbericht_netz_*, zwilling_*) n'écrit dans une table de paie : (a) aucun
//      INSERT / UPDATE / DELETE / TRUNCATE / MERGE / COPY vers une table de paie dans leur corps ; aucun EXECUTE dynamique qui
//      nomme une table de paie ; (b) au jeu (moteur, décision, Steuerung, réglage, sortes de demandes, verlauf), dans UNE
//      transaction : 0 ligne insérée, modifiée ou effacée dans les tables de paie, et le KV de paie (app_state) identique
//   ② netz_motor_stufe plafonne la paie et l'argent à 1 : chaque élément vivant que le juge classe paie / geld / kunde, et un
//      pas classé « geld » par l'Einstufung, avec des lignes de niveau forcées à 3 et le défaut à 3, pour les 4 gestes :
//      stufe ≤ 1 et darf_3 faux ; contre-épreuve : clé netz:geld_stufe1_1204 AUS, l'argent remonte à 3 (le banc mord)
//   ③ tagesbericht_netz_antrag_arten ne lit que id et typ : (a) les clés JSON du corps = {netz:antrag_art_1204, antraege, id,
//      typ} ; (b) la réponse ne porte que des sortes ; changer statut, dates, montant, motif, nom, fichier : réponse identique
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";

const J = (x) => JSON.stringify(x);
const lies = (p) => fs.readFileSync(path.join(process.cwd(), p), "utf8");
const PROD = JSON.parse(lies("src/lib/zwilling/__tests__/fixtures/ablaeufe-prod-20261128-schutz.json")).ablaeufe;
const CARTE_PROD = JSON.parse(lies("src/lib/zwilling/__tests__/fixtures/carte-prod-20261205-0810.json"));
const PSCHRITTE = (a) => a.schritte.map((s, i) => ({ nr: s.nr ?? i + 1, funktion_id: s.funktion_id ?? s[0], titel: s.titel ?? s[1], frist_werktage: 1 }));
const BASIS = { "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:netz": "an", "netz:motor_1201": "an",
  "netz:stufen_1201": "an", "netz:zwilling_verlauf_1201": "an", "netz:echtbetrieb_freigabe": "an", "netz:steuerung_1201": "an",
  "netz:leitstand_1201": "an", "netz:leitung_entscheid_1201": "an", "netz:schutz_erweitert_1202": "an", "netz:echt_anwenden_1202": "an",
  "zwilling:rejeu_reglage_1203": "an" };
export const INT5 = ["netz:geld_stufe1_1204", "netz:antrag_art_1204", "netz:cockpit_alle_1204", "netz:kette_start_d2_1204",
  "netz:pause_fragt_1204", "netz:regel_server_1204", "netz:schritt_ende_1204", "netz:urlaub_storno_ende_1204", "ui:knopf_grund_1204",
  "zwilling:eskalation_1204", "zwilling:gleichlauf_signal_weg_1204", "zwilling:katalog_1204", "zwilling:lernen_komplett_1204",
  "zwilling:signal_schwelle_1204", "zwilling:steuerung_tempo_1204", "zwilling:was_waere_komplett_1204", "fuhrpark:tuev_60_server_1204",
  "fuhrpark:fuehrerschein_60_server_1204", "material:miete_ende_server_1204", "fuhrpark:adac_frist_1204", "material:bestand_niedrig_server_1204"];
/** Les tables de paie : nom de table (schéma public) qui porte un mot de la paie. */
const LOHN_TABELLE = /(lohn|gehalt|zeitbefund|stundenzettel|urlaub|abwesen|abzug|vorschuss|abrechnung|zuschlag|ueberstund|krank|arbeitszeit|paie)/;
const NETZ_FN = /^(netz_|tagesbericht_netz_|zwilling_)/;
const AKTIONEN = ["starten", "schliessen", "weitergeben", "erinnern"];

let db; let LOHN = []; let KLASSEN = [];
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
const ohne = (k) => q("update public.app_config set value = value - $1 where key = 'read_from'", [k]);
const als = async (k, sql, p) => {
  await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[k].sub, role: "authenticated" })]);
  return (await q(sql, p))[0].r;
};
const versuch = async (f) => { await db.exec("savepoint s"); try { const r = await f(); await db.exec("release savepoint s"); return { ok: true, r }; } catch (e) { await db.exec("rollback to savepoint s"); return { ok: false, e: `${e.code} ${e.message}` }; } };

beforeAll(async () => {
  db = await weltAufbauen();
  await schalter(CARTE_PROD);
  for (const a of PROD) await q("insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values ($1, $2, 1, $3::jsonb) on conflict do nothing", [a.id, a.name, J(PSCHRITTE(a))]);
  await eins("select public.netz_echt_anwenden() r");
  await eins("select public.netz_echt_alles_anwenden() r");
  LOHN = (await q(`select c.oid::int oid, c.relname n from pg_class c where c.relnamespace = 'public'::regnamespace and c.relkind in ('r', 'p')
    order by 2`)).filter((x) => LOHN_TABELLE.test(x.n) && !x.n.startsWith("netz_") && !x.n.startsWith("tagesbericht_netz"));
  // les éléments vivants et leur classe (le juge en vigueur)
  KLASSEN = await q(`select e.art, e.element, e.ablauf, e.nr, e.signal, public.netz_motor_schutz(e.ablauf, e.nr, e.signal) k
    from public.netz_schutz_elemente() e`);
}, 1_800_000);
afterAll(async () => { await db?.close(); });

describe("① aucune fonction du réseau n'écrit dans une table de paie", () => {
  it("le décor : des tables de paie existent ; la carte de prod porte les clés de base et les 21 clés de l'int5 à « an »", async () => {
    expect(LOHN.length, J(LOHN.map((x) => x.n))).toBeGreaterThan(5);
    const rf = (await eins("select value v from public.app_config where key = 'read_from'")).v;
    for (const k of [...Object.keys(BASIS), ...INT5, "netz:echt_alles_1202", "netz:zurueck_garde_1205"]) expect(rf[k], k).toBe("an");
    expect(Object.keys(rf).length).toBeGreaterThan(1300);
    expect((await eins("select public.netz_echt_alles_tx() r")).r).toBe(true);
    console.log(`TABLES DE PAIE (${LOHN.length}) : ${LOHN.map((x) => x.n).join(", ")}`);
  });
  it("(a) corps : aucune écriture vers une table de paie, aucun EXECUTE dynamique qui en nomme une", async () => {
    const fns = (await q(`select p.oid::regprocedure::text sig, p.proname n, p.prosrc s from pg_proc p
      where p.pronamespace = 'public'::regnamespace`)).filter((f) => NETZ_FN.test(f.n));
    expect(fns.length).toBeGreaterThan(100);
    const fehler = [];
    for (const f of fns) {
      const s = f.s.replace(/--[^\n]*/g, "").toLowerCase();
      for (const t of LOHN) {
        const tab = `(public\\.)?"?${t.n}"?(?![a-z0-9_])`;
        if (new RegExp(`(insert\\s+into|update|delete\\s+from|truncate(\\s+table)?|merge\\s+into|copy)\\s+(only\\s+)?${tab}`).test(s)) fehler.push(`${f.sig} → ${t.n}`);
      }
      for (const m of s.matchAll(/execute\s+([^;]+);/g)) if (LOHN.some((t) => m[1].includes(t.n))) fehler.push(`${f.sig} : EXECUTE ${m[1].slice(0, 80)}`);
    }
    console.log(`FONCTIONS DU RÉSEAU lues : ${fns.length}`);
    expect(fehler).toEqual([]);
  });
  it("(b) au jeu, dans UNE transaction : 0 ligne écrite dans les tables de paie, KV de paie identique", async () => {
    const kv = `select md5(coalesce(string_agg(key || '=' || coalesce(value, ''), '|' order by key), '')) m from public.app_state
      where key ~* '(lohn|gehalt|zeitbefund|stunden|urlaub|abwesen|abzug|vorschuss|abrechnung|antraege)'`;
    const kvVor = (await eins(kv)).m;
    await db.exec("begin");
    const gesten = {};
    try {
      const n0 = await q(`select sum(pg_stat_get_xact_tuples_inserted(c) + pg_stat_get_xact_tuples_updated(c) + pg_stat_get_xact_tuples_deleted(c))::int n
        from unnest($1::oid[]) c`, [LOHN.map((x) => x.oid)]);
      gesten.ticken = await versuch(() => eins("select public.netz_motor_ticken() r"));
      gesten.ticken2 = await versuch(() => eins("select public.netz_motor_ticken() r"));
      gesten.verlauf = await versuch(() => eins("select md5(public.netz_zwilling_verlauf_roh(28, null)::text) r"));
      gesten.antrag = await versuch(() => eins("select public.tagesbericht_netz_antrag_arten(array['a1','a2']) r"));
      gesten.schutz = await versuch(() => eins("select count(*)::int r from public.netz_schutz_elemente() e where public.netz_reglage_schutz(e.ablauf, coalesce(e.nr, 1)) is null"));
      gesten.zurueck = await versuch(() => als("chefin", "select public.netz_steuerung_zurueck((select a.vorher_version from public.netz_echt_alles a where a.id = 1), 'Banc M14', null) r"));
      const n1 = await q(`select sum(pg_stat_get_xact_tuples_inserted(c) + pg_stat_get_xact_tuples_updated(c) + pg_stat_get_xact_tuples_deleted(c))::int n
        from unnest($1::oid[]) c`, [LOHN.map((x) => x.oid)]);
      const proTabelle = (await q(`select c::regclass::text t, (pg_stat_get_xact_tuples_inserted(c) + pg_stat_get_xact_tuples_updated(c) + pg_stat_get_xact_tuples_deleted(c))::int n
        from unnest($1::oid[]) c`, [LOHN.map((x) => x.oid)])).filter((x) => x.n > 0);
      expect(proTabelle, J(proTabelle)).toEqual([]);
      expect(n1[0].n).toBe(n0[0].n);
      // témoin : les compteurs vivent — le retour de la Steuerung a bien écrit dans le réseau (netz_motor_stufen ou ses versions)
      const netz = (await eins(`select (pg_stat_get_xact_tuples_inserted(c) + pg_stat_get_xact_tuples_updated(c) + pg_stat_get_xact_tuples_deleted(c))::int n
        from (select 'public.netz_steuerung_versionen'::regclass::oid c) x`)).n;
      expect(netz, "témoin : la transaction a écrit dans le réseau").toBeGreaterThan(0);
    } finally { await db.exec("rollback"); }
    console.log(`GESTES : ${Object.entries(gesten).map(([k, v]) => `${k}=${v.ok ? "ok" : v.e.slice(0, 60)}`).join(" · ")}`);
    expect(gesten.ticken.ok, gesten.ticken.e).toBe(true);
    expect((await eins(kv)).m).toBe(kvVor);
  });
});

describe("② netz_motor_stufe plafonne la paie et l'argent à 1", () => {
  const stufen = async () => {
    const r = [];
    for (const x of KLASSEN.filter((k) => ["paie", "geld", "kunde"].includes(k.k) || k.extra)) {
      for (const a of AKTIONEN) {
        const s = (await eins("select public.netz_motor_stufe($1, $2, $3, $4, false) r", [a, x.ablauf, x.nr, x.signal])).r;
        r.push({ el: `${x.art}:${x.element}`, k: x.k, a, stufe: s.stufe, darf_3: s.darf_3 });
      }
    }
    return r;
  };
  beforeAll(async () => {
    // le pire cas : défaut à 3 et une ligne de niveau 3 sur CHAQUE élément d'argent ou de paie (posée sous le contrôle des
    // déclencheurs coupé : le banc veut le plafond EFFECTIF, celui que rend netz_motor_stufe)
    await q("update public.netz_motor_einstellungen set werte = werte || jsonb_build_object('stufen_standard', jsonb_build_object('starten', 3, 'schliessen', 3, 'weitergeben', 3, 'erinnern', 3)) where id = 1");
    // un pas d'un Ablauf neutre classé « geld » par l'Einstufung (le cas fahrzeug#2 de 200000)
    const f = PROD.find((a) => a.id === "fahrzeug"); const s = PSCHRITTE(f)[1];
    await q(`insert into public.netz_schutz_klassen (art, element, kategorie, grund, fingerabdruck) values ('schritt', 'fahrzeug#2', 'geld', 'Banc M14', md5($1))
      on conflict (art, element) do update set kategorie = 'geld', fingerabdruck = excluded.fingerabdruck`, [`${s.funktion_id}|${s.titel}`]);
    KLASSEN.push({ art: "schritt", element: "fahrzeug#2", ablauf: "fahrzeug", nr: 2, signal: null, k: "geld (Einstufung)", extra: true });
    await db.exec("set session_replication_role = replica");
    for (const x of KLASSEN.filter((k) => ["paie", "geld", "kunde"].includes(k.k) || k.extra)) {
      await q(`insert into public.netz_motor_stufen (art, element, aktion, stufe, grund) values ($1, $2, 'alle', 3, 'Banc M14 pire cas')
        on conflict (art, element, aktion) do update set stufe = 3`, [x.art, x.element]);
    }
    await db.exec("set session_replication_role = origin");
  });
  it("clé AN (prod) : chaque élément paie / geld / kunde (et le pas classé geld) → stufe ≤ 1, darf_3 faux, pour les 4 gestes", async () => {
    const r = await stufen();
    const n = { paie: r.filter((x) => x.k === "paie").length, geld: r.filter((x) => x.k === "geld").length, kunde: r.filter((x) => x.k === "kunde").length };
    console.log(`PLAFOND (clé AN) : ${r.length} jugements — paie ${n.paie}, geld ${n.geld}, kunde ${n.kunde}, Einstufung ${r.filter((x) => x.k.includes("Einstufung")).length}`);
    expect(n.paie).toBeGreaterThan(0); expect(n.geld).toBeGreaterThan(0); expect(n.kunde).toBeGreaterThan(0);
    const zuHoch = r.filter((x) => !(x.stufe <= 1) || x.darf_3 === true);
    expect(zuHoch, J(zuHoch.slice(0, 10))).toEqual([]);
  });
  it("contre-épreuve : clé netz:geld_stufe1_1204 AUS → l'argent remonte à 3 (le banc mord) ; la paie reste ≤ 1", async () => {
    await ohne("netz:geld_stufe1_1204");
    try {
      const r = await stufen();
      expect(r.filter((x) => x.k !== "paie" && x.stufe === 3).length).toBeGreaterThan(0);
      const lohn = r.filter((x) => x.k === "paie" && !(x.stufe <= 1));
      expect(lohn, J(lohn.slice(0, 10))).toEqual([]);
    } finally { await schalter({ "netz:geld_stufe1_1204": "an" }); }
  });
});

describe("③ tagesbericht_netz_antrag_arten ne lit que id et typ", () => {
  it("(a) corps : les seules clés JSON lues sont netz:antrag_art_1204, antraege, id et typ", async () => {
    const s = (await eins("select prosrc s from pg_proc where oid = 'public.tagesbericht_netz_antrag_arten(text[])'::regprocedure")).s;
    const keys = new Set([...s.replace(/--[^\n]*/g, "").matchAll(/->>?\s*'([^']+)'/g)].map((m) => m[1]));
    expect([...keys].sort()).toEqual(["antraege", "id", "netz:antrag_art_1204", "typ"]);
    expect(s).not.toMatch(/\b(insert|update|delete)\b/i);
  });
  it("(b) la réponse ne porte que des sortes ; statut, dates, montant, motif, nom, fichier changés : réponse identique", async () => {
    const antrag = (extra) => [
      { id: "a1", typ: "urlaub", status: "offen", von: "2026-12-07", bis: "2026-12-11", grund: "Erholung", name: "Person A", ...extra },
      { id: "a2", typ: "vorschuss", betrag: 500, status: "offen", datei: "beleg.pdf", ...extra },
      { id: "a3", typ: "krank", status: "genehmigt", von: "2026-12-01", ...extra }];
    const setzen = async (a, s) => {
      await q("insert into public.app_state (key, value) values ('state:antraege', $1) on conflict (key) do update set value = excluded.value", [J(a)]);
      await q("insert into public.app_state (key, value) values ('state:sonstige_antraege', $1) on conflict (key) do update set value = excluded.value", [J({ antraege: s })]);
    };
    const lesen = async () => (await eins("select public.tagesbericht_netz_antrag_arten(array['a1', 'a2', 'a3', 's1']) r")).r;
    await setzen(antrag({}), [{ id: "s1", typ: "gespraech", grund: "Gespräch", name: "Person B" }]);
    const r1 = await lesen();
    expect(r1).toEqual({ a1: "urlaub", a2: "vorschuss", a3: "krank", s1: "gespraech" });
    await setzen(antrag({ status: "abgelehnt", von: "2027-01-01", bis: "2027-02-01", betrag: 99999, grund: "anders", name: "Person C", datei: "x.pdf" }),
      [{ id: "s1", typ: "gespraech", grund: "ganz anders", name: "Person D", betrag: 1 }]);
    expect(await lesen()).toEqual(r1);
    for (const v of Object.values(r1)) expect(["urlaub", "krank", "vorschuss", "gespraech", "sonstige", "tausch"]).toContain(v);
    expect(J(r1)).not.toMatch(/Person|Erholung|500|2026|offen|beleg/);
  });
});
