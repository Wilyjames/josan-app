// ZIEL → PLAN : le lundi d'une semaine de l'app. A part, pour que gebraucht.js et uebernehmen.js ne s'importent pas en rond (A1, 24.12.2026).
import { berlinTeile, isoWoche, istIsoTag } from "../v2/kern/index.js";

export function montagVon(w) {
  const m = w && w.monday;
  if (typeof m === "string" && istIsoTag(m)) return isoWoche(m).montag;
  if (m) { const d = new Date(m); if (!Number.isNaN(d.getTime())) return isoWoche(berlinTeile(Math.floor(d.getTime() / 60000)).tag).montag; }
  const t = String((w && w.tag) == null ? "" : w.tag).trim().slice(0, 10);
  return istIsoTag(t) ? isoWoche(t).montag : null;
}
