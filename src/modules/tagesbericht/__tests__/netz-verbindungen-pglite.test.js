// ============================================================
//  NETZ · « Verbindungen (Stufe) » (M9, 30.11) — les arguments de l'ÉCRAN contre la VRAIE fonction (20261128900200).
//  Monde de la matrice RLS (droits de PRODUCTION, toutes les migrations), chaque appel dans la session REST du compte,
//  par le dépôt CLIENT (verbindungenRepository) et les arguments de verbindungArgs — rien n'est écrit à la main.
//   ① Leitung : Ja (ja, 1, null) → version 1 ; Nein (nein, 0, 1) → 2 ; Zurücknehmen (offen, 0, 2) → 3 ; relu, fusionné ;
//   ② version périmée : PT409 → le conflit de l'écran (relire) ; relu, le geste suivant passe ;
//   ③ Büro, Mitarbeiter : 42501 → « Nur die Geschäftsführung … » ; rien n'est écrit ;
//   ④ S06 (paie) : l'écran n'a aucun « Ja » ; un niveau 2 forcé est refusé avant l'appel.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";
import { verbindungenRepository, _bancNetzClientSetzen } from "../netzVorschlaege.js";
import { verbindungenSicht, verbindungArgs, verbindungFehler } from "../netzVerbindungen.js";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const client = (k) => ({
  async rpc(name, args) {
    const keys = Object.keys(args || {});
    const sql = `select public.${name}(${keys.map((a, i) => `${a} => $${i + 1}`).join(", ")}) r`;
    await db.exec("begin");
    try {
      await q("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: KONTEN[k].sub, role: "authenticated" })]);
      await db.exec("set local role authenticated");
      const r = (await q(sql, keys.map((a) => args[a])))[0].r;
      await db.exec("commit");
      return { data: r, error: null };
    } catch (e) { await db.exec("rollback"); return { data: null, error: { code: e.code, message: e.message } }; }
  },
});
const als = (k) => { _bancNetzClientSetzen(client(k)); return verbindungenRepository; };
const eintrag = async (k, id) => verbindungenSicht(await als(k).lesen()).eintraege.find((e) => e.id === id);
const geste = async (k, id, aktion, von = k) => {
  const args = verbindungArgs(await eintrag(von, id), aktion);   // l'écran de `von` (lu d'abord), le geste de `k`
  return als(k).entscheiden(args);
};

beforeAll(async () => {
  db = await weltAufbauen();
  await q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
    on conflict (key) do update set value = public.app_config.value || excluded.value`,
  [JSON.stringify({ "tagesbericht:modul": "an", "tagesbericht:ablauf": "an" })]);
}, 900_000);
afterAll(async () => { _bancNetzClientSetzen(null); await db?.close(); });

describe("NETZ · Verbindungen — les arguments de l'écran contre la vraie fonction", () => {
  it("① Leitung : Ja, Nein, Zurücknehmen passent, avec la version de l'écran", async () => {
    expect(await geste("chefin", "S08", "ja")).toMatchObject({ draht_id: "S08", entscheidung: "ja", stufe: 1, version: 1 });
    expect(await eintrag("chefin", "S08")).toMatchObject({ stand: "an", version: 1, kannJa: false, kannZuruecknehmen: true });
    expect(await geste("chefin", "S08", "nein")).toMatchObject({ entscheidung: "nein", stufe: 0, version: 2 });
    expect(await geste("chefin", "S08", "zuruecknehmen")).toMatchObject({ entscheidung: "offen", stufe: 0, version: 3 });
    expect(await eintrag("chefin", "S08")).toMatchObject({ stand: "offen", version: 3, kannJa: true, kannNein: true, kannZuruecknehmen: false });
  });

  it("② version périmée : PT409 → relire ; relu, le geste passe", async () => {
    expect(await geste("chefin", "S09", "ja")).toMatchObject({ version: 1 });
    const veraltet = await eintrag("chefin", "S09");                  // l'écran garde la version 1
    expect(await geste("chefin", "S09", "nein")).toMatchObject({ version: 2 });   // un autre appareil
    const r = await als("chefin").entscheiden(verbindungArgs(veraltet, "zuruecknehmen"));
    expect(r.code).toBe("40001");                                     // PT409, rendu par le client de la maison
    expect(verbindungFehler(r)).toMatchObject({ neuLaden: true });
    expect(await geste("chefin", "S09", "zuruecknehmen")).toMatchObject({ entscheidung: "offen", version: 3 });
  });

  it("③ Büro, Mitarbeiter : 42501 → le texte de la GF ; rien n'est écrit", async () => {
    const vorher = (await q("select count(*)::int n from public.tagesbericht_draht_entscheidungen"))[0].n;
    for (const k of ["lnb", "ma"]) {
      const r = await geste(k, "S05", "ja", "chefin");
      expect(r.code, k).toBe("42501");
      expect(verbindungFehler(r), k).toMatchObject({ gesperrt: true, text: "Nur die Geschäftsführung entscheidet über Verbindungen." });
    }
    expect((await q("select count(*)::int n from public.tagesbericht_draht_entscheidungen"))[0].n).toBe(vorher);
  });

  it("④ S06 : aucun « Ja » ; un niveau 2 forcé ne part pas", async () => {
    const s06 = await eintrag("chefin", "S06");
    expect(s06.kannJa).toBe(false);
    expect(verbindungArgs(s06, "ja")).toBeNull();
    expect((await als("chefin").entscheiden({ p_draht_id: "S06", p_entscheidung: "ja", p_stufe: 2, p_version: null })).code).toBe("22023");
    expect((await q("select count(*)::int n from public.tagesbericht_draht_entscheidungen where draht_id = 'S06'"))[0].n).toBe(0);
  });
});
