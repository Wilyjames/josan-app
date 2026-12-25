// « FRAG WILY » IM TEAM DES BÜROS · DE QUELLE MAISON PARLE CETTE RÉPONSE ? Lu dans la question et la première phrase, par des mots qui ne désignent qu'un endroit de la ville.
//  Le premier mot de la question l'emporte ; rien de sûr : null, la ville s'ouvre sans but. Aucun nombre, aucune affirmation : seulement où la porte mène.
import { HAUS_LISTE } from "../../planspielFassung/direkt/form/hausListe.js";
const WORT = [
  ["berichte", /leistungsnachweis|\bln\b|tagesbericht/], ["kraftstoff", /tankbeleg|tankanfrage|getankt|kraftstoff/], ["unterkunft", /\bbett(en)?\b|unterkunft|unterkünfte|schläft/],
  ["fahrgemeinschaft", /fahrgemeinschaft|keine fahrt|fährt|mitfahr/], ["fuhrpark", /fahrzeug|\btüv\b|werkstatt|führerschein|kennzeichen/], ["material", /material|helm|lager\b|\bgerät/],
  ["antraege", /antrag|anträge|urlaub|krankmeldung/], ["qm", /abweichung|maßnahme|audit|arbeitsunfall|reklamation/], ["finanzen", /rechnung|umsatz|marge/], ["verwaltung", /nachweise? .*läuft|nachweise laufen|qualifikation|schulung/],
  ["kommunikation", /nachricht/], ["projekte", /projekt|nachtr[aä]g|angebot/], ["wochenplan", /schicht|einspringen|ersatz|besetzt|einsatz|bestätigt|wer fehlt|wer arbeitet|wochenplan/], ["baustelle", /baustelle/],
].filter(([h]) => HAUS_LISTE[h]);
export function zielDer(antwort) {
  if (!antwort) return null;
  for (const t of [antwort.frage, antwort.text]) {
    const s = String(t || "").toLowerCase(); let best = null;
    for (const [haus, re] of WORT) { const i = s.search(re); if (i >= 0 && (!best || i < best.i)) best = { i, haus }; }
    if (best) return { haus: best.haus };
  }
  return null;
}
