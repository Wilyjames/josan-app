// ============================================================
//  P004-02 (MAJEUR) · M2.ouv-p001-025 · 11.11.2026 — la porte étroite
//  material_uebergabe_beantworten (migration 20261111428700), jouée sous RLS.
//
//  AUFBAU wie k1/material-rueckgabe-grenzen-pglite.test.js : PGlite avec TOUTES
//  les migrations ; chaque RPC passe par _pglite-rest.js sous `set role
//  authenticated` avec les claims du profil. DONNÉES INVENTÉES.
//
//  ① le MA répond à SA remise (voll) : une écriture, la remise porte la réponse ;
//  ② l'onglet périmé répond ensuite « abgelehnt » : 22023 « bereits beantwortet »,
//     RIEN n'est écrit (c'est le cœur de P004-02 : plus de « dokumentiert » muet) ;
//  ③ deux réponses lancées ensemble sur une remise ouverte : exactement une passe ;
//  ④ le MA ne répond pas à la remise d'un autre (42501, rien écrit) ;
//  ⑤ le Lager (droit d'écriture de state:material) répond avec le reliquat rendu :
//     la remise et le mouvement arrivent ensemble, avec la ligne de journal ;
//  ⑥ seuls les champs de la réponse viennent du client (menge, artikelId gardés) ;
//  ⑦ un mouvement qui n'appartient pas à la réponse (annahmeVon autre) : 22023, rien écrit ;
//  ⑧ anon ne peut pas appeler la porte.
//  Relecture M2.chef-serveur-2 (11.11) :
//  ⑨ un reliquat au-delà de la remise (9999) : 22023, rien écrit ; ⑩ mengeErhalten hors bornes ou contraire à
//     l'annahme : 22023 ; ⑪ un mouvement ne garde que ses champs, artikelId / Baustelle / einheitNr viennent du
//     serveur ; ⑫ une contre-sortie « transfer_strittig » pour une remise qui ne vient pas d'un transfert : 22023 ;
//  ⑬ celle d'un transfert va sur la Baustelle source du SERVEUR ; ⑭ MA : l'appartenance avant le type (42501).
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

vi.mock("@supabase/supabase-js", async () => {
  const m = globalThis.__p00402Rest || (globalThis.__p00402Rest = await import("../w4/_pglite-rest.js"));
  return m.supabaseModul();
});
const { G } = globalThis.__p00402Rest || (globalThis.__p00402Rest = await import("../w4/_pglite-rest.js"));

const BERTA_U = "00000000-0000-4000-8000-000000400201";
const MONA_U = "00000000-0000-4000-8000-000000400202";
const KEY = "state:material";
const BS = "Musterstadt";
const admin = async (text, p) => {
  await G.db.exec("reset role");
  await G.db.query("select set_config('request.jwt.claims', '', false)");
  return (await G.db.query(text, p)).rows;
};
const stand = async () => (await admin("select value, version from public.app_state where key = $1", [KEY]))[0];
const ausgabe = (id, x = {}) => ({ id, artikelId: "art-gitter", typ: "ausgabe", menge: 4, baustelle: BS, wer: "Mona Lager",
  empfaenger: "Berta Muster", empfaengerId: "ma-berta", uebergabeArt: "depot", ts: "2026-11-10T08:00:00.000Z", ...x });
const START = () => ({
  inventar: [{ id: "art-gitter", name: "Absperrgitter", kategorie: "Sicherung", einheit: "Stück", bestand: 40, mindest: 2 }],
  bewegungen: [ausgabe("u-1"), ausgabe("u-2"), ausgabe("u-3"), ausgabe("u-4"), ausgabe("u-dora", { empfaenger: "Dora Muster", empfaengerId: "ma-dora" }), ausgabe("u-5"), ausgabe("u-6"), ausgabe("u-7"), ausgabe("u-8"), ausgabe("u-9"),
    ausgabe("u-t", { baustelle: "Neustadt", quelle: "transfer", vonBaustelle: "Altstadt", transferId: "t-1" }),
    { id: "u-dora-direkt", artikelId: "art-gitter", typ: "ausgabe", menge: 2, baustelle: BS, wer: "Mona Lager", empfaenger: "Dora Muster", empfaengerId: "ma-dora", ts: "2026-11-10T08:00:00.000Z" }],
  rueckgaben: [], verbrauch: [], nichtErhalten: [], vorschlagEntscheidungen: {}, qrEinzelKategorien: {},
  audit: [{ id: "a-1", aktion: "ausgabe_gebucht", zielId: "u-1", wer: "Mona Lager", ts: "2026-11-10T08:00:00.000Z" }],
});
const antwort = (annahme, x = {}) => ({ annahme, mengeErhalten: annahme === "voll" ? 4 : 0, empfangBestaetigt: annahme !== "abgelehnt",
  empfangBestaetigtVon: "Berta Muster", empfangZustand: "einsatzbereit", empfangNotiz: annahme === "voll" ? null : "kaputt geliefert",
  empfangMaengel: null, empfangFotoId: null, empfangFotoName: null, empfangBestaetigtTs: "2026-11-11T09:00:00.000Z", ...x });

