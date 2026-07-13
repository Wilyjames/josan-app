// Client Supabase + "mode Team" + temps réel.
// L'app stocke ses données dans app_state (clé -> valeur), centralisé et partagé.
import { createClient } from "@supabase/supabase-js";

// Valeurs par défaut = clé PUBLIABLE Supabase (conçue pour être exposée côté
// navigateur ; les données sont protégées par les règles RLS). Elles servent
// de repli quand l'hébergeur ne fournit pas les variables d'environnement,
// pour que le déploiement fonctionne sans configuration supplémentaire.
const url = import.meta.env.VITE_SUPABASE_URL || "https://uvtruhrykxkvjutbzkup.supabase.co";
const key = import.meta.env.VITE_SUPABASE_KEY || "sb_publishable_rNpfDvgme61xLb1KDhi6UQ_dastRMte";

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
        () => {
          try {
            onChange();
          } catch (e) {}
        }
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  },
};

console.log("✅ Supabase — Mode Team + Temps réel aktiv");
