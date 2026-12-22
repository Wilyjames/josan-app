# Recette du Planspiel (C2-PLAN-ABNAHME) — état 22.12.2026 08:59Z

Référence : `docs/planspiel-1215/konzept/1-KONZEPT.md` §2 à §13 et INVENTAIRE-PLANSPIEL-1222.md (1 à 17).
**126 lignes : 0 fait, 126 en route, 0 manque.**

- **fait** : vu marcher par moi, avec de vrais clics dans l'app montée. Le nom du commit est en preuve.
- **en route** : une fenêtre du contrat en est chargée. Ce n'est pas une preuve d'avancement.
- **manque** : aucune fenêtre n'en est chargée dans CONTRAT-PLAN-1222.md. Les 12 lignes sans fenêtre de 08:47Z ont été attribuées par COORD2 à 08:49Z.
- « h90 » : ce que j'ai vu sur la prod h90 (5f2a75edf24), app montée, base inventée, clés de la prod du 22.12. 08:16Z.

Banc : branche `c2/plan-abnahme-1222`, `scripts/planspiel-abnahme-1222/` : `bank.mjs` (app montée, vrais clics), `woche.mjs` (semaine complète inventée), `recette.mjs` (§13).

## §2 plan A

| N° | Exigence | Fenêtre | État | Preuve ou remarque |
|---|---|---|---|---|
| 2A.1 | 7 maillons Beauftragt → Bilanz, de gauche à droite, avec leur profil | C2-PLAN-BILD, C2-PLAN-STUNDE | en route | h90 : 7 gares dessinées, 7 = « unbekannt » |
| 2A.2 | Les heures coulent et se perdent visiblement entre deux maillons | C2-PLAN-BILD, C2-PLAN-STUNDE | en route | h90 : non, points jaunes identiques |
| 2A.3 | 8 conditions, chacune avec son profil | C2-PLAN-BILD, C2-PLAN-STUNDE | en route | h90 : 8 lieux `bed.*` présents, icônes sans nom |
| 2A.4 | Soll général, Σ, Régulateur, Actionneurs dessinés | C2-PLAN-MOTOR | en route |  |
| 2A.5 | Perturbations, Anticipation, Observateur en bleu pointillé | C2-PLAN-MOTOR | en route |  |

## §2 plan B

| N° | Exigence | Fenêtre | État | Preuve ou remarque |
|---|---|---|---|---|
| 2B.1 | 15 profils posés sur leur maillon ou condition, avec Soll, Ist, leviers | C2-PLAN-PROFILE | en route | h90 : 17 lieux `prof.*`, sans boucle lisible |
| 2B.2 | Employé et Sakra sur place dessinés comme nœuds | C2-PLAN-PROFILE | en route | dans h90 `prof.mitarbeiter` présent ; à confirmer pour Sakra |
| 2B.3 | 17 fonctions : titulaire, Vertretung, porteur du jour, absences | C2-PLAN-PROFILE | en route |  |
| 2B.4 | 53 Abläufe dessinés en trajets de fonction en fonction | C2-PLAN-ABLAEUFE | en route |  |
| 2B.5 | Liens du Netz startet / meldet / ergänzt entre Abläufe | C2-PLAN-ABLAEUFE | en route | pas écrit mot pour mot dans le contrat : à confirmer par la fenêtre |

## §2 plan C

| N° | Exigence | Fenêtre | État | Preuve ou remarque |
|---|---|---|---|---|
| 2C.1 | Objets réels : chantiers + positions LV, Schichten, personnes comptées, véhicules, logements, matériel, Nachweise, LN | C2-PLAN-DINGE | en route | h90 : cubes sans objet |
| 2C.2 | Chaque objet accroché à ses maillons et conditions | C2-PLAN-DINGE | en route |  |
| 2C.3 | Un clic sur une Schicht allume maillons + profils + Abläufe + conditions ensemble (inv. 9) | C2-PLAN-DINGE, C2-PLAN-BILD | en route | attribué 08:49Z (T1) |

## §3

