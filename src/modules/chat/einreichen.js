// ============================================================
//  07.11.2026 · TEAM-CHAT PHASE 2 · T2-a — « EINREICHEN » (v13-4, v16).
//
//  Le ＋ du bas de l'écran Team MA s'appelle « Einreichen ». Il ne crée
//  AUCUN chemin d'écriture : chaque entrée ouvre le fil d'Abteilung qui
//  existe déjà (CHAT_ABTEILUNGEN, logic.js), avec un début de message.
//  Les ponts réels (LN, Tankbeleg, Abwesenheit, Anträge) sont le lot T2-e.
//
//  Routage v16 (le propriétaire, 07.11) :
//    Urlaub, Krank, Gespräch, Sonstiges → Verwaltung
//    Vorschuss                          → Lohnbuchhaltung
//    Material anfordern (info seule)    → Materialwirtschaft
//    Problem, Schicht-Tausch            → Disposition (le fil Disposition du MA)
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
//  MJ-D1 (C.rel-dt 8d6a, décision B) : la CIBLE de chaque entrée n'est plus
//  écrite ici. Elle se lit dans LA table de T2-b, `einreichenZiel.js`
//  (EINREICHEN_ZIEL, mêmes clés : schicht_tausch, problem → disposition).
//  Ce fichier ne garde que l'ordre, l'icône, le mot et le formulaire.
//  « disposition » = le fil Disposition du MA (segment Dispo de MaChat).
//
//  Lecture pure : aucun import d'écran, aucun stockage.
// ============================================================
import { CHAT_ABTEILUNGEN } from "./logic.js";
import { EINREICHEN_ZIEL, TEAM_DISPOSITION, einreichenAbteilung } from "./einreichenZiel.js";

// L'ordre de la page « Nach Abteilung » suit la maquette MA v6 : Disposition d'abord.
export const EINREICHEN = [
  { id: "problem", label: "Problem melden", ikone: "⚠", vorlage: "Problem: ", formular: { faden: TEAM_DISPOSITION, topic: "problem" } },
  { id: "schicht_tausch", label: "Schicht-Tausch", ikone: "🔁", vorlage: "Schicht-Tausch: ", formular: { bereich: "tausch" } },
  { id: "urlaub", label: "Urlaub", ikone: "🏖", vorlage: "Urlaubsantrag: ", formular: { modal: "urlaub" } },
  { id: "krank", label: "Krankmeldung", ikone: "🤒", vorlage: "Krankmeldung: ", formular: { modal: "krank" } },
  { id: "gespraech", label: "Gespräch", ikone: "💬", vorlage: "Ich möchte ein Gespräch: ", formular: { modal: "gespraech" } },
  { id: "sonstiges", label: "Sonstiges", ikone: "📝", vorlage: "", formular: { modal: "sonstige" } },
  { id: "vorschuss", label: "Vorschuss", ikone: "💶", vorlage: "Vorschuss: ", formular: { bereich: "vorschuss" } },
  { id: "ln", label: "Leistungsnachweis", ikone: "📑", vorlage: "Leistungsnachweis: ", formular: { bereich: "ln" } },
  { id: "tankbeleg", label: "Tankbeleg", ikone: "⛽", vorlage: "Tankbeleg zur Anfrage: " },
  { id: "material", label: "Material anfordern", ikone: "📦", vorlage: "Material (zur Info): " },
];

/** « Häufig », dans l'ordre de la maquette MA v6 (E1) : LN, Tankbeleg, Krank, Urlaub. */
export const EINREICHEN_HAEUFIG = ["ln", "tankbeleg", "krank", "urlaub"];

export const DISPOSITION_ZIEL = Object.freeze({ id: TEAM_DISPOSITION, label: "Disposition", ikone: "🗓" });

/** L'Abteilung qui reçoit l'entrée, lue dans EINREICHEN_ZIEL (source unique). */
export function einreichenZiel(eintrag) {
  const id = einreichenAbteilung(eintrag && eintrag.id);
  if (!id) return null;
  if (id === TEAM_DISPOSITION) return DISPOSITION_ZIEL;
  return CHAT_ABTEILUNGEN.find((x) => x.id === id) || null;
}

/** Les entrées groupées par Abteilung : Disposition, puis l'ordre de CHAT_ABTEILUNGEN. */
export function einreichenNachAbteilung() {
  const ziele = [DISPOSITION_ZIEL, ...CHAT_ABTEILUNGEN];
  const out = [];
  for (const z of ziele) {
    const eintraege = EINREICHEN.filter((e) => EINREICHEN_ZIEL[e.id] === z.id);
    if (eintraege.length) out.push({ abteilung: z, eintraege });
  }
  return out;
}

export const einreichenHaeufig = () =>
  EINREICHEN_HAEUFIG.map((id) => EINREICHEN.find((e) => e.id === id)).filter(Boolean);

// ------------------------------------------------------------
//  07.11.2026 · T2-a étape 3 (le propriétaire v29/v30, B 7z9i b) — la feuille
//  « Anträge & Belege » se lit en DEUX groupes : « Schicht & Baustelle » et
//  « Weitere Anträge ». Ouverte depuis un chat d'Abteilung, elle commence
//  par « Hier im Chat · <Abteilung> » : les entrées que CETTE Abteilung
//  reçoit (lues dans EINREICHEN_ZIEL, la table unique). Le destinataire de
//  chaque ligne se lit par einreichenAbteilungLabel — rien n'est écrit ici.
// ------------------------------------------------------------
export const EINREICHEN_GRUPPEN = Object.freeze([
  { id: "schicht", label: "Schicht & Baustelle", ids: ["problem", "schicht_tausch", "ln", "tankbeleg", "material"] },
  { id: "weitere", label: "Weitere Anträge", ids: ["urlaub", "krank", "gespraech", "sonstiges", "vorschuss"] },
]);

/** Les groupes de la feuille ; `hierAbteilungId` (fil d'Abteilung ouvert) met
 *  en tête « Hier im Chat » avec les entrées que cette Abteilung reçoit. */
export function einreichenGruppen(hierAbteilungId = null) {
  const von = (ids) => ids.map((id) => EINREICHEN.find((e) => e.id === id)).filter(Boolean);
  const out = [];
  if (hierAbteilungId) {
    const hier = EINREICHEN.filter((e) => EINREICHEN_ZIEL[e.id] === hierAbteilungId);
    const z = hierAbteilungId === TEAM_DISPOSITION ? DISPOSITION_ZIEL : CHAT_ABTEILUNGEN.find((a) => a.id === hierAbteilungId);
    if (hier.length && z) out.push({ id: "hier", label: "Hier im Chat · " + z.label, eintraege: hier });
  }
  for (const g of EINREICHEN_GRUPPEN) out.push({ id: g.id, label: g.label, eintraege: von(g.ids) });
  return out;
}
