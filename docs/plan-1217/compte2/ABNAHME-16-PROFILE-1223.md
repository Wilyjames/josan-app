# Abnahme « Wer darf was im Planspiel » · 16 profils (C2-PLAN-ABNAHME, 23.12.2026)

Contrat : `RECHTE-PLANSPIEL-1223.md`. Ce fichier est la grille. Colonne « avant » : mesurée aujourd'hui. Colonne « après » : vide tant que je ne l'ai pas vue marcher.

## 1. Lire tout, comme la Geschäftsführung
Mesure : même monde inventé, même page ; 4 vues, 9 moteurs, 122 maisons = 135 endroits ; part des lignes de la direction que le profil lit aussi. Script `profile16.mjs` (branche c2/direkt-abnahme-1223). Code : c2/profile13-1223 réuni avec c2/stufe4-1223, clé `planspiel:fassung_alle_profile_1223` allumée.
But de l'étape 2 : 100 % (hors l'heure et « mon » rôle), 0 « nicht sichtbar », 0 « ••• ».

| Profil | Page ouverte | Lignes lues, avant | Endroits sous 90 % | « nicht sichtbar » | Cas propres / tous | Erreurs | Après |
|---|---|---|---|---|---|---|---|
| Geschäftsführung | oui | 100 % (la mesure) | 0 | 0 | 19 / 19 | 0 | |
| Administrator | oui | 94,4 % (*) | 17 | 0 | 19 / 19 | 0 | |
| Einsatzleitung | oui | 80,3 % | 50 | 47 | 11 / 13 | 0 | |
| QM | oui | 80,2 % | 54 | 28 | 3 / 18 | 2 refus | |
| Teamleiter | oui | 76,1 % | 58 | 29 | 3 / 15 | 0 | |
| Verwaltung | oui | 73,8 % | 74 | 46 | 5 / 10 | 0 | |
| Fahrgemeinschaft | oui | 73,0 % | 71 | 24 | 3 / 8 | 0 | |
| Fuhrpark | oui | 72,4 % | 74 | 24 | 4 / 8 | 0 | |
| Statistiker | oui | 70,5 % | 82 | 21 | 2 / 7 | 0 | |
| Lohnbuchhaltung | oui | 70,4 % | 75 | 29 | 0 / 9 | 0 | |
| Projektmanager | oui | 69,7 % | 78 | 17 | 2 / 7 | 0 | |
| Unterkunft | oui | 69,7 % | 73 | 24 | 0 / 6 | 0 | |
| LN-Management | oui | 69,5 % | 84 | 28 | 8 / 9 | 0 | |
| Materialwirtschaft | oui | 69,1 % | 81 | 28 | 2 / 7 | 0 | |
| Kraftstoff | oui | 69,8 % | 80 | 28 | 4 / 10 | 0 | |
| Mitarbeiter | non, voulu | | | | | | |

(*) Une partie vient de la mesure : la direction avait un cas ouvert, l'Administrator la vue d'ensemble. À refaire à l'étape 2 avec le même départ.

**Le plus grave : ce n'est pas seulement « moins », c'est une autre vérité.** La direction lit « Die ganze Woche hält: 112,5 Std. sind offen », l'Einsatzleitung « 67,5 Std. ». L'écart (45 Std.) touche les Schichten de la Baustelle où un Nachweis est abgelaufen ; ce cas manque chez l'Einsatzleitung, qui ne lit pas les Nachweise. C'est la cause la plus probable, pas encore prouvée. Le même moteur donne donc deux réponses.

Ce que les profils ne lisent pas aujourd'hui (à ouvrir à l'étape 2) :
- les 13 : Steuerpult der Abläufe, Modelle der Abläufe, Stufe je Signal, Regler, Eskalation, Verteilung je Profil, Verlauf des Zwillings, Verlauf der Vernetzung ;
- 12 : Automatisch gestartete Abläufe, Mail-Einstellungen der LN ; 11 : Verlauf ; 10 : Probleme der Unterkunft ; 6 : Ist-Zeiten, Kraftstoff ;
- tous sauf la direction : Beträge ; selon le profil : Nachweise und Dokumente der Mitarbeiter, Rechnungsausgang, Kosten und Ergebnis der Baustellen, Tankanfragen, Bestätigungen, Anträge.
Reste fermé pour tous : paie d'une personne, pièces médicales, motifs privés.

