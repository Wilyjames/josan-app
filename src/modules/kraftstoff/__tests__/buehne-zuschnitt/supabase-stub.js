// M3 08.12 — doublure de src/supabase.js pour la scène du Zuschnitt : les lignes Lexoffice viennent de window.__lexZeilen,
// chaque rpc est notée dans window.__rpc (rien ne sort de la page). DONNÉES INVENTÉES.
export const supabase = {
  from: () => ({ select: () => ({ order: () => ({ limit: async () => ({ data: window.__lexZeilen || [], error: null }) }) }) }),
  rpc: async (name, args) => {
    (window.__rpc = window.__rpc || []).push({ name, args });
    // 08.12 (2e passage) : comme le serveur — la ligne libérée passe « wartet », l'heure de Freigabe posée
    const jetzt = new Date().toISOString();
    for (const z of window.__lexZeilen || [])
      if (z.beleg_id === args.p_beleg_id && (z.teil_id || null) === (args.p_teil_id || null) && /freigeben/.test(name))
        Object.assign(z, { status: "wartet", freigegeben_am: jetzt, naechster_versuch: jetzt, letzter_fehler: null });
    return { data: { status: "wartet" }, error: null };
  },
};
