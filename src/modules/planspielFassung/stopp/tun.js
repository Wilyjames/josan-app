// PLANSPIEL-FASSUNG · STOPP — le geste, après le « Ja » : la fonction de l'app (pultPorten), puis TOUJOURS une relecture. PUR (les portes sont données).
//  C'est la relecture qui dit le résultat : une réponse perdue en route a pu écrire quand même.
import { stoppAus, stoppGrund } from "../../planspiel1215/host/pupitre/stopp.js";
import { WARUM, bereichName } from "./vertrag.js";

export const lesen = async (P) => { try { return (await P.stoppLesen()) || { fehler: true, code: "" }; } catch { return { fehler: true, code: "" }; } };
/** → { stand: "ganz" | "nichts" | "unklar", satz, roh } ; roh = la relecture, pour la page. */
export async function stoppTun(P, { bereich, tun }, grund = "") {
  const name = bereichName(bereich), soll = tun === "stopp", fertig = soll ? "gestoppt" : "wieder gestartet, genau wie vorher";
  let r; try { r = await (soll ? P.stoppSetzen : P.stoppAufheben)({ bereich, grund: stoppGrund(tun, name, grund) }); } catch { r = null; }
  const roh = await lesen(P), s = stoppAus(roh), weist = r && r.fehler && WARUM[r.code];
  if (s.gelesen && s.gestoppt.has(bereich) === soll) return { stand: "ganz", satz: r && r.neu === false ? `${name}: war schon ${soll ? "gestoppt" : "in Betrieb"}.` : `${name}: ${fertig}.`, roh };
  if (weist) return { stand: "nichts", satz: `${weist} Es ist nichts geändert.`, roh };
  if (s.gelesen) return { stand: "nichts", satz: `${name}: nicht gespeichert. Bitte versuche es noch einmal.`, roh };
  return { stand: "unklar", satz: r && !r.fehler ? `${name}: gespeichert. Der neue Stand ist noch nicht gelesen.` : `${name}: Ob es gespeichert ist, ist nicht gelesen. Bitte lies den Stand neu.`, roh };
}
