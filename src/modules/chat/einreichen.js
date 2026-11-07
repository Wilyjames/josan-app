// ============================================================
//  07.11.2026 · TEAM-CHAT PHASE 2 · T2-a — « EINREICHEN » (v13-4, v16).
//
//  Le ＋ du bas de l'écran Team MA s'appelle « Einreichen ». Il ne crée
//  AUCUN chemin d'écriture : chaque entrée ouvre le fil d'Abteilung qui
//  existe déjà (CHAT_ABTEILUNGEN, logic.js), avec un début de message.
//  Les ponts réels (LN, Tankbeleg, Abwesenheit, Anträge) sont le lot T2-e.
//
//  Routage v16 (Wilfrid, 07.11) :
//    Urlaub, Krank, Gespräch, Sonstiges → Verwaltung
//    Vorschuss                          → Lohnbuchhaltung
//    Material anfordern (info seule)    → Materialwirtschaft
//    Problem, Schicht-Tausch            → Disposition (le fil Einsatzleitung)
//    LN                                 → LN-Management
//    Tankbeleg (à une Anfrage existante)→ Kraftstoff
//  « Ich bin da » / « Vor Ort » passent par le Check-in existant (onglet
//  Heute) : aucune entrée ici. Kraftstoff-Anfrage et Material-QR restent
//  dans leurs écrans (décision 64mu) : aucune entrée ici non plus.
//
//  v20 (07.11) : une entrée qui a un `formular` ouvre le formulaire ACTUEL
//  (setModal urlaub/krank/gespraech/sonstige, Bereich tausch/vorschuss/ln)
//  quand l'écran reçoit `einreichen` (jeton App.jsx J4) ; sans lui, le fil
//  d'Abteilung avec son début de message. Rien n'est copié.
//
//  Lecture pure : aucun import d'écran, aucun stockage.
// ============================================================
import { CHAT_ABTEILUNGEN } from "./logic.js";

export const EINREICHEN = [
  { id: "urlaub", label: "Urlaub", ikone: "🏖", abteilung: "verwaltung", vorlage: "Urlaubsantrag: ", formular: { modal: "urlaub" } },
  { id: "krank", label: "Krankmeldung", ikone: "🤒", abteilung: "verwaltung", vorlage: "Krankmeldung: ", formular: { modal: "krank" } },
  { id: "gespraech", label: "Gespräch", ikone: "💬", abteilung: "verwaltung", vorlage: "Ich möchte ein Gespräch: ", formular: { modal: "gespraech" } },
  { id: "sonstiges", label: "Sonstiges", ikone: "📝", abteilung: "verwaltung", vorlage: "", formular: { modal: "sonstige" } },
  { id: "vorschuss", label: "Vorschuss", ikone: "💶", abteilung: "lohn", vorlage: "Vorschuss: ", formular: { bereich: "vorschuss" } },
  { id: "material", label: "Material anfordern", ikone: "📦", abteilung: "material", vorlage: "Material (zur Info): " },
  { id: "problem", label: "Problem melden", ikone: "⚠", abteilung: "einsatzleitung", vorlage: "Problem: " },
  { id: "tausch", label: "Schicht-Tausch", ikone: "🔁", abteilung: "einsatzleitung", vorlage: "Schicht-Tausch: ", formular: { bereich: "tausch" } },
  { id: "ln", label: "Leistungsnachweis", ikone: "📑", abteilung: "ln", vorlage: "Leistungsnachweis: ", formular: { bereich: "ln" } },
  { id: "tankbeleg", label: "Tankbeleg", ikone: "⛽", abteilung: "kraftstoff", vorlage: "Tankbeleg zur Anfrage: " },
];

/** Les entrées « Häufig », dans l'ordre du prototype v16. */
export const EINREICHEN_HAEUFIG = ["krank", "urlaub", "problem", "tankbeleg", "ln", "vorschuss"];

/** Le libellé d'Abteilung que l'homme lit. « einsatzleitung » se lit
 *  « Disposition » ici : c'est l'adresse du bureau qui le planifie. */
export function einreichenZiel(eintrag) {
  const a = CHAT_ABTEILUNGEN.find((x) => x.id === (eintrag && eintrag.abteilung)) || null;
  if (!a) return null;
  return a.id === "einsatzleitung" ? { ...a, label: "Disposition" } : a;
}

/** Les entrées groupées par Abteilung, dans l'ordre de CHAT_ABTEILUNGEN ;
 *  une Abteilung sans entrée n'apparaît pas. */
export function einreichenNachAbteilung() {
  const out = [];
  for (const a of CHAT_ABTEILUNGEN) {
    const eintraege = EINREICHEN.filter((e) => e.abteilung === a.id);
    if (eintraege.length) out.push({ abteilung: einreichenZiel(eintraege[0]), eintraege });
  }
  return out;
}

export const einreichenHaeufig = () =>
  EINREICHEN_HAEUFIG.map((id) => EINREICHEN.find((e) => e.id === id)).filter(Boolean);
