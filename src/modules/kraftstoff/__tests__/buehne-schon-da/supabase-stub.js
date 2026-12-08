// M3 08.12 — doublure de src/supabase.js pour la scène « schon da » : les lignes Lexoffice viennent de window.__lexZeilen ;
// chaque rpc est notée dans window.__rpc et agit comme le serveur sur la ligne (rien ne sort de la page). DONNÉES INVENTÉES.
export const supabase = {
  from: () => ({ select: () => ({ order: () => ({ limit: async () => ({ data: (window.__lexZeilen || []).map((z) => ({ ...z })), error: null }) }) }) }),
  rpc: async (name, args = {}) => {
    (window.__rpc = window.__rpc || []).push({ name, args });
    const jetzt = new Date().toISOString();
    const z = (window.__lexZeilen || []).find((x) => x.beleg_id === args.p_beleg_id && (x.teil_id || null) === (args.p_teil_id || null));
    if (name === "kraftstoff_lexoffice_abgleichen") return { data: { status: "aufgerufen", offen: 1 }, error: null };
    if (name === "kraftstoff_lexoffice_doch_senden" && z) { Object.assign(z, { status: "wartet", doch_senden: true, freigegeben_am: jetzt, naechster_versuch: jetzt }); return { data: { status: "wartet", doch_senden: true }, error: null }; }
    if (name === "kraftstoff_lexoffice_erledigt" && z) { z.erledigt_am = jetzt; return { data: { status: z.status, erledigt_am: jetzt }, error: null }; }
    if (/freigeben/.test(name) && z) Object.assign(z, { status: "wartet", freigegeben_am: jetzt, naechster_versuch: jetzt, letzter_fehler: null });
    return { data: { status: "wartet" }, error: null };
  },
};
