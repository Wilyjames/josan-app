// LAUF 4 · ma-erreichbarkeit — la dernière cloche D4 d'une personne, en toutes lettres (liste de l'écran WhatsApp).
import { tt } from "../../../i18n.js";
import { erinnerungText } from "../erinnerungenWoche.js";

export default function ErinnerungVermerk({ eintrag = null }) {
  const t = erinnerungText(eintrag, tt);
  if (!t) return null;
  return <span className="wax-erinnerung fns" data-testid="erinnerung-vermerk" style={{ display: "block", fontSize: "var(--fs-xs)", opacity: 0.8 }}>🔔 {t}</span>;
}
