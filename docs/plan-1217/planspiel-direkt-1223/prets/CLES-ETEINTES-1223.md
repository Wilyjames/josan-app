# Clés éteintes en production, code déjà là (K7, 23.12.2026, 22:58)

**Lu** : la carte de la production de 21:49 (`registre/stand-prod.json`) et le code en production, 24503a60c15. **102 clés** ; trois sont allumées depuis (21:58 : `planspiel:josan_antwort_1223`, `planspiel:fassung_projekt_1223`, `planspiel:ville_prognose_1222`). Toutes les migrations dont ces clés ont besoin sont posées.
Une clé allumée par COORD2 après 21:58 peut encore figurer ici.

## 0 a. Ce qui reste éteint, et pourquoi (K7, 24.12., 01:06)
Clés : dernière carte de la production, lue à 00:24 ; COORD2 n'en a pas publié de plus neuve. App en production : a969fa5e268 (00:39). Tête suivante : 7b6a26c8463 (COORD4, 01:06). Allumées de mes listes : 35 sur 36, paie et congés 11 sur 11. Les autres :

**1. À allumer maintenant, le code est en production (COORD2 : une par une, après son module)**
| Clé | Pourquoi l'allumer, ou ce qu'elle attend |
|---|---|
| `fix:ersatz_echte_personen_1222` | sans elle, « Jemand fällt aus » répond « kein Ersatz » pour chaque absence ; aucune raison écrite de l'éteindre |
| `projekte:plan_ab_morgen_1223` | « Ab morgen geplant » sous les chiffres du projet ; ABNAHME-2 : allumer |
| `projekte:nachtrag_spur_1223` | motif d'annulation et dernière correction d'un Nachtrag ; ABNAHME-2 : allumer |
| `baustelle:karte_1223` | carte de la Baustelle, vue à l'écran par A1 |
| les 14 de la liste D | aucun écran ne change |

**2. Avec la tête 7b6a26c8463**
| Clé | Pourquoi pas avant |
|---|---|
| `personal:lage_zuerst_1223` | RECETTE : BON avec cette tête |
| `durchfuehrung:lage_zuerst_1223` | RECETTE : BON avec cette tête |
| `zeiterfassung:lage_zuerst_1223` | RECETTE : BON avec cette tête |
| `qm:lage_zuerst_1223` | RECETTE : BON avec cette tête |
| `tagesbericht:lage_zuerst_1223` | carte mise en bas ; RECETTE la joue |
| `arbeitsunfall:lage_zuerst_1223` | carte mise en bas ; RECETTE la joue |
| `ln:lage_zuerst_1223` | carte mise en bas ; RECETTE la joue |
| `controlling:info_standard_1223` | carte mise en bas ; RECETTE la joue |
| `projekte:info_standard_1223` | carte mise en bas ; RECETTE la joue |
| `ressourcen:info_1223` | carte mise en bas ; RECETTE la joue |
| `planspiel:neuer_auftrag_1223` | neuve dans cette tête : « Neuer Auftrag » devient un cas dans la ville ; je n'ai pas trouvé de recette à l'écran |

**3. Attendent une correction ou une autre tête**
| Clé | Ce qui manque |
|---|---|
| `zwilling:rechte_geliehen_1223` | son code est dans la tête B, pas dans 7b6a26c8463 |
| `zwilling:lohn_kette_1223` | corrigée, BON de RECETTE ; part avec la tête d'après 7b6a26c8463 |
| `vernetzung:wirkung_lohn_1217` | Z4 la joue |
| `lohn:vertrag_anteilig_1223` | A6 l'a jouée pour janvier 2027 : le montant du mois change ; à allumer avant la clôture de janvier, jamais sur un mois fermé (COORD4) |
| `lohn:vorschuss_neue_faelligkeit_1223` | A6 la joue |
| `dateien:zeiger_1223` | la sauvegarde de nuit ne prend pas encore ces fichiers (SRV2) |
| `sicherung:ohne_dateien_1223` | enlève les fichiers des photos de la base ; après une nuit de sauvegarde vérifiée |

