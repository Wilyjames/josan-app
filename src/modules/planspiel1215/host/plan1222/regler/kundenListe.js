// PLAN 1222 · REGLER — les clients et leurs Baustellen dans les semaines lues (à part : le catalogue et kunde.js le lisent). PUR.
import { baustellenRegister } from "../../../../projekte/logic.js";

const OHNE = "— ohne Kunde —";
const txt = (v) => (v == null ? "" : String(v).replace(/\s+/g, " ").trim());
/** Les clients et leurs Baustellen dans les semaines lues (toutes les graphies d'une Baustelle) ; null : pas lu. */
export function kundenListe(quellen = {}) {
  const weeks = quellen.leitstand && quellen.leitstand.weeks;
  if (!Array.isArray(weeks)) return null;
  return baustellenRegister({ weeks }).filter((g) => g.kunde && g.kunde !== OHNE)
    .map((g) => ({ kunde: g.kunde, baustellen: [...new Set(g.eintraege.flatMap((b) => b.namen).map(txt).filter((n) => n && n !== "—"))].sort((a, b) => a.localeCompare(b, "de")) }))
    .filter((k) => k.baustellen.length).sort((a, b) => a.kunde.localeCompare(b.kunde, "de"));
}
