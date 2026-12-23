// S2-HANDELN (23.12.2026) — « Übernehmen » de l'Einsatzleitung dans le Leitwerk (ordre du Chef, 14:53 : « la il peut parametrer… mais seul l admin peut
//  parametrer les soll , les ablauf et les parametres profond des moteurs »). Le catalogue de l'app contre les VRAIES fonctions du serveur, clé
//  planspiel:rechte_1223 et planspiel:rechte_pult_1223 allumées : Fristen, Vertretung, Zuständigkeit et Verteilung s'écrivent et reviennent ; le reste reste fermé, aussi au serveur.
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { weltAufbauen, KONTEN } from "../../../../../../__tests__/m2-s-droits/_welt.js";

const S = vi.hoisted(() => ({ rpc: null, an: new Set() }));
vi.mock("../../../../../../lib/verlauf.js", async (orig) => ({ ...(await orig()), logEreignis: async () => {}, verlaufAkteur: () => null }));
vi.mock("../../../../../../supabase.js", () => ({ supabase: { rpc: async (n, a) => {
  try { return { data: await S.rpc(n, a || {}), error: null }; } catch (e) { return { data: null, error: { code: String(e.code || ""), message: String(e.message || "") } }; }
} } }));
const karte = () => Object.fromEntries([...S.an].map((k) => [k, "an"]));
vi.mock("../../../../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (k) => S.an.has(k), readFromKarte: () => karte() }));
vi.mock("../../../../../../lib/schalterKarte.js", async (orig) => ({ ...(await orig()), schalterAn: (k) => S.an.has(k), readFromKarte: () => karte() }));

import { reglerLesen, reglerKatalog, reglerNach, reglerUebernehmen, reglerZurueck } from "../index.js";
import { REGLER_LESER } from "../lesen.js";
import { pultLesen, PULT_LESER } from "../../../pupitre/pupitreDaten.js";
import { reglerPorten } from "../../../../../zwillingRegler/etape7/stand.js";

const AN = ["zwilling:regler_1213", "zwilling:stundenkette_1213", "zwilling:leitstand_voll_1213", "zwilling:katalog_verteilung_1213", "zwilling:autopilot_1214",
  "zwilling:stufe5_1213", "zwilling:q1_konzept_1213", "zwilling:q6_konzept_1213", "zwilling:f2b_fristen_1213", "zwilling:fristen_wirken_1213", "fix:nur_hauptprofil_1213",
  "zwilling:concept_reste_1213", "vernetzung:leser_1217", "vernetzung:kette_1217", "tagesbericht:modul", "tagesbericht:ablauf", "tagesbericht:netz", "netz:motor_1201", "netz:zwilling_verlauf_1201", "netz:steuerung_1201"];
AN.push("planspiel:rechte_1223", "planspiel:rechte_pult_1223");
let W, WER = "einsatzleiter";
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
  pult: ({ profil }) => (["chefin", "master"].includes(profil) ? pultLesen({ profil, leser: PULT }) : null) });
const O = (profil = WER) => ({ profil, porten: { leser: LESER } });
const katalog = async (profil = WER) => { const quellen = await reglerLesen({ profil, leser: LESER }); return { quellen, k: reglerKatalog({ quellen, profil }) }; };
const anzahl = async (t) => (await W.query(`select count(*)::int n from public.${t}`)).rows[0].n;

beforeAll(async () => {
  W = await weltAufbauen();
  // le monde remet après les migrations les droits lus en production AVANT 20261223160000 : ici les lignes que cette migration sème
  await W.exec("insert into public.role_permissions (rolle, permission) select r, 'planspiel.lesen' from unnest(enum_range(null::public.rolle)) r where r::text not in ('mitarbeiter', 'einsatzplaner') on conflict do nothing; insert into public.role_permissions (rolle, permission) select r::public.rolle, p from unnest(array['administrator', 'geschaeftsfuehrung', 'einsatzleiter']) r, unnest(array['planspiel.simulieren', 'planspiel.einstellen']) p on conflict do nothing; insert into public.role_permissions (rolle, permission) values ('administrator', 'planspiel.tief') on conflict do nothing");
  const sql = await W.query("select prosrc from pg_proc where proname = 'vernetzung_kette_an'");
  for (const m of String(sql.rows[0] && sql.rows[0].prosrc).matchAll(/'([a-z0-9_]+:[a-z0-9_]+)'/g)) AN.push(m[1]);
  AN.forEach((k) => S.an.add(k));
  await W.query("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value", [J(karte())]);
  const mo = String((await W.query("select (public.zwilling_montag_heute() - 7)::text m")).rows[0].m);
  for (const [g, h] of [[1, 100], [2, 98], [3, 95], [5, 90], [7, 88]]) await W.query("insert into public.zwilling_kette_woche (montag, glied, stunden) values ($1::date, $2, $3)", [mo, g, h]);
}, 900000);
afterAll(async () => { if (W) await W.close(); });