| N° | Exigence | Fenêtre | État | Preuve ou remarque |
|---|---|---|---|---|
| 3.1 | Soll partout avec origine (6 rangs), date et valeur atteignable | C2-PLAN-STUNDE | en route | contrat `stunde/_vertrag.js` lu : champs présents |
| 3.2 | Ist avec source et fraîcheur ; tardif = « geschätzt » (Observateur) | C2-PLAN-STUNDE | en route | champs présents ; écran pas encore |
| 3.3 | Écart en heures et couleur ; unité propre sinon | C2-PLAN-STUNDE | en route | champs présents |
| 3.4 | Goulot marqué sur la chaîne | C2-PLAN-STUNDE, C2-PLAN-BILD | en route |  |
| 3.5 | Perturbations arrivées aujourd'hui | C2-PLAN-MOTOR | en route |  |
| 3.6 | Anticipation en cours | C2-PLAN-MOTOR | en route |  |
| 3.7 | Temps mort de chaque boucle | C2-PLAN-STUNDE | en route | champ `totzeit` présent |
| 3.8 | Moteur : dernier et prochain tick, fait, proposé, attend, bloqué par garde-fou | C2-PLAN-MOTOR | en route | h90 : compteurs dans le Steuerpult, pas l'heure du tick |
| 3.9 | Niveau 1 à 5 de chaque action avec historique : exécutions, corrections, erreurs | C2-PLAN-PROFILE ou C2-PLAN-MOTOR | en route | partage à confirmer : les lignes sont chez PROFILE, l'historique chez MOTOR |
| 3.10 | Cinq questions sur CHAQUE point (inv. 8) | C2-PLANSPIEL-KONZEPT-ABDECKUNG, INTERIEURS-3 / INNEN-W1 à W3 | en route |  |

## §4

| N° | Exigence | Fenêtre | État | Preuve ou remarque |
|---|---|---|---|---|
| 4.1 | Zoom Unternehmen | C2-PLAN-BILD, C2-PLAN-STUNDE | en route |  |
| 4.2 | Zoom Projekt : chaîne du projet, enveloppe LV, preuve à temps, Nachtrag nécessaire ou non | C2-PLAN-DINGE | en route |  |
| 4.3 | Zoom Profil : boucle, poids, 3 actions au plus triées par heures | C2-PLAN-PROFILE | en route |  |
| 4.4 | Zoom Schicht : couverte, confirmée, conditions, remplaçants possibles tout de suite | C2-PLAN-DINGE | en route | h90, vu : `zwilling_ersatz_offene` rend 0 option (`zelle_unbekannt`) pour une Schicht sans personne ; signalé à SIM-KERN |
| 4.5 | Axe organisation : Unternehmen → Abteilung → Funktion → Ablauf → Schritt → Aufgabe / Signal | C2-PLAN-PROFILE, C2-PLAN-STUNDE | en route | PROFILE a les fonctions, ABLAEUFE les étapes ; attribué 08:49Z (T5) |
| 4.6 | Écarts additionnés exactement, axe des heures | C2-PLAN-STUNDE | en route | `standPruefen` lu : égalité en minutes, reste nommé |
| 4.7 | Écarts additionnés exactement, axe de l'organisation | C2-PLAN-STUNDE | en route | seulement par profil ; Abteilung / Funktion / Ablauf manquent |
| 4.8 | Canal d'alarme direct (Arbeitsunfall en tête, chez la GF) | C2-PLAN-MOTOR | en route |  |

## §5

| N° | Exigence | Fenêtre | État | Preuve ou remarque |
|---|---|---|---|---|
| 5.1 | Pour chaque étape : fonction, délai, fin, action, niveau, garde-fou | C2-PLAN-ABLAEUFE | en route |  |
| 5.2 | Dossiers en cours posés sur leur étape : porteur du jour, délai restant, couleur | C2-PLAN-ABLAEUFE | en route |  |
| 5.3 | Motif de blocage nommé (en retard, pas de porteur, attend un humain, attend un fait) | C2-PLAN-ABLAEUFE | en route |  |
| 5.4 | Comparaison au modèle : sautée, en retard, absent sans Vertretung, goulot par titulaire | C2-PLAN-ABLAEUFE | en route |  |
| 5.5 | Délai mesuré contre déclaré, part tenue à temps | C2-PLAN-ABLAEUFE | en route |  |
| 5.6 | Les 10 chaînes de propagation existantes | C2-PLAN-ABLAEUFE | en route | pas nommées dans le contrat : à confirmer |
| 5.7 | Rattachement Ablauf → maillon ou condition ; le retard compte en heures | C2-PLAN-ABLAEUFE, C2-PLAN-STUNDE | en route |  |
| 5.8 | Vue « Abläufe » : Läuft gerade, Wartet auf dich, Probleme, Der Zwilling macht gerade | C2-PLAN-ABLAEUFE | en route |  |

