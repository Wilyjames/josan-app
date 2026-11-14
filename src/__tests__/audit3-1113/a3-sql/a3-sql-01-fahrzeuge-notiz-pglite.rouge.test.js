// ============================================================
//  13.11.2026 · M1.a3-sql · A3-a3-sql-01 — BANC ROUGE (PGlite, toutes les
//  migrations de l'arbre, données INVENTÉES).
//
//  Le miroir `kvs_fuhrpark_fahrzeuge` (miroir « fuhrpark » allumé en prod) copie
//  chaque véhicule de state:fuhrpark dans public.fahrzeuge, y compris la note
//  libre (`notiz`) et l'objet KV entier (`daten`). La policy fahrzeuge_select
//  est `using (true)` pour tout compte connecté (20260717200000:299). Le KV, lui,
//  refuse state:fuhrpark à un Mitarbeiter. L'app ne lit de fahrzeuge que
//  id, kennzeichen, typ, verbrauch, status, conducteur, tuev_bis
//  (src/modules/kraftstoff/repository.js:2580).
//
//  ATTENDU (une fois corrigé, interrupteur `fuhrpark:fahrzeug_notiz_eng` = an) :
//  un Mitarbeiter ne lit plus ni notiz ni daten (valeur nulle ou refus 42501) ;
//  il lit toujours la liste dont l'app a besoin ; un compte qui lit le KV
//  state:fuhrpark lit toujours la note.
//  ROUGE sur ee18deeb2c : le Mitarbeiter lit la note.
// ============================================================
import { describe, it, expect, beforeAll } from "vitest";
import { weltAufbauen, als, code } from "../../m2-s-komm/_welt.js";

const NOTIZ = "Unfall am 03.11., Schaden hinten links (erfunden)";
let db;

const lesen = (wer, sql) => als(db, wer, () => db.query(sql));

beforeAll(async () => {
  db = await weltAufbauen();
  await db.query(`insert into public.app_config (key, value) values ('kv_spiegel', '{"fuhrpark":"an"}')
    on conflict (key) do update set value = public.app_config.value || excluded.value`);
  await db.query(`insert into public.app_config (key, value) values ('read_from', '{"fuhrpark:fahrzeug_notiz_eng":"an"}')
    on conflict (key) do update set value = public.app_config.value || excluded.value`);
  const fp = { fahrzeuge: [{ id: "fz-a3-1", kennzeichen: "X-AA 101", typ: "auto", status: "verfuegbar", notiz: NOTIZ, mitarbeiterId: "anna-a" }] };
  await db.query("insert into public.app_state (key, value) values ('state:fuhrpark', $1) on conflict (key) do update set value = excluded.value", [JSON.stringify(fp)]);
}, 600_000);

describe("A3-a3-sql-01 · fahrzeuge.notiz / daten et le Mitarbeiter", () => {
  it("décor : le miroir a écrit le véhicule et sa note", async () => {
    const r = (await db.query("select notiz from public.fahrzeuge where source_key = 'fz-a3-1'")).rows;
    expect(r).toEqual([{ notiz: NOTIZ }]);
    expect((await db.query("select count(*)::int n from public.kv_spiegel_fehler")).rows[0].n).toBe(0);
  });

  it("le Mitarbeiter ne lit pas state:fuhrpark dans le KV (la vérité du droit)", async () => {
    const r = await lesen("anna", "select count(*)::int n from public.app_state where key = 'state:fuhrpark'");
    expect(r.rows[0].n).toBe(0);
  });

  it("le Mitarbeiter garde la liste dont l'app a besoin (Kraftstoff-Anfrage)", async () => {
    const r = await lesen("anna", "select kennzeichen, status, tuev_bis from public.fahrzeuge where source_key is not null");
    expect(r.rows.map((x) => x.kennzeichen)).toEqual(["X-AA 101"]);
  });

  it("ROUGE sur ee18 : le Mitarbeiter ne doit lire ni notiz ni daten", async () => {
    let gelesen = null;
    const c = await code(lesen("anna", "select notiz, daten from public.fahrzeuge").then((r) => { gelesen = r.rows; }));
    if (c === "ok") {
      expect(gelesen.map((x) => x.notiz ?? null)).toEqual([null]);
      expect(gelesen.map((x) => x.daten ?? null)).toEqual([null]);
    } else {
      expect(c).toBe("42501");
    }
  });

  // OUI M1 (13.11 06:33Z) : un droit de colonne vaut pour un RÔLE Postgres, pas pour une personne ;
  // aucun écran ne lit fahrzeuge.notiz en REST direct. Le compte Fuhrpark garde la note par le KV.
  it("un compte qui lit state:fuhrpark dans le KV lit toujours la note", async () => {
    const kv = await lesen("lea", "select count(*)::int n from public.app_state where key = 'state:fuhrpark'");
    expect(kv.rows[0].n).toBe(1);
    const r = await lesen("lea", "select value from public.app_state where key = 'state:fuhrpark'");
    expect(JSON.parse(r.rows[0].value).fahrzeuge.map((f) => f.notiz)).toEqual([NOTIZ]);
  });

  it("la liste reste lisible pour le Fuhrpark", async () => {
    const r = await lesen("lea", "select kennzeichen, status, tuev_bis from public.fahrzeuge where source_key = 'fz-a3-1'");
    expect(r.rows.map((x) => x.kennzeichen)).toEqual(["X-AA 101"]);
  });

  it("anon : aucun accès", async () => {
    expect(await code(lesen(null, "select notiz from public.fahrzeuge"))).toBe("42501");
  });
});
