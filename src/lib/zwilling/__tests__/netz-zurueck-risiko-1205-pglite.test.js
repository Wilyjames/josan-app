// ============================================================
//  M14 (05.12) — LE RISQUE CONNU DE netz_steuerung_zurueck (corps de 20261202000520), REPRODUIT SUR LA PROD afd5b1e51c, clés de
//  l'int5 AN. BANC SEUL, aucun code de prod, aucune donnée de paie (modèles prod du 28.11 : ids, noms, titres ; niveaux inventés,
//  posés par le chemin réel de la Steuerung). Contre-épreuve de la garde de M10 (lot 29, 20261205100700, clé
//  netz:zurueck_garde_1205) quand elle arrive.
//  LE RISQUE : sous la décision du 02.12 « tous les Abläufe » (netz_echt_alles), un Zurücksetzen vers une version qui n'est PAS
//  celle d'avant la décision (netz_echt_alles.vorher_version) met les lignes Lohn à 0 (least(stufe, 0) pour « paie ») et le défaut
//  global 3 → 1 (R5), sans simulation (une descente).
//   ① CONSTAT (vert sur la prod) : le retour passe, Lohn 1 → 0, défaut 3 → 1, sans simulation
//   ② PROPRIÉTÉ VOULUE : refusé (rien écrit) OU ni Lohn ni défaut abaissés. Sur la prod : it.fails (le risque est là : le test
//      « échoue comme prévu ») ; GARDE_LOHN_STRENG=1 en fait un `it` strict → ROUGE sur la prod, comme demandé par M3
//   ③ CONTRE-ÉPREUVE : quand 20261205100700 est dans l'arbre, clé netz:zurueck_garde_1205 AN → la propriété tient (sinon : sauté)
//   ④ l'interrupteur en un clic (retour sur vorher_version) reste permis
//  Chaque retour est joué dans une transaction ANNULÉE.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";

const J = (x) => JSON.stringify(x);
const lies = (p) => fs.readFileSync(path.join(process.cwd(), p), "utf8");
const PROD = JSON.parse(lies("src/lib/zwilling/__tests__/fixtures/ablaeufe-prod-20261128-schutz.json")).ablaeufe;
const PSCHRITTE = (a) => a.schritte.map((s, i) => ({ nr: s.nr ?? i + 1, funktion_id: s.funktion_id ?? s[0], titel: s.titel ?? s[1], frist_werktage: 1 }));
const BASIS = { "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:netz": "an", "netz:motor_1201": "an",
  "netz:stufen_1201": "an", "netz:zwilling_verlauf_1201": "an", "netz:echtbetrieb_freigabe": "an", "netz:steuerung_1201": "an",
  "netz:leitstand_1201": "an", "netz:leitung_entscheid_1201": "an", "netz:schutz_erweitert_1202": "an", "netz:echt_anwenden_1202": "an",
  "zwilling:rejeu_reglage_1203": "an", "netz:echt_alles_1202": "an" };
const INT5 = ["netz:geld_stufe1_1204", "netz:antrag_art_1204", "netz:cockpit_alle_1204", "netz:kette_start_d2_1204",
  "netz:pause_fragt_1204", "netz:regel_server_1204", "netz:schritt_ende_1204", "netz:urlaub_storno_ende_1204", "ui:knopf_grund_1204",
  "zwilling:eskalation_1204", "zwilling:gleichlauf_signal_weg_1204", "zwilling:katalog_1204", "zwilling:lernen_komplett_1204",
  "zwilling:signal_schwelle_1204", "zwilling:steuerung_tempo_1204", "zwilling:was_waere_komplett_1204", "fuhrpark:tuev_60_server_1204",
  "fuhrpark:fuehrerschein_60_server_1204", "material:miete_ende_server_1204", "fuhrpark:adac_frist_1204", "material:bestand_niedrig_server_1204"];
const GARDE = fs.existsSync(path.join(process.cwd(), "supabase/migrations/20261205100700_netz_steuerung_zurueck_garde.sql"));
const STRENG = process.env.GARDE_LOHN_STRENG === "1";
// les lignes Lohn du banc (deux éléments de paie, un Ablauf et un pas, autres que ceux du banc de M10)
const LOHN_ZEILEN = [["ablauf", "vorschuss", "alle"], ["schritt", "monatsabschluss_lohn#1", "alle"]];

