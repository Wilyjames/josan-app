// ZWILLING-SMART-4 (25.12.2026) : les System-Vorschläge du coin Aufgaben, lus hors de React pour Wily (« Übernimm den Vorschlag … als Aufgabe »). Le calcul est celui de l'écran (`vorschlaegeAus`, TodoEcke.jsx) ; ici seulement les lectures.
import { dayDate, berlinTag, isoDay } from "../../lib/dates.js";

/** { vorschlaege, fehlt } : ce qui n'est pas lu est nommé, jamais compté pour « rien ». null : sans les Aufgaben, on ne sait pas ce qui est déjà repris. */
export async function vorschlaegeLaden({ welt, kontext, jetzt, lesen = {} }) {
  const d = (welt && welt.data) || {}, heute = berlinTag(jetzt), week = (d.weeks || []).find((w) => w && w.monday && Array.from({ length: 7 }, (_, t) => isoDay(dayDate(w.monday, t))).includes(heute)) || null;
  const [{ koordinationRepository }, { verwaltungRepository }, { RS_LESEN }, { unbestaetigtZeilen }, { leseFehlerFuer }, { rechnungFehltJetzt }, { vorschlaegeAus }] = await Promise.all([import("../koordination/repository.js"), import("../verwaltung/repository.js"), import("../assistent/voll1224/rsLesen.js"), import("../assistent/handelnEmpfaenger.js"), import("../../lib/leseFehler.js"), import("../ln/rechnungFehltStand.js"), import("./components/TodoEcke.jsx")]);
  const still = (f) => f().catch(() => null); const [K, tank, vw, ln, zeilen] = await Promise.all([still(() => koordinationRepository.uebersicht({ drole: kontext.drole })), still(() => (lesen.rsKraftstoff || RS_LESEN.rsKraftstoff)()), still(() => verwaltungRepository.uebersicht()), still(() => lesen.lnStand()), week ? still(() => unbestaetigtZeilen(week)) : []]);
  if (!K || K.leseFehler) return null; const vwDa = vw && !vw.ohneWert && !leseFehlerFuer(["state:verwaltung"]) ? vw : null;
  const dokumente = ln && week ? await still(async () => (await import("../ln/useLnDokumente1225.js")).lnDokumenteLesen(kontext.drole)) : null;
  const fehlt = [[tank, "Tankanfragen"], [vwDa, "Dokumente"], [ln, "Leistungsnachweise"], [week, "Plan dieser Woche"], [zeilen, "Bestätigungen"]].filter(([x]) => !x).map(([, n]) => n);
  return { fehlt, vorschlaege: vorschlaegeAus({ lt: tank || {}, vw: vwDa || {}, ub: { zeilen }, week: ln ? week : null, lnState: ln, dokumente, mitarbeiter: (d.stammdaten || {}).mitarbeiter || [], rechnungFehlt: rechnungFehltJetzt(), drole: kontext.drole, todos: K.todos, jetzt }) };
}
