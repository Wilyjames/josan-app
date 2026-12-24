#!/usr/bin/env node
// ============================================================
//  scripts/c2-maxalter/maxalter.mjs (compte 2, fenêtre C2-MAXALTER, lot F6, 19.12.2026)
//  PROPOSITION PAR DÉFAUT de la durée de validité (`maxAlter`, minutes) de chacune des 15 sources du registre
//  src/modules/v2/anschluss/quellen.js (LISTE-RESTE-V2-1218 §H : « proposition par défaut à écrire par la coordination »).
//
//  Ce script est la SEULE source de la table docs/v2-1216/quellen/maxalter.gen.json :
//    node scripts/c2-maxalter/maxalter.mjs          → écrit la table
//    node scripts/c2-maxalter/maxalter.mjs --check  → n'écrit rien ; code 1 si la table n'est pas à jour, si une source
//                                                     du registre manque ou est en trop, ou si un BELEG (fichier:ligne) ne
//                                                     dit plus ce qu'on lui fait dire.
//  Aucune activation : rien dans src/ n'importe la table ; `quellenZeit` reste appelé sans `maxAlter` (aucune clé allumée).
//  Lecture seule du dépôt. Aucun fichier de paie lu.
// ============================================================
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { istPaie } from "../lib/paie-pfad.mjs";   // I173 : liste complète, insensible à la casse, testée AVANT lecture

const WURZEL = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
export const ZIEL = "docs/v2-1216/quellen/maxalter.gen.json";

const MIN = 1, STD = 60 * MIN, TAG = 24 * STD;

// 23.12 : la carte temps réel est GÉNÉRÉE, ses lignes bougent à chaque clé ajoutée ; sa ligne se cherche, l'ancre exacte reste exigée plus bas.
const karteOrt = (muss) => `src/lib/echtzeitKarte.js:${readFileSync(new URL("../../src/lib/echtzeitKarte.js", import.meta.url), "utf8").split("\n").findIndex((l) => l.includes(muss + ":")) + 1}`;
// Les preuves : chaque fichier:ligne doit contenir `muss` (vérifié à chaque génération et à chaque --check).
export const BELEGE = Object.freeze({
  regelkreis: { ort: "src/modules/zwillingRegler/conceptReste/frische.js:22", muss: "REGELKREIS_FRISCH_MIN = 30", sagt: "la file se relit toutes les minutes ; au-delà de 30 Min. l'Ist n'est plus sûr" },
  frisch24: { ort: "src/modules/zwillingRegler/stundenKette.js:117", muss: "FRISCH_STUNDEN = 24", sagt: "Q1 #66 : une valeur est « veraltet » après 24 Std." },
  horizont24: { ort: "src/modules/v2/zeit/zeitachse.js:28", muss: 'key: "24h", bis: TAG', sagt: "horizon « 24h » : genau je Zeitfenster" },
  horizont7: { ort: "src/modules/v2/zeit/zeitachse.js:29", muss: 'key: "7t", bis: 7 * TAG', sagt: "horizon « 7t » : ganzer Plan" },
  konzept24: { ort: "docs/v2-1216/concept/JOSAN-Jumeau-numerique-V2.md:932", muss: "| Prochaines 24 h |", sagt: "concept 13.1 : départs, confirmations, ressources retenues, délais de secours" },
  konzept7: { ort: "docs/v2-1216/concept/JOSAN-Jumeau-numerique-V2.md:933", muss: "| 7 jours |", sagt: "concept 13.1 : planning complet, repos, hébergement, stock, effectifs" },
  konzeptAkt: { ort: "docs/v2-1216/concept/JOSAN-Jumeau-numerique-V2.md:937", muss: "Les actes réels retrouvent obligatoirement l’état présent", sagt: "concept 13.1 : un acte réel relit l'état présent avant d'agir" },
  konzeptVeraltet: { ort: "docs/v2-1216/concept/JOSAN-Jumeau-numerique-V2.md:954", muss: "| Périmée |", sagt: "concept 13.3 : périmée → invalider les décisions dont elle est une condition ferme" },
  echtAntraege: { ort: karteOrt('"state:antraege"'), muss: '"state:antraege"', sagt: "Abwesenheiten : relu en temps réel quand la clé change" },
  echtVerf: { ort: karteOrt('"state:verf"'), muss: '"state:verf"', sagt: "Verfügbarkeit : relu en temps réel" },
  echtWoche: { ort: karteOrt('"plan:week:"'), muss: '"plan:week:"', sagt: "Wochenplan : relu en temps réel" },
  echtFuhrpark: { ort: karteOrt('"state:fuhrpark"'), muss: '"state:fuhrpark"', sagt: "Fuhrpark : relu en temps réel" },
  fsWarnung: { ort: "src/lib/zwilling/drahtT15.js:37", muss: "nächsten 30 Tagen ab", sagt: "Führerschein : alerte 30 jours avant l'échéance" },
  vertretungNichtGelesen: { ort: "src/modules/v2/anschluss/zusatz.js:11", muss: "Vertretungsplan (Büro) : non lu", sagt: "le Vertretungsplan n'est pas lu par la V2 (sa source passe par la paie)" },
  schulungRelais: { ort: "src/modules/v2/anschluss/quellen.js:17", muss: "Daten noch nicht im Relais", sagt: "Schulungen : données pas encore dans le relais" },
  zeitStempel: { ort: "src/modules/v2/anschluss/appStand.js:27", muss: "alt[k] !== neu[k]", sagt: "l'heure de lecture n'avance que si la RÉFÉRENCE change" },
  neuLesen: { ort: "src/modules/v2/anschluss/zusatz.js:22",   /* :21 → :22 : ligne d'import ajoutée par d1c4f8e6b4 (RACCORD C1 n° 27) */ muss: "NEU_LESEN_MS = 5 * 60 * 1000", sagt: "Fuhrpark, Material, Unterkünfte, Katalog : relus au plus toutes les 5 Min." },
});

