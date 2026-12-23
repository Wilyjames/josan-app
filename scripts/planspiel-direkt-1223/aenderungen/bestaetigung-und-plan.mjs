// Trois changements faits « ailleurs » pendant que la page est ouverte : une réponse retirée, une personne ajoutée, une heure de début déplacée.
// Monde inventé seulement. tabellen : ce que l'hôte de la page recevrait comme sonnette.
export const tabellen = ["app_state#state:conf2", "app_state#app:stammdaten", "plan_wochen"];
export default async (db, { L, K }) => {
  const lies = async (k) => { const v = (await db.query("select value from public.app_state where key = $1", [k])).rows[0].value; return typeof v === "string" ? JSON.parse(v) : v; };
  const setz = (k, w) => db.query("update public.app_state set value = $2, version = version + 1 where key = $1", [k, JSON.stringify(w)]);
  const { tagFuerMontag } = await L("/src/modules/zwillingRegler/stundenKetteLaden.js"), tag = tagFuerMontag(K.montag), c = await lies("state:conf2");
  const [k, e] = Object.entries(c).find(([n, x]) => n.startsWith(tag + "_") && Object.values(x.schichten || {}).some((s) => s.st === "bestaetigt")), s = Object.keys(e.schichten).find((x) => e.schichten[x].st === "bestaetigt");
  c[k] = { ...e, schichten: { ...e.schichten, [s]: { st: "abgelehnt", ts: new Date().toISOString(), quelle: "app", grund: "Probe" } } }; await setz("state:conf2", c);
  const st = await lies("app:stammdaten"); st.mitarbeiter.push({ id: "pa-ma-neu", name: "Zora Zusatzprobe" }); await setz("app:stammdaten", st);
  const { planungRepository } = await L("/src/data/repositories/planung.js"), w = structuredClone(await planungRepository.readWeek(tag)), b = w.blocks.find((x) => x.days.some((d) => d && d.uhrzeit)), d = b.days.findLast((x) => x && x.uhrzeit); d.uhrzeit = "09:00-17:00"; await planungRepository.writeWeek(tag, w);
  return "eine Antwort, eine Person, eine Uhrzeit";
};