**4. Attendent un mot du Chef**
| Clé | Sa question |
|---|---|
| `zwilling:ja_nur_zustaendige_1223` | change un droit : qui peut dire Ja ou Nein |
| `fix:rollen_recht_1219` | change un droit : qui voit les montants des projets |
| `rechte:gesundheit_lesen_katalog_1122` | touche le droit de lire les données de santé |
| `plan:treffpunkt_nur_uk_kraft` | retire à l'Einsatzleitung le Treffpunkt ; pas prête |
| `zwilling:entscheidungen_einsatzleitung_1223` | ajoute une entrée au menu |
| `unterkunft:nachfassen_nach_recht_1223` | cache un bouton à qui ne peut que lire |
| `koordination:wiederkehr_melden_1223` | fait naître des tâches |
| `planspiel:rechte_pult_1223` | réglages de la ville selon le droit ; code pas encore réuni |
| `planspiel:personalkosten_summe_1223` | montre une somme de coûts hors direction ; code pas encore réuni |
| `verlauf:personendaten_ohne_wert_1223` | téléphone et adresse ne s'écrivent plus dans le Verlauf |
| `notifications:purge_gelesen_1216` | efface après 90 jours ; sa règle est six mois |
| `planung:vertrag_kontingent_sperre_1119` | refuse une Einplanung au-delà de 15 % du contrat |
| `zwilling:aussetzen_1222` | arrête une action du Zwilling après deux erreurs ; le nombre deux n'est pas de lui |

**4 b. Cinq clés du point 4, regardées de près (24.12., 01:20)**, app montée sur 9ed1a0987f6, données inventées
| Clé | Vu | Un droit bouge ? | Tâches en un jour | Ordre écrit | Avis de K7 |
|---|---|---|---|---|---|
| `unterkunft:nachfassen_nach_recht_1223` | Teamleiter, QM, Fahrgemeinschaft : les 7 boutons « Noch aktuell » disparaissent ; aujourd'hui un clic leur répond « Keine Berechtigung ». Unterkunft, Geschäftsführung, Administrator, Einsatzleitung, Verwaltung : pareil | non | 0 | aucun ordre du Chef trouvé contre ; une note du 10.11. (`unterkunft/HORS-PERIMETRE-MOD-1111.md`) la propose | **allumer** (COORD4, 24.12., 01:17) |
| `koordination:wiederkehr_melden_1223` | rien les deux premiers jours ; le troisième, 22 Aufgaben « Organisatorisches Problem klären » d'un coup chez le Teamleiter, une par genre de problème | non | **22 : une rafale** | aucun contre ; la règle « 3 fois en 4 semaines » est une recommandation (`docs/COCKPIT-TEST/STAND.md`, K23.7, encore notée « question ») | **corrigée** sur `c4/h98-k7-1224` : une seule Aufgabe par jour, qui nomme les genres et leur nombre, et se ferme d'elle-même ; vue dans l'app (22 genres, 1 Aufgabe). À allumer après la pose de cette tête et RECETTE |
| `planspiel:rechte_pult_1223` | pas joué : lu dans la fiche. Tout le bureau lit les réglages ; l'Einsatzleitung peut régler Fristen, Vertretungen, Zuständigkeiten ; la Geschäftsführung perd les boutons Soll, Abläufe, Motoren, « Wieder starten » | **oui**, à l'écran | 0 | le Chef lit et approuve chaque droit | **reste éteinte** (COORD4, 01:17) : change un droit |
| `verlauf:personendaten_ohne_wert_1223` | essai de base : six profils lisent aujourd'hui Geburtstag, Adresse, Telefon, E-Mail d'avant et d'après ; ensuite plus personne, l'Administrator non plus. Les valeurs nouvelles ne sont plus écrites, elles ne reviennent pas | non dans la table, mais six profils voient moins | 0 | aucun trouvé, ni pour ni contre ; elle vient de la liste d'A3 | **reste éteinte** (COORD4, 01:17) : dans la fiche déjà soumise au Chef |
| `zwilling:aussetzen_1222` | essais du 22 et 23.12. : après deux erreurs, l'action du Zwilling redescend à « er schlägt vor » | non | 0 | **contre** : « Je t'ai interdit la création des règles de prudence » (`ORDRE-CHEF-URGENT-2250.md`). Le nombre deux est de K7 | **retirée du code**, sur `c4/h98-k7-1224` ; plus de clé à allumer. Migration de retrait `20261222180720` |

