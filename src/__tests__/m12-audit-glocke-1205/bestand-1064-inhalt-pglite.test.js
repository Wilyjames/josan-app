// ============================================================
//  M12 · audit Glocke (05.12, relance M3) — 20261205100000 : sous glocke:keine_auferstehung_1064 = "an", la cloche
//  « Mindestbestand unterschritten » retirée REVIENT si le fait revient avec un AUTRE contenu (règle n°1064 : « la ligne
//  reste retirée SAUF si le contenu a changé ») ; un renvoi identique reste retiré. Avant : jamais de retour sous 1064.
//  PGlite, toutes les migrations, droits de production. DONNÉES INVENTÉES (ids « a-* », noms « Test … »).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen } from "../droits-fuites/_basis.js";

const J = "2026-12-05T09:47:00.000Z";
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const setzen = (v) => q("insert into public.app_state (key, value) values ('state:material', $1) on conflict (key) do update set value = excluded.value", [JSON.stringify(v)]);
const schalter = (cle, wert) => db.exec(`insert into public.app_config (key, value) values ('read_from', '{"${cle}": "${wert}"}'::jsonb)
  on conflict (key) do update set value = public.app_config.value || '{"${cle}": "${wert}"}'::jsonb`);
const ticken = async () => (await q("select public.material_bestand_ticken($1::timestamptz) r", [J]))[0].r;
const kegel = async () => q("select text, zurueckgezogen_am is not null weg, gelesen_am from public.notifications where quelle_id = 'material-bestand:a-kegel' order by empfaenger_id");
const mat = (bestand) => ({ inventar: [{ id: "a-kegel", name: "Test Kegel", bestand, mindest: 8 }, { id: "a-gitter", name: "Test Gitter", bestand: 10, mindest: 5 }], bewegungen: [], verbrauch: [] });

beforeAll(async () => {
  db = await basisAufbauen();
  await q("update public.waechter_uhr set aktiv = true where id = 1");
  await schalter("material:bestand_niedrig_server_1204", "an");
  await schalter("glocke:keine_auferstehung_1064", "an");
}, 600000);
afterAll(async () => { await db?.close(); });

describe("Mindestbestand · n°1064 : retour du fait", () => {
  it("le fait revient avec un AUTRE chiffre : la cloche revient (non lue, nouveau texte) ; revient IDENTIQUE : reste retirée", async () => {
    await setzen(mat(5)); await ticken();                              // 5 < 8 : sonne
    const erst = await kegel();
    expect(erst.length).toBeGreaterThan(0);
    expect(erst.every((z) => !z.weg)).toBe(true);
    expect(erst[0].text).toContain("Bestand 5");
    await q("update public.notifications set gelesen_am = now() where quelle_id = 'material-bestand:a-kegel'");
    await setzen(mat(20)); await ticken();                             // réassort : retirée
    expect((await kegel()).every((z) => z.weg)).toBe(true);
    await setzen(mat(3)); await ticken();                              // redescend, AUTRE chiffre
    const zurueck = await kegel();
    expect(zurueck.every((z) => !z.weg), "le fait revient avec un autre contenu : la cloche revient").toBe(true);
    expect(zurueck.every((z) => z.gelesen_am === null), "non lue").toBe(true);
    expect(zurueck[0].text).toContain("Bestand 3");
    await setzen(mat(20)); await ticken();                             // retirée encore
    await setzen(mat(3)); await ticken();                              // revient IDENTIQUE (même chiffre, même texte)
    expect((await kegel()).every((z) => z.weg), "renvoi identique : n°1064 tient, la ligne reste retirée").toBe(true);
  });
});
