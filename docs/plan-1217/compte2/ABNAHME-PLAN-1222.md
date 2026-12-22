# Recette du Planspiel (C2-PLAN-ABNAHME) — état 22.12. 10:17Z

Référence : `docs/planspiel-1215/konzept/1-KONZEPT.md` §2 à §13 et INVENTAIRE-PLANSPIEL-1222.md (1 à 17).
Chaque exigence se vérifie dans le Planspiel ACTUEL amélioré : la refonte est annulée (règle du Chef, 09:02Z).

**130 lignes : 0 fait, 130 en route, 0 manque.**

- **fait** : vu marcher par moi, avec de vrais clics dans l'app montée. Le nom du commit est en preuve.
- **en route** : une fenêtre du contrat en est chargée. Ce n'est pas une preuve d'avancement.
- **manque** : aucune fenêtre n'en est chargée dans CONTRAT-PLAN-1222.md. Les 12 lignes sans fenêtre de 08:47Z ont été attribuées par COORD2 à 08:49Z.
- « h90 » : ce que j'ai vu sur la prod h90 (5f2a75edf24), app montée, base inventée, clés de la prod du 22.12. 08:16Z.

Banc : branche `c2/plan-abnahme-1222`, `scripts/planspiel-abnahme-1222/` : `bank.mjs` (app montée, vrais clics), `woche.mjs` (semaine complète inventée), `recette.mjs` (§13), `bestand.mjs` (rien n'a disparu).

## Règle du Chef, 09:02Z : la ville reste

| N° | Exigence | Fenêtre | État | Preuve ou remarque |
|---|---|---|---|---|
| V.1 | Aucun lieu, aucune fonction, aucun onglet, aucun bouton d'aujourd'hui n'a disparu | toutes ; ABNAHME contrôle | en route | relevé de référence h90 fait : 57 lieux avec leur fiche, 55 visibles, 6 onglets, 15 boutons de barre, pour chefin et einsatzleiter. h90 contre h90 : rien ne manque (avant ajout du contrôle de visibilité). Contre-épreuve : la scène arrêtée 37a1f45a5a7 est refusée, 55 lieux sur 55 ne se voient plus ; clé allumée, GF : rien ne manque avec MOTOR ffad156cd5, ABLAEUFE 1a4008fe88 et QUELLEN P1 2e51c1eb809. DESIGN P3 135fb3aae25 : lieux et boutons tous là. Autres branches et profils à faire ; **réunion h94 5b3d0dc48a1, GF 1440 : rien n'a disparu.** 57 lieux de h90 présents (65 maintenant) ; 448 écarts au premier passage, 20 une fois « Alle bisherigen Angaben zu diesem Ort » ouvert ; les 20 sont des libellés changés ou des contenus redessinés, ou retrouvés à la main (Beweisstufen), sauf « Sakra » (6 écarts), pas rouvert. Einsatzleitung et 13 autres profils à faire ; h94 : Einsatzleitung et Fuhrpark comparés @ 4bfcb923f78. **Une vraie perte : « Sakra »** n'a plus « Was ist das? », « Was passiert hier? », « Was wäre, wenn? » (revu @ 405f0ba69ec) ; envoyé à INNEN-W1. Les réglages sont repliés sous « Alle Einstellungen, nach Ort ». Une liste « Szenarien » chez « Mitarbeiter » (Fuhrpark) reste à recroiser |
| V.2 | La ville est l'écran principal ; le Regelkreis se lit dedans | C2-PLAN-BILD, C2-PLAN-MOTOR | en route | h90 : la chaîne est dessinée en 7 gares ; Soll, Σ, Regler ne se lisent pas |
| V.3 | Pas de nouvelle scène, pas de schéma à la place de la ville | C2-PLAN-BILD | en route |  |
| V.4 | Chaque profil a son jumeau adapté ; on comprend vite et on peut décider une Maßnahme | C2-PLAN-PROFILE, C2-PLANSPIEL-KONZEPT-ABDECKUNG | en route | ordre du Chef de 08:57Z ; **h94 4bfcb923f78, vu** : les 15 profils du bureau ouvrent leur propre Regelkreis (moitié à 1440, moitié à 390), 0 erreur. Reste : faux vert chez Unterkunft, écart sans geste chez Fahrgemeinschaft et Administrator |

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
| 4.4 | Zoom Schicht : couverte, confirmée, conditions, remplaçants possibles tout de suite | C2-PLAN-DINGE | en route | h90, vu : `zwilling_ersatz_offene` rend 0 option (`zelle_unbekannt`) pour une Schicht sans personne ; signalé à SIM-KERN ; DINGE @ 14f6f205bc9, vu : la Schicht rouge dit quoi, combien et chez qui, 1440 et 390 ; remplaçants pas dedans. SIM-KERN @ 20c3c5ac1c, vu : remplaçant nommé avec la personne remplacée |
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
| 6.12 | Lundi matin 05:40 → 05:52 sur l'état présent (inv. 13) | C2-SIM-KERN, C2-PS-WENN-EINS | en route | h90 : récit de 6 pas ; WENN-EINS P4 @ af8acf4110b, vu à 1440 et 390 : les 6 pas marchent, mais dans un monde d'exercice fixe, sans LN ni trajet. **Le concept demande l'état présent et ces deux impacts** |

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
| 12.2 | Une simulation n'écrit rien | toutes ; ABNAHME contrôle | en route | vu sur la partie 9 de la crise @ d9cac75dbb : aucune écriture métier pendant le jeu ; les autres simulations restent à voir |
| 12.3 | Lexoffice jamais automatique | C2-UEBERNEHMEN | en route |  |
| 12.4 | Droits existants, trace dans le Verlauf | C2-UEBERNEHMEN | en route | h94 405f0ba69ec, vu : le geste écrit au Verlauf (schicht_bestaetigt, planspiel_geste, planspiel_geste_zurueck) ; auteur faux sur « schicht_offen » |
| 12.5 | « nicht gelesen », jamais 0 ; plan, constat et pièce distincts | toutes ; C2-PLAN-QUELLEN | partie QUELLEN PRÊT (à voir par ABNAHME) | c2/plan-innen-grund-1222 @2e6d63874a, clé fix:planspiel_innen_grund_1222 |

## §13

| N° | Exigence | Fenêtre | État | Preuve ou remarque |
|---|---|---|---|---|
| 13.1 | Chaque chiffre : source et heure ; « nicht gelesen » ; « geschätzt » | C2-PLAN-STUNDE, C2-PLAN-QUELLEN | en route | c2/plan-innen-grund-1222 @2e6d63874a : motif et heure par donnée dans les bâtiments ; « geschätzt » reste à STUNDE |
| 13.2 | Additions exactes sur les deux axes | C2-PLAN-STUNDE | en route | voir 4.6, 4.7 |
| 13.3 | Chaque point rouge ou orange : cause, responsable, options, bouton ; sinon pas affiché | C2-PLANSPIEL-KONZEPT-ABDECKUNG | en route |  |
| 13.4 | 73 modules, 53 Abläufe, 15 profils, 17 fonctions, 1535 lignes | C2-PLAN-PROFILE, C2-PLAN-ABLAEUFE | en route | h90 à 1440, noms trouvés dans l'écran d'ensemble : modules 36 / 72, Abläufe 0 / 53, profils 14 / 15 ; 1535 lignes lues. La liste de h90 compte 72 modules ; PROFILE c0860a05f07 en annonce 73, 9 domaines, 1.535 lignes ; les 17 fonctions pas comptées |
| 13.5 | Leitstand, Mein Zwilling, Regler, Lage, Cockpit et Josan lisent le même état | C2-PLAN-QUELLEN | en route | **h90, vu : rouge.** Même semaine, « Beauftragt » = 82,5 Std. au Planspiel, 180 Std. à la Tagesübersicht, 532,5 Std. à la Zwilling-Steuerung (qui y ajoute la semaine passée) ; signalé à STUNDE ; 22.12 : Planspiel = Lage pour la même semaine ; Zwilling-Steuerung = semaine passée + en cours, écrit à côté du chiffre (banc gleicher-wert.test.js, données inventées). Tagesübersicht : ce n'est pas « Beauftragt » mais « Netto-h Woche (zählend) », le plan de la semaine entière, jours à venir compris (lu dans le code). Reste à décider : une seule période pour « Beauftragt » ; **h94 et clés éteintes, vu : rouge.** « Bestätigt » = 75 ou 82,5 Std. selon l'ouverture, même semaine, même profil ; envoyé à QUELLEN et STUNDE avec `oeffnen.mjs` |
| 13.6 | Le schéma change au moment où un fait arrive | C2-PLAN-STUNDE, C2-PLAN-BILD | en route | attribué 08:49Z (T4) ; le pouls existe |
| 13.7 | Lundi matin rejoué de bout en bout, sans écart | C2-SIM-KERN | en route | voir 6.12 |
| 13.8 | Allemand simple, cliquable, rapide | C2-PLAN-DESIGN, C2-PLAN-BILD, toutes | en route | h90 au banc avec la semaine complète, deux sessions ensemble : ville prête 4,3 s (1440) et 6,2 s (390), lue 6,6 s et 11,8 s. Seule et base presque vide : 0,8 s et 2,4 s ; h94 : ville prête 4,0 s et lue 5,5 s à 1440 ; 9,5 s et 12,8 s à 390 (deux sessions ensemble) |

## Réglages (ordre du Chef, 08:56Z)

| N° | Exigence | Fenêtre | État | Preuve ou remarque |
|---|---|---|---|---|
| R.1 | On part d'un but en mots simples, jamais d'un paramètre | C2-PLAN-EINSTELLEN | en route | **h94 4bfcb923f78, vu, 15 profils** : « Was willst du verbessern? » en buts simples avec les heures manquantes. Reste : « Unterkunft erreicht » alors qu'un lit manque |
| R.2 | Le meilleur réglage est déjà rempli ; un seul bouton suffit | C2-PLAN-EINSTELLEN, C2-PLAN-REGLER | en route |  |
| R.3 | L'effet se lit en heures et en phrases avant de valider | C2-PLAN-REGLER, C2-PLAN-EINSTELLEN | en route | h90 : Hebel « nicht gemessen » |
| R.4 | 3 réglages au plus par profil, le reste derrière « Mehr » | C2-PLAN-EINSTELLEN | en route |  |
| R.5 | Aucun mot technique ; un niveau dit son sens | C2-PLAN-EINSTELLEN | en route |  |
| R.6 | Chaque objet et chaque résultat de simulation porte ses réglages, sur place | C2-PLAN-EINSTELLEN, C2-PS-WENN-EINS | en route |  |
| R.7 | « Übernehmen » et « Rückgängig », avec quoi, qui et quand | C2-PLAN-EINSTELLEN, C2-UEBERNEHMEN | en route | **h94 405f0ba69ec, vu de bout en bout** (Einsatzleitung, 1440, « Schicht bestätigen ») : origine et motif demandés, contrôle avant d'écrire, enregistré, puis « Alles ist zurückgenommen ». Reste : date affichée fausse d'un jour ; annulation inscrite au nom de l'employée ; les autres gestes pas essayés |
| R.8 | TOUS les réglages du concept (V1 §4, §14, §15 ; V2 §10.6, §14.6), droits existants | C2-PLAN-REGLER | en route | la liste complète sera contrôlée ligne à ligne |

## Inventaire

| N° | Exigence | Fenêtre | État | Preuve ou remarque |
|---|---|---|---|---|
| I.1 | Un dessin propre à chaque sorte d'objet | INTERIEURS-3 / INNEN-W1 à W3 | en route |  |
| I.2 | Plus de « Kat · 11 », « Ki · 1 », « Quartier · 1 », « Stoer · 12 » | INTERIEURS-3 / INNEN-W1 à W3 | en route | h90, vu : « Ev · 8 », « Quartier · 1 », « Stoer · 12 » dans Störungen |
| I.3 | Fiche complète : cause, responsable, délai, heures, conditions, historique | INTERIEURS-3 / INNEN-W1 à W3 | en route |  |
| I.4 | Gestes selon l'ÉTAT | INTERIEURS-3 / INNEN-W1 à W3 | en route |  |
| I.5 | Sources : Einweisungen, état live du Zwilling, coûts et Defizit | C2-PLAN-QUELLEN, INTERIEURS-3 / INNEN-W1 à W3 | en route | QUELLEN : Live-Zustand du Zwilling branché, c2/plan-innen-live-1222 @3bb1b44178 ; Einweisungen dites « noch nicht in der App » ; coûts et Defizit non traités |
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
| I.17 | Onglet qui recouvre la barre ; noms hors écran sur téléphone | C2-PLAN-BILD, C2-PLAN-DESIGN | en route | h90, vu à 1440 : le bouton « Mein Zwilling / Planspiel » recouvre la barre et coupe l'heure du stand ; « Seit deinem letzten Blick » recouvre la ville. À 390 : 6 noms hors écran, 18 recouvrements ; un intérieur s'ouvre avec son titre 216 px au-dessus de l'écran ; DESIGN @ 50f664bf3ff, vu à 390 : barre entière, heure lisible, 3 noms hors écran et 1 recouvrement au lieu de 6 et 18 |

## Essais des branches PRÊT (app montée, semaine inventée)

Un essai ne vaut pas « fait » : il reste un défaut ouvert, ou des profils et largeurs non essayés.

| Branche | Commit | Vu marcher | Reste |
|---|---|---|---|
| QUELLEN P1 | 2e51c1eb809 | les lectures en panne reviennent | `einstellenStamm` ne revient pas |
| SIM-KERN | 20c3c5ac1c | les 4 remarques levées | véhicule et autres profils pas essayés |
| STUNDE | 6ab1a71ff40 | sommes exactes, égales aux valeurs posées | conditions à « 0 » faux ; Ziel d'une semaine contre Ist de deux jours. Essayé avec une porte modifiée dans mon arbre |
| PROFILE P3 | 0f3fcb86509 | un Regelkreis par profil, objets nommés, « nicht ganz gemessen » (GF, Fuhrpark, Einsatzleitung) ; sur P1+P2 : 73 modules annoncés, 1.535 lignes, Vertretung exacte | **faux vert chez le Fuhrpark** : TÜV expiré non vu, alors que l'Einsatzleitung lit 22,5 Std. blockiert ; « Rechnung fehlt » pour des Schichten à venir |
| QUELLEN innen-grund | 2e6d63874a | pendant une panne : « nicht gelesen » avec motif, au lieu de « 0 Einträge » | gare 5 : Belege sans motif |
| MOTOR P2 | 2572f22614 | un Arbeitsunfall s'affiche au-dessus de la ville, GF seule | seulement si le Verlauf est lu en « tables » ; valeur en prod à confirmer. À 390 la page s'ouvre plus bas que l'alarme (app ou outil : à vérifier) |
| ABLAEUFE P1–P4 | 1a4008fe88 | 4 comptes, 8 Vorgänge, 53 Abläufe, 10 Ketten | « Wartet auf dich 0 » à côté de « 15 warten auf Ja » |
| DINGE P1 | 14f6f205bc9 | semaine des objets, liens allumés sur la carte, conflit de lits trouvé | 450 et 435 Std. sur le même panneau ; ne contient pas ABLAEUFE 1a4008fe88 |
| WENN-EINS P2 | 4a4cf85b03a | événements combinés, options côte à côte, propagation dans la ville | **recommande d'annuler 72 Std. chez le client** à heures égales ; 390 pas essayé |
| WENN-EINS P4 | af8acf4110b | 05:40 → 05:52 en 6 pas | monde d'exercice, pas l'état présent ; LN et trajet absents |
| DESIGN P2, P3 | 50f664bf3ff, 135fb3aae25 | P2 : téléphone lisible, vitesse inchangée ; P3 : les 57 lieux et les 15 boutons de la barre sont là | P2 : lieux trop petits pour le doigt à 390 ; P3 : un titre de l'Überblick à retrouver |
| KONZEPT finanzende | d9cac75dbb | marche | textes ; correction 18af337ee7c pas essayée |
| KONZEPT-RESTE P6b | 052ca90d2f9 | marche | aucun taux mesuré vu |

REGLER : sans écran, attend EINSTELLEN. Correction de mon banc à e1ea47a146c : avant, les Führerscheine étaient mal posés et toute la semaine sortait « kein Fahrer ».

## Réunion h94 @ 5b3d0dc48a1 (22.12. 10:40Z, GF, 1440 et 390, 12 clés allumées)

**Verdict : ne pas allumer, image pas prête pour le Chef.**

| Point | Résultat | Fenêtre |
|---|---|---|
| Ouverture, 6 questions, erreurs de page | tient, 0 erreur | |
| Rien n'a disparu (GF) | tient, « Sakra » à rouvrir | ABNAHME |
| Intérieurs dessinés (6 ouverts : Sinne, Umsetzung, Material, LN, Regler, Einsatzleitung) | pièces, chemin, objets réels, blocage à la porte | INNEN |
| Même chiffre à chaque ouverture | **en route** : `fix:lesung_vollstaendig_1222` (AUS) ; banc `scripts/c2-lesung/reihenfolge.mjs`, 75 dans tous les ordres essayés, 1440 et 390 | QUELLEN, STUNDE |
| Fuhrpark et TÜV expiré | **corrigé, vu** @ 4bfcb923f78 ; même faux vert chez Unterkunft | PROFILE |
| Pièces « Stand nicht gelesen » : 5 sur 9 (bâtiment du Zwilling), 5 sur 6 (Umsetzung) | **rouge** | INNEN |
| « in der Produktion nicht gelesen », « hinter 3 Schaltern der App » | **corrigé, vu** @ 4bfcb923f78 sur la vue de départ | EINSTELLEN |
| 450 et 435 Std. sur le même panneau | **rouge** | DINGE |
| Arrivée sur « Mein Platz » ouvert, qui couvre la ville | tranché par COORD2 : ville d'abord ; encore ouvert @ 4bfcb923f78 | PROFILE |
