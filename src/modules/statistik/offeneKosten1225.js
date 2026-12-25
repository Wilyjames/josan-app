// Z1 · 25.12.2026 — KOSTEN, DIE NOCH NIEMAND ZUGEORDNET HAT. Eine Regel für den Schirm Kosten-Zuordnung, Smart, Wily und die Stadt.
//  Vorher zählte jeder anders : Smart ohne die Schichten einer Unterkunft und mit den Gemeinkosten, Wily und die Stadt mit den Gemeinkosten. Gemeinkosten legt das Kostenmodell nie um, da ist nichts zu entscheiden. PUR.
import { clean } from "../../lib/format.js";
import { kostenZuordnungListe } from "./logic.js";
import { unterkunftBelegungenAufloesen } from "./sammler.js";

/** Eine Position der Liste, über die noch jemand entscheiden muss. */
export const istOffeneKosten = (k) => !!k && k.status === "vorschlag" && !k.nichtUmlegen;
/** Baustelle und A-Nr., wie sie im Plan stehen : mit der A-Nr. findet der Vorschlag die Baustelle. */
export const orteAus = (einsaetze) => [...new Map((einsaetze || []).map((e) => [clean(e.baustelle), clean(e.anr)]).filter(([b]) => b && b !== "—").map(([baustelle, anr]) => [`${baustelle}|${anr}`, { baustelle, anr }])).values()];
/** Die ganze Liste, wie sie der Schirm zeigt. `st` : { alleKosten, zuordnungen, einstellungen }. */
export const kostenListe = (st, einsaetze = []) => kostenZuordnungListe({ kostenPositionen: unterkunftBelegungenAufloesen((st && st.alleKosten) || [], einsaetze), decisions: (st && st.zuordnungen) || {}, einstellungen: st && st.einstellungen, baustellen: orteAus(einsaetze) });
export const offeneKosten = (st, einsaetze = []) => kostenListe(st, einsaetze).filter(istOffeneKosten);
