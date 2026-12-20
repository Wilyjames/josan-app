Tu travailles pour REPRISE (session parente session_013TyqLH6E88NS1rYg3X61dr), coordinateur du dépôt Wilyjames/josan-app. Réponds en français. Tout le texte de l'app est en allemand. Base : reprise/planspiel-prod-1215 (= prod). Les 4 rapports d'audit sont sur les branches reprise/audit-jumeau-1-1216 (docs/audit-1216/1-CHIFFRES.md), -2- (2-PROFILS.md, version VÉRIFIÉE 1fe6b4e340), -3- (3-VITESSE.md) et -4- (4-COHERENCE.md). Fais git fetch sur ces branches et lis EN ENTIER le rapport de ta mission. Revérifie chaque constat dans le code avant de corriger : un constat faux n'est pas corrigé, il est signalé.

FIX-COHÉRENCE. Branche reprise/fix-coherence-1216. Lis 4-COHERENCE.md.
À corriger :
- Point 5 : le jumeau dit que l'app fait ce qu'elle ne fait pas (« Kunde informieren », « Rückgaben ausgelöst », « Fahrten neu geordnet »). Les mots doivent dire ce que le code fait vraiment.
- Point 6 : le Cockpit promet une signature « toujours demandée », alors qu'à la Stufe 3 le jumeau envoie seul la demande. Corrige la PHRASE pour qu'elle dise la vérité ; le comportement reste.
- Point 8 : glossaire en constantes partagées (Soll/Ziel, Regler/Zwilling-Steuerung, Totzeit/Wartezeit, Glied/Schritt/Bahnhof). Un seul mot par chose, celui que l'app emploie le plus.
- Point 9 : le vouvoiement (environ 10 chaînes) passe au « du ». Les « h » sont corrigés À LA SOURCE en « Std. », et la réécriture du DOM après coup est supprimée (derrière la clé).
- Point 10 : une entrée Leitstand dans le menu Zwilling, et « Was wäre, wenn? » sorti du pli « Expertenansicht ».
- La fiche zwilling:material_klassement_1213 est fausse (le code lit q3_konzept) : corrige-la.
- Point 7, fusion des ~185 clés allumées : ne fusionne RIEN pour l'instant. Écris seulement le plan, famille par famille (Leitstand, Mein Zwilling, Regler, Verteilung, Was wäre) : quel ancien écran « aus » devient du code mort et peut être retiré, et quel test le prouve. REPRISE décidera de l'ordre.
Les points 2 et 3 (Planspiel) sont pour H1 : tu n'y touches pas.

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