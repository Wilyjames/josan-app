// ============================================================
//  TAGESBERICHT · G1 — SUIVI-1 (26.11.2026) : LE TODO D'UN AUFTRAG EST-IL VU PAR SON ABTEILUNG ?
//
//  Réserve de VERDICT-GO-ABTEILUNG § 2 : « aktuelle_rollen() rend le vocabulaire serveur (ln_manager,
//  administrator, materialwirtschaft, qualitaetsmanagement) et non le drole : les todos lnb, master,
//  material et qm seraient invisibles à leur Abteilung par la RLS de public.todos ».
//
//  CE QUE CE BANC MESURE (aucune correction n'est livrée avec lui, voir docs/tagesbericht/RENDU-SUIVI1.md) :
//   ① LE CHEMIN VIVANT. Le todo d'un Auftrag est un objet de state:koordination.todos (app_state), écrit
//      par koordinationRepository.todoSpeichern (backend « kv », le seul) ; public.todos n'a plus aucun
//      écrivain de l'app (20261109070100) ni aucun lecteur client. Le coin « Meine Aufgaben » trie par
//      `besitzerRolle === drole` (todo/logic.js meineTodos) et la garde serveur T1 (koord_t1_urteil,
//      porte e18_01 scharf) juge aussi au drole (app_state_drole). Les DEUX côtés parlent KOORD_ROLLEN.
//   ② LA TABLE public.todos (la RLS visée par la réserve). Sa colonne `besitzer_rolle` est l'ENUM serveur
//      public.rolle (« lnb » n'y entre même pas) ; le service d'app va dans `besitzer_kv`, et le
//      déclencheur trg_20_todo_rolle (20260912220000) le traduit par rolle_aus_drole, LA table de
//      correspondance de la maison — celle qu'emploie aussi rollen_von → aktuelle_rollen(). La policy
//      compare donc l'enum à l'enum : même vocabulaire des deux côtés.
//  Pour chacune des 9 Abteilungen posées en prod : le titulaire voit le todo et peut « übernehmen » ;
//  un compte d'un autre rôle ne le voit pas (écran, et RLS de la table) ; la leitung le voit.
//  Monde : toutes les migrations, droits de PRODUCTION (rollenrechte-produktion.json), porte e18_01
//  scharf comme en prod. Données inventées. Aucun lien paie.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import { weltAufbauen, als, KONTEN } from "../../../__tests__/audit-droits/_welt.js";
import { koordGarde } from "../../../__tests__/audit-droits/_koord-schalter.js";
import { auftragTodo, uebernahmePatch } from "../auftrag.js";
import { meineTodos } from "../../todo/logic.js";
import { todosNachRolle } from "../../koordination/logic.js";

// Les Abteilungen posées en prod (tagesbericht_funktion_abteilungen, lecture du verdict GO) et leur rôle serveur.
const ABTEILUNGEN = {
  lnb: "ln_manager", master: "administrator", material: "materialwirtschaft", qm: "qualitaetsmanagement",
  fuhrpark: "fuhrpark", projektmanager: "projektmanager", einsatzleiter: "einsatzleiter", lohn: "lohn", verwaltung: "verwaltung",
};
// « Un compte d'un autre rôle » : des profils SANS lecture large des tâches (ni todos.uebersicht ni todos.alle_lesen).
const andere = (x) => ["kraftstoff", x === "lohn" ? "verwaltung" : "lohn"];
const LEITUNG = ["chefin", "master"];
const FRIST = "2026-12-04T15:00:00.000Z";

let db;
beforeAll(async () => { db = await weltAufbauen(); await koordGarde(db, "an"); }, 600000);
afterAll(async () => db && db.close());

const basis = (todos) => ({ todos, ziele: [], berichte: [], entscheidungen: [], entscheidungAufschuebe: [] });
const setzen = async (v) => {
  await db.exec("set session_replication_role = replica");
  await db.query("insert into public.app_state (key, value) values ('state:koordination', $1) on conflict (key) do update set value = excluded.value", [JSON.stringify(v)]);
  await db.exec("set session_replication_role = origin");
};
/** Ce que le compte LIT du magasin (RLS d'app_state comprise) : les todos, ou null. */
const lesen = (wer) => als(db, wer, async () => {
  const r = await db.query("select value from public.app_state where key = 'state:koordination'");
  return r.rows.length ? (JSON.parse(r.rows[0].value).todos || []) : null;
});
/** L'écriture du compte sur le magasin (comme sSet) : "ok" ou le code du refus. */
const schreiben = (wer, todos) => als(db, wer, async () => {
  try {
    const r = await db.query("update public.app_state set value = $1 where key = 'state:koordination' returning key", [JSON.stringify(basis(todos))]);
    return r.rows.length ? "ok" : "0 Zeilen";
  } catch (e) { return e.code; }
});
const idVon = (x) => `tba-suivi1-${x.replace(/_/g, "-")}-0001`;
const todoVon = (x) => auftragTodo({ id: idVon(x), titel: `Auftrag an ${x}`, rolle: x, frist: FRIST, vonDrole: "chefin", funktionName: "Tank" });

