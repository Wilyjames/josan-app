// A4 (24.12.2026) — LE BELEG VU AVANT D'ÊTRE DÉCIDÉ, AUSSI PAR WILY. L'écran n'ouvre ses boutons qu'une fois chaque pièce ouverte (LeitstandBelege.jsx) ; ici la même garde :
//  l'aperçu de la maison (DateiVorschau) s'ouvre par-dessus la conversation, pièce après pièce, puis la question est posée. Rien n'est écrit.
import { createRoot } from "react-dom/client";
import DateiVorschau from "../../components/DateiVorschau.jsx";
import { getFileStand } from "../../lib/files.js";
import { pruefStandLesen, pruefStandMerken } from "./belegZuschnitt.js";
import { frage } from "../../lib/frage.js";

export const dateienVon = (b) => (b && Array.isArray(b.dateien) && b.dateien.length ? b.dateien : [b && b.dateiId]).filter(Boolean).map(String);
/** Les pièces de ce Beleg pas encore ouvertes sur ce poste (la même mémoire que la carte de l'écran). */
export const ungesehen = (b) => { const da = new Set(pruefStandLesen(b && b.id).gesehen); return dateienVon(b).filter((id) => !da.has(id)); };

/** L'aperçu, et la promesse de sa fermeture. */
function zeigen(file, name) {
  return new Promise((fertig) => {
    const ort = document.createElement("div"); ort.dataset.anker = "kraftstoff.beleg-ansehen"; document.body.appendChild(ort); const w = createRoot(ort);
    const zu = () => { setTimeout(() => { try { w.unmount(); } catch { /* déjà parti */ } ort.remove(); }, 0); fertig(); };
    w.render(<DateiVorschau file={file} name={name} onClose={zu} />);
  });
}

export const NICHT_LESBAR = "Die Datei des Belegs ist gerade nicht lesbar. Es wird nichts geändert. Bitte später noch einmal.";
/** Montre ce qui n'a pas été vu, puis demande. { ok } · { ok:false, code, text }. `frag` : { titel, text, details, okLabel, gefahr }. */
export async function belegAnsehen({ beleg, name, frag }, { lesen = getFileStand, zeig = zeigen, fragen = frage } = {}) {
  const neu = ungesehen(beleg); let weg = 0;
  for (const [i, id] of neu.entries()) {
    const r = (await lesen(id)) || {}; if (r.stand === "nicht_lesbar") return { ok: false, code: "nicht_lesbar", text: NICHT_LESBAR };
    if (r.datei) await zeig(r.datei, neu.length > 1 ? `${name} (${i + 1} von ${neu.length})` : name); else weg += 1;   // la pièce n'existe plus : comme à l'écran, la décision reste possible, et elle le dit
    const s = pruefStandLesen(beleg.id); pruefStandMerken(beleg.id, { ...s, gesehen: [...s.gesehen, id] });
  }
  if (!frag) return { ok: true };
  const ja = await fragen({ ...frag, details: [weg ? "Eine Datei dieses Belegs gibt es nicht mehr." : "", frag.details || ""].filter(Boolean).join(" ") });
  return ja ? { ok: true } : { ok: false, code: "nicht_bestaetigt", text: "Nicht bestätigt. Der Beleg bleibt, wie er ist." };
}