## §6

| N° | Exigence | Fenêtre | État | Preuve ou remarque |
|---|---|---|---|---|
| 6.1 | Copie exacte de l'état de cette minute | C2-SIM-KERN | en route |  |
| 6.2 | 8 perturbations | C2-SIM-KERN | en route | h90 : 1 personne ou 1 véhicule seulement (inv. 10) |
| 6.3 | 46 signaux jouables | C2-SIM-KERN | en route |  |
| 6.4 | Toute combinaison (3 malades + 5e chantier) | C2-SIM-KERN | en route |  |
| 6.5 | Jouer un GESTE : toute ligne du catalogue sur un objet | C2-SIM-KERN, C2-PS-WENN-EINS | en route | attribué 08:49Z (T2) |
| 6.6 | Jouer un RÉGLAGE : Soll, Frist (3 portées), règle de distribution, titulaire/Vertretung, niveau, et voir l'effet sur l'état présent | C2-SIM-KERN, C2-PS-WENN-EINS, C2-PLAN-REGLER | en route | h90 : Hebel gris « nicht gemessen » (inv. 12) |
| 6.7 | Propagation au même instant à tous les profils | C2-SIM-KERN, C2-PS-WENN-EINS | en route |  |
| 6.8 | Écart recalculé en heures par maillon, conditions qui rougissent, aperçu d'impact | C2-SIM-KERN, C2-PS-WENN-EINS | en route |  |
| 6.9 | 2 ou 3 options classées par heures, effets croisés ; Schichten confirmées intactes | C2-SIM-KERN, C2-KONZEPT-OPTIMUM, C2-PS-WENN-EINS | en route |  |
| 6.10 | Scénarios côte à côte | C2-PS-WENN-EINS | en route |  |
| 6.11 | « Übernehmen » exécute les mêmes actions, dans les droits, trace Verlauf + dossier de décision (inv. 7) | C2-UEBERNEHMEN | en route | signature poussée ; rien d'exécutable encore |
| 6.12 | Lundi matin 05:40 → 05:52 sur l'état présent (inv. 13) | C2-SIM-KERN, C2-PS-WENN-EINS | en route | h90 : récit de 6 pas |

## §7

| N° | Exigence | Fenêtre | État | Preuve ou remarque |
|---|---|---|---|---|
| 7.1 | Voir | C2-PLAN-STUNDE | en route |  |
| 7.2 | « Warum? » : causes tracées sur le schéma | C2-PLANSPIEL-KONZEPT-ABDECKUNG | en route |  |
| 7.3 | Contrôler le déroulé | C2-PLAN-ABLAEUFE | en route |  |
| 7.4 | Prévoir l'immédiat | C2-KONZEPT-OPTIMUM | en route |  |
| 7.5 | Détecter l'anormal | C2-KONZEPT-OPTIMUM | en route |  |
| 7.6 | Recommander le meilleur geste en heures débloquées | C2-PLANSPIEL-KONZEPT-ABDECKUNG, C2-KONZEPT-OPTIMUM | en route |  |
| 7.7 | Simuler | C2-SIM-KERN | en route |  |
| 7.8 | Optimiser la combinaison | C2-KONZEPT-OPTIMUM | en route |  |
| 7.9 | Agir | C2-UEBERNEHMEN | en route |  |
| 7.10 | Fil de l'objet jusqu'à maintenant | C2-PLANSPIEL-KONZEPT-ABDECKUNG | en route |  |
| 7.11 | Apprendre : l'effet réel de chaque geste retenu est mesuré | C2-UEBERNEHMEN | en route | attribué 08:49Z (T7) |
| 7.12 | « Frage an Josan » sur l'état présent ; exercice sur la copie de cette minute | C2-PLANSPIEL-KONZEPT-ABDECKUNG | en route | attribué 08:49Z (T9) |
| 7.13 | 6 gestes sur chaque point : Bande, Vorschau, tri, Warum?, Und wenn?, Faden | C2-PLANSPIEL-KONZEPT-ABDECKUNG | en route |  |

