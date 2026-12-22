# Fiches de preuve C4-ABNAHME-2 (AU-6.10 à 6.23, 7.3, 7.4, 7.6, 2.6, 1.4)

Testeur indépendant du compte 4. Même forme que `compte2/PREUVES-ABNAHME-1222.md`. Un essai non fait reste écrit « non fait ».

**Version de toutes les fiches, sauf mention contraire** : `e787c523db4`, branche `c4/abnahme-2-essai-1222` = version de contrôle 50f7da4be46 + le seul correctif de vitesse dc9ba795ab5 (`register.js`, 6 lignes). **Clés** : `controle/CLES-CONTROLE-H94.tsv`. **Semaine** inventée KW 52, mardi 22.12.2026. **Rôle** : chefin. Vrais clics (souris à 1440, doigt à 390).
Avant le correctif de vitesse (3e3bbdee1ca), la page se figeait 4,7 s, 4,4 s puis 13,7 s en 25 s ; avec lui, 1,3 s au plus (Chromium sans carte graphique).

## AU-6.10 · Une seule session, cinq entrées (1440)
- **Départ** : ville ouverte, aucune simulation. **Clics** : « Was wäre, wenn? » › « Jemand fällt aus » › Gesa Platzhalter ; puis chaque entrée.

| Entrée | Clics | Obtenu |
|---|---|---|
| « Wenn? » | barre du bas | simulation, 3 possibilités en 5 s |
| « Störungen » | bâtiment › « Und wenn? » | **même simulation, Gesa toujours là** |
| « Der Zwilling » | bâtiment | bâtiment › « Und wenn? » : **même simulation**, Joris Fernbach toujours là (second essai). « Ziel suchen » reste un calcul à part |
| « Probe » | bâtiment | **autre simulateur**, Gesa inconnue |
| un objet | chantier Testdorf BÜ, puis Beispielhausen Bf › « Und wenn? » | même simulation, mais **sans le chantier** |