let db; const S = {};
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
const ohne = (k) => q("update public.app_config set value = value - $1 where key = 'read_from'", [k]);
const als = async (k, sql, p) => {
  await db.exec("begin");
  try {
    await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[k].sub, role: "authenticated" })]);
    await db.exec("set local role authenticated");
    const r = (await q(sql, p))[0].r; await db.exec("commit"); return r;
  } catch (e) { await db.exec("rollback"); return `${e.code} ${e.message}`; }
};
const lohn = async () => Object.fromEntries((await q(`select art || ':' || element || ':' || aktion k, stufe from public.netz_motor_stufen
  where (art, element, aktion) in (select * from unnest($1::text[], $2::text[], $3::text[]))`,
[LOHN_ZEILEN.map((x) => x[0]), LOHN_ZEILEN.map((x) => x[1]), LOHN_ZEILEN.map((x) => x[2])])).map((x) => [x.k, x.stufe]));
const standard = async () => (await eins("select public.netz_motor_werte() -> 'stufen_standard' r")).r;
const alles = async () => (await eins("select md5(coalesce(string_agg(art || element || aktion || stufe, '|' order by 1), '')) m from public.netz_motor_stufen")).m;
const anwenden = async (zeilen, grund) => {
  const v = (await eins("select version from public.netz_motor_einstellungen where id = 1")).version;
  const stand = (await eins("select md5(public.netz_zwilling_verlauf_roh(28, null)::text) s")).s;
  const m = await als("chefin", "select public.netz_steuerung_simulation_melden('{}'::jsonb, $1::jsonb, $2, $3::jsonb) r",
    [J(zeilen), v, J({ verlauf_stand: stand, verlauf_tage: 28, banc: "M14" })]);
  const r = await als("chefin", "select public.netz_steuerung_anwenden('{}'::jsonb, $1::jsonb, $2, $3, $4) r", [J(zeilen), grund, v, m && m.simulation_id]);
  if (typeof r !== "object") throw new Error(`anwenden : ${r} / ${J(m)}`);
  return r;
};
/** Un retour joué par la Leitung dans une transaction ANNULÉE : sa réponse (ou son refus) et l'état qu'il laisserait. */
const zurueck = async (v) => {
  const vor = { lohn: await lohn(), standard: await standard(), alles: await alles() };
  await db.exec("begin");
  try {
    await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN.chefin.sub, role: "authenticated" })]);
    const r = (await q("select public.netz_steuerung_zurueck($1, 'Banc M14', null) r", [v]))[0].r;
    return { ok: true, r, vor, nach: { lohn: await lohn(), standard: await standard(), alles: await alles() } };
  } catch (e) { return { ok: false, code: e.code, message: e.message, vor }; } finally { await db.exec("rollback"); }
};
/** La propriété voulue : refusé (rien écrit), ou ni une ligne Lohn ni une valeur du défaut abaissées. */
const sicher = (x) => {
  if (!x.ok) return { sicher: true, warum: `refusé ${x.code}` };
  const lohnGesenkt = Object.entries(x.vor.lohn).filter(([k, v]) => (x.nach.lohn[k] ?? 0) < v);
  const stdGesenkt = Object.entries(x.vor.standard || {}).filter(([k, v]) => typeof v === "number" && ((x.nach.standard || {})[k] ?? 0) < v);
  return { sicher: lohnGesenkt.length === 0 && stdGesenkt.length === 0, lohnGesenkt, stdGesenkt };
};

