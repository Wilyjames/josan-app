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
| « Der Zwilling » | bâtiment | l'essai propre du Zwilling (« Ziel suchen ») ; « Und wenn? » y est présent, non cliqué |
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
- **Exercice fictif séparé** : le bloc « Übungswelt · Personen und Baustellen erfunden » est écrit à part ; « Vorführen » : non fait.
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
- **Verdict AU-7.6 : pas encore. AU-1.4 : pas encore.** « Ja » et relecture de la base : non faits.

## AU-2.6 · Deux semaines, deux réponses (1440)
- **Clics** : Gesa absente, KW 52 puis KW 53. **Compté à la main** depuis la semaine inventée : KW 52 dès mardi 13:00 = 285 Std. à faire, 45 impossibles ; KW 53 = 450 et 37,5.
- **Obtenu** : exactement ces quatre chiffres ; remplaçants et Schichten propres à chaque semaine (3 puis 4 Schichten, 22,5 puis 30 Std. à confirmer).
- **Donnée de départ changée** (attestation de Hanno) : nouvelle réponse, sans Hanno, mais les anciennes restent à l'écran.
- **Verdict : vu en partie** : deux semaines, deux réponses justes à 1440. Jusqu'à la confirmation : non fait. 390 : non fait.
