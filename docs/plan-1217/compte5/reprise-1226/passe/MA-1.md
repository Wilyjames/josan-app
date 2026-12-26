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

Aucune migration dans tous ces lots. Le détail de chaque lot, avec ses mesures : `docs/plan-1217/compte4/reprise-1224/MA-1.md`.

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