// La proposition : une ligne par source, DANS L'ORDRE du registre quellen.js.
export const VORSCHLAG = Object.freeze([
  { name: "Wochenplan", minuten: 24 * STD, belege: ["frisch24", "horizont24", "konzept24", "echtWoche"],
    warum: "Le plan change chaque jour (Schichten, Besetzung) ; chaque changement arrive en temps réel et remet l'heure à zéro. Sans changement reçu depuis 24 Std., on ne sait plus si le plan des prochaines 24 Std. est encore celui-là.",
    folge: "Au-delà de 24 Std. : « veraltet » ; les verdicts Personal, Fahrzeug, Betten, Material (sources obligatoires) ne peuvent plus dire « bereit »." },
  { name: "Stammdaten", minuten: 7 * TAG, belege: ["horizont7", "konzept7"],
    warum: "Liste des Mitarbeiter (id, nom, sigle) : change à l'embauche ou au départ, pas d'une heure à l'autre. Une relecture par semaine couvre l'horizon « 7 jours » du concept.",
    folge: "Au-delà de 7 Tage : « veraltet » ; le verdict Personal ne dit plus « bereit »." },
  { name: "Qualifikationen", minuten: 7 * TAG, belege: ["horizont7", "konzept7"],
    warum: "Les qualifications portent leurs propres dates de validité (jugées au jour par qualifikationAm) ; la liste elle-même change rarement. Une relecture par semaine suffit pour le plan de 7 jours.",
    folge: "Au-delà de 7 Tage : « veraltet » ; le verdict Personal ne dit plus « bereit »." },
  { name: "Mitarbeiter-Dokumente", minuten: 7 * TAG, belege: ["horizont7", "konzept7"],
    warum: "Les pièces portent leur date d'échéance (jugée au jour) ; un nouveau dépôt est rare. Même rythme que les qualifications.",
    folge: "Au-delà de 7 Tage : « veraltet » ; source non obligatoire : aucun verdict bloqué, l'écran le dit." },
  { name: "Abwesenheiten", minuten: 24 * STD, belege: ["frisch24", "horizont24", "konzept24", "echtAntraege"],
    warum: "Une absence du jour (krank) arrive en temps réel et remet l'heure à zéro ; maxAlter ne remplace pas ce canal. Sans changement reçu depuis 24 Std., les prochaines 24 Std. ne sont plus sûres.",
    folge: "Au-delà de 24 Std. : « veraltet » ; le verdict Personal ne dit plus « bereit ». Jamais de motif affiché, seulement « abwesend »." },
  { name: "Schulungen", minuten: 7 * TAG, belege: ["horizont7", "konzept7", "schulungRelais"],
    warum: "Les formations sont planifiées des jours à l'avance ; une relecture par semaine couvre le plan de 7 jours.",
    folge: "Au-delà de 7 Tage : « veraltet ». Aujourd'hui sans effet : la donnée n'est pas encore dans le relais (« nicht gelesen »)." },
  { name: "Verfügbarkeit", minuten: 24 * STD, belege: ["frisch24", "horizont24", "konzept24", "echtVerf"],
    warum: "Les disponibilités annoncées changent au jour le jour et arrivent en temps réel. Même règle que le Wochenplan.",
    folge: "Au-delà de 24 Std. : « veraltet » ; source non obligatoire : aucun verdict bloqué, l'écran le dit." },
  { name: "Fahrzeuge", minuten: 7 * TAG, belege: ["horizont7", "konzept7", "echtFuhrpark"],
    warum: "Le parc (liste des véhicules) change rarement ; l'affectation du jour est une source à part (Fahrzeug-Zuordnungen).",
    folge: "Au-delà de 7 Tage : « veraltet » ; le verdict Fahrzeug ne dit plus « bereit »." },
  { name: "Fahrzeug-Zuordnungen", minuten: 24 * STD, belege: ["frisch24", "horizont24", "konzept24", "echtFuhrpark"],
    warum: "Qui prend quel véhicule change chaque jour (concept 13.1 « ressources retenues » sur 24 h).",
    folge: "Au-delà de 24 Std. : « veraltet » ; le verdict Fahrzeug ne dit plus « bereit »." },
  { name: "Führerscheine", minuten: 7 * TAG, belege: ["horizont7", "fsWarnung"],
    warum: "Le permis porte sa date d'échéance ; l'alerte part 30 jours avant. Une relecture par semaine laisse au moins quatre relectures avant l'échéance.",
    folge: "Au-delà de 7 Tage : « veraltet » ; source non obligatoire : aucun verdict bloqué, l'écran le dit." },
  { name: "Unterkünfte", minuten: 24 * STD, belege: ["frisch24", "horizont24", "konzept24", "neuLesen"],
    warum: "Les Belegungen (arrivées, départs) changent chaque jour ; la V2 relit au plus toutes les 5 Min. quand l'écran est ouvert.",
    folge: "Au-delà de 24 Std. : « veraltet » ; le verdict Betten ne dit plus « bereit »." },
  { name: "Material", minuten: 7 * TAG, belege: ["horizont7", "konzept7", "neuLesen"],
    warum: "L'inventaire (articles) change rarement ; les sorties et entrées du jour sont la source Material-Bewegungen.",
    folge: "Au-delà de 7 Tage : « veraltet » ; le verdict Material ne dit plus « bereit »." },
  { name: "Material-Bewegungen", minuten: 24 * STD, belege: ["frisch24", "horizont24", "konzept24", "neuLesen"],
    warum: "Les mouvements (Ausgabe, Rückgabe) changent chaque jour ; le stock des prochaines 24 Std. en dépend.",
    folge: "Au-delà de 24 Std. : « veraltet » ; le verdict Material ne dit plus « bereit »." },
  { name: "Vertretungsplan", minuten: 24 * STD, belege: ["frisch24", "horizont24", "konzept24", "vertretungNichtGelesen"],
    warum: "Plan de remplacement du bureau, refait chaque jour (Tagesbericht).",
    folge: "Au-delà de 24 Std. : « veraltet ». Aujourd'hui sans effet : la V2 ne le lit pas (« nicht gelesen »), sauf s'il est déposé par un appelant (Planspiel)." },
  { name: "Zwilling-Katalog", minuten: 30 * MIN, belege: ["regelkreis", "konzeptAkt", "neuLesen"],
    warum: "Le catalogue dit quels gestes peuvent partir seuls et à quel niveau. Avant un acte réel, l'état présent doit être relu (concept 13.1) ; la boucle de régulation tient l'Ist pour sûr 30 Min. (frische.js).",
    folge: "Au-delà de 30 Min. : « veraltet » ; le verdict Autonomie ne dit plus « bereit » tant qu'on n'a pas relu (« neu lesen »)." },
]);

