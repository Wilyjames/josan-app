// PLAN 1222 · REGLER — le catalogue contre les VRAIES fonctions serveur (arbre entier des migrations, PGlite, comptes de banc).
//  L'app est celle de la prod : les portes par défaut (PORTEN, REGLER_LESER), avec supabase.rpc joué ici. Rien ne sort du banc.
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

import { reglerLesen, reglerKatalog, reglerNach, reglerNurFuer, reglerUebernehmen, reglerZurueck, reglerPruefen, reglerVerlauf } from "../index.js";
import { REGLER_LESER } from "../lesen.js";
import { pultLesen, PULT_LESER } from "../../../pupitre/pupitreDaten.js";
import { reglerPorten } from "../../../../../zwillingRegler/etape7/stand.js";

const AN = ["zwilling:regler_1213", "zwilling:stundenkette_1213", "zwilling:leitstand_voll_1213", "zwilling:katalog_verteilung_1213", "zwilling:autopilot_1214",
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
const anzahl = async (t) => (await W.query(`select count(*)::int n from public.${t}`)).rows[0].n;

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

describe("lire", () => {
  it("toutes les lectures répondent, le catalogue est conforme", async () => {
    const { k, quellen } = await katalog();
    expect(k.nichtGelesen).toEqual([]);
    expect(k.regler.flatMap(reglerPruefen)).toEqual([]);
    expect(k.regler.length).toBeGreaterThan(80);
    const z = quellen.katalog.zeilen.find((x) => x.d !== "geld" && x.m !== "lohn");
    expect(reglerPruefen(reglerNach(k, `verteilung.${z.id}`))).toEqual([]);
    expect(reglerPruefen(reglerNach(k, `autonomie.${z.id}`))).toEqual([]);
  }, 120000);
});

describe("chaque sorte : Übernehmen, relu chez le serveur, Rückgängig, relu", () => {
  const hin = async (id, wert, verlauf, bauen = (k) => reglerNach(k, id)) => {
    const { k, quellen } = await katalog(), r = bauen(k);
    expect(r, id).toBeTruthy();
    expect(r.darf, id).toEqual({ ja: true, warum: "" });
    const w = typeof wert === "function" ? wert(r, quellen) : wert, n = await anzahl(verlauf), vor = r.heute;
    const a = await reglerUebernehmen(r, w, { ...O(), quellen });
    expect(a.ok, `${r.id}: ${a.text}`).toBe(true);
    const mitte = reglerNach((await katalog()).k, r.id).heute;
    expect(mitte.wert, r.id).toEqual(w);
    expect(await anzahl(verlauf), "Verlauf").toBeGreaterThan(n);
    if (["soll", "frist", "profilziel", "vertretung", "verteilung", "selbst", "autonomie"].includes(r.art)) {   // le même geste, relu dans l'historique du serveur : même reçu
      const q = await katalog(), e = reglerVerlauf({ quellen: q.quellen, katalog: q.k }).find((x) => x.id === r.id);
      expect(e, `Verlauf ${r.id}`).toMatchObject({ vorherText: expect.any(String), nachherText: mitte.text, wer: "Geschäftsführung", zurueckWarum: "" });
      expect(e.beleg, r.id).toMatchObject({ id: r.id, art: r.art });
      expect(JSON.stringify(e.beleg.vorher), r.id).toBe(JSON.stringify(a.beleg.vorher));
    }
    const z = await reglerZurueck(a.beleg, { ...O(), quellen: a.quellen });
    expect(z.ok, `${r.id}: ${z.text}`).toBe(true);
    expect(reglerNach((await katalog()).k, r.id).heute, r.id).toMatchObject({ wert: vor.wert, text: vor.text });
  };
  const V = "zwilling_regler_verlauf";
  it("le Gesamtziel, d'abord à son Standardwert (20261223150300) : « Rückgängig » remet 95 %, il ne l'efface pas", () => hin("soll.gesamt", 90, "zwilling_soll_verlauf"), 60000);
  it("Soll d'un maillon", () => hin("soll.glied.3", 91, "zwilling_soll_verlauf"), 60000);
  it("Soll d'une Bedingung : refusé sans mesure ou clé AUS, accepté avec la file fraîche, repris", async () => {
    const id = "soll.bedingung.unterkunft", versuch = async () => { const { k, quellen } = await katalog(); return reglerUebernehmen(reglerNach(k, id), 8, { ...O(), quellen }); };
    const plan = (v) => W.query("update public.app_config set value = value || $1::jsonb where key = 'read_from'", [J({ "fix:soll_bedingung_1222": v })]);
    expect((await versuch()).text).toContain("noch nicht freigeschaltet");
    S.an.add("fix:soll_bedingung_1222");   // l'écran la croit ouverte : le serveur juge quand même
    expect(await versuch()).toMatchObject({ ok: false, code: "23514", text: expect.stringContaining("noch keine Messung") });
    await plan("an"); expect(await versuch()).toMatchObject({ ok: false, code: "23514" });
    await W.query("insert into public.zwilling_fakten (id, quelle, herkunft, titel) values ('kompass:banc_bed', 'kompass', 'banc', 'Banc')");
    await hin(id, 8, "zwilling_soll_verlauf");
    await plan("aus"); expect(await versuch()).toMatchObject({ ok: false, code: "23514" });
  }, 90000);
  it("Frist : Betrieb, Baustelle, profil", async () => {
    await hin("frist.objektiv.ln_3t", (r) => (r.heute.wert === 4 ? 5 : 4), V);   // 018300 a déjà réglé 4
    await hin("Baustelle", 2, V, (k) => reglerNurFuer(k, reglerNach(k, "frist.objektiv.ln_3t"), { projekt: "Banc-Baustelle" }));
    await hin("Profil", 6, V, (k) => reglerNurFuer(k, reglerNach(k, "frist.objektiv.ln_3t"), { profil: "lnb" }));
  }, 90000);
  it("Vertretung et titulaire", async () => {
    await hin("vertretung.lnb", (r) => (r.heute.wert === "projektmanager" ? "teamleiter" : "projektmanager"), "zwilling_katalog_verlauf");
    await hin("traeger.lnb", [KONTEN.lnb.sub], "zwilling_profil_traeger_verlauf");
  }, 90000);
  it("distribution d'une ligne", async () => {
    const { quellen } = await katalog();
    const z = quellen.katalog.zeilen.find((x) => x.d !== "geld" && x.m !== "lohn" && x.herkunft !== "inhaberin" && x.v.length === 1 && !["teamleiter", "lohn"].includes(x.v[0]));
    await hin(`verteilung.${z.id}`, ["teamleiter"], "zwilling_katalog_verlauf");
  }, 60000);
  it("objectif d'un profil", () => hin("soll.profil.lnb.ln_3t", 2, V), 60000);
  it("Selbstständigkeit : partout, un Bereich, une ligne", async () => {
    await hin("selbst.global", (r) => (r.heute.wert === 3 ? 2 : 3), V);
    await hin("selbst.bereich.planung", 3, V);
    const { quellen } = await katalog(), z = quellen.autonomie.zeilen.find((x) => x.d !== "geld" && x.m !== "lohn" && x.stufe === 2 && x.grenze >= 2);
    await hin(`autonomie.${z.id}`, 1, V);
  }, 120000);
  it("Selbstständigkeit d'un Ablauf", async () => {
    const { k } = await katalog(), a = k.regler.find((r) => r.art === "ablauf" && !r.fest && r.grenzen.max >= 3);
    await hin(a.id, (r) => (r.heute.wert === 3 ? 2 : 3), V);
  }, 60000);
  it("le délai d'opposition du Netz : simulé, nouvelle version, puis retour", () => hin("netz.einspruch_stunden", (r) => (r.heute.wert === 48 ? 24 : 48), "netz_motor_einstellungen_verlauf"), 90000);
});

describe("le serveur juge", () => {
  it("un autre profil : l'écran ferme tout, et le serveur refuse même un geste forcé", async () => {
    const { k, quellen } = await katalog(), r = reglerNach(k, "frist.objektiv.ln_3t"), n = await anzahl("zwilling_regler_verlauf");
    try {
      WER = "lnb";
      const fremd = await katalog("lnb");
      expect(fremd.k.regler.filter((x) => x.darf.ja)).toEqual([]);
      expect(await reglerUebernehmen(r, 7, { ...O("lnb"), quellen })).toMatchObject({ ok: false });
      expect(await reglerPorten().fristSetzen({ art: "objektiv", element: "ln_3t", wert: 7 })).toMatchObject({ fehler: true, code: "42501" });
    } finally { WER = "chefin"; }
    expect(await anzahl("zwilling_regler_verlauf")).toBe(n);
  }, 90000);
});
