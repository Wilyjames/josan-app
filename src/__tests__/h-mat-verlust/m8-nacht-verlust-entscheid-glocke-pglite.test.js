// ============================================================
//  M8 · nuit 1121 — « Verlust melden » (volet MA), la cloche de retour : BANC SERVEUR.
//  PGlite, TOUTES les migrations, sous RLS, vrais clients (storage.js + materialRepository +
//  notificationsRepository NON simulé), compte Mitarbeiter réel (Berta) et compte bureau réel (Mona).
//  ① le serveur GARDE le champ maId de la déclaration du MA (règle 20261112418530 : liste, nur_neu,
//     eigen name:gemeldetVon — lue, ici jouée) ;
//  ② la décision du bureau pose la cloche « ma:<id> » par glocke_senden : elle est acceptée pour
//     l'émetteur réel de la décision, et elle est dans public.notifications pour Berta ;
//  ③ clé client AUS : ni maId au serveur, ni cloche.
//  VERT D'EMBLÉE sur le chemin de la prod, et pourquoi : la règle MA ne filtre pas les champs d'une entrée neuve à son
//  nom, et le compte bureau a le droit d'émettre vers « ma:<id> ». (Dans un monde sans la carte de prod, la cloche va
//  au magasin state:notifv2 et non à la table : d'où PROD_GLOCKE.)
//  Données inventées (noms fictifs du banc d'audit).
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { werkbank, START, BS } from "../audit-1111/_material-ma.js";

vi.mock("@supabase/supabase-js", async () => {
  const m = globalThis.__m8VerlustGlocke || (globalThis.__m8VerlustGlocke = await import("../w4/_pglite-rest.js"));
  return m.supabaseModul();
});
const { G } = globalThis.__m8VerlustGlocke || (globalThis.__m8VerlustGlocke = await import("../w4/_pglite-rest.js"));
const W = werkbank(G);
const KLE = "material:verlust_entscheid_glocke_1121";
// Le chemin des cloches de la PROD (carte read_from lue le 21.11.2026 00:03Z, les clés qui routent ou gardent une cloche) :
// la table public.notifications par glocke_senden, le magasin state:notifv2 fermé.
const PROD_GLOCKE = { notifications: "tables", "notifications:kv": "aus", "notify:id_stabil": "ein", glocke_fremde_fest: "ein",
  "lies_zeile.notifv2": "ein", "schreib_zeile.notifv2": "ein", "kvs:notifstatus": "tables", "lies_zeile.notifstatus": "ein", "schreib_zeile.notifstatus": "ein",
  "waechter:glocken_recht": "an", "waechter:glocke_nur_mit_recht": "an", "glocke:empfaenger_schutz": "an", "notify.ohne_recht_nur_eigene": "ein",
  "material:verlust_nachtraeglich": "an", "material.ma_verlust_melden": "ein" };
const karte = async (an) => {
  const K = { ...PROD_GLOCKE, ...(an ? { [KLE]: "an" } : {}) };
  for (const [k, v] of Object.entries(K)) await W.schalter(k, v);
  if (!an) await W.schalter(KLE, null);
  return async () => (await import("../../data/backendFlag.js"))._readFromFuerBank(K);   // la carte du client, comme chargée au boot
};
const glocken = async (muster) => W.admin("select quelle_id, an, typ, prioritaet, titel, text from public.notifications where quelle_id like $1 order by quelle_id, an", [muster]);
const ruhig = () => new Promise((r) => { setTimeout(r, 400); });

beforeAll(async () => { await W.aufbauen(START()); }, 300000);
afterAll(async () => { await W.abbauen(); });

describe("M8 nuit · Verlust melden (MA) : la cloche de retour, côté serveur", () => {
  it("clé AN : le serveur garde maId ; la décision du bureau pose la cloche ma:<id> (glocke_senden, émetteur réel)", async () => {
    const laden = await karte(true);
    await W.setzen(START());
    const B = await W.berta(); await laden();
    const g = await W.geste(() => B.M.verlustMaMelden({ artikelId: "art-aud", baustelle: BS, menge: 2, grund: "verloren beim Abbau",
      feststellungsDatum: "2026-11-11", wer: "Berta Probe", maId: "ma-berta", clientRequestId: "ruf-glocke-an" }));
    expect(g.fehler).toBeNull();
    expect(B.S.teilAbgelehnteSchreibungen()).toEqual([]);
    const m = (g.s.verlustMeldungenMa || []).find((x) => x.id === (g.wert && g.wert.id));
    expect(m && m.maId, "le serveur garde le champ maId").toBe("ma-berta");
    expect(m.gemeldetVon).toBe("Berta Probe");

    const L = await W.mona(); await laden();
    const e = await W.geste(() => L.M.verlustMaEntscheiden(m.id, { entscheid: "abgelehnt", grund: "Kegel steht im Lager", wer: "Mona Lager", rolle: "material" }));
    expect(e.fehler).toBeNull();
    expect((e.s.verlustMeldungenMaEntscheid || []).map((x) => [x.meldungId, x.entscheid])).toEqual([[m.id, "abgelehnt"]]);
    await ruhig();
    const z = await glocken("mat-verlust-ma-entscheid:%");
    expect(z, "la cloche est au serveur, pour le MA").toHaveLength(1);
    expect(z[0]).toMatchObject({ quelle_id: "mat-verlust-ma-entscheid:" + m.id, typ: "material_verlust_ma_abgelehnt", prioritaet: "wichtig", titel: "Verlustmeldung abgelehnt" });
    expect(String(z[0].an)).toContain("ma-berta");
    expect(z[0].text).toContain("Kegel steht im Lager");
  }, 300000);

  it("clé AUS : ni maId au serveur, ni cloche de retour", async () => {
    const laden = await karte(false);
    await W.setzen(START());
    await W.admin("delete from public.notifications where quelle_id like 'mat-verlust-ma-entscheid:%'");
    const B = await W.berta(); await laden();
    const g = await W.geste(() => B.M.verlustMaMelden({ artikelId: "art-aud", baustelle: BS, menge: 1, grund: "verloren beim Abbau",
      feststellungsDatum: "2026-11-11", wer: "Berta Probe", maId: "ma-berta", clientRequestId: "ruf-glocke-aus" }));
    expect(g.fehler).toBeNull();
    const m = (g.s.verlustMeldungenMa || []).find((x) => x.id === (g.wert && g.wert.id));
    expect(m && Object.keys(m)).not.toContain("maId");
    const L = await W.mona(); await laden();
    const e = await W.geste(() => L.M.verlustMaEntscheiden(m.id, { entscheid: "abgelehnt", grund: "Kegel steht im Lager", wer: "Mona Lager", rolle: "material" }));
    expect(e.fehler).toBeNull();
    await ruhig();
    expect(await glocken("mat-verlust-ma-entscheid:%")).toEqual([]);
  }, 300000);
});
