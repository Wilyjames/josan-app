// ============================================================
//  04.11.2026 · AUD-D08-416 (Business-Audit) — des versions datées dans le
//  futur (horloge d'appareil). La migration 20261104090100 borne la colonne
//  côté serveur et sauvegarde les lignes touchées. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";
import { vi as viHorloge, beforeAll as avantTout, afterAll as apresTout } from "vitest";
//  HORLOGE TENUE (bancs datés, A.q-waechter, 11.11.2026) : les données de ce banc sont datées de 2026 ;
//  sans horloge tenue il rougit dès le 01.01.2027 (rejeu daté). Même assertions, à date fixe.
avantTout(() => { viHorloge.useFakeTimers({ now: new Date("2026-11-11T11:00:00.000Z"), toFake: ["Date"] }); });
apresTout(() => { viHorloge.useRealTimers(); });

const MEINE = "20261104090100_audit_g3b_versionen_zeit.sql";
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const zeile = (id, ts) => q(`insert into public.dokumente_versionen (key, id, wurzel, version, erstellt_am, geaendert_am, daten_text)
  values ('state:dokumente', $1, $1, 1, $2::timestamptz, $2::timestamptz, $3)`, [id, ts, JSON.stringify({ id, erstelltAm: ts })]);

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  const alle = migrationsListe();
  expect(alle).toContain(MEINE);
  for (const f of alle.filter((x) => x < MEINE)) await spielen(db, f);
  await zeile("dok-zukunft", "2026-11-26T10:00:00Z");
  await zeile("dok-gestern", "2020-01-01T10:00:00Z");
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("AUD-D08-416 · keine Dokumentversion aus der Zukunft", () => {
  it("ROUGE avant la migration : une ligne future s'écrit telle quelle", async () => {
    await zeile("dok-zukunft-2", "2099-01-01T00:00:00Z");
    const [r] = await q("select erstellt_am > now() + interval '1 day' as futur from public.dokumente_versionen where id = 'dok-zukunft-2'");
    expect(r.futur).toBe(true);
  });
  it("la migration sauvegarde puis borne les lignes existantes ; le texte de la fiche ne change pas", async () => {
    await spielen(db, MEINE);
    await spielen(db, MEINE);   // rejouable
    const futur = await q("select id from public.dokumente_versionen where erstellt_am > now() + interval '5 minutes' or geaendert_am > now() + interval '5 minutes'");
    expect(futur).toEqual([]);
    const sic = await q("select id, erstellt_am from public.audit_g3b_versionen_zukunft_backup order by id");
    expect(sic.map((x) => x.id)).toEqual(["dok-zukunft", "dok-zukunft-2"]);
    const [t] = await q("select daten_text from public.dokumente_versionen where id = 'dok-zukunft'");
    expect(t.daten_text).toContain("2026-11-26T10:00:00Z");
    const [alt] = await q("select erstellt_am from public.dokumente_versionen where id = 'dok-gestern'");
    expect(new Date(alt.erstellt_am).toISOString()).toBe("2020-01-01T10:00:00.000Z");
  });
  it("après la migration, une écriture future est bornée à now()", async () => {
    await zeile("dok-zukunft-3", "2099-01-01T00:00:00Z");
    const [r] = await q("select erstellt_am <= now() + interval '5 minutes' as ok from public.dokumente_versionen where id = 'dok-zukunft-3'");
    expect(r.ok).toBe(true);
  });
});
