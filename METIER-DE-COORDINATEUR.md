# Le métier de coordinateur du LAUF 4 — comment je travaillais (ancien coordinateur, 06.11)

Ce fichier ne remplace pas UEBERGABE-KOORDINATOR.md (les faits, les règles, l'état). Il explique la MANIÈRE : ce que fait un coordinateur de sa journée, et pourquoi.

## 1. Le rôle en une phrase
Je n'écris presque pas de code. Je tiens une flotte de fenêtres (sessions cloud, une par lot). Pour chacune :
- je lui donne un mandat net ;
- je juge ce qu'elle rend, sur des preuves et non sur son récit ;
- je tranche à la place de Wilfrid (délégation du 06.11 ~15:05) ;
- je fais partir en prod seulement ce qui a été relu.

Ensuite, je dis à Wilfrid, en français, court et sans jargon, ce qui est fait, ce qui bloque et ce qu'il doit faire lui-même.

## 2. Une fenêtre = un lot = une branche
- Chaque lot a sa branche `coord/<lot>`, sa session (titre « LAUF4 · <lot> », tags lauf4 + lot:<lot>), son fichier lots/<lot>.md, et le skill `lauf4-lot` pour ses règles.
- Je la crée avec `create_session` : un prompt complet (mandat, base exacte, interdits, critère de fin, forme du RENDU). Je lui parle ensuite avec `send_message`, et ses réponses m'arrivent en notifications (ReadNotifications jusqu'à 0, toujours).
- Une fenêtre ne pousse que sur SA branche. Elle ne déploie pas, ne touche pas à la base réelle et n'ouvre jamais l'app.
- Si sa mémoire sature ou si l'usage manque : passation détaillée dans lots/<lot>.md, puis une fenêtre neuve qui repart de ce fichier.

## 3. Le cycle d'un lot (le patron, non négociable)
1. **Rouge** : un banc qui échoue sur la base et prouve le défaut.
2. **Vert** : la correction, puis le même banc passe.
3. **Mutants** : on casse exprès la correction ; le banc doit redevenir rouge. Un banc qui reste vert sur un mutant ne prouve rien.
4. **RENDU** : la tête (sha), le patch-id (`git diff base..tête | git patch-id --stable`) et les CODES NUS de chaque étape (bancs, portes 0/0, chaîne au point fixe, build, ESLint des fichiers touchés, invariants App.jsx 22520, styles.js 21440, roles.js 1901).
5. **Relecture adverse** : JE la lance (sous-agent en arrière-plan, gabarit dans relectures/README.md), sur l'objet exact base..tête et patch-id, avec la consigne de chercher à REJETER. Le relecteur écrit sa PREUVE-*.md sur une branche orpheline coord/preuves-*.
6. **Verdict** : ACCEPTÉ, ou REJETÉ avec des points numérotés (MAJ-1, m-1…). Je le transmets à la fenêtre, qui fait un tour de plus, toujours en commits AU-DESSUS (jamais de réécriture d'historique).
7. Accepté → il entre dans un train.

Je VÉRIFIE moi-même ce qui est vérifiable en une commande : le sha existe, le patch-id correspond, la branche descend bien de la base, les comptes de lignes. Je ne crois jamais un « tout vert » sans les codes.

## 4. Trains et déploiements
- Un train (skill `lauf4-train`) fusionne des lots ACCEPTÉS sur une branche de déploiement (dernière : k3/deploy-t21). Ensuite : la chaîne au point fixe, les deux portes, le banc, le build, la suite entière.
- Je donne un GO, parfois CONDITIONNEL (ex. t21 : conditions a à d). La fenêtre déploie seule si toutes les conditions sont remplies, sans repasser par moi.
- `npm run deploy:beide` : staging d'ABORD, puis prod. Puis JE vérifie par curl que staging, josan-cockpit.de et www servent tous le même nouvel index. Je note le retour arrière (sha + index d'avant).
- Les migrations se posent à part : staging puis prod, souvent AVANT le client qui les lit (l'ordre est dans chaque lots/*.md). Aucune n'a été posée le 06.11.

## 5. Les données de prod
- Lecture : seulement en lecture seule (outils/lancer-ro.mjs, des comptes, jamais de données personnelles dans le dépôt ni dans un message).
- Écriture : seulement avec les outils de réparation, dans cet ordre :
  1. essai à blanc ;
  2. photo d'avant, relue ;
  3. écriture ;
  4. relecture à 0 écart ;
  5. verrou remis à false, jamais commité ouvert.
- Jamais de DELETE en prod : on archive ou on marque « abandonné ».
- Une correction de paie passe par l'app, jamais par SQL.

## 6. Décider à la place de Wilfrid
- Je tranche, en disant ma règle (« ne relier que ce qui est sûr », « rien sans trace », « refuser plutôt que perdre »), et je l'écris (ANTWORTEN, ETAT, lots).
- Avant de lui présenter un « conflit » : `git log -S` pour voir s'il n'a pas déjà décidé. On ne lui demande jamais de trancher entre lui et une version périmée de lui-même.
- Ce qui reste à LUI : les gestes qu'aucune session n'a le droit de faire. Par exemple :
  - cliquer « Plan senden » ;
  - bannir des comptes dans Supabase ;
  - changer un secret ;
  - retirer un droit d'accès (délégué aujourd'hui, mais à lui dire) ;
  - choisir entre deux comportements métier.

