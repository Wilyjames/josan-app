// ============================================================
//  JOSAN NACH DEM JA (S2-HANDELN, 24.12.2026) — CE QUI A CHANGÉ PENDANT LA QUESTION. Clé `josan:zwilling_eins_1223` (par l'appelant).
//  La carte montre à qui et quoi ; entre la question et le oui, quelqu'un a pu répondre, tomber malade, ou recevoir la même demande d'un
//  collègue. Au Ja, Josan relit donc la même chose. Rien n'a bougé : l'ordre montré part, tel quel. Autre chose : rien ne part, la carte
//  montre le nouvel état et attend un nouveau Ja. Pas relu : rien ne part, et c'est dit.
// ============================================================
import { aufGezeigte } from "./sofort1224.js";
import { bueroLesen } from "./handelnBuero.js";
import { empfaengerLesen } from "./handelnEmpfaenger.js"; import { zusammenLesen } from "./zusammen1224.js";

export const GEAENDERT = Object.freeze({ art: "geaendert", stand: "offen", text: "Seit deiner Frage hat sich etwas geändert. Es ist noch nichts ausgeführt: bitte lies die Karte noch einmal." });
export const NICHT_NEU_GELESEN = Object.freeze({ code: "nicht_gelesen", text: "Vor dem Ausführen liest Wily alles noch einmal. Das hat gerade nicht geklappt: es ist nichts ausgeführt. Bitte sag gleich noch einmal Ja." });
/** S5 25.12 : `neueId` : le numéro d'une fiche qui naît est tiré à chaque lecture (« Neue Person aufnehmen » redemandait « Ja » sans fin). */
/** Les numéros tirés à chaque lecture (`ruf`, la clé d'une cloche) ne disent rien du contenu. */
const ZUFALL = /(lauf|josan)-\d{10,}-[a-z0-9]+/g;
const bild = (b) => JSON.stringify([((b && b.auftrag && b.auftrag.schritte) || []).map((s) => [s.porte, s.args && s.args.neueId ? { ...s.args, id: "" } : s.args, s.text]), b && b.blockiert ? 1 : 0]).replace(ZUFALL, "#");
const UNGELESEN = /nicht (?:vollständig |ganz )?(?:gelesen|geladen|geprüft)/iu;

/** `null` = rien n'a changé, l'ordre part. Sinon { befehl } (la carte neuve) ou { refus }. */
export async function vorJaNeuLesen(befehl, o = {}, { buero = bueroLesen, gruppe = empfaengerLesen } = {}) {
  if (!befehl || !(befehl.buero || befehl.gruppe || befehl.zusammen) || /:vorbereitet$/.test(String((befehl.auftrag && befehl.auftrag.id) || ""))) return null;
  let neu; try { neu = await (befehl.zusammen ? zusammenLesen(befehl, o) : befehl.buero ? buero(befehl, o) : gruppe(befehl, o)); } catch { return { refus: NICHT_NEU_GELESEN }; }
  if (!neu) return { refus: NICHT_NEU_GELESEN };
  if (befehl.nurGezeigt) neu = aufGezeigte(befehl.nurGezeigt, neu, o.welt);   // un rappel réduit aux personnes montrées se relit réduit
  if (bild(neu) === bild(befehl)) return null;
  if (neu.blockiert && (neu.pruefungen || []).some((p) => p && p.stand === "verweigert" && UNGELESEN.test(p.text || ""))) return { refus: NICHT_NEU_GELESEN };
  return { befehl: { ...neu, pruefungen: [GEAENDERT, ...(neu.pruefungen || []).filter((p) => p && p.art !== GEAENDERT.art)] } };
}
