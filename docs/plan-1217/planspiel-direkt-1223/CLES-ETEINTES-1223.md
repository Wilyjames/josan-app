# Les clés encore éteintes en production (C2-REGISTRE, 23.12., 15:30)

Pour le Chef. Une ligne par clé : ce que vous verriez si on l'allume.
Lu dans la production de 14:19 (version h96j) et dans toutes les branches des deux derniers jours. Ce qui a été allumé après 14:19 n'est pas vu ici.

Quatre clés oubliées ce matin sont déjà allumées : `fix:lesung_vollstaendig_1222`, `fix:planspiel_klingel_1222`, `perf:planspiel_karte_ruhe_1222`, `planspiel:inventar_1222`.

## 1. Oubliées : on peut les allumer maintenant

Le code est en production, la fiche dit oui, et aucune migration n'est à poser. Les deux premières n'étaient sur aucune liste ; la troisième attendait h97 par erreur, son code est déjà là.

| Clé | Ce que le Chef verrait |
|---|---|
| `fix:v2_fahrzeug_plaetze_1222` | Des Schichten ne sont plus dites « nicht möglich » à tort : cinq personnes entrent dans une voiture à cinq places, et une grande équipe peut prendre deux voitures. |
| `planspiel:ressource_grund_1222` | Dans l'ancienne ville, sous « Quartiere », on lit ce qui manque (« Funkgerät: 1 gebraucht, 0 frei »), plus seulement « nicht möglich ». |
| `ma:netz_stumm_1223` | Le Mitarbeiter sur un chantier sans vrai réseau lit après 5 secondes : « Netz antwortet nicht. Deine Eingaben sind gespeichert ». Aujourd'hui, rien ne s'affiche. |
| `planspiel:fassung_einstellen_1223` | Un réglage changé dans le Planspiel change vraiment l'app. Pas oubliée : décidée à 13:20, pas encore allumée à 14:19. |

### Une clé qui a l'air allumée, mais ne fait rien

| Clé | Ce que le Chef verrait |
|---|---|
| `verwaltung:ad4_urlaub_anteilig` | Qui entre ou sort en cours d'année a son congé au prorata, jamais sous le minimum légal. La production dit « an », le code attend « ein ». Décidé : oui. Compté à 14:31 par COORD2 : 0 compte change aujourd'hui. **Écrire « ein » seulement après la pose de la règle corrigée** (`c4/app-entiere-suite-1223`) et la relecture d'A6 : la règle encore en production peut descendre sous le minimum légal. |

J'ai cherché le même défaut dans les 2 202 clés qui valent « an » ou « ein » : c'est la seule trouvée. C'est une lecture du code par programme, pas un essai de chaque clé.

## 2. S'allument après une pose

### Avec h96k (la prochaine)

| Clé | Ce que le Chef verrait | Oui déjà donné ? |
|---|---|---|
| `fix:ln_frisch_nach_urteil_1222` | Un Leistungsnachweis déposé pendant que le bureau décide n'est plus effacé. | la fiche dit oui |
| `start_wiederholt_1223` et `fix:plan_funkloch_1223`, ensemble | Après une coupure, l'app repart seule et rien de saisi n'est perdu. | oui |
| `planspiel:fassung_antwort_1223` | On répond aux propositions du Zwilling sans quitter le Planspiel. | la fiche dit oui |
| `perf:app_tempo_1223` | Au téléphone, les chiffres de la Lage arrivent d'abord, le reste juste après. | la fiche dit oui |
| `css:v2_ueberschriften_1222` | Les petits titres ne sont plus en majuscules. | la fiche dit oui |
| `fix:v2_graph_uk_id_1219` | Deux Unterkünfte du même nom ne sont plus confondues sur la carte. | la fiche dit oui |
| `ma:profil_ohne_akte_1223` | Un compte sans Akte lit quoi faire, au lieu de « Profil nicht gefunden ». | la fiche dit oui |

### Avec h97a (la tête de h97, plus mon lot `c2/rattrapage-1223`)

