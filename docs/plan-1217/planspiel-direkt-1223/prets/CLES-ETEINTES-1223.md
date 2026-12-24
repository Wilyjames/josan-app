# Clés éteintes en production, code déjà là (K7, 23.12.2026, 22:58)

**Lu** : la carte de la production de 21:49 (`registre/stand-prod.json`) et le code en production, 24503a60c15. **102 clés** ; trois sont allumées depuis (21:58 : `planspiel:josan_antwort_1223`, `planspiel:fassung_projekt_1223`, `planspiel:ville_prognose_1222`). Toutes les migrations dont ces clés ont besoin sont posées.
Une clé allumée par COORD2 après 21:58 peut encore figurer ici.

## 0 a. Ce qui reste éteint, et pourquoi (K7, 24.12., 03:45)
Refait à partir de la carte de la production de 03:10 (`registre/stand-prod.json`). En production : b0fc4a154d0. Tête B : f133cf8e3bd, plus d87ecf7f6e2.
**52 vraies clés éteintes : 5 à allumer maintenant, 5 avec la tête B, 6 à corriger, compléter ou revoir d'abord, 26 fermées ou refusées par le Chef, 7 qui attendent son mot, 1 qui ne montre rien, 1 arrêt, 1 qui attend la page de la ville.**

**Avec la tête B, toutes ensemble (K7, 24.12., 04:35)** : jouées sur 0e1404840f1, base inventée, 16 profils, 390 et 1440, éteintes puis allumées ensemble. Aucune page plus large que l'écran, aucune erreur nouvelle, le bureau reste le même. **BON à allumer : les six.** Rejouées à 05:33 sur la réunion de COORD2, `c2/h103-1224` @ dfeb7a44eb4 : même résultat, les six **BON** ; la question du Wochenkontingent 18 points sur 18 à 360.
| Clé | Avis |
|---|---|
| `ln:kopf_alle_baustellen_1223` | **BON** |
| `ma:platz_1223` | **BON** : les cinq pages du téléphone plus courtes (Plan 1775 → 1373, Stunden 4289 → 2922), « Keine Änderung » et « Neue Anfrage » marchent |
| `ressourcen:platz_1223` | **BON** au téléphone : Kraftstoff 4135 → 2586, Material 7825 → 2463, Fahrgemeinschaft 4515 → 2981 ; une ligne s'ouvre avec ses boutons. Non joué : « Annehmen » jusqu'au bout, une note est obligatoire (comme avant) |
| `zwilling:rechte_geliehen_1223` | **BON** avec d87ecf7f6e2 (dans la tête B) : 0 refus |
| `perf:geraete_versetzt_1223` | **BON** |
| `zwilling:kontingent_einmal_1223` | **BON** : 18 points sur 18 à 360 et à 1440 ; une question, rien sans un Ja, le retour remet tout. Elle est dans « Vorschläge des Zwillings », fermé |
| `dateien:zeiger_1223` | reste **éteinte** : attend la copie des fichiers |

