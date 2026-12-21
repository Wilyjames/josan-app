// FAUTES-SERVEUR 1112 (M2.fautes-serveur) — banc .rouge d'origine (origin/m2/v12-1111, preuves-1111) recopié TEL QUEL,
// assertions inchangées ; SEUL ajout : l'interrupteur read_from["stammdaten.loehne_entfernen_lohn"] = "ein" après la mise en place du monde.
// Monde : TOUTES les migrations de l'arbre (prod 33a @bcf6e6d236), dont 20261111428900 qui porte la correction.
// AUS (état de prod) : le banc .rouge d'origine est ROUGE ; EIN : ce banc est VERT. Geste restant : la bascule par A.
// Aucune migration neuve (elle ferait doublon).
// ROUGE VOULU : la Lohnbuchhaltung ne peut pas purger `loehne` du blob app:stammdaten (403 « gehört nicht zum eigenen Schreibbereich ») alors que le client est TENU de le faire à chaque écriture (n°370 / n°429 ⑥) — à verdir par une NOUVELLE migration qui redéfinit la projection de app:stammdaten (app_state_feldprojektion, dernière forme : 20261031146100_k1_baustellen_adresse_recht.sql) : le RETRAIT des LOHN_FELDER par un porteur de `lohn.write` passe ; leur ajout ou changement reste refusé.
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

beforeAll(async () => {
  db = await weltAufbauen();
  await db.query("update public.profiles set drole = 'lohn' where id = $1", [KONTEN.eva.sub]);
  await db.query("update public.profiles set drole = 'verwaltung' where id = $1", [KONTEN.tom.sub]);
  await db.query("update public.profiles set drole = 'chefin', aktiv = true where id = $1", [KONTEN.alt.sub]);
  await db.query("insert into public.app_config (key, value) values ('read_from', jsonb_build_object('stammdaten.loehne_entfernen_lohn','ein')) on conflict (key) do update set value = public.app_config.value || excluded.value");
}, 300000);

describe("P059-1 · la Lohnbuchhaltung purge `loehne` du blob app:stammdaten (n°370)", () => {
  it("① lohn retire `loehne` (et seulement ça) → accepté, et le blob n'a plus de taux", async () => {
    await zuruecksetzen();
    expect(await schreiben("eva", ohne(BLOB, "loehne")), "403 aujourd'hui : « gehört nicht zum eigenen Schreibbereich »").toBe("ok");
    const v = (await db.query("select value from public.app_state where key = $1", [KEY])).rows[0].value;
    expect((typeof v === "string" ? JSON.parse(v) : v).loehne).toBeUndefined();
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