**5. Éteintes par ordre du Chef**
| Clé | Son ordre |
|---|---|
| `autopilot:geld_1214` | 14.12., après Lexoffice |
| `nav:audit_probe_1223` | la navigation reste comme avant |
| `nav:mitte_je_profil_1223` | la navigation reste comme avant |
| `concept:v2_erstes_bild_1219` | la page d'accueil reste la Lage |
| `hotfix:entlasten_1215` | « reviens comme avant », 15.12. |
| `concept:v2_events_factures_1219` | argent, sa décision |
| `ln:sakra_aendern` | droit refusé le 23.12. |

**6. Pas des interrupteurs à allumer** : verrouillées dans le code (`netz:testmodus_1201`, `netz:qe_saisie_1202`, `planung:arbzg_streng`, `tagesbericht:aufbewahrung_loeschen` et les autres du § 1) ; seulement en cas de panne (`planspiel:direkt_vorrat_aus_1223`, `fix:ma_suche_ersatz_1218`) ; « aus » est l'état voulu (`verlauf:kv`, `notifications:kv`) ; une valeur, une marque ou la construction (§ 4).

## 0. Liste à allumer, prête à copier (K7, 24.12., 00:05)
Une clé déjà allumée peut y figurer : la rallumer ne change rien.

**`planspiel:fassung_alle_profile_1223`, pour Projektmanager et Fuhrpark** (A1, 24.12., 01:25). Éteinte : ils ouvrent l'ancienne ville (« Bisherige Ansicht ») et le cas « Neuer Auftrag » n'y est pas. Allumée : ils ouvrent la page neuve, arrivent dans leur bâtiment, sur leurs cas, avec leurs droits d'aujourd'hui (aucun montant sans droit). Selon `prets/COORD2.md`, elle est allumée en production depuis le 23.12., 15:54 : alors rien à faire. Ma liste de clés (23.12., 10:05) était plus ancienne.

**A. Sans défaut vu, 36 clés.** À savoir : `vernetzung:server_lauf_1223` fait agir le serveur seul toutes les 15 minutes ; `ln:mail_ersatz_lnb_1223` demande la fonction ln-mail à jour ; `concept:v2_lesejournal_1222` note qui a ouvert quoi. Ces trois, les `perf:` et `ma:` n'ont pas été joués par moi un par un.
```
{
"concept:v2_lesejournal_1222": "an",
"css:v2_ueberschriften_1222": "an",
"fix:ersatz_echte_personen_1222": "an",
"fix:nachtrag_quelle_1223": "an",
"fix:netz_schritt_eins_1223": "an",
"fix:ueberholt_neu_lesen_1223": "an",
"fix:v2_graph_uk_id_1219": "an",
"fix:v2_tuev_je_tag_1223": "an",
"fix:vorwarnung_eine_zeile_1223": "an",
"glocke:erledigt_sieben_1223": "an",
"glocke:info_standard_1223": "an",
"josan:oeffnung_buendel_1223": "an",
"josan:zwilling_eins_1223": "an",
"komm:ohne_antwort_1223": "an",
"ln:box_datei_zuerst_1223": "an",
"ln:mail_einzeln_1223": "an",
"ln:mail_ersatz_lnb_1223": "an",
"ln:monat_je_blatt_1223": "an",
"ln:postfach_je_baustelle_1223": "an",
"ma:zeiten_nach_schicht_1223": "an",
"netz:wieder_lesen_1223": "an",
"perf:app_start_spaeter_1223": "an",
"perf:ma_vorlesen_1223": "an",
"perf:start_lesen_1223": "an",
"perf:start_motoren_1223": "an",
"perf:wochen_nachlesen_1223": "an",
"planspiel:konzept_auftrag_daten_1222": "an",
"planspiel:fassung_stopp_1223": "an",
"projekte:nachtrag_gruppe_1223": "an",
"signale:ein_name_1223": "an",
"suche:info_standard_1223": "an",
"suche:tippfehler_1223": "an",
"ui:tastatur_1223": "an",
"vernetzung:server_lauf_1223": "an",
"zwilling:nach_planspiel_1223": "an",
"zwilling:wege_folge_1223": "an"
}
```

