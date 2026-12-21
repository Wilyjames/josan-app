// ============================================================
//  Z1 / AUTO-RES (14.12.2026) — « PSA unter Mindestbestand » porté par le Netz : le groupe D2 « psa » (20261214170100)
//  et le lien S112 (src/lib/zwilling/drahtResPsa1214.js). PGlite, toutes les migrations, droits de production.
//  DONNÉES INVENTÉES (ids « p-* », noms « Test … »).
//   ① AUS : tagesbericht:netz absent → {aus} ; clé maîtresse ou clé res absente → [] (rien lu)
//   ② AN : parité avec verwaltung/logic.js#psaUnterMindest, moins les articles déjà commandés ; seuls psaArtikel et
//      psaBestellungen sont lus ; document illisible → []
//   ③ le Netz : D2 → netzLauf → « Ablauf starten: materialbestellung » (S112, niveau 1), écrit par la porte existante
//   ④ droits (service_role seul, SECURITY DEFINER, search_path '') · ⑤ inverse (refus sous la clé, puis la fonction tombe)
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, als, code } from "../../../__tests__/droits-fuites/_basis.js";
import { psaUnterMindest } from "../../verwaltung/logic.js";
import { netzLauf } from "../../../lib/zwilling/netzLauf.js";
import { drahtKatalog } from "../../../lib/zwilling/drahtVorschlaege.js";
import { drahtKatalogResPsa, resPsaSchalter, resPsaGruppen, RES_PSA_FAKT } from "../../../lib/zwilling/drahtResPsa1214.js";
import KERN from "../../../lib/zwilling/netzKern.gen.json";
import MODELLE from "../../../lib/zwilling/katalogModelle.gen.json";

const J = "2026-12-14T09:47:00.000Z";
const ARTIKEL = [
  { id: "p-helm", name: "Test Helm", bestand: 2, mindest: 5 },             // sous le minimum, commandé → rien
  { id: "p-weste", name: "Test Weste", bestand: 1, mindest: 4 },           // sous le minimum, commande livrée → fait
  { id: "p-brille", name: "Test Brille", bestand: 0, mindest: 3 },         // sous le minimum → fait
  { id: "p-schuh", name: "Test Schuh", bestand: 9, mindest: 5 },           // au-dessus → rien
  { id: "p-ohne", name: "Test Ohne", bestand: 0 },                         // sans seuil → rien
  { id: "p-leer", name: "Test Leer", bestand: 0, mindest: "" },            // seuil vide → rien
  { id: "p-str", name: "Test Text", bestand: "1", mindest: "2" },          // nombres en texte → fait
  { id: "p-nan", name: "Test NaN", bestand: "viel", mindest: 2 },          // bestand illisible = 0 → fait
  { id: "p-gleich", name: "Test Gleich", bestand: 3, mindest: 3 },         // pas « < » → rien
  { id: "p-weg", name: "Test Weg", bestand: 0, mindest: 2, deletedAt: "2026-12-01T00:00:00Z" },   // supprimé → rien
  { id: "p mit leer", name: "Test Id", bestand: 0, mindest: 2 },           // id hors motif → rien
];
const BESTELLUNGEN = [
  { id: "b1", artikelId: "p-helm", menge: 3, status: "offen" },
  { id: "b2", artikelId: "p-weste", menge: 3, status: "geliefert" },
  { id: "b3", artikelId: "p-brille", menge: 3, status: "offen", deletedAt: "2026-12-02T00:00:00Z" },   // commande supprimée : ne compte pas
];
const VW = { psaArtikel: ARTIKEL, psaBestellungen: BESTELLUNGEN, urlaubKonto: { "x": { jahr: 2026 } } };

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const setzen = (k, v) => q("insert into public.app_state (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value", [k, typeof v === "string" ? v : JSON.stringify(v)]);
const schalter = (cle, wert) => db.exec(wert == null
  ? `update public.app_config set value = value - '${cle}' where key = 'read_from'`
  : `insert into public.app_config (key, value) values ('read_from', '{"${cle}": "${wert}"}'::jsonb) on conflict (key) do update set value = public.app_config.value || '{"${cle}": "${wert}"}'::jsonb`);
const d2 = async () => (await q("select public.tagesbericht_netz_ereignisse_psa() r"))[0].r;
const allesAn = async () => { await schalter("tagesbericht:netz", "an"); await schalter("zwilling:autopilot_1214", "an"); await schalter("autopilot:res_1214", "an"); };
const allesAus = async () => { for (const k of ["tagesbericht:netz", "zwilling:autopilot_1214", "autopilot:res_1214"]) await schalter(k, null); };
const browser = (art, best) => {   // la règle du navigateur, moins les articles déjà commandés (psaBefund : « bestellt »)
  const offen = new Set(best.filter((b) => !b.deletedAt && b.status !== "geliefert" && b.status !== "storniert").map((b) => String(b.artikelId)));
  return psaUnterMindest(art.filter((a) => !a.deletedAt)).map((a) => String(a.id))
    .filter((id) => !offen.has(id) && /^[A-Za-z0-9_.-]{1,80}$/.test(id)).sort();
};

beforeAll(async () => {
  db = await basisAufbauen();
  await setzen("state:verwaltung", VW);
}, 240000);
afterAll(async () => { if (db) await db.close(); });

describe("RES PSA · ① AUS", () => {
  it("tagesbericht:netz absent → {aus} ; une des deux clés absente → []", async () => {
    await allesAus();
    expect(await d2()).toEqual({ aus: true });
    await schalter("tagesbericht:netz", "an");
    expect(await d2()).toEqual([]);
    await schalter("zwilling:autopilot_1214", "an");
    expect(await d2()).toEqual([]);
    await schalter("zwilling:autopilot_1214", null); await schalter("autopilot:res_1214", "an");
    expect(await d2()).toEqual([]);
    await allesAus();
  });
});

