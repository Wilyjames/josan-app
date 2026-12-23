// Une seule réponse change ailleurs (state:conf2) : le cas le plus fréquent de la journée. Monde inventé seulement.
export const tabellen = ["app_state#state:conf2", "app_state#state:notifv2"];
export default async (db, { L, K }) => {
  const v = (await db.query("select value from public.app_state where key = 'state:conf2'")).rows[0].value, c = typeof v === "string" ? JSON.parse(v) : v, { tagFuerMontag } = await L("/src/modules/zwillingRegler/stundenKetteLaden.js"), tag = tagFuerMontag(K.montag);
  const [k, e] = Object.entries(c).findLast(([n, x]) => n.startsWith(tag + "_") && Object.values(x.schichten || {}).some((s) => s.st === "bestaetigt")), s = Object.keys(e.schichten).findLast((x) => e.schichten[x].st === "bestaetigt");
  c[k] = { ...e, schichten: { ...e.schichten, [s]: { st: "abgelehnt", ts: new Date().toISOString(), quelle: "app", grund: "Probe" } } };
  await db.query("update public.app_state set value = $1, version = version + 1 where key = 'state:conf2'", [JSON.stringify(c)]); return "eine Absage";
};
