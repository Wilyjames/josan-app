// NUIT 21.11.2026 — le GESTE du bouton « Zurücknehmen » du fil d'un Tankbeleg (components/ChatZuruecknehmenKnopf.jsx),
// hors du rendu pour que le banc le joue sans navigateur : la question de la maison (motif Pflicht), la porte, le toast.
import { tt } from "../../i18n.js";
import { frage } from "../../lib/frage.js";

/** Rend true si le message est retiré, false si la personne annule ou si la porte refuse (son mot dans le toast). */
export async function chatZuruecknehmenKlick({ nachricht, von, name, chatZuruecknehmen, toast }) {
  const a = await frage({
    titel: tt("Nachricht zurücknehmen — Grund ist Pflicht"),
    text: tt("Im Faden steht danach „Nachricht zurückgenommen“. Das geht nur in den ersten 30 Minuten."),
    eingabe: { label: tt("Grund (Pflicht)"), pflicht: true, mehrzeilig: true },
    okLabel: tt("Zurücknehmen"),
  });
  if (!a || !a.ok) return false;
  try {
    await chatZuruecknehmen({ id: nachricht.id, von, name, grund: (a.text || "").trim() });
    toast && toast(tt("Nachricht zurückgenommen"));
    return true;
  } catch (e) {
    toast && toast(tt((e && e.message) || "Zurücknehmen fehlgeschlagen"), "err");
    return false;
  }
}
