// HF4 (16.11.2026, DIAG) — le parcours 068 « 7:30 » rejoué SOUS read_from["zahlfeld:illisible_zurueck"] = "an".
// La clé est posée dans le monde de banc (app_config), puis la page est rechargée (la carte se relit au démarrage).
import parcours from "./p068-azk-ungueltig.szenario.mjs";
export default async ({ page, db, ...rest }) => {
  await db.query(`update public.app_config set value = coalesce(value, '{}'::jsonb) || '{"zahlfeld:illisible_zurueck":"an"}'::jsonb where key = 'read_from'`);
  const karte = (await db.query("select value ->> 'zahlfeld:illisible_zurueck' v from public.app_config where key = 'read_from'")).rows[0];
  await page.reload({ waitUntil: "load" }); await page.waitForTimeout(6000);
  const e = await parcours({ page, db, ...rest });
  return { ...e, schalter: karte && karte.v };
};