**Clés du 24.12. (K7, 05:12)**, app montée, base inventée, éteintes puis allumées.
| Clé | Avis |
|---|---|
| `perf:ma_heute_sofort_1223` | **BON** (9e23fe3b6a8). Téléphone lent, pas de carte du jour : sa Schicht s'affiche à 2,6 s ; sans la clé « nicht gelesen » jusqu'à l'app (12 à 13 s). Serveur en panne : « nicht gelesen », jamais une Schicht devinée. Active dès la deuxième ouverture |
| `fix:team_chats_zahl_1224` | **BON** (f07b7c39af7) : 18 devient 3, le vrai nombre de chats ; un point pour le reste. Six profils, 390 et 1440 |
| `fix:adressen_server_1224` | **BON** (f07b7c39af7, nouvelle version), après sa migration. Première ouverture : 7 demandes au service, 7 réponses gardées ; ensuite 0, aussi pour un autre compte. Sans la clé : 7 à chaque ouverture. Rentabilität : 11, puis 0. Pas couvert, écrit dans la fiche : la frappe dans l'Anfrage Kraftstoff part toujours vers photon |
| `fix:frist_kunde_1222` | **BON** pour le geste (802bae9121a), après sa migration, à 390 et 1440 : un nom inconnu ne se garde pas, « Kunde Drei, 3 Werktage » se garde, se lit dans la liste et va dans le Verlauf. Non joué : l'effet sur une Baustelle |
| `seite:ein_block_1224` | **BON** (naechste e95490ce4d8, avec le second lot d'A1, 74dcb91539d, 06:52 ; avant, 9 profils à 1440 et 390). Wochenplan à 1440 : la ligne « 4 SiPo-Schein · 3 Krank · 5 TÜV · 5 Erste Hilfe » se voit au-dessus du bloc fermé, un toucher y mène, et ces points comptent. À 390 la même ligne se voit aussi, et « 9 Zeilen · 22 Fälle » est le même nombre qu'à 1440. En-tête et barre du bas identiques sur 43 pages au téléphone. Rien de perdu. Une remarque : chez Lohn, le bouton « Aggregat ablegen » passe de la page à deux touchers, sous « Keine weiteren Punkte » |
| `ma:entwurf_bleibt_1224` | **BON** (98ae7fae3a1). Texte retrouvé après un arrêt brusque, avec une ligne qui le dit ; fermé exprès : effacé ; « Abmelden » : plus rien sur l'appareil ; rien ne part seul ; bureau : rien n'est gardé. Petit reste, sans effet à l'écran : dans l'Anfrage Kraftstoff « Werkstatt », le texte reste sur l'appareil après « Abbrechen » si l'app avait redémarré, au plus trois jours |
| `ma:schrift_folgt_1224` | **BON** (cd722aa4e0a, 06:12). Sept pages, 390 et 360, 100 à 200 % : plus rien ne sort de l'écran, Anträge compris ; à 100 % la page ne change pas |
| `fix:karte_ruhig_1224` | **BON** (cd722aa4e0a, 06:12, avec `fix:adressen_server_1224`). Fahrgemeinschaft, photon refuse : éteinte, 3 demandes refusées à chaque ouverture et les adresses suivantes ne sont jamais cherchées ; allumée, 1 seule, puis aucune, et les 4 adresses suivantes sont trouvées. L'écran dit que la carte ne répond pas, jamais que l'adresse est fausse |
| `fix:josan_planbar_frage_1224` | **BON** (cd722aa4e0a, 06:12), Geschäftsführung, QM, Lohn, 1440 et 390 : la vraie cause ; le QM lit « Pflichtnachweis (abgelaufen) », sans nom ni date ; Lohn lit que ce n'est pas à lui. **Mais en production elle ne change rien** : `josan:zwilling_eins_1223` y est allumée et répond déjà ainsi |
| `unterkunft:nachfassen_nach_recht_1223` | **BON** (cd722aa4e0a, 06:12). Le bouton marche chez Unterkunft, Geschäftsführung, Verwaltung, Einsatzleitung (écrit dans la base) ; Teamleiter et Fahrgemeinschaft voient les 8 lignes sans bouton. Éteinte : ils ont le bouton et le clic n'écrit rien. La fiche dit que la décision revient au Chef |
| `netz:lese_bremse_1224` | **BON** (d6fb07e7c7b, branche c4/h98-tunnel-1224, pas encore dans naechste, 06:33). Panne de 32 s : Einsatzleitung 530 demandes deviennent 30, Koordination 1189 deviennent 65, Mitarbeiter 680 deviennent 31. Tout revient seul en 20 à 24 s ; sans la clé, Mitarbeiter (500) et Einsatzleitung n'étaient pas complets après 42 s. Un doigt sur « Erneut laden » : 0,7 s. Retour d'un tunnel : la saisie part en 0,1 s, avant les lectures. À savoir : après une longue panne 503, le Mitarbeiter attend jusqu'à 24 s s'il ne touche rien, contre 1 s sans la clé |
| `planspiel:vorbereiten_1224` | **BON** (802bae9121a). Première ouverture de la ville par la Geschäftsführung : complète en 0,5 s. Sans la clé, première ouverture chez le Lohn : 21,7 s. L'écran reste libre pendant la préparation, rien ne s'écrit que sa lecture gardée |
| `fix:tank_adressen_bekannt_1224` | **BON** (97c5790ee50) à 390 : adresse ou nom de Baustelle connus, proposés tout de suite, rien ne part au dehors ; une adresse inconnue est demandée au service après la pause |
| `urlaub:vertrag_am_1224` | **BON** (97c5790ee50), Geschäftsführung et Verwaltung : Teilzeit dès le 01.01.2027 garde 24 jours en 2026 (12 sans la clé), l'inverse garde 12 (24 sans la clé) ; un contrat inchangé ne bouge pas. Le reste de congés change : à dire au Chef |
| `lohn:vertrag_ab_datum_1223` (déjà allumée) | **BON** à l'écran, en plus des 300 mois d'A6 : Abbrechen et une date fausse ne changent rien ; vide = 01.01.2027, « bis 31.12.2026: Vollzeit 168 h » |

**Les 62 clés du 23.12. déjà allumées, essayées ensemble (K7, 06:12, h103)** : toutes éteintes contre toutes allumées, 15 profils, 390 et 1440. Aucune page cassée, rien ne sort de l'écran, aucune nouvelle erreur. Une seule chose à savoir : avec `perf:start_motoren_1223`, « Automatische Prüfung » de l'Unterkunft arrive environ 9 s après l'ouverture, exprès. C'est un essai de groupe, pas une relecture geste par geste.

**Clés du 18 au 20.12. déjà allumées (K7, commencé à 06:36, naechste cd722aa4e0a et suivantes)**, geste par geste ; la suite arrive
| Clé | Avis |
|---|---|
| `ma:sicht_nur_ich_1219` | **BON** : un collègue du même nom, avec sa propre fiche. Allumée, « Meine Woche » du Kraftstoff compte 5 trajets, les siens ; éteinte, 10, avec ceux du collègue |
| `stammdaten:ma_anlage_1218` | **BON**, Verwaltung : « Anlegen » est fermé sans nom ; le nom tapé est gardé même si on quitte la page. Éteinte, il est perdu et une fiche « Neuer Mitarbeiter » reste |
| `fix:zeit_berlin_ma_1218` | **BON** pour « Diese Woche » (téléphone réglé à New York : le vendredi manquait, il est là). **Reste un défaut, avec ou sans la clé** : téléphone à l'ouest de Berlin (Londres), Mein Plan montre 20. – 26.12. et 1 Einsatz au lieu de 5, et des Schichten passent en « geändert ». Dit à MA-TELEFON |
| `fix:leser_akteur_1218`, `fix:refus_vorab_1218` | vus ensemble avec le reste du groupe : l'Einsatzleitung reçoit 14 refus du serveur de moins par tour, aucune page ne perd un contenu |

**Clés du 23.12. déjà allumées, relues (K7, 05:35, h103)**
| Clé | Avis |
|---|---|
| `abwesenheit:abgleich_server_1223` | **BON** : une absence accordée lève ses 2 Schichten confirmées, une seule cloche à l'Einsatzleitung, une ligne au Verlauf ; un second passage ne refait rien ; clé absente : rien |
| `zwilling:meldungen_ablegen_1223` | **BON** : une info du bureau de plus de 14 jours est rangée ; kritisch, Lohn, Mitarbeiter, récente, ou qui demande un geste : elle reste |
| `zwilling:vorschlag_ja_1223` | **BON** à 360 : Ja écrit exactement les 24 fiches, Rückgängig les rend, Nein n'écrit rien |
| `vernetzung:server_lauf_1223`, `zwilling:fenster_server_1223`, `zwilling:selbst_aufraeumen_1223`, `zwilling:vertretung_lauf_1223`, `zwilling:plafonds_1223` | **BON au banc** : les 71 essais de leurs auteurs, base inventée, sont verts sur h103 (délais, Ja et Nein, Stopp, retour, paie jamais touchée). Dans mon app montée elles tournent sans erreur ; leurs cas n'y ont pas été joués |

Le double numéro 20261224000200 est réglé : Z5 prend 20261224000500 (COORD4, 05:14).
**Allumées par COORD2 depuis** : `baustelle:karte_1223`, `koordination:wiederkehr_melden_1223`, `antraege:ersatz_oben_1223`, `css:info_unten_1223`. `ma:krank_heute_1223` attend MA-RECETTE.

**1. À allumer maintenant : le code est en production (b0fc4a154d0)**
| Clé | Jouée par |
|---|---|
| `antraege:ersatz_oben_1223` | K7, app montée : **BON**. Bandeau tout en haut de la page Anträge, Ersatzkette, remplaçant inscrit, la ligne part. 16 profils comparés, éteinte et allumée : rien d'autre ne change |
| `ma:krank_heute_1223` | K7, app montée à 390 : **BON**. Vrai formulaire, puis confirmation. Le second texte n'a été vu qu'après un rechargement : le banc n'a pas de temps réel |
| `koordination:wiederkehr_melden_1223` | K7 ; RECETTE : BON (COORD4, 02:12) |
| `baustelle:karte_1223` | A1, version tout en bas du Kasten, fermée ; pas de mot de RECETTE trouvé |
| `css:info_unten_1223` | K7, app montée à 1440, Geschäftsführung : **BON**. Wochenplan : la première Baustelle se voit sans défiler ; Rentabilität : le tableau aussi. Les six liens « Weiter unten » mènent au bon endroit. Les cartes descendues restent ouvertes, comme avant : ce n'est pas le bloc unique fermé que COORD2 demandait à 01:59. Vus : Wochenplan et Rentabilität seulement |

**1 b. Avec la tête B**
| Clé | Jouée par |
|---|---|
| `ln:kopf_alle_baustellen_1223` | K7, app montée : **BON** (« Probeheim Strecke / Testdorf BÜ », rien d'autre ne change sur la page) |
| `perf:geraete_versetzt_1223` | K7, app montée : **BON**. Retour du réseau : les mêmes 51 lectures, la première après 2 s ; un doigt les libère en 0,4 s |
| `zwilling:rechte_geliehen_1223` | **Seulement avec d87ecf7f6e2** (`c4/k7-next-aussetzen-1224`). Sans lui, la ville de l'Einsatzleitung, du QM, du Lohn et du Teamleiter perd 23 lectures à l'ouverture. Avec lui : 0 refus, 9 lectures de droits deviennent 3, **aucun droit ne bouge** |
| `ma:platz_1223` | MA-RECETTE : BON |
| `ressourcen:platz_1223` | A6 : BON à 360 ; ni 390, ni Kraftstoff, ni les gestes |

**2. À corriger, compléter ou jouer d'abord**
| Clé | Ce qui manque | Par qui |
|---|---|---|
| `planspiel:neuer_auftrag_1223` | le grand bouton dit « Nachtrag erfassen » au lieu de « Projekt öffnen » ; corrigé dans la page de la ville (8e71a27816c), pas encore en production | LOTS-VILLE : part avec la page ; RECETTE la joue ensuite |
| `lohn:vorschuss_neue_faelligkeit_1223` | aucun montant ne change, seulement la date de la retenue ; jouée au banc, pas à l'écran | A6 |
| `lohn:vertrag_anteilig_1223` | jouée par A6 pour janvier 2027 (807,50 € → 1 843,65 €, données inventées) ; change un montant : le Chef est demandé avant (`AUFTRAG-APP-ENTIERE-1223.md`). À allumer avant la clôture de janvier, jamais sur un mois fermé | COORD4 demande au Chef |
| `vernetzung:wirkung_lohn_1217` | si la page se ferme après le Ja, l'ordre part au nom de « Zwilling » et le contrôle à quatre yeux ne voit personne (TOTAL-APP R14) ; COORD2 l'a gardée éteinte (F3). Deux phrases du Chef, 17.12. : « Quand on paramètre, ça doit fonctionner, même la paie » et « l'autonomie la plus élevée, sauf la paie » | Z4 |
| `dateien:zeiger_1223` | la sauvegarde de nuit ne copie pas encore ces fichiers ; code dans aucune des trois têtes | SRV2 ; le Chef choisit où va la copie |
| `sicherung:ohne_dateien_1223` | attend la même sauvegarde vérifiée ; SRV2 : une précaution, elle peut rester éteinte | SRV2 |
| `zwilling:kontingent_einmal_1223` | tête B ; vue par son auteur S2 à 360 et 1440. Une question pour toutes les fiches sans contrat, 40 h, rien sans un Ja : un second regard d'abord | RECETTE |

**3. Fermées ou refusées par le Chef**
Sa phrase du 22.12., 08:06 (`EXIGENCES-CHEF-1221.md`) : **« laisse les 14 clés éteintes pour l'instant »**. COORD2 a noté à côté : ne pas reposer la question, il le dira.
| Clé | Ce qu'elle ferait |
|---|---|
| `netz:testmodus_1201` | arrête le moteur du Netz |
| `netz:qe_saisie_1202` | « nie einschalten » dans le code |
| `verlauf:kv`, `notifications:kv` | « aus » est l'état voulu |
| `tagesbericht:datenschutz`, `tagesbericht:aufbewahrung_loeschen` | la seconde efface les vieux Tagesberichte |
| `autopilot:geld_1214` | éteinte aussi après Lexoffice, 14.12. |
| `planung:arbzg_streng`, `josan.arbzg_tor` | bloquent le plan |
| `ln_ma_digital` | arrêt d'urgence : « aus » empêche les vieilles versions d'écrire |
| `ui:responsive_gesamt` | ancien essai d'affichage |
| `hotfix:entlasten_1215` | aussi : « reviens comme avant », 15.12. |
| `plan:treffpunkt_nur_uk_kraft` | retire un geste à l'Einsatzleitung ; l'écriture par Unterkunft et Kraftstoff n'est pas prouvée au serveur |
| `planung:woche_archivieren` | archive une semaine du plan |

D'autres phrases :
| Clé | Sa phrase |
|---|---|
| `concept:v2_erstes_bild_1219` | « Pourquoi la page d'accueil n'est plus la Lage ? » |
| `nav:audit_probe_1223`, `nav:mitte_je_profil_1223`, `zwilling:entscheidungen_einsatzleitung_1223` | la navigation reste comme avant, 23.12., 19:18 (rapporté par COORD2) |
| `ln:sakra_aendern` | le Sakra n'a pas et n'aura pas le droit de corriger son Leistungsnachweis, 23.12., 20:26 (rapporté par COORD2) |
| `planung:vertrag_kontingent_sperre_1119` | « sans la Sperre il ne doit y avoir aucun blocage », 23.12., 14:00 : elle refuse une Einplanung |
| `zwilling:aussetzen_1222` | « Je t'ai interdit la création des règles de prudence » : retirée du code, tête d'essai |
| `d8:arbzg_zeilen`, `planung:arbzg_ausnahme_gf` | n'agissent qu'avec `planung:arbzg_streng`, fermée ci-dessus |

**4. Attendent un mot du Chef.** Sa règle : un droit ne change que s'il l'a lu et approuvé.
| Clé | Sa question |
|---|---|
| `zwilling:ja_nur_zustaendige_1223` | qui peut dire Ja ou Nein au Zwilling |
| `fix:rollen_recht_1219` | qui voit les montants des projets |
| `rechte:gesundheit_lesen_katalog_1122` (verrouillée dans le code) | qui lit les données de santé quand la table des droits n'est pas lue |
| `planspiel:rechte_pult_1223` (tête B) | qui règle dans la ville |
| `planspiel:personalkosten_summe_1223` (code dans aucune des trois têtes, migration pas posée) | une somme de coûts montrée hors direction |
| `verlauf:personendaten_ohne_wert_1223` | téléphone et adresse ne s'écrivent plus dans le Verlauf ; six profils en voient moins |
| `notifications:purge_gelesen_1216` | efface après 90 jours ; sa règle est six mois |

**5. Les quatre « techniques », relues une par une (K7, 24.12., 02:57)**
| Clé | Si on l'allume | Où elle va |
|---|---|---|
| `gf:profil_v2` | change le menu et la page d'arrivée de la Geschäftsführung | **fermée** : « Von der Inhaberin gesperrt » dans le code (13.12.), et la navigation reste comme avant |
| `zeit:zf_mineurs` | fait monter le Lohn : un Krank un week-end planifié est payé | **fermée** : même verrou ; ses trois petites parts sans argent restent derrière lui, je ne les en sors pas |
| `concept:v2_events_factures_1219` | rien ne casse, rien ne se voit : aucun écran ne la lit | la garde des fiches la compte parmi les « décisions du Chef » ; sa phrase n'est pas trouvée |
| `smart.kein_modell` | coupe le modèle de langue de Josan | **un arrêt** : éteinte veut dire que Josan marche |

Aussi **fermée**, même verrou : `auth:ma_sitzung_id` (deux personnes du même nom : la bonne Akte s'ouvre par son numéro). Ces trois verrous, seul le Chef les ouvre.

**6. Pas des interrupteurs à allumer**
- Seulement en cas de panne : `planspiel:direkt_vorrat_aus_1223`, `fix:ma_suche_ersatz_1218`.
- Absente veut dire en marche : `bestaetigung:erinnerung_ep_server`, `dokumente:fristen_server`, `ln:unterschrift_server`, `push:abo_erinnerung`, `unterkunft:fristen_server`, `unterweisung:fristen_server`, `lohn:zb_team_nur_sakra_1119`.
- Un nombre ou un choix : `business:rechnung_fehlt_fenster_tage`, `chat:nach_abschluss_tage`, `chat:teamchat_drossel_max`, `planung:vertrag_kontingent_basis_1122`, `planung:vertrag_kontingent_toleranz_1120`, `dokumente:cas`, `dokumente:blob`, `schreib_ohne_lesen`.
- À la construction de l'app : `perf:ma_leicht_1223`, `perf:vendor_export_1216`, `perf:css_entfalten_1223`, `perf:css_kritisch_1221`, `perf:brotli_1221`, `perf:huelle_leitstand_1123`. La base ne les montre pas ; COORD2 tient ces réglages.
- Une fiche seule, plus rien ne lit la clé : `bestaetigung.homonyme_getrennt`, `koordination:aufgaben_garde`, `plan.woche_archivieren`, `statistik.quartal_sprung`, `projekte:nachtrag_teilbetrag_1204`, `concept:geplant_im_band_1214`, `zwilling:material_klassement_1213`, `fix:ma_nur_id_1219`.
- Sur l'appareil : `v2:schalter_gemerkt`. Une marque : `pose:c2_draehte_ja_1221`. Remplacée : `verwaltung:ad4_zwei_woerter_1223` (`verwaltung:ad4_urlaub_anteilig` est allumée).
- 22 autres noms ne vivent que dans des essais ou des phrases ; `kvs:lohn` règle où la paie est lue, la carte porte déjà `lohn` = tables.

**7. Cinq clés regardées de près (24.12., 01:20)**, app montée sur 9ed1a0987f6, données inventées
| Clé | Vu | Un droit bouge ? | Tâches en un jour | Ordre écrit | Avis de K7 |
|---|---|---|---|---|---|
| `unterkunft:nachfassen_nach_recht_1223` | Teamleiter, QM, Fahrgemeinschaft : les 7 boutons « Noch aktuell » disparaissent ; aujourd'hui un clic leur répond « Keine Berechtigung ». Unterkunft, Geschäftsführung, Administrator, Einsatzleitung, Verwaltung : pareil | non | 0 | aucun ordre du Chef trouvé contre ; une note du 10.11. (`unterkunft/HORS-PERIMETRE-MOD-1111.md`) la propose | **allumer** (COORD4, 24.12., 01:17) |
| `koordination:wiederkehr_melden_1223` | rien les deux premiers jours ; le troisième, 22 Aufgaben « Organisatorisches Problem klären » d'un coup chez le Teamleiter, une par genre de problème | non | **22 : une rafale** | aucun contre ; la règle « 3 fois en 4 semaines » est une recommandation (`docs/COCKPIT-TEST/STAND.md`, K23.7, encore notée « question ») | **corrigée** sur `c4/h98-k7-1224` : une seule Aufgabe par jour, qui nomme les genres et leur nombre, et se ferme d'elle-même ; vue dans l'app (22 genres, 1 Aufgabe). À allumer après la pose de cette tête et RECETTE |
| `planspiel:rechte_pult_1223` | pas joué : lu dans la fiche. Tout le bureau lit les réglages ; l'Einsatzleitung peut régler Fristen, Vertretungen, Zuständigkeiten ; la Geschäftsführung perd les boutons Soll, Abläufe, Motoren, « Wieder starten » | **oui**, à l'écran | 0 | le Chef lit et approuve chaque droit | **reste éteinte** (COORD4, 01:17) : change un droit |
| `verlauf:personendaten_ohne_wert_1223` | essai de base : six profils lisent aujourd'hui Geburtstag, Adresse, Telefon, E-Mail d'avant et d'après ; ensuite plus personne, l'Administrator non plus. Les valeurs nouvelles ne sont plus écrites, elles ne reviennent pas | non dans la table, mais six profils voient moins | 0 | aucun trouvé, ni pour ni contre ; elle vient de la liste d'A3 | **reste éteinte** (COORD4, 01:17) : dans la fiche déjà soumise au Chef |
| `zwilling:aussetzen_1222` | essais du 22 et 23.12. : après deux erreurs, l'action du Zwilling redescend à « er schlägt vor » | non | 0 | **contre** : « Je t'ai interdit la création des règles de prudence » (`ORDRE-CHEF-URGENT-2250.md`). Le nombre deux est de K7 | **retirée du code**, sur `c4/h98-k7-1224` ; plus de clé à allumer. Migration de retrait `20261222180720` |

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