**B. Neuf cartes « Was jetzt zählt »**, dès que `c4/h98-karten-unten-1223` est en production (défauts au § 7) : `arbeitsunfall:lage_zuerst_1223`, `controlling:info_standard_1223`, `durchfuehrung:lage_zuerst_1223`, `personal:lage_zuerst_1223`, `projekte:info_standard_1223`, `qm:lage_zuerst_1223`, `ressourcen:info_1223`, `tagesbericht:lage_zuerst_1223`, `zeiterfassung:lage_zuerst_1223`.

**C. Paie et congés, 11 clés.** Toutes allumées en production. A6 a comparé les dix autres que `lohn:vertrag_ab_datum_1223` une à une, novembre et décembre, données inventées (`A6-CLES-PAIE-1223.md`) : aucune à retirer. Trois changent le fichier DATEV : `lohn:datev_stunden_bezahlt_1223` (heures Krank, même montant), `lohn:nach_austritt_unbezahlt_1223`, `lohn:austritt_abwesenheit_1223`. **Cette dernière ne s'allume jamais sans `lohn:nach_austritt_unbezahlt_1223`** ; si l'on éteint la seconde, éteindre la première aussi. A5 compare `lohn:vertrag_ab_datum_1223` ; `vernetzung:wirkung_lohn_1217` attend l’essai de Z4 (COORD4, 23:57), je l’ai sortie de la liste. Les trois `urlaub:` seulement ensemble, avant le premier « Jahreswechsel buchen ».
```
{
"lohn:austritt_abwesenheit_1223": "an",
"lohn:buero_kondition_monat_1223": "an",
"lohn:datev_stunden_bezahlt_1223": "an",
"lohn:nach_austritt_unbezahlt_1223": "an",
"lohn:nachweis_buero_euro_1223": "an",
"lohn:vertrag_ab_datum_1223": "an",
"lohn:vorschuss_grenze_monat_1223": "an",
"fix:controlling_jahreslohn_1223": "an",
"urlaub:dezember_korrektur_1223": "an",
"urlaub:uebertrag_minus_1223": "an",
"urlaub:volles_jahr_1223": "an"
}
```

**D. Sans effet en production, 14 clés.** L'ancienne ville n'a plus de public (`planspiel:fassung_alle_profile_1223` est allumée) ; `lohn:ist_schritte_schreiben_1117` cède à la 1118, `fix:plan_kopie_ursprung_1222` à `concept:v2_identitaet_1222`, toutes deux allumées. Les allumer les sort de la liste sans toucher au code ; joué à 1440 chez trois profils, ancienne et nouvelle carte de clés : pas plus de différence qu'avec une clé inventée ; je le conseille à la place d'un retrait, qui toucherait ce soir la porte de la Bestätigung et de la paie.
```
{
"fix:planspiel_herkunft_1222": "an",
"planspiel:baustelle_weg_1222": "an",
"planspiel:fiche_sechs_gesten_1222": "an",
"planspiel:innen_modell_1222": "an",
"planspiel:plan_konzept_1222": "an",
"planspiel:ville_terrain_namen_1222": "an",
"planspiel:wenn_eins_1222": "an",
"planspiel:wenn_eins_optionen_1222": "an",
"planspiel:wenn_geld_frisch_1223": "an",
"planspiel:zugang_1222": "an",
"planspiel:ville_modi_netz_1223": "an",
"planspiel:ville_autopilot_bild_1222": "an",
"lohn:ist_schritte_schreiben_1117": "an",
"fix:plan_kopie_ursprung_1222": "an"
}
```

**E. Pour le Chef : cinq clés qui changent un droit ou le menu, une qui cache un bouton refusé, et une qui fait naître des tâches. Elles restent éteintes.**

