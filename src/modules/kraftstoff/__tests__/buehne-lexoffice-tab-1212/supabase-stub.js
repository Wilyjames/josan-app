// M3 12.12 — doublure de src/supabase.js pour la scène « onglet Lexoffice » (kraftstoff:lexoffice_tab_1212) : les lignes
// Lexoffice viennent de window.__lexZeilen ; chaque rpc est notée dans window.__rpc et agit comme le serveur sur la ligne ;
// toute autre lecture rend une liste vide. Rien ne sort de la page (aucun appel Lexoffice / Lexware). DONNÉES INVENTÉES.
const leer = { data: [], error: null };
function kette(ergebnis) {
  const p = new Proxy(function () {}, {
    get(_, k) {
      if (k === "then") return (ok, nein) => Promise.resolve(typeof ergebnis === "function" ? ergebnis() : ergebnis).then(ok, nein);
      return () => p;
    },
    apply() { return p; },
  });
  return p;
}
export const supabase = {
  from: (t) => { window.__fromZahl = (window.__fromZahl || 0) + 1; return kette(t === "kraftstoff_lexoffice_belege"
    ? () => (window.__lexLangsam ? new Promise(() => {}) : { data: (window.__lexZeilen || []).map((z) => ({ ...z })), error: null }) : leer); },
  rpc: async (name, args = {}) => {
    (window.__rpc = window.__rpc || []).push({ name, args });
    const jetzt = new Date().toISOString();
    const z = (window.__lexZeilen || []).find((x) => x.beleg_id === args.p_beleg_id && (x.teil_id || null) === (args.p_teil_id || null));
    if (name === "kraftstoff_lexoffice_abgleichen") return { data: { status: "aufgerufen", offen: 1 }, error: null };
    if (name === "kraftstoff_lexoffice_erledigt" && z) { z.erledigt_am = jetzt; return { data: { status: z.status, erledigt_am: jetzt }, error: null }; }
    if (name === "kraftstoff_lexoffice_doch_senden" && z) { Object.assign(z, { status: "wartet", doch_senden: true, freigegeben_am: jetzt, naechster_versuch: jetzt }); return { data: { status: "wartet" }, error: null }; }
    if (/freigeben/.test(name) && z) { Object.assign(z, { status: "wartet", freigegeben_am: jetzt, naechster_versuch: jetzt, letzter_fehler: null }); return { data: { status: "wartet" }, error: null }; }
    if (name === "kraftstoff_lexoffice_bearbeiten" && z) return { data: { bezeichnung: z.bezeichnung || null, betrag_manuell: z.betrag_manuell || null }, error: null };
    if (/^lexoffice_schluessel_status$/.test(name)) return { data: { gesetzt: true, endet_auf: "7Kq2", geaendert_am: "2026-12-02T08:00:00Z" }, error: null };
    return { data: null, error: null };
  },
  functions: { invoke: async (name, { body } = {}) => { (window.__invoke = window.__invoke || []).push({ name, body }); return { data: { schon_da: false, geprueft: true }, error: null }; } },
  storage: { from: () => kette({ data: null, error: null }) },
  channel: () => kette(leer), removeChannel: () => {},
  auth: { getSession: async () => ({ data: { session: null }, error: null }), getUser: async () => ({ data: { user: null }, error: null }), onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }) },
};
