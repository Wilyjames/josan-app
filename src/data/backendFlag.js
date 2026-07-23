// ============================================================
//  Levier central de bascule LECTURE (24.07) — qui lit quoi :
//    1. localStorage `v2:read_from` — surcharge LOCALE de recette
//       (prioritaire, ne concerne que CE navigateur) ;
//    2. app_config `read_from` = { domaine: 'kv'|'tables' } — la
//       décision d'ÉQUIPE, modifiable depuis System-Health sans
//       redéploiement (policy config.write), rollback instantané ;
//    3. défaut : 'kv'.
//  Cache mémoire best-effort, rafraîchi toutes les 5 minutes —
//  un rollback d'équipe se propage donc sans action utilisateur.
// ============================================================
import { DEMO } from "../lib/storage.js";

let konfig = null;
let geladen = false;

async function sb() {
  const m = await import("../supabase.js");
  return m.supabase;
}

function ladeKonfig() {
  if (geladen || DEMO || typeof window === "undefined" || !window.storage) return;
  geladen = true;
  const lesen = async () => {
    try {
      const supabase = await sb();
      const { data } = await supabase.from("app_config")
        .select("value").eq("key", "read_from").maybeSingle();
      konfig = (data && data.value) || null;
    } catch { /* app_config indisponible : on reste sur 'kv' */ }
  };
  lesen();
  try { setInterval(lesen, 5 * 60 * 1000); } catch { /* hors navigateur */ }
}

/** Backend de LECTURE d'un domaine : 'tables' ou 'kv'. */
export function backendFuer(domain) {
  try {
    const v = typeof localStorage !== "undefined" ? localStorage.getItem("v2:read_from") : null;
    if (v === "tables" || v === "kv") return v;
  } catch { /* localStorage indisponible */ }
  ladeKonfig();
  return konfig && konfig[domain] === "tables" ? "tables" : "kv";
}

/** System-Health : carte actuelle (lecture fraîche, pas le cache). */
export async function leseReadFrom() {
  const supabase = await sb();
  const { data, error } = await supabase.from("app_config")
    .select("value").eq("key", "read_from").maybeSingle();
  if (error) throw new Error("app_config: " + error.message);
  return (data && data.value) || {};
}

/** System-Health : écrit la carte d'équipe (RLS config.write = Admin/GF). */
export async function schreibeReadFrom(map) {
  const supabase = await sb();
  const { error } = await supabase.from("app_config")
    .upsert({ key: "read_from", value: map }, { onConflict: "key" });
  if (error) throw new Error("app_config (schreiben): " + error.message);
  konfig = map; // effet immédiat sur CE navigateur
  return map;
}
