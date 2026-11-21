// ============================================================
//  NUIT 21.11.2026 (M8.material, n°81) — CHARGE-GLOCKE AU SERVEUR (PGlite, toutes les migrations, RLS,
//  vrais clients, carte de prod des cloches : chemin TABLES).
//  Le Lager (Mona) corrige vers le HAUT la réponse de Berta (teilweise 1 → voll 3) : sous la clé « an »,
//  « Material übernommen » arrive dans public.notifications à ma:ma-berta, émise par le compte du Lager,
//  avec l'id de la position × personne. Clé AUS : aucune ligne. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { werkbank, START, BS } from "../audit-1111/_material-ma.js";

vi.mock("@supabase/supabase-js", async () => {
  const m = globalThis.__m8Charge || (globalThis.__m8Charge = await import("../w4/_pglite-rest.js"));
  return m.supabaseModul();
});
const { G } = globalThis.__m8Charge || (globalThis.__m8Charge = await import("../w4/_pglite-rest.js"));
const W = werkbank(G);
const KLE = "material:charge_glocke_1121";
const PROD = { notifications: "tables", "notifications:kv": "aus", "notify:id_stabil": "ein", glocke_fremde_fest: "ein",
  "lies_zeile.notifv2": "ein", "schreib_zeile.notifv2": "ein", "kvs:notifstatus": "tables", "lies_zeile.notifstatus": "ein", "schreib_zeile.notifstatus": "ein",
  "waechter:glocken_recht": "an", "waechter:glocke_nur_mit_recht": "an", "glocke:empfaenger_schutz": "an", "notify.ohne_recht_nur_eigene": "ein",
  "material.ma_bewegungen_eng": "ein" };
const karte = async (an) => {
  const K = { ...PROD, ...(an ? { [KLE]: "an" } : {}) };
  for (const [k, v] of Object.entries(K)) await W.schalter(k, v);
  if (!an) await W.schalter(KLE, null);
  return async () => (await import("../../data/backendFlag.js"))._readFromFuerBank(K);
};
const zeilen = async () => W.admin("select n.quelle_id, n.an, n.titel, n.text, n.gelesen_am, p.role as absender from public.notifications n left join public.profiles p on p.id = n.absender_id where n.typ = 'material_ausgegeben' order by n.created_at");
const ruhig = () => new Promise((r) => { setTimeout(r, 400); });
/** Une sortie « abgelegt » de 3 Kabel pour Berta, déjà répondue « teilweise 1 » (2 revenus au Lager). */
const BEANTWORTET = () => { const s = START();
  s.bewegungen.push({ id: "b-dep", artikelId: "art-kabel", typ: "ausgabe", menge: 3, baustelle: BS, wer: "Mona Lager", empfaenger: "Berta Probe", empfaengerId: "ma-berta",
    uebergabeArt: "depot", annahme: "teilweise", mengeErhalten: 1, empfangBestaetigt: true, empfangBestaetigtVon: "Berta Probe", empfangBestaetigtTs: "2026-11-20T09:00:00.000Z",
    empfangZustand: "einsatzbereit", empfangNotiz: "nur einer da", ts: "2026-11-20T08:00:00.000Z" });
  s.bewegungen.push({ id: "b-rest", artikelId: "art-kabel", typ: "rueckgabe", menge: 2, baustelle: BS, wer: "Berta Probe", zustand: "einsatzbereit",
    notiz: "Teilannahme — nur einer da", quelle: "teilannahme", annahmeVon: "b-dep", ts: "2026-11-20T09:00:00.000Z" });
  return s; };
const korrigieren = (L) => W.geste(() => L.M.annahmeKorrigieren("b-dep", { annahme: "voll", grund: "Zählfehler" }, "Mona Lager", { rolle: "material" }));

beforeAll(async () => { await W.aufbauen(BEANTWORTET()); }, 300000);
afterAll(async () => { await W.abbauen(); });

describe("NUIT 21.11 · Material — charge-glocke : la cloche du Lager vers l'homme dont la charge monte (serveur)", () => {
  it("clé AUS : la correction est écrite, aucune ligne « Material übernommen »", async () => {
    const laden = await karte(false);
    await W.setzen(BEANTWORTET());
    const L = await W.mona(); await laden();
    const g = await korrigieren(L);
    expect(g.fehler).toBeNull();
    expect(g.s.bewegungen.find((b) => b.id === "b-dep")).toMatchObject({ annahme: "voll", mengeErhalten: 3 });
    await ruhig();
    expect(await zeilen()).toHaveLength(0);
  }, 300000);
  it("clé « an » : la ligne arrive à ma:ma-berta, émise par le compte du Lager, non lue", async () => {
    const laden = await karte(true);
    await W.setzen(BEANTWORTET());
    const L = await W.mona(); await laden();
    const g = await korrigieren(L);
    expect(g.fehler).toBeNull();
    expect(g.s.bewegungen.find((b) => b.id === "b-dep")).toMatchObject({ annahme: "voll", mengeErhalten: 3 });
    await ruhig();
    const z = await zeilen();
    expect(z).toHaveLength(1);
    expect(z[0]).toMatchObject({ an: "ma:ma-berta", titel: "Material übernommen", absender: "material" });
    expect(z[0].text).toBe(`Aud-Kabel · 3 m · ${BS} — bitte Rückgabe im Blick behalten.`);
    expect(String(z[0].quelle_id)).toContain(":ma:ma-berta");
    expect(z[0].gelesen_am).toBeNull();
  }, 300000);
});
