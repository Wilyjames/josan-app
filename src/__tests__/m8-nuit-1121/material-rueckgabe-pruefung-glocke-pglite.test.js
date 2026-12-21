// ============================================================
//  NUIT 21.11.2026 (M8.material) — « Material-Rückgabe prüfen » tombe à la décision : BANC SERVEUR.
//  PGlite, TOUTES les migrations, sous RLS, vrais clients (storage.js + materialRepository +
//  notificationsRepository NON simulé). La cloche est émise par le compte d'un MITARBEITER (Berta) vers
//  dispo:material ; la décision vient d'un AUTRE compte (Mona, Lager). Preuve demandée : le retrait passe
//  (glocke_zurueckziehen, 20261107170100 : une session de bureau retire une cloche de maison chez tous).
//  Chemin des cloches de la PROD (carte read_from du 21.11 00:03Z). Données inventées.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { werkbank, START, BS } from "../audit-1111/_material-ma.js";

vi.mock("@supabase/supabase-js", async () => {
  const m = globalThis.__m8RgGlocke || (globalThis.__m8RgGlocke = await import("../w4/_pglite-rest.js"));
  return m.supabaseModul();
});
const { G } = globalThis.__m8RgGlocke || (globalThis.__m8RgGlocke = await import("../w4/_pglite-rest.js"));
const W = werkbank(G);
const KLE = "material:rueckgabe_pruefung_glocke_1121";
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
const zeilen = async () => W.admin("select n.quelle_id, n.an, n.titel, n.zurueckgezogen_am, p.role as absender from public.notifications n left join public.profiles p on p.id = n.absender_id where n.typ = 'material_rueckgabe_pruefung' order by n.created_at");
const ruhig = () => new Promise((r) => { setTimeout(r, 400); });
const rueckgabe = (menge) => ({ artikelId: "art-aud", baustelle: BS, menge, maId: "ma-berta", maName: "Berta Probe", fotoId: "foto-rg-" + menge });

beforeAll(async () => { await W.aufbauen(START()); }, 300000);
afterAll(async () => { await W.abbauen(); });

describe("NUIT 21.11 · Material — « Rückgabe prüfen » : émise par le Mitarbeiter, retirée par le Lager (serveur)", () => {
  it("clé AN : la cloche de Berta porte l'id de sa Rückgabe ; la décision de Mona la retire", async () => {
    const laden = await karte(true);
    await W.setzen(START());
    const B = await W.berta(); await laden();
    const g = await W.geste(() => B.M.rueckgabeEinreichen(rueckgabe(2)));
    expect(g.fehler).toBeNull();
    const rg = g.s.rueckgaben.find((r) => r.status === "pruefung");
    expect(rg, "la Rückgabe est au serveur").toBeTruthy();
    await ruhig();
    const vor = await zeilen();
    expect(vor).toHaveLength(1);
    expect(vor[0]).toMatchObject({ quelle_id: "mat-rg-pruefung:" + rg.id, an: "dispo:material", titel: "Material-Rückgabe prüfen", absender: "mitarbeiter" });
    expect(vor[0].zurueckgezogen_am).toBeNull();

    const L = await W.mona(); await laden();
    const e = await W.geste(() => L.M.rueckgabeEntscheiden({ id: rg.id, status: "akzeptiert", wer: "Mona Lager", rolle: "material" }));
    expect(e.fehler).toBeNull();
    expect(e.s.rueckgaben.find((r) => r.id === rg.id).status).toBe("akzeptiert");
    await ruhig();
    const nach = await zeilen();
    expect(nach).toHaveLength(1);
    expect(nach[0].zurueckgezogen_am, "le retrait d'un autre compte passe").not.toBeNull();
  }, 300000);

  it("clé AUS : comme aujourd'hui — pas d'id propre, rien n'est retiré", async () => {
    const laden = await karte(false);
    await W.setzen(START());
    await W.admin("delete from public.notifications where typ = 'material_rueckgabe_pruefung'");
    const B = await W.berta(); await laden();
    const g = await W.geste(() => B.M.rueckgabeEinreichen(rueckgabe(1)));
    expect(g.fehler).toBeNull();
    const rg = g.s.rueckgaben.find((r) => r.status === "pruefung");
    await ruhig();
    const vor = await zeilen();
    expect(vor).toHaveLength(1);
    expect(String(vor[0].quelle_id || "")).not.toContain("mat-rg-pruefung:");
    const L = await W.mona(); await laden();
    const e = await W.geste(() => L.M.rueckgabeEntscheiden({ id: rg.id, status: "akzeptiert", wer: "Mona Lager", rolle: "material" }));
    expect(e.fehler).toBeNull();
    await ruhig();
    expect((await zeilen())[0].zurueckgezogen_am).toBeNull();
  }, 300000);
});
