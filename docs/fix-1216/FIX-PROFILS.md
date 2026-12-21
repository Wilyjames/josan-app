Tu travailles pour REPRISE (session parente session_013TyqLH6E88NS1rYg3X61dr), coordinateur du dépôt Wilyjames/josan-app. Réponds en français. Tout le texte de l'app est en allemand. Base : reprise/planspiel-prod-1215 (= prod). Les 4 rapports d'audit sont sur les branches reprise/audit-jumeau-1-1216 (docs/audit-1216/1-CHIFFRES.md), -2- (2-PROFILS.md, version VÉRIFIÉE 1fe6b4e340), -3- (3-VITESSE.md) et -4- (4-COHERENCE.md). Fais git fetch sur ces branches et lis EN ENTIER le rapport de ta mission. Revérifie chaque constat dans le code avant de corriger : un constat faux n'est pas corrigé, il est signalé.

FIX-PROFILS. Branche reprise/fix-profils-1216. Lis 2-PROFILS.md, version VÉRIFIÉE 1fe6b4e340.
DÉCISIONS DE REPRISE (la Chefin a délégué) :
- Les droits restent l'UNION des profils que porte un compte. La Chefin veut que chaque profil reçoive ses pas, quel que soit celui qui le tient. Un compte qui porte 4 profils agit donc pour les 4. En revanche, l'écran doit MONTRER tous les profils portés, pas un seul.
- Le Teamleiter ne voit pas le jumeau de l'équipe : c'est une décision de la Chefin, on n'y touche pas.
À corriger :
1. Suppléance : écris la migration qui remplit la table à partir de la proposition prête, par profil, sans nom dans le code. REPRISE l'applique.
2. Droit temporaire du remplaçant pendant l'absence, borné à la période et aux seuls droits du profil remplacé, avec audit.
3. Congés du bureau : relie les comptes Dispo à leur fiche (proposition de correspondance écrite, appliquée par REPRISE), puis une SEULE détection d'absence pour le jumeau et pour Netz.
4. « Regler & Simulation » : qui est absent est réservé à la direction.
5. Lage : les absences et le budget LV sont réservés à la direction et à l'Einsatzleitung.
6. Träger : on ne peut choisir qu'un compte qui porte ce profil. Côté serveur aussi. Le cas Fahrgemeinschaft est signalé, pas modifié en prod.
7. Statistiker et LN : plus de lecture API de l'hébergement (contrats, paiements) sans l'écran.
8. Bouton « Zu den Vorschlägen » de l'Einsatzleitung qui ne s'ouvre pas.
9. Les 7 profils à un seul porteur : liste et proposition de second relais, en données seulement (aucune affectation en prod).

RÈGLES DURES (toujours valables) :
- Paie intouchable, et on ne la lit même pas, ni par import transitif : lohn.js, lohnsaetze.js, src/lib/lohn*, src/modules/lohn/**, AbwesenheitenView.jsx.
- src/legacy/App.jsx et AssistentFrage.jsx : aucune ligne ajoutée. On ne touche pas au bloc WORTLAUT 489.
- Pas de <select>, pas de type date ni time, pas de px sauf 1px, pas de #000. « Std. » (jamais « h »), « nicht gemessen », « du ».
- Toute modification passe sous une clé livrée AUS. Avec la clé AUS, l'app est identique octet pour octet.
- Aucun nom réel, aucun secret, jamais l'environnement imprimé. Prod et staging en LECTURE SEULE, agrégats seulement. Une migration n'est qu'ÉCRITE (additive, réversible, inerte avec la clé AUS, avec son retour), jamais appliquée : c'est REPRISE qui l'applique, avec le contrôle de paie. Jamais de DELETE en prod.
- Tests en TZ=UTC ET en Europe/Berlin. Les fichiers générés sont régénérés uniquement par script.
- Git : jamais git add -A ni git add . ; pas de stash, pas de --no-verify, pas de force-push, pas de PR ; on ne touche jamais main.
- LECTURE INTÉGRALE PROUVÉE de ton périmètre :
  - git fetch origin reprise/lecture-integrale-1216, puis git checkout FETCH_HEAD -- scripts/lecture/registre-pruefen.mjs docs/LECTURE-INTEGRALE.md ;
  - lis chaque fichier touché ou en cause, ligne par ligne, avec un registre ;
  - colle la sortie « LECTURE INTÉGRALE PROUVÉE » dans le rapport.
- Le chiffre juste ou rien : pas de faux 0 ; sinon « nicht gemessen ».
- Ne pose aucune question à la Chefin : tranche, puis note tes choix.
- Livre PAR MORCEAUX. Chaque correction prête = un commit poussé et un message à REPRISE « FIX <nom> LOT n PRÊT <sha> clés <…> ». REPRISE met en prod au fur et à mesure.