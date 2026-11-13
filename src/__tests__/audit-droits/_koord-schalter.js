// D3 (train 39, 13.11.2026, M2.s-droits37) — la garde T1 de state:koordination vit sous la clé
// read_from["koordination:aufgaben_garde"] (AUS par défaut). Les bancs T1 la posent « an » dans leur monde.
export const KOORD_GARDE_SCHALTER = "koordination:aufgaben_garde";
export async function koordGarde(db, wert) {
  await db.query(
    `insert into public.app_config (key, value) values ('read_from', jsonb_build_object($1::text, $2::text))
     on conflict (key) do update set value = coalesce(public.app_config.value, '{}'::jsonb) || jsonb_build_object($1::text, $2::text)`,
    [KOORD_GARDE_SCHALTER, wert]);
}
