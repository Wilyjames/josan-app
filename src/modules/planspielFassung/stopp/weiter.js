// ============================================================
//  PLANSPIEL-FASSUNG · STOPP — « Wieder selbst machen lassen » : rendre UNE action que le serveur a suspendue après deux erreurs de suite (zwilling:aussetzen_1222).
//    page → app : { kanal, v: 1, art: "weiter", ruf, aktion }     aktion = l'id du catalogue ; ouvre la feuille de l'app, un humain y dit Ja
//    app → page : antwort(ruf, "offen"|"zu"|"ganz"|"nichts"|"abgelehnt", satz)
//  Même règle, même droit et même fonction que le bouton de la ville (ville-autopilot : aufstieg.js, stufeSetzen) : l'action reprend son niveau d'avant,
//  ou suit de nouveau son Bereich. Le serveur juge ; la relecture dit le résultat. PUR (les portes sont données).
// ============================================================
import { KANAL, VERSION } from "../geste/vertrag.js";
import { aufstiegModell, seitAenderung, stufeZurueck } from "../../planspiel1215/host/plan1222/ville-autopilot/aufstieg.js";
import { AUTOPILOT_LESER, stufeSetzen } from "../../planspiel1215/host/plan1222/ville-autopilot/lesen.js";
import { reglerPorten } from "../../zwillingRegler/etape7/stand.js";
const nein = (grund) => ({ ok: false, grund }), ID = /^[A-Za-z0-9_:.-]{1,120}$/;

/** Relu champ par champ. → { ok: true, wahl: { ruf, aktion } } | { ok: false, grund } */
export function weiterWahl(roh) {
  if (!roh || typeof roh !== "object" || roh.kanal !== KANAL || roh.art !== "weiter") return nein("Das ist keine Anfrage zum Weitermachen.");
  if (roh.v !== VERSION) return nein("Der Digitale Zwilling ist eine andere Fassung als die App. Bitte neu laden.");
  const ruf = typeof roh.ruf === "string" ? roh.ruf.trim().slice(0, 80) : ""; if (!ruf) return nein("Die Anfrage hat keine Kennung.");
  if (typeof roh.aktion !== "string" || !ID.test(roh.aktion)) return nein("Diese Aktion ist nicht bekannt. Nichts wurde geöffnet.");
  return { ok: true, wahl: { ruf, aktion: roh.aktion } };
}
export const weiterPorten = (profil) => ({ autonomie: () => reglerPorten().autonomieLesen(), regler: AUTOPILOT_LESER.regler, seit: AUTOPILOT_LESER.seit, setzen: (e, darf) => stufeSetzen(e, { profil: profil(), darf }) });

const oder = async (f) => { try { const r = await f(); return r == null || r.fehler ? null : r; } catch { return null; } };
/** L'état frais → { gelesen: false } | { gelesen: true, darf, titel, x } ; x = la suspension en cours (niveau d'avant : `nach`, null = suit son Bereich), null = plus suspendue. */
export async function weiterLesen(P, id, jetzt = Date.now()) {
  const [autonomie, regler, seit] = await Promise.all([oder(P.autonomie), oder(P.regler), oder(P.seit)]);
  const z = autonomie && Array.isArray(autonomie.zeilen) ? autonomie.zeilen.find((q) => q && q.id === id) : null; if (!z || (!regler && !(seit && !seit.fehlt))) return { gelesen: false };
  const A = aufstiegModell(autonomie, { seit: seitAenderung({ regler, seit }, { jetzt }) }), x = A.ausgesetzt.find((q) => q.id === id) || null;
  if (x && stufeZurueck(x) === undefined) return { gelesen: false };   // quel niveau rendre ? pas lu : on ne devine pas
  return { gelesen: true, darf: A.darf, titel: x ? x.titel : String(z.e || ""), stufe: z.stufe, x: x && { id, titel: x.titel, vorher: x.vorher, nach: stufeZurueck(x) } };
}
/** Le « Ja » : écrit une fois, puis relit toujours. → { stand: "ganz" | "nichts" | "unklar", satz } */
export async function weiterTun(P, x) {
  let r; try { r = await P.setzen({ id: x.id, stufe: x.nach, grund: "Fehler geklärt" }, true); } catch { r = null; }
  const s = await weiterLesen(P, x.id);
  if (s.gelesen && !s.x) return { stand: "ganz", satz: `${x.titel}: Der Zwilling macht es wieder selbst, Stufe ${s.stufe}.` };
  if (r && !r.ok) return { stand: "nichts", satz: `${r.text || "Nicht gespeichert."} Es ist nichts geändert.` };
  if (s.gelesen) return { stand: "nichts", satz: `${x.titel}: nicht gespeichert. Bitte versuche es noch einmal.` };
  return { stand: "unklar", satz: r ? `${x.titel}: gespeichert. Der neue Stand ist noch nicht gelesen.` : `${x.titel}: Ob es gespeichert ist, ist nicht gelesen. Bitte lies den Stand neu.` };
}
