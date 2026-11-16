# Bilan 39 (CTRL) — gel 4672bbf22b — lignes P2+ (P1 = M5)

Lecture seule. Tous les sha cités sont des ancêtres de 4672bbf22b (vérifié par `git merge-base --is-ancestor` ou présents dans `git log 4672bbf22b`). Toutes les lignes fichier:ligne sont lues au gel. « Carte prod » = read-from-prod-20261116T0720Z.json (clé absente = éteinte). VAGUES-43 change pendant la lecture : je cite la vague, pas le numéro de ligne.

P2 A1 | LIVRÉ ÉTEINT | ee8d1aa51b ; src/lib/rechte.js:245 (clé rechte.je_konto) ; src/modules/rechte/RechteMatrix.jsx:146 (sans la clé, l'onglet n'est pas monté) ; clé absente de la carte prod ; INVENTAIRE-CLES-43:171 (À TRANCHER) ; VAGUES-43 V5
P2 A2 | LIVRÉ ÉTEINT | d6a8c94733 ; src/modules/rechte/RechteJeKonto.jsx:91 ; même onglet, même clé rechte.je_konto (RechteMatrix.jsx:146) ; VAGUES-43 V5
P2 A3 | LIVRÉ ÉTEINT | 036be55f38 (+ correctif ea65521fc4) ; src/lib/rechteSpeicher.js:142 et :147 (clé rechte:menue_erst_nach_tabelle, absente de la carte prod, ABSENTE aussi d'INVENTAIRE-CLES-43 et de VAGUES-43 : trou de l'inventaire à signaler) ; 2e clé rechte:modul_kein_gemeinsam : src/lib/rechteModule.js:32, INVENTAIRE-CLES-43:172, VAGUES-43 V5
P2 A4 | INCERTAIN | code présent : b851479f8c ; src/lib/rechteKatalog.js:198 ; supabase/migrations/20261113432920_t1_koord_aufgaben_garde.sql:25 (porte C15 e18_01, scharf = false par défaut). Manque : l'état de la porte e18_01 en prod (table C15, hors carte read_from, absente d'INVENTAIRE-CLES-43 et de VAGUES-43) et la preuve que 432920 est posée en base (voir D10)
P2 D1 | LIVRÉ | e80fdb44ef ; supabase/migrations/20261113433070_d8_e1_schichten_presence_ohne_zuweisungen.sql:42 et supabase/migrations/20261113433080_d8_e3_push_nicht_stoeren_ohne_zuweisungen.sql présents au gel
P2 D10 | GESTE EN ATTENTE | plan/PLAN-2-DROITS-SERVEUR.md:92 (pose hors ordre, `db push --include-all` après dry-run vérifié) ; qui : M4 avec A.mig (controle/VERLAUF-CTRL.md:2890) ; controle/REGLE-TRAINS.md:15 (à contrôler à chaque pose). Aucune preuve de pose trouvée
P2 F1 | ABANDONNÉ | plan/DECISIONS-PROPRIETAIRE.md:595 (sauvegarde de nuit arrêtée le 15.11, export R2 annulé) ; le code reste au gel : 4b132b3d3f, workers/sicherung/src/index.js
P3 P01 | LIVRÉ ÉTEINT | c7399935ec ; src/modules/bautagebuch/logic.js:15 (doku:bautagebuch) ; absente carte prod ; VAGUES-43 V1
P3 P02 | LIVRÉ ÉTEINT | d3f671a8a5 ; src/modules/arbeitsunfall/logic.js:19 (ma:arbeitsunfall) + src/modules/arbeitsunfall/warteschlange.js ; absente carte prod ; VAGUES-43 V1
P3 P03 | LIVRÉ | c28e43e91e ; src/legacy/App.jsx:5587 (ancre schale-abmelden)
P3 P04 | LIVRÉ | cbc4410971 ; src/legacy/App.jsx:6136 et :5810
P3 P05 | LIVRÉ | ef9e8c791d ; src/legacy/App.jsx:19962 ; src/modules/ma-design/MaHeute.jsx:454
P3 P06 | LIVRÉ | 536a7f2678 ; src/modules/gemeinsam/ModulBereiche.jsx:17
P3 P07 | LIVRÉ ÉTEINT | 354fa246b7 ; src/modules/mitteilungen/eigeneNachricht.js:17 (komm:nur_eigene_nachrichten) ; absente carte prod ; VAGUES-43 V1
P3 P08 | LIVRÉ | 974e2ca0ca ; banc src/modules/maDesign2/__tests__/d10-stunden-v5-couvert.test.js:2
P3 P09 | LIVRÉ | 783a1d0973 ; src/modules/unterkunft/buchhaltung.js:81 ; src/modules/dateien/logic.js:311
P3 P10 | LIVRÉ ÉTEINT | 11726733ea ; src/modules/assistent/handeln.js:218 (josan.antrag_arten) ; src/legacy/App.jsx:258 ; absente carte prod ; VAGUES-43 V1
P3 P11 | LIVRÉ | 60a5a59a44 ; src/modules/gemeinsam/zentraleBand.css:24
P3 P12 | LIVRÉ | d69dbff141 ; src/modules/ma/MaPlan.jsx:77
P3 P13 | LIVRÉ ÉTEINT | 4131f8093b ; src/modules/gemeinsam/FehlerZustand.jsx:20 (ui:fehlerzustand ; le registre ne cite pas de clé, le code en lit une) ; INVENTAIRE-CLES-43:199 ; VAGUES-43 V5
P3 P14 | LIVRÉ ÉTEINT | 0d5d3fa63d ; src/modules/gemeinsam/barrierefrei.js:19 (ui:barrierefrei) ; src/modules/gemeinsam/zentraleKopf.js (ui:zentrale_kopf) ; absentes carte prod ; VAGUES-43 V1
P3 P15 | LIVRÉ ÉTEINT | 648f2bc3ba ; src/lib/dokument/schonUnterwegsStreng.js:46 (dokumente:schon_unterwegs_streng) ; VAGUES-43 V1 ; le reste des n°48–59 est sans clé (src/lib/dokument/korrektur.js, banc src/lib/dokument/__tests__/l-revue-b-eine-korrektur-ohne-zeile-trifft-nicht-die-erste…)
P3 P16 | LIVRÉ | a01e95f809, a75180d367, 1a05a2e23b ; src/modules/stammdaten/StammdatenSchirm.jsx:820, :772, :557
P3 P17 | LIVRÉ | 3425693fe6 ; src/modules/ln/components/ErloesSchirm.jsx:120
P4 GF-01 | LIVRÉ ÉTEINT | 6d65918217 ; src/modules/koordination/components/GfAufgabenblick.jsx:6 ; clé gf:profil_v2 lue src/lib/roles.js:670 ; INVENTAIRE-CLES-43:80 ; VAGUES-43 V5
P4 GF-02 | LIVRÉ ÉTEINT | 6d65918217 ; src/modules/koordination/gfLeitlinien.js + components/GfLeitlinien.jsx ; migrations 432570 et 432620 présentes ; clé gf:profil_v2 ; VAGUES-43 V5
P4 GF-03 | LIVRÉ | 354fa246b7 (+ af43abad98) ; src/modules/mitteilungen/MsgsView.jsx:3
P4 GF-09 | LIVRÉ ÉTEINT | 4131f8093b ; src/modules/koordination/components/GfCockpit.jsx:105 ; FehlerZustand.jsx:20 (ui:fehlerzustand) ; INVENTAIRE-CLES-43:199 ; VAGUES-43 V5
P4 GF-16 | INCERTAIN | même code que P2 A4 : b851479f8c ; rechteKatalog.js:198 ; migration 432920:25 (porte C15 e18_01, scharf = false). Manque : état de la porte en prod et preuve de pose de 432920
P4 GF-18 | LIVRÉ ÉTEINT | 10614ece4e ; src/modules/koordination/hooks.js:16 (koordination:loeschen_nur_poseur) ; INVENTAIRE-CLES-43:93 ; VAGUES-43 V5 ; part sans clé : components/BerichtLeser.jsx:340
P4 SM-01 | LIVRÉ ÉTEINT | dbdebc79b4 ; src/modules/smart/kiSchalter.js:20 (smart.ki_knopf) ; migration 432960 ; INVENTAIRE-CLES-43:177 ; VAGUES-43 V5
P4 SM-02 | LIVRÉ ÉTEINT | 11726733ea ; src/modules/assistent/handeln.js:218 : Krank et Material exigent josan.antrag_arten (absente carte prod ; josan.handeln est « ein ») ; VAGUES-43 V1
P4 SM-03 | LIVRÉ | 0087afc9fd ; src/lib/audit/kennzahlen.js:183 ; lu aussi sans clé par src/modules/audit/parcours.js:34 (josan.vorwarnen « aus » en prod, EXCLU dans VAGUES-43, ne touche que vorwarnen.js)
P4 SM-13 | LIVRÉ | 815f356316 ; src/lib/assistent/dauerauftraege.js:235 ; src/lib/assistent/lesehilfe.js:138
P4 SM-17 | LIVRÉ ÉTEINT | d5ce4d6d06 (G1/G2/G4), b18578a25a (G5–G7), de9dcaec91 (G8) ; src/modules/assistent/josanSchalter.js:23 : G5–G7 sous josan.dimensionen, absente carte prod, INVENTAIRE-CLES-43:84, VAGUES-43 V5 ; josan.woher/zustaendig/lernen sont « ein » en prod ; G3 = SM-02
P4 PN-12 | LIVRÉ ÉTEINT | = P3 P01 : c7399935ec ; src/modules/bautagebuch/logic.js:15 ; VAGUES-43 V1
P4 PN-15 | LIVRÉ | 815f356316 ; src/lib/adresseUmbenennen.js:20 ; src/lib/baustellen-adresse.js:91
P4 ST-01 | LIVRÉ | 85c4d70bba ; src/modules/statistik/wirtschaft.js:1469
P4 ST-09 | LIVRÉ | 3425693fe6 ; src/modules/ln/components/ErloesSchirm.jsx:120
P4 MT-11 | LIVRÉ | 42bf1dd351 ; src/modules/material/components/MaterialModulKopf.jsx:64 ; src/modules/kraftstoff/buchhaltung.js:22
P4 KS-01 | LIVRÉ ÉTEINT | ec626b1503 ; src/modules/kraftstoff/repository.js:2851 ; migration 432930 ; INVENTAIRE-CLES-43:100 ; VAGUES-43 V5
P4 KS-05 | LIVRÉ | e0744362ca ; src/modules/kraftstoff/components/VerbrauchWoche.jsx:34 ; migration 402140 ; kraftstoff:alarm_server = « an » sur la carte prod
P4 FZ-15 | LIVRÉ ÉTEINT | 346b27c59c ; src/lib/roles.js:570 (fuhrpark:team_sicht) ; INVENTAIRE-CLES-43:76 ; VAGUES-43 V5
P4 UK-02 | LIVRÉ ÉTEINT | 83abfe2313 ; src/modules/unterkunft/kautionSchluessel.js:30 ; INVENTAIRE-CLES-43:204 ; VAGUES-43 V5
P4 UK-03 | LIVRÉ | = P3 P09 : 783a1d0973 ; src/modules/unterkunft/buchhaltung.js:81 ; src/modules/dateien/logic.js:311
P4 UK-04 | LIVRÉ ÉTEINT | 6a621513b9 ; src/modules/dokumentation/buecher/unterkunft.js:41 ; src/modules/unterkunft/logic.js:661 (unterkunft:miete_anteilig ; le registre ne cite pas de clé) ; INVENTAIRE-CLES-43:206 HORS (après 43)
P4 VW-01 | LIVRÉ ÉTEINT | 70a18ba19f ; src/modules/verwaltung/bestandsschutzErneuerung.js:25 et src/modules/verwaltung/schulungMonatZu.js:18 ; INVENTAIRE-CLES-43:214 et :215 ; VAGUES-43 V5 ; la clé « av12 » du plan n'existe pas dans le code (AV-12 = banc seul)
P4 VW-07 | LIVRÉ | 9d30a84732 ; src/modules/verwaltung/components/VerwaltungBereich.jsx:207
P4 VW-08 | LIVRÉ | a01e95f809 ; src/modules/stammdaten/StammdatenSchirm.jsx:820
P4 VW-09 | LIVRÉ | a75180d367 ; src/modules/stammdaten/StammdatenSchirm.jsx:772
P4 VW-10 | LIVRÉ | 1a05a2e23b ; src/modules/stammdaten/StammdatenSchirm.jsx:557
P4 VW-12 | LIVRÉ | c16096c437 ; src/components/ZahlFeld.jsx:2

## Total (52 lignes)
- LIVRÉ : 25
- LIVRÉ ÉTEINT : 23
- GESTE EN ATTENTE : 1 (P2 D10)
- MANQUANT : 0
- ABANDONNÉ : 1 (P2 F1)
- INCERTAIN : 2 (P2 A4, P4 GF-16)