describe("① le chemin vivant : state:koordination.todos", () => {
  for (const x of Object.keys(ABTEILUNGEN)) {
    describe(`Abteilung ${x}`, () => {
      const todo = todoVon(x);
      beforeEach(async () => { await setzen(basis([todo])); });

      it("le titulaire le voit dans « Meine Aufgaben » et l'übernimmt (garde T1 scharf)", async () => {
        const todos = await lesen(x);
        expect(todos, "magasin lisible").not.toBeNull();
        expect(meineTodos(todos, { rolle: x, id: KONTEN[x].sub }).map((t) => t.id)).toEqual([todo.id]);
        const patch = uebernahmePatch(todos[0], { kontoId: KONTEN[x].sub, name: `Titular ${x}` });
        expect(await schreiben(x, [{ ...todos[0], ...patch }])).toBe("ok");
        const nachher = (await lesen(x))[0];
        expect([nachher.besitzerId, nachher.status, nachher.besitzerRolle]).toEqual([KONTEN[x].sub, "in_arbeit", x]);
        // une fois übernommen, il reste chez son porteur (par l'id) ET chez son Abteilung
        expect(meineTodos([nachher], { rolle: x, id: KONTEN[x].sub })).toHaveLength(1);
      });

      it("un compte d'un autre rôle ne le voit pas dans « Meine Aufgaben »", async () => {
        for (const o of andere(x)) {
          const todos = (await lesen(o)) || [];
          expect(meineTodos(todos, { rolle: o, id: KONTEN[o].sub }), o).toEqual([]);
        }
      });

      it("la leitung le voit (« Alle Aufgaben », groupé sous l'Abteilung)", async () => {
        for (const l of LEITUNG) {
          const todos = await lesen(l);
          const gruppe = todosNachRolle(todos || []).find((g) => g.rolle === x);
          expect(gruppe && gruppe.liste.map((t) => t.id), l).toEqual([todo.id]);
        }
      });
    });
  }
});

describe("② la table public.todos : besitzer_kv (drole) → besitzer_rolle (enum serveur), RLS au même vocabulaire", () => {
  const anlegen = async (x) => {
    await db.exec("set session_replication_role = origin");
    // comme la reprise L.7 de 20260912220000 : le service d'app dans besitzer_kv, besitzer_rolle laissé au déclencheur
    await db.query(`insert into public.todos (kv_id, besitzer_kv, titel, quelle, ref_tabelle, prioritaet)
                    values ($1, $2, $3, 'zugewiesen', 'tagesbericht_auftraege', 'wichtig')`, [idVon(x), x, `Auftrag an ${x}`]);
  };
  const sicht = (wer, x) => als(db, wer, async () => (await db.query("select besitzer_rolle::text r from public.todos where kv_id = $1", [idVon(x)])).rows);

  it("« lnb », « master », « material », « qm » ne sont pas des valeurs de l'enum public.rolle", async () => {
    const r = await db.query("select array_agg(e::text order by e::text) e from unnest(enum_range(null::public.rolle)) e");
    for (const x of ["lnb", "master", "material", "qm"]) expect(r.rows[0].e).not.toContain(x);
  });

  for (const [x, rolle] of Object.entries(ABTEILUNGEN)) {
    it(`${x} : besitzer_rolle = ${rolle} ; titulaire voit et übernimmt, autre rôle rien, leitung voit`, async () => {
      await anlegen(x);
      expect((await db.query("select besitzer_rolle::text r from public.todos where kv_id = $1", [idVon(x)])).rows).toEqual([{ r: rolle }]);
      expect((await db.query("select public.rollen_von($1) r", [KONTEN[x].sub])).rows[0].r).toContain(rolle);
      expect(await sicht(x, x)).toEqual([{ r: rolle }]);
      const upd = await als(db, x, async () => (await db.query(
        "update public.todos set besitzer_id = $2, status = 'in_arbeit' where kv_id = $1 returning status::text s", [idVon(x), KONTEN[x].sub])).rows);
      expect(upd).toEqual([{ s: "in_arbeit" }]);
      for (const o of andere(x)) expect(await sicht(o, x), o).toEqual([]);
      for (const l of LEITUNG) expect(await sicht(l, x), l).toEqual([{ r: rolle }]);
    });
  }
});
