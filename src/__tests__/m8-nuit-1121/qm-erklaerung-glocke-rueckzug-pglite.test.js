// ============================================================
//  NUIT 21.11.2026 (M8.material) — QM, « Deine Erklärung ist gefragt » : LE RETRAIT PAR LE MITARBEITER, AU SERVEUR.
//  PGlite, TOUTES les migrations, sous RLS, vrais clients (notificationsRepository NON simulé), chemin des cloches
//  de la PROD. La cloche est posée par un compte de BUREAU vers ma:<id> ; le correctif la fait retirer par le compte
//  du MITARBEITER (celui qui répond). glocke_zurueckziehen (20261107170100) : une session sans droit ne retire que
//  ce qu'elle a émis ou SA PROPRE COPIE — c'est le cas. Le banc joue l'appel exact du correctif :
//  notificationsRepository.zurueckziehen("nk-erklaerung:<id>"). Données inventées.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { werkbank, START } from "../audit-1111/_material-ma.js";

vi.mock("@supabase/supabase-js", async () => {
  const m = globalThis.__m8Erkl || (globalThis.__m8Erkl = await import("../w4/_pglite-rest.js"));
  return m.supabaseModul();
});
const { G } = globalThis.__m8Erkl || (globalThis.__m8Erkl = await import("../w4/_pglite-rest.js"));
const W = werkbank(G);
const PROD = { notifications: "tables", "notifications:kv": "aus", "notify:id_stabil": "ein", glocke_fremde_fest: "ein",
  "lies_zeile.notifv2": "ein", "schreib_zeile.notifv2": "ein", "kvs:notifstatus": "tables", "lies_zeile.notifstatus": "ein", "schreib_zeile.notifstatus": "ein",
  "waechter:glocken_recht": "an", "waechter:glocke_nur_mit_recht": "an", "glocke:empfaenger_schutz": "an", "notify.ohne_recht_nur_eigene": "ein" };
const QID = "nk-erklaerung:NK-20261121-0001-E01";
const zeilen = async () => W.admin("select n.quelle_id, n.an, n.titel, n.zurueckgezogen_am, p.role as absender from public.notifications n left join public.profiles p on p.id = n.absender_id where n.quelle_id = $1", [QID]);
const ruhig = () => new Promise((r) => { setTimeout(r, 400); });
const glocken = async (wer) => {
  await wer();
  (await import("../../data/backendFlag.js"))._readFromFuerBank(PROD);
  return (await import("../../modules/notifications/repository.js")).notificationsRepository;
};

beforeAll(async () => { await W.aufbauen(START()); for (const [k, v] of Object.entries(PROD)) await W.schalter(k, v); }, 300000);
afterAll(async () => { await W.abbauen(); });

describe("NUIT 21.11 · QM — la demande d'explication, retirée par le compte du Mitarbeiter (serveur)", () => {
  it("le bureau pose la cloche chez Berta ; Berta la retire elle-même", async () => {
    const B1 = await glocken(W.mona);
    await B1.sende({ id: QID, an: "ma:ma-berta", typ: "nichtkonformitaet", prioritaet: "wichtig", titel: "Deine Erklärung ist gefragt", text: "Warum fehlte der Helm?", ziel: { tab: "antr" } });
    await ruhig();
    const vor = await zeilen();
    expect(vor).toHaveLength(1);
    expect(vor[0]).toMatchObject({ an: "ma:ma-berta", titel: "Deine Erklärung ist gefragt", absender: "material" });
    expect(vor[0].zurueckgezogen_am).toBeNull();
    const B2 = await glocken(W.berta);
    await B2.zurueckziehen(QID);
    await ruhig();
    expect((await zeilen())[0].zurueckgezogen_am, "le Mitarbeiter retire sa propre copie").not.toBeNull();
  }, 300000);
});
