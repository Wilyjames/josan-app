// ============================================================
//  AUDIT MÉTIER 12.11.2026 (M1.ba-04) · FAUTE-ARBEITSUNFALL-01 — BANC ROUGE, NE CORRIGE RIEN.
//  La photo d'une blessure (Art. 9 DSGVO) déposée par le MA dans « Arbeitsunfall melden »
//  (t01, m1/ba-04-t01-c502-1112 @308c57ca17, ArbeitsunfallMelden.jsx l.47-48 :
//  anhangOderOhneNetz("unfall-" + uuid) → saveFile → file:unfall-<uuid> + state:fileindex)
//  suit les règles des fichiers, PAS lesen.verbandbuch. Le geste de t01 est rejoué ici tel
//  quel (même clé, même index), sur la base a/train35-1112 @f02fa3e128, droits de production.
//  ATTENDU : seuls les porteurs de lesen.verbandbuch (Verwaltung, Lohn, Geschäftsführung,
//  Administrator — 418460 ②) et l'auteur lisent la photo ; personne d'autre ne la voit listée.
//  OBTENU : les 15 profils Dispo lisent l'index (l'id dit « unfall-ce ») ET le contenu.
//  Données inventées.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, als, DROLES } from "../droits-fuites/_basis.js";

let db;
const q = async (s, p) => (await db.query(s, p)).rows;
const ID = "unfall-11111111-2222-4333-8444-555555555555";
const K = "file:" + ID;
const LESEN_VERBANDBUCH = ["chefin", "lohn", "master", "verwaltung"];

beforeAll(async () => {
  db = await basisAufbauen({});
  // le geste du MA, comme saveFile : le binaire, puis l'index
  await als(db, "ma", () => q("insert into public.app_state (key, value, version) values ($1, $2, 1)",
    [K, JSON.stringify({ name: "verletzung.jpg", type: "image/jpeg", data: "data:image/jpeg;base64,RVJGVU5ERU4=" })]));
  await als(db, "ma", () => q("insert into public.app_state (key, value, version) values ('state:fileindex', $1, 1) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1", [JSON.stringify([ID])]));
}, 180000);
afterAll(async () => { if (db) await db.close(); });

describe("FAUTE-ARBEITSUNFALL-01 · la photo de la blessure est lisible hors Verbandbuch", () => {
  it("témoin : le geste du MA passe (binaire et index écrits)", async () => {
    expect((await q("select count(*)::int n from public.app_state where key = $1", [K]))[0].n).toBe(1);
    expect((await q("select value from public.app_state where key = 'state:fileindex'"))[0].value).toContain(ID);
  });
  it("ROUGE · seuls lesen.verbandbuch lisent le contenu file:unfall-*", async () => {
    const lesen = [];
    for (const r of DROLES) if ((await als(db, r, () => q("select 1 from public.app_state where key = $1", [K]))).length) lesen.push(r);
    expect(lesen.sort()).toEqual(LESEN_VERBANDBUCH);
  });
  it("ROUGE · hors lesen.verbandbuch, personne ne voit l'id « unfall-… » dans state:fileindex", async () => {
    const sehen = [];
    for (const r of DROLES.filter((x) => !LESEN_VERBANDBUCH.includes(x))) {
      const z = await als(db, r, () => q("select value from public.app_state where key = 'state:fileindex'"));
      if (z.length && String(z[0].value).includes(ID)) sehen.push(r);
    }
    expect(sehen).toEqual([]);
  });
});
