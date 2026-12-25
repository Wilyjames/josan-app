// EINE AUFGABE FÜR MICH (Z3, 25.12.2026). « Leg mir eine Aufgabe an: Unterlagen sortieren, bis morgen » : in die eigene Liste, wie der Knopf der Aufgaben. Clé `josan:zwilling_eins_1223`, appelé par projekt.js (QM_VOR).
// Une tâche qu'on se donne à soi-même (`quelle: "selbst"`) : aucun droit d'assigner n'est demandé, et personne d'autre ne reçoit rien.
import { txt, rufNeu, tagLesen, TAGWORT, datumZahlen, mitZitat } from "../handelnBueroHilfe.js"; import { anzeigeTag } from "../../../lib/dates.js"; import { teilen, ohneEnde, vermerkAnlegen, vermerkWeg } from "./projektHilfe.js";

const BIS = new RegExp(`[,;]?\\s*(?:bis\\s+(?:zum\\s+|am\\s+)?|fällig\\s+(?:am\\s+)?)(${TAGWORT})\\s*[.!]*$`, "iu"), MIR = /^(?:bitte\s+)?(?:leg|mach|erstell|schreib|notier|trag|setz|gib)\p{L}*\s+(?:(?:mir|für\s+mich)\s+(?:bitte\s+)?(?:eine?\s+)?(?:neue\s+)?aufgabe\b|(?:eine?\s+)?(?:neue\s+)?aufgabe\s+für\s+mich(?!\p{L}))/iu;
async function mirLesen(o) {
  const { text } = teilen(mitZitat(o.satz)), t = datumZahlen(text), m = BIS.exec(t), titel = ohneEnde(m ? t.slice(0, m.index) : t), bis = m ? tagLesen(m[1], o.jetzt) : null, bsp = "Zum Beispiel: Leg mir eine Aufgabe an: Unterlagen sortieren, bis Freitag";
  if (!titel) return { halt: `Was soll in der Aufgabe stehen? ${bsp}` }; const zeilen = [["Aufgabe", titel], ["Bis", bis ? anzeigeTag(bis) : m ? "schon vorbei" : "ohne Frist"], ["Für", "dich"]]; if (m && !bis) return { halt: "Dieser Tag ist schon vorbei.", zeilen };
  return { zeilen, schritt: { porte: "aufgabeFuerMich", args: { titel, beschreibung: "", bis, baustelle: null, profil: o.kontext.drole, ruf: rufNeu() }, text: "Die Aufgabe in deine Liste legen" } };
}
export const MIR_GESTEN = Object.freeze([{ id: "aufgabe-mir", titel: "Aufgabe für dich", auftrag: "aufgabe-zuweisen", ansichten: null, recht: ["koordination"], re: MIR, lesen: mirLesen }]);
export const mirTueren = () => ({ aufgabeFuerMich: vermerkAnlegen, aufgabeFuerMichWeg: vermerkWeg });
