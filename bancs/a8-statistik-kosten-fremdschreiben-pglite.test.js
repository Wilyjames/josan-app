// ============================================================
//  AUDIT-DROITS A8 — LES KOSTEN DE LA STATISTIQUE ÉCRITS PAR N'IMPORTE QUEL PROFIL DISPO.
//  state:statistik porte eigeneKosten (coûts saisis), zuordnungen (coût → Baustelle) et
//  einstellungen.kostenmodell (pauschalisé ou non). Le client ne les ouvre qu'à Statistik/Kosten
//  (schreiben.kosten : administrator, geschaeftsfuehrung, statistiker). La matrice serveur
//  (app_state_schreibmatrix) range la clé ENTIÈRE sous `meldungen`, `plan`, `antraege`,
//  `urlaubkonto`, `verwaltung`, `einsatz_freigabe`, `kosten` : `schreiben.meldungen` est porté
//  par les 15 profils Dispo. On essaie, par l'upsert REST direct (rôle authenticated, RLS) :
//  un profil Material ajoute un coût et change le modèle. Droits de PRODUCTION. Données inventées.
// ============================================================
import { it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als } from "./_welt.js";

let db;
const BASIS = { zuordnungen: { k1: { status: "zugeordnet", baustelle: "B-1" } }, eigeneKosten: [{ id: "k1", betrag: 100, kategorie: "schulung" }],
  papierkorb: [], einstellungen: { kostenmodell: { schulung: "pauschal" } } };
async function reset() {
  await db.exec("set session_replication_role = replica");
  await db.query("insert into public.app_state (key, value, version) values ('state:statistik', $1, 1) on conflict (key) do update set value = excluded.value, version = 1", [JSON.stringify(BASIS)]);
  await db.exec("set session_replication_role = origin");
}
const gelesen = async () => JSON.parse((await db.query("select value from public.app_state where key = 'state:statistik'")).rows[0].value);
beforeAll(async () => { db = await weltAufbauen(); }, 600000);
afterAll(async () => db && db.close());

for (const wer of ["material", "fuhrpark", "kraftstoff"]) {
  it(`${wer} (sans schreiben.kosten) : ajouter un coût de 99 999 € et dépauschaliser → refusé (ROUGE si accepté)`, async () => {
    await reset();
    const neu = { ...BASIS, eigeneKosten: [...BASIS.eigeneKosten, { id: "k2", betrag: 99999, kategorie: "unterkunft" }],
      zuordnungen: { k1: { status: "abgelehnt", baustelle: "B-1" } }, einstellungen: { kostenmodell: { schulung: "direkt" } } };
    let code = "ok";
    const n = await als(db, wer, async () => {
      try { return (await db.query("update public.app_state set value = $1 where key = 'state:statistik'", [JSON.stringify(neu)])).affectedRows; }
      catch (e) { code = e.code; return 0; }
    });
    const v = await gelesen();
    console.log(`[A8] ${wer} → ${code}, ${n} ligne(s) ; eigeneKosten=${v.eigeneKosten.length}, modell=${JSON.stringify(v.einstellungen.kostenmodell)}`);
    expect(v.eigeneKosten.length, `${wer} a écrit un coût`).toBe(1);
    expect(v.einstellungen.kostenmodell).toEqual({ schulung: "pauschal" });
  });
}
it("témoin : le Statistiker (schreiben.kosten) écrit", async () => {
  await reset();
  await als(db, "statistiker", () => db.query("update public.app_state set value = $1 where key = 'state:statistik'",
    [JSON.stringify({ ...BASIS, eigeneKosten: [...BASIS.eigeneKosten, { id: "k3", betrag: 5, kategorie: "schulung" }] })]));
  expect((await gelesen()).eigeneKosten.length).toBe(2);
});