describe("RES PSA · ② AN : la règle du navigateur", () => {
  it("parité avec psaUnterMindest (moins les articles commandés) ; type et id seulement", async () => {
    await allesAn();
    const r = await d2();
    expect(r.map((f) => f.objekt)).toEqual(browser(ARTIKEL, BESTELLUNGEN));
    expect(r.map((f) => f.objekt)).toEqual(["p-brille", "p-nan", "p-str", "p-weste"]);
    expect(r.every((f) => f.typ === RES_PSA_FAKT && Object.keys(f).sort().join() === "objekt,typ")).toBe(true);
    await allesAus();
  });
  it("200 articles tirés au sort : même résultat que le navigateur", async () => {
    let s = 7; const zufall = () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
    const werte = [0, 1, 2, 3, 5, "2", "", null, "x", 4.5, "3,5"];
    const art = Array.from({ length: 200 }, (_, i) => {
      const a = { id: `z${i}`, name: `Test ${i}`, bestand: werte[Math.floor(zufall() * werte.length)] };
      const m = werte[Math.floor(zufall() * werte.length)]; if (zufall() > 0.1) a.mindest = m;
      return a;
    });
    const best = art.filter(() => zufall() < 0.2).map((a, i) => ({ id: `zb${i}`, artikelId: a.id, menge: 1, status: ["offen", "bestellt", "geliefert", "storniert"][i % 4] }));
    await setzen("state:verwaltung", { psaArtikel: art, psaBestellungen: best });
    await allesAn();
    expect((await d2()).map((f) => f.objekt).sort()).toEqual(browser(art, best));
    await setzen("state:verwaltung", VW);
    await allesAus();
  });
  it("document illisible, d'une autre forme, ou sans PSA → []", async () => {
    await allesAn();
    for (const v of ["kein json", "[]", { psaArtikel: "nein" }, {}]) {
      await setzen("state:verwaltung", v);
      expect(await d2()).toEqual([]);
    }
    await setzen("state:verwaltung", VW);
    await allesAus();
  });
});

describe("RES PSA · ③ le Netz : un fait, une proposition, niveau 1", () => {
  it("D2 → netzLauf → Ablauf starten: materialbestellung (S112), après le « Ja » ; écrit par la porte existante", async () => {
    await allesAn();
    const fakten = await d2();
    const lage = { heute: "2026-12-14", feiertage: [], funktionen: [{ id: "material_logistik", name: "material_logistik", position: 1 }], aufgaben: [],
      ablaeufe: MODELLE.modelle, glocken: [], dossiers: [], entscheidungen: [{ draht_id: "S112", entscheidung: "ja", stufe: 2 }], ereignisse: fakten };
    expect(netzLauf({ lage, register: KERN.register, vorschlaege: drahtKatalog(false) }).zeilen).toEqual([]);
    const karte = { "zwilling:autopilot_1214": "an", "autopilot:res_1214": "an" };
    expect(resPsaGruppen(["material"], resPsaSchalter(karte))).toEqual(["material", "psa"]);
    const an = netzLauf({ lage, register: KERN.register, vorschlaege: drahtKatalogResPsa(drahtKatalog(false), resPsaSchalter(karte)) });
    expect(an.zeilen.map((z) => [z.draht_id, z.tun, z.ablauf_id, z.stufe])).toEqual(Array.from({ length: 4 }, () => ["S112", "starten", "materialbestellung", 1]));
    const w = await q("select public.tagesbericht_netz_vorschlaege_schreiben($1::jsonb, $2::timestamptz, $3::jsonb) r", [JSON.stringify(an.zeilen), J, "{}"]);
    expect(w[0].r).toEqual({ neu: 4, schon_da: 0, ungueltig: 0 });
    await allesAus();
  });
});

describe("RES PSA · ④ droits", () => {
  it("service_role seul ; SECURITY DEFINER, search_path ''", async () => {
    for (const k of ["verwaltung", "material", "chefin", "master", "ma"]) {
      expect(await als(db, k, () => code(q("select public.tagesbericht_netz_ereignisse_psa()")))).toBe("42501");
    }
    expect((await q("select has_function_privilege('service_role', 'public.tagesbericht_netz_ereignisse_psa()', 'execute') t"))[0].t).toBe(true);
    expect((await q("select has_function_privilege('anon', 'public.tagesbericht_netz_ereignisse_psa()', 'execute') t"))[0].t).toBe(false);
    const sd = await q("select p.prosecdef, p.proconfig from pg_proc p where p.proname = 'tagesbericht_netz_ereignisse_psa'");
    expect(sd.map((x) => [x.prosecdef, x.proconfig])).toEqual([[true, ["search_path=\"\""]]]);
  });
});

describe("RES PSA · ⑤ inverse", () => {
  it("refuse (55000) sous la clé ; clé AUS : la fonction tombe, aucune ligne touchée", async () => {
    const rb = () => db.exec(__anwenden(() => fs.readFileSync(path.join(process.cwd(), "supabase/rollback/20261214170100_res_psa_netz_inverse.sql"), "utf8")));
    await allesAn();
    expect(await code(rb())).toBe("55000");
    expect((await q("select to_regprocedure('public.tagesbericht_netz_ereignisse_psa()') f"))[0].f).not.toBeNull();
    await allesAus();
    const n0 = (await q("select count(*)::int n from public.app_state"))[0].n;
    await rb();
    expect((await q("select to_regprocedure('public.tagesbericht_netz_ereignisse_psa()') f"))[0].f).toBeNull();
    expect((await q("select count(*)::int n from public.app_state"))[0].n).toBe(n0);
  });
});
