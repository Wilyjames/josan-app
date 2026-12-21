// D3 (train 39, 13.11.2026, M2.s-droits37 ; v2 = option A, décision M4 ib1d) — la garde T1 de
// state:koordination vit derrière SA porte C15 e18_01 (scharf = false par défaut, comme la saat).
// Les bancs T1 la mettent scharf (« an ») ou non (« aus ») dans leur monde.
export const KOORD_GARDE_TUER = "e18_01";
export async function koordGarde(db, wert) {
  await db.query(
    `insert into public.app_state_c15_schalter (tuer, scharf) values ($1, $2)
     on conflict (tuer) do update set scharf = excluded.scharf`,
    [KOORD_GARDE_TUER, wert === "an"]);
}