| Clé | Aujourd'hui | Après | Pour qui |
|---|---|---|---|
| `zwilling:ja_nur_zustaendige_1223` | Toute personne du bureau peut dire Ja ou Nein à toute proposition du Zwilling. | Seulement le service responsable, son remplaçant, l'Einsatzleitung, la Geschäftsführung et l'Administrator. Pour la paie d'une personne : Lohn, Geschäftsführung, Administrator. | Les autres profils du bureau perdent les boutons ; ils lisent encore. |
| `fix:rollen_recht_1219` | Une liste écrite dans le code dit qui voit les montants des projets et « Auftrag geändert ». | La page « Rechte » le dit, et se règle là. | Mêmes profils qu'aujourd'hui, plus l'Administrator. Aucun montant de paie. |
| `rechte:gesundheit_lesen_katalog_1122` | Tant que la table des droits n'est pas lue, Teamleiter et Einsatzleitung ne voient pas les données de santé. | Ils les voient aussi pendant ce moment ou cette panne. | Teamleiter, Einsatzleitung. Table lue : rien ne change. |
| `plan:treffpunkt_nur_uk_kraft` | Qui écrit le Wochenplan peut changer le Treffpunkt. | Seulement Unterkunft, Kraftstoff, Geschäftsführung et Administrator. | L'Einsatzleitung ne peut plus le changer. **Pas prête** : l'écriture par Unterkunft et Kraftstoff n'est pas prouvée sur le serveur. |
| `zwilling:entscheidungen_einsatzleitung_1223` | L'Einsatzleitung n'a pas « Entscheidungen » dans son menu. | L'entrée s'ajoute à la fin de son menu ; elle lit les cas et ce qui a été décidé, sans montant. | Einsatzleitung. |
| `unterkunft:nachfassen_nach_recht_1223` (A4 ; aucun droit ne change ; pas encore en production) | Unterkunft, Übersicht : tout le monde voit « Noch aktuell » ; qui ne peut que lire clique, puis lit « Nur die Unterkunft darf eine Belegung nachfassen. » | Seul qui peut écrire l'Unterkunft voit le bouton. La ligne reste visible pour tous. | Teamleiter et Fahrgemeinschaft ne voient plus le bouton. |
| `koordination:wiederkehr_melden_1223` (C4-ABNAHME-2 ; ni droit ni menu) | Un même genre de problème, par exemple « LN fehlt », peut revenir chaque jour au cockpit : aucune tâche n'en naît. | Vu trois jours en quatre semaines, il devient une Aufgabe « Organisatorisches Problem klären: LN fehlt », avec une Glocke. Une seule ouverte par genre ; fermée sans régler le problème, elle revient après trois autres jours. | Teamleiter la reçoit. Seuls comptent les jours où la Geschäftsführung ouvre son cockpit. |
| `planspiel:rechte_pult_1223` (LOTS-RESTES ; code dans `c4/lots-restes-suite-1223`, pas en production) | Dans la page du Planspiel, seuls la Geschäftsführung et l'Administrator lisent les réglages. La Geschäftsführung voit des boutons (Soll, Abläufe, Motoren) que le serveur refuse. | Tout le bureau lit. L'Einsatzleitung règle aussi Fristen, Vertretungen et Zuständigkeiten. Soll, Abläufe et Motoren : l'Administrator seul. | Tout le bureau, l'Einsatzleitung, la Geschäftsführung. |

**F. Effacent ou enlèvent** : `notifications:purge_gelesen_1216` (90 jours, la règle du Chef est six mois), `sicherung:ohne_dateien_1223` (après une nuit de sauvegarde 650000), `verlauf:personendaten_ohne_wert_1223`.
**G. Ne sont pas des interrupteurs à allumer** : § 1 (arrêts et pannes), `lohn:zb_team_nur_sakra_1119` (déjà en marche), les deux `vertrag_kontingent_…` (une valeur), `pose:c2_draehte_ja_1221` (une marque), les deux `perf:` de construction. `stammdaten:liste_einlesen_1223` : sans effet tant que la liste manque.

| Sorte | Combien |
|---|---|
| Arrêtent, bloquent, effacent ou changent un droit | 11 |
| Éteintes par le Chef lui-même ou verrouillées | 7 |
| Changent un calcul de paie ou un compte de congés | 12 |
| Ne s'allument pas ainsi, ou sans effet | 10 |
| Ancienne ville, visibles seulement là | 10 |
| **Tout le reste : rien ne s'arrête, rien ne s'efface** | **49** |

