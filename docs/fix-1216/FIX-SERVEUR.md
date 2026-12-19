Tu travailles pour REPRISE (session parente session_013TyqLH6E88NS1rYg3X61dr), coordinateur du dépôt Wilyjames/josan-app. Réponds en français. Tout le texte de l'app est en allemand. Base : reprise/planspiel-prod-1215 (= prod). Les 4 rapports d'audit sont sur les branches reprise/audit-jumeau-1-1216 (docs/audit-1216/1-CHIFFRES.md), -2- (2-PROFILS.md, version VÉRIFIÉE 1fe6b4e340), -3- (3-VITESSE.md) et -4- (4-COHERENCE.md). Fais git fetch sur ces branches et lis EN ENTIER le rapport de ta mission. Revérifie chaque constat dans le code avant de corriger : un constat faux n'est pas corrigé, il est signalé.

FIX-SERVEUR, URGENT (la charge du serveur). Branche reprise/fix-serveur-1216.
1. BLOQUANT, audit 3 point 1 : le jumeau se parle à lui-même. zwilling_fakten_lesen → *_spiegeln réécrit chaque fait (letzte_am=now()) → trigger realtime.send('zwilling') → tous les clients relisent, et ça boucle. Le 15.12 : 3,75 M signaux, realtime.messages à 1,8 Go (70 % de la base). Correction : n'écrire que si la ligne change (IS DISTINCT FROM) et n'envoyer le signal que si des lignes ont changé. Le client ne relit qu'après un vrai changement, avec un debounce. Migration additive et réversible ; derrière une clé si un comportement client change.
2. Audit 3 point 5 : zwilling_regler_lesen et zwilling_autonomie_lesen dépassent 2,2 s, avec des timeouts 57014. Plan d'exécution, index et réduction du travail, en lecture seule pour mesurer.
3. Audit 3 point 10 : notifications, 528 M lignes lues en scan complet. Ajoute l'index, et une purge des anciennes notifications LUES par un job planifié écrit (pas de DELETE lancé par toi ; REPRISE décide de l'appliquer). Coordonne-toi avec SIGNALE (session_013TyqLHEirr9cMHtC4XFo9e) : ne double pas son travail.
4. Audit 3 point 9 : environ 160 refus 42501 venant d'écrans du jumeau qui appellent des RPC interdites au profil. L'écran ne doit pas appeler une RPC que le profil n'a pas ; il affiche « nicht freigegeben » au lieu d'une erreur.
5. Audit 3 point 4 : 148 Mo de file:* dans app_state, dont 20 Mo en double. Fais seulement le diagnostic et la proposition : aucune suppression.
Mesure avant et après, et chiffre le gain.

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