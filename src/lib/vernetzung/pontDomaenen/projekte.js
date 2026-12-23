// ============================================================
//  LOT 60 (18.12.2026, B) — LE PONT, domaine projekte (Projekte, Nachträge, Akten, Bautagebuch, Projektierung, Anschläge).
//  Une ligne par Ablauf dont la fin est faite À LA MAIN et que le registre généré (LOT 56) ne reconnaît pas : la méthode du
//  dépôt EXPORTÉ ou le RPC, avec la condition quand la porte sert plusieurs pas. Appels explicites pontEnde :
//  anschlaege/hooks.js · erinnern ; projektierung/components/PlanungAusSipla.jsx · anlegen ;
//  projektierung/components/ProjektierungBereich.jsx · lageplanSeiteBehalten. Le reste, avec la raison : PROJEKTE_NICHT
//  (docs/plan-1217/B60-pont-projekte.md).
// ============================================================
const PROJEKTE_MODUL = () => import("../../../modules/projekte/repository.js");
const DOKUMENTATION = () => import("../../../modules/dokumentation/repository.js");

const entschieden = (s) => s === "genehmigt" || s === "abgelehnt";
// NachtragModellPanel appelle nachtragStatus lui-même ; la commande nachtragEinreichen (ProjekteBereich, LOT 58 : D1.befehle.*)
// l'appelle aussi, mais passe toujours `rechnungNr` — ses appels ne sont pas ceux du panneau.
const ausPanel = (a) => !(a[4] && typeof a[4] === "object" && "rechnungNr" in a[4]);
const LN_MODUS_FELDER = ["ln_modus", "unterschrift_vor_freigabe", "ln_buchstabe"];

export const PROJEKTE = Object.freeze([
  // l'entrée du Bautagebuch de la Schicht (la correction passe par le même RPC : c'est le même Ablauf)
  { ablauf: "D2.bautagebuch.eintrag", rpc: "bautagebuch_schreiben", ref: (args) => String((args && args.p_id) || "") },
  // la Dokumentation « für den Auftraggeber » (variante kunde) — les autres variantes : autres Abläufe
  { ablauf: "D2.bautagebuch.freigabe", lader: DOKUMENTATION, objekt: "dokumentationRepository", methode: "erstellen",
    wenn: (a) => !!a[0] && a[0].variante === "kunde", ref: (a, w) => (w && w.id) || `${(a[0] && a[0].abteilungId) || ""}:${(a[0] && a[0].datum) || ""}` },
  // l'Akte naît (LnwTab, PhaseCSchirme) : seulement une Akte NEUVE ; « existe déjà » et « plusieurs Akten » ne finissent rien
  { ablauf: "projekte.ablauf.akteAnlegen", lader: PROJEKTE_MODUL, objekt: "aktenRepository", methode: "konsolidieren",
    wenn: (a, w) => !!w && w.neu === true && !!w.eintrag, ref: (a, w) => String((w && w.eintrag && w.eintrag.nummer) || "") },
  // une Akte choisie quand plusieurs sont touchées (PhaseCSchirme, motif « Akte … gewählt »)
  { ablauf: "projekte.ablauf.akteWaehlen", lader: PROJEKTE_MODUL, objekt: "aktenRepository", methode: "setzen",
    wenn: (a) => !!a[1] && /gewählt/.test(String(a[1].grund || "")), ref: (a) => String(a[1].grund || "") },
  // Nachtrag-Modell (NachtragModellPanel) : la demande arrive « eingereicht » ; la décision du Kunde est notée
  { ablauf: "projekte.ablauf.nachtragBeantragen", lader: PROJEKTE_MODUL, objekt: "projekteRepository", methode: "nachtragStatus",
    wenn: (a) => a[1] === "eingereicht" && ausPanel(a), ref: (a) => String(a[0] || "") },
  { ablauf: "projekte.ablauf.nachtragEntscheiden", lader: PROJEKTE_MODUL, objekt: "projekteRepository", methode: "nachtragStatus",
    wenn: (a) => entschieden(a[1]) && ausPanel(a), ref: (a) => String(a[0] || "") },
  // la Leitung règle le mode LN du projet (ProjektLnModus : ln_modus, unterschrift_vor_freigabe, ln_buchstabe)
  { ablauf: "projekte.ablauf.projektModusSetzen", lader: PROJEKTE_MODUL, objekt: "projekteRepository", methode: "aendern",
    wenn: (a) => !!a[1] && typeof a[1] === "object" && LN_MODUS_FELDER.some((k) => k in a[1]), ref: (a) => String(a[0] || "") },
]);
export const PROJEKTE_EXPLIZIT = Object.freeze(["D2.anschlaege.erinnern", "D2.projektierung.schichtAusPlan", "D2.projektierung.planLesen", "projekte.ablauf.projektAufsetzen"]);   // projektAufsetzen (23.12) : son pas 7, projekte/vertragsdaten.js · vertragsdatenSpeichern ; avant, sa fin était un retour (« verwerfen »)
const AUTO = "fin automatique (gardien ou calcul de l'écran, pas un geste)";
export const PROJEKTE_NICHT = Object.freeze({
  "D2.projektierung.erinnerungen": `${AUTO} : cloches de SchichtProjektierung (tor.lauf)`,
  "projekte.ablauf.lvLoseFuehren": `${AUTO} : cloche lv-alarm de LvWaechter`,
  "projekte.ablauf.lvVerbrauchAlarm": `${AUTO} : cloche lv-alarm de LvWaechter`,
  "projekte.ablauf.kontrolleErfassen": `${AUTO} : la Probe d'audit est rangée quand elle se calcule (smart/radarRepository)`,
  "projekte.ablauf.kontrolleVorbereiten": `${AUTO} : dokumentAblage.nachfuehren (kontrolleNachfuehrenAuto)`,
  "D2.projektierung.planErneuern": "même geste que D2.projektierung.tafelAufgaben (projektierung.dossierSpeichern, ProjektierungBereich) : les deux fins sont indiscernables",
  "D2.projektierung.tafelAufgaben": "même geste que D2.projektierung.planErneuern (projektierung.dossierSpeichern, ProjektierungBereich) : les deux fins sont indiscernables",
  "D2.projektierung.pruefung": "le dernier geste (pdfAblegen) n'a pas d'appel d'écriture dans le code : le PDF est montré (pdfZeigen)",
  "projekte.ablauf.lnVersandEinrichten": "réglage continu : chaque champ s'enregistre seul (einstellungenSpeichern), il n'y a pas de fin unique",
  "projekte.ablauf.nachtragKreislauf": "doublon de D1.befehle.nachtragEinreichen (même commande nachtragEinreichen, LOT 58, domaine plan)",
  "projekte.ablauf.nachtragEntscheidungGF": "doublon de D1.befehle.nachtragEntscheiden (même commande nachtragEinreichen, LOT 58, domaine plan)",
});
