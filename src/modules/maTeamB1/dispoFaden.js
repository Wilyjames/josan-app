// B1-r2 · M4 — le pur du fil Disposition (forme de sendDispo, App.jsx MaChat ; quittance n°303).
import { uid, clean } from "../../lib/format.js";

/** Le message que le MA envoie (forme de sendDispo, App.jsx). null si rien à envoyer. */
export function dispoNachricht({ me, name, topic = "allgemein", text, jetzt = new Date() }) {
  const t = clean(text || "");
  if (!t || !me) return null;
  return { id: uid(), maId: me.id, name, from: "ma", topic, text: t, ts: jetzt.toISOString(), rd: false, rm: true };
}
/** Les messages de la Dispo marqués lus — seulement si la lecture est quittancée. */
export function alsGelesen(msgs, maId, quittiert) {
  if (!quittiert || !maId) return msgs;
  return (msgs || []).some((m) => m.maId === maId && m.from === "dispo" && !m.rm)
    ? (msgs || []).map((m) => (m.maId === maId && m.from === "dispo" ? { ...m, rm: true } : m)) : msgs;
}

