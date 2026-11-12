// Repris de origin/a/parcours-059-1111 (…/p059-1-…pglite.rouge.test.js), joué dans
// les DEUX positions de read_from["stammdaten.loehne_entfernen_lohn"]
// (migration 20261111428900, greffe de trg_17 app_state_feldprojektion_garde) :
//   AUS : ① documente l'état d'aujourd'hui (42501 — c'était le rouge du parcours) ;
//   EIN : ① vert (ok, blob sans taux) ; ②③④ verts dans les deux positions.
// ============================================================
//  PARCOURS 059 (11.11.2026) — Lohnbuchhaltung · Stammdaten (Stundenlöhne).
//
//  Mesuré au navigateur (build de prod, monde de banc scripts/r33/boot-bank,
//  compte p-rolle-lohn) : Stundenlöhne › Grundlohn 17 → 17,5 après un
//  rechargement ; PATCH state:lohnsaetze 200 (le taux EST enregistré), puis
//  app_state_eigen_schreiben(app:stammdaten) 403 deux fois, boîte rouge
//  « 1 Eingabe vom Server abgelehnt — Stammdaten — keine Berechtigung. Nicht
//  gespeichert — sie liegt im Papierkorb dieses Geräts » + toast « Keine
//  Berechtigung — diese Änderung an app:stammdaten gehört nicht zum eigenen
//  Schreibbereich ». Chaque changement de taux suivant refait la même chose.
//
//  CAUSE (rejouée clé par clé contre la fonction serveur) : `stammdatenSchreiben`
//  (src/lib/lohnsaetze.js:661, `ohneLohnTeil`) envoie le blob SANS `loehne`
//  — c'est voulu : le blob ne doit plus porter de taux (faille n°370, banc
//  src/lib/__tests__/n429-…test.js ⑥ « le blob sale DOIT repartir pour être
//  nettoyé », joué avec drole « lohn »). Mais la projection serveur
//  (20261028020400, `"loehne":{"g":"-"}`) refuse à TOUT profil sans
//  config.write de retirer la clé : chefin et master purgent, lohn non.
//  Tant que le blob de prod porte encore `loehne`, la Lohnbuchhaltung reçoit
//  ce refus à chaque taux. Corriger côté client (garder `loehne` dans le blob)
//  rouvrirait la faille n°370 : deux bancs existants le refusent — essayé.
//
//  Ce banc joue la fonction serveur sous un vrai Postgres (toutes les
//  migrations) : ① le retrait de `loehne` par la Lohnbuchhaltung passe ;
//  garde-fous (verts aujourd'hui, à garder verts) : ② lohn ne peut toujours pas
//  AJOUTER ni CHANGER un taux dans le blob ; ③ la Verwaltung ne purge pas
//  (aucun droit sur la paie) ; ④ chefin purge comme aujourd'hui.
//  Tout est INVENTÉ.
// ============================================================
import { describe, it, expect, beforeAll } from "vitest";
import { weltAufbauen, als, code, KONTEN } from "../team-t2k/_welt.js";

const KEY = "app:stammdaten";
const LOEHNE = { "p059-a": { std: 17, "150 SA": 19 } };
const BLOB = { mitarbeiter: [{ id: "p059-a", name: "P059 Person A" }], pausenregel: [{ h: 6, min: 30 }], loehne: LOEHNE };
let db;

const version = async () => (await db.query("select version from public.app_state where key = $1", [KEY])).rows[0].version;
const schreiben = async (wer, wert) => { const v = await version(); return code(als(db, wer, () => db.query(
  "select public.app_state_eigen_schreiben($1::text, $2::text, $3::bigint) as r", [KEY, JSON.stringify(wert), v]))); };
const zuruecksetzen = () => db.query(
  "insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1",
  [KEY, JSON.stringify(BLOB)]);
const ohne = (o, k) => { const x = { ...o }; delete x[k]; return x; };
const SCHALTER = "stammdaten.loehne_entfernen_lohn";
const schalten = async (wert) => {
  await db.query("insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing");
  if (wert == null) await db.query("update public.app_config set value = value - $1 where key = 'read_from'", [SCHALTER]);
  else await db.query("update public.app_config set value = jsonb_set(value, array[$1], to_jsonb($2::text), true) where key = 'read_from'", [SCHALTER, wert]);
};

beforeAll(async () => {
  db = await weltAufbauen();
  await db.query("update public.profiles set drole = 'lohn' where id = $1", [KONTEN.eva.sub]);
  await db.query("update public.profiles set drole = 'verwaltung' where id = $1", [KONTEN.tom.sub]);
  await db.query("update public.profiles set drole = 'chefin', aktiv = true where id = $1", [KONTEN.alt.sub]);
}, 300000);

describe.each([["AUS", null], ["EIN", "ein"]])("P059-1 · la Lohnbuchhaltung purge `loehne` du blob app:stammdaten (n°370) — Schalter %s", (stellung, wert) => {
  beforeAll(async () => { await schalten(wert); });

  it("① lohn retire `loehne` (et seulement ça) → AUS : 42501 (état d'aujourd'hui) ; EIN : accepté, et le blob n'a plus de taux", async () => {
    await zuruecksetzen();
    const r = await schreiben("eva", ohne(BLOB, "loehne"));
    const v = (await db.query("select value from public.app_state where key = $1", [KEY])).rows[0].value;
    const loehne = (typeof v === "string" ? JSON.parse(v) : v).loehne;
    if (stellung === "AUS") {
      expect(r, "AUS = mot pour mot comme aujourd'hui : « gehört nicht zum eigenen Schreibbereich »").toBe("42501");
      expect(loehne).toEqual(LOEHNE);
    } else {
      expect(r).toBe("ok");
      expect(loehne).toBeUndefined();
    }
  });

  it("② garde-fou : lohn ne peut ni CHANGER ni AJOUTER un taux dans le blob (les taux vivent dans state:lohnsaetze)", async () => {
    await zuruecksetzen();
    expect(await schreiben("eva", { ...BLOB, loehne: { "p059-a": { std: 99 } } })).toBe("42501");
    await db.query("update public.app_state set value = $2 where key = $1", [KEY, JSON.stringify(ohne(BLOB, "loehne"))]);
    await schreiben("eva", BLOB);   // un ajout de clé absente passe SANS rien écrire (still_ergaenzt, 20261028020400)
    const v = (await db.query("select value from public.app_state where key = $1", [KEY])).rows[0].value;
    expect((typeof v === "string" ? JSON.parse(v) : v).loehne, "aucun taux ne rentre dans le blob").toBeUndefined();
  });

  it("③ garde-fou : la Verwaltung (aucun droit de paie) ne purge pas", async () => {
    await zuruecksetzen();
    expect(await schreiben("tom", ohne(BLOB, "loehne"))).toBe("42501");
  });

  it("④ garde-fou : la Geschäftsführung purge comme aujourd'hui", async () => {
    await zuruecksetzen();
    expect(await schreiben("alt", ohne(BLOB, "loehne"))).toBe("ok");
  });
});