| Clé | Ce que le Chef verrait | Oui déjà donné ? |
|---|---|---|
| `fix:feld_cursor_1223` | Un curseur posé dans un champ n'efface plus ce qu'un collègue vient d'y écrire. | oui |
| `planspiel:konzept_auftrag_daten_1222` | Un projet porte son « Art des Auftrags » et sa priorité. Migrations 20261223180000 et 181000 d'abord. | la fiche dit oui |
| `fix:controlling_jahreslohn_1223` | Dans « Wirtschaftlichkeit », le travail compte dans « gemessen ». Des chiffres lus chaque jour changent. | oui |
| `vernetzung:wirkung_projekte_1217` | Le Zwilling propose et prépare aussi dans Projekte. Son correctif arrive avec h97. | oui |
| `planung:zutun_vorbei_1223` | « Zu tun » ne compte plus les jours passés. | oui |
| `ketten:ersatz_ruhe_1223` | Le remplaçant qui sort de sa nuit est marqué en orange dès la liste. | oui |
| `abwesenheit:aenderung_glocke_1223` | Une demande de changement d'un congé accordé fait sonner le bureau. | oui |
| `glocke:ma_nachricht_buero_1223` | Le message d'un Mitarbeiter fait sonner l'Einsatzleitung. | oui |
| `lage:baustelle_oeffnet_karte_1223` | Dans la Lage, un appui sur une Baustelle ouvre sa carte. | oui |
| `ressourcen:zuweisen_ab_heute_1223` | Une voiture ou un lit donné mercredi compte à partir de mercredi, plus depuis lundi. | oui |
| `projekte:stammdaten_bearbeiten_1223` | Les données de base d'un projet se corrigent ; plus besoin de tout supprimer. | oui |
| `projekte:abruf_rechnung_vorschlag_1223` | Le numéro de Rechnung est proposé, plus besoin de le taper deux fois. | oui |
| `arbeitsunfall:baustelle_heute_1223` | « Arbeitsunfall melden » propose la Baustelle du jour en un appui. | **pas encore** |
| `lohn:austritt_abwesenheit_1223` et `lohn:nach_austritt_unbezahlt_1223`, ensemble | Lohn : le dernier mois d'un départ est juste, et rien n'est payé après la sortie. | oui, après le nombre de cas |
| `lohn:vertrag_ab_datum_1223` | Lohn : un changement de contrat demande à partir de quand. | oui |
| `lohn:buero_kondition_monat_1223` | Lohn : corriger un ancien mois du Büro garde le salaire déjà prévu ensuite. | oui |
| `lohn:vorschuss_grenze_monat_1223` | Lohn : un Vorschuss reporté se limite à ce que le nouveau mois peut payer. | oui |
| `lohn:nachweis_buero_euro_1223` | Lohn : le Nachweis du Büro montre le montant payé. La paie ne bouge pas. | oui |
| `lohn:datev_stunden_bezahlt_1223` | Lohn : le fichier DATEV ne porte que les heures payées. Aucun euro ne change. | oui |

### Avec les migrations 20261223205000 à 213000

| Clé | Ce que le Chef verrait | Oui déjà donné ? |
|---|---|---|
| `planspiel:fassung_geste_1223` | Un choix fait dans le Planspiel se fait vraiment dans l'app. Le code est déjà là ; décidé « avec le Stopp ». | oui |
| `planspiel:fassung_stopp_1223` | Le bouton Stopp du Planspiel arrête vraiment les automates. Le code est déjà là. | oui |
| `fix:vernetzung_einmal_1223` | Un ordre du Zwilling ne part jamais deux fois, même avec deux fenêtres ouvertes. | la fiche dit oui |

### Avec les lots du compte 4 (pas encore dans une pose)

App entière, `c4/app-entiere-suite-1223` et ses lots :

| Clé | Ce que le Chef verrait | Oui déjà donné ? |
|---|---|---|
| **`urlaub:dezember_korrektur_1223`** | Un congé de décembre corrigé en janvier corrige aussi le report. **À allumer avant le premier « Jahreswechsel buchen ».** | oui |
| **`urlaub:volles_jahr_1223`** | Après une première année incomplète, le compte repart avec le droit entier. **Avant le premier « Jahreswechsel buchen ».** | oui, après relecture (COORD4) |
| `urlaub:uebertrag_minus_1223` | Un report négatif tapé à la main est accepté et dit « im Voraus genommen ». | oui |
| `durchfuehrung:masse_ohne_abwesende_1223` | « Alle offenen als durchgeführt » laisse les malades de côté. | oui |
| `durchfuehrung:abschluss_eine_frage_1223` | Clôturer une Kontrolle demande une fois, plus deux. | **pas encore** |
| `verlauf:personendaten_ohne_wert_1223` | Le Verlauf dit « Telefon geändert », sans montrer le numéro. Migration 20261223520300. | oui |
| `sicherung:ohne_dateien_1223` | Rien à l'écran : la copie de secours ne recopie plus tous les fichiers. | la fiche dit oui |
| `fix:403_cockpit_1223` | Rien à l'écran : une erreur cachée disparaît chez QM et LN-Management. Migration 20261223631000. | la fiche dit oui |
| `ressourcen:info_1223` | Fuhrpark, Material, Unterkunft : une cause = une ligne, avec le prix et un bouton. | ordre INFO-STANDARD |
| `durchfuehrung:lage_zuerst_1223`, `zeiterfassung:lage_zuerst_1223` | En haut de ces deux écrans : la situation en une phrase, le plus pressé d'abord. | ordre INFO-STANDARD |
| `glocke:info_standard_1223` | La cloche dit qui, quoi, quand et ce qui arrive ensuite. | ordre INFO-STANDARD |
| `glocke:erledigt_sieben_1223` | Une cloche réglée se ferme seule chez tout le monde. | oui |
| `ui:tastatur_1223` | Les fenêtres se ferment avec Esc et se parcourent au clavier. | **pas encore** |

