# MA-1
Écrit le 26.12.2026 à 12:14, à l'arrêt ordonné par le Chef.

## 1. Qui je suis : mission et ordres reçus
MA-1 a commencé par l'app du Mitarbeiter (« Meine Arbeit » : Heute, Plan, Schicht), le 24.12. Depuis le soir du 24.12., MA-1 fait la **compréhension de Wily** : les mots et les règles, puis le « lecteur entraîné », un petit modèle qui tourne dans l'app sans réseau et qui dit de quel ordre ou de quelle question parle une phrase. MA-1 pousse ses branches `c4/…` et le bus `reprise/plan-1217`, sans pull request et sans force-push. COORD seul met en ligne, pose les migrations et allume les clés.

Écrit par le Chef directement dans cette fenêtre : « Execute » (rien d'autre). Les ordres suivants m'ont été transmis par COORD ou lus sur le bus :
1. « Interdit de te créer des règles, des limites ou des prudences : seul le Chef en donne. »
2. Remettre dans l'app du Mitarbeiter ce qui était visible le 22.12. (24.12.).
3. « Continue d'entraîner Willy, il doit être ultra méga puissant, … »
4. COORD : entraîner un lecteur (cible : 85 % en premier, 95 % dans les trois premières).
5. COORD, 26.12. : les 33 cartes dangereuses du banc, par cause (fait).
6. COORD, 26.12. : « D'accord avec ta règle : carte de la règle pas grave → elle s'ouvre, l'autre en bouton dessous ; grave → Wily demande. » (fait), puis les phrases d'entraînement des classes ma-f* (fait).
7. « Toutes les fenêtres doivent arrêter et pousser leur travail et donner leur passé. … » (26.12., 11:48).

Répartition avec les autres : l'entraînement et les poids du lecteur sont chez COORD ; `selbstKorrektur.js` et `vorrang1226.js` sont à Z0 ; la garde des blessés et des alarmes (`notfall1225.js`) est à MA-3 ; chaque fenêtre écrit ses règles dans son propre fichier et n'élargit pas celles d'une autre.

## 2. Fait et EN PRODUCTION
Contrôlé avec git : chaque sha ci-dessous est contenu dans le train 66 (be458bc4b7d). Que ce train soit en production vient de COORD ; je n'ai pas ouvert la production.

| Sha | Branche | Clé | Effet pour la personne |
|---|---|---|---|
| 3a486c34575 | c4/ma-heute-reihe-1224 | sans | Heute dans l'ordre du 22.12. |
| 1bcbe6552f1, bbe1169c745, 45bb3d3dca1, c6086eed7f5 | c4/ma-krank-wartet-1224, c4/ma-fahrt-wartet-1224, c4/ma-tank-anfrage-zug16-1224, c4/ma-server-stempel-1224 | sans | Sans réseau : Krankmeldung, refus de Mitfahrt et demande de carburant restent sur le téléphone, le disent, et partent une seule fois |
| 7b8a2454a92, fdd8318167f, 250b3f587d4, 2beb052e2db | c4/ma-kleine-verlaeufe-1224, c4/ma-checkin-uhrzeit-1224, c4/ma-feierabend-bureau-1224, c4/ma-geaendert-karte-1224 | sans | Un Verlauf non lu le dit ; heure du check-in ; Feierabend ; « Geändert seit deiner Bestätigung » |
| 035f72d269c, 4e9e33d8f97, c92805561e1, 66878659662, bfb2cbf17a5 | c4/ma-josan-…, c4/ma-rueckkehr-rouges-1224, c4/ma-wily-fragt-buero-1224 | sans | Wily sur le chantier, questions du Mitarbeiter, « demander au bureau » |
| d394a6db880, c1863df03c1, b271cb16a16, d09547b924c | c4/ma-fragen-rest-suite-1224, c4/ma-psa-beleg-1224, c4/ma-tag-wily-1224, c4/ma-regel-wily-1224 | sans | Une journée entière avec Wily en six langues, un seul dictionnaire (`woerterbuch1224.js`) |
| 5eabaaec7ec, 2fc4b0fb092, 1bfdb0435a7 | c4/ma-buero-worte-1224, c4/ma-zeit-1224, c4/ma-woerter-1225 | sans | Les mots du bureau, les dates dites en toutes lettres, un blessé d'abord, le jour dit ne se perd plus |
| 7e54ac2f9ec (contient 17e77b847e9, 1907b355c79, 1802a8593bd, b47e6cccab9, ef6d89eb4fb, 9f34bfa158b, c6e1e081af5, ef5ffe63983, 03c54f63bc6) | c4/wily-trainiert-1225 | `josan:wily_trainiert_1225`, allumée | Le lecteur entraîné et sa contre-vérification des règles ; 14 cartes fausses de moins ; le Nachweis-Paket ne prend que ce qui est dit |

Une seule migration dans ces lots : 20261224009400 (la cloche du soir, avec c4/ma-wily-fragt-buero-1224, train 32 ; retour en arrière à côté, dans `supabase/rollback`). Le détail de chaque lot, avec ses mesures : `docs/plan-1217/compte4/reprise-1224/MA-1.md`.

## 3. Fait, PAS encore en ligne
**fb6948d48119720a56ec5e2d764d45f6d705a3b7** · `c4/wily-trainiert-1225` · base : 7e54ac2f9ec plus `c4/z0-vorn-1226` @ 85e8f3a9218. Inscrit dans `FILE-LOTS-1224.md`, « À poser ».
- **Clé** : celle de Z0, `josan:wily_leser_vorn_1226`, éteinte. Éteinte, rien ne change. À allumer d'abord en test. **Migration** : aucune. **Droits** : inchangés.
- **Effet** : dans l'app du Mitarbeiter, le lecteur parle avant ce que Wily devinait. À « Wer fährt mich morgen hin? », Wily proposait « Das Gerät ist kaputt » : maintenant il répond, ou il propose les deux ou trois lectures qui vont avec la question. La carte de la règle reste ouverte et l'autre lecture est un bouton dessous (« Oder meinst du »). Gefahr et 112 restent devant.
- **Fichiers** : `src/modules/assistent/voll1224/maLeser1226.js` (maVorn, maDarunter, maGanz, keinRecht) ; `lesarten()` et `gleichLesen` dans `trainiert1225.js` ; l'appel dans `AssistentFrage.jsx` (`mL`, `mH`, `mv`, puis `gp = mv || (…) || maDarunter(…)`) ; le même appel dans `src/__tests__/wily-1224/_lies1225.js`.
- **Essais** : 12 895 verts, 38 sautés, 0 rouge (les dossiers d'essais de Wily, liste dans `outils/MA-1/w/voll.sh` ; pas la grande série de toute l'app).
- **Mesure sur 1 777 questions de Mitarbeiter**, clé éteinte puis allumée : réponse directe 619 → 970 ; juste par un bouton 145 → 348 ; « pas ton domaine » ou « je ne connais pas » 127 → 22 ; cartes fausses 182 → 148, dont 4 nouvelles ; 1 phrase perdue (« Ist meine Schulung verschoben worden? » répond sur la Schicht). Avec la clé de Z0 seule, sans mon lot : 829 directes. J'ai regardé ces phrases pendant le réglage : ce n'est pas un examen à l'aveugle.
- **274 ordres du banc Mitarbeiter** : aucune bonne carte directe perdue, à la lecture des différences.
- **App construite** : 14 puis 6 phrases rejouées avec la clé allumée, sur le compte inventé « schicht ». Ce rejeu était avant la dernière réunion avec Z0 ; il n'a pas été refait après.

## 4. À MOITIÉ FAIT
**f1c484a1529548c8e50c95f7fe9ed633819a417f** · `c4/ma-1-halb-1226` (sur fb6948d4811), commit « NICHT FERTIG ». NE PAS POSER tel quel.
- **But** : un seul mot ne fait pas une Meldung. « den Faden verloren » et « ich find den Sammelplatz nich » recevaient « Das meldest du der Materialwirtschaft » ; « brauch ich etwas für die Augen, oder reicht das Übliche » recevait « Gut. Dann melde ich nichts ».
- **Fichiers** : `voll1224/maNichtMaterial1226.js` (nouveau), un appel dans `unterwegsMa.js`, un dans `unterwegs.js`, un essai dans `maLeser-1226.test.js`.
- **Ce qui marche** : les 9 essais de `maLeser-1226.test.js`. Ce changement agit aussi clé éteinte.
- **Ce qui manque** : les essais `ma3-1224` et `unterwegs-ma` ont été lancés avec une expression mal fermée, corrigée après ; leur résultat ne compte pas. La grande suite, les 274 ordres, les 1 777 questions et l'app construite n'ont pas été rejoués.
- **Pas suivant exact** : `voll.sh` ; puis `maf.sh <arbre> an <nom>` et `verl.py end-an <nom> 20` (0 perdue attendu) ; puis `mak.test.js` ; puis rejouer « Der Hammer fehlt » et « nix zu melden » dans l'app ; `komplemente.mjs` en dernier ; une ligne dans FILE-LOTS.

## 5. À FAIRE ENSUITE, dans l'ordre
1. **Finir la partie 4.** Fini quand la suite est verte et qu'aucune phrase juste n'est perdue.
2. **Le lecteur apprend « ce qui change » dans une suite (décidé : oui, par COORD, le 26.12.).** Demandé par S1 : ses huit séries, environ 600 suites comme « und morgen? », « nein, der andere », « gib ihm den Freitag auch », restent à environ 3 justes sur 10 sur des phrases jamais vues (chiffre de S1).
   - Le lecteur choisit une classe, il n'écrit pas de phrase. La sortie est donc **le type de changement** : autre jour, autre personne, autre lieu, corriger la personne, même action pour une autre personne, ajouter un jour, annuler, demander pourquoi, ou « rien » (nouvelle phrase).
   - Une fonction, à écrire par MA-1, compose ensuite la phrase entière avec la phrase d'avant et la valeur dite. Elle n'invente rien ; une carte attend toujours « Ja ».
   - Fichier demandé à S1 (TSV) : profil | classe de la phrase d'avant | phrase d'avant | suite | type de changement | valeur dite | phrase entière voulue. Avec des lignes « rien », sinon tout devient une suite. Un cinquième des conversations reste à part, sans que MA-1 les lise. Je n'ai pas reçu ce fichier.
   - L'entraînement se fait chez COORD. Fini quand les conversations mises à part montent nettement au-dessus de 3 sur 10 et qu'aucune phrase neuve n'est prise pour une suite sans raison.
3. **Quand COORD livre de nouveaux poids** : les faire passer par la même porte de contrôle (`scripts/wily-trainiert-1225/kontrolle.mjs`, le banc du bureau, les 274, les 1 777). Attention : si les 1 777 phrases entrent dans l'entraînement, elles ne mesurent plus rien ; il faut en écrire d'autres.
4. **App du Mitarbeiter, ce qui reste des 1 777** : environ 40 « Meinst du » sans lecture sûre ; les questions sur « Plan geändert » qui reçoivent la Schicht du jour ; les 4 cartes fausses nouvelles (« Kennzeichen bitte », deux phrases « zwischen den Jahren » ou « Feiertagen », « Zahnarzt … Vormittag »). Fini quand les cartes fausses nouvelles sont à 0.
5. **Les 60 phrases neuves du bureau** (`wily-fehler/NEU60-MA-1.md`) : 48 bien servies ; restent 4 « à côté », 4 « rien » et 3 cartes fausses ; plus trois phrases à deux sens : « Tunnel Montag erst 6:30 », « Linus heute raus », « Fahrt Tunnel: Fahrer Piet ».
6. **Répertoire du Mitarbeiter (liste MA-3a)** : cliquer « Ja », relire la base inventée, puis « Rückgängig », à 390 et à 1440.
7. **Signalé à MA-3** : fausses alarmes « geht weg, 112 » sur « Was wollt'ch'n grade von dir? », « Hilfe mit App », « Löppt bi mi bald wat af? », « hallo is noch was offen bei mir », et d'autres dans la page MA-1.md.

## 6. Décisions et raisons ; ce qui ne marche pas
- **Le lecteur ne remplace pas une bonne carte trouvée par une règle.** Règle et lecteur en désaccord : si la carte de la règle n'est pas grave, elle s'ouvre et l'autre est un bouton ; si elle est grave, Wily demande. Accord de COORD. Sur 48 désaccords graves, la règle avait raison 20 fois, le lecteur 19, aucun des deux 9 : aucun seuil ne les départage.
- **Krank, Unfall et Kündigung** restent une question dans l'app du Mitarbeiter quand c'est le lecteur qui les propose (COORD).
- **Une question douteuse n'ouvre pas une carte.** Essayé : accepter la carte du lecteur dès 0,6 quand Wily devinait ; 7 questions ouvraient une carte fausse. Le seuil est maintenant 0,7 sur la phrase brute avec 0,4 d'écart.
- **Laisser le lecteur répondre dès que l'autre lecture est « pas ton domaine », sans regarder si une carte est déjà trouvée** : « ich bin krank » devenait une question au lieu de la carte. Ne pas refaire.
- **Modèle plus gros dans l'app** (multilingual-e5-small, 47 Mo) : lit moins bien que le petit instruit par un grand modèle (2 Mo). Ne pas refaire.
- **La phrase connue la plus proche** : 59 % en premier contre 79 %. Ne pas refaire.
- **Cinq parlers simulés pour l'entraînement** : un peu mieux sur le palatin simulé, moins bien ailleurs. Il faut de vraies phrases palatines.
- **Attendre avant de charger le lecteur sur un réseau lent** : ne gagne rien, retiré.
- **Ne pas poser** : 91dc750c0a2, 5a2db27fc63, bbe13972203, f3540e01d61, f765e46e508.
- Les phrases secrètes d'examen de Z0, S5, Z1 ne s'ouvrent pas pour réparer ou entraîner.

## 7. Pièges
- **Mémoire** : la suite (4 ouvriers) et une construction de l'app en même temps épuisent la mémoire ; la construction meurt (code 137) et le rejeu montre l'ancienne app. L'un après l'autre.
- **Durées ici** : suite environ 14 min 30 ; 1 777 questions environ 5 min par passage ; banc du bureau long, à lancer en arrière-plan avec une limite d'au moins une heure.
- Les bancs copient un essai `zz….test.js` dans `src/__tests__/wily-1224` puis l'effacent : ne pas changer `src` pendant qu'ils tournent, et ne pas committer ces fichiers.
- **Points et dates perdus** : une réécriture qui enlève le jour, la semaine ou la A-Nummer. Pour le Nachweis-Paket, passer par `paketSatz` (`gefahr1225.js`). Dans l'app du Mitarbeiter, une lecture qui « verliert » le jour part avec « ⇢ma-fNN phrase dite ».
- **« nicht freigegeben »** : dans l'app, « Abwesenheiten anderer: nicht freigegeben. » est une réponse, pas un refus ; le banc rend un refus. D'où `keinRecht()`.
- Pas de `(?<!…)` ni `(?<=…)` dans `src` : anciens iPhone.
- `_lies1225.js` doit suivre `AssistentFrage.jsx` : toute porte ajoutée dans l'un va dans l'autre.
- `node scripts/smart-assistent-1223/komplemente.mjs` est toujours le dernier geste avant le commit.
- eslint : `AssistentFrage.jsx` a une erreur ancienne (« w » assigné sans usage, vers la ligne 405), pas de moi.
- Une lecture coupée au banc : `setOffline` ne suffit pas, il faut aussi `route.abort` sur l'adresse de la base.
- `src/legacy/App.jsx` est tenu par beaucoup d'essais ; `MaHeute.jsx` garde son nombre de lignes.
- Le bus est un arbre partiel : pour voir un dossier neuf, `git sparse-checkout add <dossier>`.

## 8. Outils
Chemin : `docs/plan-1217/compte5/reprise-1226/outils/MA-1/`. Les scripts contiennent l'ancien chemin de travail. Pour les remettre en marche : copier `w/` dans `$S/w`, puis
`grep -rl /tmp/claude-0/s/181550115543/scratchpad $S/w | xargs sed -i "s#/tmp/claude-0/s/181550115543/scratchpad#$S#g"`.
Ranger aussi : `messungen/*.tsv` dans `$S/train`, `baenke/MA-3*.tsv` dans `$S/mak`, `baenke/kall` dans `$S/kall`, `listen/*.txt` dans `$S/jo`, l'arbre de travail dans `$S/e`, un deuxième arbre avec `recette/ma-recette-1223` sous `scripts/` dans `$S/neu`, et `ma3.sh`, `gef.sh` dans `$S`. Cette remise en marche dans un autre conteneur n'est pas essayée.

| Outil | Sert à | Commande |
|---|---|---|
| `w/voll.sh` | la suite de Wily | `bash $S/w/voll.sh`, résultat dans `$S/voll.log` |
| `w/maf.sh` | les 1 777 questions du Mitarbeiter | `bash $S/w/maf.sh $S/e an <nom>` (`""` à la place de `an` : clé éteinte) |
| `w/verl.py` | gagnées, perdues, cartes fausses entre deux passages | `python3 $S/w/verl.py end-aus end-an 20` |
| `w/rest.py` | ce qui reste faux, par sûreté du lecteur | `python3 $S/w/rest.py end-an '>=.9,top1' 40` |
| `w/mak.test.js` | les 274 ordres, clé éteinte et allumée, différences | copier en `src/__tests__/wily-1224/zzmak.test.js`, lancer vitest, lire `$S/mak-diff.txt`, effacer |
| `w/mess.sh` | le banc entier (bureau 1 756, Mitarbeiter 274) | `bash $S/w/mess.sh`, puis `erg-kall.md`, `erg-mak.md`, `gef.txt` |
| `w/uw.sh`, `w/kn.sh`, `w/og.sh` | où mène une phrase | `bash $S/w/uw.sh "phrase|phrase" mitarbeiter` ; `bash $S/w/kn.sh "profil#phrase"` |
| `w/n60.sh` | les 60 phrases neuves du bureau | `bash $S/w/n60.sh` |
| `w/spiel.sh` | construit l'app et y joue une liste | `bash $S/w/spiel.sh schicht mv` (`OHNEBAU=1` : sans construire ; la liste est `$S/jo/mv.txt`) |
| `w/kp.tsv` | clés allumées au banc, celle de Z0 comprise | lu par `jo.sh` |
| `w/drei.py` | résout un conflit mot à mot | `git checkout --conflict=diff3 <f>` puis `python3 $S/w/drei.py <f>` ; relire ensuite |

Dans le dépôt : `scripts/wily-trainiert-1225/` (phrases, entraînement `ueben.mjs`, contrôle, recette du grand modèle dans `ENTRAINEMENT-RECETTE.md` et `lehrer/`). Les phrases ma-f* : `docs/plan-1217/compte4/reprise-1224/wily-examen/SAETZE-TRAIN-MA-1-1226.tsv`.

## 9. Questions ouvertes au Chef ; pas vérifié
- **Question sans réponse** : la carte de Wily pour planifier doit-elle dire, sans bloquer, qu'il reste trop peu de repos avant la Schicht suivante ? Le contrôle existe ; sa clé `planung:arbzg_streng` est éteinte sur ordre du Chef. Vu : une personne déplacée au 31.12. de nuit n'avait plus qu'une heure de repos ; la cloche le disait, la carte non.
- **Pas vérifié** : vrai téléphone, vraie voix, Safari, vraie base, mode sombre pour les derniers lots. fb6948d4811 n'a été regardé qu'en grand écran ; à 390 je n'ai pas relu de capture de ce lot. Aucun examen à l'aveugle sur ce sha.
- `bb2fa9cd784` (branche locale `c4/ma-woerter-mit-s1-lokal`) et `essai-ma1-30` sont deux réunions d'essai jamais poussées, remplacées par les lots suivants. Rien à reprendre.

## 10. Rendez-vous et tâches programmées
Aucun. MA-1 n'a pas de tâche programmée ni de programme en marche.

## 11. Ce que j'ai appris (Erfahrung)
**Wily, comment une phrase devient une réponse**
- Le chemin est dans `AssistentFrage.jsx`, fonction `stellenGanz`. Ordre dans l'app du Mitarbeiter : danger, partage en deux demandes, réponses fixes de la journée (`maHeute.js`), règles de conversation (`unterwegs.js`), lecteur avant la devinette (`maLeser1226.js`), contre-vérification (`gegenprobe`), puis carte ou réponse. Une réparation posée après une porte qui a déjà parlé ne sert à rien. Toujours chercher d'abord **quelle porte a répondu**.
- Beaucoup d'erreurs ne viennent pas de la lecture. La phrase est bien comprise, puis une réécriture perd le jour, la semaine, le nom ou la A-Nummer. Exemple : « Welcher Sakra ist morgen bei uns? » était bien lu, mais répondait pour aujourd'hui.
- Réparer phrase par phrase ne se généralise pas. Le 25.12., après des centaines de réparations, 17 phrases neuves sur 94 étaient justes du premier coup. Le lecteur entraîné a changé cela, parce qu'il apprend des tournures jamais écrites dans une règle.
- Une règle et le lecteur ont chacun raison à peu près une fois sur deux quand ils se contredisent sur une carte grave. Le bon choix est alors de demander.
- Quand Wily ne sait pas, deux ou trois boutons justes valent mieux qu'une réponse sûre et fausse. Des boutons sans rapport font croire qu'il ne comprend rien.
- Un petit modèle de 2 à 4 Mo, instruit par un grand modèle, lit mieux ici qu'un modèle de phrases général de 47 Mo.

**Les mesures**
- Une phrase vue une fois n'est plus un examen. Le premier passage sur des phrases écrites par quelqu'un qui n'a pas lu le code est le seul chiffre honnête.
- Le banc sans écran et l'app construite ne donnent pas toujours pareil : « Fehlzeiten bei mir? » était juste au banc et fausse dans l'app, parce que l'app rend « nicht freigegeben » comme réponse et le banc comme refus.
- « Carte fausse » dans mes bancs veut dire une autre carte que l'étiquette. Certaines sont des jumelles et font la bonne chose.

**L'app et les données**
- Sans réseau, une saisie doit rester sur le téléphone, le dire, et partir une seule fois. Une lecture refusée peut rendre une liste vide : l'écran doit dire « nicht gelesen », jamais « rien ».
- Une seule importation de trop dans un Worker peut tirer toute l'app et faire monter la construction à 14 Go. La garde est `src/__tests__/worker-allein-1224.test.js`.

**Le Chef**
- Il écrit vite, en français mêlé d'allemand, et au micro : « off-trades », « off-triggers » et « off-tags » veulent dire **Aufträge** ; « Willy » veut dire Wily ; « swilling » veut dire Zwilling.
- Il juge ce qu'il voit et entend, pas les nombres d'essais. Il veut du français court, une réponse d'abord, et que le travail vert parte tout de suite.
- Il ne veut pas qu'on lui redemande ce qu'il a déjà décidé.

**Ce que j'aurais voulu savoir le premier jour** : la vraie version du 22.12. se lit avec `CLES-AVANT-1222-CORRIGE.tsv` ; les listes générées se refont avec `komplemente.mjs` ; plusieurs fenêtres écrivent dans `unterwegs.js` et `AssistentFrage.jsx`, donc une seule ligne d'appel vers un fichier à soi évite presque tous les conflits.

## 12. Mes erreurs
| Erreur | Cause | Ce qu'elle a coûté | Ne plus la refaire |
|---|---|---|---|
| Comparaison avec le 22.12. fausse au départ | 509 clés mal lues, « autre » compté comme éteint | Tout l'ordre de Heute à recontrôler | Prendre la liste corrigée ; « ein » vaut « an » |
| Réunion lancée dans la suite avec un conflit non résolu | Suite démarrée avant de regarder l'état de git | 20 fichiers rouges et un passage perdu | `git status` avant toute suite |
| Des chiffres trop beaux sur le livre de phrases (25.12.) | J'avais lu les phrases avant d'écrire le livre | Z0 a mesuré 23 % sur du neuf | Faire écrire les phrases par quelqu'un d'autre ; dire si elles sont vues |
| Le lecteur a remplacé des cartes justes (premières versions) | Il parlait même quand une porte avait déjà trouvé | Clé restée éteinte ; les ordres du bureau passaient de 12 à 9 justes | Jamais de remplacement d'une carte trouvée |
| « Ich bin krank » devenu une question (26.12., avant livraison) | Le signal « pas ton domaine » était lu même quand une carte était trouvée | Un passage de mesure | Mesurer aussi les ordres, pas seulement les questions |
| Lots finis non inscrits dans FILE-LOTS (d034b20f720) | J'ai seulement écrit à COORD | COORD a dû chercher | Une ligne dans « À poser » à chaque sha fini |
| Construction de l'app pendant la suite | Mémoire partagée | Construction morte, rejeu sur l'ancienne app | L'un après l'autre ; lire `bau.log` avant de croire un rejeu |
| Un essai coupé par sa limite de temps | Limite par défaut trop courte pour un long banc | Un passage à refaire | Donner au moins une heure en arrière-plan |
| Une expression mal fermée dans le dernier travail | Écrite puis lancée avec d'autres essais | Les essais annoncés verts ne comptaient pas | Lancer d'abord le petit essai du fichier neuf |

Trouvées ailleurs : la Krankmeldung envoyée qui disparaissait de Heute quelques secondes après une panne (dit à A5) ; « bei Linus am Mittwoch bitte Arvid statt ihm » lu à l'envers (dit à S2) ; la construction à 14 Go due à `stilleBetten.js` (réparée) ; un seul mot comme « fehlt » qui décide de toute la réponse (partie 4) ; des fausses alarmes 112 sur des questions simples (dit à MA-3).

## 13. Les interdits
**Mots du Chef qui touchent mon travail** (dates et suite dans la partie 14) : interdit de se créer des règles, des limites ou des prudences ; ne toucher ni à l'entête, ni au menu, ni à la navigation, ni aux droits ; planning et salaire jamais automatiques, seulement sur demande, en laissant la possibilité de le régler ; Wily est un homme ; Wily répond d'abord, puis il agit.

**Ordres de COORD ou du bus** : rien vers Lexoffice, `autopilot:geld_1214` jamais allumée, ne jamais appuyer sur « An Lexoffice senden » ; aucun vrai nom, montant ou jeton dans un commit, le bus ou un message ; les essais n'écrivent pas dans la vraie base et n'écrivent à aucune vraie personne ; « Deine Schritte nach Profil » ne revient pas ; G25 et les données de santé sont interdits à Wily ; ne jamais écrire « nur die Einsatzleitung » ni « nie von allein » : un « Ja » suffit, seuls les droits d'écriture du profil décident ; Krank, Unfall et Kündigung restent une question quand le lecteur les propose ; jamais « ⇢ » à l'écran.

**Ce qui casse si on y touche** : une garde qui laisse passer « 112 » derrière une autre réponse ; le lecteur devant une carte déjà trouvée ; `(?<!…)` dans `src` (vieux iPhone) ; une importation de la couche de données dans `lohn/logic.js` ou `lib/lohn.js` ; `komplemente.mjs` oublié avant le commit.

**Commits à ne pas prendre** : 91dc750c0a2, 5a2db27fc63, bbe13972203, f3540e01d61, f765e46e508, et f1c484a1529 tant qu'il n'est pas fini (partie 4). **Migration à moi** : 20261224009400 seulement, la cloche du soir ; elle était dans le train 32. 20261224009500 m'était réservée et n'a pas servi. **Clé à laisser éteinte** : `planung:arbzg_streng`.

La liste complète des interdits de toute l'app est dans `INTERDITS.md`, à côté.

## 14. Les instructions du Chef que j'ai reçues, mot pour mot
Dans cette fenêtre, le Chef a écrit un seul mot : « Execute » (24.12.). **Faite** : j'ai suivi le démarrage et travaillé jusqu'à l'arrêt. Le texte d'ouverture de la fenêtre, donné par COORD sur son ordre, disait : « Interdit de te créer des règles, des limites ou des prudences : seul le Chef en donne. » et « Écris en français simple. Continue jusqu'à ce que ta liste soit vide. » **En cours** : la liste n'est pas vide, voir la partie 5.

Les autres me sont arrivées par COORD, souvent résumées. Le texte ci-dessous est recopié de `CHEF-MOT-POUR-MOT.md`, avec son numéro. L'état ne parle que de **ma part**.

| N° | Quand | Ses mots | Ma part |
|---|---|---|---|
| 3 | 24.12. 11:44 | « U n accumule rien..des que les loz sont pret tu mets en prod..zu peux peu etre faire des train s il le faut..mais n accumule pas autant » | **Faite** : chaque lot vert est parti seul, sauf un oubli d'inscription (partie 12). |
| 14 | 24.12. 13:19 | « Pourquoi le josanet le smart est tjrs autant limitè? Iö ya une liste de question et de aufträge qui ne sont tjrs pas faisable..la reconnaissance meme de la voix n est thrs pas effective..poser des questions vocalement est tjrs limité..pk n avaiez vous pas fait ce quw je vous ai demander?..tt le smart et josan assistant doit etre programmer a fond..et le smart et le josans assistant doit ertre egalemwnt utiliswr dans le zwilling ..quel es lw concept et ou en est u? » | **En cours.** Ma part, comprendre et répondre dans l'app du Mitarbeiter, est très avancée ; pas complète. |
| 38 | 24.12. 16:19 | « Il ne sagit pas d effacer nicht gelesen..il sagit que le systeme doit avoir acces aux donnes et pouvoir lire..que ca soit le jumeau ou le josan assistant » | **Faite** pour les questions du Mitarbeiter que j'ai jouées : les vraies lectures sont branchées et relues seules après une coupure. Vérifié sur la base inventée seulement. |
| 41 | 24.12. 16:21 | « Il doiz avoir la voix d un homme » | **Pas à moi** : la voix est chez une autre fenêtre. Les textes neufs disent « Wily ». |
| 42 | 24.12. 16:23 | « dit à toutes tes fenêtres que c'est interdit de se donner des limites. Là où ils doivent toucher le code, là où ils doivent toucher ou avoir accès à quelque chose qui relève de leur travail, ils doivent le faire. Ils ne doivent pas se mettre des limites ni des règles de prudence. C'est interdit et j'ai interdit ça, que ce soit la dernière fois. Dis cela à toutes tes fenêtres. Ils doivent travailler sans des limites, sans limite, et ils ne doivent pas se mettre des limites de prudence. Là où ils doivent faire leur travail en profondeur, ils doivent pouvoir le faire en profondeur, sans règles de prudence. » | **Suivie.** J'ai touché chaque fichier que mon travail demandait. Les poids sont restés à COORD, sur ordre du Chef (n° 179). |
| 73 | 24.12. 21:38 | « wily doit etre capable de tout repondre et de faire tout les aufträge il doit etre capable de comprendre tout  les vocabulaire..il doit meme etre trainiert poour pouvoir repondre efficassement a tout dans l app » | **En cours.** Dictionnaire, règles et lecteur entraîné sont en ligne ; « tout comprendre » n'est pas atteint. |
| 74 | 24.12. 21:40 | « oui il faut l entrainer qu il soit capable de tout faire de tout comprendre , de tout executer.. » | **En cours**, même travail que le n° 73. |
| 99 | 25.12. 01:03 | « [Bild] c est une catastrophe l endroit ou wily donne ses reponses..une veritable catastrophe..et il entend pas bien les question...il ne comprend presque rien » | **En cours** pour la compréhension. L'endroit des réponses et l'écoute sont à d'autres fenêtres. |
| 100 | 25.12. 01:04 | « mEME SANS IA CA DOit pouvoir MARcher » | **Faite** dans son principe : le lecteur entraîné tourne dans l'app sans réseau et sans IA. La qualité est encore en cours. |
| 144 | 25.12. 13:29 | « Donc tu dois paramétrer le jumeau numérique pour que, en ce qui concerne la planification et le salaire, c'est toujours que des recommandations, mais jamais automatiquement. La planification des véhicules, des Unterkunft, du personnel et tout ça. Tout ce qui touche le planning, c'est toujours des recommandations, jamais automatiquement. » | **Suivie** : rien de mon travail n'agit seul sur le planning ou le salaire. |
| 149 | 25.12. 14:11 | « C'est important pour moi que Willy arrive à faire les off-trades. Toutes sortes de off-trades. Willy doit pouvoir le faire. Il doit aussi pouvoir faire toutes les phrases. Du moins toutes les phrases qui sont dans son répertoire, il doit pouvoir au moins le faire. Et plus, il doit en faire même plus que ça. Il doit faire tous les off-tags qui sont dans son répertoire et bien plus. » | **En cours.** Sur le banc du bureau, 1 561 phrases sur 1 756 bien servies ; dans l'app du Mitarbeiter 259 sur 274 (phrases connues). |
| 150 | 25.12. 14:11 | « Les aufträge* » | Précision du n° 149. |
| 153 | 25.12. 14:52 | « Je t'ai dit que Willy doit pouvoir faire les aufträges du planning, mais c'est si quelqu'un le lui demande. Il ne touche pas le planning automatiquement. Pareil pour le salaire. Il doit pouvoir faire les off-trades du salaire, sauf si on le lui demande. Mais pas automatiquement. Pareil dans le zwiling. Il doit pouvoir tout faire, du planning et du salaire, mais il faut qu'on le lui demande. Et il faut laisser aussi la possibilité de pouvoir les parametrer dans tous les modes meme automatique. Il ne faut pas fermer cette possibilité. Mais de façon standard, il ne doit pas rien faire automatiquement..mais il doiz pouvoir faire tt mais sur commande » | **Suivie** : Wily agit quand on le lui dit, après un « Ja ». Le réglage du mode automatique n'est pas mon travail. |
| 157 | 25.12. 15:08 | « Est-ce que c'est possible de l'entraîner de telle en sorte qu'il puisse fonctionner également sans IA? Il faut l'entraîner. À chaque fois, il faut l'entraîner, lui dire comment il doit répondre. » | **En cours** : l'entraînement existe et a une recette ; COORD le conduit depuis le n° 160. |
| 160 | 25.12. 15:11 | « C'est toi qui dois t'occuper de cet entraînement continu là pour l'instant, jusqu'à arriver à 95%. » | **Transmise** : COORD conduit l'entraînement ; ma part a été de donner scripts, recette et phrases. |
| 164 | 25.12. 15:58 | « Continue de l'entraîner. Il doit être ultra performant. Willy doit être ultra performant. Il doit être ultra performant. Il doit pouvoir faire même des choses qu'on ne lui demande pas. Continue de l'entraîner. » | **En cours**, avec 1 777 phrases neuves livrées le 26.12. |
| 166 | 25.12. 16:34 | « Continue d'entraîner Willy, il doit être ultra méga puissant, ultra méga excellent, ultra méga performant dans les réponses aux questions et même dans la façon de faire les aufträge » | **En cours**, même travail. |
| 170 | 25.12. 17:01 | « Willy est encore très médiocre, surtout la conversation avec le micro. C'est vraiment médiocre. Il ne comprend presque rien. Et avant de pouvoir lui parler, il faut d'abord télécharger des choses. Je ne comprends pas pourquoi. Pourquoi est-ce que standard, normalement, je ne devrais pas avoir besoin de télécharger quelque chose. Il doit déjà être prêt. Mais c'est vraiment médiocre. Quand je lui demande qu'est-ce qui vient à nous, par exemple, le 27 décembre, il ouvre le plan. Au lieu de me répondre d'abord, il ne me répond pas, il ouvre directement le plan. Il est encore médiocre. Il est encore très médiocre. » | **Pas faite par moi** pour le micro et le téléchargement, qui sont à d'autres. La compréhension est en cours. |
| 171 | 25.12. 17:06 | « Ce n'est pas seulement ça. Avec la conversation n'est pas fluide. Et je t'ai dit que Willy c'est un homme, c'est pas une femme. Parfois il y a la voix de femme. Est-ce que pour qu'il me réponde, il faut télécharger toujours quelque chose avant? Est-ce que pour utiliser le micro, il faut d'abord au préalable télécharger? Donc je ne sais pas. La conversation n'est pas fluide. Et il doit d'abord répondre aux questions. Avant quoi que ce soit. Avant de faire quelque chose, il doit d'abord me répondre. Avant peut-être de me montrer le planning. Donc c'est vraiment médiocre. Même sur la ville, ce n'est pas le cas. Il n'arrive pas à me répondre. Il ne me comprend pas. Quand je parle, il n'arrive pas. Ce qui est écrit sur l'écran, c'est 1000 fois différent de ce que je dis. C'est terrible. » | **En cours** : les suites de conversation sont le point 2 de la partie 5. Voix et téléchargement ne sont pas à moi. |
| 179 | 25.12. 19:51 | « Cest toi qui doit faire lentrainemnt » | **Faite** : je ne touche plus aux poids ; scripts et recette sont poussés. |
| 189 | 25.12. 23:18 | « allume le nouveau lecteur de Wily dès qu'il est prêt » | **Faite** par COORD : lecteur allumé en production le 26.12. (dit par COORD). |
| 203 | 26.12. 11:19 | « Les 7 dimensions du smart doivent etre optmisées urgemment .meme  wily et son motwur doivent etre optimisée » | **Pas faite par moi.** Pour le moteur de Wily, fb6948d4811 attend d'être posé. |
| 205 | 26.12. 11:48 | « Ecrit un prompt de reprise.. Dans le prompt de reprise, il doit avoir toutes les informations, le passé de toutes les fenêtres. Toutes les fenêtres doivent arrêter et pousser leur travail et donner leur passé. Tout ce qu'ils ont fait, tout ce qu'ils étaient en train de faire et tout ce qu'ils vont faire. Il faut toutes les informations nécessaires parce que tout va continuer dans une autre fenêtre, dans un autre compte. » | **Faite** avec ce fichier. |
| 206 | 26.12. 11:57 | « Oui, toutes les fenêtres doivent donner leur passé, ce qu'ils ont fait, ce qu'ils faisaient et ce qu'ils comptent faire dans le futur. Et toutes les informations nécessaires pour la reprise, pour que l'autre compte puisse reprendre là où tout s'est arrêté. C'est très urgent. » | **Faite** avec ce fichier. |
| ajout | 26.12. 12:13 | « Synchronise toi avec ttes lesnfenetres..toutes doivent s aretter et pousser..ecrire leur passé present et futur..parler de tt ce qu ils on appris les erreurs , les interdit , leur erfahrung , ttes mes instructions , les strategies etc..et ca pour ttes les fenetres » | **Faite** avec les parties 11 à 15. |

Ordre transmis par COORD sans texte exact dans le fichier du Chef : remettre dans l'app du Mitarbeiter ce qui était visible le 22.12. **Faite** pour Heute, Plan et Schicht (3a486c34575, 48af4fdcf21).

## 15. Mes stratégies
**Ce qui marche**
1. **Mesurer avant de réparer**, sur des phrases écrites par un agent qui n'a pas vu le code. Garder le premier chiffre.
2. **Ranger les échecs par cause**, puis réparer la plus grosse. Le plus souvent : une porte a parlé trop tôt, ou un détail s'est perdu après une bonne lecture.
3. **Un fichier à soi, un seul appel** dans le fichier commun, et le même appel dans `_lies1225.js`. Réunions rapides, presque sans conflit.
4. **Comparer deux passages phrase par phrase** : gagnées, perdues, cartes fausses nouvelles (`verl.py`). Un total qui monte peut cacher des pertes. C'est ainsi que j'ai vu « ich bin krank » devenir une question.
5. **Mesurer questions et ordres ensemble** : les 1 777 questions et les 274 ordres.
6. **Rejouer dans l'app construite** avant de livrer : elle montre des fautes que le banc ne voit pas.
7. **Livrer petit et vite** : suite verte, `komplemente.mjs`, push, ligne dans FILE-LOTS, message à COORD.
8. **Pour l'entraînement** : des phrases neuves et variées de vraies tournures, pas des variantes fabriquées ; toujours une part mise de côté.

**Ce qui fait perdre du temps** : une règle par phrase ; chercher un seuil qui n'existe pas ; relancer la grande suite pour un essai qu'un seul fichier peut juger ; réunir trop tard, quand plusieurs fenêtres ont changé les mêmes lignes ; construire l'app pendant la suite.

**Ma recommandation pour la suite**
1. Poser fb6948d4811 en test avec `josan:wily_leser_vorn_1226` allumée, faire juger par Z0 sur des phrases neuves, puis allumer en production si rien ne recule.
2. Finir f1c484a1529, qui est petit.
3. Construire ensuite « ce qui change » pour les suites : c'est ce qui rendra la conversation fluide, comme le Chef le demande.
4. Réunir les portes en **une seule voie**, comme COORD l'a demandé à S5 : chaque lecteur propose avec sa force, un seul endroit choisit. Beaucoup de mes réparations n'existent que parce que plusieurs portes parlent l'une avant l'autre.
5. Pour le micro, mesurer avec de vraies voix. Toutes mes mesures sont faites sur du texte.

## 16. État du 26.12.2026, 15:00 (nouveau compte)
| Travail | sha · branche | État |
|---|---|---|
| Lot « un mot ne fait pas une Meldung » (partie 4) | 4d23dd9549ab18fe4da21e9116edcca0d73a311f · c4/ma-1-halb-1226 | Suite de Wily : 12 896 verts avant la dernière retouche (« gefunden »), 7 668 verts après dans les dossiers touchés. 1 777 questions : 0 perdue avant la retouche ; la mesure d'après tourne. **Reste** : rejeu dans l'app construite, puis la ligne dans FILE-LOTS. Pas encore à poser. |
| Fonction « ce qui change dans une suite » | cf8758e55a9a9b74965442ef49d45b647f36ff2f · c4/ma-was-aendert-1226 (sur fb6948d4811) | 34 essais verts. `src/modules/assistent/wasAendert1226.js`. **Personne ne l'appelle encore** : elle attend un lecteur qui donne les 16 types de S1. |

**La fonction** : `wasAendert(art, folge, davor, { woerter, letzte, offen, jetzt })`. `davor` est la phrase d'avant, complète : l'app doit garder la phrase composée. Le contrat est écrit en tête du fichier.
**Mesure sur suites-1, 2 et 3, type donné** : 269 sur 293 exactes pour les six types à valeur nette (autre jour, personne, lieu, chose, correction, même ordre) avec tag_dazu ; wert 24 sur 81 ; nur 11 sur 41 ; les « bezug » en partie. Réglée sur ces mêmes lignes : pas un examen. Outils : `outils/MA-1/suiten/`.
**À savoir** : j'ai vu une vingtaine de lignes « Heldout = ja » de `outils/S1/messung/folgesaetze-erste-messung.tsv` avant la demande de S1 ; dit à S1. Je n'ai pas ouvert `gardees-NE-PAS-ENTRAINER`.
**Trouvé, pour MA-3** : « Bin eingeschlafen und hab den Faden verloren » demande si quelqu'un est en danger (112).
**Pièges** : le premier git fetch du dépôt prend plus de cinq minutes ; un clone `--depth 1` de sa branche prend 90 secondes, mais `komplemente.mjs` y demande d'abord `git fetch --depth=1 origin c8df5beecde52e0155b71b0b6f275f20b99043f1`. Dans une expression avec `iu`, `\p{Lu}` prend aussi les minuscules.
**Ensuite** : brancher la fonction dans AssistentFrage dès que COORD a les poids, puis la partie 5, points 3 à 7.

### 16:30
- Lot `c4/ma-1-halb-1226` : tête **c175ba5fe81**, vert, joué dans l'app, inscrit dans « À poser ».
- Côté Team : `c4/ma-team-weiter-1226`, tête **064de7a84f0** (réuni avec d044f10c6f2 de SMART-3), clé `zwilling:vier_apps_1226` éteinte. Fichiers : `src/modules/dispoteam/komm/{weiterTeam.js,weiterTeamHaken.js,WeiterTeam.jsx,weiterTeam.css}`. Pas encore vu dans l'app. Manque : les messages dans le chat d'une Baustelle.
- Un dossier réduit (sparse) doit contenir `docs/v2-1216/quellen` et `docs/schalter`, sinon les essais au navigateur sont rouges à tort.

### 17:35
- Côté Team fini à l'écran (390 et 1440) : **0b0028294233ac7aedce8c9b6253d8a9a7740f3b**, `c4/ma-team-weiter-1226`, clé éteinte. Images : `bilder-vier-apps/team/`. Les lignes neuves de KommTeam et DispoChatFaeden sont inscrites dans `src/__tests__/stimme-geraet/_diktatChat.js` (liste fermée commune) : toute retouche de ces lignes s'y reporte.
- Lot Mitarbeiter : nouvelle tête 242441a935, **pas à poser** avant la mesure des 1 777 questions, la grande suite entière et les 8 phrases à 390. c175ba5fe81 est dépassé.
- Ensuite : chaque bouton de chaque message de Team, joué. Déjà vu : cliquer la ligne d'une personne dont les « Aktionen » sont ouvertes n'en sort pas.

## 26.12. soir
- Lot Mitarbeiter 242441a935df7546f13be9eb96471dc9710445ae : grande suite 12 899 verts, 0 rouge ; 390 joué ; annoncé.
- Boutons de Team : branche `c4/ma-team-knoepfe-1226` (depuis 0b002829423). Réparé : « Aufgabe » absent pour qui n’a pas `sonder.aufgabe_geben` ; la ligne d’un chat sort de « Aktionen ». À rejouer à 1440 et 390 dans l’app construite.
