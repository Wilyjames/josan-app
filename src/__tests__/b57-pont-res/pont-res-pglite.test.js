// ============================================================
//  LOT 57 (18.12.2026, B) — LE PONT, domaine res, de bout en bout (monde du LOT 56). Les dépôts res sont des enregistreurs
//  (aucun stockage de l'app) posés à la place des modules dans la table res ; tout le reste est le chemin réel.
//   ① Material : Ausgabe (Dispo) à la main → material.ablauf.ma_uebernahme, niveaux 1 → 4 ; Mitnehmen (MA) : son propre Ablauf ;
//   ② Fuhrpark : panneStatusSetzen « an_leitung » → rien ; « freigegeben » → fuhrpark.ablauf.reparaturAbschluss ;
//   ③ Kraftstoff → paie : lohnabzugVorschlagen à la main → DL.lohn.kraftstoffAbzugEntscheiden : clé lohn AUS → rien ;
//      AN → l'ordre attend le Ja (≤ 3), aucune écriture sans lui ;
//   ④ appel explicite (pontEnde) : unterkunft.ablauf.problemMa → problemBuero ; ⑤ fin de RETOUR : rien, pas même le journal.
//  (texte d'en-tête du LOT 56 ci-dessous, pour le monde)
//  Monde PGlite du LOT 55 : toutes les migrations de la pose k (+ 202400) ; read_from = carte de prod du banc + clés _1217
//  de prod (REPRISE §00.6) + pose k ; la clé du pont vernetzung:pont_1218 en plus. Niveaux réglés par la porte du pupitre.
//  Chemins réels : logEreignis (lib/verlauf.js) → oreille → pont.js → ereignisMelden (V7) → stufeHandeln → ordres serveur.
//  Les dépôts du pont sont des enregistreurs (aucun stockage de l'app ici) ; l'humain les appelle comme l'écran le ferait.
//   ① dépôt (geld) : statistikRepository.zuordnungSetzen à la main → D4.statistik.wirtschaftsAlarme, niveaux 1 → 4 ;
//   ② dépôt (verw) : verwaltungRepository.dokumentPruefen à la main → D4.verwaltung.nachweisAblauf ;
//   ③ le Zwilling qui fait le même geste (alsZwilling) : le pont se tait (sa fin passe par ablaufEndeMelden) ;
//   ④ Verlauf → paie : « antrag_gestellt » (Vorschuss beantragt) → DL.lohn.vorschussEntscheiden : clé lohn AUS → rien ;
//      AN → au plus 3, l'ordre attend le Ja, rien n'est écrit ;
//   ⑤ clé du pont AUS : la même main ne lance rien ; clé du domaine AUS : rien.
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
import { RES } from "../../lib/vernetzung/pontDomaenen/res.js";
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
  await pontKarteGekommen(karte, () => pontInstallieren({ lader: {}, domaenen: { res: RES.map((e) => (e.objekt ? { ...e, lader: async () => ({ [e.objekt]: objFuer(e.objekt) }) } : e)) },
    client: { rpc: () => ({ then: (ok) => Promise.resolve({ data: null, error: null }).then(ok) }) }, melden }));
}, 1_800_000);
afterAll(async () => {
  wirkungKarteSetzen(null); vernetzungLeserKarteSetzen(null); vernetzungRpcSetzen(null); ablaufStufenSetzen(null); _bancGestenLeeren(); _bancLaufLeeren(); _bancPontLeeren();
  if (db) await db.close();
});


let nr = 0;
const ordre = async (von, ref, nach) => zeile(`ereignis:${von}:hand:${ref}:${nach}`);

describe("LOT 57 · ① Material : Ausgabe à la main → Übernahme, au niveau réglé", () => {
  const VON = "material.ablauf.ausgabe"; const NACH = "material.ablauf.ma_uebernahme";
  for (const stufe of [1, 2, 3, 4]) {
    it(`niveau ${stufe}`, async () => {
      const { g, stufe: soll } = erwartet(NACH, stufe); expect(g, NACH).toBeTruthy();
      expect(await pupitre(NACH, stufe)).toMatchObject({ stufe }); await stufenNeu();
      nr += 1; const id = `ART-${nr}`; R.gemeldet = [];
      const w = await objFuer("materialRepository").bewegungBuchen({ id, artikelId: id, typ: "ausgabe", wer: "Dispo", empfaenger: "MA X", empfaengerId: "ma-1", menge: 1 });
      expect(w).toEqual({ id, ok: true });
      await ruhe();
      expect(R.gemeldet).toEqual([expect.objectContaining({ art: "ablauf_ende", ablauf: VON, ref: `hand:${id}` })]);
      const z = await ordre(VON, id, NACH);
      if (soll <= 1) expect(z).toBe(null); else expect(z).toMatchObject({ status: TUN[soll], stufe: soll });
    }, 300000);
  }
  it("Mitnehmen (le MA pour lui-même) : son propre Ablauf, pas l'Ausgabe ; le Zwilling : rien", async () => {
    nr += 1; R.gemeldet = [];
    await objFuer("materialRepository").bewegungBuchen({ id: `ART-${nr}`, artikelId: `ART-${nr}`, typ: "ausgabe", wer: "MA X", empfaenger: "MA X", empfaengerId: "ma-1" }); await ruhe();
    expect(R.gemeldet.map((m) => m.ablauf)).toEqual(["material.ablauf.ma_selbstbedienung"]);
    R.gemeldet = [];
    await alsZwilling(() => objFuer("materialRepository").bewegungBuchen({ id: "Z", artikelId: "Z", typ: "ausgabe", wer: "Dispo", empfaenger: "MA Y", empfaengerId: "ma-2" })); await ruhe();
    expect(R.gemeldet).toEqual([]);
  }, 300000);
});

