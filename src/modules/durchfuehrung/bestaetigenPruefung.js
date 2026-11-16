// ============================================================
//  04.11.2026 · BUSINESS-AUDIT G2 · AUD-D07-G2-007 — « SITUATION BESTÄTIGEN »
//  NE SE DONNE PAS À L'AVEUGLE.
//
//  Mesuré (staging, 03:13 pour une Schicht de 07:00) : un clic suffisait à
//  écrire « VOM EINSATZLEITER BESTÄTIGT » sur une Schicht pas encore
//  commencée, avec une personne « noch nicht geprüft » et une autre « vor
//  Ort » malgré une AU genehmigt. Le contrôle des lacunes (S63, `luecken`)
//  n'était appelé que pour « abschließen ».
//
//  La règle, pure :
//   · avant le début planifié (heure de Berlin) : refus — il n'y a encore
//     rien à constater ;
//   · après : la boîte NOMME qui n'est pas encore contrôlé et qui est
//     présent malgré une absence accordée ; l'Einsatzleitung décide en
//     connaissance (on ne constate rien à sa place, S-072).
// ============================================================
import { berlinWandMs } from "../antraege/logic.js";

export const NOCH_NICHT_BEGONNEN = "Die Schicht hat noch nicht begonnen — die Situation lässt sich erst ab Schichtbeginn bestätigen.";
const PRAESENT = new Set(["vorort", "anwesend", "feierabend", "unterwegs"]);
const txt = (x) => String(x == null ? "" : x).trim();

/** Le début planifié le plus tôt du groupe, en ms (Berlin), ou null. */
export function gruppenBeginnMs(g, datumIso) {
  let best = null;
  for (const p of (g && g.personen) || []) {
    const m = /^(\d{1,2})[:.](\d{2})/.exec(txt(p && p.geplant && p.geplant.von));
    if (!m) continue;
    const ms = berlinWandMs(datumIso, +m[1], +m[2]);
    if (ms != null && (best == null || ms < best)) best = ms;
  }
  return best;
}

/**
 *  @param g         groupe de `praesenzVergleich` (personen : id, name, anwesend)
 *  @param datumIso  jour de la Schicht (AAAA-MM-JJ)
 *  @param abwesend  (p) => Antrag | null — l'absence accordée qui couvre la personne
 *  @param jetzt     ms
 *  → { fehler, ungeprueft: [name], widerspruch: [{ name, typ }] }
 */
export function bestaetigenPruefung({ g, datumIso, abwesend = () => null, jetzt = Date.now() } = {}) {
  const beginn = gruppenBeginnMs(g, datumIso);
  if (beginn != null && jetzt < beginn) return { fehler: NOCH_NICHT_BEGONNEN, ungeprueft: [], widerspruch: [] };
  const ungeprueft = [], widerspruch = [];
  for (const p of (g && g.personen) || []) {
    if (!p) continue;
    const a = abwesend(p);
    if (a && PRAESENT.has(txt(p.anwesend))) widerspruch.push({ name: p.name, typ: a.typ === "krank" ? "Krank (AU)" : "Urlaub" });
    else if (!txt(p.anwesend) && !p.nichtDurchgefuehrt && !a) ungeprueft.push(p.name);
  }
  return { fehler: "", ungeprueft, widerspruch };
}
