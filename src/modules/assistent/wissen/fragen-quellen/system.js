// JOSAN · sources des questions SYSTEM (S1-FRAGEN) : les mêmes mesures que la Diagnose et les mêmes droits serveur (un refus rend null). Lecture seule.
export const QUELLEN = {
  async sysStand(ctx) {
    const [L, { getFehler }, S, { kanalZustand }, C] = await Promise.all([import("../../../diagnose/logic.js"), import("../../../diagnose/errorLog.js"), import("../../../../lib/storage.js"), import("../../../../lib/kanalstatus.js"), import("../../../diagnose/clientFehler.js")]);
    const fehler = L.fehlerZusammenfassung(getFehler()), schlange = L.warteschlangeUebersicht({ wartend: S.ausstehendeSchreibungen(), fremd: S.ausstehendeFremdeKonten(), verworfen: S.verworfeneSchreibungen() });
    const sync = L.synchroStatus({ mode: S.modus(), demo: S.DEMO, kanal: kanalZustand("app_state_rt") });
    let server = null; if (!S.DEMO && C.darfUebersicht(ctx.drole)) try { server = (await C.uebersichtLaden()).map((z) => ({ n: z.n })); } catch { server = null; }
    return { stufe: L.schlimmsteStufe([fehler.stufe, schlange.stufe, sync.stufe]), fehler: { fehler: fehler.fehler, warnungen: fehler.warnungen, letzterTs: fehler.letzterTs }, schlange: { wartend: schlange.wartend, verworfen: schlange.verworfen }, sync: { kanalLabel: sync.kanalLabel || "" }, server };
  },
  async sysKonten() {
    const { DEMO } = await import("../../../../lib/storage.js"); if (DEMO) return null;
    const { adminAufruf } = await import("../../../../lib/adminTuer.js"); let data;   // la porte des comptes de l'app, avec son délai ; un refus du serveur = « nicht gelesen »
    try { data = await adminAufruf({ action: "list" }); } catch { return null; }
    if (!data || !Array.isArray(data.profiles)) return null;
    const FELDER = ["id", "email", "role", "drole", "droles", "aktiv", "name", "mitarbeiter_id", "last_sign_in_at"];
    return data.profiles.map((p) => Object.fromEntries(FELDER.filter((k) => p && Object.prototype.hasOwnProperty.call(p, k)).map((k) => [k, p[k]])));
  },
  /** Z0 24.12 : was die Zwilling-Steuerung zeigt, mit denselben Wörtern ; ein Refus des Servers = « nicht gelesen ». Nur gelesen. */
  async zwillingStufen() {
    const [{ steuerungLesen }, M] = await Promise.all([import("../../../zwillingNeu/steuerung/lesen.js"), import("../../../zwillingNeu/steuerung/modell.js")]), { satzVon } = await import("../../../zwillingNeu/steuerung/namen.js");
    const d = await steuerungLesen(); if (!d || d.fehler || !d.pult) return null;
    const v = M.verlaufSicht(d.verlauf, d.pult);
    return { darf: d.darf === true, bereiche: M.bereiche(d).map((b) => ({ id: b.id, name: b.name, satz: b.satz, stufe: b.zustand === "gestoppt" ? "Angehalten" : Number.isInteger(b.stufe) ? satzVon(Math.min(b.stufe, 4)) : "" })), verlauf: v && v.map((e) => ({ name: e.name, von: e.von, nach: e.nach, am: e.am, wer: e.wer, warum: e.warum || "", fuer: e.fuer, stopp: String(e.ziel || "").startsWith("stopp:"), zurueck: !!e.zurueck })) };
  },
  async sysDivergenz() {
    const { DEMO } = await import("../../../../lib/storage.js"); if (DEMO) return null;
    const { supabase } = await import("../../../../supabase.js"); // la même lecture que DiagnoseView : seulement les marques ouvertes
    const { data, error } = await supabase.from("divergenz_marken").select("id, gesetzt_am, geste, wer, grund, aufgehoben_am").is("aufgehoben_am", null).order("gesetzt_am", { ascending: true }).limit(200);
    return !error && Array.isArray(data) ? data : null;
  },
};