let SB;
async function als(sub) {
  G.sub = sub;
  if (!SB) {
    vi.stubGlobal("localStorage", { getItem: () => null, setItem: () => {}, removeItem: () => {}, key: () => null, length: 0 });
    vi.stubGlobal("window", { addEventListener: () => {}, removeEventListener: () => {}, location: { search: "", hostname: "localhost" } });
    SB = (await import("../../supabase.js")).supabase;
  }
  return SB;
}
async function beantworten(sub, id, neu, dazu = [], audit = null) {
  const sb = await als(sub);
  const vorher = await stand();
  const a = await sb.rpc("material_uebergabe_beantworten", { p_id: id, p_neu: neu, p_dazu: dazu, p_audit: audit });
  const nachher = await stand();
  const s = JSON.parse(nachher.value);
  return { error: a.error, data: a.data, unveraendert: String(nachher.version) === String(vorher.version) && nachher.value === vorher.value,
    bew: s.bewegungen.find((b) => b.id === id) || null, alle: s.bewegungen, audit: s.audit.filter((x) => x.zielId === id) };
}

beforeAll(async () => {
  G.db = new PGlite({ extensions: { pgcrypto } });
  await G.db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(G.db, f);
  await G.db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(G.db);
  await admin("insert into auth.users (id, email) values ($1, 'berta@p00402.test'), ($2, 'mona@p00402.test')", [BERTA_U, MONA_U]);
  await admin("insert into public.profiles (id, email, role, drole, mitarbeiter_id) values ($1, 'berta@p00402.test', 'mitarbeiter', 'mitarbeiter', 'ma-berta')", [BERTA_U]);
  await admin("insert into public.profiles (id, email, role, drole, name) values ($1, 'mona@p00402.test', 'material', 'material', 'Mona Lager')", [MONA_U]);
  await admin("insert into public.app_state (key, value, version) values ('app:stammdaten', $1, 1) on conflict (key) do update set value = excluded.value",
    [JSON.stringify({ mitarbeiter: [{ id: "ma-berta", name: "Berta Muster", email: "berta@p00402.test" }, { id: "ma-dora", name: "Dora Muster", email: "" }] })]);
  await admin("insert into public.app_state (key, value, version) values ($1, $2, 7) on conflict (key) do update set value = excluded.value, version = 7", [KEY, JSON.stringify(START())]);
  for (const m of ["warn", "log", "info"]) vi.spyOn(console, m).mockImplementation(() => {});
}, 300000);
afterAll(async () => { vi.unstubAllGlobals(); vi.restoreAllMocks(); if (G.db) await G.db.close(); });

