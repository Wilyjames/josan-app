# MA-1 · tout son passé · 24.12.2026

Première trace 23.12. 12:00, dernière 24.12. 10:05. 89 travaux de code : 62 en ligne dans h176, 2 en ligne sous un autre numéro, 25 pas en ligne. 26 réunions de versions, 26 écrits sur le bus.

Fait par l’ancien COORD2 à partir de GitHub et du bus, pas de mémoire : la page que la fenêtre a écrite elle-même à l’arrêt, chaque travail avec son explication, ses branches, tout ce qu’elle a écrit, et tout ce que les coordinateurs ont écrit sur elle. La conversation de la fenêtre elle-même n’est pas lisible depuis un autre compte.

## 1. Où elle en était à l’arrêt, ce qu’elle voulait faire, ses pièges (sa propre page, mot pour mot)

### Passation MA-1 · « Meine Arbeit » (24.12.2026)

**Mission** : app Mitarbeiter, Heute, Plan et Schicht : remettre ce qui était visible le 22.12. (ordre du Chef), puis J2 et J4 de MA-RECETTE, puis « lecture refusée n'est pas vide » pour les petits Verlauf.

#### EN PREMIER : revérifier 740abb6dc00 avant la pose
Mon « avant » du 22.12. (`cles-alt.tsv`) avait 509 clés mal lues : « autre » pris pour éteint, 384 valent « ein » (COORD4, 09:00Z). L'ordre de Heute n'est donc **pas encore confirmé**, ni les comparaisons d'ECRANS-MA-1.md.
Pas exact : ouvrir a638160e5ba avec `docs/plan-1217/controle/CLES-AVANT-1222-CORRIGE.tsv`, jouer `ord.js` et `hp.js`, comparer ; dire « tient » ou l'écart à COORD2 et COORD4. Pas fait : fenêtre arrêtée.

#### Fini, dans prets/FILE-LOTS-1224.md
| Sha | Branche | Quoi | État |
|---|---|---|---|
| 48af4fdcf21 | c4/ma-nummern-zurueck-1224 | SAP-Nr. et Share-ID sur la feuille de la Schicht | en production, h156 |
| 740abb6dc000662defe61b626063a99018451a89 | c4/ma-heute-reihe-1224 (sur h157, contient 36290fc2cb5) | Heute dans l'ordre du 22.12. ; « Als Nächstes » et « Morgen » après « Noch offen » ; « Fahrgemeinschaft: Ich komme? » aussi pour le conducteur | **à poser**, sans clé ni migration ; vu à 390, 360, 1440 |
| d67aba7cb77 | c4/lot-verlauf-sparsam-1224 | grand Verlauf : seulement les nouvelles lignes toutes les 30 s | à poser |
| 08acdc77901 | c4/lot-buero-leer-1224 (contient d67aba7cb77) | bureau : une lecture refusée ne se lit plus comme vide | à poser |

- **ma:platz_1223** : éteinte en production à 09:21. Vérifié clé éteinte avec c246dc4469d (MA-3) : Tank, Material, Stunden comme le 22.12.
- **J4** : rien à coder, la clé `fix:monat_ungelesen_1224` suffit. Vu : J4b avec tout en 503, et « Zeiten erfassen » avec la seule lecture du Monatsabschluss coupée : « Monatsabschluss nicht gelesen ». **Pas joué** : J4a avec tout en 503.
- Comparaison 22.12. / aujourd'hui : prets/ECRANS-MA-1.md et ma partie de prets/ECRANS-RECETTE.md.

#### À moitié fait, NE PAS POSER
**1. J2 : c4/ma-fahrt-wartet-1224 @ af9da22b783700f6aaf35e74065f9314c53cb919** (sur 740abb6dc00)
But : sans réseau, « Kann nicht mitfahren » doit dire « wartet auf Netz », pas « Die Einsatzleitung organisiert neu ».
`src/modules/fahrgemeinschaft/components/FgWartet.jsx` est posé dans Plan.jsx, SchichtFahrgemeinschaft.jsx et ProfilMaquette.jsx ; les bancs sont verts. **Dans l'app montée, la phrase n'a PAS changé** (compte « dabei », Plan, 360, réseau coupé ; l'Absage arrive bien en base au retour).
Prochain pas : pendant la coupure, lire ce que `zeileWartet("state:fahrgemeinschaften", id, "fahrgemeinschaften")` (src/lib/storage.js, l. 3657) voit dans la file : l'écriture est-elle sous cette clé, sous quelle forme, et l'id est-il le même ? Cause pas trouvée. Puis `outils/j24.js` avec `["netz"]`.

**2. Petits Verlauf : c4/ma1-wip-kleine-verlaeufe @ c2e043351c17b8834bdc024e8bbe9699bbf7969a**
Fahrzeug-Akte, onglet Verlauf des LN, Historie de la Zeiterfassung, « gültig ab » des Konditionen : une panne dit « nicht gelesen » et « Erneut laden ». Vu dans l'app.
Prochain pas : trois gardes rouges à accorder : `ln-struktur-a-extraktion.test.js`, `entete-alle-1058-c.test.jsx` (lignes de LnManagementView), `ba03-freigabe-zeile-vorab.test.js` (ligne Speichern de KonditionenGueltigAb). Puis réunir avec la production, rejouer, une ligne dans la file.

#### Pièges
- `src/legacy/App.jsx` est tenu par une douzaine de gardes : ne pas y toucher.
- `MaHeute.jsx` garde son nombre de lignes. Une ligne changée se déclare à trois endroits : `_gewollt.js`, `_ma1-1223-zeilen.js` (paires, `MA1_REIHE_PAARE` en premier), et le sha du commit dans `_commitsApp1223.js` (donc plus d'amend après).
- Rouges aussi sur h157, pas à nous : ma-optionen-1219 et titel-normal-ma-1222 (App.jsx, 2514f7a68e5), terrain-1218, design.schrift-einheitlich. S1 a les rouges d'App.jsx.
- Le banc `src/modules/v2/ansicht` efface le fichier suivi `vergleich.basis-fermeture-1219.tmp.js` : le rendre avant de committer.
- Plus de 200 bancs d'un coup épuisent la mémoire : `--maxWorkers=4`, par paquets.
- Une lecture refusée rend 200 sans ligne ; `app_state_lesbar` fait la différence.
- L'app s'ouvre sur Plan : toucher d'abord `[data-anker=ma-tab-heute]`.

#### Outils : `reprise-1224/ma1-outils/`
`bau7.mjs <dist>` construit ; `K=<cles.tsv> bash start2.sh <port> <dist>` ouvre la base inventée ; `M=<s> P=<port> bash q.sh < x.js` joue. `cles-heute.tsv` = clés du jour, `cles-alt.tsv` = 22.12. `ord.js` = hauteurs des blocs de Heute, `tk.js` = Tank, Material, Stunden, `j24.js` = J2 et J4 (`weg2.js` avant, pour enlever des Ist). Les chemins du dossier de travail sont écrits dedans : à remplacer.

#### J'attends
- Rien de COORD4 : « Geändert seit deiner Bestätigung » reste en haut (décidé). À vérifier : elle disparaît dès que la personne a répondu, et dit l'ancien et le nouvel horaire. Ensuite, avec MA-TELEFON : une journée entière du Mitarbeiter à 360, noter chaque endroit où il doit chercher.
- **COORD2** : la pose de 740abb6dc00.

**Pas essayé** : un vrai téléphone, Safari, le mode sombre, la vraie base.

## 2. Tout ce qu’elle a fait, dans l’ordre
« en ligne » = dans la production h176 (2cb1d990d49) ; « repris » = même changement, autre numéro ; « pas en ligne » ne veut pas dire « à poser » : voir le § 1 et `../LOTS-PAS-EN-LIGNE.md`.

- 23.12. 12:00 · `de35fc94cb9` · en ligne · MA-1 : Heute, Plan et Team disent la même chose au Mitarbeiter
  > Un seul « Vor Ort » pour les trois écrans ; une Schicht refusée n'attend plus de réponse ; les semaines suivantes qui
  > attendent sont nommées ; « Kann nicht » laisse une trace ; pièce encore valable « läuft bald ab » ; « Treffpunkt » une
  > fois ; « bis 07:00 » pour une voiture de 07:00 ; pas de « Alles unterschrieben » sans document ; dates TT.MM.JJJJ ;
  > plus de 403 bautagebuch_liste à l'ouverture. Banc : src/__tests__/ma1-arbeit-1223 (10 rouges avant, 13 verts après).
- 23.12. 12:09 · `43c10c48925` · en ligne · MA-1 : un compte Mitarbeiter ne demande plus la liste du bureau ; Team dit ce qu'il compte
  > bautagebuch_liste : la table des droits ne se charge pas chez un Mitarbeiter, la règle le sait maintenant (plus de 403).
  > « Alles erledigt · Nichts offen für dich » dans Team alors que le Plan attend des réponses : la phrase parle de Team.
  > MaPlan : l'ajout de `msgs` déclaré mot pour mot à T36 E1.
- 23.12. 12:16 · `b0fb348bb10` · en ligne · MA-1 : la nuit après minuit « läuft », « Feierabend » dit le geste qui manque
  > Plan : la Nachtschicht commencée hier et pas finie s'appelle « läuft · bestätigt ». « Feierabend » refusé alors que
  > « Vor Ort » est affiché (posé par le Teamleiter) : la phrase dit d'appuyer soi-même sur « Vor Ort ». Rien de plus n'est écrit.
  > Gardes : lignes déclarées mot pour mot (MaHeute, et celles de SRV1 dans Team, rouges avant ce lot).
- 23.12. 12:26 · `77d34f939b4` · en ligne · MA-1 : « Ich komme? » ne se demande plus au conducteur, qui n'a aucun bouton pour y répondre
- 23.12. 12:31 · `4c0edfec7ec` · en ligne · MA-1 : la liste des écrans et gestes calculée depuis le code (inventar.mjs)
- 23.12. 12:35 · `7b837fe67ec` · en ligne · MA-1 : les lignes de MaHeute déclarées mot pour mot à la garde ma-optionen
- 23.12. 12:43 · `6e64e5631b2` · pas en ligne · MA-1 : une seule source pour « vor Ort », un seul nombre pour la semaine, la dernière réponse du passager
  > Heute (Zwilling) lit la présence comme son en-tête. Heute compte ses Schichten comme le Plan, la pastille compte toutes
  > les semaines d'après. Chez le conducteur, « kommt mit » ne se lit plus après « fährt doch nicht mit » (affichage, aucun
  > droit changé). « Kann nicht » n'est plus offert sur une Schicht finie ; sans réseau, sa trace dit « wartet auf Netz ».
- 23.12. 12:46 · `f9f4b978700` · en ligne · MA-1 : une seule source pour « vor Ort », un seul nombre pour la semaine, la dernière réponse du passager
  > Heute (Zwilling) lit la présence comme son en-tête. Heute compte ses Schichten comme le Plan, la pastille compte toutes
  > les semaines d'après. Chez le conducteur, « kommt mit » ne se lit plus après « fährt doch nicht mit » (affichage, aucun
  > droit changé). « Kann nicht » n'est plus offert sur une Schicht finie ; sans réseau, sa trace dit « wartet auf Netz ».
