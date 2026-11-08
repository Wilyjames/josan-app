// B1-r2 · M4 — le pur du fil Disposition (forme de sendDispo, App.jsx MaChat ; quittance n°303).
import { uid, clean } from "../../lib/format.js";

/** Le message que le MA envoie (forme de sendDispo, App.jsx). null si rien à envoyer. */
export function dispoNachricht({ me, name, topic = "allgemein", text, jetzt = new Date() }) {
  const t = clean(text || "");
  if (!t || !me) return null;
  return { id: uid(), maId: me.id, name, from: "ma", topic, text: t, ts: jetzt.toISOString(), rd: false, rm: true };
}
/** B1-r4 · M-quittung (C.aud-droits mkfv) : la lecture Dispo se quittance-t-elle MAINTENANT ? Seulement si `quittiert`
 *  (maAnsichtLesequittung(viewAs) : faux en vue empruntée), un maId, et un message de la Dispo encore non lu (rm). */
export function quittungFaellig({ quittiert, maId, msgs }) {
  return !!quittiert && !!maId && (msgs || []).some((m) => m && m.maId === maId && m.from === "dispo" && !m.rm);
}
/** Les messages de la Dispo marqués lus — seulement si la lecture est quittancée. */
export function alsGelesen(msgs, maId, quittiert) {
  if (!quittiert || !maId) return msgs;
  return (msgs || []).some((m) => m.maId === maId && m.from === "dispo" && !m.rm)
    ? (msgs || []).map((m) => (m.maId === maId && m.from === "dispo" ? { ...m, rm: true } : m)) : msgs;
}


// B1-r3 · CH-03 : un Thema qui a SON Abteilung (Lohn, Kraftstoff, Material, LN — ids de CHAT_ABTEILUNGEN) ne part pas
// dans le fil Disposition : il ouvre le fil de cette Abteilung, brouillon prérempli (la cloche part avec l'envoi du fil).
// Allgemein et Problem restent à la Disposition (EINREICHEN_ZIEL : problem → disposition).
export const THEMA_ABTEILUNG = Object.freeze({ lohn: "lohn", kraftstoff: "kraftstoff", material: "material", ln: "ln" });
export const themaAbteilung = (topic) => (Object.prototype.hasOwnProperty.call(THEMA_ABTEILUNG, topic) ? THEMA_ABTEILUNG[topic] : null);
