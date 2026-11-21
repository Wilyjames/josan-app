// ============================================================
//  NUIT 21.11.2026 (M8.material) — « Material übernommen », la 2e sortie identique : BANC SERVEUR.
//  PGlite, TOUTES les migrations, sous RLS, vrais clients (storage.js + materialRepository +
//  notificationsRepository NON simulé), compte bureau réel (Mona) ; le chemin des cloches de la PROD
//  (carte read_from du 21.11 00:03Z : table public.notifications par glocke_senden, magasin KV fermé).
//  glocke_senden (20261107170000) ne réécrit une ligne à quelle_id fixe que si (typ, prioritaet, titel,
//  text, ziel, daten, deadline) « is distinct from » : sans champ de plus, la 2e sortie identique laisse
//  la ligne LUE. `seit` voyage dans daten : la ligne repart, gelesen_am = null.
//  Données inventées (noms fictifs du banc d'audit).
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { werkbank, START, BS } from "../audit-1111/_material-ma.js";

vi.mock("@supabase/supabase-js", async () => {
  const m = globalThis.__m8AusgabeGlocke || (globalThis.__m8AusgabeGlocke = await import("../w4/_pglite-rest.js"));
  return m.supabaseModul();
});
const { G } = globalThis.__m8AusgabeGlocke || (globalThis.__m8AusgabeGlocke = await import("../w4/_pglite-rest.js"));
const W = werkbank(G);
const PROD_GLOCKE = { notifications: "tables", "notifications:kv": "aus", "notify:id_stabil": "ein", glocke_fremde_fest: "ein",
  "lies_zeile.notifv2": "ein", "schreib_zeile.notifv2": "ein", "kvs:notifstatus": "tables", "lies_zeile.notifstatus": "ein", "schreib_zeile.notifstatus": "ein",
  "waechter:glocken_recht": "an", "waechter:glocke_nur_mit_recht": "an", "glocke:empfaenger_schutz": "an", "notify.ohne_recht_nur_eigene": "ein" };
const karte = async () => {
  for (const [k, v] of Object.entries(PROD_GLOCKE)) await W.schalter(k, v);
  return async () => (await import("../../data/backendFlag.js"))._readFromFuerBank(PROD_GLOCKE);
};
const zeilen = async () => W.admin("select quelle_id, typ, titel, text, gelesen_am, daten from public.notifications where typ = 'material_ausgegeben' order by created_at");
const ruhig = () => new Promise((r) => { setTimeout(r, 400); });
const ausgabe = (ruf) => ({ artikelId: "art-aud", typ: "ausgabe", baustelle: BS, menge: 2, wer: "Mona Lager",
  empfaenger: "Berta Probe", empfaengerId: "ma-berta", clientRequestId: ruf });

beforeAll(async () => { await W.aufbauen(START()); }, 300000);
afterAll(async () => { await W.abbauen(); });

describe("NUIT 21.11 · Material — la 2e Ausgabe identique re-sonne, côté serveur (chemin tables)", () => {
  it("1re sortie : une ligne ; lue ; 2e sortie identique : la MÊME ligne, de nouveau non lue", async () => {
    const laden = await karte();
    await W.setzen(START());
    const L = await W.mona(); await laden();
    const a = await W.geste(() => L.M.bewegungBuchen(ausgabe("ruf-ausgabe-1")));
    expect(a.fehler).toBeNull();
    await ruhig();
    const eins = await zeilen();
    expect(eins).toHaveLength(1);
    expect(eins[0]).toMatchObject({ quelle_id: "material-uebernommen:art-aud:audit-stadt:ma:ma-berta", titel: "Material übernommen" });
    expect(eins[0].gelesen_am).toBeNull();
    await W.admin("update public.notifications set gelesen_am = now() where typ = 'material_ausgegeben'");
    expect((await zeilen())[0].gelesen_am).not.toBeNull();
    // la 2e sortie a lieu le LENDEMAIN : la 1re est vieillie d'un jour (sinon la garde « Doppelter Scan », 10 s, la refuse)
    const s1 = await W.server();
    await W.setzen({ ...s1, bewegungen: s1.bewegungen.map((x) => (x.clientRequestId === "ruf-ausgabe-1" ? { ...x, ts: new Date(Date.now() - 86400000).toISOString() } : x)) });

    const L2 = await W.mona(); await laden();
    const b = await W.geste(() => L2.M.bewegungBuchen(ausgabe("ruf-ausgabe-2")));
    expect(b.fehler).toBeNull();
    expect(b.s.bewegungen.filter((x) => x.typ === "ausgabe" && x.clientRequestId)).toHaveLength(2);
    await ruhig();
    const zwei = await zeilen();
    expect(zwei, "une seule ligne : l'id fixe remplace").toHaveLength(1);
    expect(zwei[0].text).toBe(eins[0].text);
    expect(zwei[0].gelesen_am, "la 2e sortie identique re-sonne").toBeNull();
  }, 300000);
});
