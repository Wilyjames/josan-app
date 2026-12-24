// S2 24.12 — CE QUE WILY A FAIT : la porte de l'onglet « Aufträge » (écran neuf de Wily, MAQUETTE). Elle lit le livre des ordres, dit ce qui se défait
// encore, et le défait par les MÊMES portes que le bouton de la carte. Elle n'affiche rien et ne décide rien.
import { auftraegeLesen, STAND } from "../../lib/assistent/auftraege.js"; import { rueckgaengigPlan, rueckgaengigAusfuehren, gefallenerSchritt } from "../../lib/assistent/auftragLauf.js"; import { laufFinden } from "../../lib/assistent/laufSpeicher1224.js";
import { geraeteSpeicher } from "../smart/speicher.js"; import { mitBueroTueren } from "./handelnBuero.js"; import { mitKontoTueren, gegenAuftrag } from "./handelnKonto.js"; import { mitVollTueren } from "./vollHandelnTueren.js";
import { ENTWURF_PRAEFIX } from "./handeln.js"; import { ausstehendeSchreibungen } from "../../lib/storage.js";

const txt = (v) => (v == null ? "" : String(v)).trim();
export const WILY_STAND = Object.freeze({ [STAND.OFFEN]: "Wartet auf dein Ja", [STAND.ERLEDIGT]: "Ausgeführt", [STAND.VERWORFEN]: "Verworfen", [STAND.GESCHEITERT]: "Nicht ausgeführt", zurueck: "Zurückgenommen" });

/** Un « Ja » laisse deux lignes au livre : le brouillon soldé, et l'ordre exécuté (même titre, même phrase, pas plus tôt). Une seule se montre : l'ordre, lui
 *  sait se défaire. Un brouillon sans son ordre reste : il est seul à le dire. */
const schonAlsAuftrag = (l) => (a) => txt(a.titel).startsWith(ENTWURF_PRAEFIX) && [STAND.ERLEDIGT, STAND.GESCHEITERT].includes(txt(a.stand))
  && l.some((b) => b && b !== a && txt(b.person) === txt(a.person) && txt(b.titel) === txt(a.titel).slice(ENTWURF_PRAEFIX.length) && txt(b.frage) === txt(a.frage) && txt(b.zeit) >= txt(a.zeit));

/** Les ordres, le plus récent d'abord ; `null` : le livre n'est pas lu (à dire, jamais « aucun »). Une ligne :
 *  `{ id, titel, frage, zeit, stand, standText, grund, zurueck: [phrases de ce que le retour ferait] }` ; `zurueck` vide : rien à défaire d'ici. */
export function wilyAuftraege({ person, speicher = geraeteSpeicher() } = {}) {
  const l = auftraegeLesen(speicher); if (!Array.isArray(l)) return null; const name = txt(person && typeof person === "object" ? person.name : person), doppelt = schonAlsAuftrag(l);
  return l.filter((a) => a && txt(a.person) === name && !doppelt(a)).map((a) => { const g = laufFinden(a.id, name), weg = a.zurueck === true || !!(g && g.zurueck), stand = weg ? "zurueck" : txt(a.stand);
    return { id: a.id, titel: txt(a.titel).startsWith(ENTWURF_PRAEFIX) ? txt(a.titel).slice(ENTWURF_PRAEFIX.length) : txt(a.titel), frage: a.frage || null, zeit: a.geaendert || a.zeit, stand, standText: WILY_STAND[stand] || stand, grund: a.grund || null,
      zurueck: g && !weg ? rueckgaengigPlan(g).filter((p) => p.art === "widerruf").map((p) => p.text) : [] }; });
}

/** Défaire un ordre de l'onglet, après le « Ja » de la personne. `{ ok, text, gegen }` ; `gegen` : la seconde nouvelle à proposer quand un message est déjà parti. */
export async function wilyZurueck(id, { tueren, akteur, ausstand = ausstehendeSchreibungen, speicher = geraeteSpeicher() } = {}) {
  const g = laufFinden(id, akteur && akteur.name); if (!g) return { ok: false, text: "Dieser Auftrag lässt sich hier nicht mehr zurücknehmen. Ändere ihn dort, wo er steht.", gegen: null };
  if (g.zurueck) return { ok: false, text: "Dieser Auftrag ist schon zurückgenommen.", gegen: null };
  const lauf = { auftragId: g.id, rueckgaengig: g.rueckgaengig }, zurueck = await rueckgaengigAusfuehren(lauf, { tueren: mitBueroTueren(mitKontoTueren(mitVollTueren(tueren))), akteur, wahl: true, ausstand, speicher });
  const weg = gefallenerSchritt(zurueck.bericht);
  return { ok: zurueck.ok, text: zurueck.ok ? "Zurückgenommen." : txt(weg && weg.refus && weg.refus.text) || "Das ließ sich nicht zurücknehmen.", gegen: gegenAuftrag({ zurueck, lauf, laufId: g.id }) };
}
