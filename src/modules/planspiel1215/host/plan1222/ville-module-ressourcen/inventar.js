// ============================================================
//  PLANSPIEL 1222 · VILLE-MODULE RESSOURCEN, VERWALTUNG, KOMMUNIKATION (K3) — LA PART DE K3 DANS L'INVENTAIRE COMMUN (audit AU-5.9,
//  AU-5.10). Même forme que K1 et K2 : tiré des définitions (module.js) ; écrit ici seulement ce qu'elles ne portent pas : l'objet,
//  l'étape de la chaîne (null = traverse toutes les étapes), le ou les dossiers src/modules/. Le banc compare au code du jour.
//  Jamais chargé par l'app. Généré avec les autres parts : node scripts/c4-inventar/gemeinsam.mjs
// ============================================================
import { MODULE_K3 } from "./module.js";

const f = Object.freeze;
const z = (objekt, etappe, ...ordner) => f({ objekt, etappe, ordner: f(ordner) });
/** g4 : ce qui doit être prêt avant que la Schicht soit faite. */
export const ZUSATZ = f({
  fuhrpark: z("Fahrer und Fahrzeug einer Schicht", "g4", "fuhrpark"), fahrgemeinschaft: z("Fahrgemeinschaft", "g4", "fahrgemeinschaft"),
  material: z("Artikel oder Rückgabe", "g4", "material"), unterkunft: z("Buchung", "g4", "unterkunft"),
  stammdaten: z("Nachweis oder Unterweisung einer Person", "g4", "verwaltung", "stammdaten", "pflichten"),
  datencenter: z("Dokument", null, "dateien", "datencenter"), dokumentation: z("Archivierte Dokumentation", null, "dokumentation"), audit: z("Abweichung", null, "audit"),
  notation: z("Vorgeschlagener Punkt", null, "notation"), rechte_konto: z("Konto oder Zuständigkeit", null, "rechte", "konto"), verlauf: z("Eintrag im Verlauf", null, "papierkorb", "rueckgaengig", "verlauf"),
  notifications: z("Mitteilung", null, "notifications"), chat: z("Nachricht oder Aufgabe", null, "chat"), assistent: z("Vorbereitung", null, "assistent"),
  erfahrung: z("Lehre", null, "smart", "erfahrung"), diagnose: z("Messung oder Fehler", null, "diagnose"),
});
/** Source (ville-module/quellen.js) → d'où elle vient dans l'app. */
export const HERKUNFT = f({
  wochen: "modules/zwillingRegler/stundenKetteLaden.js", stammdaten: "app:stammdaten", fuhrpark: "modules/fuhrpark/repository.js", material: "modules/material/repository.js", unterkuenfte: "modules/unterkunft/repository.js",
  fahrgemeinschaften: "modules/fahrgemeinschaft/repository.js", fgVorschlaege: "modules/fahrgemeinschaft/repository.js", verwaltung: "state:verwaltung", qualis: "state:qualis", nks: "lib/audit/nichtkonformitaeten.js",
  notation: "modules/notation/repository.js", kraftstoffAnfragen: "modules/kraftstoff/repository.js", anfragen: "modules/notifications/repository.js", dokumente: "modules/datencenter/repository.js", archiv: "modules/dokumentation/repository.js",
  konten: "modules/verwaltung/kontoOhneAkte1214.js", traeger: "lib/n3TraegerOhneRecht1213.js", verlauf: "lib/verlauf.js", papierkorb: "modules/papierkorb/repository.js", glocken: "modules/notifications/repository.js",
  msgs: "state:msgs", teamPost: "state:dispomsgs", vorbereitungen: "modules/assistent/dauerauftragServer.js", lehren: "lib/erfahrung/repository.js", vorhersagen: "modules/zwillingRegler/verhalten/vorhersageRepository.js",
});

/** `innen(id)` : le lieu a un intérieur (lesen/innen/zuordnung.gen.json) ; sinon la ville n'y montre qu'une fiche et la rue est dans `haus`. */
export const inventar = (innen, module = MODULE_K3) => module.map((m) => ({
  id: `vm.${m.id}`, name: m.name, paket: "K3", schalter: "planspiel:ville_module_ressourcen_1222",
  haus: m.haus, orte: m.orte.filter(innen), nurFiche: m.orte.filter((o) => !innen(o)), etappe: ZUSATZ[m.id].etappe, objekt: ZUSATZ[m.id].objekt, ordner: [...ZUSATZ[m.id].ordner],
  quellen: m.quellen.map(([k, wort]) => ({ id: k, wort, herkunft: HERKUNFT[k] || null })), liestAuch: [],
  rueckweg: m.ansicht, sichtbar: [...m.rechte],
  kann: { lesen: true, faelle: true, grund: true, oeffnen: !!m.ansicht, schreiben: false }, nurFortschritt: false,
}));
