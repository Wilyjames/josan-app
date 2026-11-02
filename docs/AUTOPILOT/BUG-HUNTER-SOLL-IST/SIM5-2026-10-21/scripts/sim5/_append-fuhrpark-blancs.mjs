import { appendFileSync } from "node:fs";
import { join } from "node:path";
const RUN = join(new URL(".", import.meta.url).pathname.replace(/^\/([A-Za-z]):/, "$1:"), "..", "..");

const blancs = [
  {
    id: "BLANC-Fuhrpark-01",
    ligne: "Fuhrpark (chap. 11, 22.10 matin)",
    cause: "Chapitre 6 (chantiers A/B/C) non joué : origin/sim5/kap-06-planung n'existe pas sur origin, vérifié par git fetch au début ET en fin de passe (22.10, ~05h et ~06h). Les gestes de rattachement des trois véhicules (SIM5-VA/VB/VC) aux chantiers A/B/C, demandés à ce train, n'ont donc pu être tentés du tout.",
    ferme_quand: "la branche sim5/kap-06-planung existe sur origin et porte au moins les Baustellen A/B/C créées ; ce train fusionne alors origin/sim5/kampagne et joue le rattachement."
  },
  {
    id: "BLANC-Fuhrpark-02",
    ligne: "Fuhrpark (chap. 11, 22.10 matin)",
    cause: "S054.P04 sur SIM5-VA (restitution/Rückgabe) : une Rückgabe (Alice Muster, 145 km) a été signée et le sheet fermé sans refus le 21.10 à 21h45, mais une relecture à froid (nouvelle navigation) ne montre que 2 lignes Übernahme identiques et 0 ligne Rückgabe pour SIM5-VA. Un second essai isolé et propre dans cette passe (22.10, labels du sheet lus avant remplissage, toutes les cases cochées) a échoué différemment : le bouton de signature « Rückgabe verbindlich unterschreiben » n'est jamais apparu (0 bouton trouvé dans le sheet au moment du relevé), cause non identifiée. SIM5-VC (même mécanisme, Übernahme seule tentée) ne montre PAS ce problème : 1 seule ligne, cohérente. Pas assez cerné pour trancher entre une vraie perte d'écriture au moment de la Rückgabe et un artefact des essais répétés du 21.10 soir (plusieurs tentatives, timeouts, modals rouverts) : voir ist/kapitel-11.json, instance S054-M01, pour le détail complet et un repro à affiner.",
    ferme_quand: "une prochaine passe isolée lit le DOM du sheet en mode Rückgabe AVANT de remplir un seul champ (capture de tous les champs/labels requis), remplit sans ambiguïté de libellé, et confirme par un rechargement complet qu'une ligne Rückgabe apparaît — ou, si elle n'apparaît toujours pas avec un remplissage certainement correct, promeut le constat en écart ABW avec ce repro propre."
  },
  {
    id: "BLANC-Fuhrpark-03",
    ligne: "Fuhrpark (chap. 11, 22.10 matin)",
    cause: "S053-M02/M04 et la partie correspondante de S054-M02/M04 (Benoit et Daria, passagers de SIM5-VA/VB selon paket/03-FIXTURE-5-MA.json#vehicles — un seul 'driver' par véhicule, pas d'affectation Fuhrpark propre à un passager) : non joués faute d'objet à mesurer sous les comptes de ce train. Délégués à S1 (DEMANDES-MA.jsonl, instances S054-M02/M04) pour confirmer depuis leurs propres comptes p-sim5-m02/p-sim5-m04 qu'aucun écran ne leur est dû, ou qu'un écran existe et a été manqué.",
    ferme_quand: "S1 relit depuis p-sim5-m02 et p-sim5-m04 et répond dans DEMANDES-MA.jsonl ou COORDINATION.md."
  },
  {
    id: "BLANC-Fuhrpark-04",
    ligne: "Fuhrpark (chap. 11, 22.10 matin)",
    cause: "S056 (panne de B), les 5 instances M01..M05 : chacune commence par un geste salarié (« Salarié -> parcours véhicule -> signalement ») hors du compte p-rolle-fuhrpark dès le premier pas. Aucune n'a donc pu être jouée, même partiellement. Déléguées en bloc (DEMANDES-MA.jsonl) ; le volet Fuhrpark (ouvrir Ereignisse, estimation, passage à la direction, suivi statut/historique) suivra dès qu'un signalement existera sous n'importe quel sujet — M03 (conducteur de SIM5-VB, fixture) et M04 (passagère) sont les sujets les plus directement concernés par un véhicule B, la pertinence de M01/M02/M05 restant à trancher.",
    ferme_quand: "S1 joue au moins un signalement de panne sur SIM5-VB depuis un compte salarié, et ce train (ou sa prochaine passe) ouvre l'événement côté Fuhrpark."
  }
];

const lignes = blancs.map((b) => JSON.stringify(b));
appendFileSync(join(RUN, "BLANCS.jsonl"), lignes.join("\n") + "\n");
console.log(`${lignes.length} blancs ajoutés à BLANCS.jsonl`);
