// ============================================================
//  NUIT 21.11.2026 (M8.material) — Schwarzes Brett, le 2e rappel et la 2e modification : BANC SERVEUR.
//  PGlite, TOUTES les migrations, sous RLS, vrai client (notificationsRepository NON simulé, compte de bureau
//  réel), chemin des cloches de la PROD (table public.notifications par glocke_senden) et le MÊME appel que le
//  geste : notificationsRepository.sendeAlle(erinnerungNotifs(…)) / sendeAlle([geaendertNotif(…)]).
//  glocke_senden ne réécrit une ligne à quelle_id fixe que si son contenu « is distinct from » : `seit` voyage
//  dans daten, la ligne repart avec gelesen_am = null. Données inventées.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { werkbank, START } from "../audit-1111/_material-ma.js";

vi.mock("@supabase/supabase-js", async () => {
  const m = globalThis.__m8Brett || (globalThis.__m8Brett = await import("../w4/_pglite-rest.js"));
  return m.supabaseModul();
});
const { G } = globalThis.__m8Brett || (globalThis.__m8Brett = await import("../w4/_pglite-rest.js"));
const W = werkbank(G);
const PROD = { notifications: "tables", "notifications:kv": "aus", "notify:id_stabil": "ein", glocke_fremde_fest: "ein",
  "lies_zeile.notifv2": "ein", "schreib_zeile.notifv2": "ein", "kvs:notifstatus": "tables", "lies_zeile.notifstatus": "ein", "schreib_zeile.notifstatus": "ein",
  "waechter:glocken_recht": "an", "waechter:glocke_nur_mit_recht": "an", "glocke:empfaenger_schutz": "an", "notify.ohne_recht_nur_eigene": "ein" };
const AUSHANG = { id: "a-bank-1", titel: "Aud-Aushang Materialausgabe", von: "Mona Lager", zielgruppe: "alle" };
const zeile = async (qid) => (await W.admin("select quelle_id, titel, text, gelesen_am, daten from public.notifications where quelle_id = $1", [qid]))[0];
const lesen = (qid) => W.admin("update public.notifications set gelesen_am = now() where quelle_id = $1", [qid]);
const ruhig = (ms = 400) => new Promise((r) => { setTimeout(r, ms); });
async function buero() {
  await W.mona();
  (await import("../../data/backendFlag.js"))._readFromFuerBank(PROD);
  return { N: (await import("../../modules/notifications/repository.js")).notificationsRepository, H: await import("../../modules/anschlaege/hooks.js") };
}

beforeAll(async () => { await W.aufbauen(START()); for (const [k, v] of Object.entries(PROD)) await W.schalter(k, v); }, 300000);
afterAll(async () => { await W.abbauen(); });

describe("NUIT 21.11 · Schwarzes Brett — rappel et modification répétés, côté serveur (chemin tables, sendeAlle)", () => {
  it("« Lesebestätigung fehlt » : lue, puis 2e rappel → la même ligne, de nouveau non lue", async () => {
    const QID = "anschlag_erinnerung:a-bank-1:ma:ma-berta";
    let { N, H } = await buero();
    await N.sendeAlle(H.erinnerungNotifs(AUSHANG, [{ an: "ma:ma-berta" }])); await ruhig();
    const eins = await zeile(QID);
    expect(eins).toMatchObject({ titel: "Lesebestätigung fehlt", text: AUSHANG.titel });
    expect(eins.gelesen_am).toBeNull();
    await lesen(QID); await ruhig(30);
    ({ N, H } = await buero());
    await N.sendeAlle(H.erinnerungNotifs(AUSHANG, [{ an: "ma:ma-berta" }])); await ruhig();
    const zwei = await zeile(QID);
    expect(zwei.text).toBe(eins.text);
    expect(zwei.gelesen_am, "le 2e rappel re-sonne").toBeNull();
  }, 300000);
  it("« Anschlag geändert » (titre inchangé) : lue, puis 2e modification → de nouveau non lue", async () => {
    const QID = "anschlag_geaendert:a-bank-1:ma:ma-berta";
    const notif = (H) => (H.geaendertNotif ? H.geaendertNotif("ma:ma-berta", AUSHANG)
      : { ...H.erinnerungNotifs(AUSHANG, [{ an: "ma:ma-berta" }])[0], typ: "anschlag", id: QID, titel: "Anschlag geändert" });   // sur la base : la forme écrite en ligne dans le geste
    let { N, H } = await buero();
    await N.sendeAlle([notif(H)]); await ruhig();
    expect((await zeile(QID)).gelesen_am).toBeNull();
    await lesen(QID); await ruhig(30);
    ({ N, H } = await buero());
    await N.sendeAlle([notif(H)]); await ruhig();
    expect((await zeile(QID)).gelesen_am, "la 2e modification re-sonne").toBeNull();
  }, 300000);
});