- **Bandeau** : jour et heure écrits (« gerechnet ab Di 22.12.2026, 13:03 Uhr ») ; auteur, version et liste des différences : absents.
- **Quitter** (×) : retour à la ville nue, pas à l'objet.
- **Changement réel pendant le jeu** (l'attestation du remplaçant choisi expire en base, sonnette) : recalcul en 1 à 7 s, **sans avertissement ni proposition**, et **les anciens résultats restent empilés** (1 bloc, puis 3 ; 6 après cinq relectures ; deux « Übernehmen »).
- **Verdict : pas encore.** Images : `captures/abnahme-2/AU-6.10-*.jpg`. 390 : non fait à cette heure.

## AU-6.23 · Un même cas, trois entrées (1440), deux jouées
- **Cas** : Gesa Platzhalter absente. **Attendu** : la même réponse pour Testdorf BÜ du 25.12.2026.
- **« Wenn? »** : nicht möglich, 8 × Absperrbake manquent, poste vide non nommé. **« Probe »** : zu bestätigen, poste vide 100 SI nommé, matériel absent de la ligne. « Zwilling » (`gesamtEcht`, `konzeptNeuAB1221`) : non fait.
- **Verdict : pas encore**, les deux premières réponses se contredisent.

## AU-6.11 · Une simulation n'écrit rien (1440)
- **Départ** : base d'essai entière relue (609 tables, nombre de lignes et empreinte du contenu). **Clics** : absence + véhicule, choix d'une option, « In der Stadt zeigen », chantier retiré, nouvelle commande, « Alles zurücksetzen », fermer.
- **Attendu** : 0 table changée. **Obtenu** : **0 table changée** pendant, **0** en quittant. Les 26 appels non GET sont des lectures (`…_lesen…`, `…_waechter_tage`, `tagesbericht_team`, `verlauf_seite_brut`, liste des comptes).
- À la première simulation après l'ouverture, deux tables avaient bougé (`zwilling_fakten`, `zwilling_melde_puls`) : appel automatique `zwilling_fakten_melden`, source « kompass », de l'app elle-même ; il ne revient pas au second essai.
- **Exercice fictif séparé** : le bloc « Übungswelt · Personen und Baustellen erfunden » est écrit à part ; « Vorführen » joue Alex, Museum, Brücke, Tunnel (inventés), 0 table changée. Joué jusqu'au premier pas.
- **Verdict : vu en partie**, l'absence d'écriture à 1440. Non faits : 390 ; automates et envois autrement que par la base.

## AU-6.12 · Les événements (1440)
| Événement | Dans « Wenn? » | Résultat |
|---|---|---|
| absence | oui | joué, 3 possibilités |
| commande | oui | joué |
| fin de chantier | oui | joué : 3 Schichten tombent, 3 personnes libres |
| expiration | oui | joué (Elif · 100 SI) : aucun remplaçant proposé, « nichts zu entscheiden » |
| véhicule | oui | joué : +30 Std. impossibles, juste à la main (2 × 2 personnes × 7,5) |
| lit | oui | joué : mauvaise conclusion, voir défauts |
| plan changé, arrivée d'un salarié, LN refusé, accident, matériel | **absents des 7 questions** | non faits |

- **Combiné** (absence + véhicule + lit) : calculé en 8,6 s, les trois causes sont nommées ligne par ligne.
- **Verdict : pas encore.** 6 événements sur 11.

## AU-6.17 et 6.18 · Cas à la main : faisables seuls, pas ensemble (1440)
Base d'essai modifiée pour le cas, puis remise : attestation BÜP expirée pour tous sauf Joris ; véhicules en atelier sauf XX-UE 103 et 106.

| Cas | Attendu | Obtenu |
|---|---|---|
| BÜP seul, 26.12. 06–14 | possible avec Joris | oui |
| BÜP seul, 27.12. 06–14 | possible avec Joris | oui |
| deux BÜP au même moment | un seul tenu, l'ensemble refusé | **oui** : le second « nicht möglich », +7,5 Std. |
| BÜP + véhicule seul | possible | oui |
| BÜP + véhicule et 100 SI + véhicule, même moment | le second refusé | **oui**, « 1 × Fahrzeug » |
| 26.12. 14–22 puis 27.12. 06–14 | le second refusé (repos) | poste vide dit, mais « zu bestätigen » et 0 heure comptée |
| 100 SI + véhicule seul | possible avec Joris | **faux « nicht möglich »** |

- **Verdict : pas encore.** Les doublons de personne et de véhicule sont vus ; le repos, la recherche d'un véhicule et les lits ne tiennent pas.

## AU-7.6 et AU-1.4 · Le lundi, sur le plan réel (1440)
- **Clics** : « 05:40 » › Musterstadt Gbf, 23.12. › Enno Sandmark › Durchspielen › 6 × Weiter › « Damit weiterrechnen » › « Übernehmen ». Pas de « Ja ».
- **Obtenu** : le chemin est bien un seul parcours, jusqu'à la liste des 4 pas (personne, lit, envoi du plan, tâche au Fuhrpark), retour possible ou non écrit pour chacun. Durée au banc : 28 s jusqu'à la comparaison, 31 s jusqu'à la liste ; durée d'une vraie personne : non mesurée.
- **Mais** la réponse change en route : Ida promise à 05:52, puis Falk seul, juste après sa nuit (voir défauts). Une décision justifiée n'est pas possible ainsi.
- **Verdict AU-7.6 : pas encore. AU-1.4 : pas encore.** « Ja » et relecture de la base : voir la fiche suivante sur AU-7.6.

## AU-2.6 · Deux semaines, deux réponses (1440)
- **Clics** : Gesa absente, KW 52 puis KW 53. **Compté à la main** depuis la semaine inventée : KW 52 dès mardi 13:00 = 285 Std. à faire, 45 impossibles ; KW 53 = 450 et 37,5.
- **Obtenu** : exactement ces quatre chiffres ; remplaçants et Schichten propres à chaque semaine (3 puis 4 Schichten, 22,5 puis 30 Std. à confirmer).
- **Donnée de départ changée** (attestation de Hanno) : nouvelle réponse, sans Hanno, mais les anciennes restent à l'écran.
- **Verdict : vu en partie** : deux semaines, deux réponses justes à 1440. Jusqu'à la confirmation : non fait. 390 : non fait.

## AU-7.6 et AU-2.6 · Jusqu'au « Ja », base relue (1440)
- **Clics** : Gesa absente › option Hanno › « Übernehmen » › trois fois « Trotzdem zustimmen » › « Plan senden » laissé de côté › « Ja, diese 3 Schritte übernehmen ».
- **Avant le « Ja »** : ouvrir la liste n'écrit rien (0 table changée).
- **Après** : plan de la semaine relu en base : Hanno à la place de Gesa les 23., 24. et 25.12.2026, le 22.12. inchangé. L'écran dit « 3 von 4 erledigt, 1 offen » et offre « Rückgängig » par pas. Environ 15 s par pas au banc.
- **Mais** fausse alerte sur les trois pas (voir défauts). « Rückgängig » : non fait ici.
- **Verdict AU-7.6 : pas encore** (Falk, fausse alerte). **AU-2.6 : vu en partie** : deux semaines, chiffres justes ; la confirmation passe seulement après une fausse alerte.

## AU-7.3 · Le poste vide (1440, bloc sous la ville)
| Cas | Obtenu |
|---|---|
| bonne identité | oui : Testdorf BÜ, 25.12.2026, 06–14, 1 × 100 SI non occupé ; Probeheim Strecke, ce soir, 1 × 100 SI (attestation de Falk expirée) |
| un remplaçant apte | oui pour Probeheim : Jaro Erfunden (attestation valable, libre). Pour Testdorf, le matériel manquant bloque et aucun nom n'est donné |
| aucun | oui, base d'essai où toutes les attestations 100 SI sauf deux sont expirées : « Keine Lösung im Haus: Für diese Funktion ist niemand zulässig », raisons comptées |
- « Wenn? » ne nomme pas le poste vide de Testdorf. **Verdict : vu en partie**, sous la ville à 1440. 390 : non fait.

## AU-7.4 et AU-6.21 · Optimisation (1440)
- **Zwilling** : trois options, « Was das woanders auslöst », ce qui reste à la main. Pas de liste des options écartées, rien ne dit qu'aucun autre chantier n'est dégradé, pas de limite de recherche.
- **« Wenn? »** : la règle de classement et la limite sont écrites. Mais une commande faisable est dite impossible, et un non vérifié passe avant le seul qualifié (voir défauts).
- **« Suche beenden »** : non fait. Une fois la recherche finit avant le clic ; l'essai avec navigateur ralenti n'est pas probant.
- **Verdict : pas encore**, les deux lignes.

## AU-6.13 · Gestes et effets (1440)
- Vus : remplacement, autre véhicule trouvé, annulation, délai proposé (non joué) ; propagation dans la ville en 5 étapes ; « Was das woanders auslöst » au Zwilling. Renfort, transfert de matériel, modification d'hébergement, effet déplacé par un échange : non faits.
- **Verdict : pas encore.**

## AU-6.14 · Essayer un réglage (1440)
| Réglage | Présent | Quatre semaines |
|---|---|---|
| objectif « Schichten bestätigt » 98 → 97 % | juste : 80,9 → 80 Std., manque 5,9 → 5 | « nicht berechenbar » |
| délai « dringend » 72 → 60 Std. | « Wirkung nicht berechenbar » | idem |
| suppléance, autonomie | écran ouvert, essai non fait | non fait |
| titulaire, distribution | non cherchés | non fait |
- Règle active : 0 table changée tant qu'on n'a pas dit « Übernehmen ». **Verdict : pas encore**, 2 sur 6.

## AU-6.15 · Référence et variantes (1440)
- Vus : avant/après, deux à trois options différentes, « Keine Lösung im Haus » avec raisons (sous la ville). Pas vus dans « Wenn? » : la référence « ohne Eingriff » nommée comme telle, pourquoi une option disparaît, fixer une contrainte puis relancer.
- **Verdict : pas encore.**

## AU-6.16 · Cinq « Warum? » (1440)
- « Bestätigt » : cause puis quatre Schichten, ni fait ni source. Fuhrpark : cinq cas, sans leur liste. Unterkunft, « Nachgewiesen » et LN-Management : contredits par la ville (voir défauts).
- « Frage an Josan » : une question touchée au LN-Management, page inchangée ; réponse : non faite (pas de serveur d'IA au banc).
- **Verdict : pas encore**, aucune chaîne complète sur cinq.

## AU-6.19 · Fiche de candidat (1440)
- Raisons d'exclusion comptées, réserve « Verfügbarkeit nicht erklärt » écrite. Pas de fiche par personne. « laut Plan frei », « hat zugesagt », « erreichbar », « eingeteilt » : 0 occurrence à l'écran du chantier.
- **Verdict : pas encore.**

## AU-6.20 · La commande dans les deux sens
- La version essayée ne contient pas le lot de K10 (25659b1f342). **Non fait.**

## AU-6.22 · Le justificatif (1440, Chefin puis Einsatzleiter)
- **Clics** : commande › « An die Disposition geben ». **Relu** : une écriture (un message pour l'Einsatzleitung). **Chez l'Einsatzleitung**, cloche : même résultat, mêmes manques, même heure (13:24).
- Manquent : le second jour, la durée de validité, le responsable. « Öffnen » depuis la cloche : non fait.
- **Verdict : vu en partie**, le même texte des deux côtés pour un seul jour.

## 390 · ce qui a été joué
- « Wenn? » : absence, absence + véhicule, semaine suivante ; rien ne déborde, boutons d'au moins 44 px dans ce panneau. L'empilement du résultat après une relecture existe aussi. Écriture : seules deux tables de fond (`zwilling_fakten`, `zwilling_melde_puls`) bougent.
- « Und wenn? » depuis Störungen, Probe, Zwilling et un chantier : **non fait**. Deux essais, mes touches n'ont pas abouti (page occupée, étiquette couverte ou bouton hors d'atteinte) ; cause non cherchée.

## Rejoué sur 151c5d06466c575427887c3dcc7f0b2c541b1cc0 (c4/banc-h94-rapide-1222, 22.12., 13:38–13:50)
- **Résultat empilé (AU-6.10)** : Gesa, cinq relectures. Blocs visibles, « Übernehmen » visibles : 1 et 1 à chaque arrêt, ou 0 pendant un recalcul ; jamais 2. 1440 et 390. Aucune erreur de page. **Corrigé.**
- « Alles zurücksetzen » après deux relectures, 1440 et 390 : 0 bloc, Gesa décochée. À noter : mon clic n'a abouti qu'après 10 s (1440) et 12 s (390), contre 1,5 s sans relecture (390) ; cause non cherchée.
- **Falk (AU-7.6)**, 1440 : Enno absent → Falk seul proposé → trois « Trotzdem zustimmen », « Plan senden » écarté, « Liste geprüft », « Ja, diese 5 Schritte übernehmen » → refus « ist an diesem Tag schon eingeplant », le reste « nicht gemacht ». Semaine relue en base : inchangée. Capture (bas de la liste, « nicht gemacht ») : captures/abnahme-2/falk-refuse-1440.jpg. **AU-7.6 reste « pas encore ».**
- Non rejoués sur cette base : les autres lignes ; les verdicts e787c523db4 restent ceux de leur version.

## AU-7.6 rejoué sur a4053eda10b45af1bf87b50bcbdeca6b9a2e5c50 (c4/banc-h94-rapide-1222, 22.12., 13:53–13:59, Chefin, 1440)
- **Par 05:40** : Ida Fantasius annoncée à 05:43, toujours « empfohlen » après « Damit weiterrechnen », trois pas « bereit ». « Plan senden » écarté, puis « Ja » : semaine relue en base, une seule case changée (Ida pour Enno, 23.12.). « Alles rückgängig » : l'attribution est rendue, seule reste la trace « qui, quand ». **Vu.** Capture : captures/abnahme-2/ida-uebernommen-1440.jpg
- **Enno choisi directement** (absent toute la semaine) : Falk proposé seul, « Ja » accepté, une heure de repos écrite dans le plan. **Pas encore, bloquant.** Captures : captures/abnahme-2/senden-nur-nachweis-1440.jpg, captures/abnahme-2/senden-ohne-ruhezeit-1440.jpg. Envoi annulé au dernier bouton.
- La liste dit encore « Die Probe sagt nicht, auf welchem Stand sie beruht » pour Ida et Falk, pas pour Hanno.
- **390**, monde neuf : 05:40 › Musterstadt 23.12. › Enno, Ida de 05:41 jusqu'au « Ja », une seule case changée, puis rendue par « Alles rückgängig » ; pas de débordement en largeur. Enno choisi directement : Falk écrit le 25.12., comme à 1440. Plusieurs de mes touches ont dépassé leur délai pendant un calcul (cause non cherchée), je les ai refaites.
- **Verdict AU-7.6 : vu en partie**, 1440 et 390.

## AU-6.10, 6.12, 6.18 rejoués sur a4053eda10b (1440)
- Changement réel pendant le jeu (attestation de Hanno expirée) : l'option cochée passe de Hanno à Ida, aucun mot d'avertissement. **Toujours en défaut.**
- « Und wenn? » depuis Beispielhausen Bf et « Störungen » : même départ Testdorf BÜ / Joris ; × ramène à la ville nue. **Toujours en défaut.**
- Véhicule XX-UE 103 retiré, lit Pension Probe retiré : **inchangés.**
- Déroulé dans la ville (Gesa, Joris, XX-UE 100) : six étapes jusqu'à « Fertig ». Vu.
- « Suche beenden » : le bouton n'est pas apparu en 9 s, essai non concluant, **non fait**.
- **Verdicts : 6.10, 6.12 et 6.18 restent « pas encore ».**

## Repos de 11 h rejoué sur 0c412184d6d1ca2ca392e1ad5b4c7bc1655c5585 (c4/banc-h94-rapide-1222, 22.12., 14:11–14:21)
- **Enno absent**, 1440 et 390 : Falk n'est plus proposé, Hanno l'est, six pas « bereit ». À 1440 : « Ja », trois jours écrits (23., 24., 25.12.), puis « Alles rückgängig » rend les trois. Capture : captures/abnahme-2/hanno-statt-falk-1440.jpg. **Corrigé.**
- **Autres absents**, 1440, option choisie comparée au plan de la semaine : Joris (Jaro, Kira), Alba (Hanno), Elif (Ida, Jaro), Bruno (Hanno) : aucun repos sous 11 h, aucun doublon (la Schicht de Hanno à Modellingen le 23.12. est « Storniert »). Pas comparés : Linus (liste d'une autre forme), Hanno (mon clic n'a pas abouti).
- **Arvid absent** : Falk recommandé comme 300 SAS avec une attestation expirée, voir DEFAUTS-H94.md.
- Non fait : la phrase de la main qui doit nommer un repos trop court (je n'ai pas trouvé de cas qui l'affiche) ; parcours 05:40 sur cette base.
- **Verdict AU-7.6 : vu en partie** (repos corrigé, attestation expirée encore tue).

## Rejoué sur a7439f76c5a8aee276add0824e2114e70a5d8623 (c4/banc-h94-rapide-1222, 22.12., 14:21–14:38)
- **Repos, Enno absent** : 1440 et 390, Hanno proposé, Falk absent de l'écran. **Vu.**
- **Avertissement avant le « Ja »**, main directe, 1440, 25.12. 07:00 : Falk et Elif avertis (« weniger als 11 Stunden Ruhe »), Hanno sans avertissement. Rien validé. Capture : captures/abnahme-2/ruhe-warnung-1440.jpg. **Vu** à 1440, 390 non fait. Mais la liste d'avant dit « passt » pour eux.
- **Choix qui suit la personne (AU-6.10)** : cliqué, corrigé à 1440 et 390 ; jamais cliqué, encore remplacé en silence (1440).
- **05:40 (AU-7.6)**, 1440 : Ida du début à la liste, trois pas « bereit ». « Ja » non rejoué ici. **Vu.**
- Non rejoués ici : Arvid absent (Falk en 300 SAS), poste vide à cause du repos.
- **Verdicts : AU-7.6 vu en partie ; AU-6.10 pas encore.**

## AU-6.20 · La même commande dans les deux sens (essai local : base acc74dfff2272afa581eace2eb60006161550313 + c4/ville-entscheidungen-1222 @ bbd9076050acfcfe9a6cb8f01e8d16f45f947d44)
- **Clics** (Chefin, 1440 puis 390) : Überblick › « Einen Auftrag annehmen » › 1 × 100 SI, 1 × 150 SA, 07:00–15:00, « fest bestellt », priorité 1 › « Durchrechnen » › « Beide Wege rechnen ».
- **A** (l'équipe reste) : bloqué le 24.12. par Alba, déjà promise à Musterstadt ; plus petite modification : 26.12. ; quatre dates sur douze, jour par jour. **B** (la date reste) : Ida et Jaro, avec ce qui reste à confirmer. Mêmes réponses à 1440 et 390 ; 5,8 s et 10,2 s.
- « fest bestellt » fait commencer par B, « nur angefragt » par A ; lot « geliefert » : demande si c'est un nouvel ordre ou une reprise. Aucun service promis n'est rouvert.
- **Écritures** : 0 table changée pendant le calcul (1440 et 390).
- **Manquent** : A ne propose pas de louer un véhicule (défaut écrit) ; nature, priorité et lot sont saisis ici, pas lus du projet.
- Captures : captures/abnahme-2/auftrag-ab-1440.jpg, captures/abnahme-2/auftrag-ab-390.jpg. **Verdict : vu en partie.**

## EN PAUSE (ordre du Chef, 22.12.) · dernier passage sur 296eff15e14ef55e65d96353635a9527b1f0c04c, 1440 seulement
- **Vus corrigés** : recommandation jamais cliquée qui changeait de personne en silence (AU-6.10) ; liste de la main, Falk « weniger als 11 Stunden Ruhe » (AU-7.6).
- **Toujours en défaut** : poste vide à cause du repos, encore « zu bestätigen » (AU-6.17) ; commande avec véhicule, encore Arvid sans véhicule (AU-6.18).
- « Suche beenden » : bouton présent 0,19 s seulement, processeur ralenti six fois ; impossible à toucher ici. **Non fait.**
- **Reste à la reprise** : suppléance et autonomie ; Arvid absent (Falk en 300 SAS, attestation expirée) ; avertissement de repos à 390 ; ces deux corrections à 390 ; « Und wenn? » et son contexte ; les autres lignes gardent le verdict de leur version.
- Aucun verdict de ligne changé par ce passage.
