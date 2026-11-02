// ============================================================
//  TUTORIAL · LE REGISTRE DES CHAPITRES. (Wortlaut 346 ; Wortlaut 347 ; concept,
//  section 6.)
//
//  Un fichier par profil sous ce dossier, chacun écrit par la fenêtre qui
//  tient le profil. Ce registre ne sait rien des écrans : il range les
//  chapitres par profil et porte, pour chacun des seize profils, les trois
//  lignes qui disent son métier dans l'app.
//
//  Un profil sans chapitre n'est pas une erreur : sa page d'accueil le dit
//  (« werden gerade geschrieben ») au lieu de montrer une liste vide muette.
// ============================================================
import { KAPITEL_MITARBEITER } from "./mitarbeiter.js";
import { KAPITEL_EINSATZLEITER } from "./einsatzleiter.js";
import { KAPITEL_UNTERKUNFT } from "./unterkunft.js";
import { KAPITEL_QM } from "./qm.js";
import { KAPITEL_STATISTIKER } from "./statistiker.js";
// 02.10.2026 · Wortlaut 373 : les profils qui n avaient pas de chapitre.
import { KAPITEL_LNB } from "./lnb.js";
import { KAPITEL_LOHN } from "./lohn.js";
import { KAPITEL_VERWALTUNG } from "./verwaltung.js";
import { KAPITEL_PROJEKTMANAGER } from "./projektmanager.js";
import { KAPITEL_CHEFIN } from "./chefin.js";
import { KAPITEL_TEAMLEITER } from "./teamleiter.js";
import { KAPITEL_MATERIAL } from "./material.js";
import { KAPITEL_FUHRPARK } from "./fuhrpark.js";
import { KAPITEL_KRAFTSTOFF } from "./kraftstoff.js";
import { KAPITEL_FAHRGEMEINSCHAFT } from "./fahrgemeinschaft.js";
import { KAPITEL_MASTER } from "./master.js";
import { gemeinsameKapitel } from "./gemeinsam.js";

/** Les chapitres PROPRES à chaque profil. Le registre y ajoute les chapitres
 *  communs du bureau (le Kompass, le Josan-Assistent : `gemeinsam.js`). */
const EIGENE = Object.freeze({
  mitarbeiter: KAPITEL_MITARBEITER,
  einsatzleiter: KAPITEL_EINSATZLEITER,
  unterkunft: KAPITEL_UNTERKUNFT,
  qm: KAPITEL_QM,
  statistiker: KAPITEL_STATISTIKER,
  lnb: KAPITEL_LNB,
  lohn: KAPITEL_LOHN,
  verwaltung: KAPITEL_VERWALTUNG,
  projektmanager: KAPITEL_PROJEKTMANAGER,
  chefin: KAPITEL_CHEFIN,
  teamleiter: KAPITEL_TEAMLEITER,
  material: KAPITEL_MATERIAL,
  fuhrpark: KAPITEL_FUHRPARK,
  kraftstoff: KAPITEL_KRAFTSTOFF,
  fahrgemeinschaft: KAPITEL_FAHRGEMEINSCHAFT,
  master: KAPITEL_MASTER,
});

