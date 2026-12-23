// ============================================================
//  EXT-21 · 28.10.2026 — HOTFIX 3.5.2 · LE PAPIERKORB, CE QUE L'ÉCRAN EN LIT.
//
//  Inhaber : « crée une corbeille où les choses effacées transitent
//  d'abord ». La table `papierkorb` (20261030270000) se remplit au serveur
//  seul (trg_93) ; l'écran LIT (RLS) et propose « Wiederherstellen ».
//  Les juges ici sont le MIROIR de la porte serveur, pas la porte :
//    · lire       = sonder.vollzugriff (Admin, GF) ; la Verwaltung si elle
//                   tient schreiben.dateien (le Bereich de state:dokumente) ;
//    · restaurer  = sonder.vollzugriff ET schreiben.dateien.
//  Un profil qui ne lit pas ne voit RIEN (pas de section vide).
//
//  LES LOIS QUE CE MODULE SERT (3.5.5, WORTLAUT-ABDECKUNG : « code sans loi ») :
//    · Wortlaut 40  — la suppression est une cascade automatique, documentée :
//      ce qui part (fiche, entrée de liste, Kasten du plan) passe d'abord ici ;
//    · Wortlaut 77  — la suppression manuelle d'une Baustelle, rapide et
//      fiable : ses Kästen sont déposés par le serveur, rien n'est demandé
//      de plus à l'écran ;
//    · Wortlaut 28  — supprimer une Schicht demande confirmation : la boîte
//      dit désormais où va le jour (le Papierkorb), au lieu de l'irréversible ;
//    · Wortlaut 99  — le Verlauf : chaque restauration y écrit une ligne
//      (aktion papierkorb_wiederhergestellt, FRAGE C).
// ============================================================
import { hatRecht } from "../../lib/rechte.js";
import { DROLE_LABEL } from "../../lib/roles.js";
import { ROLLE_ZU_DROLE, rechtOderStandard } from "../../lib/rechteSpeicher.js";

const VOLL = ["master", "chefin"];

export const darfPapierkorbLesen = (drole) =>
  hatRecht("sonder.vollzugriff", drole, VOLL) || (rechtOderStandard("sonder.papierkorb_lesen", drole, ["master", "verwaltung"]) && hatRecht("schreiben.dateien", drole));   // Koordinator #36 6493013719 (A5) : Recht statt Rolle, wie papierkorb_darf_lesen (20261031097010)

export const darfPapierkorbWiederherstellen = (drole) =>
  hatRecht("sonder.vollzugriff", drole, VOLL) && hatRecht("schreiben.dateien", drole);

// ============================================================
//  QCM K12.8b (Inhaber-Entscheid 30.10.2026) — « bouton « Supprimer
//  définitivement » réservé à l'administrateur ».
//
//  Der Entscheid nennt die ROLLE, nicht ein Recht, und die Serverporte
//  `papierkorb_leeren` (20261030270000) tut dasselbe: sie verlangt
//  'administrator' = any(aktuelle_rollen()). Dieses Modul ist der SPIEGEL
//  der Porte und nicht die Porte — also spiegelt es, was dort steht, und
//  erfindet kein Recht daneben. Ein Recht hätte den Kreis geöffnet, den der
//  Inhaber ausdrücklich geschlossen hat; die Rückgängigkeit einer
//  endgültigen Löschung gibt es nicht, und darum hat sie keinen Haken.
//
//  Die Rolle wird NICHT als Buchstabenfolge hingeschrieben: `ROLLE_ZU_DROLE`
//  ist dieselbe Tabelle, die der Server als `rolle_aus_drole` führt. Ändert
//  sich dort je der Name, ändert sich dieser Spiegel mit.
// ============================================================
export const darfPapierkorbEndgueltigLoeschen = (drole) =>
  !!drole && drole === ROLLE_ZU_DROLE.administrator;

const QUELLE = {
  loeschgeste: "gelöscht", eintraege_entfernen: "gelöscht",   // AUDIT 11.11 : la geste des listes (Stufe 2, 20261030300000) s'affichait en clé brute
  dienst: "Systemwartung",
  zeile_geloescht: "Liste gelöscht",
  schreiben: "überschrieben",
  papierkorb_ablegen: "abgelegt",
  plan_schreiben: "gelöscht",
};
// 3.5.5 : le Wochenplan — une ligne de table supprimée = la Baustelle ou la semaine
const QUELLE_PLAN = { zeile_geloescht: "Baustelle/Woche gelöscht" };
const TEIL_PLAN = { kasten: "Kasten", tag: "Schicht", person: "Personenzeile" };