const je = (k, ja) => { const m = {}; for (const r of k.regler) if (r.darf.ja === ja) m[r.art] = (m[r.art] || 0) + 1; return m; };
const EINFACH = ["frist", "traeger", "verteilung", "vertretung"], TIEF = ["ablauf", "autonomie", "netz", "profilziel", "schwelle", "selbst", "soll"];
describe("Einsatzleitung : régler et übernehmen", () => {
  it("elle peut les quatre sortes simples, aucune profonde", async () => {
    const { k } = await katalog(), ja = je(k, true); expect(Object.keys(ja).filter((x) => x !== "verteilung").sort()).toEqual(["frist", "traeger", "vertretung"]);
    const z = (await reglerLesen({ profil: WER, leser: LESER })).katalog.zeilen.find((x) => x.d !== "geld" && x.m !== "lohn" && x.herkunft !== "inhaberin"); expect(reglerNach(k, `verteilung.${z.id}`).darf).toEqual({ ja: true, warum: "" });
    for (const r of k.regler.filter((x) => TIEF.includes(x.art))) { expect(r.darf.ja, r.id).toBe(false); expect(EINFACH).not.toContain(r.art); }
    expect(reglerNach(k, "soll.gesamt").darf.warum).toContain("nur der Administrator");
  }, 120000);
  it("chacune : Übernehmen, relu chez le serveur, Rückgängig, relu", async () => {
    const quellen = (await katalog()).quellen, z = quellen.katalog.zeilen.find((x) => x.d !== "geld" && x.m !== "lohn" && x.herkunft !== "inhaberin");
    const konto = KONTEN.fuhrpark.sub;
    for (const [id, neu] of [["frist.objektiv.ln_3t", (r) => (r.heute.wert === 5 ? 4 : 5)], ["vertretung.fuhrpark", (r) => (r.heute.wert === "material" ? "verwaltung" : "material")], ["traeger.fuhrpark", () => [konto]], [`verteilung.${z.id}`, (r) => (r.heute.wert.includes("fuhrpark") ? ["einsatzleiter"] : [...r.heute.wert, "fuhrpark"])]]) {
      const { k, quellen: q } = await katalog(), r = reglerNach(k, id); expect(r, id).toBeTruthy(); expect(r.darf, id).toEqual({ ja: true, warum: "" });
      const w = neu(r), vor = r.heute.wert, a = await reglerUebernehmen(r, w, { ...O(), quellen: q }); expect(a.ok, `${id}: ${a.text}`).toBe(true);
      expect([...[reglerNach((await katalog()).k, id).heute.wert].flat()].sort(), id).toEqual([...[w].flat()].sort());
      const b = await reglerZurueck(a.beleg, { ...O() }); expect(b.ok, `${id} zurück: ${b.text}`).toBe(true); expect([...[reglerNach((await katalog()).k, id).heute.wert].flat()].sort(), id).toEqual([...[vor].flat()].sort());
    }
  }, 240000);
  it("le Soll, demandé quand même au serveur : refusé, rien ne change", async () => {
    const vor = await W.query("select ziel, wert from public.zwilling_soll where aktiv order by 1"); const a = { p_ziel: "gesamt", p_geste: "setzen", p_wert: 0.5, p_einheit: "anteil" };
    await expect(S.rpc("zwilling_soll_setzen", a)).rejects.toMatchObject({ code: "42501" }); expect((await W.query("select ziel, wert from public.zwilling_soll where aktiv order by 1")).rows).toEqual(vor.rows);
  }, 60000);
  it("le droit retiré par l'Administrator : plus rien à régler, et le serveur refuse", async () => {
    await W.exec("delete from public.role_permissions where rolle = 'einsatzleiter' and permission = 'planspiel.einstellen'");
    try { const { k } = await katalog(); expect(je(k, true)).toEqual({}); expect(reglerNach(k, "frist.objektiv.ln_3t").darf.warum).toBe("Nur ansehen. Freigeben kann der Administrator."); }
    finally { await W.exec("insert into public.role_permissions (rolle, permission) values ('einsatzleiter', 'planspiel.einstellen') on conflict do nothing"); }
  }, 120000);
  it("un autre profil du bureau : il lit, il ne règle pas ; clé éteinte : la direction seule, comme hier", async () => {
    WER = "fuhrpark"; try { expect(je((await katalog()).k, true)).toEqual({}); } finally { WER = "einsatzleiter"; }
    S.an.delete("planspiel:rechte_1223"); try { const { k, quellen } = await katalog(); expect(je(k, true)).toEqual({}); expect(quellen.katalog).toBe(null); expect(quellen.traeger).toBe(null); } finally { S.an.add("planspiel:rechte_1223"); }
  }, 120000);
});