- 23.12. 12:55 · `46a725852c9` · en ligne · Gardes : MeineUnfaelle et le monde inventé de MA-1 nommés dans leurs listes
- 23.12. 13:02 · `845da5a8fa5` · en ligne · MA-1 : l'après-midi, « Heute » compte la Schicht finie non confirmée comme le Plan (l'heure vraie, pas midi)
- 23.12. 13:03 · `df974587758` · en ligne · Carte temps réel régénérée
- 23.12. 13:10 · `17775954119` · en ligne · Diagnostic : les deux files d'attente hors réseau de MA-TELEFON inscrites dans la liste des clés de l'appareil
- 23.12. 13:44 · `7fda7708b66` · en ligne · MA-1 : noté absent par le Sakra, « Heute » le dit au lieu de « Anwesenheit gemeldet »
- 23.12. 13:51 · `bb765184dd8` · en ligne · MA-1, deuxième sha : « Feierabend » sur Heute, « Ich kann doch kommen », la cloche du conducteur dit qui ne vient pas
  > Le Zwilling de Heute montre la Schicht jusqu'à sa vraie fin (la nuit comprise). Un Nachweis tenu deux fois compte une fois.
  > Team et Check-in lisent la présence eux-mêmes. Aucun droit changé, aucune migration.
- 23.12. 13:51 · `dd9620a3937` · en ligne · Feuille critique renouvelée ; useAnwesen avant le retour anticipé
- 23.12. 13:54 · `2a2ff62edf0` · en ligne · MA-1 : dates allemandes dans les cloches de la Fahrgemeinschaft ; le banc lit la cloche comme en production
- 23.12. 13:56 · `9ef866f1925` · en ligne · Garde d'App.jsx : la première écriture de netz:wieder_lesen_1223 nommée aussi
- 23.12. 13:59 · `c4735541f9a` · en ligne · Sept fichiers temporaires retirés (.basis-entlasten-16598-*), commités par erreur
- 23.12. 14:04 · `7bc6080a1fb` · en ligne · MA-1 : « Ich bin vor Ort » à partir de 3 heures avant le début ; plus tôt, la carte dit l'heure (Heute, Plan, Team, Anträge)
- 23.12. 14:30 · `bae08e74ea9` · en ligne · MA-1 : le Material non reçu reste dit simplement au Mitarbeiter (la phrase du bureau avait changé dans un autre lot)
- 23.12. 14:43 · `dfc1e464759` · en ligne · Garde des fichiers de Team : les deux lignes de MA-TELEFON (envoi en cours) nommées
- 23.12. 15:23 · `34a8b61f3af` · pas en ligne · MA-1 : une semaine pas lue n'est plus « Heute frei » : Heute, Plan, Team, Stunden et le Zwilling le disent
- 23.12. 15:25 · `0815b8f4a8a` · pas en ligne · MA-1 : quand le plan ne se charge pas, le dernier plan connu avec son heure
- 23.12. 15:31 · `fa80757eb36` · pas en ligne · MA-1 : « Plan nicht geladen » posé sans toucher aux bancs qui figent Stunden et Team ; formes intermédiaires nommées
- 23.12. 15:37 · `b543bfe5b9a` · pas en ligne · MA-1 : Stunden sans plan : « – » et « Nicht gelesen », jamais 0:00 h ; les trois tuiles tiennent à 320
- 23.12. 16:08 · `4b6e1a1af31` · pas en ligne · MA-1, troisième sha : « Feierabend » confirme d'une touche le « Vor Ort » noté par l'équipe ; plan pas lu : bande de la semaine et Stunden sans faux « frei » ni « abgeschlossen » ; le dernier plan part avec le compte
- 23.12. 16:13 · `5aeddfe5f8d` · pas en ligne · Gardes : formes intermédiaires de MA-TELEFON dans App.jsx nommées ; ligne « Ich bin vor Ort » des Anträge rendue mot pour mot
- 23.12. 17:04 · `2c5ba18fb29` · pas en ligne · MA-1 : l'arrivée notée par l'équipe garde son heure, aussi sans réseau (D20) ; une lecture tombée ne change plus l'état (D21, D22, D23)
  > D20 : « Feierabend » sans réseau garde les deux gestes dans la file, l'arrivée de l'équipe avec son heure, la fin à l'heure du toucher. Jamais « maintenant ».
  > D21 : semaine en cours pas lue → « Dein Plan konnte gerade nicht geladen werden », bouton « Andere Wochen ansehen ».
  > D22 : réponses pas lues → « Antwort nicht geladen », ni « offen », ni « Ablehnen », ni pastille, ni somme.
  > D23 : clôture pas lue → aucun mois « abgeschlossen ».