describe("P004-02 · material_uebergabe_beantworten refuse une Übergabe déjà répondue (sous RLS)", () => {
  it("① le MA répond à sa remise (voll) : une écriture, la remise porte la réponse", async () => {
    const x = await beantworten(BERTA_U, "u-1", antwort("voll"));
    expect(x.error, JSON.stringify(x.error)).toBeNull();
    expect(x.unveraendert).toBe(false);
    expect({ annahme: x.bew.annahme, ok: x.bew.empfangBestaetigt, erhalten: x.bew.mengeErhalten }).toEqual({ annahme: "voll", ok: true, erhalten: 4 });
  }, 120000);

  it("② l'onglet périmé répond ensuite « abgelehnt » : 22023 « bereits beantwortet », rien n'est écrit", async () => {
    const x = await beantworten(BERTA_U, "u-1", antwort("abgelehnt"),
      [{ id: "r-alt", artikelId: "art-gitter", typ: "rueckgabe", menge: 4, baustelle: BS, wer: "Berta Muster", annahmeVon: "u-1" }]);
    expect(x.error && x.error.code, JSON.stringify(x.error)).toBe("22023");
    expect(String(x.error && x.error.message)).toMatch(/bereits beantwortet/);
    expect(x.unveraendert).toBe(true);
    expect(x.bew.annahme).toBe("voll");
  }, 120000);

  it("③ deux réponses lancées ensemble sur une remise ouverte : exactement une passe", async () => {
    const sb = await als(BERTA_U);
    const [a, b] = await Promise.all([
      sb.rpc("material_uebergabe_beantworten", { p_id: "u-2", p_neu: antwort("voll"), p_dazu: [], p_audit: null }),
      sb.rpc("material_uebergabe_beantworten", { p_id: "u-2", p_neu: antwort("abgelehnt"), p_dazu: [], p_audit: null }),
    ]);
    const fehler = [a.error, b.error].filter(Boolean);
    expect(fehler.length, JSON.stringify([a.error, b.error])).toBe(1);
    expect(fehler[0].code).toBe("22023");
    const s = JSON.parse((await stand()).value);
    expect(["voll", "abgelehnt"]).toContain(s.bewegungen.find((x) => x.id === "u-2").annahme);
  }, 120000);

  it("④ le MA ne répond pas à la remise d'un autre (42501), rien n'est écrit", async () => {
    const x = await beantworten(BERTA_U, "u-dora", antwort("voll"));
    expect(x.error && x.error.code, JSON.stringify(x.error)).toBe("42501");
    expect(x.unveraendert).toBe(true);
  }, 120000);

  it("⑤ le Lager répond avec le reliquat rendu : remise, mouvement et journal arrivent ensemble", async () => {
    const rueck = { id: "r-u3", artikelId: "art-gitter", typ: "rueckgabe", menge: 4, baustelle: BS, wer: "Berta Muster", annahmeVon: "u-3", zustand: "einsatzbereit", quelle: "annahme_abgelehnt" };
    const x = await beantworten(MONA_U, "u-3", antwort("abgelehnt"), [rueck],
      { id: "a-u3", aktion: "uebergabe_abgelehnt", zielId: "u-3", wer: "Berta Muster", ts: "2026-11-11T09:00:00.000Z" });
    expect(x.error, JSON.stringify(x.error)).toBeNull();
    expect(x.bew.annahme).toBe("abgelehnt");
    expect(x.alle.filter((b) => b.id === "r-u3").length).toBe(1);
    expect(x.audit.map((a) => a.id)).toEqual(["a-u3"]);
  }, 120000);

  it("⑥ seuls les champs de la réponse viennent du client : menge et artikelId restent ceux du serveur", async () => {
    const x = await beantworten(BERTA_U, "u-4", { ...antwort("voll"), menge: 999, artikelId: "art-fremd", empfaenger: "Jemand" });
    expect(x.error, JSON.stringify(x.error)).toBeNull();
    expect({ menge: x.bew.menge, artikelId: x.bew.artikelId, empfaenger: x.bew.empfaenger }).toEqual({ menge: 4, artikelId: "art-gitter", empfaenger: "Berta Muster" });
  }, 120000);

  it("⑦ un mouvement qui n'appartient pas à la réponse : 22023, rien n'est écrit", async () => {
    const x = await beantworten(BERTA_U, "u-5", antwort("abgelehnt"),
      [{ id: "r-fremd", artikelId: "art-gitter", typ: "rueckgabe", menge: 4, baustelle: BS, annahmeVon: "u-6" }]);
    expect(x.error && x.error.code, JSON.stringify(x.error)).toBe("22023");
    expect(x.unveraendert).toBe(true);
  }, 120000);

  const rueckBew = (id, von, x = {}) => ({ id, artikelId: "art-gitter", typ: "rueckgabe", menge: 4, baustelle: BS, wer: "Berta Muster",
    annahmeVon: von, zustand: "einsatzbereit", quelle: "annahme_abgelehnt", notiz: "Annahme abgelehnt — kaputt geliefert", ts: "2026-11-11T09:00:00.000Z", ...x });

  it("⑨ un reliquat au-delà de la remise (9999 sur 4) : 22023, rien écrit", async () => {
    const x = await beantworten(BERTA_U, "u-7", antwort("abgelehnt"), [rueckBew("r-u7", "u-7", { menge: 9999 })]);
    expect(x.error && x.error.code, JSON.stringify(x.error)).toBe("22023");
    expect(x.unveraendert).toBe(true);
  }, 120000);

  it("⑩ mengeErhalten hors bornes ou contraire à l'annahme : 22023, rien écrit", async () => {
    for (const neu of [antwort("voll", { mengeErhalten: 9999 }), antwort("voll", { mengeErhalten: 2 }), antwort("abgelehnt", { mengeErhalten: 3 }),
      antwort("teilweise", { mengeErhalten: 4, empfangBestaetigt: true }), antwort("teilweise", { mengeErhalten: -1, empfangBestaetigt: true }),
      antwort("abgelehnt", { empfangBestaetigt: true })]) {
      const x = await beantworten(BERTA_U, "u-7", neu);
      expect(x.error && x.error.code, JSON.stringify([neu, x.error])).toBe("22023");
      expect(x.unveraendert).toBe(true);
    }
  }, 120000);

  it("⑪ un mouvement ne garde que ses champs : artikelId, Baustelle, einheitNr viennent du serveur", async () => {
    const x = await beantworten(BERTA_U, "u-8", antwort("teilweise", { mengeErhalten: 1, empfangBestaetigt: true }),
      [rueckBew("r-u8", "u-8", { menge: 3, quelle: "teilannahme", artikelId: "art-fremd", baustelle: "Anderswo", einheitNr: "QR-99", status: "akzeptiert", geld: 500 })]);
    expect(x.error, JSON.stringify(x.error)).toBeNull();
    const r = x.alle.find((b) => b.id === "r-u8");
    expect({ artikelId: r.artikelId, baustelle: r.baustelle, einheitNr: r.einheitNr, menge: r.menge, status: r.status, geld: r.geld })
      .toEqual({ artikelId: "art-gitter", baustelle: BS, einheitNr: null, menge: 3, status: undefined, geld: undefined });
  }, 120000);

  it("⑫ une contre-sortie « transfer_strittig » pour une remise qui ne vient pas d'un transfert : 22023, rien écrit", async () => {
    const x = await beantworten(BERTA_U, "u-9", antwort("abgelehnt"), [rueckBew("r-u9", "u-9"),
      { id: "s-u9", artikelId: "art-gitter", typ: "ausgabe", menge: 4, baustelle: "Irgendwo", annahmeVon: "u-9", quelle: "transfer_strittig", empfaenger: "Berta Muster" }]);
    expect(x.error && x.error.code, JSON.stringify(x.error)).toBe("22023");
    expect(x.unveraendert).toBe(true);
  }, 120000);

  // ⑬ en session Lager : sous une session MA, la contre-sortie vers la personne de la source est refusée par le
  // déclencheur MA de state:material (42501 « neuer Eintrag gehört nicht zum eigenen Bereich ») — par la porte
  // comme par le chemin d'aujourd'hui (droits inchangés) ; signalé à part à M2.chef-serveur-2.
  it("⑬ la contre-sortie d'un transfert va sur la Baustelle source du serveur (session Lager)", async () => {
    const x = await beantworten(MONA_U, "u-t", antwort("abgelehnt"), [rueckBew("r-ut", "u-t"),
      { id: "s-ut", artikelId: "art-gitter", typ: "ausgabe", menge: 4, baustelle: "Falschstadt", annahmeVon: "u-t", quelle: "transfer_strittig", empfaenger: "Mona Lager" }]);
    expect(x.error, JSON.stringify(x.error)).toBeNull();
    const s2 = x.alle.find((b) => b.id === "s-ut"), r2 = x.alle.find((b) => b.id === "r-ut");
    expect({ s: s2.baustelle, art: s2.uebergabeArt, t: s2.transferId, r: r2.baustelle }).toEqual({ s: "Altstadt", art: "depot", t: "t-1", r: "Neustadt" });
  }, 120000);

  it("⑭ MA : l'appartenance d'abord — la remise directe d'une autre personne rend 42501, pas « nicht gefunden »", async () => {
    const x = await beantworten(BERTA_U, "u-dora-direkt", antwort("voll", { mengeErhalten: 2 }));
    expect(x.error && x.error.code, JSON.stringify(x.error)).toBe("42501");
    expect(x.unveraendert).toBe(true);
  }, 120000);

  it("⑧ anon ne peut pas appeler la porte", async () => {
    const r = await admin("select has_function_privilege('anon', 'public.material_uebergabe_beantworten(text, jsonb, jsonb, jsonb)', 'execute') as anon, has_function_privilege('authenticated', 'public.material_uebergabe_beantworten(text, jsonb, jsonb, jsonb)', 'execute') as auth");
    expect(r[0]).toEqual({ anon: false, auth: true });
  }, 120000);
});
