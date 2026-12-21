// ============================================================
//  M2.chef-serveur-2 11.11.2026 — AUDIT-1111 Flotte R-01, Migration 20261111429420.
//  Schalter read_from["fuhrpark.rf2_archiv"] (AUS = heute) ; die Regel R-F2 spielt
//  nur bei read_from["schreib_zeile.fuhrpark"] = "ein". Browser A (master) schreibt
//  über supabase.js + storage.js echt (Bühne umzug-d5), wie fuhrpark/repository.js
//  loeschen (:950-968, F1-2) : die Fiche geht ins Archiv, Kosten bleiben.
//  DATEN ERFUNDEN.
// ============================================================
import { it, expect, beforeAll, afterAll, vi } from "vitest";
import { buehne, abbau, nachweis, admin, zeile } from "../umzug-d5/_buehne.js";
import { WERTE } from "../umzug-d5/_werte.js";

vi.mock("@supabase/supabase-js", async () => (await import("../w4/_pglite-rest.js")).supabaseModul());

const FP = "state:fuhrpark";
let S; let flag; let schalter;
beforeAll(async () => { ({ S, flag, schalter } = await buehne({ werte: WERTE })); }, 300000);
afterAll(abbau);

const MIT_KOSTEN = () => ({ ...WERTE[FP],
  kfzKosten: [{ id: "k-1", fahrzeugId: "f-2", betrag: 1200, monat: "2026-01", art: "Leasing" }],
  ereignisse: [{ id: "e-1", fahrzeugId: "f-2", typ: "panne", kosten: 340, datum: "2026-10-02" }],
  dokumente: [], protokolle: [] });
/** Schalter schreib_zeile.fuhrpark und fuhrpark.rf2_archiv, Startwert, frische Lesung von A. */
async function start({ zeile: zeileAn, archiv, wert = MIT_KOSTEN() }) {
  await schalter("fuhrpark", zeileAn);
  if (archiv) {
    await admin(`insert into public.app_config (key, value) values ('read_from', '{"fuhrpark.rf2_archiv": "ein"}'::jsonb)
                 on conflict (key) do update set value = public.app_config.value || '{"fuhrpark.rf2_archiv": "ein"}'::jsonb`);
  }
  flag._readFromFuerBank(Object.assign({}, zeileAn ? { "schreib_zeile.fuhrpark": "ein" } : {}, archiv ? { "fuhrpark.rf2_archiv": "ein" } : {}));
  await admin("update public.app_state set value = $1, version = version + 1 where key = $2", [JSON.stringify(wert), FP]);
  S._resetFuerTests && S._resetFuerTests();
  return S.sGet(FP, null, { frisch: true });
}
/** fuhrpark/repository.js loeschen (F1-2), la ligne du magasin. */
const archivieren = (r, id = "f-2") => {
  const fz = r.fahrzeuge.find((f) => f.id === id);
  return { ...r, fahrzeuge: r.fahrzeuge.filter((f) => f.id !== id),
    fahrzeugeArchiv: [...(r.fahrzeugeArchiv || []), { ...fz, archiviertAm: "2026-11-11T10:00:00.000Z", archiviertVon: "A", archivGrund: "verkauft" }],
    zuordnungen: r.zuordnungen.filter((z) => z.fahrzeugId !== id),
    ereignisse: r.ereignisse, kfzKosten: r.kfzKosten, versicherungen: r.versicherungen || [],
    dokumente: (r.dokumente || []).filter((d) => d.fahrzeugId !== id), protokolle: (r.protokolle || []).filter((p) => p.fahrzeugId !== id) };
};
// La porte (KERN, d5Zeilen.js d5RegelFehler) rend la règle dans `d5Regel` et le message sans préfixe ;
// le chemin du blob rend « D5-Regel <R-..> : … ». « R-F2:kfzKosten » = la règle et la partie.
const schreiben = (w) => S.sSet(FP, w).then(() => null, (f) => {
  const m = nachweis(f); const r = (f && f.d5Regel) || ((/D5-Regel (R-[A-Z0-9]+)/.exec(m) || [])[1]) || m;
  const teil = (/Eintrag in (\w+)/.exec(m) || [])[1];
  return teil ? r + ":" + teil : r;
});

