// AUTO-GELD 14.12 HOTFIX — doublure de src/supabase.js pour la scène « Vor dem Senden prüfen » (copie de buehne-lexoffice-tab-1212) : les lignes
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
  from: (t) => { window.__fromZahl = (window.__fromZahl || 0) + 1; if (t === "kraftstoff_lexoffice_kategorien") return kette({ data: [
    { id: "0a1b2c3d-1111-4222-8333-444455556666", name: "Fahrtkosten MA", gruppe: "Reisekosten", gelesen_am: "2026-12-14T04:52:00Z" },
    { id: "5e6f7a8b-2222-4333-8444-555566667777", name: "Kraftstoff", gruppe: "Kfz-Kosten", gelesen_am: "2026-12-14T04:52:00Z" },
    { id: "9c8b7a6d-3333-4444-8555-666677778888", name: "Reparaturen Fahrzeuge", gruppe: "Kfz-Kosten", gelesen_am: "2026-12-14T04:52:00Z" }], error: null });
    return kette(t === "kraftstoff_lexoffice_belege"
    ? () => (window.__lexLangsam ? new Promise(() => {}) : { data: (window.__lexZeilen || []).map((z) => ({ ...z })), error: null }) : leer); },
  rpc: async (name, args = {}) => {
    (window.__rpc = window.__rpc || []).push({ name, args });
    const jetzt = new Date().toISOString();
    const z = (window.__lexZeilen || []).find((x) => x.beleg_id === args.p_beleg_id && (x.teil_id || null) === (args.p_teil_id || null));
    if (name === "geld_autopilot_heute") {   // incident 14.12 21:49Z : la réponse de 20261214160200 (ou celle d'avant, window.__geldAlt)
      const offen = (window.__lexZeilen || []).filter((x) => x.status === "wartet_freigabe");
      const alt = window.__geldAlt === true;
      return { data: { an: true, allein: alt, ...(alt ? {} : { lexoffice_nie_automatisch: true }), frist_stunden: 72, heute_automatisch: 0, wartet_auf_dich: 0, demnaechst: offen.length,
        liste: offen.map((x) => ({ beleg_id: x.beleg_id, teil_id: x.teil_id, voucher_nummer: x.voucher_nummer, beleg_datum: x.beleg_datum,
          freigabe_um: alt ? "2026-12-17T21:49:00Z" : null, einspruch: false })) }, error: null };
    }
    if (name === "kraftstoff_lexoffice_abgleichen") return { data: { status: "aufgerufen", offen: 1 }, error: null };
    if (name === "kraftstoff_lexoffice_erledigt" && z) { z.erledigt_am = jetzt; return { data: { status: z.status, erledigt_am: jetzt }, error: null }; }
    if (name === "kraftstoff_lexoffice_doch_senden" && z) { Object.assign(z, { status: "wartet", doch_senden: true, freigegeben_am: jetzt, naechster_versuch: jetzt }); return { data: { status: "wartet" }, error: null }; }
    if (name === "kraftstoff_lexoffice_vorschau_senden" && z) { Object.assign(z, { status: "wartet", freigegeben_am: jetzt, naechster_versuch: jetzt, vorschau: args.p_werte || null }); return { data: { status: "wartet", vorschau: args.p_werte || null }, error: null }; }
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
