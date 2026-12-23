# Clés éteintes en production, code déjà là (K7, 23.12.2026, 22:58)

**Lu** : la carte de la production de 21:49 (`registre/stand-prod.json`) et le code en production, 24503a60c15. **102 clés** ; trois sont allumées depuis (21:58 : `planspiel:josan_antwort_1223`, `planspiel:fassung_projekt_1223`, `planspiel:ville_prognose_1222`). Toutes les migrations dont ces clés ont besoin sont posées.
Une clé allumée par COORD2 après 21:58 peut encore figurer ici.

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
