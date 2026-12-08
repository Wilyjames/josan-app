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
  // M3 08.12 streng : la fonction de bord (action « pruefen ») — window.__pruefAntwort[beleg_id] ; noté dans window.__invoke
  functions: { invoke: async (name, { body } = {}) => {
    (window.__invoke = window.__invoke || []).push({ name, body });
    const e = (window.__pruefAntwort || {})[body && body.beleg_id];
    const a = e && (e.vorab || e.freigabe) ? (body.vorab ? e.vorab : e.freigabe) : e;   // { vorab, freigabe } : la réponse selon le moment
    if (a && a.status) return { data: null, error: Object.assign(new Error("non-2xx"), { context: new Response("{}", { status: a.status }) }) };
    if (a && a.data && a.data.schon_da) {
      const z = (window.__lexZeilen || []).find((x) => x.beleg_id === body.beleg_id);
      if (z) Object.assign(z, { status: "bereits_in_lexoffice", schon_da_nummer: a.data.nummer, schon_da_datum: a.data.datum, schon_da_betrag: a.data.betrag, schon_da_anzahl: 1 });
    }
    return a || { data: null, error: new Error("unbekannt") };
  } },
};