// Les autres valeurs déjà proposées ailleurs, et pourquoi elles ne sont PAS des maxAlter (axe différent).
export const ABGLEICH = Object.freeze([
  { wo: "reprise/c2-chiffres-1219 · src/modules/v2/modell/achsen62.js STANDARD_FRISCHE", werte: "frischMin 5 · veraltetMin 60", urteil: "Seuils du second axe de qualification d'UNE mesure (modell/messung.js frische), pas l'âge de lecture d'une source. Appliqués comme maxAlter, 60 Min. rendraient « veraltet » toute source stable sans changement depuis une heure (appStand.js:26 n'horodate que les changements) : rejeté pour maxAlter." },
  { wo: "reprise/c2-einstellen-a-1219 · src/modules/v2/modell/voreinstellung.js", werte: "frischMin 30 · veraltetMin 24 Std.", urteil: "Même axe (frische d'une mesure). Ses 24 Std. ont la même source que notre palier « Betrieb » (stundenKette.js:115) : cohérent. Ses 30 Min. = notre Zwilling-Katalog (frische.js:22) : cohérent." },
  { wo: "reprise/c2-zeit-1219 · src/modules/v2/zeit/genau.js ALTER_STUFEN", werte: "frisch 60 · tag 1440", urteil: "Score de fiabilité (13.3) : retire des points selon l'âge et laisse « veraltet » à un maxAlter DÉCIDÉ. Pas de contradiction : la table d'ici est ce maxAlter." },
  { wo: "compte 1 · src/modules/v2/anschluss/quellenZeit.js:75", werte: "maxAlter[name] en minutes entières, sinon null", urteil: "Format respecté : la table donne des entiers de minutes, clés = noms du registre." },
]);