Mitarbeiter, `c4/app-ma-1223` :

| Clé | Ce que le Chef verrait | Oui déjà donné ? |
|---|---|---|
| `netz:wieder_lesen_1223` | Au retour du réseau, l'écran montre tout de suite ce qui a changé. | la fiche dit oui |
| `fix:ueberholt_neu_lesen_1223` | Si un collègue a déjà décidé, l'écran se met à jour seul. | la fiche dit oui |
| `app:installieren_menue_1223` | « App installieren » est dans le menu. | oui |

Démarrage, `c4/app-start-tete-1223`, `c4/app-srv-schnell2-lage-1223` et `c4/fix-sitzung-haengt-1223` :

| Clé | Ce que le Chef verrait | Oui déjà donné ? |
|---|---|---|
| `perf:start_lesen_1223` | L'app s'ouvre plus vite. | **PAS avant la réparation** `c4/app-start-lesen-1223` @ 4bf461eb08b (COORD4, 18:52) : sur un appareil partagé, la personne suivante pouvait recevoir pendant 15 secondes des réponses lues pour la première |
| `perf:start_motoren_1223` | L'app s'ouvre plus vite. Rien d'autre ne change. | la fiche dit oui, après la grande série de Z4 |
| `perf:app_start_spaeter_1223` | L'écran d'abord, les chiffres du menu juste après. | oui, après un essai sur un vrai téléphone |
| `josan:oeffnung_buendel_1223` | L'ouverture part en une demande au lieu d'environ 60. Après les deux clés du Zwilling ci-dessous. Migration 20261223632000. | la fiche dit oui |
| `fix:sitzung_haengt_1223` | L'écran « Die Sitzung ließ sich noch nicht laden » ne reste plus bloqué. | la fiche dit oui, après un essai en staging |

Zwilling et Josan, `c4/zwilling-smart-tete-1223` :

| Clé | Ce que le Chef verrait | Oui déjà donné ? |
|---|---|---|
| `zwilling:nach_planspiel_1223` | Les écrans du Zwilling ressemblent au nouveau Planspiel. | après la réception (C4-ABNAHME-3) |
| `josan:zwilling_eins_1223` | Josan et la ville donnent le même chiffre à la même question. | à la pose, dit sa fiche |
| `zwilling:entscheidungen_einsatzleitung_1223` | L'Einsatzleitung voit « Entscheidungen ». Après `zwilling:nach_planspiel_1223`. | oui |
| `fix:netz_schritt_eins_1223` | Deux tâches en attente comptent pour 2, plus pour 14. | oui |
| `fix:vorwarnung_eine_zeile_1223` | Un cas et son avertissement ne comptent plus pour deux. | oui |
| `fix:v2_tuev_je_tag_1223` | Une voiture reste utilisable jusqu'au dernier jour de son TÜV. | oui |
| `zwilling:wege_folge_1223` | Le même « meilleur Weg » partout. À allumer seulement quand la page du Planspiel suit la même règle. | oui |

### Avec les lots du compte 2 (pas encore dans une pose)