/** Les seize profils : le nom, et le métier en trois lignes au plus. */
export const PROFIL_TEXT = Object.freeze({
  mitarbeiter: { name: "Mitarbeiter", zeilen: ["Du siehst deine Schichten und bestätigst sie.", "Du unterschreibst Dokumente und reichst Belege ein.", "Du erreichst das Büro und dein Team im Chat."] },
  einsatzleiter: { name: "Einsatzleitung", zeilen: ["Du planst die Woche und besetzt jede Schicht.", "Du bereitest Checkliste und Leistungsnachweis vor.", "Du reagierst, wenn jemand ausfällt."] },
  teamleiter: { name: "Teamleiter", zeilen: ["Du entscheidest, was auf dich wartet.", "Du prüfst Anwesenheit und Durchführung.", "Du bereitest den Leistungsnachweis vor."] },
  chefin: { name: "Geschäftsführung", zeilen: ["Du siehst den Stand des Hauses im Cockpit.", "Du triffst die Entscheidungen, die bei dir liegen.", "Du liest Monat und Statistik."] },
  lohn: { name: "Lohnbuchhaltung", zeilen: ["Du erfasst und prüfst die Stunden.", "Du klärst Abweichungen.", "Du schließt den Monat ab."] },
  verwaltung: { name: "Verwaltung", zeilen: ["Du führst die Akte jedes Mitarbeiters.", "Du behältst Nachweise und ihre Fristen im Blick.", "Du siehst, wer nicht planbar ist, und warum."] },
  material: { name: "Materialwirtschaft", zeilen: ["Du siehst, was heute das Lager verlässt.", "Du buchst Ausgabe und Rückgabe.", "Du klärst, was nicht angekommen ist."] },
  fuhrpark: { name: "Fuhrpark", zeilen: ["Du führst die Fahrzeuge.", "Du schreibst Übergabe-Protokolle.", "Du behältst die Fristen im Blick."] },
  kraftstoff: { name: "Kraftstoff", zeilen: ["Du entscheidest über Tankgeld-Anfragen.", "Du ordnest Belege zu.", "Du siehst den Saldo jedes Mitarbeiters."] },
  unterkunft: { name: "Unterkunft", zeilen: ["Du siehst, wer ein Bett braucht.", "Du entscheidest und nennst den Grund.", "Du liest die automatische Prüfung."] },
  fahrgemeinschaft: { name: "Fahrgemeinschaft", zeilen: ["Du siehst die Abfahrten von morgen.", "Du stellst ein Auto zusammen.", "Du bestätigst die Fahrt."] },
  statistiker: { name: "Statistiker", zeilen: ["Du ordnest Kosten zu.", "Du vergleichst Plan und Ist.", "Du liest die Tabellen."] },
  lnb: { name: "LN-Management", zeilen: ["Du führst das Postfach der Leistungsnachweise.", "Du bereitest vor, gibst frei und korrigierst.", "Du ordnest einen Scan zu."] },
  projektmanager: { name: "Projektmanager", zeilen: ["Du führst die Akte eines Projekts.", "Du prüfst die Machbarkeit.", "Du stellst einen Nachtrag."] },
  qm: { name: "Qualitätsmanagement", zeilen: ["Du führst eine Abweichung von der Meldung bis zum Abschluss.", "Du gibst Vorlagen frei.", "Du bereitest ein Audit vor."] },
  master: { name: "Administrator", zeilen: ["Du verwaltest Konten und Rechte.", "Du liest System-Health.", "Du liest den Verlauf."] },
});

export const PROFILE = Object.freeze(Object.keys(PROFIL_TEXT));

// 02.10.2026 · Wortlaut 373 : chaque profil du bureau reçoit, APRÈS les siens, les
// deux chapitres communs. Le Mitarbeiter n a ni Kompass ni assistant de bureau :
// sa Mappe et son onglet « Heute » ont leurs propres chapitres.
const REGISTER = Object.freeze(Object.fromEntries(PROFILE.map((p) => [p, Object.freeze([
  ...(EIGENE[p] || []), ...(p === "mitarbeiter" ? [] : gemeinsameKapitel(p)),
])])));

/** Les chapitres d'un profil, dans l'ordre de sa journée. Jamais `null` : un
 *  profil sans chapitre rend une liste vide, et l'écran le dit. */
export function kapitelFuer(profil) {
  return REGISTER[String(profil || "")] || [];
}

/** Tous les chapitres du dépôt : c'est ce que les bancs relisent. */
export function alleKapitel() {
  return Object.values(REGISTER).flat();
}

export function kapitelNach(profil, id) {
  return kapitelFuer(profil).find((k) => k.id === id) || null;
}
