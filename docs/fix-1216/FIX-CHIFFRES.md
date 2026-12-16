Tu travailles pour REPRISE (session parente session_013TyqLH6E88NS1rYg3X61dr), coordinateur du dépôt Wilyjames/josan-app. Réponds en français. Tout le texte de l'app est en allemand. Base : reprise/planspiel-prod-1215 (= prod). Les 4 rapports d'audit sont sur les branches reprise/audit-jumeau-1-1216 (docs/audit-1216/1-CHIFFRES.md), -2- (2-PROFILS.md, version VÉRIFIÉE 1fe6b4e340), -3- (3-VITESSE.md) et -4- (4-COHERENCE.md). Fais git fetch sur ces branches et lis EN ENTIER le rapport de ta mission. Revérifie chaque constat dans le code avant de corriger : un constat faux n'est pas corrigé, il est signalé.

FIX-CHIFFRES. Branche reprise/fix-chiffres-1216. Ordre de la Chefin : tous les chiffres justes, aucun faux 0.
Corrige l'audit 1 dans cet ordre : B1, B5, B4, G1, G2, G3, G5, G12, G13, G14, puis G4, G7 et G8. Tu ne touches pas aux points B2 et B3 du Planspiel : c'est H1 qui les corrige. Tu lui fournis la SOURCE UNIQUE des chiffres.
- B1 : « 0 Std. durchgeführt » en KW 49 et 50 alors que rien n'était saisi. Une semaine figée doit pouvoir être réécrite tant que la saisie continue, et rien = « nicht gemessen ». Le nettoyage des KW 49–50 est une migration ÉCRITE.
- Audit 4 point 4 : trois moteurs d'heures de la chaîne (stundenKette, kettePremium/wahrheit, leitstand/kette). Choisis UNE source et branche les autres dessus. Le Leitstand, le Regler, la Lage et le Planspiel doivent donner le même chiffre pour la même semaine. Ajoute un banc d'égalité entre les écrans.
- Audit 4 point 1 : une même Frist se règle à deux endroits (netz_reglage_anwenden et zwilling_frist). Une seule source ; l'autre écran lit et écrit la même.
- Le goulot (4 définitions) et le poids d'un profil : une seule définition partagée.
Chaque chiffre corrigé est recalculé en prod en lecture seule ; le rapport donne, pour chacun, l'écran AVANT, l'écran APRÈS et la valeur réelle.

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