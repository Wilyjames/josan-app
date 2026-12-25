// ============================================================
//  WILY MONTRE LES BOUTONS DU REGISTRE (ZWILLING-SMART-1, 24.12.2026 ; ordre du Chef, 23:08 : « chaque problème a ses boutons, un appui le règle ») — clé `zwilling:loest_alles_1224`. PUR.
//  Une réponse de Wily → { ursache, dinge } : la cause de la ville et EXACTEMENT les lignes montrées (`ding` posé par le lecteur, werkzeug.js#ding). Les boutons, leurs mots et l'appui viennent de lib/zwilling/loesen/ : les mêmes que dans « Das brennt » et sur la Lage.
//  null : pas de cause du registre, aucune ligne avec un identifiant, ou rien d'autre que « Aufgabe an … » : le bouton de loesung1224.js reste (il fait déjà la même tâche).
//  Lohn : seulement demander (heures qui manquent, Klärung) ; la Freigabe des salaires reste dans le Lohn-Monat. « Fahrt nach Planänderung » (fg-f3) garde son ordre : il enlève aussi qui n'est plus au plan.
// ============================================================
import { schalterAn } from "../../../schalterKarte.js";
import { knopfVon, loesungenFuer } from "../../../zwilling/loesen/register.js";
import { LOEST_SCHALTER, dingeRein } from "../../../zwilling/loesen/vertrag.js";

/** La question → la cause (vertrag.js#URSACHEN). */
export const FRAGE_URSACHE = Object.freeze({ "plan-f4": "zusage", "plan-f6": "person", "ln-f1": "ln", "fuel-f1": "pruefen", "fuel-f2": "beleg", "wi-f4": "zuordnung", "wi-f10": "zahlung", "wi-f11": "rechnung", "pers-f1": "nachweis", "pers-f6": "ja",
  "fz-f2": "uebernahme", "fz-f3": "termin", "fz-f4": "termin", "fz-f7": "fahrzeug", "mat-f2": "rueckgabe", "mat-f3": "material", "mat-f5": "material", "mat-f7": "bestand", "lohn-f4": "stunden", "lohn-f12": "lohn", "unt-f1": "bett", "fg-f2": "fahrt" });
/** Ein Satz über die Wirklichkeit, keine Bitte (« Ist wieder fahrbereit ») : das bestätigt, wer es gesehen hat, mit dem Finger ; ein gesprochenes « Ja » reicht nicht. */
const NUR_TIPPEN = new Set(["fahrzeug-bereit"]);
const an = () => { try { return schalterAn(LOEST_SCHALTER) === true; } catch { return false; } };

/** → null | { ursache, dinge, haupt: { id, knopf, wirkung } | null } ; `haupt` null : le premier bouton demande une valeur ou une confirmation, « Ja » ne l'appuie pas à l'aveugle. */
export function loesenFuer(id, antwort, wer) {
  const ursache = FRAGE_URSACHE[id]; if (!ursache || !wer || !wer.drole || !antwort || antwort.gemessen === false || !an()) return null;
  const dinge = dingeRein((antwort.zeilen || []).map((z) => z && z.ding).filter(Boolean)); if (!dinge.length) return null;
  let l; try { l = loesungenFuer(ursache, dinge, wer); } catch { return null; } if (!l.length || l.every((x) => x.loesung.aufgabe && !x.loesung.haupt)) return null;
  const k = knopfVon(l[0]), frei = !k.eingabe && !k.bestaetigen && !NUR_TIPPEN.has(k.id); const mehr = (antwort.zeilen || []).some((z) => z && /^… und \d+ weitere/u.test(z.text || ""));   // la liste est coupée : l'appui n'agit que sur ce qui se voit, et la question le dit
  return { ursache, dinge, ...(mehr ? { nurGezeigt: true } : {}), ...(NUR_TIPPEN.has(k.id) ? { tippen: true } : {}), haupt: frei ? { id: k.id, knopf: k.knopf, wirkung: k.wirkung } : null };
}
