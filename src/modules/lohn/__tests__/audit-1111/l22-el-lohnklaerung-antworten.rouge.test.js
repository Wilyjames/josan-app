// AUDIT-1111 Lohn · L22 (MAJEURE, porteur chef-serveur-2) — G40 (20261109110000) écrit « la réponse aux Lohnklärungen
// reste » : l'Einsatzleitung garde lohnklaerung.antworten mais ne lit plus state:lohnklaerung (ni ligne ni part) ; sa
// réponse n'atteint aucune ligne, DurchfuehrungBoard.jsx:446 n'affiche rien, la cloche part pourtant.
// ATTENDU : l'EL voit la question et sa réponse s'écrit. Harnais local PGlite, sans réseau.
// AUDIT-1111 · F2 — après G40, l'Einsatzleitung garde lohnklaerung.antworten mais ne LIT plus state:lohnklaerung :
// la question du Lohnbüro ne lui parvient pas, sa réponse ne peut pas s'écrire.  DONNÉES INVENTÉES.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import process from "node:process";
const AN = process.env.LOHN_AUDIT_ROUGE === "1";   // ROUGE tant que la faute est ouverte : ne joue que sur demande (ne rougit pas un train)
import { basisAufbauen, als } from "../../../../__tests__/droits-fuites/_basis.js";

let db;
const q = async (s, p) => (await db.query(s, p)).rows;
const FALL = [{ id: "fall-x1", nummer: "K-2026-10-001", name: "Testperson Eins", monat: "2026-10", schicht: "", grund: "Stunden unklar",
  status: "Frage gesendet", frage: "Wann war Ende?", frageTs: "2026-11-01T08:00:00Z" }];
beforeAll(async () => {
  db = await basisAufbauen();
  // la baseline des droits date du 03.11 ; G40 (20261109110000, posée en prod) retire ensuite ces quatre droits à l'EL
  await db.exec("delete from public.role_permissions where rolle='einsatzleiter' and permission in ('lohn.select','lohn.saetze_lesen','sonder.plan_lohnschaetzung','ansicht.lohnauto')");
  await db.exec("set session_replication_role = replica");
  await db.query("insert into public.app_state (key, value, version) values ('state:lohnklaerung', $1, 1) on conflict (key) do update set value = excluded.value, version = 1", [JSON.stringify(FALL)]);
  await db.exec("set session_replication_role = origin");
});
afterAll(async () => { if (db) await db.close(); });

describe.skipIf(!AN)(".rouge · AUDIT-1111 F2 · l'Einsatzleitung répond à une Lohn-Klärung (G40 dit : « la réponse reste »)", () => {
  it("l'EL porte encore lohnklaerung.antworten", async () => {
    expect((await q("select count(*)::int n from public.role_permissions where rolle='einsatzleiter' and permission='lohnklaerung.antworten'"))[0].n).toBe(1);
  });
  it("l'EL voit la question ouverte (ligne ou part)", async () => {
    const sieht = await als(db, "einsatzleiter", async () => {
      const z = await q("select value from public.app_state where key='state:lohnklaerung'");
      if (z.length) return true;
      const p = (await q("select public.app_state_eigen_lesen('state:lohnklaerung') r"))[0].r;
      return !!p;
    });
    expect(sieht, "l'EL ne lit ni la ligne ni une part : DurchfuehrungBoard ne montre aucune Klärung").toBe(true);
  });
  it("la réponse de l'EL s'écrit (UPDATE compare-and-swap comme src/supabase.js)", async () => {
    const n = await als(db, "einsatzleiter", async () => {
      await db.exec("begin");
      try {
        const neu = [{ ...FALL[0], status: "Antwort erhalten", antwort: "Ende 06:00", antwortVon: "EL" }];
        return (await db.query("update public.app_state set value=$1, version=2 where key='state:lohnklaerung' and version=1 returning version", [JSON.stringify(neu)])).rows.length;
      } finally { await db.exec("rollback"); }
    });
    expect(n, "0 ligne : la réponse se perd (le client y lit une « Kollision »)").toBe(1);
  });
});
