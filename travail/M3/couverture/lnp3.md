# Passe 3 de couverture : TRAIN-42, 1re moitié (45 lignes), M3.lnp3

Méthode :
- Lecture seule, par CONTENU, dans origin/m4/train42-cand-v2-1114 @62841b3bc4.
- Dernière migration présente : 20261113433310.
- Format : PRÉSENT @fichier:ligne, ou ABSENT + porteur au registre.
- PARTIEL = une part est là, une autre manque.
- GESTE = action dans l'app ou rapport : rien à chercher dans le code.

| l. | Ligne | Résultat |
|---|---|---|
| 1 | P1 P47 Teamleiter paie (migration role_permissions) | ABSENT : aucune migration Teamleiter/paie dans le candidat (rien après 433310). Porteur : LD |
| 2 | P1 P48 GF dans le droit Urlaub | ABSENT : aucune migration ni ligne rechteKatalog. Porteur : LD |
| 4 | P1 P50 E4 tableau paie prod / documents | GESTE / rapport (42 rapport, 43 gestes) : pas de code attendu. Script de lecture non trouvé. Porteur : m3/t41-plan-a-1114 |
| 5 | P1 P51 « P0 » des 2 Main KORIDOR KW47 | GESTE dans l'app (lohn:ohne_pause_schicht déjà AN) : rien dans le code. Porteur : m3/t41-plan-a-1114 |
| 6 | P1 P52 R5-15 revue des pointages | GESTE (Lohn-Manager) : rien dans le code. Porteur : m3/t41-plan-b-1114 |
| 7 | P1 P53 Wortlaut règle n°560 | PRÉSENT @docs/ANFORDERUNGEN-WORTLAUT.md:9651 (cand42-v2 @30d8f7acd0 et cand41-v2), bf82ccef5a du 13.11 — CORRIGÉ 18:38Z (signalé par plan-a), l'ancien « ABSENT » était faux |
| 12 | P1 P58 fn-retours antrag:neu | PRÉSENT @src/modules/abwesenheit/repository.js:260, sous abwesenheit:zurueck_ehrlich (@src/modules/abwesenheit/luSchalter.js:18) (cand42-v2 @62841b3bc4) |
| 15 | P1 P61 C2Vorschuss jamais testée | À CONTRÔLER, essai réel (pas de code attendu). La feuille est câblée : @src/modules/ma-einreichen/MaC2Antrag.jsx:21 (SICHT.vorschuss) et @ma-c2-verdrahtung.js:33 (pièce jointe). Porteur : LU |
| 16 | P2 A9 masque du permis côté client | PARTIEL : refus avant écriture sans le droit @src/modules/fuhrpark/components/FuhrparkBereich.jsx:951 (darfFs, FS_PFLEGE_REFUS) ; fuehrerscheinRecht.js de la source absent. Lecture de la base non masquée : à juger. Porteur : — |
| 17 | P2 A11 Teamleiter et paie | ABSENT : roles.js sans changement Teamleiter/lohn, migration 433390 absente. Porteur : jeton (roles.js) + SQL |
| 18 | P2 A12 matrice B4 (QM medizinisch, TL verdienst) | ABSENT : migration 433400 absente. Porteur : jeton + SQL |
| 19 | P2 A16 seul schreiben.plan écrit le plan | ABSENT : migration 433310 du plan absente. Le numéro 433310 du candidat est un AUTRE item (b5_urlaubkuerzung_entscheidung) : collision de numéro à signaler à A.mig. Porteur : SQL |
| 20 | P2 A17 cloches des veilleurs liées au droit | ABSENT : migration 433330 absente. Porteur : SQL |
| 21 | P2 A18 correction « feld » sous dateien | PRÉSENT @src/lib/dokument/ablage.js:1135, sous dokumente:korrektur_feld_recht (cand42-v2 @62841b3bc4) |
| 22 | P2 A19 fil archivé / message retiré, verrou serveur | ABSENT : migration 433410 absente. Porteur : SQL |
| 23 | P2 A20 file:a1 écrit par un salarié | ABSENT : migration 433420 absente. Porteur : SQL |
| 24 | P2 A21 id chat préfixé + limite de débit | PARTIEL : client PRÉSENT @src/modules/chat/gruppen.js:32 (P101, sous chat:teamchat_id_drossel) ; migration serveur 20261113433740 ABSENTE du candidat. Porteur : SQL (A.mig) |
| 25 | P2 A22 restes audit-droits | PARTIEL : message PRÉSENT @src/lib/fehlerKlartext.js:226 (A22 (42)) ; migration 433430 (clé conf) ABSENTE. Porteur : SQL |
| 28 | P2 B2 masque Lohn du Verlauf (G10) | PREUVE SEULE : déjà couvert par 431350 (verlauf:lohn_verdeckt = an). La tranche KV (③ de G10) reste à prouver par un banc. Porteur : BANCS |
| 29 | P2 B4 fakt pseudonymes Wiedervorlage | PRÉSENT @src/modules/datencenter/zurueckstellung.js:26, sous datencenter:fakt_ohne_ids (l.12) (cand42-v2 @62841b3bc4) |
| 30 | P2 B5 planErledigt survit à la fermeture | PRÉSENT @src/modules/datencenter/planErledigt.js:31 (datencenter:plan_erledigt_bleibt), lu @DatencenterSituationen.jsx:30 (cand42-v2 @62841b3bc4) |
| 37 | P2 B17 « abwesend » aussi pour les congés | PRÉSENT @src/modules/dispoteam/komm/kommRubriken.js:91, sous komm:abwesenheit_maske (l.17) (cand42-v2 @62841b3bc4) |
| 46 | P2 H7 Profil MA, Lohnabrechnungen/Unterweisungen 5 min | PRÉSENT @src/modules/lohn/meineAbrechnungen.js:28 et @src/lib/eigene-unterweisungen.js:68 (H7, train 42) (cand42-v2 @62841b3bc4) |
| 54 | P2 K3 angle mort IDIOM.anhaengen | À JUGER : anhaengenGeklammert existe @scripts/v10/gardes/gate-sweep.mjs:250 depuis le 16.10 (1eb4bb1a55). L'angle mort « T50 file commune » de la ligne n'est pas identifié. Porteur : DIAG |
| 26 | P2 A23 bancs droits jamais écrits (mi-T4/T5, zz-rv-t5, R8 m1–m4) | ABSENT : aucun banc ne porte ces noms dans src/__tests__. Porteur : BANCS |
| 27 | P2 A24 requête de comptage des clés parasites (D16) | ABSENT : aucun script D16 dans scripts/ (« parasite » n'apparaît que dans moteur/oeil, sans rapport). Porteur : BANCS |
| 31 | P2 B6 Schichten non envoyées côté serveur (state:wa) | ABSENT : migration 433350 absente (rien après 433310). Porteur : SQL |
| 32 | P2 B7 cacher state:wa_ohne au MA | ABSENT : va avec B6, aucune migration. Porteur : SQL |
| 33 | P2 B9 errorLog coupe aussi les URL relatives | ABSENT : seule la regex des URL ABSOLUES existe @src/modules/diagnose/errorLog.js:117 (URL_PARAM_RE exige « scheme:// ») ; les relatives ne sont pas coupées. Porteur : DIAG |
| 34 | P2 B10 e-mail utilisé comme nom (wer, setVerlaufAkteur) | À JUGER : App.jsx:1346-1349 pose setVerlaufAkteur depuis session.name ; le repli e-mail de T39 App.jsx:1350/1379 n'est pas tranché ici. Fichier à jeton. Porteur : jeton |
| 35 | P2 B13 Notfallkontakt « qui voit » aligné sur role_permissions | ABSENT : src/modules/verwaltung/notfallkontakt.js n'existe pas dans le candidat (source feat/qcm-pa1 non reprise). Porteur : jeton |
| 36 | P2 B14 médical : examinateur et note masqués sans droit | À JUGER, probablement ABSENT : medizinSicht.js existe (@src/modules/verwaltung/medizinSicht.js:57, base plus ancienne) sans masque nommé de l'examinateur ni de la note. Porteur : — |
| 38 | P2 C10 compte sans fiche : plus « Profil nicht gefunden » seul | ABSENT : texte nu toujours là @src/modules/ma-profil/ProfilMaquette.jsx:166 et @src/legacy/App.jsx:21616. Porteur : AUTH |
| 39 | P2 C11 miroir local marqué par compte | ABSENT : aucun spiegelKonto dans src/lib ni dans AuthGate. Porteur : AUTH |
| 41 | P2 E3 ZEILE-C « Blob aus » par domaine | ABSENT : aucune kv_blob_aus, migrations 433360 et 433370 absentes. Porteur : LIGNES |
| 42 | P2 E4 AZK-Einstellungen copie serveur en lignes + KERN | PARTIEL : migration 20261113433305_p26_kvs_azkeinstellungen PRÉSENTE (part P1 P26) et source « azkeinstellungen » @src/data/kvLeseQuellen.js:207 ; migration 433380 (KERN) ABSENTE. Porteur : LIGNES |
| 43 | P2 F4 Verlauf : akteur = la personne | Porteur VERLAUF (M4). Relecture contre le 41 v2 en cours (SUIVI l.571) : non jugé ici. |
| 44 | P2 F8 sammleBackup avec les notes H3 | À JUGER : baustelleCascade.js passe par sammleBackupSicher @src/lib/baustelleCascade.js:3077 ; l'inclusion des notes H3 n'est pas visible. Porteur : VERLAUF |
| 47 | P2 H9 mesures jamais faites (Verlauf 10–25 s…) | GESTE / mesure : pas de code attendu. Porteur : PERF |
| 48 | P2 I1 46 messages par fehlerKlartext (29 modules) | À JUGER : programme module par module, fehlerKlartext existe (@src/lib/fehlerKlartext.js) ; source fix/luecken-fehlertexte-k1 non reprise d'un bloc ; le compte des 46 n'est pas refait ici. Porteur : FEHLER |
| 49 | P2 I2 canal meta.lesefehler | ABSENT : aucun meta.lesefehler dans src/data/queryClient.js ni src/lib ; « lesefehler » n'y est qu'un champ local d'unterschriftNachpruefen.js. Porteur : FEHLER |
| 50 | P2 I4 listes vides « Konnte nicht geladen werden » + « Erneut laden » | PARTIEL : le composant existe @src/components/LeseFehler.jsx:30 ; le branchement des 35 listes (et App.jsx) n'est pas compté ici. Porteur : FEHLER + jeton |
| 51 | P2 I5 photo illisible / refus serveur distingués | À JUGER, probablement ABSENT : source fix/k3-ma-dokumente non reprise ; aucune marque I5. Porteur : AUTH |
| 52 | P2 J4 focus dans « Alles zur Schicht » | PRÉSENT @src/modules/maHeute/components/HeuteKarten.jsx:105 (P104 : le focus entre et revient), dialogA11y l.8 (cand42-v2 @62841b3bc4) |
| 53 | P2 K2 DiagnoseView : magasins nichtGelesen | ABSENT : aucun « nichtGelesen » dans src/modules/diagnose. Porteur : DIAG |

## Bilan (45 lignes)
- PRÉSENT : 8 (P58, A18, B4, B5, B17, H7, J4, et la part client de A21).
- PARTIEL : 5 (A9, A21, A22, E4, I4).
- GESTE / rapport / preuve : 6 (P50, P51, P52, P61, B2, H9).
- À JUGER : 7 (B10, B14, F8, I1, I5, K3, F4 chez VERLAUF).
- ABSENT : le reste, surtout les migrations 4333xx et 4334xx (aucune n'est dans le candidat : la dernière est 433310).
- ⚠ Collision de numéro : 433310 est donné à A16 par le plan, mais le candidat l'emploie pour b5_urlaubkuerzung_entscheidung.
- ⚠ A21 : le client (P101) attend la migration 20261113433740, absente du candidat.

## AJOUT M3 (17:09Z) : ABSENT et PARTIEL de la 1re moitié, cherchés dans les branches LIVRÉES (origin/m3/*, m4/*, m5/*, hors candidats)
Tous les shas ci-dessous sont des têtes de branche relevées à 17:30Z. Aucune de ces branches n'est dans cand42-v2 @62841b3bc4.
| l. | Item | Livré ? |
|---|---|---|
| 1 | P1 P47 | ABSENT du candidat, LIVRÉ @m4/t42-droits-1114@0804b25aff (fc7e71c1b4 : clé de l'écran = lohn:teamleiter_lesen) ; migration a11_teamleiter_lohn_lesen = 20261113433690 @m4/t42-socle-1114@063ff0d2e8 |
| 2 | P1 P48 (GF droit Urlaub) | ABSENT du candidat, LIVRÉ côté serveur : 20261113433790_gf05_urlaubkuerzung_recht_gf @m4/t42-socle-1114@063ff0d2e8 (même droit que GF-05) ; preuve @m5/t42-gf05-preuve-1114@c950878d9b |
| 7 | P1 P53 (Wortlaut n°560) | DÉJÀ FAIT : bf82ccef5a (13.11, Wortlaut n°560), présent dans les deux candidats @ANFORDERUNGEN-WORTLAUT.md:9651 — CORRIGÉ 18:38Z |
| 16 | P2 A9 | PARTIEL dans le candidat ; LIVRÉ en entier @m5/t42-a9-1114@c7c8fe7fa4 |
| 17 | P2 A11 | ABSENT du candidat, LIVRÉ : 20261113433690 @m4/t42-socle-1114@063ff0d2e8 + écran @m4/t42-droits-1114@0804b25aff |
| 18 | P2 A12 | ABSENT du candidat, LIVRÉ @m4/t42-droits-1114@0804b25aff (3112d6eae3 : banc + fiche rollen:qm_ohne_gesundheit, ligne roles.js dans lignes/T42) |
| 19 | P2 A16 | ABSENT du candidat, LIVRÉ : 20261113433610 et 433615 @m4/t42-socle-1114@063ff0d2e8 ; bancs @m4/t42-sql-v2-1114@89d92b94da. La « collision 433310 » est donc RÉGLÉE : A.mig a renuméroté A16 en 433610. |
| 20 | P2 A17 | ABSENT du candidat, LIVRÉ : 20261113433630 @m4/t42-socle-1114@063ff0d2e8 |
| 22 | P2 A19 | ABSENT du candidat, LIVRÉ : 20261113433710 @m4/t42-socle-1114@063ff0d2e8 |
| 23 | P2 A20 | ABSENT du candidat, LIVRÉ : 20261113433720 @m4/t42-socle-1114@063ff0d2e8 |
| 24 | P2 A21 | PARTIEL dans le candidat (client) ; serveur LIVRÉ : 20261113433740 @m4/t42-socle-1114@063ff0d2e8. L'« attente de 433740 » est donc LEVÉE hors candidat. |
| 25 | P2 A22 | PARTIEL dans le candidat ; serveur LIVRÉ : 20261113433730 @m4/t42-socle-1114@063ff0d2e8 et 433735 @m4/t42-sql-v2-1114@89d92b94da ; greffe client @m5/t41-plan-b-1114-r@f2b6be48be (c1353b6902) |
| 26 | P2 A23 | JAMAIS FAIT |
| 27 | P2 A24 | JAMAIS FAIT |
| 31 | P2 B6 | ABSENT du candidat, LIVRÉ : 20261113433655 @m4/t42-socle-1114@063ff0d2e8 |
| 32 | P2 B7 | ABSENT du candidat, LIVRÉ : 20261113433650 @m4/t42-socle-1114@063ff0d2e8 |
| 33 | P2 B9 | JAMAIS FAIT (le « B9 » du commit ed78714ca5 est un autre B9, côté MA) |
| 35 | P2 B13 | JAMAIS FAIT |
| 36 | P2 B14 | JAMAIS FAIT |
| 38 | P2 C10 | JAMAIS FAIT |
| 39 | P2 C11 | JAMAIS FAIT |
| 41 | P2 E3 | ABSENT du candidat, LIVRÉ : 20261113433660 et 433670 @m4/t42-sql-v2-1114@89d92b94da (aussi @m4/t42-sql-p94-1114@e8a19d20de) |
| 42 | P2 E4 | PARTIEL dans le candidat ; LIVRÉ : 20261113433680 + part client @m4/t42-socle-1114@063ff0d2e8 (fbe11b76e0, 063ff0d2e8) |
| 49 | P2 I2 | JAMAIS FAIT |
| 51 | P2 I5 | JAMAIS FAIT |
| 53 | P2 K2 | JAMAIS FAIT |

## 2e MOITIÉ (45 lignes), même méthode (cand42-v2 @62841b3bc4, puis branches livrées)
| l. | Ligne | Résultat |
|---|---|---|
| 55 | P2 L3 waechter_uhr aktiv | JAMAIS FAIT : aucune migration 433470 ni « uebernommen par famille » dans le candidat ou les branches. Geste staging/prod à suivre. Porteur : SQL |
| 56 | P2 L5 cron team-anforderung-auto-erinnern | GESTE (vérification en prod) : pas de code attendu. Les commits « L5 » de gf38 sont un autre L5. Porteur : RAPPELS |
| 57 | P3 P89 juge SQL par clé de cellule + state:wa_ohne | ABSENT du candidat. Lecture de state:wa_ohne : couverte par B7 (433650 @m4/t42-socle-1114@063ff0d2e8). Juge SQL par clé : JAMAIS FAIT, aucun commit P89. Porteur : C-PLAN |
| 58 | P3 P90 grille PlanEdit / planSenden | ABSENT du candidat, LIVRÉ @m3/t42b-plan-b-1114@7913b7eb0d (b69b707d67, 6d169af7ed) |
| 59 | P3 P91 « Ganze Woche bestätigen » d'un geste | ABSENT du candidat, LIVRÉ @m3/t42b-plan-b-1114@7913b7eb0d (1dffe8317f) |
| 60 | P3 P92 index 17 | ABSENT du candidat, LIVRÉ @m3/t42b-plan-b-1114@7913b7eb0d (7913b7eb0d) |
| 61 | P3 P93 droit séparé LN-Postfach | COUVERT par LN-ORDRE W6, sans code (décision M3/M4). PRÉSENT @src/modules/ln/postfachFile.js:388 (ln:ordre_entscheid_ln) |
| 62 | P3 P94 Sakra modifie son LN | ABSENT du candidat, LIVRÉ client @m3/t42c-ln-a-1114@a13287cd65 ; serveur 20261113433490_p94_sakra_ln_aendern @m4/t42-sql-p94-1114@e8a19d20de |
| 63 | P3 P95 garde serveur du Wochenplan | = A16 : ABSENT du candidat, LIVRÉ 433610 et 433615 @m4/t42-socle-1114@063ff0d2e8 (ff01f5bfa8) |
| 64 | P3 P96 écran avant allumage de la Plansperre | GESTE ; fiche LIVRÉE @m3/t42-plan-a-1114@8cc78f1df0 (978a40f717), absente du candidat |
| 65 | P3 P97 Duplizieren : pas de réécriture après une lecture tombée | PRÉSENT par contenu @src/lib/duplikationSchreiben.js:25 (frischGelesen / leseFehlerFuer). Commit P97 et sa clé AUS @m3/t42-plan-a-1114@8cc78f1df0 (f338973893, c2d2a90da3) : la clé AUS de la relecture a2-droits est à vérifier dans le candidat |
| 66 | P3 P98 refus de l'hôte ≠ arrêt des Schichten (App.jsx) | JAMAIS FAIT (part App.jsx jamais écrite ; aucun commit P98). Porteur : jeton |
| 68 | P3 P100 pastille du Bereich | PRÉSENT @src/modules/gemeinsam/ModulBereiche.jsx:14 (P100 G4) ; témoins complétés @m4/t42-rappels-1114@6ee7990687 |
| 69 | P3 P101 Alle Mitarbeiter, retrait par la direction | PARTIEL : fiche docs/schalter/chat-alle-entfernen-leitung.md et client présents ; migration 20261113433745_p101_alle_entfernen_leitung @m4/t42-socle-1114@063ff0d2e8 et correctif c4644e01ec @m4/t42-rappels-1114@6ee7990687 hors candidat |
| 70 | P3 P102 Anträge, refus non nommé | ABSENT du candidat pour les Anträge (la ligne Abwesenheit P58 est là), LIVRÉ @m3/t42-ma-a-1114@3c7971a664 (3a098f9bf2) |
| 71 | P3 P103 panneau « Auswirkungen » sur un congé | ABSENT du candidat (seul krankIst.js:64 le dit pour Krank), LIVRÉ @m3/t42-ma-a-1114@3c7971a664 (4c7e11a715) |
| 72 | P3 P104 MA Heute / profil, défauts | PARTIEL : focus PRÉSENT @src/modules/maHeute/components/HeuteKarten.jsx:105 ; part (b) Nur-Ansicht @m3/t42-ma-b-1114@990a12ce89 (refaite après un revert) ; doublon « Für dich » = SM-14 (l.88) |
| 73 | P3 P105 contrôle visuel MA-design | GESTE (contrôle visuel nav37) : pas de code ; aucun commit. Porteur : C-MA |
| 74 | P3 P106 tâches MA, phrase Sakra-Kanal | ABSENT du candidat, LIVRÉ part 1/2 @m4/t42-rappels-1114@6ee7990687 (7467e061d5). Part 2 (cartes Rückgabe/Nachweise) : JAMAIS FAIT |
| 75 | P3 P107 KW47 « P0 » | GESTE dans l'app (= P1 P51) : rien dans le code |
| 76 | P3 P108 « À PROUVER » | LIVRÉ (preuve) @m4/t42-rappels-1114@6ee7990687 (8e705ef3e3 : les trois « À PROUVER » levés par le contenu) |
| 77 | P3 P122 une seule lecture avant d'écrire | ABSENT du candidat, LIVRÉ @m3/t42-plan-a-1114@8cc78f1df0 (45e7501bc3 fiche plan:schreiben_eine_lesung, c2d2a90da3 relecture) |
| 79 | P4 GF-05 Urlaubkürzung pour la GF | ABSENT du candidat, LIVRÉ : 20261113433790_gf05_urlaubkuerzung_recht_gf @m4/t42-socle-1114@063ff0d2e8 ; preuve @m5/t42-gf05-preuve-1114@c950878d9b |
| 81 | P4 GF-23 aufgabeErledigtSetzen vérifie qui coche | PRÉSENT @src/modules/dispoteam/nachrichtenRepository.js:204-214 (cand42-v2 @30d8f7acd0, adec798f7b mn10) — CORRIGÉ 18:15Z, l'ancien « JAMAIS FAIT » était une erreur de recherche |
| 82 | P4 GF-24 banc flex-zeilen TeamleiterBereich | DÉJÀ VERT : flex-zeilen.sweep + wortlaut-308 46/46 sur cand42-v2 @30d8f7acd0 — CORRIGÉ 18:15Z |
| 87 | P4 SM-09 3 clés smart:* sans code | JAMAIS FAIT. Porteur : C4 |
| 88 | P4 SM-14 « Für dich » deux fois | ABSENT du candidat, LIVRÉ @m5/t42-sm14-1114@984dc99181 (300bb54b8d) |
| 89 | P4 PN-18 bandeau Nachträge suit la période | ABSENT du candidat, LIVRÉ @m5/t42-pn18-1114@9ab33f87d4 (84e110e0e2) |
| 91 | P4 PN-20 onglet relu après Nachtrag/Ist | ABSENT du candidat, LIVRÉ @m5/t42-pn-20-1114@0da8cc5bae (847582aa08) |
| 92 | P4 ST-15 Statistik = mêmes chiffres | JAMAIS FAIT. Porteur : C2 |
| 93 | P4 ST-16 fixe compté depuis l'entrée | ABSENT du candidat, LIVRÉ (témoin) @m5/t42-st16-1114@f2afca943a (723bb43370) |
| 95 | P4 ST-18 ÜZ par Schicht | RETIRÉ (e70261ff15 : « défaut déjà corrigé ») : à confirmer par le registre. Porteur : C2 |
| 96 | P4 ST-19 lohnkosten_ablage sans écran lohn | JAMAIS FAIT. Porteur : C2 |
| 101 | P4 KS-02 Rückzahlung storniert → vivante | ABSENT du candidat, LIVRÉ : 20261113433800_ks02 @m4/t42-sql-v2-1114@89d92b94da |
| 102 | P4 KS-03 banc des lectures de status | ABSENT du candidat, LIVRÉ @m5/t42-ks-03-1114@8e4ecffc68 (c9819e0b9a) |
| 103 | P4 KS-06 T40 v2 voie B étapes 3-4 | COUVERT : 1658051bde (KS-05) ; 4 fichiers identiques au patch 584d72310f ; rouge regel-graph 1/5 réparé par VERLAUF n°4 m5/t41-fz02-1114@bac2894159 + lnL1Schalter (allumage, m5/t41-ln-a-1114-r) — JUGÉ 18:15Z |
| 104 | P4 KS-16 11 gabarits CET | ABSENT du candidat, LIVRÉ @m5/t42-ks-16-1114@56e2509e81 (94797430b2) |
| 105 | P4 FZ-05 tuevNeu sans clientRequestId | JAMAIS FAIT (le « FZ-05 » de MaC2ProblemWahl.jsx est un libellé, pas ce correctif). Porteur : C6 |
| 106 | P4 FZ-13 aktueller_mitarbeiter_id | JAMAIS FAIT. Porteur : C6 |
| 107 | P4 FZ-14 adresses Fahrgemeinschaft pour l'avenir | JAMAIS FAIT. Porteur : C6 |
| 108 | P4 VW-13 Stammdaten, 6 550 nœuds | JAMAIS FAIT. Porteur : jeton |
| 109 | P4 VW-14 Baustellen-Adressen clic+sortie | JAMAIS FAIT. Porteur : C9 |
| 110 | P4 VW-15 taux « Std. » effacés | ABSENT du candidat, LIVRÉ @m5/t42-c9-1114@339dcf53d7 |
| 111 | P4 VW-16 verwaltung:kosten_archiviert sans code | JAMAIS FAIT. Porteur : C9 |
| 112 | P4 VW-17 « Prüfung nicht möglich » | JAMAIS FAIT. Porteur : C9 |

## Migrations 4333xx/4334xx du plan : où elles sont
- Le candidat cand42-v2 s'arrête à 20261113433310.
- La branche A.mig m4/t42-socle-1114@063ff0d2e8 porte 433315, 433610 à 433655, 433680, 433690, 433710 à 433745, 433780 et 433790. m4/t42-sql-v2-1114@89d92b94da ajoute 433660, 433670, 433735 et 433800. m4/t42-sql-p94-1114@e8a19d20de ajoute 433490 (P94).
- Les numéros 4333xx et 4334xx du plan (433330, 433350, 433360, 433370, 433380, 433390, 433400, 433410, 433420, 433430, 433440) n'existent NULLE PART : A.mig a tout renuméroté en 4336xx, 4337xx et 4338xx.
- 433470 (L3) : nulle part.

## Bilan 2e moitié
- PRÉSENT dans le candidat : P93 (couvert), P97, P100.
- PARTIEL : P101, P104.
- ABSENT du candidat mais LIVRÉ ailleurs : 21.
- GESTE : L5, P96, P105, P107.
- JAMAIS FAIT : 17 (L3, P89 juge SQL, P98, P106 part 2, GF-23, GF-24, SM-09, ST-15, ST-19, FZ-05, FZ-13, FZ-14, VW-13, VW-14, VW-16, VW-17, et KS-06 à juger).
