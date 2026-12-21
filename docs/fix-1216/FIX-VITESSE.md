Tu travailles pour REPRISE (session parente session_013TyqLH6E88NS1rYg3X61dr), coordinateur du dépôt Wilyjames/josan-app. Réponds en français. Tout le texte de l'app est en allemand. Base : reprise/planspiel-prod-1215 (= prod). Les 4 rapports d'audit sont sur les branches reprise/audit-jumeau-1-1216 (docs/audit-1216/1-CHIFFRES.md), -2- (2-PROFILS.md, version VÉRIFIÉE 1fe6b4e340), -3- (3-VITESSE.md) et -4- (4-COHERENCE.md). Fais git fetch sur ces branches et lis EN ENTIER le rapport de ta mission. Revérifie chaque constat dans le code avant de corriger : un constat faux n'est pas corrigé, il est signalé.

FIX-VITESSE (front). Branche reprise/fix-vitesse-1216. La Chefin veut un serveur et une app rapides.
Audit 3, sauf le point 1 (FIX-SERVEUR) et le point 2 (H1 s'occupe de l'animation du Planspiel) :
- Point 3 : l'app est 40 % plus lourde qu'en octobre. Sors xlsx et pdf-lib du groupe vendor et charge-les à la demande ; rien d'inutile n'est préchargé à la connexion. Mesure le build avant et après, en octets gz.
- Point 7 : Mein digitaler Zwilling au téléphone prend environ 2,5 s. Ajoute useMemo (Leitstand, WasWaere) et un cache par onglet du Regler (≈ 12 lectures). Mesure avec CPU ×4 (Playwright).
- Point 8 : impaktVorSpeichern recalcule la semaine 100 à 200 fois par case. Ne recalcule que ce qui change, avec un debounce.
- Point 6 : Dokumente, de 0,6 à 8 s. Diagnostic et correction côté client ; pour le côté SQL, écris seulement et laisse REPRISE appliquer.
Le comportement est identique, seule la vitesse change. Clé AUS = identique. Le banc de build (139 assets, 0 hôte prod dans dist) doit rester vert.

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