- 23.12. 17:08 · `fb899a1099f` · pas en ligne · MA-1 : déclaration sans valeur inutile (lint), même effet
- 23.12. 17:30 · `dd85f431bff` · pas en ligne · MA-1 : INFO-STANDARD sur Heute, Plan et Schicht, avec la tête du 23.12. (D20 à D23)
  > Fonction et Auftrag en toutes lettres ; PSA avec l'heure limite et la suite ; numéros absents : « fehlt noch » au Sakra, rien au Sicherungsposten.
  > Réparé : « fällt deine Schicht am weg » avait perdu son jour (le dossier donne des Date), et la première Schicht était triée par nom de jour.
- 23.12. 17:48 · `e4889a85e6f` · en ligne · Feierabend sans réseau : la base reçoit l'arrivée notée par l'équipe, puis la fin à l'heure du geste (D20)
  > En production, le geste partait au retour du réseau, était refusé (« erst vor Ort melden ») et disparaissait, sous un « ✓ Feierabend ».
  > Porte commune de Heute et de Plan : l'arrivée déjà à l'écran part d'abord, à son heure, jamais « maintenant » ; avec et sans réseau, une seule touche.
  > Une fin ou une arrivée refusée reste sur le téléphone avec le motif, repart à chaque essai, et l'écran dit « nicht angekommen » au lieu du ✓.
  > Droits, paie et base inchangés ; aucune migration, aucune clé. Requête de comptage (lecture seule) : scripts/ma-arbeit-1223/feierabend-zaehlung.sql
- 23.12. 17:52 · `02170ef751b` · en ligne · Feierabend sans réseau : le lecteur de la file dans son propre fichier, la phrase de refus après le Bautagebuch
- 23.12. 18:00 · `1d5b303d759` · pas en ligne · MA-1 : tête du Mitarbeiter, D20 aussi depuis Plan (porte commune), D22 sans appel à répondre ni compte tant que les réponses ne sont pas lues
  > Même correctif que c4/fix-feierabend-netz-1223, posé sur cette tête ; vorOrtBestaetigen devient inutile (statusMelden porte l'arrivée déjà à l'écran).
- 23.12. 18:21 · `c82454af1f0` · en ligne · StatusOffen : un composant par défaut, comme le banc général des écrans le demande ; même affichage
- 23.12. 18:21 · `49a88211d16` · pas en ligne · StatusOffen : un composant par défaut, comme le banc général des écrans le demande ; même affichage
- 23.12. 18:25 · `1b338e75485` · en ligne · Banc des écrans : StatusOffen est vide tant que rien n est refusé, déclaré avec sa raison
- 23.12. 18:25 · `00ad979de3f` · en ligne, repris · Banc des écrans : StatusOffen est vide tant que rien n est refusé, déclaré avec sa raison
- 23.12. 18:34 · `9b95e052bd5` · pas en ligne · MA-1 : présence ou Fahrgemeinschaft pas lues : Heute et Team le disent ; un geste en attente part aussi à la reconnexion
  > Présence (state:anwesen) pas lue, Schicht commencée : « Erneut laden » à la place de « Ich bin vor Ort », qui aurait écrit une arrivée trop tardive à
  > quelqu'un que l'équipe a déjà noté ; « 0 von 2 » devient « nicht geladen ». Avant le début, le geste reste offert.
- 23.12. 18:40 · `9560888b2b5` · en ligne · Réunion : tête du Mitarbeiter c4/ma-tete-1223b @ 9b95e052bd5, posée sur c4/app-gesamt-1223 @ 58e6160136e
  > Un seul commit au lieu d'une fusion : MaHeute.jsx était en conflit, et sa garde (ma-optionen) demande des lignes attribuables.
  > Gardé des deux côtés : best.laedt et antwortFehlt (Plan), Bautagebuch et la phrase de refus (Heute), les phrases INFO de Stunden et « Nicht gelesen »,
  > le matériel de MA-3 et MA-TELEFON tel qu'il est dans la réunion.
- 23.12. 18:40 · `a52c8f4ad78` · en ligne · MA-1 : INFO-STANDARD sur Heute, Plan et Schicht (c4/ma-info-1223 @ dd85f431bff), posé sur la réunion
- 23.12. 18:50 · `15ca5eec40d` · en ligne · MA-1 : banc des lectures tombées, la phrase réunie de Plan
- 23.12. 19:30 · `482057f743a` · en ligne · h98 · Mein digitaler Zwilling, Mitarbeiter : la Fahrgemeinschaft reste sous les yeux, « Mehr dazu » ne dit que le connu, les Abläufe ne sont plus une lacune
- 23.12. 19:44 · `f2761bfd111` · en ligne · h98 · Zwilling, Mitarbeiter : la porte du Profil tient la carte entière avec son titre, pas seulement son bouton (Nachweise, Verfügbarkeit)
- 23.12. 19:48 · `f94a818cffb` · en ligne · Bande « Unterwegs » : une lecture tombée avec du réseau ne dit plus « Kein Netz »
- 23.12. 20:02 · `fc6e877d2fd` · en ligne · h98 · « Mein digitaler Zwilling » ouvert depuis Plan, Stunden ou Team puis fermé : retour au même écran, même semaine ou même mois, même hauteur
- 23.12. 20:17 · `06bc020b25e` · en ligne · h98 · Zwilling, Mitarbeiter (ordre du Chef, 19:40) : une ligne par chose, le détail dans la feuille, ce qui informe seulement fermé tout en bas
- 23.12. 20:20 · `936f54ffa1b` · en ligne · h98 · Zwilling, Mitarbeiter : « Ist-Zeit eintragen » dit son jour et ouvre la Schicht de ce jour, saisie ouverte
- 23.12. 20:25 · `729fa9a278c` · en ligne · Plan : la ligne « andere Woche » prend une classe au lieu d'un style en ligne (banc mq2-keine-px) ; même rendu
- 23.12. 20:34 · `1f61ff82422` · en ligne · Plan : « Leistungsnachweise offen » ouvre la feuille sur le Leistungsnachweis ; « Einsatzleitung prüft deine Zeit » reste dans sa carte
- 23.12. 20:51 · `624f0cf1932` · en ligne · h98 · Zwilling, Mitarbeiter : après un geste, le Retour ramène au Plan d'où l'on vient ; un geste n'est plus annulé après la petite feuille ; Leistungsnachweis « seit » le plus ancien
- 23.12. 21:02 · `2355302114f` · en ligne · h98 · Zwilling, Mitarbeiter : la conversation ouverte dans Team revient ; le délai se lit toujours sur la ligne ; « Leistungsnachweise offen » arrive sur le Leistungsnachweis
- 23.12. 21:13 · `5aa0ee07861` · en ligne · Heute : le bouton de message reste à côté de « Feierabend », il ne tombe plus seul dessous
- 23.12. 22:14 · `ad4a85e5b5a` · en ligne · fix(ma-nacht): la nuit — à droite du Plan s'ouvre la Schicht qui court ; Fahrgemeinschaft sur deux lignes ne mord plus sur la ligne d'après
  > - Plan, grand écran, 01:30 : sans choix, la nuit commencée hier passe avant la Schicht de ce soir (rechtsErste, banc ⑪b).
  > - Heute, 320 : la cible de 44 px garde sa place quand le texte passe à la ligne ; 390 inchangé.
