// ============================================================
//  KLÄRUNG — LES RÈGLES D'ÉCRAN, PURES (11.11.2026 · revue complète lohn,
//  M1.c-lohn2). Sorties de KlaerungTab.jsx pour que le banc
//  `lohn2-klaerung-schirm` les lise sans monter l'écran — et parce qu'un
//  fichier de composant n'exporte que des composants.
// ============================================================
import { LOHN_KLAERUNG_STATUS } from "../klaerung.js";

// ① `null` N'EST PAS `[]` (la règle que BueroKalender.jsx écrit en tête) :
//   tant que la liste des cas n'a pas été LUE, l'écran ne sait pas s'il en
//   reste. Il disait pourtant « Keine offenen Klärungen — die Freigabe ist
//   nicht blockiert. » pendant toute la lecture, et pour toujours quand elle
//   tombait — une promesse sur la paie du mois que rien n'avait mesurée.
export const klaerungLeseStand = (q) =>
  (q && q.data !== undefined ? "gelesen" : q && q.isError ? "fehler" : "liest");
// ② UN CAS ÉCARTÉ N'EST PLUS « Klärung erforderlich ». `fallVerwerfen` garde
//   le statut du cas (klaerung.js : « on n'invente pas un 6ᵉ statut ») ; le
//   compteur de l'en-tête lisait ce statut nu et affichait donc
//   « Klärung erforderlich · 1 » en rouge au-dessus de « Keine offenen
//   Klärungen ». Même autorité que la liste : un écarté sort du compte de son
//   statut et se compte à part.
export const klaerungZaehler = (liste) => {
  const l = (liste || []).filter(Boolean);
  return {
    status: LOHN_KLAERUNG_STATUS.map((s) => ({ s, n: l.filter((f) => !f.verworfen && f.status === s).length })),
    verworfen: l.filter((f) => f.verworfen).length,
  };
};
// ③ LA CLEF DE L'ENVOI VIENT DE L'ÉMETTEUR (klaerung.js#fragen, Gate Sweep ①,
//   24.10) — et le seul émetteur, cet écran, n'en passait aucune : la garde de
//   la porte ne se fermait jamais, un double appui réécrivait `frageTs` (le
//   départ du délai de réponse) et posait une seconde ligne au Verlauf. La
//   clef naît à l'OUVERTURE du champ de question : deux appuis sur « Senden »
//   portent la même, une question rouverte en porte une neuve.
export const neuerFrageRuf = () => "kf-" + Math.random().toString(36).slice(2, 12) + "-" + Date.now().toString(36);