## 2. Régler : ce que le SERVEUR laisse passer, avant
Script `rechte-server.mjs` : chaque fonction de réglage appelée par chacun des 16 comptes, dans une écriture toujours annulée. But : Soll, Abläufe et Motoren = Administrator seul.

| Fonction du serveur | Passe aujourd'hui | Doit passer | Après |
|---|---|---|---|
| zwilling_ablauf_stufe_setzen, zwilling_kette_stufe_setzen, zwilling_stufe5_setzen, zwilling_schutz_regler_setzen, zwilling_autonomie_setzen, zwilling_bereich_stopp_setzen | **Geschäftsführung seule ; l'Administrator est refusé** | Administrator seul | |
| netz_frist_mindest_zurueck, netz_vorgang_eindeutig_zurueck | Geschäftsführung seule ; Administrator refusé | Administrator seul | |
| netz_motor_einstellungen_setzen, netz_motor_stufe_setzen, netz_pause_fragt_setzen, netz_steuerung_zurueck, netz_stufe3_vorschlag_uebernehmen | Administrator et Geschäftsführung | Administrator seul | |
| netz_eskalation_zurueck, netz_funktion_last_zurueck, netz_reglage_zurueck, netz_schritt_steuerung_zurueck, netz_signal_*_zurueck (3), netz_verantwortung_zurueck, netz_verteilung_* (2), netz_profil_verteilung_* (2) | Administrator et Geschäftsführung | Administrator seul (Abläufe) | |
| zwilling_soll_setzen, zwilling_leitstand_soll_setzen, zwilling_profilziel_soll_setzen, zwilling_regler_soll_setzen | Administrator et Geschäftsführung | Administrator seul | |
| zwilling_selbststaendigkeit_setzen, zwilling_katalog_setzen, zwilling_frist_setzen, zwilling_vertretung_setzen, zwilling_profil_traeger_setzen, zwilling_szenario_uebernehmen | Administrator et Geschäftsführung | à classer par C2-ROLLEN16 : « tief » ou « einstellen » | |
| zwilling_szenario_speichern, zwilling_entscheidung_speichern, zwilling_entscheidung_zweiter_setzen, zwilling_messung_*_setzen (2) | les 15 profils du bureau | celui qui a `planspiel.simulieren` pour les deux premières ; à classer | |

Aucun réglage n'est ouvert aujourd'hui à un profil du bureau hors direction ; le Mitarbeiter n'en passe aucun. Limite : une fonction dont le nom n'a pas la forme « …_setzen / _speichern / _uebernehmen / _zurueck » n'est pas dans cette liste ; C2-ROLLEN16 donne la liste complète, je la rejoue.

## 3. Les gestes, profil par profil (étape 2)
| Geste | Administrator | Geschäftsführung | Einsatzleitung | 12 autres | Preuve demandée |
|---|---|---|---|---|---|
| Simuler, tout essayer | oui | oui | oui | non, phrase | page et 0 écriture |
| Übernehmen | oui | oui | oui | non, phrase | page, app, serveur |
| Répondre à une proposition | oui | oui | oui | non, phrase | page, app, serveur |
| Einstellen (simple) | oui | oui | oui | non, sauf si l'Administrator l'ouvre | ouvrir pour un profil, voir l'effet sans recharger, reprendre |
| Soll, Abläufe, Motoren | oui | **non** | non | non | refus du serveur, pas seulement un bouton caché |
| « Wer darf was? » | oui | non | non | non | 15 lignes, 3 interrupteurs, trace, Rückgängig |

Un bouton fermé porte « Nur ansehen. Freigeben kann der Administrator. ». Un bouton qui ne fait rien et ne dit rien est rouge.
Attention : `planspiel.simulieren` ne donne pas le droit du geste dans l'app. Une Einsatzleitung qui clique « Übernehmen » sur une absence doit lire pourquoi c'est refusé, pas « gespeichert ».

## 4. h96l (a265c4b333c) : boutons morts et gestes sans droit, étape 1
App montée, monde inventé, 1440. Chaque bouton visible des vues, des moteurs, de l'Autopilot, de trois cas et de plusieurs maisons est pressé une fois (`knoepfe16.mjs`). Le saut vers un autre écran de l'app est noté, pas suivi. La liste n'est pas finie : une ligne n'apparaît ici que lorsque je l'ai vue.