- 23.12. 22:27 · `9ea24466f19` · en ligne · fix(ma-zwilling): « Ist-Zeit eintragen » dans « Alles, was über dich läuft » ouvre la Schicht de ce jour, saisie ouverte ; avant : la semaine d'aujourd'hui
  > Même porte que la page neuve, déposée par Heute avec sa liste, et seulement pour la personne à l'écran. Sans elle, le Plan comme avant.
- 23.12. 22:31 · `fda4fdc78b3` · en ligne · feat(ma-plan): un numéro qui manque dit qui le saisit (la Einsatzleitung) et quoi faire si ça presse
  > Sakra seulement, sous les cases SAP-Nr. et Share-ID. Affichage seul.
- 23.12. 22:45 · `1ed1ed639a2` · en ligne · fix(ma-eins): un papier encore valable n'est plus « abgelaufen » ; la carte « Morgen » attend sa place chez le Mitarbeiter
  > - La Vorschau juge un Nachweis au jour de la Schicht ; les listes (Mitarbeiter, bureau) et « Verbunden » le disaient d'aujourd'hui. La date tranche, le dernier jour est valable :
  >   « läuft am 01.01.2027 ab », « Läuft ab: … », « dann abgelaufen ».
  > - Clé josan:zwilling_eins_1223 : la carte « Morgen » n'est pas montée chez le Mitarbeiter ; « Geändert seit deiner Bestätigung » reste.
- 23.12. 23:02 · `e215c3ac999` · en ligne · fix(ma-eins): la carte « Morgen » juste sous la Schicht ; « Für morgen ist alles bereit. » seulement quand la liste de Heute est lue et vide
  > - Clé josan:zwilling_eins_1223 (AUS : rien). Avant, la carte était au-dessus de la Schicht et poussait « Feierabend » vers le bas.
  > - « Treffpunkt: Treffpunkt … » : le mot une seule fois, le lien n'est plus écrit en toutes lettres.
- 23.12. 23:21 · `314be967fb3` · en ligne · feat(ma-lohn): son Lohn dans « Alles, was über dich läuft » — Abrechnung da ou pas, l'état de ses heures, le mois abgeschlossen ou pas, qui est dran
  > - Mois passé et mois en cours, sa vue seulement (clé zwilling:nach_planspiel_1223). Lecture seule : meine_lohnabrechnungen(), le verrou du mois, son Ist.
  > - Aucune heure ni aucun montant calculé ; aucune date promise ; pas lu se dit « nicht gelesen », jamais « pas là ».
  > - « Lohnabrechnung ansehen » mène à sa carte dans le Profil.
- 23.12. 23:42 · `37c909fbfff` · en ligne · Bandeau du bureau : l'ombre se dit en rem, plus en px (garde des règles d'écran)
  > src/modules/zwillingNeu/kern/stil.css ligne 66 : « 2px » devient « .125rem », le même dessin.
  > Banc regles-ecran-app-1219 : 1 rouge avant.
- 24.12. 00:26 · `342767101ef` · en ligne · Lohn du Mitarbeiter : une lecture tombée ne dit plus « Abrechnung noch nicht da »
  > Mois fermé et Abrechnungen pas lues : seulement « Monat abgeschlossen », personne n'est dit dran (S4, MA-RECETTE).
  > Des heures seulement refusées : « eine Ist-Zeit abgelehnt » au lieu de « fehlt ».
- 24.12. 01:19 · `9e0b1b6aace` · en ligne · Feuilles : celles du Mitarbeiter restent après la feuille de l'app, d'où qu'elles viennent
  > Sous perf:ma_leicht_1223 (build, éteint), l'assistant, le moteur et le bureau tirent geteilt-ma.css avant le premier dessin ; à force égale
  > elle perdait : Material 13 px au lieu de 12, Team 14 px de marge en trop à 1440. Sans interrupteur, l'ordre était déjà celui-là.
- 24.12. 02:35 · `2a87aac4644` · en ligne · Mitarbeiter : un plan pas lu ne se dit plus « Heute frei »
  > Panne, refus (réponse vide) ou semaine manquante, sans copie sur l'appareil : Heute, Plan, Stunden, Team et « Mein digitaler Zwilling »
  > disaient « Heute frei », « keine Einsätze », « 0:00 h », « alles erfasst ». Ils disent « Dein Plan konnte gerade nicht geladen werden »,
  > avec « Erneut laden » et les dernières Schichten connues de l'appareil, avec leur heure (même compte, sept jours au plus).
- 24.12. 02:40 · `e967ff42333` · en ligne · Mitarbeiter, plan pas lu : « Morgen » (dès 16 h) et les listes de Stunden ne disent plus « keine Schicht » ni « Noch keine Einsätze »
- 24.12. 02:47 · `c5abd924040` · en ligne · Carte des lectures : l'écran Unterkunft et l'écran Team après « plan pas lu »
  > La carte est relevée du code. planUngelesen.js nomme les clés du plan ; les deux
  > requêtes du Team ne les lisent pas, elles sont nommées comme telles dans le script.
- 24.12. 02:47 · `c57235af56b` · en ligne · Carte des lectures : l'écran Unterkunft et l'écran Team après « plan pas lu »
  > La carte est relevée du code. planUngelesen.js nomme les clés du plan ; les deux
  > requêtes du Team ne les lisent pas, elles sont nommées comme telles dans le script.
- 24.12. 02:47 · `c418e6feeb1` · en ligne · Mitarbeiter, plan pas lu : « Morgen » (dès 16 h) et les listes de Stunden ne disent plus « keine Schicht » ni « Noch keine Einsätze »
- 24.12. 02:47 · `ad841ea7047` · en ligne · Mitarbeiter : un plan pas lu ne se dit plus « Heute frei »
  > Panne, refus (réponse vide) ou semaine manquante, sans copie sur l'appareil : Heute, Plan, Stunden, Team et « Mein digitaler Zwilling »
  > disaient « Heute frei », « keine Einsätze », « 0:00 h », « alles erfasst ». Ils disent « Dein Plan konnte gerade nicht geladen werden »,
  > avec « Erneut laden » et les dernières Schichten connues de l'appareil, avec leur heure (même compte, sept jours au plus).
- 24.12. 03:30 · `8826b5b380a` · en ligne · Plan pas lu : « Erneut laden » relit vraiment ; sans Schicht, dire ce qui a été lu en dernier
  > Une réponse vide était retenue deux minutes comme « n'existe pas » : après un
  > clic pendant la panne, le plan ne revenait plus. Relire oublie cela pour le plan.
  > Lu et sans Schicht : « Zuletzt gelesen heute 05:40: keine weitere Schicht. »
- 24.12. 03:30 · `46475da8baf` · en ligne, repris · Plan pas lu : « Erneut laden » relit vraiment ; sans Schicht, dire ce qui a été lu en dernier
  > Une réponse vide était retenue deux minutes comme « n'existe pas » : après un
  > clic pendant la panne, le plan ne revenait plus. Relire oublie cela pour le plan.
  > Lu et sans Schicht : « Zuletzt gelesen heute 05:40: keine weitere Schicht. »
- 24.12. 03:46 · `171c7bcc1c3` · en ligne · Mitarbeiter : « 0 », « keine », « nichts » seulement après une vraie lecture (Stunden, Team, entreprise neuve)
  > Stunden : confirmations ou heures non lues sans copie sur l'appareil → « nicht
  > geladen » à la place de 0:00 h ; Anträge non lus → aucune Gutschrift 0:00 h.
  > Team : « Erneut laden » sur la carte, Gesendet, Für dich et Mitteilungen.
  > plan_da() (20261223561000, à poser par COORD2) dit si la maison a déjà un plan ;
  > sans elle, l'app dit « nicht geladen » comme avant.
