// Client Supabase + "mode Team" + temps réel.
// L'app stocke ses données dans app_state (clé -> valeur), centralisé et partagé.
import { createClient } from "@supabase/supabase-js";

// Configuration par variables d'environnement (Netlify : par contexte de déploiement).
// Valeurs par défaut = clé PUBLIABLE Supabase (conçue pour être exposée côté
// navigateur ; les données sont protégées par les règles RLS). Elles servent
// de repli quand l'hébergeur ne fournit pas les variables d'environnement,
// pour que le déploiement fonctionne sans configuration supplémentaire.
const envUrl = import.meta.env.VITE_SUPABASE_URL;
const envKey = import.meta.env.VITE_SUPABASE_KEY;
if (!envUrl || !envKey) {
  console.warn("Fallback Supabase intégré utilisé — configurer les variables d'environnement (VITE_SUPABASE_URL / VITE_SUPABASE_KEY)");
}
const url = envUrl || "https://uvtruhrykxkvjutbzkup.supabase.co";
const key = envKey || "sb_publishable_rNpfDvgme61xLb1KDhi6UQ_dastRMte";

export const supabase = createClient(url, key);

window.storage = {
  // Lire une clé -> { value } (chaîne) ou null
  async get(key) {
    const { data, error } = await supabase
      .from("app_state")
      .select("value")
      .eq("key", key)
      .maybeSingle();
    if (error) throw error;
    return data ? { value: data.value } : null;
  },
  // Écrire/mettre à jour une clé
  async set(key, value) {
    const { error } = await supabase
      .from("app_state")
      .upsert({ key, value, updated_at: new Date().toISOString() });
    if (error) throw error;
  },
  // Temps réel : appelle onChange() à chaque modification faite par un autre utilisateur
  subscribe(onChange) {
    const channel = supabase
      .channel("app_state_rt")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "app_state" },
        (payload) => {
          try {
            onChange({
              key: (payload && payload.new && payload.new.key)
                || (payload && payload.old && payload.old.key) || null,
              eventType: payload && payload.eventType,
            });
          } catch { /* un abonné ne doit jamais interrompre le canal temps réel */ }
        }
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  },
};

console.log("✅ Supabase — Mode Team + Temps réel aktiv");

// Temps réel v2 : abonnements aux TABLES elles-mêmes. COUPÉ par le rollback
// du 24.07 — tout est redevenu centralisé sur le KV (dont le canal temps réel
// app_state_rt ci-dessus assure déjà la synchronisation entre navigateurs).
// Se réactive avec le miroir d'écriture : localStorage v2:write_to = "tables".
try {
  const tabellenModus = (() => {
    try { return localStorage.getItem("v2:write_to") === "tables"; } catch { return false; }
  })();
  if (tabellenModus && !/[?&]dev=/.test(window.location.search)) {
    import("./data/realtimeTabellen.js")
      .then((m) => m.starteTabellenRealtime(supabase))
      .catch((e) => console.warn("[realtime v2]", e));
  }
} catch { /* environnement sans window : rien à faire */ }
