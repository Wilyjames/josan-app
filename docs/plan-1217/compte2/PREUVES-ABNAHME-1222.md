# Fiches de preuve de la recette (AU-11.5)

Une fiche par contrôle : version, clés, rôle, largeur, semaine, départ, clics, attendu, obtenu, relecture, verdict. Tenu par C2-PLAN-ABNAHME.
Un verdict « vu » ne se donne que sur la version de contrôle réunie. Les fiches « repère » viennent de la tête d'avant et seront rejouées.

## AU-2.1 et AU-5.2 · Les heures, écran par écran (repère, 22.12 11:25Z)

- **Version** h94 @405f0ba69ec, avant la réunion des deux comptes. **Clés** : production de 08:16Z plus 18 clés de la ville.
- **Rôle** Geschäftsführung, 1440. **Semaine** inventée KW 52, horloge du mardi 22.12. **Départ** : ville ouverte, puis chaque écran par son adresse. Rien n'est écrit.
- **Attendu** : même période, même chiffre ; période différente, elle est écrite.

| Écran | Beauftragt | Geplant | Bestätigt | Durchgeführt | Période écrite à l'écran |
|---|---|---|---|---|---|
| Planspiel | 82,5 | non relevé | 75 | non relevé | à contrôler |
| Lage, résumé et chaîne | 82,5 | 82,5 | 75 | 75 | « KW 52, bis gestern » à un endroit |
| Lage, « Jetzt lösen » | **450** | | **300** (450 moins 150 ouvertes) | | « die Woche kommt erst » |
| Lage, Einsatzleitung | | | | | « bis gestern + ab heute » : 7,5 de **30** Std. |
| Tagesübersicht (`/cockpit`) | **180** | | | **180 Std. manquent**, Engpass « Durchgeführt » | « auf den vergangenen Tagen » |
| Tagesübersicht, tuiles | | | 360:00 (« Netto-h Woche, zählend ») | | Woche |
| Wochenplan | | 435 | 360 | | KW 52 |
| Zwilling-Steuerung | 532,5 | 532,5 | 517,5 | 502,5 | « KW 51–52, 14.12.–21.12. » |

**Obtenu : pas cohérent.**
1. **Le plus grave.** La Tagesübersicht annonce « 180 Std. fehlen » avec « Durchgeführt » comme Engpass. La Lage dit au même moment 75 Std. durchgeführt sur 82,5 et l'Engpass sur « Bestätigt ». Cause probable, non prouvée : la Tagesübersicht compte aussi aujourd'hui dans « vergangene Tage » et ne lit pas les heures faites du lundi (`leitungZwilling.js:98-113`).
2. **Semaine entière confirmée** : 300 Std. selon la Lage, 360 selon le Wochenplan et la Tagesübersicht. Non expliqué à l'écran.
3. **Semaine entière** : 450 beauftragt et 435 geplant, écart de 15 Std. sans explication à côté du chiffre.
4. Zwilling-Steuerung : 532,5 est expliqué par sa période écrite (deux semaines). Reste à rapprocher à la minute : 532,5 = 450 + 82,5, ce qui concorde avec la Lage.

**Pas relevé** : Leitstand, Mein Zwilling, réponses de Josan ; 390 ; autres rôles. **Verdict : pas encore.** À rejouer sur la version de contrôle.

## AU-8.2 · Relecture au moment de l'accord (preuve de K11, auteur du lot : verdict à donner par ABNAHME)

- **Version** c4/ville-fristen-1222, code de d83a54bc553 (h94 @50f7da4be46 fusionné). **Clés** controle/CLES-CONTROLE-H94.tsv, toutes. **Rôle** Geschäftsführung, **1440**, mouvement réduit. **Semaine** inventée KW 52.
- **Départ** (base relue) : Arvid Brachfeld, 13.12. bis 27.12., « Bett 1 ».
- **Clics** : Überblick, « Alle … zeigen », ligne du lit d'Arvid, « Bett … verlängern ». Carte ouverte, une autre personne met « Zimmer 9 » en base. Puis « Ja, diesen Schritt übernehmen ».

| Étape | Attendu | Obtenu à l'écran | Base relue après |
|---|---|---|---|
| premier Ja | rien ne part, le changement est montré | « Bett: Bett 1 → Zimmer 9 », « braucht neues Ja », « Noch ist nichts passiert » | bis 27.12., Zimmer 9 |
| « Trotzdem zustimmen », Ja | exécuté une fois | « Erledigt » | bis 31.12., Zimmer 9 |
| Rückgängig | la fin d'avant, sans écraser le changement de l'autre | « Alles ist zurückgenommen » | bis 27.12., Zimmer 9 |
| carte rouverte, droit « Unterkunft » retiré en base, Ja | rien ne part, le droit est dit | « kein Recht », « Dein Recht: erlaubt → nicht mehr erlaubt » | bis 27.12., Zimmer 9 |