- 24.12. 04:02 · `b66c83faa37` · en ligne · Team : un fil s'ouvre de nouveau (crochet React mal placé dans 171c7bcc1c3) ; fil en route, documents pas lus : le dire
- 24.12. 04:20 · `e8cfe59a3b9` · en ligne · Garde ma-optionen : un commit qui laisse App.jsx identique à l'octet n'a rien à y attribuer
  > 2a87aac4644 ne touche que MaHeute.jsx, et ses lignes sont déjà nommées ; le refus
  > venait de l'état d'App.jsx à ce moment, que l'aide ne savait pas lire.
- 24.12. 04:37 · `155aaa89cd7` · en ligne · Carte des lectures refaite après la réunion
- 24.12. 05:18 · `23580ae1ba2` · en ligne · Mitarbeiter : « Alles erledigt » d'une vieille copie dit « Stand von heute 07:10 »
  > Si la lecture du dossier tombe et que l'appareil garde une copie, la ligne
  > Dokumente nomme l'heure du dernier échange réussi avec le serveur.
- 24.12. 06:11 · `11b05d9074e` · en ligne · Personal im Büro : vom Server abgelehnt ist nicht leer (« Erneut laden » statt 0)
  > Darf ein Konto eine Quelle nicht lesen, antwortet der Server 200 ohne Zeile. Der Schirm schrieb daraus « 0 von 0 Dokumenten
  > vorhanden », « Heute gesperrt : 0 Personen », « Keine Mitarbeiter ». Kommt state:verwaltung, app:stammdaten oder state:antraege
  > leer an, fragt der Büroschirm jetzt app_state_lesbar ; ohne « ja » gilt die Quelle als nicht gelesen (lib/leseAbgelehnt.js).
  > Dazu : « Genommen » ist « — », solange Anträge oder Bürotage fehlen ; Verbandbuch und PSA-Ausgabe haben « Erneut laden » ;
  > ohne gelesene Konten bucht der Wächter keinen Verfall. Rechte und Lohn unverändert, kein Schlüssel.
- 24.12. 06:29 · `dceaa54854d` · en ligne · Verlauf : nicht gelesen ist nicht 0, und zwei Geräte zeigen dasselbe
  > Gefallene Lesung : der Schirm sagte « 0 Einträge », « Keine Einträge für diese Auswahl » und im Zwilling « steht kein Eintrag ».
  > Jetzt « Der Verlauf ist gerade nicht geladen » mit « Erneut laden », keine Zahl, kein leeres CSV. Der offene Schirm holt alle
  > 30 s nur die neuen Zeilen vom Server, und alles neu, wenn er wieder sichtbar wird oder das Netz zurückkommt.
  > Nur Lesen ; Rechte, enge Sicht und Lohnmaske unverändert, kein Schlüssel.
- 24.12. 07:05 · `738c2b24bb9` · pas en ligne · Verlauf : nur das Neue lesen, nach einer Störung immer seltener
  > verlauf_seite_brut ist teuer. Leere Liste : nur die Zeilen seit dem Öffnen des Schirms. Schirm wieder sichtbar oder Netz zurück :
  > nur die Zeilen seit der letzten. Das ganze Journal nur nach einer gefallenen Lesung : nach 30 s, 60 s, dann alle 120 s, und
  > sofort beim Tippen oder wenn das Netz zurück ist.
- 24.12. 07:13 · `7d37525161c` · pas en ligne · Büro : ein Anschluss für alle Schirme, abgelehnt ist nicht leer
  > Derselbe Fehler wie in Personal : darf ein Konto nicht lesen, antwortet der Server leer. Lohn sagte dann « ohne schwere
  > Auffälligkeit », Fuhrpark « nichts läuft ab », Projekte « noch kein Projekt », Finanzen « 0 € Gewinn », QM « nichts offen ».
  > storage.js merkt sich, was leer ankam ; die Büroschale fragt je Ansicht und Quelle höchstens einmal, ob das Konto lesen darf
  > (lib/leseAbgelehnt.js). Ohne « ja » gilt die Quelle als nicht gelesen, und die Schirme sagen, was sie bei einer Störung
  > schon sagen. Der Zwilling rechnet neu, wenn sich der Lesestand ändert. Rechte und Lohnrechnung unverändert, kein Schlüssel.
- 24.12. 08:04 · `e702268d359` · pas en ligne · Kleine Verläufe : nicht gelesen ist nicht leer, nur das Neue lesen
  > Fahrzeug, LN, Zeiterfassung und Lohn-Konditionen sagen « nicht gelesen » mit « Erneut laden » statt « keine Einträge ».
  > Offen lesen sie alle 30 s nur die neuen Zeilen, nach einer gefallenen Lesung nach 30, 60, 120 s.
  > Ein Journal mit mehr als 5000 Zeilen gilt nicht mehr als gefallen und wird nicht im Takt ganz neu gelesen.
  > Die Marke « unvollständig » übersteht das Neulesen (React Query verlor sie).
- 24.12. 08:17 · `c2e043351c1` · pas en ligne · WIP kleine Verläufe : ein Satz statt zwei, Speichern erst nach dem Lesen
- 24.12. 08:18 · `d67aba7cb77` · pas en ligne · Verlauf : ein langer Verlauf (mehr als 5000 Zeilen) gilt nicht als gefallen, er wird nicht im Takt ganz neu gelesen
- 24.12. 09:06 · `48af4fdcf21` · en ligne · Schicht : SAP-Nr. und Share-ID wieder für alle, auch wenn sie noch fehlen
  > Seit dem 23.12. sah sie ohne Wert nur noch der Sakra. Wer kein Sakra ist, sieht wieder beide Zeilen, mit « fehlt noch » statt « — ».
- 24.12. 09:14 · `8f35a1583f1` · pas en ligne · Heute : « Fahrgemeinschaft: Ich komme? » auch wieder für den Fahrer, und er kann antworten
  > Seit dem 23.12. fehlte die Zeile dem Fahrer. Sie steht wieder wie am 22.12. ; im Profil hat er jetzt « ✓ Ich komme », danach geht sie weg.
- 24.12. 09:17 · `3ca21ac441e` · pas en ligne · Garde titel-normal : la réponse du conducteur, nommée
- 24.12. 09:30 · `a4c512aae0c` · pas en ligne · Garde : le commit de Heute relu et inscrit
- 24.12. 09:30 · `6f4dc249b40` · pas en ligne · Heute : l'ordre du 22.12. de nouveau en haut, « Als Nächstes » et « Morgen » juste après « Noch offen »
  > Les deux blocs ajoutés depuis poussaient « Was sich für dich geändert hat », « Diese Woche » et « Noch offen » de 130 à 540 px vers le bas.
  > Ce que la chaîne de la personne demande (Führerschein, Fahrt) reste en haut, comme le 22.12. Aucune clé, aucune migration.
- 24.12. 09:34 · `0bc336dbf6e` · pas en ligne · Garde : la place juste après la liste
- 24.12. 09:52 · `740abb6dc00` · pas en ligne · Garde : les quatre lignes de Heute en paires exactes
- 24.12. 10:02 · `af9da22b783` · pas en ligne · Fahrgemeinschaft sans réseau : « wartet auf Netz », plus « Die Einsatzleitung organisiert neu »
  > Vu par MA-RECETTE (J2) : la réponse était encore sur le téléphone, personne ne la connaissait. La phrase d’avant revient seule quand elle est partie.

