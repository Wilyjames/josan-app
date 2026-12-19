// ============================================================
//  LOT 60 (18.12.2026, B) — LE PONT, domaine projekte, de bout en bout (monde du LOT 56, comme le LOT 59). Les dépôts projekte
//  sont des enregistreurs (aucun stockage de l'app) posés à la place des modules dans la table ; tout le reste est le chemin réel.
//   ① Nachtrag-Modell : « eingereicht » à la main (NachtragModellPanel → projekteRepository.nachtragStatus) → signal au journal
//      et la suite nachtragEntscheiden selon le niveau du pupitre (plafonné par son geste) ; l'appel de la commande (avec
//      rechnungNr, LOT 58 : domaine plan) et un pas intermédiaire : rien ;
//   ② appel explicite (anschlaege/hooks.js · erinnern) → signal au journal ;
//   ③ clé du pont AUS : la même main ne lance rien.
//  Données inventées. Rejoué en UTC et Europe/Berlin.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, vi, beforeAll, afterAll } from "vitest";
vi.mock("../../lib/verlaufGanzAus.js", () => ({ verlaufGanzAus: () => true }));   // le journal éteint : logEreignis ne stocke rien ici
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";
import { wirkungKarteSetzen, wirkungLaden, _bancLaufLeeren } from "../../lib/vernetzung/lauf.js";
import { vernetzungLeserKarteSetzen, vernetzungRpcSetzen, ablaufStufenLaden, ablaufStufenSetzen } from "../../lib/vernetzung/leser.js";
import { gestenAlle, gesteDeckel, _bancGestenLeeren } from "../../lib/vernetzung/gesten.js";
import { ereignisMelden } from "../../lib/vernetzung/ereignis.js";
import { pontKarteGekommen, alsZwilling, pontEnde, _bancPontLeeren } from "../../lib/vernetzung/pontHoerer.js";
import { PROJEKTE } from "../../lib/vernetzung/pontDomaenen/projekte.js";
import { pontGemeldet } from "../../lib/vernetzung/pontHoerer.js";
import { pontInstallieren } from "../../lib/vernetzung/pont.js";
import { logEreignis } from "../../lib/verlauf.js";

const W = process.cwd();
const J = (x) => JSON.stringify(x);
const PROD = JSON.parse(fs.readFileSync(path.join(W, "src/__tests__/guten-tag-1215/fixtures/carte-prod-entlasten-aus-plus5.json"), "utf8"));
const DOMAENEN = ["verw", "plan", "terrain", "res", "komm", "netz", "geld", "ln", "projekte", "notation", "lohn"];
const AN_1217 = ["concept:vernetzung_1217", "zwilling:regler_1213", "zwilling:einheitlich_ensemble_1217",
  ...["admin_tuer", "ausfuehrer", "auto_max", "autonomie_beleg", "entwurf_objekt", "ereignis", "frist_einheit", "ich", "kette", "leser", "schutz_regler"].map((k) => `vernetzung:${k}_1217`),
  ...DOMAENEN.filter((d) => d !== "lohn").map((d) => `vernetzung:luecken_${d}_1217`),
  ...DOMAENEN.map((d) => `vernetzung:wirkung_${d}_1217`), "hotfix:signal_trous_1217", "planspiel:pupitre_1217", "vernetzung:pont_1218"];
let karte = { ...PROD, ...Object.fromEntries(AN_1217.map((k) => [k, "an"])) };
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const karteSchreiben = () => q("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = excluded.value", [J(karte)]);
const lies = (k) => karte[k] === "an";
async function schalter(k, an) { karte = { ...karte, [k]: an ? "an" : "aus" }; await karteSchreiben(); pontKarteGekommen(karte, async () => {}); }
async function rpc(name, args = {}) {
  const namen = Object.keys(args); const werte = namen.map((n) => args[n]);
  const typ = (v) => (Array.isArray(v) ? "::text[]" : v && typeof v === "object" ? "::jsonb" : "");
  const sql = `select public.${name}(${namen.map((n, i) => `${n} => $${i + 1}${typ(werte[i])}`).join(", ")}) r`;
  await db.exec("begin");
  try {
    await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN.chefin.sub, role: "authenticated" })]); await db.exec("set local role authenticated");
    const r = (await q(sql, werte.map((v) => (v && typeof v === "object" && !Array.isArray(v) ? J(v) : v))))[0].r; await db.exec("commit"); return r;
  } catch (e) { await db.exec("rollback"); return { fehler: true, code: String(e.code || "") }; }
}
const PORTEN = Object.freeze({
  anlegen: (a) => rpc("zwilling_auftrag_anlegen", a), lesen: (a = {}) => rpc("zwilling_auftraege_lesen", a), ja: (a) => rpc("zwilling_auftrag_ja", a),
  nein: (a) => rpc("zwilling_auftrag_nein", a), erledigt: (a) => rpc("zwilling_auftrag_erledigt", a), rueckgaengig: (a) => rpc("zwilling_auftrag_rueckgaengig", a),
});
const JOURNAL = (a) => rpc("vernetzung_ereignis_melden", a);
const pupitre = (ablauf, stufe) => rpc("zwilling_ablauf_stufe_setzen", { p_ablauf: ablauf, p_stufe: stufe, p_grund: "Banc LOT 56" });
const stufenNeu = () => ablaufStufenLaden((name, args) => rpc(name, args));
const zeile = async (s) => (await q("select status, stufe from public.zwilling_auftraege where schluessel = $1", [s]))[0] || null;
const journal = async (ablauf, ref) => (await q("select count(*)::int n from public.vernetzung_ereignis where ablauf_id = $1 and ref = $2", [ablauf, ref]).catch(() => [{ n: -1 }]))[0].n;
// les suites partent en arrière-plan (le geste humain n'attend pas) : on attend que tout soit retombé
let laeuft = 0;
const melden = async (a) => { laeuft += 1; try { R.gemeldet.push(a); return await ereignisMelden(a, PORTEN, JOURNAL); } finally { laeuft -= 1; } };
const ruhe = async () => { for (let i = 0; i < 400; i++) { await new Promise((r) => setTimeout(r, 10)); if (laeuft === 0) { await new Promise((r) => setTimeout(r, 30)); if (laeuft === 0) return; } } };
const R = { gemeldet: [], rufe: [] };
const rec = (praefix) => new Proxy({}, { get: (t, name) => (typeof name !== "string" || name === "then" ? undefined
  : (t[name] ||= async (...a) => { R.rufe.push([`${praefix}.${name}`, ...a]); return { id: (a[0] && a[0].id) || "ok", ok: true }; })),
  set: (t, name, v) => { t[name] = v; return true; } });