// 3.5.4 · Stufe 2 (Inhaber 14:5xZ : « Ansicht zeigt Domäne ») : les clés de la
// Listen-Wache d'EXT-19 (20261030290000), même nom de domaine que le serveur.
export const DOMAENE_LABEL = {
  dokumente: "Ausgangsdokumente",
  ln: "Leistungsnachweise",
  zeitbefunde: "Zeiterfassung",
  dokumentregister: "Dokumentregister",
  dokumentregister_zeiger: "Dokumentregister (Zeiger)",
  akten: "Akten",
  lnanfragen: "LN-Anfragen",
  antraege: "Anträge",
  sonstige_antraege: "Sonstige Anträge",
  plan: "Wochenplan",
  // AUD-D14-006 (04.11.2026) : le projet supprimé et ses Nachträge passent par le Papierkorb (20261104070000).
  projekte: "Projekte",
  nachtraege: "Nachträge",
};

/** « wer » : les rôles du serveur (`administrator,…`) en libellés de la maison. */
export function werText(rolle) {
  if (!rolle || rolle === "service") return "System";
  return String(rolle).split(",").filter(Boolean)
    .map((r) => DROLE_LABEL[ROLLE_ZU_DROLE[r] || r] || r).join(", ");
}

/** Une ligne lue → ce que la liste affiche. */
export function papierkorbZeile(z) {
  const plan = z.domaene === "plan";
  const was = z.bezeichnung || (z.domaene && z.domaene !== "dokumente"
    ? [z.titel || z.name || z.betreff, z.nummer || z.nr || z.pnr || z.eintrag_id].filter(Boolean).join(" · ")   // AUDIT 11.11 : Nachtrag (betreff, nr) et Projekt (pnr) se nomment, plus par leur seul uuid
    : [z.vorlage, z.akte].filter(Boolean).join(" · ")) || z.eintrag_id || "—";
  return {
    id: z.id,
    was,
    domaene: DOMAENE_LABEL[z.domaene] || z.domaene || "",
    teil: (plan && TEIL_PLAN[z.teil]) || z.teil || "",
    eintragId: z.eintrag_id || "",
    wer: werText(z.rolle),
    wann: z.entfernt_am || null,
    grund: z.grund || "",
    art: (plan && QUELLE_PLAN[z.quelle]) || QUELLE[z.quelle] || z.quelle || "",
    zurueck: z.wiederhergestellt_am || null,
  };
}

/** Les refus du serveur (papierkorb_wiederherstellen) en phrases. */
export const PAPIERKORB_GRUND = {
  schon_wiederhergestellt: "Bereits wiederhergestellt.",
  id_vorhanden: "Ein Dokument mit dieser ID ist bereits in der Liste — nichts überschrieben.",
  kollision: "Die Liste wurde gerade geändert — bitte erneut versuchen.",
  ohne_id: "Eintrag ohne ID — nicht wiederherstellbar.",
  unbekannt: "Eintrag nicht gefunden.",
  // 3.5.5 · Wochenplan (20261030340000)
  woche_fehlt: "Die Woche gibt es nicht mehr — nichts wiederhergestellt.",
  monat_geschlossen: "Der Lohnmonat dieser Woche ist abgeschlossen — nichts wiederhergestellt.",
  // L8 (30.11.2026, C52) · 20261130140000 : un Zeitbefund d'un mois de paie clos (interrupteur papierkorb:zeitbefund_monat_zu_1130)
  monat_geschlossen_zeitbefund: "Der Lohnmonat dieses Zeitbefunds ist abgeschlossen — zuerst den Monat wieder öffnen; nichts wiederhergestellt.",
  sid_vorhanden: "Eine Schicht dieses Kastens ist wieder im Plan — nichts überschrieben.",
  schicht_fehlt: "Der Kasten dieser Schicht ist nicht mehr im Plan.",
  tag_belegt: "Der Tag ist inzwischen wieder geplant — nichts überschrieben.",
  kasten_geaendert: "Die Woche wurde gerade geändert — bitte erneut versuchen.",
  struktur_geaendert: "Die Woche wurde gerade geändert — bitte erneut versuchen.",
  kasten_zuerst: "Zuerst den Kasten dieses Eintrags im Wochenplan wiederherstellen.",  nicht_planbar: "Mitarbeiter nicht planbar (Plansperre eingeschaltet: Nachweis abgelaufen, noch nicht geprüft oder fehlt) — nichts wiederhergestellt.",   // 12.11.2026 · M2 (20261111429900) : papierkorb_wiederherstellen rend le code du noyau (grund = nicht_planbar)
};