describe("LOT 57 · ② Fuhrpark : seule la décision de la Leitung finit l'Ablauf", () => {
  it("an_leitung → rien ; freigegeben → reparaturAbschluss au niveau réglé (plafond du geste)", async () => {
    const VON = "fuhrpark.ablauf.reparaturFreigabe"; const NACH = "fuhrpark.ablauf.reparaturAbschluss";
    await pupitre(NACH, 3); await stufenNeu(); R.gemeldet = [];
    await objFuer("fuhrparkRepository").panneStatusSetzen("PANNE-1", { panneStatus: "an_leitung", kosten: 100 }); await ruhe();
    expect(R.gemeldet).toEqual([]);
    await objFuer("fuhrparkRepository").panneStatusSetzen("PANNE-1", { panneStatus: "freigegeben" }); await ruhe();
    expect(R.gemeldet).toEqual([expect.objectContaining({ ablauf: VON, ref: "hand:PANNE-1" })]);
    const { stufe: soll } = erwartet(NACH, 3);   // le geste de la suite plafonne (reparaturAbschluss : 1, signal seul)
    const z = await ordre(VON, "PANNE-1", NACH);
    if (soll <= 1) expect(z).toBe(null); else expect(z).toMatchObject({ status: TUN[soll], stufe: soll });
    expect(await journal(VON, "hand:PANNE-1")).toBeGreaterThanOrEqual(1);   // le signal est au journal
  }, 300000);
});

describe("LOT 57 · ③ Kraftstoff → paie : Lohnabzug vorgeschlagen à la main", () => {
  const VON = "kraftstoff.ablauf.rueckforderung"; const NACH = "DL.lohn.kraftstoffAbzugEntscheiden";
  it("clé lohn AUS : la suite de paie ne part pas", async () => {
    await schalter("vernetzung:wirkung_lohn_1217", false); R.gemeldet = []; R.rufe = [];
    await objFuer("kraftstoffRepository").lohnabzugVorschlagen({ maId: "ma-1", monat: "2026-11", grund: "Banc" }); await ruhe();
    expect(R.gemeldet.map((m) => m.ablauf)).toEqual([VON]);
    expect(await ordre(VON, "ma-1:2026-11", NACH)).toBe(null);
    await schalter("vernetzung:wirkung_lohn_1217", true);
  }, 300000);
  it("clé lohn AN, 4 demandé : 3 ; l'ordre attend le Ja ; aucune écriture de paie", async () => {
    expect(await pupitre(NACH, 4)).toMatchObject({ stufe: 3, gedeckelt: true }); await stufenNeu();
    R.rufe = [];
    await objFuer("kraftstoffRepository").lohnabzugVorschlagen({ maId: "ma-1", monat: "2026-12", grund: "Banc" }); await ruhe();
    const { stufe: soll } = erwartet(NACH, 3); expect(soll).toBeLessThanOrEqual(3);
    expect(await ordre(VON, "ma-1:2026-12", NACH)).toMatchObject({ status: TUN[soll], stufe: soll });
    expect(R.rufe.map((r) => r[0])).toEqual(["kraftstoffRepository.lohnabzugVorschlagen"]);   // le geste humain seul ; rien d'autre
    expect(await q("select count(*)::int n from public.zwilling_auftraege where ablauf = $1 and status in ('einspruch_frist','faellig','ausgefuehrt')", [NACH])).toEqual([{ n: 0 }]);
  }, 300000);
});

describe("LOT 57 · ④ appel explicite · ⑤ fin de retour", () => {
  it("pontEnde(problemMa) → problemBuero ; une fin de retour : rien, pas même le journal", async () => {
    await pupitre("unterkunft.ablauf.problemBuero", 2); await stufenNeu(); R.gemeldet = [];
    pontEnde("unterkunft.ablauf.problemMa", "PROB-1", { id: "PROB-1", unterkunftId: "UK-1" }); await ruhe();
    expect(R.gemeldet).toEqual([expect.objectContaining({ ablauf: "unterkunft.ablauf.problemMa", ref: "hand:PROB-1" })]);
    const { stufe: soll } = erwartet("unterkunft.ablauf.problemBuero", 2);
    const z = await ordre("unterkunft.ablauf.problemMa", "PROB-1", "unterkunft.ablauf.problemBuero");
    if (soll <= 1) expect(z).toBe(null); else expect(z).toMatchObject({ status: TUN[soll], stufe: soll });
    R.gemeldet = [];
    pontEnde("D1.koordination.organisationAkzeptieren", "TODO-9", { id: "TODO-9" }); await ruhe();
    expect(R.gemeldet).toEqual([]);
    expect(await journal("D1.koordination.organisationAkzeptieren", "hand:TODO-9")).toBe(0);
  }, 300000);
});
