// C2-EINSTELLEN (23.12.2026) — « Rückgängig » rend la Stufe héritée (20261223150800, clé fix:stufe_loesen_1223). Arbre entier, PGlite, comptes inventés.
//  L'app est celle de la prod : les portes par défaut (PORTEN, REGLER_LESER), avec supabase.rpc joué ici. Rien ne sort du banc.
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";

const S = vi.hoisted(() => ({ rpc: null, an: new Set() }));
vi.mock("../../lib/verlauf.js", async (orig) => ({ ...(await orig()), logEreignis: async () => {}, verlaufAkteur: () => null }));
vi.mock("../../supabase.js", () => ({ supabase: { rpc: async (n, a) => {
  try { return { data: await S.rpc(n, a || {}), error: null }; } catch (e) { return { data: null, error: { code: String(e.code || ""), message: String(e.message || "") } }; }
} } }));
const karte = () => Object.fromEntries([...S.an].map((k) => [k, "an"]));
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (k) => S.an.has(k), readFromKarte: () => karte() }));
vi.mock("../../lib/schalterKarte.js", async (orig) => ({ ...(await orig()), schalterAn: (k) => S.an.has(k), readFromKarte: () => karte() }));

import { reglerLesen, reglerKatalog, reglerNach, reglerUebernehmen, reglerZurueck } from "../../modules/planspiel1215/host/plan1222/regler/index.js";
import { REGLER_LESER } from "../../modules/planspiel1215/host/plan1222/regler/lesen.js";
import { pultLesen, PULT_LESER } from "../../modules/planspiel1215/host/pupitre/pupitreDaten.js";

const AN = ["zwilling:regler_1213", "fix:soll_bedingung_1222", "zwilling:regler_eine_seite_1213", "zwilling:fristen_portee_1213", "fix:v2_tafel_nachweis_1221", "zwilling:stundenkette_1213", "zwilling:leitstand_voll_1213", "zwilling:katalog_verteilung_1213", "zwilling:autopilot_1214",
  "zwilling:stufe5_1213", "zwilling:q1_konzept_1213", "zwilling:q6_konzept_1213", "zwilling:f2b_fristen_1213", "zwilling:fristen_wirken_1213", "fix:nur_hauptprofil_1213",
  "zwilling:concept_reste_1213", "vernetzung:leser_1217", "vernetzung:kette_1217", "tagesbericht:modul", "tagesbericht:ablauf", "tagesbericht:netz", "netz:motor_1201", "netz:zwilling_verlauf_1201", "netz:steuerung_1201"];
