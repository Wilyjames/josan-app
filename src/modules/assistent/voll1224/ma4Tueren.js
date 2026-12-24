// MA-3 (24.12.2026) — LES PORTES DES RÉPONSES (ma4.js) : la commande de la Bestätigung, le mot « ✋ ABSAGE » et sa cloche (planGesten.js), le registre des Fahrgemeinschaften, les Anträge Tausch. Tout se charge au « Ja ».
import { nein, RUECKNAHME, txt } from "../handelnBueroHilfe.js"; import { schichtText } from "./ma4.js";

/** Un message au bureau et sa cloche, comme les boutons du Plan. `ruf` est son identité : redonné (réseau coupé), il ne part pas deux fois. */
export const wortAnsBuero = (K) => async (a, art, text, vorDem = null) => {
  if (typeof K.setMsgs !== "function") return nein("kein_chat", "Der Chat ist gerade nicht bereit. Es ist nichts gesendet."); const [{ rueckmeldung }, { maMeldungSenden }, { notificationsRepository }] = await Promise.all([import("../../../lib/ehrlicheRueckmeldung.js"), import("../../notifications/maMeldung.js"), import("../../notifications/repository.js")]);
  let alt = null; const m = { id: a.ruf, maId: K.me && K.me.id, name: K.name, from: "ma", topic: a.thema || "allgemein", text, ts: new Date().toISOString(), rd: false, rm: true };
  const r = await rueckmeldung(K.setMsgs((p) => { const l = p || []; if (vorDem) alt = vorDem(l); return l.some((x) => x && x.id === m.id) ? p : [...l, m]; }), "state:msgs"); if (r && !r.ok) return nein("nicht_gesendet", "Die Nachricht ist nicht gesendet. Bitte versuch es gleich noch einmal.");
  if (alt) { try { const { absageGlockenIds } = await import("../../notifications/absageZurueck1124.js"); await notificationsRepository.zurueckziehenAlle(absageGlockenIds(alt)); } catch { /* la cloche reste : le message neuf dit le contraire */ } }
  const laut = await maMeldungSenden(notificationsRepository, art, { msgId: m.id, text, von: K.name }).catch(() => false); return { ok: true, id: m.id, ...(laut ? {} : { hinweis: "Im Chat gespeichert. Die Benachrichtigung ist nicht gesendet, ruf im Zweifel bitte an." }) };
};

export function ma4Tueren(K, tuer, finde, WEG, antwort) {
  const ich = () => ({ maId: (K.me && K.me.id) || null, name: K.name });
  const wort = wortAnsBuero(K);
  const absage = async (a) => { const x = finde(a); if (!x) return WEG; return wort(a, "absage", `✋ ABSAGE · ${schichtText(x)}: ${a.grund}`); };
  /** Aussi le retour d'une Absage (widerruf1224/ma.js) : même message, nouvelle identité. */
  const doch = async (a) => {
    const x = finde(a); if (!x) return WEG; const [{ DOCH_KOPF, absageOffen }, { dateLabel, dayDate }] = await Promise.all([import("../../maHeute/tagesStand.js"), import("../../../lib/dates.js")]);
    return wort(a.ergebnis || a.grund ? { ...a, ruf: `${a.ruf}-doch` } : a, "doch", `${DOCH_KOPF}${schichtText(x)}: Ich kann doch kommen.`, (msgs) => absageOffen({ msgs, maId: K.me && K.me.id, baustelle: x.e.baustelle, tagText: dateLabel(dayDate(x.week.monday, x.e.tag)) }));
  };
  const fahrt = (tun) => async (a) => {
    const [{ fahrgemeinschaftenRepository: R, fgProblemRepository: P }, { queryClient }, { wartetInSchlange }] = await Promise.all([import("../../fahrgemeinschaft/repository.js"), import("../../../data/queryClient.js"), import("../../../lib/ehrlicheRueckmeldung.js")]);
    try { await tun(a, R, P); } catch (e) { return nein("nicht_gesendet", `${txt(e && e.message).replace(/[.\s]+$/u, "") || "Die Antwort ist nicht gespeichert"}. Es ist nichts gesendet.`); }
    await queryClient.invalidateQueries({ queryKey: ["fahrgemeinschaft"] }).catch(() => {}); return { ok: true, ...(wartetInSchlange("state:fahrgemeinschaften") || wartetInSchlange("state:fahrgemeinschaft_probleme") ? { hinweis: "Kein Netz. Deine Antwort liegt auf dem Telefon und geht von allein raus." } : {}) };
  };
  const tausch = async (a) => {
    const [{ sonstigeAntraegeRepository: R }, { queryClient }] = await Promise.all([import("../../antraege/repository.js"), import("../../../data/queryClient.js")]);
    try { await R.tauschKollegeAntwort({ id: a.id, mitarbeiterId: K.me && K.me.id, antwort: a.ja ? "ja" : "nein", grund: a.grund || null }); } catch (e) { return nein("nicht_gesendet", `${txt(e && e.message).replace(/[.\s]+$/u, "") || "Die Antwort ist nicht gespeichert"}. Es ist nichts gesendet.`); }
    await queryClient.invalidateQueries({ queryKey: ["sonstige_antraege"] }); return { ok: true };
  };
  return {
    maSchichtAblehnen: tuer((a) => antwort(a, "abgelehnt", a.grund)), maSchichtNochUnsicher: tuer((a) => antwort(a, "pendeln")), maAbsage: tuer(absage), maDochKommen: tuer(doch), maTauschAntwort: tuer(tausch),
    maMitfahrtJa: tuer(fahrt((a, R) => R.empfangBestaetigen(a.fgId, ich(), K.name))), maMitfahrtJaZurueck: tuer(fahrt((a, R) => R.empfangZurueckziehen(a.fgId, ich(), RUECKNAHME, K.name))),
    maMitfahrtNein: tuer(fahrt((a, R) => R.mitfahrtAbsagen(a.fgId, ich(), a.grund, K.name))),
    maMitfahrtProblem: tuer(fahrt(async (a, R, P) => { const { textTag } = await import("../../../lib/datumKlartext1121.js"); return P.melden({ fgId: a.fgId, typ: "sonstiges", text: `${K.name} (${a.baustelle} ${textTag(a.datum)}): ${a.grund}` }, K.name); })),
  };
}