const zeitText = (m) => (m % TAG === 0 ? `${m / TAG} Tage` : m % STD === 0 ? `${m / STD} Std.` : `${m} Min.`);
const stufe = (m) => (m <= STD ? "Handeln" : m <= TAG ? "Betrieb" : "Stamm");

function belegPruefen(key) {
  const b = BELEGE[key];
  if (!b) throw new Error(`Beleg inconnu : ${key}`);
  const [datei, zeile] = b.ort.split(":");
  if (istPaie(datei) || /(^|\/)lohn/i.test(datei)) throw new Error(`Beleg ${key} : ${datei} est un chemin de paie, jamais lu`);   // I173
  const z = readFileSync(join(WURZEL, datei), "utf8").split("\n")[Number(zeile) - 1] || "";
  if (!z.includes(b.muss)) throw new Error(`Beleg ${key} : ${b.ort} ne contient plus « ${b.muss} »`);
  return { ort: b.ort, sagt: b.sagt };
}

export async function tabelleBauen() {
  const { QUELLEN } = await import(pathToFileURL(join(WURZEL, "src/modules/v2/anschluss/quellen.js")).href);
  const namen = QUELLEN.map((q) => q.name);
  const vorschlag = VORSCHLAG.map((v) => v.name);
  if (JSON.stringify(namen) !== JSON.stringify(vorschlag)) throw new Error(`Sources : registre ${JSON.stringify(namen)} ≠ proposition ${JSON.stringify(vorschlag)}`);
  const quellen = VORSCHLAG.map((v) => {
    if (!Number.isInteger(v.minuten) || v.minuten <= 0) throw new Error(`${v.name} : minutes invalides`);
    const q = QUELLEN.find((x) => x.name === v.name);
    return { name: v.name, minuten: v.minuten, text: zeitText(v.minuten), stufe: stufe(v.minuten), pflicht: q.pflicht, belege: v.belege.map(belegPruefen), warum: v.warum, folge: v.folge };
  });
  return {
    _was: "Proposition par défaut de la durée de validité (maxAlter, minutes) des 15 sources V2 — LISTE-RESTE-V2-1218 §H. GÉNÉRÉ : ne pas éditer, lancer node scripts/c2-maxalter/maxalter.mjs.",
    _generiert_von: "scripts/c2-maxalter/maxalter.mjs",
    status: "Vorschlag — nicht aktiviert (keine Quelle liest diese Tabelle, kein Schalter an)",
    einheit: "Minuten",
    messpunkt: "Uhrzeit, zu der das Relais (anschluss/appStand.js) die Quelle zuletzt GEÄNDERT erhalten hat",
    maxAlter: Object.fromEntries(quellen.map((q) => [q.name, q.minuten])),
    quellen,
    abgleich: ABGLEICH,
  };
}

export const serialisieren = (t) => JSON.stringify(t, null, 2) + "\n";

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
  const pruefen = process.argv.includes("--check");
  try {
    const neu = serialisieren(await tabelleBauen());
    const pfad = join(WURZEL, ZIEL);
    if (pruefen) {
      let alt = null;
      try { alt = readFileSync(pfad, "utf8"); } catch { alt = null; }
      if (alt !== neu) { console.error(`maxalter --check : ${ZIEL} n'est pas à jour (lancer node scripts/c2-maxalter/maxalter.mjs)`); process.exit(1); }
      console.log(`maxalter --check : ${ZIEL} à jour (15 sources, belege vérifiés)`);
    } else {
      mkdirSync(dirname(pfad), { recursive: true });
      writeFileSync(pfad, neu);
      console.log(`maxalter : ${ZIEL} écrit`);
    }
  } catch (e) {
    console.error(`maxalter : ${e.message}`);
    process.exit(1);
  }
}
