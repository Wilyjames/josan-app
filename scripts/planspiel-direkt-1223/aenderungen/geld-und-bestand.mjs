// Trois montants et un stock changent ailleurs : ce que les maisons Finanzen, Projekte et Fuhrpark gardaient en mémoire pour la session. Monde inventé seulement.
export const tabellen = ["app_state#state:projekte", "app_state#state:statistik", "app_state#state:finanzen"];
export default async (db) => {
  const lies = async (k) => { const z = (await db.query("select value from public.app_state where key = $1", [k])).rows[0]; return !z ? null : typeof z.value === "string" ? JSON.parse(z.value) : z.value; };
  const setz = (k, w) => db.query("insert into public.app_state (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1", [k, JSON.stringify(w)]);
  const p = (await lies("state:projekte")) || [], l = Array.isArray(p) ? p : p.projekte || []; for (const x of l) if (x && typeof x === "object") { x.budget = { ...(x.budget && typeof x.budget === "object" ? x.budget : {}), gesamt: 77700 }; x.name = `${x.name || x.id} neu`; } await setz("state:projekte", p);
  const s = (await lies("state:statistik")) || {}, ort = l.map((x) => (x && x.baustelle) || (x && Array.isArray(x.baustellen) && (x.baustellen[0]?.name || x.baustellen[0])) || null).find((x) => typeof x === "string") || null; s.eigeneKosten = [...(Array.isArray(s.eigeneKosten) ? s.eigeneKosten : []), { id: "ek-probe", datum: new Date().toISOString().slice(0, 10), titel: "Probe (erfunden)", kategorie: "sonstiges", betrag: 4321, baustelle: ort, wer: "Bank" }]; await setz("state:statistik", s);
  const f = (await lies("state:finanzen")) || {}; if (f && typeof f === "object") { for (const v of Object.values(f)) if (v && typeof v === "object") for (const r of Object.values(v)) if (r && typeof r === "object" && Number.isFinite(r.stundensatz)) r.stundensatz += 5; } await setz("state:finanzen", f);
  return `${l.length} Budgets (Kosten auf „${ort}“), eine Kostenposition, die Finanzen`;
};