- Mêmes quatre étapes à **1440 et 390** sur 3d75d0b9631 (h94 d'avant), avec les clés de prod plus la clé de K11 seulement. Même tête, mêmes largeurs : véhicule pris par une autre personne (nouvel accord, autre véhicule choisi, écrit, Rückgängig). Horaire changé pendant un Ersatz : 1440 et 390, sur le code juste avant 3d75d0b9631.
- **Pas joué** : 390 avec toutes les clés h94 ; véhicule et horaire avec toutes les clés h94.
- **Durée** : 19 à 22 s entre le Ja et la réponse avec toutes les clés, parce que la ville se redessine à ce moment (voir DEFAUTS-H94, AU-11). Sur ma dernière mesure, la lecture des droits attend ce redessin.

## AU-7.5, AU-8.1 à 8.6 · D'une absence supposée au plan réel (22.12 12:20Z)

- **Version** c2/plan-profile-kopf-1222 @2d23b56d891 (= h94 e501a72ff2c plus deux corrections). **Clés** CLES-CONTROLE-H94.tsv. **Rôle** Geschäftsführung, 1440. **Semaine** inventée KW 52.
- **Départ** : Alba a trois Schichten à venir (mercredi, jeudi, vendredi) à Musterstadt Gbf.
- **Clics** : « Wenn? », « Jemand fällt aus », Alba, possibilité A (empfohlen, Hanno), « Übernehmen », « Liste geprüft », « Ja, diese 4 Schritte übernehmen », « Ohne diese Schichten » (protection de l'app : attestations expirées), « Senden », « Rückgängig » du jeudi.

| Moment | Attendu | Obtenu | Base relue |
|---|---|---|---|
| Essai seul | rien n'est écrit | conforme | plan_wochen identique |
| Liste avant accord | chaque pas, personnes, réversible ou non | conforme, avec un faux changement le vendredi | identique |
| Après le « Ja » | mercredi, jeudi et lit réglés | conforme : 4 von 5 erledigt | plan_wochen, schichten, plan_bloecke changés ; schicht_zeilen de Hanno 75 → 77 |
| Envoi | seulement après la question de l'app | conforme : « Gesendet an 2 von 2 » | wochenplan_versand changé |
| Rückgängig du jeudi | un seul pas remis | conforme : « 1 zurück, 3 bleiben » | Hanno 77 → 76 |

**Verdict : le chemin marche, le point reste « pas encore »** à cause des défauts AU-8.1, 8.2, 8.4, 8.5 et 8.6 de DEFAUTS-H94.md. Pas essayé : 390, autre rôle, « Alles rückgängig », coupure, double clic, la ligne du lit relue dans la base. Script : captures-plan-1222/abnahme/au-7-5-wenn-uebernehmen.mjs.txt.

## AU-2.1 · Rejoué avec les clés de contrôle (22.12 11:55Z)

e501a72ff2c, une ligne fautive retirée dans ma copie. Tagesübersicht : « 7,5 Std. fehlen, Engpass: Bestätigt, 82,5 Std. beauftragt (21.12.–22.12.) ». Lage : 75 von 82,5. Zwilling-Steuerung : 82,5 beauftragt, 7,5 verloren, Engpass « Bestätigt ». **Les trois disent la même chose.** À confirmer une fois sur la tête corrigée, puis « vu ». La semaine entière (300 contre 360, 450 contre 435) reste ouverte, prise par PLAN-STUNDE.


# Lot 4 · Prévision, économie, mémoire, autopilote, réglages (testeur C, compte 4, 22.12 12:15 à 12:35Z)

**Commun à toutes les fiches du lot 4**
- **Version** : reprise/c2-hotfix-h94-1222 @50f7da4be46, plus une seule correction prise en local, c2/fix-ville-lente-1222 @dc9ba795ab5 (`plan1222/register.js`). Sans elle la ville ne répond pas : un redessin dure 3,3 s. Avec elle, 0,06 à 0,18 s, mesuré cinq fois.
- **Clés** : CLES-CONTROLE-H94.tsv, 2004 clés. **Rôle** : Geschäftsführung, sauf mention. **Semaine** inventée KW 52. Animations réduites, une seule page ouverte, base d'essai.
- **Cas ajoutés à la main dans la base d'essai** : dix confirmations closes autour de leur Frist, neuf semaines d'heures de plus, une correction tardive (450 → 420), un fait avec ses quatre dates, 25 ordres de l'autopilote (14 exécutés, 3 repris, 4 en erreur, 4 refusés avec motif), une série de mesures (4 exécutés, 3 corrigés, 8 erreurs).
- « en partie » : ce qui est écrit marche, il manque une partie de la demande. Images : `captures-plan-1222/abnahme/lot4/`.

## AU-9.4 et AU-9.5 · « Ich will die Bestätigungen früher » (1440 et 390)
- **Clics** : « Einstellen », « Mehr Schichten rechtzeitig bestätigt », « Mehr (163) », « Wert wählen », « + », « Übernehmen » : **six**. Autre porte vue à 1440 : la gare « Bestätigt », « Einstellen » ; là, le bon réglage est dans les trois premiers.
- **Attendu** : le réglage, son origine, le délai, le responsable ; avant l'accord, quatre semaines rejouées, sans promesse sur les gens.
- **Obtenu** : 2 → 3 Tage : « 15 Std. wären früher aufgefallen. Mit 3 Tage wären in den letzten vier Wochen 4 von 7 Fälle zu spät gewesen. Heute zählen 2. Diese Stunden sind damit nicht gerettet. » 2 → 1 Tag : 7,5 Std. plus tard, 1 cas sur 7. Compté à la main sur les dix cas (trois sortent des 28 jours) : juste. Ni l'origine ni le responsable ne sont dits.
- **Relecture** : `zwilling_frist` = 3, actif ; page rechargée : 3 Tage ; « Hat es gewirkt » montre l'heure et l'auteur ; « Rückgängig » : inactif, « Es gilt wieder der Wert von vorher ». Pareil à 390, rien ne déborde.
- **Limite** : la seule ligne `schicht_unbestaetigt` écrite par l'app n'a ni Frist ni heures. Sans mes cas, l'écran dit « keinen solchen Fall ».

## AU-6.14 · Six réglages essayés sans accord (1440)
| Réglage | Effet montré sur le présent | Sur quatre semaines |
|---|---|---|
| Objectif 98 → 97 % | oui : 80,9 → 80 Std., il manque 5 au lieu de 5,9 | non |
| Frist 2 → 3 Tage | non | oui |
| Suppléance → niemand | oui : 340 sortes de tâches sans personne | non |
| Autonomie du Betrieb → informiert | oui : 0 von 765, 713 de moins | non |
| Titulaire | non : « ändert keine gemessene Stunde » ; une seule personne au choix dans mes données | non |
| Distribution | pas trouvée dans le panneau « Einstellen » ; dans le code, son effet est toujours « nicht berechenbar » | non |

**Relecture** : dix tables de réglages comparées avant et après, identiques.

## AU-9.6, 9.7, 9.8 · Portées, objectif automatique, niveaux
- **Ouvert à 1440** : gare « Bestätigt » (8 réglages), gare « Nachgewiesen », profil Einsatzleitung (17), suppléances (15 profils), 10 domaines, page « Alle Einstellungen » (1.168).
- **Portée client** : écrite dans `plan1222/regler/kunde.js`, mais aucun écran ne l'appelle.
- **Objectif automatique** : gare 5, « Diese Stufe wurde in den letzten 5 Wochen nicht gemessen. Ohne Messung gibt es kein Ziel. » **Pas joué** : le délai entre geste et mesure, les relances répétées, l'adaptation après quatre semaines.
- **Niveaux** : « Er informiert dich », « Er schlägt vor », « Er fragt dich und macht es nach deinem Ja », « Er macht es, du kannst widersprechen », « Er macht es und passt auch seine Schwellen an ». Monter est une décision.
- **Rôle Einsatzleitung, 1440** : les réglages se lisent, « Das stellen nur die Geschäftsführung und der Administrator ein. »

## AU-6.9 · L'autopilote (1440 ; lu aussi à 390)
- **Clics** : Autopilot Planung, « Plan senden », « Übernehmen: Stufe 3 », « Rückgängig ». Le bâtiment a été ouvert par le code : il n'a pas de marque à toucher sur la carte de départ.
- **Obtenu** : « Der Verlauf trägt Stufe 4 nicht: 4 ausgeführt, 3 korrigiert, 8 Fehler in 28 Tagen. Künftig: Er macht es nach deinem Ja. » **Relecture** : 3, puis 4.
- **Manque** : après huit erreurs, il continue au niveau 4 ; il conseille, il ne se suspend pas. Le moteur est en « Testmodus » et n'a jamais tourné dans le banc : sa propre suspension n'a pas pu être vue. Dernier passage « noch keiner », prochain « nicht gelesen ». **Pas joué** : la donnée qui vieillit.

## AU-6.8 · La mémoire (1440)
Quatre refus de la même proposition, avec motif. Autopilot Verwaltung : « 4-mal · Ein Mensch hat Nein gesagt ». Gedächtnis : « 0 Entscheidungen gelesen », « Noch keine Lehre festgehalten ». Ni le motif ni la leçon. Les refus ont été posés à la main en base, pas par le geste.

## AU-1.6 · Le résultat contre la promesse (1440)
Date des réglages reculée de 22 jours. « Hat es gewirkt » : « Stunden geplant: 100 % in der Woche davor, 100 % in der Woche ab 14.12.2026 » pour la Frist des confirmations. La mesure n'est pas celle du réglage, la promesse (15 Std.) n'est pas rappelée, aucune correction n'est proposée.

## AU-6.6 et AU-9.3 · La prévision (1440 et 390)
- Gares « Bestätigt » (deux largeurs) et « Nachgewiesen » (1440) : « Woche ab 14.12.2026: 420,5 Std. vorhergesagt, 442,5 eingetroffen, 22 mehr ». Semaine suivante 425,3 (344,5 à 506, 9 rejeux, 26,2 d'écart moyen), 4 semaines 1701, 13 semaines 5528,3, « noch nie prüfbar ». 420,5 recalculé à la main : juste.
- **Défaut** : la valeur du 30.11 n'a été écrite que le 22.12 et sert pourtant à prévoir le 14.12. Sans les deux valeurs venues après, le calcul donne 415,8.
- AU-9.3 : cherché dans Zeit, les gares, Finanzen et Vorausschau, et dans le code. Aucun tableau de l'erreur par chantier et motif, ni alertes sans suite, ni risques manqués.

## AU-9.1 et AU-9.2 · Le temps (1440 ; premiers blocs relus à 390)
- Bâtiment « Zeit » : Rückblick 7 Tage, Jetzt, 24 Std., 7, 30 et 90 Tage s'ouvrent, chacun avec sa date et sa précision.
- La table garde 450 → 420 (19.12, avec motif) puis 420 → 450 (22.12, l'app elle-même). L'écran dit « Bestätigt · Woche ab 07.12.2026: damals nicht gelesen » et « Frühere Werte vor einer Korrektur: nicht gelesen ».
- Quatre dates : « 0 von 96 Fakten mit allen vier Daten ». Le fait clos qui les a toutes n'est pas dans la liste.

## AU-3b.6 · Les risques à leur date (1440 ; contenu relu à 390)
Vorausschau : « 22 Befunde kommen auf euch zu, der nächste morgen ». Exemple : « 1 Posten ohne Person: Testdorf BÜ, in 3 Tagen, 25.12.2026, Zuständig: Einsatzleitung, Herkunft: Wochenplan ». Il manque le mode « Vorschau » du bandeau, l'incertitude et le choix de l'horizon. À 390, le bâtiment a été ouvert par le code.

## AU-6.7 · L'économie (1440)
- « Wenn? », une personne malade, « Damit weiterrechnen » : Ersatz contre Absagen, en heures seulement. « Nicht berechnet: Fahrgemeinschaft, Leistungsnachweis, Rechnung und Lohn. » Aucun trajet, lit ou coût ne départage les options.
- Finanzen, même page : « Defizit: 0 bestätigt, Ergebnis nicht berechenbar », puis « Defizit bestätigt: −2.307,68 € », puis « −39.306 € Gewinn gemessen » (montants inventés).
- Einsatzleitung : « Beträge nur für die im Auftrag genannten Personen sichtbar. » Ni gratuit ni optimal. Conforme.

## AU-9.9 · Les sept organes (1440)
Sinne (17 von 36 verbunden), Vorausschau (8 von 11), Vorschläge (9 von 28), Probe (8 von 18), Hände (13 von 23), Gedächtnis (4 von 14), Stimme (11 von 34). Chacun dit ce qu'il fait maintenant et montre ses liaisons, « verbunden » ou « teilweise verbunden ». Les assistants y sont, avec leur gare.

## AU-2.9 · Rien n'a disparu, profil Geschäftsführung (22.12 12:35Z)

- **Version** 2d23b56d891, CLES-CONTROLE-H94.tsv, 1440, semaine inventée KW 52. **Référence** : relevé h90 avec les clés de la prod.
- **Clics** : les 6 onglets, puis chaque lieu ouvert, « Alle bisherigen Angaben » compris. Script `scripts/planspiel-abnahme-1222/bestand.mjs`.
- **Obtenu** : 65 lieux avec fiche (57 avant, tous retrouvés, plus 8 Vorgänge), 62 visibles (55 avant), 6 onglets, 22 boutons (15 avant).
- **Écarts triés** : 92 libellés différents. 57 viennent de la liste « Alle Einstellungen, nach Ort » qui se referme seule (défaut noté) ; ils sont bien là pendant qu'elle est ouverte. Les autres sont des mots changés (quartiers sans nom technique, « Der Regelkreis » pour « Der Kreislauf », cartes de Baustelle, questions du Sakra). `bs.B`, l'ancienne étiquette « Projekte der Woche », n'est plus dessinée ; « Baustellen · KW 52 » la remplace.
- **Verdict : pas encore**, à cause de la liste qui se referme. Les autres profils tournent.

## AU-6.1 à AU-6.5 · Les épreuves décisives (testeur A = K11, aucun de ces lots n'est de K11)

**Version** h94 50f7da4be46 avec les deux correctifs de vitesse, c4/banc-h94-rapide-1222 @ e2b479551c4. **Clés** controle/CLES-CONTROLE-H94.tsv, toutes. **Rôle** Geschäftsführung, mouvement réduit. **Semaine** inventée KW 52, 22.12.2026 entre 13:20 et 13:55 Uhr. Les changements ont été écrits dans la base du banc (Wochenplan, Anträge, Nachweise, Fahrgemeinschaften), la ville rouverte ou la sonnette du serveur jouée, puis tout lu à l'écran après de vrais clics. À **390** : seulement l'ouverture du Zwilling, « Probeheim hält », « Schwachstellen suchen » et « Auf der Karte zeigen ».

### AU-6.1 · Depuis le but, ce qui doit changer
- **Clics** : « Der Zwilling » › « Was müsste passieren, damit … » › « Probeheim Strecke hält ». Puis Arvid Brachfeld, chef d'équipe et conducteur des nuits, malade du 22.12. au 24.12., même question.

| Attendu | Obtenu |
|---|---|
| demander trois nuits, avec une échéance, un plafond de coût, des postes protégés | seuls choix : la semaine entière ou un chantier entier |
| les conditions minimales et leur heure limite | oui : « bis Di 22.12.2026, 22:00 Uhr · Ersatz einteilen (100 SI) ; Bett klären », de même le 23.12. |
| conducteur retiré : la condition nouvelle | oui : « 100 SI, 300 SAS ». Le véhicule à trouver est dit dans « Was heute rot wird », pas dans la réponse |
| quelle condition est impossible, et le plus petit assouplissement | en partie : « Nicht ganz erreichbar: 22,5 Std. », « Material fehlt ». Ni la nuit (24.12.), ni l'article, ni la quantité, ni un assouplissement |

### AU-6.2 · Toute l'entreprise en même temps
- **Même personne** : Alba Testmann, déjà à Musterstadt le 23.12. de 07:00 à 15:00 Uhr, inscrite aussi à Testdorf de 06:00 à 14:00 Uhr à la place de Gesa Platzhalter. Attendu : refusé ensemble. **Obtenu** : heures ouvertes de 180 à 217,5 Std. ; « Alba Testmann steht zweimal zur gleichen Zeit im Plan » avec les deux chantiers et les deux horaires ; Wochenplan : « 2 × Am selben Tag mehrfach eingeplant ».
- **Le plan proposé** retire pourtant Alba des deux chantiers et l'envoie sur un troisième (Beispielhausen), Gesa prend Musterstadt, Ida Testdorf. Laisser Alba à Musterstadt et rendre Testdorf à Gesa demandait moins de changements.
- **Même véhicule, affectation** : la base refuse (« Das Fahrzeug ist in diesem Zeitraum schon einem anderen Mitarbeiter zugeordnet »).
- **Même véhicule, trajets** : XX-UE 100 mis le 23.12. à 07:00 Uhr sur les Fahrgemeinschaften de Musterstadt et de Beispielhausen. **Obtenu** : rien dans la ville ni dans le Wochenplan, et rien ne dit que les Fahrgemeinschaften ne sont pas lues.
- Premier essai écarté : fait sur Modellingen le 23.12., une Schicht « Storniert » ; il ne prouvait rien.

### AU-6.3 · Une absence et ses suites
| Étape | Attendu | Obtenu (« Was läuft? ») |
|---|---|---|
| avant | | 5 Vorfälle ; Probeheim : « Unterkunft fehlt · Material fehlt », 3 Schichten, 24 Std. |
| absence d'Arvid enregistrée, ville ouverte | un seul incident, total juste | après 2,7 s « Kommt dazu: Schicht ohne Besetzung », avec les rôles touchés ; toujours 5 Vorfälle et 24 Std. ; « Ein Dossier, 3 Ursachen » |
| remplaçante inscrite au plan (écrit en base, pas par un geste de la ville) | seul le manque réglé se ferme | après 2,9 s « Erledigt: Schicht ohne Besetzung · noch offen: Unterkunft fehlt · Material fehlt » ; toujours 24 Std. |
| trajet | le conducteur absent est un manque | la Fahrgemeinschaft est « informiert », mais aucun manque, alors qu'Arvid conduit ces trajets |
| justificatif | le Nachweis de l'équipe est suivi | absent du dossier, alors que « Geht die ganze Woche auf? » dit « 1 × 100 SI: Nachweis gilt nicht » pour le même chantier |

### AU-6.4 · Le premier choix local ne prive pas le second chantier
- **Départ** : Ida Fantasius remplace le 22.12. à Beispielhausen (200 HELFER). **Changement** : le SiPo-Schein de tous les autres remplaçants libres est périmé ; Ida reste la seule pour le 100 SI de Probeheim, la nuit du même jour.
- **Obtenu** : Ida passe à Probeheim le 22.12. et le 23.12., Falk Demowski prend Beispielhausen le 22.12. et Sverre Morgental le 23.12. ; aucun des deux chantiers n'est sacrifié. **Épreuve réussie.**
- **Reste** : « Warum, wer, was noch » ne nomme personne ; « Möglichkeit 2 » a le même contenu visible que la première. La limite de recherche n'est pas apparue ici. Sous « Wenn? » (Alba Testmann absente le 23.12., version c4/ville-fristen-1222 @ d83a54bc553), elle est dite : « Die Suche wurde wegen der Größe abgebrochen: es kann noch bessere Lösungen geben. »

### AU-6.5 · Retirer une personne, un véhicule, un logement
- **Clics** : « Schwachstellen suchen » (réponse en 4 s), « Alle 14 zeigen », « Auf der Karte zeigen ».
- **Obtenu** : 24 pertes essayées, 7 coûtent des heures (Enno Sandmark 17,5 Std.) ; XX-UE 100, 103, 105, 106 et Haus Übungsblick « nur mit offener Bestätigung ».
- **Manque** : le nom du remplaçant, la validité de ses Nachweise, le dernier départ viable, un repli.
- **Carte** : trois marques de 7 px « Einzelpunkt · Probe », puis plus aucun clic ne passe, à 1440 et à 390. Rechargement nécessaire.
- **Contradiction** dans la même page : « Einzelpunkte suchen » répond « Keine der 15 Personen ist ein Einzelpunkt ».

**Pas joué** : les épreuves 6.2, 6.3 et 6.4 à 390 ; le remplacement par « Übernehmen » jusqu'au bout ; une vraie perte de véhicule ou de logement écrite en base ; un vrai téléphone ; les autres rôles.


# Lot 4, suite · Les essais restants à 390 (testeur C, compte 4, 22.12 12:38 à 12:56Z)

Même version (50f7da4be46 + `register.js` de dc9ba795ab5), mêmes clés, mêmes cas inventés que « Lot 4 ». Geschäftsführung, 390, animations réduites, base neuve. Aucune page ne déborde (390/390).

| Point | Fait à 390 | Obtenu | Relecture |
|---|---|---|---|
| AU-1.6 | Frist 2 → 3 Tage par la gare « Bestätigt », date reculée de 22 jours, « Hat es gewirkt » | comme à 1440 : « Stunden geplant: 100 %, 100 % », ni la bonne mesure ni la promesse | base 3, puis page rechargée |
| AU-3b.6 | marque « Vorausschau » touchée sur la carte | le bon bâtiment, 21 Befunde datés ; pas d'incertitude | — |
| AU-6.7 | « Wenn? » jusqu'aux possibilités ; Finanzen (ouvert par le code) | aucun coût ; « 0 bestätigt » et trois « Defizit bestätigt » sur la même page | — |
| AU-6.8 | marque « Gedächtnis » touchée | les quatre refus n'y sont pas. « 15 Ausführungen gemessen, 3 davon korrigiert » s'accorde avec les mesures | — |
| AU-6.9 | Hände, maison « Planung », « Plan senden », « Übernehmen: Stufe 3 », « Rückgängig » | tout se fait au doigt, sans le code | 3, puis 4 |
| AU-6.14 | objectif, Frist, suppléance, titulaire, autonomie essayés puis « Verwerfen » | mêmes effets qu'à 1440 ; distribution pas trouvée | dix tables sur dix inchangées |
| AU-9.1, 9.2 | « Zeit » : les six vues, une par une | chacune avec sa date et sa précision ; « Frühere Werte vor einer Korrektur: nicht gelesen » | — |
| AU-9.6 | gares 3 et 5, profils Einsatzleitung et Verwaltung, 10 domaines, suppléances, page entière | lisibles ; le mot « Kunde » n'est nulle part dans la page entière | — |
| AU-9.8 | les cinq niveaux | cinq phrases lues, « 0 von 765 » pour « informiert » | rien d'écrit |
| AU-9.9 | les sept organes | mêmes raccordements qu'à 1440, assistants et briques lisibles | — |

## AU-9.7 · Les quatre règles de l'objectif automatique (390)
1. **Sans mesure, pas d'objectif** : vu à 1440 (gare 5).
2. **Quatre semaines tenues** : objectif posé à 90 % en base, « Der Zwilling schlägt vor: 92 %. Das Ziel wurde vier Wochen in Folge gehalten. » Accord : 0,92 en base ; « Rückgängig » : 0,90. Conforme.
3. **Jamais atteint** : gare 5, 90 → 80 % ; gare 7, 90 → 70 %. « Das heutige Ziel wurde noch nie erreicht. Dieser Wert wurde schon gehalten. » La cause de l'échec n'est pas dite.
4. **Attendre une nouvelle mesure, ne pas répéter** : **échec**. Juste après l'accord à 92 %, il propose 94 %.

**Pas prouvé** : la donnée qui vieillit (AU-6.9). J'ai reculé les faits de neuf jours, mais l'app les relit et les rafraîchit elle-même ; aucun ordre n'attendait dans cette base. Il faut un banc dont la lecture s'arrête vraiment.
**Retiré** : le défaut « Vorausschau ouvre le Fuhrpark à 390 » ne se reproduit pas.


# Lot 4, suite 2 · Rejoué au toucher sur la base commune (testeur C, compte 4, 22.12 12:56 à 13:12Z)

**Version** : c4/banc-h94-rapide-1222 @38a12c17804 (h94 50f7da4be46, vitesse, C4-WIRTSCHAFT lot 1). **Clés** CLES-CONTROLE-H94. Geschäftsführung, **390 seulement**. Tout est ouvert par des touchers : marque de la carte, recherche, boutons.

**À corriger dans la fiche précédente** : les gares et profils d'AU-9.6 et 9.7, et plusieurs organes d'AU-9.9, y avaient été ouverts par le code sans que ce soit dit. Ils sont rejoués ici au toucher.

| Point | Touchers | Obtenu |
|---|---|---|
| AU-9.6 | Einsatzleitung, « Bestätigt », « Nachgewiesen », puis « Einstellen » dans le bâtiment | mêmes réglages : 17, 8, et la gare 5 lisible |
| AU-9.7 | « Bestätigt », « Einstellen », « Vorschlag nehmen », « Übernehmen » | 90 → 92 en base, puis aussitôt « schlägt vor: 94 % ». **Défaut toujours là.** « Rückgängig » : 0,90 |
| AU-9.9 | Sinne, Probe, Stimme ; Vorausschau, Vorschläge, Hände, Gedächtnis déjà touchés (base précédente) | les sept s'ouvrent avec leurs raccordements |
| Finanzen | « Alles finden », « Statistik (finanzen) », le cube doré | s'ouvre ; « 0 bestätigt » et trois « Defizit bestätigt » toujours sur la même page |

## AU-6.7 · Ce que coûte une solution
« Wenn? », Joris Fernbach malade, « Damit weiterrechnen ». Distances inventées. Litre à 2,00 €, 8 l/100 km.

| Cas | A · Ida | B · Sverre | Conseillé |
|---|---|---|---|
| 180 km contre 30 km, mêmes heures | 60,48 € | 10,08 € | B, « weil die Mehrkosten am niedrigsten sind » |
| 180 km contre 420 km avec une nuit, prix masqué | 60,48 € | « ab 141,12 €, unvollständig, es fehlt: Preis der Unterkunft (1 Nacht) » | A |
| le même, 70 € la nuit saisis à l'écran | 60,48 € | 211,12 €, « mit deiner Annahme » | A |

60,48, 10,08 et 141,12 recalculés à la main (aller-retour × 8 l × 2 € × 1,05) : justes. Sans distance connue : « unbekannt », pas 0 €. L'histoire de 05:43 et l'écran suivant proposent maintenant la même personne. **Pas joué** : 1440 sur cette version, LV et Budget remplis.

## AU-6.9 · Ce qui vieillit
- Dernier passage reculé de trois jours en base : « Letzter Durchgang 19.12.2026, 14:02 Uhr », « Nächster Durchgang: überfällig », « Seit 3 Tagen kein Durchgang ». Conforme.
- Ordre dont l'opposition a fini il y a huit jours : « Frist vorbei », « Noch nichts ausgeführt », un lien pour décider. Le compteur du bas dit pourtant « 1 in der Einspruchsfrist ».
- Reste : la suspension par le moteur lui-même, qui ne tourne pas dans le banc.

### AU-8.2, suite · « Übernehmen » sous « Wenn? » et l'horaire du collègue (K11, auteur du lot : verdict à donner par ABNAHME)
- **Version** c4/ville-fristen-1222 @ e6d203bed10. **Clés** CLES-CONTROLE-H94, toutes. **Rôle** Geschäftsführung, **1440**, mouvement réduit.
- **Clics** : « Was wäre, wenn? », Musterstadt le 24.12.2026, Alba Testmann fällt aus, « Damit weiterrechnen », « Übernehmen », « Plan senden » laissé de côté, « Liste geprüft », Ja.
- Le collègue écrit par la même fonction du serveur que l'app ; son changement n'est pas annoncé à la fenêtre par le temps réel.

| Étape | Attendu | Avant (d83a54bc553) | Maintenant (e6d203bed10) |
|---|---|---|---|
| collègue : 07:00–15:00 → 09:00–17:00, puis premier Ja | rien ne part, l'écart est montré | oui | oui |
| nouveau Ja | Ersatz écrit, 09:00 gardé | Ersatz écrit, **horaire revenu à 07:00** | Ersatz et lit écrits, 09:00 gardé |
| collègue : 10:00–18:00, puis « Alles rückgängig » | Ersatz et lit retirés, 10:00 gardé | pas joué | Ersatz et lit retirés, 10:00 gardé |

- **Pas joué** : 390 ; « Person einplanen » dans l'app montée (test seulement) ; deux vrais navigateurs avec le vrai temps réel.

## AU-4.2c, G.7 (première partie), AU-5.15, AU-11.3 · Corrections de PLAN-PROFILE (22.12 13:20Z)

- **Version** c2/plan-profile-defauts2-1222 @ecc2398a841 (base h94 50f7da4be46, pas encore fusionnée). **Clés** CLES-CONTROLE-H94.tsv, semaine inventée KW 52.

| Contrôle | Rôle, largeur, clics | Attendu | Obtenu |
|---|---|---|---|
| Même nombre | Mitarbeiter, 390, « Heute », « Alles ansehen » | même nombre, une seule prochaine action | 3 offen des deux côtés, « Als Nächstes: Präsenz deines Teams melden » |
| Faire l'action | « Jetzt erledigen », deux fois « anwesend », fermer, « Heute », « Alles ansehen » | les deux nombres baissent, l'action suivante vient | 2 et 2, « PSA & Kleidung bestätigen » |
| Pas de faux vert | Einsatzleitung, 1440, « Mein Platz », base neuve | jamais « erreicht » avec des Schichten non confirmées | « 10 Schichten nicht bestätigt » |
| Gel | Geschäftsführung, 1440, 40 s sans toucher, sans profileur | aucun blocage de plus de 1 s | pire 1,4 s, quatre de plus d'une seconde ; 72 de plus de 0,2 s, surtout les lumières |

**Verdict** : les trois premiers sont bons sur cette branche ; « vu » dès qu'ils passent sur h94. Le gel est réglé, l'exigence de 1 s pas tout à fait. Pas essayé : 1440 côté Mitarbeiter, un employé qui n'est pas Sakra.

# Lot 4, suite 3 · Coût, profil sans montants, données qui vieillissent (testeur C, compte 4, 22.12 13:12 à 13:34Z)

**Version** : essai réuni en local, jamais poussé : c4/banc-h94-rapide-1222 @0c412184d6d + c4/ville-autopilot-1222 @1045e1830ec (K7 lot 5) + c4/wirtschaft-p2-1222 @343e0bd82c0 (lots 1 et 2, pas le lot 1 seul). **Clés** CLES-CONTROLE-H94. Semaine KW 52, noms, distances et prix inventés, animations réduites. Joris Fernbach malade sur Testdorf BÜ. Captures `abnahme/lot4/t-*`.
Un conflit d'import dans `VilleAutopilot.jsx` (`namenDarf`) a été résolu à la main pour cet essai ; K7 l'a réglé depuis dans 18b622efb99.

## AU-6.7 · Coût
| Cas | Rôle, largeur | Obtenu |
|---|---|---|
| Ida 180 km, Sverre 420 km avec une nuit sans prix | Geschäftsführung, 1440 | A 60,48 €, conseillée « weil nur hier alle Mehrkosten bekannt sind » ; B « ab 141,12 € … Es fehlt: Preis der Unterkunft (1 Nacht) » |
| 70 € la nuit saisis | Geschäftsführung, 1440 | B 211,12 € « mit deiner Annahme », A conseillée |
| Sverre à 30 km | Geschäftsführung, 390 | B 10,08 €, conseillée ; A 60,48 € ; la page ne déborde pas |
| B choisie, la plus chère | Geschäftsführung, 1440 | **on lit encore dessous** « empfohlen, weil die Mehrkosten am niedrigsten sind » |
| LV et Budget | Geschäftsführung, 1440 | « Preis je Stunde fehlt im Projekt », « LV-Position: nicht zugeordnet », « kein Budget eingetragen » : dit, jamais 0 |
| **Sans droit aux montants** | Einsatzleitung, 1440 et 390 | **aucun euro**, ni dans les options, ni dans la recommandation, ni dans son motif, ni caché dans la page. A reste conseillée même quand B coûte moins : le choix ne trahit pas le prix |

Pas joué : un Projekt avec LV et Budget remplis ; les deux résultats contraires de Finanzen sur cette version.

## AU-8.0 · Carte de décision (Geschäftsführung, 1440)
Présents : incident, options, coût, condition (« neu zu bestätigen », « Noch zu prüfen »), recommandation. Absents : la situation sans intervention, le délai pour décider, le gain de chaque option, « 0 heure sécurisée » avec le gain possible à part. Le risque restant se réduit à « nicht möglich 45 Std. ». Ces absences n'ont pas été recherchées à 390.

## AU-6.9 · Ce qui vieillit, ce qui échoue (jouable au banc)
Geschäftsführung, « Hände » ouvert au toucher. Quatre échecs de suite inventés en base.

| Essai | Largeur | Obtenu |
|---|---|---|
| Une seule lecture en erreur, `netz_leitung_lesen` | 390 | dernier passage, prochain passage, résultat : « nicht gelesen » ; les autres nombres restent |
| Une seule lecture en erreur, `zwilling_auftraege_lesen` | 390 | les quatre nombres « nicht gelesen », « Das ist hier nicht vollständig zu beurteilen » ; jamais 0 |
| Heure avancée par pas de 9 min, lectures bonnes | 390 | l'écran se relit seul et finit par dire « Der Motor steht … Seit 75 Min. kam keiner mehr » |
| Heure avancée de 63 min, toutes les lectures coupées | 390 | « Diese Zahlen sind alt. Gelesen um 15:33 Uhr, vor 64 Min. », « Bereich anhalten » ne répond plus |
| « Neu lesen », lectures toujours coupées | 390 | « nicht gelesen » partout, aucun ancien nombre présenté comme neuf |
| « Neu lesen », lectures revenues | 390 | l'avertissement d'âge part, le geste revient |
| Retour sur la page après 63 min | 1440 | l'âge apparaît |
| « Bereich anhalten », puis « Wieder starten » | 390 | « Planung: angehalten », puis retour à l'état d'avant |
| « Selbst weitermachen » | 390 | ouvre « Mein digitaler Zwilling », qui dit « Heute nichts für dich » |

- Sans aucun geste, l'app déconnecte après 25 minutes (règle existante) : l'âge, dit après une heure, n'est donc vu que par quelqu'un qui reste actif. L'essai touche l'écran à chaque pas.
- Écarté comme faute du banc : à 1440, l'horloge posée après l'ouverture laissait l'avertissement d'âge après « Neu lesen ». Avec l'horloge posée dès l'ouverture (390), il part.
- Quatre échecs de suite n'arrêtent rien d'eux-mêmes : l'arrêt est à la main. K7 annonce la suspension dans son lot 6 (8b65d6ddc72), **pas joué**.

### AU-6.5, suite · « Auf der Karte zeigen » après la correction (K11)
**Version** 50f7da4be46 + banc a4053eda10b (c4/fix-karte-schicht-1222 inclus). Mêmes clés et même rôle, mouvement réduit.

| Départ du geste | 1440 | 390 |
|---|---|---|
| « Der Zwilling » › « Schwachstellen suchen » | menu du bas, Échap, zoom et ouverture d'un lieu répondent ; trois marques, encore là après | menu du bas, Échap et lieu répondent ; trois marques, encore là après |
| « Wie zerbrechlich ist die Woche? » | menu, Échap et lieu répondent ; marque « Ziel · Probe » sur la tour | menu, Échap et lieu répondent ; marque pas vérifiée |
| « Störungen » › « Krise durchspielen » | menu, Échap et lieu répondent ; « Krise · nur Probe » | menu, Échap et lieu répondent ; « Krise · nur Probe » |

- **Verdict du blocage : corrigé.** Les marques restent trop petites pour être lues : 6 à 7 px à 1440, 3 à 4 px à 390.
- **Pas joué** : le zoom à deux doigts à 390 (aucun bouton « + » à cette largeur) ; le zoom après les deux derniers départs n'a été mesuré que comme clic accepté.

### AU-6.3, suite · Avec le lot 5 de K6 (K11)
**Version** : fusion d'essai locale de banc a4053eda10b et de c4/ville-propagation-1222 @ e4f9d462d04, pas poussée. Conflit dans `ville-propagation/stil.js` : version du lot 5 gardée, classe `.vp-karte` renommée `.vpr-karte`. Conflits dans les deux registres générés : version du banc gardée. **1440**.
- Absence d'Arvid : après 1,6 s, « Kommt dazu: Schicht ohne Besetzung · 24 Std. gefährdet ». Toujours 5 Vorfälle et 96 Std. en tout. Chaque Schicht dit ses raisons (« Erst wenn alle gelöst sind, steht die Schicht ») et porte « Ersatz prüfen ».
- Remplaçante inscrite (écrit en base) : après 6 s, « Erledigt: Schicht ohne Besetzung · noch offen: Unterkunft fehlt · Material fehlt · weiter 24 Std. gefährdet ».
- **Trajet sans conducteur : absent des causes.** « Fahrgemeinschaft » est seulement « informiert » et nommée dans « Zu prüfen ».
- **Nachweis 100 SI périmé : absent des causes**, avant, pendant et après.
- **Pas joué** : « Ersatz prüfen » jusqu'au bout ; 390.

## EN PAUSE · 22.12, ordre transmis par COORD2

- **Dernière tête essayée** : h94 @50f7da4be46 ; branches @ecc2398a841 (PROFILE) et @f212e98e498 (INNEN-W1, essai non fini, la ville s'y fige encore). **0 « vu » sur 138.**
- **Pas encore essayé** : c2/plan-einstellen-p3-1222 @0ae95acc12a ; cc5228fda54 (l'app se rechargeait pour Material et Teamleiter).
- **À la reprise** : construire la nouvelle h94 (`pause-tete.sh.txt`), lot 0 (AU-2.1 en premier), les métiers, le lundi 05:40, les contre-épreuves, le film (FICHES-PRETES-1222.md). Puis les trois questions du Sakra, les noms des pièces dans Berichte, les écritures d'INNEN-W1.
- Scripts d'essai : `captures-plan-1222/abnahme/pause-*.txt`. Banc : c2/plan-abnahme-1222 @add6f25c4cd.

# K7 lot 5 · AU-3.5, AU-5.14, AU-9.8 (testeur C, compte 4, 22.12 13:36 à 13:44Z, arrêté sur ordre du Chef)

**Version** : même essai réuni en local que « Lot 4, suite 3 » (banc 0c412184d6d + K7 1045e1830ec + wirtschaft-p2 343e0bd82c0). **Clés** : CLES-PROD-1222-1130 + `planspiel:ville_autopilot_1222`. Geschäftsführung, 1440 et 390, Hände ouvert au toucher. Données inventées : 11 ordres et 5 actions du Netz, dont un ordre vieux de 40 jours qui ne doit pas compter.

## AU-3.5 · Quatre nombres
| Nombre | Attendu | 1440 | 390 |
|---|---|---|---|
| Abgeschlossen | 4 | 4 | 4 |
| Wartet | 5 | 5 | 69, dont 64 ordres créés entre-temps par l'app |
| Korrigiert | 3 | 3 | 3 |
| Blockiert | 3 | 3 | 3 |

Un clic sur chacun donne la règle, l'historique et les exceptions. « Das sind Aktionen, keine Stunden ». La page ne déborde pas à 390.
**Défaut** : la règle d'« Abgeschlossen » dit « das Ergebnis liegt vor », mais trois des quatre lignes disent « Wirkung nicht einzeln geprüft ».

## AU-5.14 · Quatre vues
- Hände, « Der Zwilling macht gerade » : 2 départs proches avec le temps pour s'opposer ; 1 preuve attendue, avec destinataire (« LN und Ausgangsrechnung »), Frist et prochaine relance. Conforme.
- « Was läuft? » : les quatre vues sont là, et chacune s'ouvre à 1440 et 390, mais **seulement avec `planspiel:plan_konzept_1222` AN** (absente des clés de la prod).
- **Défaut** : le même titre « Der Zwilling macht gerade » dit 1 dans « Was läuft? », sans la preuve attendue ni la relance ; dans les Hände il montre 2 départs et 1 preuve.

## AU-9.8 · Niveaux 1 à 5
Chaque niveau : phrase, exemples, temps pour s'opposer, limites, dernière erreur, corrections, arrêt, « Höher stellen » décidé par la Geschäftsführung. Dernière erreur et corrections du niveau 4 (2) justes. Les niveaux 1, 3 et 5 disent « Zurzeit hat keine Aktion diese Stufe ».
**Défaut** : au niveau 3, cette phrase est là alors que 15 ordres créés par l'app au niveau 3 attendent un Ja.

**Pas joué** : les autres profils sur ces trois points, K7 lot 6. AU-3.5 n'est jugé que dans les Hände, pas comme indicateur en tête de ville.