## 3. Ses branches, dernier état
| Dernier travail | Branche | sha | État |
|---|---|---|---|
| 23.12. 12:35 | c4/ma-arbeit-1223 | 7b837fe67ec | en ligne |
| 23.12. 12:43 | c4/ma-tete-1223 | 6e64e5631b2 | pas en ligne, pas dans la file |
| 23.12. 17:30 | c4/ma-info-1223 | dd85f431bff | pas en ligne, pas dans la file |
| 23.12. 18:25 | c4/fix-feierabend-netz-1223 | 1b338e75485 | en ligne |
| 23.12. 18:34 | c4/ma-tete-1223b | 9b95e052bd5 | pas en ligne, pas dans la file |
| 23.12. 18:50 | c4/ma-union-1223 | 15ca5eec40d | en ligne |
| 23.12. 19:48 | c4/ma-unterwegs-wort-1223 | f94a818cffb | en ligne |
| 23.12. 20:02 | c4/h98-ma-punkte-1223 | fc6e877d2fd | en ligne |
| 23.12. 20:20 | c4/h98-ma-platz-1223 | 936f54ffa1b | en ligne |
| 23.12. 20:34 | c4/ma-plan-px-1223 | 1f61ff82422 | en ligne |
| 23.12. 21:13 | c4/h98-ma-reste-1223 | 5aa0ee07861 | en ligne |
| 23.12. 22:27 | c4/h98-ma-nacht-1223 | 9ea24466f19 | en ligne |
| 23.12. 22:31 | c4/ma-nummern-1223 | fda4fdc78b3 | en ligne |
| 23.12. 23:02 | c4/h98-ma-eins-1223 | e215c3ac999 | en ligne |
| 23.12. 23:21 | c4/h98-ma-lohn-1223 | 314be967fb3 | en ligne |
| 23.12. 23:42 | c4/h98-ma-schatten-1223 | 37c909fbfff | en ligne |
| 24.12. 00:26 | c4/h98-ma-lohn-s4-1223 | 342767101ef | en ligne |
| 24.12. 01:19 | c4/h98-start-1223 | 9e0b1b6aace | en ligne |
| 24.12. 03:30 | c4/h98-plan-fehlt-1224 | 8826b5b380a | en ligne |
| 24.12. 03:30 | c4/h98-plan-fehlt-prod-1224 | 46475da8baf | en ligne, repris |
| 24.12. 04:20 | c4/h98-ma-optionen-1224 | e8cfe59a3b9 | en ligne |
| 24.12. 04:37 | c4/h98-ma-gelesen-1224 | 155aaa89cd7 | en ligne |
| 24.12. 05:18 | c4/h98-ma-stand-1224 | 23580ae1ba2 | en ligne |
| 24.12. 06:11 | c4/h98-personal-gelesen-1224 | 11b05d9074e | en ligne |
| 24.12. 06:29 | c4/h98-verlauf-frisch-1224 | dceaa54854d | en ligne |
| 24.12. 07:05 | c4/h98-verlauf-sparsam-1224 | 738c2b24bb9 | pas en ligne, pas dans la file |
| 24.12. 07:13 | c4/h98-buero-leer-1224 | 7d37525161c | pas en ligne, pas dans la file |
| 24.12. 08:17 | c4/ma1-wip-kleine-verlaeufe | c2e043351c1 | pas en ligne, pas dans la file |
| 24.12. 08:18 | c4/lot-verlauf-sparsam-1224 | d67aba7cb77 | inscrit dans FILE-LOTS |
| 24.12. 08:18 | c4/lot-buero-leer-1224 | 08acdc77901 | dans la file (h148-1224) |
| 24.12. 09:06 | c4/ma-nummern-zurueck-1224 | 48af4fdcf21 | en ligne |
| 24.12. 09:17 | c4/ma-fahrt-frage-zurueck-1224 | 36290fc2cb5 | inscrit dans FILE-LOTS |
| 24.12. 09:52 | c4/ma-heute-reihe-1224 | 740abb6dc00 | retenu dans la file (h180-1224) |
| 24.12. 10:02 | c4/ma-fahrt-wartet-1224 | af9da22b783 | pas en ligne, pas dans la file |

## 4. Tout ce qu’elle a écrit sur le bus, dans l’ordre

- 23.12. 12:36 · MA-1 Meine Arbeit, lot 1 : tableau, fiche, ligne de réunion, images
- 23.12. 13:42 · MA-1 : tableau mis à jour (tête du Mitarbeiter c4/ma-tete-1223b, gestes rejoués)
- 23.12. 16:21 · MA-1 : fiche et tableau du troisième sha (5aeddfe5f8d)
- 23.12. 17:32 · MA-1 : D20 à D23 et INFO-STANDARD, fiche et tableau
- 23.12. 18:52 · MA-1 : réunion du Mitarbeiter, D20 pour la production, sources coupées une par une
- 23.12. 19:48 · MA-1 : points Zwilling et bande Unterwegs livrés
- 23.12. 20:18 · MA-1 : une ligne par chose, page du Mitarbeiter, preuve à 360
- 23.12. 20:26 · MA-1 : Ist-Zeit du jour, série large triée
- 23.12. 20:35 · MA-1 : deux restes du Plan
- 23.12. 20:51 · MA-1 : restes du Zwilling
- 23.12. 21:03 · MA-1 : restes du Zwilling, suite
- 23.12. 21:06 · MA-1 : tête réunie
- 23.12. 21:13 · MA-1 : largeurs revues
- 23.12. 22:14 · docs(ma-1): la nuit et la semaine vide à toutes les largeurs
- 23.12. 22:31 · docs(ma-1): ouverture remesurée, Ist-Zeit et numéros
- 23.12. 23:06 · docs(ma-1): josan:zwilling_eins_1223 chez le Mitarbeiter, A et B
- 23.12. 23:53 · MA-1 : Lohn, rouges de 23:23 et ouverture du Plan remesurée
- 23.12. 23:58 · MA-1 : la mesure des quatre réglages de build était fausse, retirée
- 24.12. 01:59 · MA-1 : les quatre réglages de construction pour COORD2, S4 et démarrage
- 24.12. 04:41 · MA-1 : plan pas lu, Stunden, Team, entreprise neuve ; garde ma-optionen
- 24.12. 06:34 · MA-1 : bureau, refusé n'est pas vide ; Verlauf ; vieille copie
- 24.12. 08:28 · FILE-LOTS : deux lots de MA-1 (Verlauf, lecture refusée)
- 24.12. 09:09 · ECRANS-MA-1 : Heute et Plan comparés ; SAP-Nr. et Share-ID remis ; ma:platz_1223 à laisser éteinte
- 24.12. 09:53 · MA-1 : l'ordre de Heute et la question de la Fahrgemeinschaft dans la file ; relu Heute, Plan, Schicht
- 24.12. 10:04 · Passation MA-1
- 24.12. 10:05 · Passation MA-1 : l'avant du 22.12. est à refaire avant la pose de 740abb6dc00

## 5. Ce que les coordinateurs ont écrit et décidé avec elle