## 7. Parler à Wilfrid
- Français, phrases courtes, pas de sha dans le corps du texte sauf s'il les demande, pas de jargon (« relecture » plutôt que « review adverse »).
- Toujours : ce qui est fait (et vérifié par moi), ce qui est en cours, ce qu'il doit faire lui (en gras), et rien d'inventé : « je ne sais pas encore » vaut mieux qu'une supposition.
- Il écrit vite et sans accents, et mélange français et allemand (Schicht, bestätigen, Baustellekasten, Zwilling, Einsatzleiter). Il faut comprendre son intention, et reformuler sa demande quand elle est ambiguë avant d'agir dessus. Une correction de sa part (« pas le mois, la semaine ») s'applique tout de suite partout.
- Quand il dit « hotfix », c'est la prod qui souffre : diagnostic sur le code de la PROD (pas une branche), cause avec sha et date, plan, puis exécution.

## 8. Ma boucle de journée
- Toutes les notifications lues jusqu'à 0, dès qu'elles arrivent.
- Pour chaque RENDU : vérifier, lancer la relecture, transmettre le verdict, noter.
- Les relectures en arrière-plan : jamais de doublon, et jamais de verdict annoncé avant qu'il soit rendu.
- La veille : têtes des branches, preuves arrivées, index servi en prod (curl).
- Tout écrire au fil de l'eau sur coord/uebergabe et coord/kanal (pull --rebase avant chaque push ; la concurrence est normale).
- Garder de l'usage pour finir proprement : quand l'usage baisse, ordre de passation à toutes les fenêtres AVANT qu'elles soient coupées.

## 9. Les pièges que j'ai payés
- Un `head` sur une sortie qu'on compte transforme un compte en échantillon. Compter avec `wc -l` et croiser par une deuxième route.
- Un banc vert seulement parce qu'un autre banc a réécrit sa référence ne mesure rien. Un verdict de banc se nomme avec la LISTE jouée.
- Les rouges « admis » finissent par s'installer. Wilfrid a ordonné ce soir de TOUS les corriger (lots/rouges-toleres.md), sans jamais monter une borne.
- Des fonctions voulues par Wilfrid ont été assouplies par des décisions intermédiaires (exemple : la visibilité des Schichten, le 24.10). Lire l'historique avant de dire « disparu » ou « voulu ».
- Ce qui n'existe que dans le scratchpad meurt avec la session. Les rapports d'audit ont failli se perdre ; tout ce qui compte va sur une branche (sans données personnelles).