// REVUE 11.11.2026 · R3 — ce qui revient du Papierkorb doit se voir TOUT DE SUITE dans
// sa liste : la restauration n'invalidait que les Ausgangsdokumente ; un Projekt, un LN,
// une Akte revenus restaient absents de leur écran jusqu'au balayage. Racines react-query
// des listes de chaque domaine (le préfixe suffit : invalidateQueries les prend toutes).
export const PAPIERKORB_ZIEL_QK = Object.freeze({
  dokumente: [["dokumente"]], projekte: [["projekte"]], nachtraege: [["projekte"]],
  ln: [["ln"]], lnanfragen: [["ln"]], akten: [["akten"]], zeitbefunde: [["zeitbefund"]],
  dokumentregister: [["dokumentregister"]], dokumentregister_zeiger: [["dokumentregister"]],
  antraege: [["antraege"]], sonstige_antraege: [["sonstige_antraege"]], plan: [["plan"]],
});
export const papierkorbZielQk = (domaene) => PAPIERKORB_ZIEL_QK[domaene] || [];

// ============================================================
//  M9 (03.12.2026) · OF-1 « Offenbach » — UN BÜRO-PROJEKT NE REVIENT QUE PAR LA LEITUNG.
//  La garde serveur trg_18d (20261203000700) refuse (42501) qu'un profil sans sonder.vollzugriff remette dans
//  state:projekte un projet qui porte ln_modus ou unterschrift_vor_freigabe. L'écran le dit en clair : AVANT
//  l'appel quand la ligne du Papierkorb porte l'un des deux champs (lus par papierkorbLesen), et APRÈS si le
//  serveur a refusé quand même. Un projet sans ces champs, et tout autre domaine : rien ne change.
// ============================================================
export const PAPIERKORB_BUERO_PROJEKT_SATZ = "Nur die Leitung kann ein Büro-Projekt (Offenbach) wiederherstellen";
/** La ligne brute du Papierkorb est-elle un projet qui porte un réglage LN (ln_modus / unterschrift_vor_freigabe) ? */
export function papierkorbBueroProjekt(roh) {
  return !!roh && roh.domaene === "projekte" && (roh.lnModus != null || roh.lnUnterschrift != null);
}
/** Le client refuse-t-il avant l'appel ? Büro-Projekt et profil sans sonder.vollzugriff (la Leitung). */
export function papierkorbBueroGesperrt(roh, drole) {
  return papierkorbBueroProjekt(roh) && !hatRecht("sonder.vollzugriff", drole, VOLL);
}
/** Le refus vient-il de la garde trg_18d (indice ou message) ? */
export function papierkorbBueroVerweigert(e) {
  return !!e && (e.hint === "ln:projekt_buero_1203" || String(e.message || "").includes("ln_projekt_buero_verweigert"));
}

// ============================================================
//  AUDIT-FIX modB 08.12.2026 · B01 — CE QUE L'ÉCRAN DIT DE LA SUPPRESSION DÉFINITIVE.
//  Depuis 20261111302000 (PK-7, décision n° 23 « on archive, jamais de DELETE »), les deux portes
//  (`papierkorb_endgueltig_archivieren`, et `papierkorb_leeren` en repli) copient la ligne ENTIÈRE dans
//  `papierkorb_verfallen` avant de la retirer. L'écran disait encore « dieser Griff schreibt keine Sicherung » :
//  faux. Les deux phrases vivent ici (un composant n'exporte que des composants).
// ============================================================
export const PAPIERKORB_HINWEIS = "Gelöschte Einträge liegen hier zuerst. Nach 30 Tagen holt sie ein täglicher Lauf heraus und legt sie vorher in eine Sicherung. Der Administrator kann einen Eintrag ausdrücklich endgültig löschen — auch dann wird er vorher im Archiv gesichert, ist hier aber nicht mehr wiederherstellbar.";
export const PAPIERKORB_ENDGUELTIG_DETAILS = "Dieser Eintrag verlässt den Papierkorb sofort. Er wird vorher vollständig im Archiv gesichert, kann hier aber nicht mehr wiederhergestellt werden — aus dem Papierkorb gibt es keinen Weg zurück.";
