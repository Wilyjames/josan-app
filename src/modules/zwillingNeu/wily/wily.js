// ============================================================
//  ZWILLING NEU · WILY IN DEN SEITEN DES ZWILLINGS (JUMEAU-2, 24.12.2026 ; ordre du Chef, 13:19 : « le smart et le josans assistant doit être
//  également utilisé dans le zwilling »). Sur chaque page du Zwilling : poser une question sur ce qui est ouvert, donner un ordre, écrit ou parlé.
//  Rien de neuf n'est inventé : la porte est celle de la ville (planspielFassung/josan/anschluss.js `assistentOeffnen`) — le VRAI assistant s'ouvre,
//  la phrase dans son champ ; la personne la relit et touche « Fragen ». Rien n'est envoyé ni exécuté d'ici : droits, lectures (S1), ordres avec leur
//  aperçu et leur « Ja » (S2), voix (FONCTIONS-2) restent ceux de l'assistant. Le Retour du navigateur ramène à la page. PUR, sauf `zuWily`.
// ============================================================
import { assistentOeffnen, FRAGE_MAX } from "../../planspielFassung/josan/anschluss.js";
import { adresseBauen } from "../../../lib/navigation/adresse.js";
import { startFrageLegen } from "../../assistent/startFrage.js";

const s = (v) => String(v == null ? "" : v).replace(/\s+/g, " ").trim();

/** Les phrases proposées, par page. Une ligne de la page devant (`vorn`) donne la première : la question porte sur CETTE chose. Trois au plus. */
export const VORSCHLAEGE = Object.freeze({
  mein: Object.freeze(["Was ist heute am dringendsten?", "Was wartet auf mein Ja?", "Was hat der Zwilling heute getan?"]),
  ablaeufe: Object.freeze(["Welche Abläufe hängen gerade?", "Bei wem liegt der nächste Schritt?", "Was wartet auf mich?"]),
  steuerung: Object.freeze(["Was tut der Zwilling gerade von allein?", "Was wartet auf mein Ja?", "Was hat der Zwilling heute getan?"]),
});
/** Une ligne de la liste, à la forme que Wily lit (leser/zwilling.js zw-f6). */
export const sacheForm = (e) => ({ was: e.was, kurz: e.kurz || "", wo: e.wo || "", wann: e.wann || "", bis: e.bis || "", folge: e.folge || "", warumDu: e.warumDu || "", geste: e.geste || "", dringend: !!e.dringend, meins: e.meins !== false, ziel: e.ziel && e.ziel.view ? { view: e.ziel.view, ...(e.ziel.anker ? { anker: e.ziel.anker } : {}) } : null });
// La ligne sur laquelle porte la première phrase, comme la page la montrait au toucher : Wily répond sur CELLE-LÀ, même si sa propre lecture ne la nomme pas pareil. Dix minutes, en mémoire seulement.
let gezeigt = null; const GEZEIGT_MS = 600000;
export function sacheZeigen(e, jetzt = Date.now()) { gezeigt = e && s(e.was) ? { am: jetzt, sache: sacheForm(e) } : null; }
export const gezeigteSache = (jetzt = Date.now()) => (gezeigt && jetzt - gezeigt.am < GEZEIGT_MS ? gezeigt.sache : null);
export function vorschlaegeFuer(seite, vorn = null) {
  const l = [...(VORSCHLAEGE[seite] || VORSCHLAEGE.mein)], was = s(vorn && vorn.was), wo = s(vorn && vorn.wo);
  const erste = was ? `Was soll ich bei „${[was, wo && !was.includes(wo) ? wo : ""].filter(Boolean).join(", ")}“ tun?` : "";
  return (erste && erste.length <= FRAGE_MAX ? [erste, ...l] : l).slice(0, 3);
}
/** La phrase telle qu'elle part : propre, pas plus longue que ce que l'assistant accepte ; trop longue : coupée au dernier mot entier. */
export function frageText(text) {
  const t = s(text); if (t.length <= FRAGE_MAX) return t;
  const k = t.slice(0, FRAGE_MAX), i = k.lastIndexOf(" ");
  return (i > FRAGE_MAX / 2 ? k.slice(0, i) : k).trim();
}
/** Ouvre l'assistant. Avec une phrase : elle est dans son champ. Sans : le champ vide, pour parler ou écrire là-bas. → true si l'assistant s'est ouvert. */
export function zuWily(text = "", fenster = typeof window === "undefined" ? null : window, oeffnen = assistentOeffnen) {
  if (!fenster) return false;
  const t = frageText(text); if (t) return oeffnen(t, fenster) === true;
  startFrageLegen("");   // « Sprechen » : le champ vide, jamais une phrase restée d'un essai d'avant
  try { fenster.history.pushState(fenster.history.state, "", adresseBauen({ view: "assistent" })); fenster.dispatchEvent(new fenster.PopStateEvent("popstate", { state: null })); return true; } catch { return false; }
}
