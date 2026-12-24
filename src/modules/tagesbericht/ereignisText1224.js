// CSS-TELEFON · 24.12.2026 (COORD2, 01:51) — « plan:fahrzeug_bedarf » et « 2026-12-24 » se lisaient tels quels dans Alle Aufgaben et Überwachung.
// La table des faits vient de netzVorschlaege.js, à l'octet ; `aufgabeLesbar` dit un texte ENREGISTRÉ en mots, à l'affichage seulement : rien n'est réécrit dans la donnée. PUR.
import { isoTageLesbar } from "../../lib/dates.js";

/** Les faits D2 en mots (les autres types : le nom technique, « _ » en espace), PAR GROUPE de fonction D2 : le type est
 *  « <groupe>:<fait> ». Écrit par groupe et non en chaînes « plan:… » : le relevé scripts/echtzeit-karte.mjs prend toute
 *  chaîne « plan:… », « state:… » d'un fichier lecteur pour une clé app_state (w2-datenschicht) — le groupe « plan »
 *  des faits D2 n'en est pas une. */
export const EREIGNIS_TEXT = Object.freeze(Object.fromEntries(Object.entries({
  fuhrpark: { wartung_faellig: "Wartung fällig", versicherung_faellig: "Versicherung läuft ab", bussgeld: "Bußgeld", tuev_faellig: "HU/TÜV fällig", rueckgabe_mangel: "Rückgabe mit Mangel", adac_faellig: "ADAC-Schutz läuft ab" },   // M10 T5a (04.12) : adac_faellig (le fait n'existe que clé AN)
  rechnung: { ausgang_ueberfaellig: "Rechnung überfällig", storno: "Rechnung storniert", bezahlt: "Rechnung bezahlt", eingang: "Rechnung eingegangen" },   // M40-P8 (06.12) netz-libelles-alt ④ : + eingang (S45 ; texte neuf, sur le modèle du groupe)
  verwaltung: { austritt: "Austritt" },
  projektierung: { geprueft: "Plan geprüft" },
  plan: { baustelle_abgeschlossen: "Baustelle abgeschlossen",
    fahrt_nach_planaenderung: "Fahrt nach Planänderung",
    schicht_problem: "Schicht mit Problem-Status", fahrzeug_bedarf: "Fahrzeug benötigt", unterkunft_fehlt: "Unterkunft fehlt", material_nicht_bereit: "Material nicht bereit" },   // M40-P8 (06.12) netz-libelles ② : S104, S105, S106, S108 — hier : l'id brut du fait dans le titre du lien (« plan:schicht problem »)   // M40-P8 (06.12) netz-libelles ① : S107 (lot T15-bis, fait sous netz:signale_server_plan_1204 seulement) — hier : « planaenderung » sans umlaut
  material: { miete_ende: "Mietmaterial: Rückgabe fällig", bestand_niedrig: "Mindestbestand unterschritten" },
  antrag: { auslagen: "Auslagen beantragt" },   // M40-P8 (06.12) netz-libelles-alt ④ : S11 (texte neuf ; hier : « antrag:auslagen » dans la source du lien)
  fuehrerschein: { laeuft_ab: "Führerschein läuft ab" },   // M40-P8 (06.12) netz-libelles-alt ④ : S103 (le nom du signal dans signalRegler.js REGLER_NAME ; sous sa clé, la proposition garde « Führerschein gültig bis … »)   // M10 T4b/T5b (04.12) : le groupe material (ses faits n'existent que clé AN)
}).flatMap(([gruppe, faelle]) => Object.entries(faelle).map(([fall, text]) => [`${gruppe}:${fall}`, text]))));
/** Le nom technique d'un fait connu devient son nom en mots, un jour ISO devient 24.12.2026 ; tout le reste sort tel quel. */
export const aufgabeLesbar = (text) => isoTageLesbar(text).replace(/(^|[^\w:])(?:ereignis:)?([a-z]+:[a-z_]+)(?![\w:])/g, (m, vor, typ) => (EREIGNIS_TEXT[typ] ? vor + EREIGNIS_TEXT[typ] : m));   // le signe d'avant se rend tel quel : l'autre écriture ferme l'app sur un iPhone d'avant iOS 16.4