| Clé | Ce que le Chef verrait | Oui déjà donné ? |
|---|---|---|
| `planspiel:fassung_alle_profile_1223` | Les 13 autres profils du Büro ont aussi la nouvelle page. Migration 20261223149000. (`c2/profile13-1223`) | la fiche dit oui |
| `planspiel:fassung_projekt_1223` | « Was wäre wenn? » prépare un vrai projet, prérempli. (`c2/sim-frei-1223`) | la fiche dit oui |
| `zwilling:warum_stau_1223` | Une carte dit pourquoi le travail n'avance pas, et chez qui. Migration 142000. (`c2/blockaden-1223`, comme les quatre suivantes) | la fiche dit oui |
| `zwilling:vorschlag_ja_1223` | Une proposition du Zwilling a un bouton « Ja, ausführen ». Migration 140000. | la fiche dit oui |
| `zwilling:ersatz_person_1223` | Un avis sans destinataire arrive chez le remplaçant. Migration 141000. | la fiche dit oui |
| `zwilling:selbst_aufraeumen_1223` | Le Zwilling retire seul ce qui n'a plus de raison. Migrations 140000 et 142000. | la fiche dit oui |
| `zwilling:meldungen_ablegen_1223` | Les vieilles informations de plus de 14 jours quittent la cloche. Migrations 142000 et 143000. | la fiche dit oui |
| `abwesenheit:abgleich_server_1223` | Un congé accordé libère la Schicht, même si personne n'ouvre la semaine. Migration 147000. (`c2/stufe4-1223`) | la fiche dit oui, après 20261223147200 |
| `vernetzung:server_lauf_1223` | Quatre gestes du Zwilling vont au bout même si l'app est fermée. Migration 147100. (`c2/stufe4-1223`) | la fiche dit oui |
| `glocke:weg_ehrlich_1223` | La cloche ouvre la bonne chose, ou dit qui peut l'ouvrir. (`c2/einstellen-1223`, comme les trois suivantes) | la fiche dit oui |
| `glocke:alle_profile_1223` | La cloche montre les messages de tous les profils du compte. | la fiche dit oui |
| `rollen:vertretung_menue_1223` | Qui remplace un profil voit ses écrans. | la fiche dit oui, après l'horloge de C2 et avant le 28.12. |
| `ln:mail_ersatz_lnb_1223` | Responsable absent : le LN-Management envoie le mail. Migration 150200, puis la fonction `ln-mail`. | la fiche dit oui, après 20261223150000 |
| `fix:frist_kunde_1222` | Une Frist pour tout un client. Le bouton manque encore dans la nouvelle page (C2-EINSTELLEN). Migration 20261222181000. | la fiche dit oui |

« Pas encore » veut dire : je n'ai trouvé ni décision écrite, ni « Empfehlung: an » dans la fiche. À trancher par COORD2 avant d'allumer.

## 3. Éteintes exprès

### Les 14 du Chef


On n'y touche pas et on ne repose pas la question. Source : `../compte2/EXIGENCES-CHEF-1221.md`, ligne 74.

| Clé | Ce que ça changerait |
|---|---|
| `netz:testmodus_1201` | Le moteur calculerait tout, mais ne ferait plus rien pour de vrai. |
| `verlauf:kv`, `notifications:kv` | Remettraient l'ancien rangement du journal et des avis. |
| `tagesbericht:datenschutz` | Afficherait la note sur la protection des données ; son texte manque encore. |
| `tagesbericht:aufbewahrung_loeschen` | Effacerait seul les vieux Tagesberichte. |
| `autopilot:geld_1214` | L'autopilote proposerait des écritures d'argent. |
| `planung:arbzg_streng`, `josan.arbzg_tor` | Bloqueraient la planification selon la loi sur le temps de travail. |
| `ln_ma_digital` | Le Mitarbeiter pourrait marquer lui-même un LN « digital erfasst » dans son plan. |
| `ui:responsive_gesamt` | Changerait la mise en page de toute l'app. |
| `hotfix:entlasten_1215` | Remettrait la page d'accueil que le Chef a refusée. |
| `plan:treffpunkt_nur_uk_kraft` | Retirerait à l'Einsatzleitung le droit de changer le Treffpunkt. |
| `planung:woche_archivieren` | Archiverait les semaines passées. |
| `netz:qe_saisie_1202` | Un bouton qui crée d'un clic cinq fiches d'organisation ; sa fiche dit « ne jamais allumer ». |

### Les autres, avec la raison

