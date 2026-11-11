// ============================================================
//  AUDIT 1111 · MATERIAL — banc ROUGE (serveur, pglite, sous RLS).
//  Faute : la règle d'écriture MA de state:material (20261027035900 l.1077,
//  « eigen » élargi en 20261108100100) laisse un salarié écrire dans
//  `bewegungen` une ligne NEUVE `rueckgabe` à son nom, ou baisser la menge
//  de sa propre sortie. Il se décharge donc seul, sans Prüfung ni photo —
//  alors que le client le fait passer par la porte étroite
//  material_rueckgabe_einreichen (statut « pruefung »).
//  Soll : le serveur refuse ces deux écritures (rien n'est écrit).
//  Données inventées.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

vi.mock("@supabase/supabase-js", async () => {
  const m = globalThis.__auditMatSelbst || (globalThis.__auditMatSelbst = await import("../w4/_pglite-rest.js"));
  return m.supabaseModul();
});
const { G } = globalThis.__auditMatSelbst || (globalThis.__auditMatSelbst = await import("../w4/_pglite-rest.js"));

const BERTA_U = "00000000-0000-4000-8000-0000a0d17101";
const KEY = "state:material";
const BS = "Audit-Stadt";
const admin = async (text, p) => {
  await G.db.exec("reset role");
  await G.db.query("select set_config('request.jwt.claims', '', false)");
  return (await G.db.query(text, p)).rows;
};
const stand = async () => (await admin("select value, version from public.app_state where key = $1", [KEY]))[0];

const START = () => ({
  inventar: [{ id: "art-aud", name: "Aud-Kegel", kategorie: "Sicherung", einheit: "Stück", bestand: 10, mindest: 1 }],
  bewegungen: [
    { id: "b-berta", artikelId: "art-aud", typ: "ausgabe", menge: 5, baustelle: BS, wer: "Lager Test",
      empfaenger: "Berta Probe", empfaengerId: "ma-berta", uebergabeArt: "direkt", ts: "2026-11-02T08:00:00.000Z" },
  ],
  rueckgaben: [], verbrauch: [], nichtErhalten: [], vorschlagEntscheidungen: {}, qrEinzelKategorien: {},
  audit: [],
});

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
async function schreiben(wert) {
  const sb = await als(BERTA_U);
  const vorher = await stand();
  const a = await sb.rpc("app_state_eigen_schreiben", { p_key: KEY, p_wert: JSON.stringify(wert), p_version: Number(vorher.version) });
  const nachher = await stand();
  return { error: a.error, data: a.data, nachher: JSON.parse(nachher.value) };
}
const neu = async () => admin("update public.app_state set value = $2 where key = $1", [KEY, JSON.stringify(START())]);

beforeAll(async () => {
  G.db = new PGlite({ extensions: { pgcrypto } });
  await G.db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(G.db, f);
  await G.db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(G.db);
  await admin("insert into auth.users (id, email) values ($1, 'berta@audit.test')", [BERTA_U]);
  await admin("insert into public.profiles (id, email, role, drole, mitarbeiter_id) values ($1, 'berta@audit.test', 'mitarbeiter', 'mitarbeiter', 'ma-berta')", [BERTA_U]);
  await admin("insert into public.app_state (key, value, version) values ('app:stammdaten', $1, 1) on conflict (key) do update set value = excluded.value",
    [JSON.stringify({ mitarbeiter: [{ id: "ma-berta", name: "Berta Probe", email: "berta@audit.test" }] })]);
  await admin("insert into public.app_state (key, value, version) values ($1, $2, 7) on conflict (key) do update set value = excluded.value, version = 7", [KEY, JSON.stringify(START())]);
  for (const m of ["warn", "log", "info"]) vi.spyOn(console, m).mockImplementation(() => {});
}, 300000);
afterAll(async () => { vi.unstubAllGlobals(); vi.restoreAllMocks(); if (G.db) await G.db.close(); });

describe("AUDIT-MAT C1 · le salarié ne se décharge pas seul par la porte large (sous RLS)", () => {
  it("une ligne `rueckgabe` neuve à son nom dans bewegungen est refusée", async () => {
    await neu();
    const v = START();
    v.bewegungen.push({ id: "b-selbst", artikelId: "art-aud", typ: "rueckgabe", menge: 5, baustelle: BS,
      wer: "Berta Probe", zustand: "einsatzbereit", ts: "2026-11-11T08:00:00.000Z" });
    const x = await schreiben(v);
    expect(x.nachher.bewegungen.some((b) => b.id === "b-selbst"), JSON.stringify(x.error || x.data)).toBe(false);
  }, 300000);

  it("baisser la menge de sa propre sortie à 0 est refusé", async () => {
    await neu();
    const v = START();
    v.bewegungen[0].menge = 0;
    const x = await schreiben(v);
    expect(x.nachher.bewegungen.find((b) => b.id === "b-berta").menge, JSON.stringify(x.error || x.data)).toBe(5);
  }, 300000);
});

describe("AUDIT-MAT A7 · le salarié peut écrire son propre signalement « Material nicht erhalten »", () => {
  it("un signalement neuf à son nom dans nichtErhalten est accepté (le geste est offert dans sa Sakra-Mappe)", async () => {
    await neu();
    const v = START();
    v.nichtErhalten.push({ id: "ne-aud-1", schluessel: "ne-aud-1", baustelle: BS, artikel: "Aud-Kegel", artikelId: "art-aud",
      menge: 2, person: "Berta Probe", gemeldetAm: "2026-11-11T07:00:00.000Z", gemeldetVon: "Berta Probe" });
    const x = await schreiben(v);
    expect(x.nachher.nichtErhalten.some((m) => m.id === "ne-aud-1"), JSON.stringify(x.error)).toBe(true);
  }, 300000);
});

describe("AUDIT-MAT C2 · la RPC material_rueckgabe_einreichen refuse une demi-pièce sur un article en Stück", () => {
  it("menge 0.5 sur Aud-Kegel (Stück) → refusée, rien écrit", async () => {
    await neu();
    const sb = await als(BERTA_U);
    const r = { id: "r-aud-halb", artikelId: "art-aud", baustelle: BS, menge: 0.5, maId: "ma-berta", maName: "Berta Probe",
      fotoId: "file:aud", fotoName: "r.jpg", zustand: "einsatzbereit", createdAt: "2026-11-11T10:00:00.000Z" };
    const a = await sb.rpc("material_rueckgabe_einreichen", { p_rueckgabe: r, p_audit: null });
    const s = JSON.parse((await stand()).value);
    expect(s.rueckgaben.some((x) => x.id === "r-aud-halb"), JSON.stringify(a.error)).toBe(false);
  }, 300000);
});