it("schreib_zeile.fuhrpark AUS : la règle se tait — archiver un véhicule avec coûts passe (avec ou sans rf2_archiv)", async () => {
  for (const archiv of [false, true]) {
    const r = await start({ zeile: false, archiv });
    expect(await schreiben(archivieren(r))).toBeNull();
    const w = (await zeile(FP)).wert;
    expect(w.fahrzeuge.map((f) => f.id)).toEqual(["f-1"]);
    expect(w.kfzKosten.map((k) => k.id)).toEqual(["k-1"]);
  }
});

it("schreib_zeile.fuhrpark EIN, rf2_archiv AUS (heute, rouge de l'audit) : R-F2 refuse l'archivage", async () => {
  const r = await start({ zeile: true, archiv: false });
  expect(await schreiben(archivieren(r))).toMatch(/^R-F2/);
  expect((await zeile(FP)).wert.fahrzeuge.map((f) => f.id)).toEqual(["f-1", "f-2"]);
});

it("schreib_zeile.fuhrpark EIN, rf2_archiv EIN : archiver f-2 (assurance, leasing, panne chiffrée) passe ; l'argent reste", async () => {
  const r = await start({ zeile: true, archiv: true });
  expect(await schreiben(archivieren(r))).toBeNull();
  const w = (await zeile(FP)).wert;
  expect(w.fahrzeuge.map((f) => f.id)).toEqual(["f-1"]);
  expect(w.fahrzeugeArchiv.map((f) => f.id)).toEqual(["f-2"]);
  expect([w.versicherungen.map((v) => v.id), w.kfzKosten.map((k) => k.id), w.ereignisse.map((e) => e.id)]).toEqual([["v-1", "v-2"], ["k-1"], ["e-1"]]);
});

it("EIN/EIN : la règle mord encore — coût NEUF pour un véhicule ni vivant ni archivé, document gardé d'un véhicule archivé, archive retirée sous des coûts", async () => {
  let r = await start({ zeile: true, archiv: true });
  expect(await schreiben({ ...r, kfzKosten: [...r.kfzKosten, { id: "k-9", fahrzeugId: "f-9", betrag: 10 }] })).toBe("R-F2:kfzKosten");
  r = await start({ zeile: true, archiv: true, wert: { ...MIT_KOSTEN(), dokumente: [{ id: "d-1", fahrzeugId: "f-2", name: "Schein" }] } });
  expect(await schreiben({ ...archivieren(r), dokumente: r.dokumente })).toBe("R-F2:dokumente");
  r = await start({ zeile: true, archiv: true });
  expect(await schreiben(archivieren(r))).toBeNull();
  r = await start({ zeile: true, archiv: true, wert: (await zeile(FP)).wert });
  expect(await schreiben({ ...r, fahrzeugeArchiv: [] })).toMatch(/^R-F2/);
});

it("EIN/EIN · témoins : R-F1 (Kennzeichen) et un coût neuf pour un véhicule vivant — inchangés", async () => {
  const r = await start({ zeile: true, archiv: true });
  expect(await schreiben({ ...r, kfzKosten: [...r.kfzKosten, { id: "k-2", fahrzeugId: "f-1", betrag: 99 }] })).toBeNull();
  const r2 = await start({ zeile: true, archiv: true });
  expect(await schreiben({ ...r2, fahrzeuge: [...r2.fahrzeuge, { id: "f-3", kennzeichen: "b-df 1" }] })).toBe("R-F1");
});

it("ROLLBACK : rf2_archiv retiré (schreib_zeile EIN) — R-F2 refuse de nouveau comme aujourd'hui", async () => {
  await start({ zeile: true, archiv: true });
  await admin("update public.app_config set value = value - 'fuhrpark.rf2_archiv' where key = 'read_from'");
  flag._readFromFuerBank({ "schreib_zeile.fuhrpark": "ein" });
  await admin("update public.app_state set value = $1, version = version + 1 where key = $2", [JSON.stringify(MIT_KOSTEN()), FP]);
  S._resetFuerTests && S._resetFuerTests();
  const r = await S.sGet(FP, null, { frisch: true });
  expect(await schreiben(archivieren(r))).toMatch(/^R-F2/);
});