## 1. Arrêtent, bloquent, effacent ou changent un droit
| Clé | Ce qui se passe quand on l'allume |
|---|---|
| `netz:testmodus_1201` | **arrête** : le moteur du Netz calcule, mais n'exécute plus rien (ni cloche, ni départ, ni clôture). Verrouillée dans le code. |
| `zwilling:aussetzen_1222` | **arrête, exprès** : après deux erreurs mesurées de suite, une action redescend au niveau « er schlägt vor ». Le nombre deux est un choix de K7, pas un ordre du Chef. La Geschäftsführung la rallume d'un geste. |
| `planung:vertrag_kontingent_sperre_1119` | **bloque** : une Einplanung au-delà de +15 % du contrat est refusée. Aujourd'hui l'app avertit seulement. |
| `fix:ma_suche_ersatz_1218` | **arrête** la nouvelle recherche du Mitarbeiter et remet celle de secours. Seulement en cas de panne. |
| `planspiel:direkt_vorrat_aus_1223` | **arrête** la lecture groupée du Leitwerk : il devient plus lent. Seulement en cas de panne. |
| `notifications:purge_gelesen_1216` | **efface** chaque nuit les notifications lues de plus de 90 jours (au plus 5 000) ; elles ne reviennent pas. La règle du Chef du 03.11. est six mois. |
| `sicherung:ohne_dateien_1223` | **enlève les fichiers** des photos automatiques de la base. Un fichier effacé après la photo ne revient plus que de la sauvegarde de nuit : allumer dès que celle-ci (20261223650000) a tourné une fois. |
| `verlauf:personendaten_ohne_wert_1223` | **n'écrit plus** la valeur d'un téléphone, d'une adresse, d'un anniversaire dans le Verlauf ; ces valeurs-là ne se retrouvent plus. |
| `zwilling:ja_nur_zustaendige_1223` | **retire** le Ja et le Nein aux profils du bureau qui ne sont pas responsables de l'Ablauf. C'est un droit qui change. |
| `fix:rollen_recht_1219` | **change qui voit les montants** (table des droits au lieu des listes de rôles). C'est un droit qui change. |
| `rechte:gesundheit_lesen_katalog_1122` | touche le droit de lire les données de santé. Verrouillée dans le code. |

La même sorte, sans numéro dans leur nom :

| Clé | Ce qui se passe quand on l'allume |
|---|---|
| `planung:arbzg_streng`, `josan.arbzg_tor` | **bloquent** l'écriture du plan contre la loi sur le temps de travail. Verrouillées. |
| `tagesbericht:aufbewahrung_loeschen` | **efface** les vieux Tagesberichte, quand le serveur lance le passage. Verrouillée. |
| `smart.kein_modell` | **arrête** le modèle de langue de Josan. |
| `plan:treffpunkt_nur_uk_kraft` | **retire** à l'Einsatzleitung le droit de changer le Treffpunkt. Verrouillée. |
| `ln:sakra_aendern` | redonne au Sakra le droit que le Chef a refusé le 23.12. |
| `verlauf:kv`, `notifications:kv` | « aus » est l'état voulu ; les rallumer refait écrire deux fois. Verrouillées. |
| `tagesbericht:datenschutz`, `ui:responsive_gesamt`, `gf:profil_v2`, `auth:ma_sitzung_id`, `zeit:zf_mineurs`, `planung:woche_archivieren` | verrouillées dans `src/lib/gesperrteSchalter.js` ; la page des interrupteurs les refuse. |

## 2. Éteintes par le Chef lui-même, ou verrouillées
| Clé | Pourquoi |
|---|---|
| `autopilot:geld_1214` | éteinte par le Chef après Lexoffice, 14.12. |
| `concept:v2_events_factures_1219` | décision du Chef, argent. |
| `concept:v2_erstes_bild_1219` | « Pourquoi la page d'accueil n'est plus la Lage ? » |
| `hotfix:entlasten_1215` | « Catastrophique, reviens comme avant », 15.12. |
| `nav:audit_probe_1223` | navigation comme avant, 23.12. 19:18. |
| `nav:mitte_je_profil_1223` | navigation du téléphone comme avant, 23.12. 19:18. |
| `netz:qe_saisie_1202` | verrouillée dans le code, « nie einschalten ». |

