// Train Kraftstoff (SIM5, 21.10 soir) : ecrit RUN/ist/kapitel-15.json a partir
// du plan de jeu reel + de la preuve d'ecran S074-S077-bloque/rapport.json.
import { writeFileSync, readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ICI = dirname(fileURLToPath(import.meta.url));
const RUN = join(ICI, "..", "..");
const plan = JSON.parse(readFileSync(join(RUN, "PLAN-DE-JEU.json"), "utf8"));
const preuve = JSON.parse(readFileSync(join(RUN, "evidence", "S074-S077-bloque", "rapport.json"), "utf8"));

const TITRES = {
  S073: "Le salarié prépare sa demande",
  S074: "Le service examine puis décide",
  S075: "Le versement est consigné puis le Tankbeleg arrive",
  S076: "Le service lit et reprend le justificatif",
  S077: "Nous affectons le coût et suivons le reste",
};

const MISSION = { M01: "A", M03: "B", M05: "C" };
const MONTANT_PROPOSE = { M01: "28,00 EUR (2800 cts)", M03: "21,00 EUR (2100 cts)", M05: "35,00 EUR (3500 cts)" };
const MONTANT_VERSE = { M01: "30,00 EUR (3000 cts)", M03: "25,00 EUR (2500 cts)", M05: "35,00 EUR (3500 cts)" };

const BLANC_S073 = {
  cause: "Geste salarié (profil mitarbeiter) : « Mitarbeiter → Anträge → Kraftstoff → Neue Anfrage » appartient aux comptes p-sim5-m0x, prêtés à S1 SEULE (CONSIGNES-SIM5.md §4, PERIMETRES-SIM5.md). Le train Kraftstoff n'ouvre que p-rolle-kraftstoff, jamais un compte salarié. Écrit dans DEMANDES-MA.jsonl de la branche sim5/kap-15-kraftstoff.",
  ferme_quand: "S1 joue cette instance sous son propre compte p-sim5-m0x, dépose la preuve dans RUN/evidence/, et le train Kraftstoff relit la preuve (la demande doit réapparaître dans le Leitstand p-rolle-kraftstoff, ancre kraftstoff.leitstand) pour conclure le verdict de son kapitel.",
};

function blancDependance(step, subject) {
  const mission = MISSION[subject];
  const base = `Dépend de S073 (créé par le salarié, compte p-sim5-${subject.toLowerCase()}, DELEGUE_MA — voir ci-dessus), qui n'a pas encore été joué : vérifié EN DIRECT (BROWSER_STAGING, ${preuve.quand}, build_servi ${preuve.build_servi}) sur l'écran réel du Leitstand Kraftstoff (p-rolle-kraftstoff, /fuel, ancre kraftstoff.leitstand) — ${preuve.ligne_compteur_anfragen}, recherche des 5 identités du jeu (${preuve.recherche_noms_jeu.join(", ")}) : ${preuve.occurrences_noms_jeu_trouvees} occurrence(s). ${preuve.conclusion} Preuve : evidence/S074-S077-bloque/rapport.json, evidence/S074-S077-bloque/ks-ansicht-onglets.png.`;
  const chain = step === "S074" ? ""
    : step === "S075" ? " Dépend aussi de S074 (décision Kraftstoff sur la proposition), non jouée pour la même raison."
    : step === "S076" ? " Dépend aussi de S075 (versement consigné), non jouée pour la même raison."
    : " Dépend aussi de S075 et S076, non jouées pour la même raison.";
  const mission_note = mission
    ? ` Mission ${mission} (M0${subject.slice(-1)}) : proposition attendue ${MONTANT_PROPOSE[subject]}${step !== "S074" ? `, versement consigné attendu ${MONTANT_VERSE[subject]}` : ""} — à mesurer une fois la chaîne ouverte, jamais recopié ici tant que non observé.`
    : " Sujet sans montant chiffrable distinct dans ATTENDUS-PAR-INSTANCE.json (seules A/B/C = M01/M03/M05 portent un fuel_baseline) : se référer au texte source (02-SOLL-144-ETAPES.json) une fois la chaîne ouverte.";
  const noteS075Mitarbeiter = step === "S075"
    ? " ATTENTION pour la reprise : S075 porte aussi un second geste mitarbeiter (« salarié → Meine Anfragen → dépôt du justificatif »), distinct de S073, qu'aucun compte du train Kraftstoff ne peut jouer — déjà annoncé à S1 dans DEMANDES-MA.jsonl pour quand la chaîne sera ouverte. Ne pas conclure PASS sur ce volet sans la preuve mitarbeiter correspondante."
    : "";
  return { cause: base + chain + mission_note + noteS075Mitarbeiter, ferme_quand: `S073 (et les étapes amont listées) jouées et visibles au Leitstand p-rolle-kraftstoff ; rejouer alors ${step} sous ce même compte, preuve BROWSER_STAGING à l'appui.` };
}

const instances = plan.instances
  .filter((i) => i.chapitre && i.chapitre.numero === 15)
  .map((i) => {
    const [step, subject] = i.id.split("-");
    const titre = TITRES[step];
    const delegue = step === "S073";
    return {
      id: i.id,
      chapitre: 15,
      scope: "PAR_MA",
      subject,
      status: delegue ? "DELEGUE_MA" : "BLOCKED_ENV",
      required_assertion_ids: i.required_assertion_ids,
      titre,
      expected_actor_mode: i.expected_actor_mode,
      ist: {},
      blanc: delegue ? BLANC_S073 : blancDependance(step, subject),
    };
  });

const compteurs = {
  instances: instances.length,
  PASS: 0,
  FAILED: 0,
  BLOCKED_ENV: instances.filter((i) => i.status === "BLOCKED_ENV").length,
  NOT_RUN: 0,
  BLOCKED_CALENDAR: 0,
  SOLL_TO_DECIDE: 0,
  DELEGUE_MA: instances.filter((i) => i.status === "DELEGUE_MA").length,
};

const doc = {
  schema: "sim5-kapitel-v1",
  run_id: "SIM5-2026-10-21",
  chapitre: 15,
  chapitre_title: "Kraftstoff traite une demande jusqu’au justificatif",
  ligne: "TRAIN-Kraftstoff",
  mesure_le: preuve.quand,
  build_servi: preuve.build_servi,
  staging: "https://josan-app-staging.josan-cockpit.workers.dev",
  divergence_comptage_contrat: "Aucune : PLAN-DE-JEU.json donne exactement 25 instances pour le chapitre 15 (S073 a S077, 5 sujets M01..M05 chacun), verifie directement dans le fichier.",
  resume: "0 PASS, 0 FAILED, 20 BLOCKED_ENV, 5 DELEGUE_MA sur 25 instances. Essai de fumee REUSSI (p-rolle-kraftstoff ouvert, maison posee, evidence/fumee-p-rolle-kraftstoff/) : la connexion fonctionne sur ce poste, contrairement au train LN. S073 (etape 73, geste du salarie \"Mitarbeiter -> Antraege -> Kraftstoff -> Neue Anfrage\") est hors de portee du train (compte p-sim5-m0x, reserve a S1) : ses 5 instances sont ecrites DELEGUE_MA et versees a DEMANDES-MA.jsonl, avec les montants km/consommation/prix de la fixture pour les 3 missions reelles (A=M01, B=M03, C=M05). S074 a S077 (20 instances, mon compte p-rolle-kraftstoff) dependent toutes de S073 au minimum : VERIFIE EN DIRECT (BROWSER_STAGING) sur le Leitstand Kraftstoff reel que les 9 demandes actuellement ouvertes n'appartiennent a aucune des 5 identites du jeu (Muster/Beispiel) -- S073 n'a donc pas encore ete joue par une autre ligne non plus. Les 20 instances restent BLOCKED_ENV, nommees, avec le point de reprise exact. Aucun ecart (ABW) : rien n'a pu etre mesure a l'ecran sur le flux Kraftstoff lui-meme faute d'objet de jeu existant, et cet objet n'est pas du ressort de ce compte (semeur uniquement sur SES comptes, jamais sur un compte salarie).",
  instances,
  compteurs,
};

const out = join(RUN, "ist", "kapitel-15.json");
writeFileSync(out, JSON.stringify(doc, null, 2) + "\n");
console.log("ecrit:", out);
console.log(JSON.stringify(compteurs));
