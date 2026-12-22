# Recette du Planspiel (C2-PLAN-ABNAHME) — état 22.12.2026 08:52Z

Référence : `docs/planspiel-1215/konzept/1-KONZEPT.md` §2 à §13 et INVENTAIRE-PLANSPIEL-1222.md (1 à 17).
**118 lignes : 0 fait, 106 en route, 12 manque.**

- **fait** : vu marcher par moi, avec de vrais clics dans l'app montée. Le nom du commit est en preuve.
- **en route** : une fenêtre du contrat en est chargée. Ce n'est pas une preuve d'avancement.
- **manque** : aucune fenêtre n'en est chargée dans CONTRAT-PLAN-1222.md. Je n'ai pas lu les consignes privées des fenêtres.
- « h90 » : ce que j'ai vu sur la prod h90 (5f2a75edf24), app montée, base inventée, clés de la prod du 22.12. 08:16Z.

Banc : branche `c2/plan-abnahme-1222`, `scripts/planspiel-abnahme-1222/bank.mjs`.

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
| 2C.3 | Un clic sur une Schicht allume maillons + profils + Abläufe + conditions ensemble (inv. 9) | **PERSONNE NOMMÉ** | manque | touche BILD, DINGE, PROFILE, ABLAEUFE ; aucun n'a l'ensemble |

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
| 4.4 | Zoom Schicht : couverte, confirmée, conditions, remplaçants possibles tout de suite | C2-PLAN-DINGE | en route | les remplaçants viennent de SIM-KERN |
| 4.5 | Axe organisation : Unternehmen → Abteilung → Funktion → Ablauf → Schritt → Aufgabe / Signal | **PERSONNE NOMMÉ** | manque | PROFILE a les fonctions, ABLAEUFE les étapes ; **Abteilung et la descente continue** ne sont à personne |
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
| 6.5 | Jouer un GESTE : toute ligne du catalogue sur un objet | **PERSONNE NOMMÉ** | manque | le contrat donne à SIM-KERN perturbations et signaux, pas les gestes |
| 6.6 | Jouer un RÉGLAGE : Soll, Frist (3 portées), règle de distribution, titulaire/Vertretung, niveau, et voir l'effet sur l'état présent | **PERSONNE NOMMÉ** | manque | h90 : Hebel gris « nicht gemessen » (inv. 12) |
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
| 7.11 | Apprendre : l'effet réel de chaque geste retenu est mesuré | **PERSONNE NOMMÉ** | manque | UEBERNEHMEN exécute ; personne ne mesure ensuite |
| 7.12 | « Frage an Josan » sur l'état présent ; exercice sur la copie de cette minute | **PERSONNE NOMMÉ** | manque |  |
| 7.13 | 6 gestes sur chaque point : Bande, Vorschau, tri, Warum?, Und wenn?, Faden | C2-PLANSPIEL-KONZEPT-ABDECKUNG | en route |  |

## §8

| N° | Exigence | Fenêtre | État | Preuve ou remarque |
|---|---|---|---|---|
| 8.1 | 7 organes avec leurs briques réelles | C2-PLAN-MOTOR | en route | h90 : 7 lieux `org.*` |
| 8.2 | 7 raccordements : plein ou pointillé, dit clairement | C2-PLAN-MOTOR | en route |  |
| 8.3 | n° 1 un seul état | C2-PLAN-STUNDE, C2-PLAN-QUELLEN | en route |  |
| 8.4 | n° 4 un seul simulateur (inv. 11) | C2-SIM-KERN, C2-PS-WENN-EINS | en route | h90 : 4 lieux |
| 8.5 | n° 5 une seule main | C2-UEBERNEHMEN | en route |  |
| 8.6 | Assistants visibles : Planungsassistent, LN-Prüfscore, Lohn-Prüfassistent (type d'anomalie seul) | **PERSONNE NOMMÉ** | manque | MOTOR a les organes ; les 3 assistants ne sont pas cités |

## §9

| N° | Exigence | Fenêtre | État | Preuve ou remarque |
|---|---|---|---|---|
| 9.1 | 73 modules rangés en 9 domaines, avec ce que le Zwilling y fait | C2-PLAN-PROFILE | en route |  |
| 9.2 | Lien en un clic dans les DEUX sens (module → Planspiel aussi) | **PERSONNE NOMMÉ** | manque | le retour depuis un écran de l'app est hors de `plan1222/` |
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
| 11.6 | Journal des décisions : dossier de décision et Verlauf, LISIBLE dans la ville | **PERSONNE NOMMÉ** | manque | UEBERNEHMEN écrit la trace ; l'endroit où on la lit n'est à personne |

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
| 13.4 | 73 modules, 53 Abläufe, 15 profils, 17 fonctions, 1535 lignes | C2-PLAN-PROFILE, C2-PLAN-ABLAEUFE | en route |  |
| 13.5 | Leitstand, Mein Zwilling, Regler, Lage, Cockpit et Josan lisent le même état | C2-PLAN-QUELLEN | en route | dépasse `plan1222/` : portée à confirmer |
| 13.6 | Le schéma change au moment où un fait arrive | **PERSONNE NOMMÉ** | manque | le pouls existe (jumeau live) ; personne n'est chargé d'y brancher la nouvelle scène |
| 13.7 | Lundi matin rejoué de bout en bout, sans écart | C2-SIM-KERN | en route | voir 6.12 |
| 13.8 | Allemand simple, cliquable, rapide | C2-PLAN-DESIGN, C2-PLAN-BILD, toutes | en route | h90 au banc : ville prête 0,8 s après le clic, lue 2,4 s (machine de banc) |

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
| I.9 | Clic Schicht : tout s'allume | **PERSONNE NOMMÉ** | manque | = 2C.3 |
| I.10 | Combinaisons, Frist, Nachweis expiré, logement, Neuer Auftrag dans « Wenn? » | C2-SIM-KERN, C2-PS-WENN-EINS | en route |  |
| I.11 | Une seule entrée de simulation | C2-PS-WENN-EINS | en route | = 8.4 |
| I.12 | Plus de « wird hier nicht durchgespielt » ni Hebel gris | C2-PS-WENN-EINS | en route | dépend de 6.6 |
| I.13 | Les Szenarien recalculent la vraie semaine | C2-SIM-KERN | en route |  |
| I.14 | Prognose gegen Ist sur la vraie semaine | **PERSONNE NOMMÉ** | manque | OPTIMUM prévoit ; personne ne confronte au réel |
| I.15a | Alertes LV d'une même cause ; 4 dates d'un fait | C2-KONZEPT-RESTE, C2-NICHT-GELESEN (P6b) | en route | P6b PRÊT 08:40Z, pas essayé ici |
| I.15b | Droits par chantier, journal des lectures, chantier simulé → projet, site masqué | C2-KONZEPT-RECHTE | en route |  |
| I.15c | Stand du Los, Art des Auftrags, Vertragspriorität | C2-PS-KONZEPT-ENTSCHEIDUNG-2 | en route |  |
| I.15d | Prévoir, détecter, optimiser | C2-KONZEPT-OPTIMUM | en route | = 7.4, 7.5, 7.8 |
| I.16 | Points incertains 3.3, 3.4, 4.1, 5.4, 7.8, 15.2 | C2-KONZEPT-RESTE | en route |  |
| I.17 | Onglet qui recouvre la barre ; noms hors écran sur téléphone | C2-PLAN-BILD, C2-PLAN-DESIGN | en route | h90, vu à 1440 : le bouton « Mein Zwilling / Planspiel » recouvre la barre et coupe l'heure du stand ; « Seit deinem letzten Blick » recouvre la ville |