## 3. Changent un calcul de paie ou un compte de congés
Elles n'arrêtent rien, mais un montant ou un solde change. Leur registre dit « le Chef décide ».
`lohn:austritt_abwesenheit_1223`, `lohn:buero_kondition_monat_1223`, `lohn:datev_stunden_bezahlt_1223`, `lohn:nach_austritt_unbezahlt_1223`, `lohn:nachweis_buero_euro_1223`, `lohn:vertrag_ab_datum_1223`, `lohn:vorschuss_grenze_monat_1223`, `fix:controlling_jahreslohn_1223`, `vernetzung:wirkung_lohn_1217`, `urlaub:dezember_korrektur_1223`, `urlaub:uebertrag_minus_1223`, `urlaub:volles_jahr_1223`.
Les trois `urlaub:` ne servent que si elles sont allumées **avant** le premier « Jahreswechsel buchen ».

## 4. Ne s'allument pas ainsi, ou sans effet
| Clé | Pourquoi |
|---|---|
| `lohn:zb_team_nur_sakra_1119` | absente = déjà en marche ; seul « aus » change quelque chose. |
| `lohn:ist_schritte_schreiben_1117` | remplacée par lohn:ist_durchfuehrung_schreiben_1118, allumée. |
| `fix:plan_kopie_ursprung_1222` | remplacée par concept:v2_identitaet_1222, allumée. |
| `planung:vertrag_kontingent_basis_1122` | porte un choix, pas « an ». |
| `planung:vertrag_kontingent_toleranz_1120` | porte un nombre, pas « an ». |
| `pose:c2_draehte_ja_1221` | marque de pose, pas un interrupteur. |
| `perf:ma_leicht_1223` | se règle à la construction (`build-schalter.json`), pas dans la base. |
| `perf:vendor_export_1216` | se règle à la construction (`build-schalter.json`), pas dans la base. |
| `planspiel:ville_modi_netz_1223` | ancienne ville seulement, sans effet visible. |
| `planspiel:ville_autopilot_bild_1222` | ancienne ville seulement, sans effet visible. |

## 5. Ancienne ville
Les allumer change seulement l'ancienne ville, encore ouverte par les profils qui n'ont pas la nouvelle page. À allumer ensemble : `fix:planspiel_herkunft_1222`, `planspiel:baustelle_weg_1222`, `planspiel:fiche_sechs_gesten_1222`, `planspiel:innen_modell_1222`, `planspiel:plan_konzept_1222`, `planspiel:ville_terrain_namen_1222`, `planspiel:wenn_eins_1222`, `planspiel:wenn_eins_optionen_1222`, `planspiel:wenn_geld_frisch_1223`, `planspiel:zugang_1222`.

## 6. Tout le reste : à allumer
| Clé | À savoir |
|---|---|
| `arbeitsunfall:lage_zuerst_1223` |  |
| `concept:v2_lesejournal_1222` | note qui a ouvert quoi ; à annoncer à l'équipe. |
| `controlling:info_standard_1223` |  |
| `css:v2_ueberschriften_1222` |  |
| `durchfuehrung:lage_zuerst_1223` |  |
| `fix:ersatz_echte_personen_1222` |  |
| `fix:nachtrag_quelle_1223` | migration posée. |
| `fix:netz_schritt_eins_1223` |  |
| `fix:ueberholt_neu_lesen_1223` |  |
| `fix:v2_graph_uk_id_1219` |  |
| `fix:v2_tuev_je_tag_1223` |  |
| `fix:vorwarnung_eine_zeile_1223` |  |
| `glocke:erledigt_sieben_1223` |  |
| `glocke:info_standard_1223` |  |
| `josan:oeffnung_buendel_1223` | agit avec les deux précédentes. |
| `josan:zwilling_eins_1223` |  |
| `komm:ohne_antwort_1223` |  |
| `komm:reiter_sichtbar_1223` | **supprimée** (COORD2, 23:05) : navigation. |
| `ln:box_datei_zuerst_1223` |  |
| `ln:mail_einzeln_1223` |  |
| `ln:mail_ersatz_lnb_1223` | migration posée ; demande aussi la fonction Edge ln-mail à jour. |
| `ln:monat_je_blatt_1223` |  |
| `ln:postfach_je_baustelle_1223` |  |
| `ma:zeiten_nach_schicht_1223` |  |
| `netz:wieder_lesen_1223` |  |
| `perf:app_start_spaeter_1223` |  |
| `perf:ma_vorlesen_1223` |  |
| `perf:start_lesen_1223` |  |
| `perf:start_motoren_1223` |  |
| `perf:wochen_nachlesen_1223` |  |
| `personal:lage_zuerst_1223` | marche ; vu : texte en italique et boutons inégaux, à embellir. |
| `planspiel:konzept_auftrag_daten_1222` | Projekte : Art, Priorität, Stand der Lose deviennent lisibles et modifiables. |
| `planspiel:fassung_stopp_1223` |  |
| `projekte:info_standard_1223` |  |
| `projekte:nachtrag_gruppe_1223` |  |
| `qm:lage_zuerst_1223` |  |
| `ressourcen:info_1223` |  |
| `signale:ein_name_1223` |  |
| `stammdaten:liste_einlesen_1223` | sans effet tant que la liste n'est pas là. |
| `suche:info_standard_1223` |  |
| `suche:tippfehler_1223` |  |
| `tagesbericht:lage_zuerst_1223` |  |
| `ui:direkt_zu_1223` | **supprimée** (COORD2, 23:05) : elle charge la barre de navigation. |
| `ui:tastatur_1223` |  |
| `vernetzung:server_lauf_1223` | le serveur agit seul toutes les 15 minutes (PSA à commander, rattachements), avec 24 h d'Einspruch. |
| `zeiterfassung:lage_zuerst_1223` |  |
| `zwilling:entscheidungen_einsatzleitung_1223` | ajoute un onglet au menu de l'Einsatzleitung : navigation. |
| `zwilling:nach_planspiel_1223` | avec josan:zwilling_eins_1223. |
| `zwilling:wege_folge_1223` |  |