beforeAll(async () => {
  db = await weltAufbauen();
  await schalter({ ...BASIS, ...Object.fromEntries(INT5.map((k) => [k, "an"])) });
  for (const a of PROD) await q("insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values ($1, $2, 1, $3::jsonb) on conflict do nothing", [a.id, a.name, J(PSCHRITTE(a))]);
  S.echt = (await eins("select public.netz_echt_anwenden() r")).r;
  S.alles = (await eins("select public.netz_echt_alles_anwenden() r")).r;
  const L = (z) => z.map(([art, element, aktion, stufe]) => ({ art, element, aktion, stufe }));
  S.v1 = await anwenden(L([...LOHN_ZEILEN.map((x) => [...x, 1]), ["ablauf", "nachweis_ablauf", "alle", 2]]), "Banc M14 V1");
  S.v2 = await anwenden(L([["ablauf", "nachweis_ablauf", "alle", 3]]), "Banc M14 V2");
}, 1_800_000);
afterAll(async () => { await db?.close(); });

describe("① CONSTAT sur la prod : le risque est là", () => {
  it("le décor : la décision du 02.12 en vigueur, les lignes Lohn à 1, le défaut à 3, V1 n'est pas vorher_version", async () => {
    expect(S.alles).toMatchObject({ version: expect.any(Number), vorher_version: expect.any(Number) });
    expect((await eins("select public.netz_echt_alles_tx() r")).r).toBe(true);
    for (const [art, el] of LOHN_ZEILEN) expect((await eins("select public.netz_motor_schutz_element($1, $2) s", [art, el])).s, el).toBe("paie");
    expect(Object.values(await lohn())).toEqual([1, 1]);
    expect(await standard()).toEqual({ starten: 3, erinnern: 3, schliessen: 3, weitergeben: 3 });
    expect(S.v1.version).not.toBe(S.alles.vorher_version);
  });
  it("le retour sur V1 passe, sans simulation : Lohn 1 → 0, défaut 3 → 1", async () => {
    await ohne("netz:zurueck_garde_1205");
    const x = await zurueck(S.v1.version);
    expect(x.ok, J(x)).toBe(true);
    expect(x.r).toMatchObject({ zurueck_auf: S.v1.version, mit_simulation: false });
    expect(Object.values(x.nach.lohn)).toEqual([0, 0]);
    expect(x.nach.standard).toEqual({ starten: 1, erinnern: 1, schliessen: 1, weitergeben: 1 });
    expect(sicher(x).sicher).toBe(false);
  });
});

describe("② PROPRIÉTÉ VOULUE (rouge sur la prod)", () => {
  (STRENG ? it : it.fails)("un retour sous la décision du 02.12 refuse, ou n'abaisse ni Lohn ni défaut — prod : échoue (it.fails) ; GARDE_LOHN_STRENG=1 : rouge", async () => {
    await ohne("netz:zurueck_garde_1205");
    for (const v of [S.v1.version, S.v2.version]) {
      const x = await zurueck(v);
      expect(sicher(x), `retour sur V${v} : ${J(sicher(x))}`).toMatchObject({ sicher: true });
    }
  });
});

describe("③ CONTRE-ÉPREUVE de la garde de M10 (20261205100700)", () => {
  (GARDE ? it : it.skip)("clé netz:zurueck_garde_1205 AN : le retour sur V1 et sur V2 est sûr (refusé, rien écrit)", async () => {
    await schalter({ "netz:zurueck_garde_1205": "an" });
    try {
      for (const v of [S.v1.version, S.v2.version]) {
        const x = await zurueck(v);
        expect(sicher(x), `retour sur V${v} : ${J(x)}`).toMatchObject({ sicher: true });
        if (!x.ok) expect(x.code).toBe("22023");
      }
    } finally { await ohne("netz:zurueck_garde_1205"); }
  });
  it(`la garde est-elle dans l'arbre ? ${GARDE ? "oui : ③ joué" : "non : ③ sauté (prod afd5b1e51c)"}`, () => {
    expect(typeof GARDE).toBe("boolean");
  });
});

describe("④ l'interrupteur en un clic reste permis", () => {
  it("le retour sur vorher_version passe (clé de la garde AUS ; et AN si la garde est là)", async () => {
    for (const an of GARDE ? [false, true] : [false]) {
      if (an) await schalter({ "netz:zurueck_garde_1205": "an" }); else await ohne("netz:zurueck_garde_1205");
      const x = await zurueck(S.alles.vorher_version);
      expect(x.ok, `garde ${an} : ${J(x)}`).toBe(true);
    }
    await ohne("netz:zurueck_garde_1205");
  });
});
