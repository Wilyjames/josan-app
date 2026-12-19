// ============================================================
//  CORRIGÉ (fenêtre DOSSIER, 19.12, patchs C2-PATCHS-SQL 04-05 → 20261218595300/595400) : PREUVE B1 et B2 en `it`.
//  C2-RELECTURE-C1-POSE-L (lot F39, compte 2, 19.12.2026) — BANCS DE PREUVE des bugs trouvés en relisant la pose l
//  (origin/reprise/pose-1217-l, d454b85b13 → 975579de5c). Arbre ENTIER des migrations sous PGlite (m2-s-droits/_welt.js,
//  droits de production). Données INVENTÉES. Aucun fichier relu n'est modifié : ces bancs PROUVENT, le compte 1 corrige.
//  Chaque preuve est marquée `it.fails` : la suite reste verte tant que le bug est là ; le jour du correctif, `it.fails`
//  devient rouge et il faut l'écrire `it(...)` (la version rouge, donnée dans docs/plan-1217/audit/RELECTURE-C1-POSE-L.md).
//   B1 · 20261218200000_v2_ueberwachung l.152-164 : zwilling_ueberwachung_stand() part des FAITS (left join vers le pouls) :
//        un groupe mesuré qui n'a (encore) aucun fait — le pouls est pourtant écrit « même sans fait » (l.112-116) —
//        n'apparaît jamais dans la lecture ; la Geschäftsführung ne voit ni qu'il tourne, ni « Nicht überwacht seit … ».
//   B2 · 20261218170000_v2_signal_marken l.44-60 : la date de chaque marque (gelesen_am, …) est celle que le CLIENT envoie :
//        une marque datée de l'an 2000 ou de 2099 est acceptée telle quelle ; seule geaendert_am est posée par la base.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";

const J = (x) => JSON.stringify(x);
const CLE = "concept:v2_ueberwachung_1218";
const ZUSTAND = "zwilling:ein_zustand_1213";
const D = "dossier:schicht:schicht|kw51-2026|0|9";
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
/** Une requête au nom d'un compte ; rend les lignes, ou le code d'erreur. */
const als = async (k, sql, p = []) => {
  await db.exec("begin");
  try {
    await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[k].sub, role: "authenticated" })]);
    await db.exec("set local role authenticated");
    const r = await q(sql, p); await db.exec("commit"); return r;
  } catch (e) { await db.exec("rollback"); return `${e.code}`; }
};
const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);

beforeAll(async () => {
  db = await weltAufbauen();
  await schalter({ [ZUSTAND]: "an", "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", [CLE]: "an" });
}, 600_000);
afterAll(async () => { if (db) await db.close(); });

describe("B1 · zwilling_ueberwachung_stand : un groupe mesuré sans fait est invisible", () => {
  it("témoin : le pouls du groupe vide EST écrit (la migration le promet l.112-116)", async () => {
    const r = await als("chefin", "select public.zwilling_fakten_melden('kompass', array['c2_leer'], '[]'::jsonb) r");
    expect(r[0].r).toMatchObject({ neu: 0, geschlossen: 0 });
    expect(await q("select quelle, herkunft from public.zwilling_melde_puls where herkunft = 'c2_leer'")).toEqual([{ quelle: "kompass", herkunft: "c2_leer" }]);
  });
  it("PREUVE B1 : la lecture de la Geschäftsführung liste ce groupe (attendu) — elle ne le liste pas (bug)", async () => {
    const r = await als("chefin", "select public.zwilling_ueberwachung_stand() r");
    const g = r[0].r.quellen.find((x) => x.quelle === "kompass" && x.herkunft === "c2_leer");
    expect(g).toBeTruthy();
    expect(g.zuletzt).toBeTruthy();
    expect(g).toMatchObject({ offen: 0, nicht_mehr_gemeldet: 0, geschlossen: 0 });
  });
});

describe("B2 · v2_signal_marken : la date d'une marque est celle du client", () => {
  it("témoin : la marque se pose, qui/quand de la ligne par la base", async () => {
    const r = await als("einsatzleiter", "insert into public.v2_signal_marken (dossier_id, profil, gelesen_am, ausgefuehrt_am) values ($1, 'einsatzleiter', '2000-01-01T00:00:00Z', '2099-12-31T00:00:00Z') returning profil, geaendert_von", [D]);
    expect(r).toEqual([{ profil: "einsatzleiter", geaendert_von: KONTEN.einsatzleiter.sub }]);
  });
  it("PREUVE B2 : aucune marque n'est datée hors de « maintenant » (attendu) — 2000 et 2099 sont gardés (bug)", async () => {
    const r = await q(`select gelesen_am > now() - interval '1 hour' as g_ok, ausgefuehrt_am <= now() + interval '1 minute' as a_ok
                         from public.v2_signal_marken where dossier_id = $1 and profil = 'einsatzleiter'`, [D]);
    expect(r).toEqual([{ g_ok: true, a_ok: true }]);
  });
});