const FAKE = {}; const objFuer = (n) => (FAKE[n] ||= rec(n));
// le client partagé de l'app (RPC) : ici, une réponse sans erreur ; le pont l'enveloppe
const CLIENT = { rpc: (name, args) => ({ then: (ok, nein) => Promise.resolve(args && args.kaputt ? { data: null, error: { code: "42501" } } : { data: { ok: true }, error: null }).then(ok, nein) }) };
const erwartet = (nach, stufe) => { const g = gestenAlle().find((x) => x.ablauf === nach); return { g, stufe: Math.min(stufe, gesteDeckel(g)) }; };
const TUN = { 1: null, 2: "vorschlag", 3: "wartet_ja", 4: "einspruch_frist" };

beforeAll(async () => {
  db = await weltAufbauen({ ohne: ["20261217202400_vernetzung_paie_setzen.sql"] });
  await karteSchreiben();
  await db.exec(__anwenden(() => fs.readFileSync(path.join(W, "supabase/migrations/20261217202400_vernetzung_paie_setzen.sql"), "utf8")));
  wirkungKarteSetzen(lies); vernetzungLeserKarteSetzen(lies); vernetzungRpcSetzen((n, a) => rpc(n, a));
  _bancGestenLeeren(); _bancLaufLeeren(); _bancPontLeeren();
  await wirkungLaden();
  // l'installation que fait pontKarteGekommen dans le navigateur, avec les dépôts du banc et les portes PGlite
  await pontKarteGekommen(karte, () => pontInstallieren({ lader: {}, domaenen: { projekte: PROJEKTE.map((e) => (e.objekt ? { ...e, lader: async () => ({ [e.objekt]: objFuer(e.objekt) }) } : e)) },
    client: CLIENT, melden }));
}, 1_800_000);
afterAll(async () => {
  wirkungKarteSetzen(null); vernetzungLeserKarteSetzen(null); vernetzungRpcSetzen(null); ablaufStufenSetzen(null); _bancGestenLeeren(); _bancLaufLeeren(); _bancPontLeeren();
  if (db) await db.close();
});




const ordres = async (ablauf) => (await q("select count(*)::int n from public.zwilling_auftraege where ablauf = $1", [ablauf]))[0].n;

describe("LOT 60 · ① Nachtrag-Modell eingereicht à la main", () => {
  it("signal, suite selon le pupitre ; commande et pas intermédiaire : rien", async () => {
    const VON = "projekte.ablauf.nachtragBeantragen", NACH = "projekte.ablauf.nachtragEntscheiden";
    await pupitre(NACH, 4); await stufenNeu(); R.gemeldet = [];
    const repo = objFuer("projekteRepository");
    await repo.nachtragStatus("N-1", "pruefung", "PM", "", { istGf: false }); await ruhe();
    expect(R.gemeldet).toEqual([]);
    await repo.nachtragStatus("N-1", "eingereicht", "PM", "", { istGf: false, preiseFix: {} }); await ruhe();
    expect(R.gemeldet).toEqual([expect.objectContaining({ ablauf: VON, ref: "hand:N-1" })]);
    expect(await journal(VON, "hand:N-1")).toBeGreaterThanOrEqual(1);
    const { stufe } = erwartet(NACH, 4);
    if (TUN[stufe]) expect(await ordres(NACH)).toBeGreaterThanOrEqual(1); else expect(await ordres(NACH)).toBe(0);
    R.gemeldet = [];
    await repo.nachtragStatus("N-2", "eingereicht", "PM", "", { istGf: false, rechnungNr: "" }); await ruhe();   // la commande (domaine plan)
    expect(R.gemeldet).toEqual([]);
  }, 300000);
});

describe("LOT 60 · ② appel explicite", () => {
  it("anschlaege.erinnern → signal au journal", async () => {
    R.gemeldet = [];
    pontEnde("D2.anschlaege.erinnern", "A-1"); await ruhe();
    expect(R.gemeldet).toEqual([expect.objectContaining({ ablauf: "D2.anschlaege.erinnern", ref: "hand:A-1" })]);
    expect(await journal("D2.anschlaege.erinnern", "hand:A-1")).toBeGreaterThanOrEqual(1);
  }, 300000);
});

describe("LOT 60 · ③ clé du pont AUS", () => {
  it("la même main ne lance rien", async () => {
    await schalter("vernetzung:pont_1218", false); R.gemeldet = [];
    await objFuer("projekteRepository").nachtragStatus("N-3", "eingereicht", "PM", "", { istGf: false }); pontEnde("D2.anschlaege.erinnern", "A-2"); await ruhe();
    expect(R.gemeldet).toEqual([]);
    await schalter("vernetzung:pont_1218", true);
  }, 300000);
});