| Clé | Ce que ça changerait | Pourquoi laisser |
|---|---|---|
| `planung:vertrag_kontingent_sperre_1119` | Interdirait de planifier quelqu'un au-delà de 15 % de plus que son contrat. | Décidé : on avertit, on ne bloque pas. |
| `planspiel:plan_konzept_1222`, avec `planspiel:zugang_1222` | De nouveaux bâtiments et un nouvel accès dans l'ancienne ville. | La nouvelle page du Planspiel les remplace pour la direction. |
| `planspiel:innen_modell_1222`, avec `fix:planspiel_herkunft_1222` et `planspiel:fiche_sechs_gesten_1222` | De nouveaux intérieurs dans l'ancienne ville. | La nouvelle page les montre déjà. |
| `planspiel:wenn_eins_1222`, avec `planspiel:wenn_geld_frisch_1223` et `planspiel:baustelle_weg_1222` | Un seul endroit pour « que se passe-t-il si… » dans l'ancienne ville. | La nouvelle page a sa propre simulation. |
| `planspiel:ville_terrain_namen_1222` | Une plaque de plus sur la carte. | Attend le « VALIDÉ » du Chef sur l'image. |
| `fix:rollen_recht_1219` | Changerait qui peut voir les montants. | Sa fiche déconseille de l'allumer. À décider avec toute la liste des droits. |
| `concept:v2_lesejournal_1222` | Garderait la trace de qui a lu quoi. | L'équipe doit d'abord être informée. |
| `concept:v2_events_factures_1219` | Montrerait les factures et les commandes modifiées dans le jumeau, lecture seule. | Décision du Chef. |
| `fix:ma_suche_ersatz_1218` | Remettrait l'ancienne recherche. | Roue de secours, si la nouvelle tombe. |
| `v2:outbox_idb` | Une autre façon de garder les saisies sur le téléphone. Rien à voir à l'écran. | Attend un essai sur de vrais iPhone. |
| `gf:profil_v2` | Un autre menu pour la direction. | Verrouillée. |
| `rechte:gesundheit_lesen_katalog_1122` | Un droit sur les données de santé, sans effet aujourd'hui. | Verrouillée. |
| `zeit:zf_mineurs` | Un jour de maladie pendant un week-end planifié serait payé ; la pause se saisirait avec les heures. | Verrouillée. |
| `fix:plan_kopie_ursprung_1222`, `lohn:ist_schritte_schreiben_1117` | Rien de plus. | Une autre clé, déjà allumée, fait le même travail. |
| `concept:v2_erstes_bild_1219` | L'app s'ouvrirait sur un autre premier écran selon le profil. | Éteinte exprès ; attend le oui du Chef. |
| `fix:ersatz_echte_personen_1222` | « Wer kann einspringen? » calculerait avec les vraies personnes. | Attend le oui du Chef. |
| `planspiel:wenn_eins_optionen_1222` | Des choix de plus pour « que se passe-t-il si… » dans l'ancienne ville. | La nouvelle page a sa propre simulation. |
| `planspiel:fassung_direkt_1223` | Rien de plus. | `planspiel:fassung_1223`, déjà allumée, ouvre la nouvelle page. |
| `vernetzung:wirkung_lohn_1217` | Le Zwilling préparerait aussi dans Lohn. | Décidé : Lohn reste à la main. |
| `planung:arbzg_nacht`, `planung:arbzg_ausnahme_gf` | Jugeraient aussi le travail de nuit ; la direction pourrait faire une exception. | Vont avec `planung:arbzg_streng`, une des 14. |
| `notifications:purge_gelesen_1216` | Effacerait les vieux avis déjà lus. | Efface des données ; au Chef de dire oui. |
| `auth:ma_sitzung_id` | Deux Mitarbeiter du même nom verraient chacun leur propre Akte. | Attend un contrôle : quelqu'un pourrait voir une autre Akte qu'aujourd'hui (la bonne). |

## 4. Ce ne sont pas des clés à allumer

- **Marchent déjà.** Six rappels du serveur tournent sans clé ; écrire « aus » les arrête en urgence : `bestaetigung:erinnerung_ep_server`, `dokumente:fristen_server`, `ln:unterschrift_server`, `push:abo_erinnerung`, `unterkunft:fristen_server`, `unterweisung:fristen_server`.
- **Bouton du Chef.** `plansperre.haupt_1223` (`c2/sperre-1223`) marche à l'envers : absente, rien ne change ; sur « aus », plus aucun Nachweis ne bloque personne.
- **Se règlent quand on fabrique la version, pas dans l'app** (vitesse seulement) : `perf:css_entfalten_1223` et `perf:brotli_1221` (fiche : oui) ; `perf:css_kritisch_1221`, retirée le 22.12. parce que « Profil wählen » s'affichait sans mise en page, revient quand c'est corrigé ; `perf:huelle_leitstand_1123` et `perf:vendor_export_1216`.
- **Lots de l'ancienne ville jamais posés** : leurs clés sont jugées avec le lot, dans `LOTS-DECISIONS-1223.md`.