Et sans numéro : `fix:403_cockpit_1223` (recommandée, après l'app). Les rappels `…_server` (`dokumente:fristen_server`, `unterkunft:fristen_server`, `unterweisung:fristen_server`, `ln:unterschrift_server`, `bestaetigung:erinnerung_ep_server`, `push:abo_erinnerung`) marchent déjà : absente veut dire en marche.

## 7. Défauts vus, clés allumées
Banc : app de production 24503a60c15, clés de production de 21:49, base inventée, 1440 et 390, Geschäftsführung et Quality Manager. Jouées : les onze clés de Lage et d'information (`lage_zuerst`, `info_standard`, `ressourcen:info`). **Aucune erreur nouvelle, rien qui déborde, aucun nombre contradictoire vu.** Rien n'empêche de les allumer. À embellir ensuite :
1. `personal:lage_zuerst_1223` : texte en italique ; « Dokument anfordern » est un lien centré à côté d'un bouton encadré.
2. `ressourcen:info_1223` : à Fahrzeugliste et à Unterkunft, « ce qui compte » arrive **sous** les réglages du Verbrauch et sous la liste, pas en haut.
3. `durchfuehrung:` et `personal:` dans « Kommunikation » : la carte « Team online », vide, reste au-dessus.
4. `projekte:info_standard_1223` : premier bouton doré dans Projekte, noir dans Projektierung.

**Paquet 3 et reste du paquet 2, 23:35** : 27 clés allumées ensemble (24 pages chez la Geschäftsführung, plus LN, Einsatzleitung, Mitarbeiter), 1440 et 390, comparées à la même app sans elles. **Aucun défaut nouveau vu** : pas de page qui déborde, pas d'erreur due à une clé.
- Cloche et recherche ouvertes : la recherche corrige « Baustele » en « Baustelle », la cloche dit ce qui arrive si personne ne fait rien.
- Avec `fix:netz_schritt_eins_1223`, « Entscheidungen » montre 167 cas dès l'ouverture ; sans elle, presque rien au même moment, car les cas arrivent plus tard. C'est l'effet voulu.
- **Allumées sans que leur geste ait été joué** : `ln:box_datei_zuerst`, `ln:mail_einzeln`, `ln:monat_je_blatt`, `projekte:nachtrag_gruppe`, `fix:nachtrag_quelle`, `sicherung:ohne_dateien`, `perf:wochen_nachlesen`, `planspiel:fassung_stopp`, `fix:ueberholt_neu_lesen`, `glocke:erledigt_sieben`. Les pages s'ouvrent ; pour le geste, seuls les essais de leurs lots comptent.
