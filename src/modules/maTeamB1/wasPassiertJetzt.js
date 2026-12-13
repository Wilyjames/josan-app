// ============================================================
//  J2 · 13.12.2026 (Z1, concept Zwilling ch. 6 « Terrain ») — APRÈS UN EINREICHEN : QUI TRAITE, ET LA SUITE.
//  Une phrase par envoi, sur la carte « Für dich › Gesendet » (qui dit déjà « An <Stelle> ») : qui décide (les profils
//  qui décident VRAIMENT : antragZiel(typ).entscheiden, la même règle que le bouton du bureau), et ce qui se passe
//  maintenant d'après le statut que le serveur a posé — rien n'est inventé côté client (gesendetAnsicht.schritt).
//  La Krankmeldung n'a pas de phrase (santé : hors portée du concept). Pur. Clé ma:zwilling_einfach_1213 (AUS) :
//  l'appelant (gesendetGruppen) ne la pose que clé allumée.
// ============================================================
import { antragZiel } from "../antraege/logic.js";
import { DROLE_LABEL, DROLE_ORDER } from "../../lib/roles.js";
import { schritt } from "../chat/gesendetAnsicht.js";

const norm = (s) => String(s || "").trim().toLowerCase();
const oder = (l) => (l.length <= 1 ? l[0] || "" : l.slice(0, -1).join(", ") + " oder " + l[l.length - 1]);
const rang = (d) => { const o = DROLE_ORDER.indexOf(d); return o >= 0 ? o : 100; };   // l'ordre de la maison ; l'administrateur en dernier
const KEIN_SATZ = new Set(["krank", "abwesend"]);

/** La phrase « wer bearbeitet / was passiert jetzt » d'un envoi du Mitarbeiter, ou null. */
export function wasPassiertJetzt(a) {
  if (!a || !a.typ) return null;
  const typ = norm(a.typ);
  if (KEIN_SATZ.has(typ)) return null;
  const z = antragZiel(typ);
  const bei = z.kommtAn || "";
  const wer = oder([...(z.entscheiden || [])].sort((x, y) => rang(x) - rang(y)).map((d) => DROLE_LABEL[d] || d));
  const status = norm(a.status);
  const { st } = schritt(status);
  if (st === 2) {
    if (status === "abgelehnt") return "Abgelehnt — Fragen dazu? Schreib im Team.";
    if (typ === "urlaub" && status === "genehmigt") return "Genehmigt — die Tage sind für dich frei. Nichts mehr zu tun.";
    if (typ === "tausch" && status === "umgesetzt") return "Umgesetzt — dein Plan zeigt die neue Schicht.";
    return "Abgeschlossen — für dich ist nichts mehr zu tun.";
  }
  if (status === "kollege") return `Wartet auf die Zusage deines Kollegen.${wer ? ` Danach entscheidet ${wer}.` : ""}`;
  if (status === "rueckfrage") return "Rückfrage — bitte im Team antworten. Danach geht es weiter.";
  if (st === 1) return `Wird gerade geprüft${wer || bei ? ` (${wer || bei})` : ""}. Du bekommst hier Bescheid.`;
  // la carte dit déjà « An <bei> » (gesendetGruppen) : la phrase dit qui DÉCIDE et la suite.
  return wer ? `Entscheidet: ${wer}. Du bekommst hier Bescheid.` : "Du bekommst hier Bescheid.";
}
