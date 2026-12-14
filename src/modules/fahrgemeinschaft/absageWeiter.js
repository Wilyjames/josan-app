// ============================================================
//  Z1 J2 · 13.12.2026 — TABLEAU C, LIGNE 103 (6.T5), CÔTÉ MITARBEITER : « Kann nicht mitfahren recompose et
//  prévient ». La recomposition est au bureau (F5b, 2e30c9a367) ; les avis à l'équipage existent
//  (repository.mitfahrtAbsagen → meldeTeilnehmer). Ce qui manquait : LE RETOUR À L'EMPLOYÉ. Après son Absage, sa
//  carte disait « Die Einsatzleitung organisiert neu » pour toujours, même quand on l'avait déjà mis dans un autre
//  groupe ce jour-là ; et l'Absage d'un collègue restait « organisiert neu » après que le groupe était reconfirmé.
//
//  Pur. Lit seulement la liste des Fahrgemeinschaften déjà chargée par l'écran. Clé ma:zwilling_einfach_1213
//  (AUS : l'appelant garde ses mots d'avant). Aucun motif d'autrui n'est lu.
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";

const klein = (s) => String(s || "").trim().toLowerCase();
const LEBT = new Set(["Bestätigt", "Problem"]);

export function absageWeiterAn() {
  try { return schalterAn("ma:zwilling_einfach_1213") === true; } catch { return false; }
}

/** Le groupe où il roule MAINTENANT ce jour-là, après son Absage : { fg, binFahrer } ou null (pas encore). */
export function neueFahrgemeinschaft(fgListe, abgesagt, { maId = "", name = "" } = {}) {
  if (!abgesagt || !Array.isArray(fgListe)) return null;
  const ich = (p) => p && ((maId && p.maId === maId) || (klein(name) && klein(p.name) === klein(name)));
  const eigen = (m) => Object.keys(m || {}).some((k) => k === maId || k === klein(name));
  const fg = fgListe.find((f) => f && f !== abgesagt && f.id !== abgesagt.id && String(f.datum || "") === String(abgesagt.datum || "")
    && LEBT.has(f.status) && (ich(f.fahrer) || (f.mitfahrer || []).some(ich)) && !eigen(f.absagen) && !eigen(f.empfangZurueckgezogen));
  return fg ? { fg, binFahrer: !!ich(fg.fahrer) } : null;
}

/** La phrase après SON Absage : le nouveau groupe, ou null (l'appelant garde « Die Einsatzleitung organisiert neu. »). */
export function eigeneAbsageWeiterText(fgListe, abgesagt, wer) {
  const n = neueFahrgemeinschaft(fgListe, abgesagt, wer);
  if (!n) return null;
  const ab = n.fg.abfahrtZeit || n.fg.uhrzeit;
  const fahrer = (n.fg.fahrer && n.fg.fahrer.name) || "";
  const wie = n.binFahrer ? "du fährst selbst" : fahrer ? `du fährst mit ${fahrer}` : "du bist in einer neuen Fahrgemeinschaft";
  return `Neu organisiert: ${wie}${ab ? `, Abfahrt ${ab}` : ""}.`;
}

/** Après l'Absage d'un COLLÈGUE : le groupe reconfirmé dit « neu organisiert », sinon la phrase d'avant (`vorher`). */
export function kollegenAbsageWeiterText(fg, vorher = "Die Einsatzleitung organisiert neu.") {
  return fg && fg.status === "Bestätigt" ? "Gruppe neu organisiert; deine Zusage gilt weiter." : vorher;
}
