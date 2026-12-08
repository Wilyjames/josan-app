// M3 08.12 — doublure de src/supabase.js pour la scène du Zuschnitt : les lignes Lexoffice viennent de window.__lexZeilen,
// chaque rpc est notée dans window.__rpc (rien ne sort de la page). DONNÉES INVENTÉES.
export const supabase = {
  from: () => ({ select: () => ({ order: () => ({ limit: async () => ({ data: window.__lexZeilen || [], error: null }) }) }) }),
  rpc: async (name, args) => { (window.__rpc = window.__rpc || []).push({ name, args }); return { data: { status: "wartet" }, error: null }; },
};