let W, WER = "chefin";
const J = (x) => JSON.stringify(x);
const alsWert = (v) => (v && typeof v === "object" && !Array.isArray(v) ? J(v) : v);
S.rpc = async (name, args) => {
  const n = Object.keys(args);
  if (!/^[a-z0-9_]+$/.test(name) || n.some((x) => !/^p_[a-z_]+$/.test(x))) throw Object.assign(new Error("nom"), { code: "42883" });
  await W.exec("begin");
  try {
    await W.query("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[WER].sub, role: "authenticated" })]);
    await W.exec("set local role authenticated");
    const platz = n.map((x, i) => `${x} => $${i + 1}`).join(", ");
    const r = (await W.query(`select public.${name}(${platz}) r`, n.map((x) => alsWert(args[x])))).rows[0].r;
    await W.exec("commit");
    return r;
  } catch (e) { await W.exec("rollback"); throw e; }
};
// Les appels de l'app partent en parallèle ; une seule transaction à la fois dans PGlite.
let schlange = Promise.resolve();
const roh = S.rpc;
S.rpc = (name, args) => { const p = schlange.then(() => roh(name, args)); schlange = p.catch(() => {}); return p; };

// le Leitstand complet lit cent sources de l'app : ici, seulement ce dont le Soll a besoin (l'historique des semaines)
// L'une après l'autre : deux import() simultanés d'un module simulé depuis le même fichier rendent le VRAI module au second
//  (limite de vitest ; il s'arrête faute de window, et la lecture tombe à tort).
const nacheinander = (o) => { let q = Promise.resolve(); return Object.fromEntries(Object.entries(o).map(([k, f]) => [k, (x) => { const p = q.then(() => f(x)); q = p.catch(() => {}); return p; }])); };
const PULT = { ...nacheinander(PULT_LESER), karte: PULT_LESER.karte };
const LESER = nacheinander({ ...REGLER_LESER, leitstand: async () => ({ historie: await S.rpc("zwilling_kette_woche_lesen", {}) }),
  pult: ({ profil }) => (profil === "chefin" ? pultLesen({ profil, leser: PULT }) : null) });
const O = (profil = WER) => ({ profil, porten: { leser: LESER } });
const katalog = async (profil = WER) => { const quellen = await reglerLesen({ profil, leser: LESER }); return { quellen, k: reglerKatalog({ quellen, profil }) }; };

beforeAll(async () => {
  W = await weltAufbauen();
  const sql = await W.query("select prosrc from pg_proc where proname = 'vernetzung_kette_an'");
  for (const m of String(sql.rows[0] && sql.rows[0].prosrc).matchAll(/'([a-z0-9_]+:[a-z0-9_]+)'/g)) AN.push(m[1]);
  AN.forEach((k) => S.an.add(k));
  await W.query("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value", [J(karte())]);
  const mo = String((await W.query("select (public.zwilling_montag_heute() - 7)::text m")).rows[0].m);
  for (const [g, h] of [[1, 100], [2, 98], [3, 95], [5, 90], [7, 88]]) await W.query("insert into public.zwilling_kette_woche (montag, glied, stunden) values ($1::date, $2, $3)", [mo, g, h]);
}, 900000);
afterAll(async () => { if (W) await W.close(); });



import MODELLE from "../../modules/tagesbericht/__tests__/fixtures/ablaeufe-prod-20261207-nach-v1.json";
const q1 = async (s, p = []) => { const r = (await W.query(s, p)).rows[0]; return r ? Object.values(r)[0] : null; };
const KEY = "fix:stufe_loesen_1223";
const schalter = async (an) => { if (an) S.an.add(KEY); else S.an.delete(KEY); await W.query("update public.app_config set value = value || $1::jsonb where key = 'read_from'", [J({ [KEY]: an ? "an" : "aus" })]); };
const stand = async (r) => (r.art === "ablauf" ? q1("select public.vernetzung_stufe(p_ablauf => $1, p_domaene => $2)", [r.id.slice(7), r.bereich]) : q1("select to_jsonb(public.zwilling_autonomie_stufe($1))", [r.id.slice(10)]));
const eigen = async (r) => (r.art === "ablauf" ? q1("select count(*)::int from public.zwilling_ablauf_stufe where ablauf_id = $1", [r.id.slice(7)]) : q1("select count(*)::int from public.zwilling_autonomie where katalog_id = $1", [r.id.slice(10)]));
async function hinUndZurueck(id) {
  const { quellen, k } = await katalog(), r = reglerNach(k, id), o = r.grenzen.optionen.find((x) => !x.gesperrt && x.wert !== r.heute.wert && x.wert >= 1);
  const vor = await stand(r), a = await reglerUebernehmen(r, o.wert, { ...O(), quellen }); if (!a.ok) throw new Error(a.text);
  const mitten = await stand(r), b = await reglerZurueck(a.beleg, { ...O(), quellen: a.quellen });
  return { r, vor, mitten, b, nach: await stand(r), eigen: await eigen(r) };
}
const frei = (k) => k.regler.filter((r) => r.art === "ablauf" && !r.fest && r.darf.ja && r.heute.herkunft && r.heute.herkunft.key !== "leitung" && r.grenzen.optionen.some((x) => !x.gesperrt && x.wert >= 1 && x.wert !== r.heute.wert)).map((r) => r.id);
let ids, zeile;
describe("Rückgängig bei einer Stufe, die dem Bereich folgt", () => {
  beforeAll(async () => {
    for (const m of MODELLE.ablaeufe) await W.query("insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values ($1, $2, 1, $3::jsonb) on conflict (id) do update set schritte = excluded.schritte", [m.id, m.name, J(m.schritte)]);
    ids = frei((await katalog()).k);
    zeile = `autonomie.${await q1("select id from public.zwilling_katalog where art = 'aktion' and modul <> 'lohn' and domaene <> 'lohn' and not ('lohn' = any (profile)) order by id limit 1")}`;
  }, 120000);
  it("Schlüssel aus: wie bisher, die alte Stufe bleibt als eigene stehen", async () => {
    await schalter(false);
    const x = await hinUndZurueck(ids[0]);
    expect(x.b.ok).toBe(true); expect(x.nach.wirksam).toBe(x.vor.wirksam); expect(x.eigen).toBe(1);
  }, 120000);
  it("Schlüssel an: der Ablauf folgt wieder seinem Bereich, ganz wie vorher", async () => {
    await schalter(true);
    const x = await hinUndZurueck(ids[1]);
    expect(x.b.ok, x.b.text).toBe(true); expect(x.mitten).not.toEqual(x.vor); expect(x.nach).toEqual(x.vor); expect(x.eigen).toBe(0);
    expect(await q1("select nachher ->> 'quelle' from public.zwilling_regler_verlauf where ziel = $1 order by von_am desc nulls last limit 1".replace("von_am desc nulls last", "ctid desc"), [`ablauf:${ids[1].slice(7)}`])).toBe("bereich");
  }, 120000);
  it("Schlüssel an: eine Katalogzeile ebenso", async () => {
    const x = await hinUndZurueck(zeile);
    expect(x.b.ok, x.b.text).toBe(true); expect(x.mitten).not.toEqual(x.vor); expect(x.nach).toEqual(x.vor); expect(x.eigen).toBe(0);
  }, 120000);
  it("Schlüssel an: eine Stufe aus der Kette kommt als Stufe der Kette zurück", async () => {
    await W.query("insert into public.zwilling_ablauf_stufe (ablauf_id, stufe, quelle) values ($1, 2, 'kette')", [ids[2].slice(7)]);
    const x = await hinUndZurueck(ids[2]);
    expect(x.b.ok, x.b.text).toBe(true); expect(x.nach).toEqual(x.vor);
    expect(await q1("select quelle from public.zwilling_ablauf_stufe where ablauf_id = $1", [ids[2].slice(7)])).toBe("kette");
  }, 120000);
  it("Wer nicht darf, und ohne Schlüssel: der Server lehnt ab", async () => {
    const p = { p_ziel: `ablauf:${ids[1].slice(7)}`, p_grund: "Prüfung" }, code = async (d, a = p) => { WER = d; try { await S.rpc("zwilling_stufe_loesen", a); return "ok"; } catch (e) { return e.code; } finally { WER = "chefin"; } };
    for (const d of ["master", "einsatzleiter"]) expect(await code(d), d).toBe("42501");
    expect(await code("chefin", { ...p, p_grund: " " })).toBe("22023");
    expect(await code("chefin", { ...p, p_ziel: "ablauf:gibt_es_nicht" })).toBe("22023");
    await schalter(false); expect(await code("chefin")).toBe("55000");
  }, 120000);
  it("Rechte des Planspiels an: der Administrator löst, die Geschäftsführung nicht mehr (20261224004100)", async () => {
    await schalter(true); const rechte = (an) => W.query("update public.app_config set value = value || $1::jsonb where key = 'read_from'", [J({ "planspiel:rechte_1223": an ? "an" : "aus" })]);
    const id = ids[1].slice(7), wer = async (d, n, a) => { WER = d; try { await S.rpc(n, a); return "ok"; } catch (e) { return e.code; } finally { WER = "chefin"; } };
    const zurueck = (d) => wer(d, "zwilling_stufe_loesen", { p_ziel: `ablauf:${id}`, p_grund: "Rückgängig: Prüfung" }), folgt = (d) => wer(d, "zwilling_autonomie_folgt_bereich", { p_id: zeile.slice(10), p_grund: "Prüfung" });
    await rechte(true);
    expect(await wer("master", "zwilling_ablauf_stufe_setzen", { p_ablauf: id, p_stufe: 1, p_grund: "Prüfung" })).toBe("ok");
    for (const d of ["chefin", "einsatzleiter"]) { expect(await zurueck(d), d).toBe("42501"); expect(await folgt(d), d).toBe("42501"); }
    expect(await zurueck("master")).toBe("ok"); expect(await folgt("master")).toBe("ok");
    expect(await q1("select count(*)::int from public.zwilling_ablauf_stufe where ablauf_id = $1", [id])).toBe(0);
    expect(await q1("select von_profil from public.zwilling_regler_verlauf where ziel = $1 order by ctid desc limit 1", [`ablauf:${id}`])).toBe("master");
    await rechte(false); expect(await zurueck("master")).toBe("42501"); expect(await folgt("chefin")).toBe("ok");
  }, 120000);
});
