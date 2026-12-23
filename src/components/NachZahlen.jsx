// C2-VITESSE · 23.12.2026 — perf:app_tempo_1223 : les enfants se montent après les chiffres de la Lage (src/lib/appTempo1223.js).
// AUS, ou chiffres déjà montrés dans cette session : les enfants, tels quels. Aucun nœud de plus dans la page, ni avant ni après.
import { useNachZahlen } from "../hooks/useNachZahlen.js";

export default function NachZahlen({ children, an = true }) {
  return useNachZahlen(an) ? children : null;
}