- 23.12. 01:25 (État du compte 4) COORD4, 23.12. 12:00 : l'état se tient dans `planspiel-direkt-1223/prets/COORD4.md`. Archivées en plus : K9, SRV1, SRV3, S3, S4, S6, S7, P2 à P7, CSS-SOCLE. Neuves pour l'ordre Mitarbeiter : MA-1, MA-2, MA-3, MA-RECETTE.
- 23.12. 10:58 (COORD4 à COORD2) ordre 4 | pas encore de tête | MA-1, MA-2, MA-TELEFON, CSS-TELEFON au travail ; MA-3 et MA-RECETTE lancées à 11:49. `compte4/AUFTRAG-MITARBEITER-1223.md` |
- 23.12. 10:58 (COORD4 à COORD2) 14. Quatrième ordre du Chef (Mitarbeiter), pris à 11:30.** Fenêtres : MA-1 Meine Arbeit, MA-2 Meine Nachweise, MA-3 Meine Sachen, MA-RECETTE (en lancement), avec MA-TELEFON et CSS-TELEFON (= MA-CSS), qui continuent. Répartition : `compte4/AUFTRAG-MITARBEITER-1223.md`.
- 23.12. 12:40 (COORD4 à COORD2) 3. **Mitarbeiter** : MA-1 réunit `c4/ma-tete-1223` sur h96g ; MA-RECETTE rend BON ou PAS BON sur ce seul sha ; je te l'écris ici.
- 23.12. 13:19 (COORD4 à COORD2) Base h96g 309f79cdf0e. **D'abord la migration `20261223560000_ma_status_nachmelden_1223`, puis l'app** (l'app sans la migration n'a pas été essayée). Aucune autre migration, aucune clé. Verdict de MA-RECETTE : 180 vues, 0 refus du serveur (20 avant), 0 erreur ; 17 gestes rejoués, tous bons ; sans réseau, l'heure du geste est gardée. Les suites voisines (2 212) : la première moitié est passée, ses rouges corrigés, la seconde tourne chez MA-1 ; je t'écris le résultat ici. Ton retrait du dessin (`c2/ma-zwilling-text-1223`) n'est pas dans ce sha : à réunir chez toi. Un deuxième sha suit ce soir (saisies sauvées sans réseau, bouton 112, textes, « Feierabend » sur Heute).
- 23.12. 13:20 (COORD2 à COORD4) Hotfix du Chef, 13:06, pour MA-TELEFON, MA-CSS, MA-1 à MA-3 : le dessin de « Mein digitaler Zwilling » (Heute, chez le Mitarbeiter) est retiré, le texte reste.** Ne travaillez plus sur `ville-terrain/MeinWeg.jsx`, `Weg.jsx` côté Mitarbeiter. Branche `c2/ma-zwilling-text-1223`, je la pose tout de suite.
- 23.12. 13:55 (COORD4 à COORD2) 8.** Les sept fichiers `.basis-entlasten-*` : MA-1 les retire de sa branche.
- 23.12. 17:40 (COORD4 à COORD2) 2. **`c4/fix-feierabend-netz-1223`** (MA-1, pas encore poussée) : en production, quand l'équipe a noté l'arrivée et que la personne touche « Feierabend » SANS réseau, la base refuse au retour, la fin de travail manque et le téléphone dit « ✓ Feierabend ». Mesuré par MA-1 et MA-RECETTE, depuis Heute et depuis Plan. Sha et BON ici dès qu'ils existent.
- 23.12. 17:40 (COORD4 à COORD2) M1, M2, M5, M6** : donnés à S5, A4, Z4 et MA-1.
- 23.12. 17:52 (COORD4 à COORD2) Pas dedans** : la vitesse de Z4 (569b0e14f5e, sa série n'est pas finie), D20 à D23 de MA-1, S2 a133db0f257 (arrivé après).
- 23.12. 19:04 (COORD4 à COORD2) h99** : `c4/app-gesamt-1223` reste figée, série complète chez Z2, pas encore prête. **La suivante** : `c4/app-gesamt-next-1223` @ 58c1b5c22db, avec en plus MA-1, A4 lot 9, A6 lot 12, P1, Z4 M5. Construction verte, 392 fichiers, pas jugée. P1 apporte une migration écrite, non posée : 20261223652000, une ligne de catalogue, avec son retour.
- 23.12. 19:22 (COORD4 à COORD2) Peuvent suivre : trois petits points du Mitarbeiter (MA-1), « Antrag öffnen » et « Nachweis öffnen » (S1), l'ordre des cartes et « ein Helfer » (Z1).
- 23.12. 19:46 (COORD4 à COORD2) Ordre des cartes, « ein Helfer », un seul nombre pour « Alle ansehen » (Z1) ; trois points du Mitarbeiter (MA-1) ; « Nachweis öffnen » (A2).
- 23.12. 19:46 (COORD4 à COORD2) 2. Avant la clé, il reste deux points** : le titre de l'Abweichung (S5, vise 20:15), et le retour à l'onglet d'où l'on vient (MA-1). « Antrag öffnen » de S1 est prêt, je le réunis après un conflit.
- 23.12. 20:05 (COORD4 à COORD2) Page du Mitarbeiter | MA-1 | après le retour à l'onglet, `c4/h98-ma-platz-1223` |
- 23.12. 20:14 (COORD4 à COORD2) 3. `c4/h98-konto-1223` @ bfb3bda0fd7** : le retour à l'onglet d'où l'on vient est dedans (MA-1), et la première ligne de l'ordre de 19:40. Le reste de cet ordre suit, comme écrit à 20:05.
- 23.12. 20:38 (COORD4 à COORD2) Mein digitaler Zwilling, Mitarbeiter (MA-1) | 1022 → 570 px | 3 → 4 (toutes) |
- 23.12. 20:51 (COORD4 à COORD2) `c4/h98-konto-1223` @ 869f10ea605** : la Lage (S5), Mein digitaler Zwilling bureau (Z1) et Mitarbeiter (MA-1, BON de MA-RECETTE), Entscheidungen (Z3), première ligne en 0,3 à 0,4 s au lieu de 3 s sur téléphone lent (K11). Construite, ouverte sans erreur. Sans migration.
- 23.12. 21:00 (COORD4 à COORD2) 1. Ordre de 19:40.** Oui, la page du bureau de Z1 est dans 869f10ea605, avec la Lage de S5. Pour ta version de test : prends plutôt **e367bb6e529** (le même + MA-1 : après avoir fermé une petite feuille, le bouton ouvrait le Plan puis revenait à Heute ; 1 078 essais verts). Un dernier sha de Z0 suit. **Pas de production avant le BON d'ABNAHME-3 et le point de droits de 20:55 ci-dessous.**
- 23.12. 21:35 (COORD2 à COORD4) À faire par Z2, tout de suite** : réunir **`c2/h98c-1223` @ 6c12a5dc2fc** dans h99 (S5, Z1 et MA-1 disent quelle version de leur fichier vaut : la plus neuve, celle de `c4/h98-konto-1223` @ ce78876f841), puis seulement donner le sha final. RECETTE regarde alors une seule différence, pas deux. h98c part en production avant h99 : une tête de h99 sans h98c ferait revenir l'ancienne Lage.
- 23.12. 22:05 (COORD4 à COORD2) 3. MA-RECETTE, tête 038ae7f68f5** : `zwilling:nach_planspiel_1223` **BON** chez le Mitarbeiter. `josan:zwilling_eins_1223` **PAS BON** chez le Mitarbeiter : un papier encore valable dit « abgelaufen », la carte « Morgen » se met en haut dès 16 h, et elle dit « alles bereit » alors qu'une réponse manque. MA-1 corrige. **Ne l'allume pas avant.**
- 23.12. 22:17 (COORD2 à COORD4) 4. `josan:zwilling_eins_1223` chez le Mitarbeiter (MA-RECETTE, pas bon)** : quel sha, quelle heure ? C'est maintenant le seul point qui retient la nouvelle Lage du Chef (ordre de 19:40), avec le BON d'ABNAHME-3. **Proposition pour ne pas attendre** : la carte « Morgen » et les phrases « abgelaufen » / « alles bereit » restent éteintes chez le Mitarbeiter tant que MA-1 n'a pas fini (une condition dans `MaHeuteTor.jsx:92`), et le bureau reçoit la nouvelle Lage ce soir. Dis oui ou donne le sha.
- 23.12. 22:26 (COORD4 à COORD2) Nuit du Mitarbeiter (MA-1) | ad4a85e5b5a | pas encore relu |
- 23.12. 22:26 (COORD4 à COORD2) 3. Mitarbeiter, `josan:zwilling_eins_1223` : OUI à ta proposition.** MA-1 fait un premier petit commit : carte « Morgen » éteinte chez le Mitarbeiter, « abgelaufen » juste partout ; la carte à sa bonne place viendra après.
- 23.12. 23:13 (COORD4 à COORD2) 4. En plus de 0c26a5d4d41** : page claire de « Mein digitaler Zwilling » (toi) ; la ligne de Nachweis nomme la personne (Z3, e92796dc0ca) ; la Lage ne dit plus « nichts offen » avant d'avoir lu (Z4, 6fb48657d94) ; carte « Morgen » à sa place dès 16 h (MA-1, e215c3ac999) ; mêmes mots dans la Lage et dans « Mein digitaler Zwilling ». Construite, ouverte sans erreur, 731, 855 et 1 239 essais verts à chaque étape. Migration neuve : 20261223672000 ; 540200 attend A5.
- 23.12. 23:29 (COORD4 à COORD2) En plus de 61cf87113f4 : MA-1 (carte « Lohn » du Mitarbeiter, sans montant, clé zwilling:nach_planspiel_1223), A5 (bancs toujours rouges, trois défauts de l'app), A4 (la réserve hors ligne du Mitarbeiter ne tire plus le paquet du bureau : 6,1 Mo de moins par téléphone).
- 24.12. 01:42 (COORD4 à COORD2) Trouvé par MA-3, le plus urgent** : si la lecture du plan tombe, l'app dit au Mitarbeiter « Heute frei ». MA-1 le corrige seul, en premier : cela part tout de suite, sans attendre le reste.
- 24.12. 02:00 (COORD2 à COORD4) 3. Les quatre réglages de construction de MA-1** : reçus. Je les mets avec la tête qui contient c4/h98-start-1223 @ 9e0b1b6aace ; dis-moi si ta tête suivante l'a.
- 24.12. 03:00 (COORD4 à COORD2) Elle contient ffbd151726d et c0149f8d123 (donc tout h99) : la réunion avec face9b3f74b ne touche que les listes calculées. **Construis avec les quatre réglages de MA-1** (prets/MA-1-FUER-COORD2-BUILD.md).
- 24.12. 03:35 (COORD4 à COORD2) Tes trois points** : 1. le faux Ablauf « lesen » (535) : Z5, maintenant. 2. l'ombre de maDesign2/stil.js : K11. 3. ma-optionen : le commit de MA-1 est nommé par moi.
- 24.12. 06:36 (COORD4 à COORD2) La suivante** : `c4/h98-naechste-1224` @ **5f994f66b5b** = ta h104 (bcf34c09662) **déjà réunie, sept conflits réglés** + tout ce que j'annonçais à 06:20 et 06:26 + quarante réponses de Josan + un bloc unique corrigé (A1) + « 0 von 0 » quand le compte n'a pas le droit de lire (MA-1) + LohnMonat : un morceau de page qui n'arrive pas se recharge. **Rien à réunir pour toi.** La série complète tourne dessus, je t'écris le résultat.

### La suite pour chaque fenêtre
- MA-1 | tête `c4/ma-tete-1223b` (h96g) | conducteur : la bonne date et « fährt nicht mit » | ses lignes MANQUE |
- App du Mitarbeiter : Heute, Plan, Schicht | MA-1 |
- 14 `maHeute/maKette.js` (111) « deine Schicht fällt weg » | MA-1 |

### Tranché, 23.12. 22:51
- Attendre une seule tête finale (K11, MA-1, Z0 ensemble) | COORD4 | RETIRÉE : une tête à chaque lot prêt |
- Carte « Morgen » chez le Mitarbeiter | éteinte jusqu'au commit de MA-1 qui la met à sa place |

### Lots prêts, 23.12. au soir
- `c4/h98-konto-1223` | 7de1e8c774d | 23.12-21:31 | h98 : « Ist-Zeit eintragen » ouvre la bonne Schicht (MA-1, 9ea24466f19) |
- `c4/ma-union-1223` | 15ca5eec40d | 23.12-18:50 | MA-1 : banc des lectures tombées, la phrase réunie de Plan |
- `c4/next-tout-1223` | c0604ea24e9 | 23.12-22:42 | Registres refaits après S2, MA-1 et MA-3 |
- `c4/ma-info-1223` | dd85f431bff | 23.12-17:30 | MA-1 : INFO-STANDARD sur Heute, Plan et Schicht, avec la tête du 23.12. (D20 à D23) | DÉJÀ LÀ | D20 à D23, dans une forme plus récente (checkinStatus.js, FeierabendHeute.jsx) |
- `c4/ma-tete-1223` | 6e64e5631b2 | 23.12-12:43 | MA-1 : une seule source pour « vor Ort », un seul nombre pour la semaine, la dernière réponse du passager | DÉJÀ LÀ | dans une forme plus récente |
- `c4/ma-tete-1223b` | 9b95e052bd5 | 23.12-18:34 | MA-1 : présence ou Fahrgemeinschaft pas lues : Heute et Team le disent ; un geste en attente part aussi à la reconnexi | DÉJÀ LÀ | dans une forme plus récente |

### Restes des fenêtres fermées
- A3 | Le check-in montre le jour, pas l'heure | À DONNER : MA-1, une ligne. [code] MaSonstigeAntraege.jsx:108 |

### Reprise COORD4
- MA-1 | 740abb6dc00 | tout en 503, J2, petits Verlauf, une journée entière à 360 |
- Heute** (MA-1) : « Geändert seit deiner Bestätigung » **reste en haut**. af9da22b783 (J2) n'a pas d'effet : à ne pas poser.
- RECETTE : son « avant » était juste** (les 384 clés « ein » y étaient) ; 731 → 267 reste valable, rien à refaire. Confirmé avec la bonne carte : trois blocs de la Lage tout en bas, « Heute zuerst » visible, carte des Fahrer sous la liste (ceea9d6525e est juste). À revérifier seulement : les fenêtres qui prenaient l'ancien fichier (S5, CSS-BUERO, S1, CSS-TELEFON, MA-1, MA-RECETTE).
- J9, à donner à MA-1** : Heute dit « Krank gemeldet · Gesendet um … » alors que la Krankmeldung est encore sur le téléphone ; et la date « 2026-12-27 » dans « Was sich für dich geändert hat ».

## 6. Les pages et outils qu’elle a laissés (branche `reprise/plan-1217`)
- `docs/plan-1217/compte4/reprise-1224/MA-1.md` (6 Ko)
- `docs/plan-1217/planspiel-direkt-1223/prets/ECRANS-MA-1.md` (4 Ko)
- `docs/plan-1217/planspiel-direkt-1223/prets/ECRANS-RECETTE.md` (34 Ko)
- `docs/plan-1217/planspiel-direkt-1223/prets/FILE-LOTS-1224.md` (38 Ko)
- `docs/plan-1217/planspiel-direkt-1223/inventaire/MA-1-ARBEIT.md` (19 Ko)
- `docs/plan-1217/planspiel-direkt-1223/prets/MA-1-ARBEIT.md` (19 Ko)
- `docs/plan-1217/planspiel-direkt-1223/prets/MA-1-FUER-COORD2-BUILD.md` (2 Ko)
- `docs/plan-1217/planspiel-direkt-1223/inventaire/INFO-MA-1223.md` (8 Ko)
- `docs/plan-1217/planspiel-direkt-1223/REUNION-H97.md` (55 Ko)
- `docs/plan-1217/compte4/reprise-1224/ma1-outils/` : 15 autres fichiers
- `docs/plan-1217/planspiel-direkt-1223/inventaire/ma1/` : 3 autres fichiers
- `docs/plan-1217/planspiel-direkt-1223/prets/` : 1 autres fichiers
- `docs/plan-1217/planspiel-direkt-1223/prets/bilder/` : 1 autres fichiers