| Profil | Boutons pressés | Morts | Erreurs | Geste envoyé à l'app |
|---|---|---|---|---|
| LN-Management | 604 | 0 | 0 | aucun ; « Nur ansehen. Freigeben kann der Administrator. » |
| Verwaltung | 261 | 0 | 0 | aucun |
| QM | 273 | 0 | 0 | aucun |
| Projektmanager | 267 | 0 | 0 | aucun |
| Fuhrpark | 257 | 0 | 0 | aucun |
| Fahrgemeinschaft | 249 | 0 | 0 | aucun |
| Kraftstoff | 260 | 0 | 0 | aucun |
| Lohnbuchhaltung | 236 | 0 | 0 | aucun |
| Materialwirtschaft | 252 | 0 | 0 | aucun |
| Administrator | 309 | 0 | 0 | gestes permis, pas exécutés |
| Einsatzleitung | 307 | 0 | 0 | peut simuler et ouvrir « Diese Schritte übernehmen » : voulu |

« Morts » ne compte pas l'onglet ou le choix déjà actif. Pas encore vu : Teamleiter, Unterkunft, Statistiker, 390, et le refus du serveur quand le bouton est contourné.

## 5. Étape 2 : les gardes du serveur, APRÈS (c2/rollen16-1223 @ f556a5bd645, clé `planspiel:rechte_1223` allumée)
Même script, 44 fonctions d'avant plus la nouvelle `planspiel_freigabe_setzen`, 16 comptes.
- **Soll, Abläufe, Motoren : Administrator seul, sauf une.** Les 8 fonctions qui le refusaient l'acceptent ; la Geschäftsführung y est refusée avec « Soll, Abläufe und Motoren stellt nur der Administrator ein. ».
- **Rouge : `netz_pause_fragt_setzen`** passe encore pour la Geschäftsführung, avec l'ancienne phrase « den Netz-Motor steuert die Geschäftsführung ». C'est un réglage du moteur.
- `planspiel_freigabe_setzen` : Administrator seul. Juste.
- Simuler (szenario speichern, uebernehmen) et réglages simples (frist, katalog, vertretung, profil_traeger) : Administrator, Geschäftsführung, Einsatzleitung. Juste.
- `zwilling_bereich_stopp_setzen` : Administrator et Geschäftsführung, décision de COORD2 ; la phrase du refus ne nomme que la Geschäftsführung.
- `zwilling_f2b_zurueck` : « ALLE » dans le premier relevé était une erreur de mon script : la fonction répond par un refus (42501) au lieu de lever une erreur.
Pas encore vu : l'écran « Wer darf was? », l'effet chez la personne sans recharger, la trace, Rückgängig, la clé éteinte.

---
# Suite, 17:40 : les quatre droits, c2/rollen16-1223 48027e975cd (clé planspiel:rechte_1223 allumée)
**BON.** App et base d'essai, données inventées.

| Point | Vu |
|---|---|
| Serveur, 47 fonctions × 16 comptes | Soll, Abläufe, Motoren, Selbstständigkeit, Schutz, Stufe 5 : Administrator seul |
| Arrêter un Bereich | Geschäftsführung et Administrator |
| Pause du réseau (`netz_pause_fragt_setzen`) | Administrator seul ; décision à confirmer par COORD2 |
| Fristen, Katalog, Träger, Vertretung, Szenarien | Administrator, Geschäftsführung, Einsatzleitung |
| Écran « Planspiel: Wer darf was? » | 16 lignes, trois interrupteurs, « Tiefe Einstellungen: Nur Administrator » ; 1440 et 390 propres |
| Effet chez la personne | le Fuhrpark, page ouverte, reçoit « Simulieren » sans recharger ; trace et « Rückgängig » marchent |
| Fermé aux autres | Geschäftsführung, Einsatzleitung et Fuhrpark arrivent sur « Lage » |

À remesurer : l'effet a mis 9 s, puis 27 s, sur une machine chargée. Pas vu : la clé éteinte ; ce que le Fuhrpark peut réellement faire avec le droit.

# Boutons de h97c 3fa9753750d
Geschäftsführung 1440 : 934 boutons, 0 mort, 0 erreur. Les autres suivent.

# Störungen, c2/stufe4-1223
191f17300cb : BON (Gespräch, Notfall), 9 cas sur 9. 067276bab9a : 28 sur 29, pas encore bon ; un Notfall jamais lu se ferme si le bureau écrit autre chose à la personne.
