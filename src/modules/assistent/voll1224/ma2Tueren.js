// JOSAN HANDELN 12b — LES PORTES DE LA SUITE (ma2.js) : le dépôt de l'écran Anträge (sonstigeAntraegeRepository), le fil Disposition du chat (`K.setMsgs`), `submit` de l'app pour une demande libre. Tout se charge au « Ja ».
import { nein, RUECKNAHME, txt } from "../handelnBueroHilfe.js";

export function ma2Tueren(K, tuer) {
  const stellen = async (typ, a) => {
    const [{ sonstigeAntraegeRepository: R }, { queryClient }] = await Promise.all([import("../../antraege/repository.js"), import("../../../data/queryClient.js")]);
    try {
      const r = await R.antragStellen({ typ, id: a.ruf, mitarbeiterId: K.me && K.me.id, name: (K.me && K.me.name) || K.name, betrag: a.betrag, grund: a.grund || "", schichtRef: a.schichtRef || null, zielMitarbeiterId: a.zielMitarbeiterId || null, dateiId: null, fname: null });
      await queryClient.invalidateQueries({ queryKey: ["sonstige_antraege"] }); return { ok: true, id: r && r.id };
    } catch (e) { return nein("nicht_gesendet", `${txt(e && e.message) || "Der Antrag ist nicht gespeichert"}. Es ist nichts gesendet.`); }
  };
  const tauschZurueck = async (a) => {
    const [{ sonstigeAntraegeRepository: R }, { queryClient }] = await Promise.all([import("../../antraege/repository.js"), import("../../../data/queryClient.js")]);
    try { await R.tauschZurueckziehen({ id: (a.ergebnis && a.ergebnis.id) || a.ruf, akteur: K.me && K.me.id, grund: RUECKNAHME }); await queryClient.invalidateQueries({ queryKey: ["sonstige_antraege"] }); return { ok: true }; }
    catch (e) { return nein("nicht_zurueck", txt(e && e.message) || "Der Tausch ist nicht zurückgezogen."); }
  };
  const nachricht = async (a) => {
    if (!K.setMsgs) return nein("kein_chat", "Der Chat ist gerade nicht bereit. Es ist nichts gesendet."); const { rueckmeldung } = await import("../../../lib/ehrlicheRueckmeldung.js");
    const m = { id: a.ruf, maId: K.me && K.me.id, name: K.name, from: "ma", topic: a.thema, text: a.text, ts: new Date().toISOString(), rd: false, rm: true };
    const r = await rueckmeldung(K.setMsgs((p) => ((p || []).some((x) => x && x.id === m.id) ? p : [...(p || []), m])), "state:msgs"); if (r && !r.ok) return nein("nicht_gesendet", "Die Nachricht ist nicht gesendet. Bitte versuch es gleich noch einmal.");
    const { maNachrichtLaeuten } = await import("../../notifications/maNachrichtGlocke.js"); await maNachrichtLaeuten(m); return { ok: true, id: m.id };   // S5 25.12. : von Hand geschrieben läutet es bei der Einsatzleitung, über Wily blieb es still
  };
  const anliegen = async (a) => {
    const id = `a${a.ruf}`, r = await K.submit("sonstige", { entwurfId: id, erstellt: new Date().toISOString(), grund: a.text, detail: a.text }); return r && r.ok ? { ok: true, id } : nein("nicht_gesendet", txt(r && r.fehler) || "Dein Anliegen ist nicht gesendet.");
  };
  return { maVorschuss: tuer((a) => stellen("vorschuss", a)), maTausch: tuer((a) => stellen("tausch", a)), maTauschZurueck: tuer(tauschZurueck), maNachricht: tuer(nachricht), maAnliegen: tuer(anliegen) };
}