## §8

| N° | Exigence | Fenêtre | État | Preuve ou remarque |
|---|---|---|---|---|
| 8.1 | 7 organes avec leurs briques réelles | C2-PLAN-MOTOR | en route | h90 : 7 lieux `org.*` |
| 8.2 | 7 raccordements : plein ou pointillé, dit clairement | C2-PLAN-MOTOR | en route |  |
| 8.3 | n° 1 un seul état | C2-PLAN-STUNDE, C2-PLAN-QUELLEN | en route |  |
| 8.4 | n° 4 un seul simulateur (inv. 11) | C2-SIM-KERN, C2-PS-WENN-EINS | en route | h90 : 4 lieux |
| 8.5 | n° 5 une seule main | C2-UEBERNEHMEN | en route |  |
| 8.6 | Assistants visibles : Planungsassistent, LN-Prüfscore, Lohn-Prüfassistent (type d'anomalie seul) | C2-PLAN-MOTOR | en route | attribué 08:49Z (T10) |

## §9

| N° | Exigence | Fenêtre | État | Preuve ou remarque |
|---|---|---|---|---|
| 9.1 | 73 modules rangés en 9 domaines, avec ce que le Zwilling y fait | C2-PLAN-PROFILE | en route |  |
| 9.2 | Lien en un clic dans les DEUX sens (module → Planspiel aussi) | C2-PLAN-PROFILE | en route | attribué 08:49Z (T11) |
| 9.3 | 1535 lignes : niveau, profils cibles, effets croisés | C2-PLAN-PROFILE | en route | h90 : 1535 lignes lues par l'app (banc) |
| 9.4 | Clic sur une ligne → qui la reçoit, 11 règles | C2-PLAN-PROFILE | en route |  |
| 9.5 | Charge de chaque profil | C2-PLAN-PROFILE | en route |  |
| 9.6 | Titulaire absent : ses lignes passent au remplaçant puis reviennent | C2-PLAN-PROFILE | en route |  |
| 9.7 | 4 anciens mécanismes de distribution marqués | C2-PLAN-PROFILE | en route | pas nommés dans le contrat : à confirmer |

## §10

| N° | Exigence | Fenêtre | État | Preuve ou remarque |
|---|---|---|---|---|
| 10.1 | 15 boucles : Soll, Ist et module, écart, leviers | C2-PLAN-PROFILE | en route |  |
| 10.2 | Mein Zwilling = Planspiel filtré ; 3 actions au plus ; « Alles erledigt » seulement si vrai | C2-PLAN-PROFILE | en route |  |

## §11

| N° | Exigence | Fenêtre | État | Preuve ou remarque |
|---|---|---|---|---|
| 11.1 | 4 tuiles : écart total, goulot, points rouges et orange, traité seul | C2-PLAN-BILD | en route | h90 : absentes |
| 11.2 | Bascule Netz / Abhängigkeiten | C2-PLAN-DINGE, C2-PLAN-BILD | en route |  |
| 11.3 | Carte de décision, « Pläne vergleichen » | C2-PS-WENN-EINS | en route |  |
| 11.4 | Ressources partagées : la même personne ou le même véhicule à deux endroits | C2-PLAN-DINGE | en route |  |
| 11.5 | Crise pas à pas | C2-SIM-KERN, C2-PS-WENN-EINS | en route | voir 6.12 |
| 11.6 | Journal des décisions : dossier de décision et Verlauf, LISIBLE dans la ville | C2-UEBERNEHMEN | en route | attribué 08:49Z (T8) |

## §12

| N° | Exigence | Fenêtre | État | Preuve ou remarque |
|---|---|---|---|---|
| 12.1 | Paie : jamais modifiée ni lue ; monatsabschluss_lohn et urlaub_antrag visibles, jamais simulés | C2-SIM-KERN, C2-PLAN-ABLAEUFE | en route | contrôle ABNAHME |
| 12.2 | Une simulation n'écrit rien | toutes ; ABNAHME contrôle | en route | le banc relève chaque écriture HTTP |
| 12.3 | Lexoffice jamais automatique | C2-UEBERNEHMEN | en route |  |
| 12.4 | Droits existants, trace dans le Verlauf | C2-UEBERNEHMEN | en route |  |
| 12.5 | « nicht gelesen », jamais 0 ; plan, constat et pièce distincts | toutes ; C2-PLAN-QUELLEN | en route |  |

## §13

| N° | Exigence | Fenêtre | État | Preuve ou remarque |
|---|---|---|---|---|
| 13.1 | Chaque chiffre : source et heure ; « nicht gelesen » ; « geschätzt » | C2-PLAN-STUNDE, C2-PLAN-QUELLEN | en route |  |
| 13.2 | Additions exactes sur les deux axes | C2-PLAN-STUNDE | en route | voir 4.6, 4.7 |
| 13.3 | Chaque point rouge ou orange : cause, responsable, options, bouton ; sinon pas affiché | C2-PLANSPIEL-KONZEPT-ABDECKUNG | en route |  |
| 13.4 | 73 modules, 53 Abläufe, 15 profils, 17 fonctions, 1535 lignes | C2-PLAN-PROFILE, C2-PLAN-ABLAEUFE | en route | h90 à 1440, noms trouvés dans l'écran d'ensemble : modules 36 / 72, Abläufe 0 / 53, profils 14 / 15 ; 1535 lignes lues. La source de l'app compte **72** modules, pas 73 |
| 13.5 | Leitstand, Mein Zwilling, Regler, Lage, Cockpit et Josan lisent le même état | C2-PLAN-QUELLEN | en route | **h90, vu : rouge.** Même semaine, « Beauftragt » = 82,5 Std. au Planspiel, 180 Std. à la Tagesübersicht, 532,5 Std. à la Zwilling-Steuerung (qui y ajoute la semaine passée) ; signalé à STUNDE |
| 13.6 | Le schéma change au moment où un fait arrive | C2-PLAN-STUNDE, C2-PLAN-BILD | en route | attribué 08:49Z (T4) ; le pouls existe |
| 13.7 | Lundi matin rejoué de bout en bout, sans écart | C2-SIM-KERN | en route | voir 6.12 |
| 13.8 | Allemand simple, cliquable, rapide | C2-PLAN-DESIGN, C2-PLAN-BILD, toutes | en route | h90 au banc avec la semaine complète, deux sessions ensemble : ville prête 4,3 s (1440) et 6,2 s (390), lue 6,6 s et 11,8 s. Seule et base presque vide : 0,8 s et 2,4 s |

## Réglages (ordre du Chef, 08:56Z)

| N° | Exigence | Fenêtre | État | Preuve ou remarque |
|---|---|---|---|---|
| R.1 | On part d'un but en mots simples, jamais d'un paramètre | C2-PLAN-EINSTELLEN | en route |  |
| R.2 | Le meilleur réglage est déjà rempli ; un seul bouton suffit | C2-PLAN-EINSTELLEN, C2-PLAN-REGLER | en route |  |
| R.3 | L'effet se lit en heures et en phrases avant de valider | C2-PLAN-REGLER, C2-PLAN-EINSTELLEN | en route | h90 : Hebel « nicht gemessen » |
| R.4 | 3 réglages au plus par profil, le reste derrière « Mehr » | C2-PLAN-EINSTELLEN | en route |  |
| R.5 | Aucun mot technique ; un niveau dit son sens | C2-PLAN-EINSTELLEN | en route |  |
| R.6 | Chaque objet et chaque résultat de simulation porte ses réglages, sur place | C2-PLAN-EINSTELLEN, C2-PS-WENN-EINS | en route |  |
| R.7 | « Übernehmen » et « Rückgängig », avec quoi, qui et quand | C2-PLAN-EINSTELLEN, C2-UEBERNEHMEN | en route |  |
| R.8 | TOUS les réglages du concept (V1 §4, §14, §15 ; V2 §10.6, §14.6), droits existants | C2-PLAN-REGLER | en route | la liste complète sera contrôlée ligne à ligne |

## Inventaire

| N° | Exigence | Fenêtre | État | Preuve ou remarque |
|---|---|---|---|---|
| I.1 | Un dessin propre à chaque sorte d'objet | INTERIEURS-3 / INNEN-W1 à W3 | en route |  |
| I.2 | Plus de « Kat · 11 », « Ki · 1 », « Quartier · 1 », « Stoer · 12 » | INTERIEURS-3 / INNEN-W1 à W3 | en route | h90, vu : « Ev · 8 », « Quartier · 1 », « Stoer · 12 » dans Störungen |
| I.3 | Fiche complète : cause, responsable, délai, heures, conditions, historique | INTERIEURS-3 / INNEN-W1 à W3 | en route |  |
| I.4 | Gestes selon l'ÉTAT | INTERIEURS-3 / INNEN-W1 à W3 | en route |  |
| I.5 | Sources : Einweisungen, état live du Zwilling, coûts et Defizit | C2-PLAN-QUELLEN, INTERIEURS-3 / INNEN-W1 à W3 | en route |  |
| I.6 | Gestes métier faits DANS la ville (pas un lien qui sort) | C2-UEBERNEHMEN, INTERIEURS-3 / INNEN-W1 à W3 | en route | UEBERNEHMEN couvre le retenu d'une simulation ; un geste direct depuis une fiche est à confirmer |
| I.7 | « Übernehmen » | C2-UEBERNEHMEN | en route | = 6.11 |
| I.8 | 5 questions, 6 gestes partout | C2-PLANSPIEL-KONZEPT-ABDECKUNG | en route | = 3.10, 7.13 |
| I.9 | Clic Schicht : tout s'allume | C2-PLAN-DINGE, C2-PLAN-BILD | en route | = 2C.3 |
| I.10 | Combinaisons, Frist, Nachweis expiré, logement, Neuer Auftrag dans « Wenn? » | C2-SIM-KERN, C2-PS-WENN-EINS | en route |  |
| I.11 | Une seule entrée de simulation | C2-PS-WENN-EINS | en route | = 8.4 |
| I.12 | Plus de « wird hier nicht durchgespielt » ni Hebel gris | C2-PS-WENN-EINS | en route | dépend de 6.6 |
| I.13 | Les Szenarien recalculent la vraie semaine | C2-SIM-KERN | en route |  |
| I.14 | Prognose gegen Ist sur la vraie semaine | C2-KONZEPT-OPTIMUM | en route | attribué 08:49Z (T6) |
| I.15a | Alertes LV d'une même cause ; 4 dates d'un fait | C2-KONZEPT-RESTE, C2-NICHT-GELESEN (P6b) | en route | P6b de NICHT-GELESEN PRÊT 08:40Z, pas essayé ici |
| I.15b | Droits par chantier, journal des lectures, chantier simulé → projet, site masqué | C2-KONZEPT-RECHTE | en route |  |
| I.15c | Stand du Los, Art des Auftrags, Vertragspriorität | C2-PS-KONZEPT-ENTSCHEIDUNG-2 | en route |  |
| I.15d | Prévoir, détecter, optimiser | C2-KONZEPT-OPTIMUM | en route | = 7.4, 7.5, 7.8 |
| I.16 | Points incertains 3.3, 3.4, 4.1, 5.4, 7.8, 15.2 | C2-KONZEPT-RESTE | en route | 15.2 vu marcher @ 052ca90d2f9 (la leçon lit les trajets), sans taux mesuré ; 7.8 pas essayé à l'écran ; les autres en route |
| I.17 | Onglet qui recouvre la barre ; noms hors écran sur téléphone | C2-PLAN-BILD, C2-PLAN-DESIGN | en route | h90, vu à 1440 : le bouton « Mein Zwilling / Planspiel » recouvre la barre et coupe l'heure du stand ; « Seit deinem letzten Blick » recouvre la ville. À 390 : 6 noms hors écran, 18 recouvrements ; un intérieur s'ouvre avec son titre 216 px au-dessus de l'écran |

## Grandes lignes des concepts V1 et V2 absentes de cette recette (COORD2, 22.12 09:12Z, relecture des trois concepts)

Même règle : « en route » n'est pas une preuve. « déjà en prod » = clé allumée, à voir marcher DANS la ville par ABNAHME.

| N° | Exigence | Fenêtre | État | Preuve ou remarque |
|---|---|---|---|---|
| G.1 | V1 §2 : quatre règles (pas d'objectif sans mesure fraîche, ni sans levier ; temps mort ; le goulot commande) visibles là où l'on règle | C2-PLAN-REGLER, C2-PLAN-EINSTELLEN | en route | |
| G.2 | V1 §4 : le Zwilling propose de resserrer un Soll tenu 4 semaines, signale un Soll jamais atteint avec sa cause | C2-PLAN-REGLER, C2-PLAN-STUNDE | en route | |
| G.3 | V1 §4 : Fristen, 3 portées (entreprise, projet ou client, profil), effet rejoué sur 4 semaines | C2-PLAN-REGLER | en route | pas de portée client aujourd'hui (relevé REGLER) |
| G.4 | V1 §12 : quatre vitesses (Unternehmen/Monat, Projekt/Woche, Profil/Tag, Schicht/Stunde) + la boucle mensuelle qui apprend | C2-PLAN-MOTOR, C2-PLAN-PROFILE | en route | |
| G.5 | V1 §13 : les 8 événements se propagent en vrai, visibles dans la ville au même instant | C2-PLAN-ABLAEUFE, C2-PLAN-MOTOR | en route | |
| G.6 | V1 §5 n° 10 et §15 : curseur de temps, rejouer une semaine passée ou voir la prévision | C2-KONZEPT-OPTIMUM, C2-PLAN-STUNDE | en route | |
| G.7 | V1 §6 terrain : l'employé et le Sakra voient leur propre chaîne et une seule prochaine action | C2-PLAN-PROFILE | en route | |
| G.8 | V2 §1.2, §7.6 : l'équipe entière est prouvée ; une personne n'est jamais comptée deux fois | C2-SIM-KERN | en route | konzept_engagement_1221 déjà en prod |
| G.9 | V2 §7.7, §7.9 : nouveau chantier A/B et justificatif de faisabilité remis à la Disposition | C2-PS-WENN-EINS, C2-KONZEPT-RECHTE | en route | konzept_neu_ab_1221 déjà en prod ; justificatif à vérifier |
| G.10 | V2 §8 : jumeau inversé (« was müsste passieren, damit … »), fragilité, options qui expirent, 30 et 90 jours | C2-KONZEPT-OPTIMUM | en route | konzept_inverse_1221 déjà en prod |
| G.11 | V2 §9 : crise complète, trois plans comparés, épreuve de résistance, écran de décision | C2-SIM-KERN, C2-PS-WENN-EINS | en route | konzept_krise_1221 et _1640 déjà en prod |
| G.12 | V2 §11.3 : passation et retour du titulaire, résumé de ce qui reste ouvert | C2-PLAN-PROFILE | en route | |
| G.13 | V2 §12.2 : un seul dossier pour un incident et toutes ses suites | C2-PLAN-ABLAEUFE | en route | |
| G.14 | V2 §13.1 : horizons (jetzt, heute, Woche, Folgewochen) ; §13.4 prévision comparée au réel | C2-KONZEPT-OPTIMUM | en route | konzept_zeit_1221 déjà en prod |
| G.15 | V2 §14.3, §16.8 : relecture juste avant l'exécution ; nouvel accord si quelque chose a changé | C2-UEBERNEHMEN | en route | |
| G.16 | V2 §14.4 : une opération partielle se reprend sans refaire ce qui est fait | C2-UEBERNEHMEN, C2-LUECKEN-B | en route | |
| G.17 | V2 §15 : leçons avec résultats favorables et défavorables, rappelées au bon moment | C2-UEBERNEHMEN, C2-KONZEPT-RESTE | en route | konzept_lernen_1221 déjà en prod |

## Les neuf moteurs nommés par le Chef (22.12, ~09:15Z) : chacun doit être visible, jouable et suivi d'« Übernehmen » DANS la ville actuelle

État lu dans le code et les clés de la prod h90 ; pas encore vu marcher à l'écran.

| N° | Moteur | Fenêtre | État | Dans la ville h90 | Ce qui manque |
|---|---|---|---|---|---|
| M.1 | Simulation inversée | C2-KONZEPT-OPTIMUM | en route | oui, lieu « Der Zwilling » (konzept_inverse_1221) | accès simple depuis Wenn? et chaque point, « Übernehmen » |
| M.2 | Faisabilité globale | C2-SIM-KERN | en route | en partie : par Baustelle (machbarkeit_1221), A/B, équipe entière | toute l'entreprise d'un coup, logement + matériel + véhicules ensemble, remplaçants réels |
| M.3 | Propagation des conséquences | C2-PLAN-ABLAEUFE, C2-PLAN-MOTOR | en route | récits seulement ; v2/propagation (17 événements) n'est pas branché dans la ville | calcul en direct sur l'état réel, traits qui s'allument vers chaque profil touché |
| M.4 | Optimisation automatique | C2-KONZEPT-OPTIMUM | en route | plans classés dans la crise et l'inversé seulement | meilleure combinaison cherchée seule |
| M.5 | Résilience | C2-KONZEPT-OPTIMUM, C2-SIM-KERN | en route | oui, lieu « Der Zwilling » (Widerstandskraft) | points fragiles montrés sur la carte, remplaçants réels |
| M.6 | Prévision temporelle | C2-KONZEPT-OPTIMUM, C2-PLAN-STUNDE | en route | en partie : horizons et Zeitregler (konzept_zeit_1221) | prévision par gare, comparée au réel, 30 et 90 jours |
| M.7 | Jumeau économique | C2-PLAN-WIRTSCHAFT | en route | coûts des plans seulement (GF) | lieu propre : LV-Volumen, coûts, produits, Defizit par projet, prévu contre réel, effet en euros d'une décision |
| M.8 | Mémoire décisionnelle | C2-UEBERNEHMEN | en route | en partie : lieux Gedächtnis et Dossier (konzept_lernen, konzept_entscheidung) | décision → acte → effet mesuré → leçon, rappelée quand le cas revient |
| M.9 | Autopilote évolué | C2-PLAN-MOTOR | en route | réglage par domaine et niveau dans Einstellen (autopilot_netz_1217) | voir ce qu'il a fait et pourquoi, historique, montée de niveau proposée ; Geld et paie inchangés |

## Stand von heute (règle du Chef, ~09:25Z)

| N° | Exigence | Fenêtre | État | Preuve ou remarque |
|---|---|---|---|---|
| H.1 | Les 117 signaux d'aujourd'hui sur la carte, dans les intérieurs et dans « Wenn? » | C2-PLAN-QUELLEN, C2-SIM-KERN | en route | h90 : carte dessinée = 46 anciens codes ; intérieurs = 117 |
| H.2 | Les 700 Abläufe d'aujourd'hui, avec leur trajet | C2-PLAN-QUELLEN, C2-PLAN-ABLAEUFE | en route | h90 : catalogue 700 lu, dessin encore bâti sur 53 |
| H.3 | Modules, profils, fonctions, chaînes, app Mitarbeiter : comptés dans le code du jour | C2-PLAN-QUELLEN, C2-PLAN-PROFILE | en route | listes figées au 16.12 |
| H.4 | Uploads, documents, Belege, Fotos : chemins et états d'aujourd'hui, du téléphone au bureau, visibles dans les bâtiments | C2-PLAN-QUELLEN, INNEN-W1 à W3 | en route | relevé à faire |
| H.5 | Un contrôle automatique rougit si la ville est en retard sur l'app | C2-PLAN-QUELLEN | en route | |
