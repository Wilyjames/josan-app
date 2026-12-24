# Contrôle des oublis, 24.12. 16:13 (COORD, outil prod/oublis.py), sur la production d'avant zug18b

À trier par K7 : contenu ailleurs / remplacé / interdit par le Chef (quel ordre) / à poser. Les branches livrées après 15:50 sont pour la plupart déjà dans le train 25 ou prévues pour le 26.

```
04f7760d759 | lots en production 286 | en route 57 | raison 0 | À FAIRE 76
   24.12. 15:58 file 9823b3047bf Glocke an die Disposition, wenn jemand auf « Kannst du einspringen? » antwortet
   24.12. 15:56 c4/alarm-wahr-personen-1224 81e6daaf4a0 Aufgabe « Dokument abgelaufen »: « nicht planbar » nur mit eingeschalteter Sperre ; Banc-Hooks kennen useSyncE
   24.12. 15:55 c4/ruhe-telefon-1224 8ee584e7568 test-61 : dit qu'elle a besoin de la page directe, pour que la série la lance juste
   24.12. 15:55 c4/josan-fragen-1224 0a910d012b5 Josan liest selbst nach (N1) : zweiter Versuch von allein, vier Lagen, vier Sätze ; « nicht eingetragen » stat
   24.12. 15:54 c4/ma3-netz-mitte-1224 0c048acf365 WIP : deux appareils, un seul geste ; « gesendet » quand tout est parti (ma:zwei_geraete_1224, AUS)
   24.12. 15:52 c4/z3-netz-antwortet-nicht-buero-1224 98746be6bda Panne : au bureau aussi, une ligne grise dit que la saisie attend et part seule
   24.12. 15:52 c4/krank-monat-zu-1224 6713cb899c2 Merge branch 'c4/alarm-wahr-personen-1224' into c4/krank-monat-zu-1224
   24.12. 15:52 c4/fonctions-1-bester-plan-senden-1224 0dea673aa29 Wochenplan: der beste Plan zeigt sich von selbst über «Plan senden» (Schalter aus)
   24.12. 15:52 c4/cloches-reglees-1224 a083637cf09 Merge branch 'c4/alarm-wahr-personen-1224' into c4/cloches-reglees-1224
   24.12. 15:45 c4/z1-serveur-plan-1224 6db7dbb7e84 Serveur : les semaines du plan, leur texte écrit une fois (plan_wochen_lesen, 260 → 150 ms pour 26 semaines, m
   24.12. 15:38 c4/josan-lohn-ordres-1224 5bda66fbe35 Josan: Lohn je Baustelle, dieselbe Rechnung wie im Lohn-Monat
   24.12. 15:37 c4/ma-josan-unfall-1224 b48bafd96c4 Josan: ein Unfall, zuerst 112, dann die Verwaltung
   24.12. 15:36 c4/ma-ruhe-mein-1224 e958401b71e Mein digitaler Zwilling : version calme sous zwilling:ruhe_1224 (livrée AUS)
   24.12. 15:35 c4/alertes-choses-1224 0a144b638fa Réunion avec zug21 : le registre vide garde sa propre ligne dans les groupes
   24.12. 15:33 c4/jumeau1-ruhe-1224 61eb4cf83fa ketten.js lit aussi « n % des Vertragswerts abgerechnet » (nouvelle phrase de l'app quand les heures depassent
   24.12. 15:30 c4/seite-ruhe-1224 c9a24c8ff12 Page calme : réunion avec JUMEAU-1, morceau 7 ; hors clé : une facture impayée dit « Zahlung offen »
   24.12. 15:01 c4/ruhe-app-1224 f7a89a1c585 Ville calme : la clé zwilling:ruhe_1224 (éteinte) passe à la page
   24.12. 15:01 c4/k7-s1-securite-1224 0b78fa7098a K7 S1 : lignes (RLS), dépôts de fichiers, contenus d'autrui — les essais (données inventées)
   24.12. 14:57 c4/ma-ruhe-schluessel-1224 ef314edc8e5 Digitaler Zwilling: der Schalter zwilling:ruhe_1224 (aus) reist als Marke zur Seite (MA-TELEFON)
   24.12. 14:20 c4/z1-worte-1224 530c362e66f Réunion : production b82c89ca18d
   24.12. 14:05 c4/gardes-reste-1224 ff55bfa83f3 Trois commits du matin nommés dans la bonne liste ; ma-optionen vert sur toute sa fenêtre
   24.12. 14:04 c4/lohn-rueckgabe-zeichen-1224 67349279a46 Lohn : ce qui est rendu à une personne porte un + à l'écran, et Josan dit « zurück » au lieu de « Abzug » (n'a
   24.12. 13:57 c4/buero-listen-ganz-1224 506e683255f Bureau : listes entières de nouveau dans la Projektierung (toutes les Schichten sans Sicherungsplan) et la Mat
   24.12. 13:54 c4/k7-panne-1224 21f295d5154 Banc : le double PostgREST sait lire « daten->>clé »
   24.12. 13:53 c4/panne-gespeichert-1224 462d1d3f5ae Fuhrpark, Kraftstoff : « gespeichert » erst, wenn der Server es hat
   24.12. 13:52 file e8c52ece94e Réunion : les deux trous Krank réparés, sur zug12 (8bf88bcc524)
   24.12. 13:46 c4/paie-lot3-1224 ad9bb4ce833 Lot 3 : registres réancrés et refaits
   24.12. 13:40 c4/paie-leitstand-lot2-1224 3848fdbca5c Merge commit 'refs/prod/lot2' into leitstand
   24.12. 13:22 c4/fonctions-2-telefon-offen-1224 76c8901e6cc Telefon: Filter des LN-Postfachs, die Woche der Leistungsnachweise und kurze Listen in Unterkunft, Fahrgemeins
   24.12. 13:11 c4/telefon-listen-offen-1224 b5b135a01bf Réunion avec la production 037ea0735a4 ; feuille critique régénérée
   24.12. 13:06 c4/fonctions-2-stamm-1224 ff7b273f9fa Réunion de be91c3880f6 (Stammdaten wie am 22.12., h135) avec la production h176 ; registres et feuille critiqu
   24.12. 12:51 c4/h98-josan-tag-1224 d8f1d351a1a Réunion de zug4 (217c0126b71) dans Josan unterwegs : « Kannst du … ? » de S1 et la voix ensemble, le second es
   24.12. 12:50 c4/stufe-rueck-steuerung-1224 a50d3eeb1c0 Migration umnummeriert: 20261224004100
   24.12. 12:31 c4/lohn-ablage-monat-h176-1224 4ce353dee39 Réunit la production h198 (e5acfea4572)
   24.12. 12:23 c4/ma-lohn-wege-1224 fec07b705c3 Abwesenheiten : la liste des jours en cause à la taille du texte
   24.12. 12:06 c4/suche-panne-1224 ea4d7edd5c6 Josan bei Panne : keine Zahl mehr aus einer Liste, die nicht gelesen wurde (Anträge, Zusagen, frei) ; die Ents
   24.12. 12:04 c4/s1-panne-suche-1224 26f0db0922e Josan bei Panne : keine Zahl mehr aus einer Liste, die nicht gelesen wurde (Anträge, Zusagen, frei) ; die Ents
   24.12. 11:54 c4/z5-probe-1224 ac841f1b5c2 Essai Z5 : h192-1224 (e2c81c747d7cc4a560c145dfb6c4a09ffe2602ac)
   24.12. 11:53 c4/jumeau2-vorlieben-server-1224 187186bb64e Vorlieben (Konzept 7.3): die drei Server-Funktionen, die der Schirm ruft, als Migration 20261224003900
   24.12. 10:10 c4/s2-panne-1224 2da0253ddf4 WIP S2 : banc de panne (une source illisible à la fois) et premiers résultats, à reprendre
   24.12. 10:08 c4/ma-recette-1223 0b1b125242b WIP épreuves : cartes de clés corrigées et parcours, pour la reprise
   24.12. 10:06 c4/blatt-fuss-1224 b4806b14fc5 WIP · Feuilles : le bouton final reste visible en bas (Übergabeprotokoll, Verlust melden, Tag duplizieren, Sch
   24.12. 10:04 c4/direkt-abnahme3-1223 0e4eeba537c WIP C4-ABNAHME-3 : outils d'essai pour la reprise
   24.12. 10:03 c4/z2-rouges-wip-1224 43cfedead4b WIP : ma-optionen, la fusion 6691e343501 nommée (pour S1)
   24.12. 10:03 c4/app-recette-1223 65017ad0aad WIP RECETTE : outils, clés et relevés du compte des écrans, pour la reprise
   24.12. 09:57 c4/lohn-ablage-monat-1224 1589e9bfa6f Lohnabrechnung hochladen : le champ « Monat » propose le mois qui vient d'être fermé
   24.12. 09:49 c4/z3-wip-essai-1224 9311812ce8e Merge commit 'ceea9d6525e' into HEAD
   24.12. 09:45 c4/zug-07-1224 9f1c317b3da Zug 07 : Projekte, Projektierung (7b4bff24135cd98c99027165b56a045d0b3e582a) réuni sur la tête qui précède
   24.12. 09:31 c4/fuhrpark-platz-offen-1224 189bc16bd22 Merge commit 'fc109d2b8fa' into HEAD
   24.12. 09:29 c4/ein-block-spaeter-1224 05436c62443 R38 : dans le bloc unique, « Später » garde « Dossier öffnen » et dit jusqu'à quand le cas est rangé
   24.12. 09:26 c4/s2-postfach-filter-1224 0090f6153ba Postfach au téléphone : les filtres de la liste des LN de nouveau tous visibles (00fa4b61903, réuni avec h157)
   24.12. 09:20 c4/zurueck-telefon-h108-1224 488ada20abf Réunion avec la production 26e20f8439e (C4)
   24.12. 09:12 c4/j5-serverpanne-1224 24c65c94d01 J5: Zusammenführung mit der Produktion
   24.12. 09:11 c4/h104-gesundheit-vertretung-1224 e2158bba1a0 Cloche médicale : seulement les notifications à venir, aucune ancienne réécrite ; inverse complet
   24.12. 09:07 c4/z0-schritte-zurueck-1224 91dc750c0a2 Production du 24.12., 09:00 (e6c08ed7f9b), réunie
   24.12. 08:58 c4/seite-eins-1224 033e6029b6a Digitaler Zwilling : page rebâtie (source c4/seite-1223 @ 14a2fdab94e, app b69cbe34f39)
   24.12. 08:50 c4/lage-alles-sichtbar-1224 cc93cfc98b0 Lage : les vues d'avant se posent 1,5 s après le haut, pour ne pas le ralentir au téléphone
   24.12. 08:40 c4/ecran-planungsassistent-1224 f3540e01d61 Wochenplan: die vier Reiter des Planungsassistenten sind wieder zu sehen
   24.12. 08:30 c4/h98-ln-vorbereitet-1224 9a21ccce77d LNW-Vorbereitung : les LN préparés des projets sont de nouveau là, avec leur nom ; la règle « kein Sakra am Bü
   24.12. 08:26 c4/paie-textes-1224 f0e275c6208 Lohn : une règle de Zuschlag ne change plus un mois clos (taux, Aktiv, gültig ab, suppression) : refus dit, ri
   24.12. 08:00 c4/h98-dispo-tag-1224 09ae299856b Garde des écrans vides : la question du client et la carte du prochain pas y sont nommées
   24.12. 07:51 c4/h98-zahl-fertig-1224 2ae079d0f8c Test g2 : la somme du groupe vient de menueGanz (zahlFertig)
   24.12. 07:49 c4/material-echtzeit-1224 bd22cfb0bdf x
   24.12. 07:46 c4/material-plan-telefon-1224 f5ece4c620c Material au téléphone : une position planifiée tient en trois lignes, tout se lit, la semaine retrouve sa long
   24.12. 07:43 c4/zurueck-telefon-alle-1224 be50ae2c882 m
   24.12. 07:37 c4/h98-nachtrag-stufe-bank-1224 836a27bec7e Banc : la Stufe du Nachtrag, avant et après 20261223422000, jouée sur la base du banc
   24.12. 07:36 c4/k11-css-mitte-1224 6aee033cf92 CSS : deux formes de sélecteurs de plus dépliées au build ; recalcul de la page −20 % sur la Lage, −34 % sur l
   24.12. 07:34 c4/zurueck-postfach-filter-1224 7a2b3c005ba Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com> Claude-Session: https://claude.ai/code/session_016ocQJ
   24.12. 07:34 c4/lot-ja-recht-1224 e3a244494f6 20261224001700 : « Ja » à un ordre, le droit se vérifie d'abord
   24.12. 07:30 c4/namensgleiche-1224 109bd6646e1 Registres refaits sur la réunion ; 34 fichiers de paie et cinq fichiers d'écran lus et inscrits
   24.12. 07:27 c4/h98-erste-oeffnung-app-1224 0435e57e58a WIP vorab
   24.12. 07:06 c4/josan-neu-verwaltung-1224 192dc9a1199 Josan : zwanzig gesprochene Fragen für die Statistik ; die Marge eines Kunden findet seine Baustellen
   24.12. 06:59 c4/h98-schnell-3-1224 020280a3279 20261224001600 : Stufe 5, le seuil cherché seulement là où il peut exister ; banc des trois lectures
   24.12. 06:58 c4/h98-listen-telefon-1224 6dd19e09d4d Réunion avec c4/h98-naechste-1224 e95490ce4d8 (C4)
   24.12. 06:02 c4/josan-neu-fahrgemeinschaft-1224 76b6f2d80bf Josan : zwanzig gesprochene Fragen für die Fahrgemeinschaft
   24.12. 05:44 c4/coord4-hot-sicherung-1224 576d29c5e80 Suite : Josan sur la route, 7065af8b6c0
clés du code allumées 1199 | pas allumées 40 dont sans raison 40
   autopilot:geld_1214 « aus » dans la base
   autopilot:kommunikation_1214 jamais posée
   autopilot:planung_1214 jamais posée
   concept:geplant_im_band_1214 jamais posée
   concept:v2_erstes_bild_1219 « aus » dans la base
   concept:v2_events_factures_1219 jamais posée
   css:info_unten_1223 jamais posée
   fix:ma_suche_ersatz_1218 jamais posée
   fix:rollen_recht_1219 jamais posée
   hotfix:entlasten_1215 « aus » dans la base
   josan:lese_stufen_1223 jamais posée
   josan:zahl_ganz_1224 jamais posée
   josan:zwilling_katalog_1223 jamais posée
   ln:box_datei_zuerst_1223 jamais posée
   lohn:vertrag_anteilig_1223 jamais posée
   ma:platz_1223 jamais posée
   nav:audit_probe_1223 jamais posée
   nav:mitte_je_profil_1223 jamais posée
   netz:qe_saisie_1202 « aus » dans la base
   netz:testmodus_1201 « aus » dans la base
   notifications:purge_gelesen_1216 jamais posée
   perf:brotli_1221 jamais posée
   perf:css_datei_1223 jamais posée
   perf:css_entfalten_1223 jamais posée
   perf:css_kritisch_1221 jamais posée
   perf:ma_leicht_1223 jamais posée
   perf:vendor_export_1216 jamais posée
   planspiel:direkt_vorrat_aus_1223 jamais posée
   planspiel:innen_1218 jamais posée
   planspiel:rechte_pult_1223 jamais posée
   pose:c2_draehte_ja_1221 jamais posée
   projekte:nachtrag_teilbetrag_1204 jamais posée
   ressourcen:platz_1223 jamais posée
   seite:ein_block_1224 jamais posée
   verlauf:personendaten_ohne_wert_1223 jamais posée
   vernetzung:wirkung_lohn_1217 jamais posée
   zwilling:entscheidungen_einsatzleitung_1223 jamais posée
   zwilling:ja_nur_zustaendige_1223 jamais posée
   zwilling:material_klassement_1213 jamais posée
   zwilling:zustand_1213 jamais posée

[exited with code 0]
```
