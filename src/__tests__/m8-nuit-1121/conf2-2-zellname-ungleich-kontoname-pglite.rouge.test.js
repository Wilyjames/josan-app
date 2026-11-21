// ============================================================
//  M8.planung · nuit 21.11.2026 · CONF2-2 — LA CELLULE PORTE LE maId DU MITARBEITER
//  ET UN NOM ÉCRIT AUTREMENT QUE SA FICHE : SA CONFIRMATION EST REFUSÉE PAR LE
//  SERVEUR, ET CELLE QUE LA DISPOSITION POSE POUR LUI NE LUI EST PAS RENDUE.
//
//  Client (sous mae:client, allumée en prod) : une Schicht trouvée par maId se
//  confirme sous wKey(tag, nom de la CELLULE) — décision M3 du 06.11
//  (befehle.js wocheNachZellenBestaetigen, hooks.js antworten : name = e.name ;
//  repository.js antwortRechtFehler laisse passer quand le maId de la session
//  est celui de la Schicht).
//  Serveur : la règle de state:conf2 est 'endet:_{name}' — le suffixe de la clé
//  se compare au NOM DU COMPTE (app_state_ma_schluessel_eigen), à l'écriture
//  comme à la lecture (app_state_ma_wkarte_sicht).
//
//  BANC ROUGE, sans correctif : clé de state:conf2 (rien sans M6). Monde de la
//  matrice RLS, droits de production. DONNÉES INVENTÉES. Ne pas fusionner tel quel.
// ============================================================
import { describe, it, expect, beforeAll } from "vitest";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";

const TAG = "23.11-29.11.26";
const ZELLE = "Arndt Anna";          // la cellule du plan : même personne (maId anna-a), nom écrit autrement que la fiche « Anna Arndt »
const anna = KONTEN.ma;              // anna-a, « Anna Arndt »
let db;

beforeAll(async () => {
  db = await weltAufbauen({});
  await db.exec("set session_replication_role = replica");
  await db.query(`insert into public.app_state (key, value, updated_at) values ('app:stammdaten', $1, now())
    on conflict (key) do update set value = excluded.value`,
  [JSON.stringify({ mitarbeiter: [{ id: "anna-a", name: "Anna Arndt" }, { id: "bernd-b", name: "Bernd Baum" }] })]);
  await db.query(`insert into public.app_state (key, value, updated_at) values ('state:conf2', $1, now())
    on conflict (key) do update set value = excluded.value`,
  [JSON.stringify({ [`${TAG}_${ZELLE}`]: { ts: "2026-11-20T10:00:00.000Z", schichten: { "b0:t1:p0": { st: "bestaetigt", ts: "2026-11-20T10:00:00.000Z", quelle: "whatsapp", stellvertretend: true, erfasst_von: "Dispo Erfunden" } } } })]);
  await db.exec("set session_replication_role = origin");
}, 600000);

async function als(sub, fn) {
  await db.exec("begin");
  try {
    await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub, role: "authenticated" })]);
    await db.exec("set local role authenticated");
    return await fn();
  } catch (e) { return `${e.code}: ${e.message}`; } finally { await db.exec("rollback"); }
}
const teilLesen = async () => {
  const t = (await db.query("select public.app_state_eigen_lesen('state:conf2') r")).rows[0].r;
  return { teil: t && t.value ? JSON.parse(t.value) : {}, version: t ? t.version : null };
};

describe("CONF2-2 — cellule au maId du Mitarbeiter, nom écrit autrement que sa fiche", () => {
  it("il confirme SA Schicht sous la clé de la cellule (ce que fait le client) : le serveur doit l'accepter", async () => {
    const r = await als(anna.sub, async () => {
      const { teil, version } = await teilLesen();
      const wert = { ...teil, [`${TAG}_${ZELLE}`]: { ts: "2026-11-21T06:00:00.000Z", schichten: { "b0:t2:p0": { st: "bestaetigt", ts: "2026-11-21T06:00:00.000Z", quelle: "app" } } } };
      await db.query("select public.app_state_eigen_schreiben('state:conf2', $1, $2)", [JSON.stringify(wert), version]);
      return "ok";
    });
    expect(r).toBe("ok");
  });

  it("la confirmation posée pour lui par la Disposition sous la clé de la cellule doit lui être rendue", async () => {
    const r = await als(anna.sub, async () => Object.keys((await teilLesen()).teil).map((k) => k.toLowerCase()));
    expect(r).toContain(`${TAG}_${ZELLE}`.toLowerCase());
  });

  it("témoin : sous le nom de sa fiche, il écrit", async () => {
    const r = await als(anna.sub, async () => {
      const { teil, version } = await teilLesen();
      await db.query("select public.app_state_eigen_schreiben('state:conf2', $1, $2)",
        [JSON.stringify({ ...teil, [`${TAG}_Anna Arndt`]: { ts: "2026-11-21T06:00:00.000Z", schichten: { "b0:t2:p0": { st: "bestaetigt", ts: "2026-11-21T06:00:00.000Z", quelle: "app" } } } }), version]);
      return "ok";
    });
    expect(r).toBe("ok");
  });
});
