# PORTEURS passe 3 — remesure sur têtes actuelles (41 @cceedc314c, 42 @30d8f7acd0), 18:13Z

> Produit par une remesure en LECTURE SEULE lancée par CTRL à 17:58Z, rendue après le GEL. Échantillon vérifié par CTRL : UK-07 dfab240fb9 = sur m5/t41-c8-unterkunft-1114, absent du 41 → LIVRÉ NON POSÉ (conforme). Le reste N'EST PAS vérifié par CTRL : M6.CTRL relit chaque ligne avant de nommer. Note : la remarque VW-04 du tableau est déjà réglée (livraison = v1 @21791cbf0d, sans catalogue ; v2 ignorée).

# Porteurs des lignes « JAMAIS FAIT / ABSENT » de la passe 3 — remesure (14.11, vers 19:05Z)

Lecture seule. Aucun commit, aucun push, aucun message, aucun banc joué.

## Ce qui a été mesuré
- **Têtes mesurées** (refetch juste avant d'écrire, elles n'ont pas bougé) :
  - 41 = `origin/m4/train41-cand-v2-1114` @**cceedc314c** (18:55 heure locale). Les anciennes têtes a8a77b8ead et 62841b3bc4 en sont des ancêtres.
  - 42 = `origin/m4/train42-cand-v2-1114` @**30d8f7acd0** (18:59). C'est plus récent que f3d59a446a et 434a242c5a. La tête 41 en est un ancêtre.
- **Bus** : coord/bus-1111 @adf974fc4.
- **Lignes reprises** :
  - 42 : les 27 lignes JAMAIS FAIT de lnp3.md (1re moitié : 11 ; 2e moitié : 16). B13 (l.35) en fait partie.
  - 41 : les 16 ABSENT d'app37.md, la part « bande » de SM-04 (dite JAMAIS FAITE) et les 2 « ABSENT du candidat mais LIVRÉS » de plan-a.md (P33, P44). Cela fait 19 lignes.
  - Le décompte « 5 livrés + 16 ABSENT » de la demande ne se retrouve pas tel quel dans les fichiers de M3. J'ai donc pris toutes les lignes que ces fichiers marquent ABSENT ou JAMAIS FAIT.
- **Méthode** : recherche PAR CONTENU (git grep) sur la tête actuelle. Si rien n'est trouvé : messages de commit de toutes les branches m3/m4/m5 depuis 00:00Z, puis git grep par marqueur sur les 239 branches m3/m4/m5 poussées aujourd'hui. Les décisions viennent de DECISIONS-PROPRIETAIRE.md et de TROUS.md.
- **Refus du propriétaire** (vidéo, Urlaub au prorata automatique, 030100, T45, R1 ancien, kvs:lohnsaetze, Q4, ArbZG allumé) : **aucune des 46 lignes n'en relève**. REFUSÉ = 0.

## TRAIN-42 (27 lignes)

| ligne du registre | item | état mesuré + preuve | porteur proposé | raison |
|---|---|---|---|---|
| l.7 | P1 P53 Wortlaut règle n°560 | **PRÉSENT** @docs/ANFORDERUNGEN-WORTLAUT.md:9651 « [→ (560) ÜZ PAR JOUR GARDÉE … Wartezeit EFZG] » (42 @30d8f7acd0). Déjà présent dans l'ancienne tête 62841b3bc4 (commit bf82ccef5a du 13.11). La passe 3 cherchait « n°560 » et l'a manqué. | — | Couvert : les trois volets de la ligne (ÜZ 25 % au-delà de 8 h par jour, cloches Lohn + master, Wartezeit EFZG) y sont. |
| l.26 | P2 A23 bancs droits jamais écrits (mi-T4/T5, zz-rv-t5, R8 m1–m4, Q6) | **TOUJOURS ABSENT** : aucun fichier de banc à ces noms dans le 42 ni dans les 239 branches ; aucun commit « A23 ». | PERF | Couloir BANCS ; PERF est déjà inscrit comme porteur (PORTEURS-40-43 l.121) ; DECISIONS 17:57Z : « A23/A24/I2 → BANCS/FEHLER du 42 ». Relecture a2-droits conseillée (bancs de droits). |
| l.27 | P2 A24 requête de comptage des clés parasites (D16) | **TOUJOURS ABSENT** : aucun script D16 ni « parasit » (les seuls fichiers aud-d16-* concernent la paie, sans rapport). | PERF | Outil de lecture : couloir outils/hygiène, même ligne PORTEURS que A23. |
| l.33 | P2 B9 errorLog : URL relatives + JWT | **TOUJOURS ABSENT** : @src/modules/diagnose/errorLog.js:117, URL_PARAM_RE exige toujours « scheme:// » ; aucun masque eyJ dans errorLog.js ; aucune branche ne touche ce fichier pour ça. | DIAG | errorLog est dans le couloir diagnose. |
| l.35 | P2 B13 Notfallkontakt « qui voit » aligné sur role_permissions + export Excel | **TOUJOURS ABSENT** : src/modules/verwaltung/notfallkontakt.js n'existe ni dans le 42 ni dans les 239 branches. Le texte fixe est toujours @src/modules/ma-profil/ProfilMaquette.jsx:574 ; je n'ai pas prouvé qu'il soit aligné sur role_permissions. Rien sur l'export. | M5 (C9) | Module Verwaltung, écrivain unique M5 C9 (PORTEURS l.125, accord M5 l.145). Relecture a2-droits pour le texte des droits. C'est la même part que VW-04 « Notfallkontakt » au 41 : un seul patch. |
| l.36 | P2 B14 documents médicaux masqués sans droit santé | **DÉCIDÉ** (DECISIONS 17:42Z (b') et 17:32Z). Part serveur : **PRÉSENT**, banc @src/__tests__/t42-sql/b14-medizin-server-geschlossen-pglite.test.js dans le 42 (source m4/t42-sql-b14-1114@68a748a8e6), plus la ligne NUMEROS l.241. Part client = masque VW-04 : **LIVRÉ NON POSÉ** @m4/t41-vw04-maske-v2-1114@4c353e2e69. | ASM-41-42 | Il ne reste qu'à poser le masque VW-04 au 41 (voir la ligne VW-04 et l'alerte sur le catalogue). |
| l.38 | P2 C10 compte sans fiche : plus « Profil nicht gefunden » seul | **TOUJOURS ABSENT** : texte nu toujours là @src/legacy/App.jsx:21616 (`<Empty>{tt("Profil nicht gefunden.")}</Empty>`) ; aucun commit C10. | nav37 | DECISIONS 17:57Z : « C10/C11/I5 → nav37 » (couloir auth). |
| l.39 | P2 C11 miroir local marqué par compte | **LIVRÉ NON POSÉ** @m4/t42-auth-1114@86092c80b7 (interrupteur lesen:spiegel_konto_marke AUS, banc + fiche). Absent du 42 (aucun « spiegel_konto » dans src). | ASM-41-42 | Déjà écrit : il reste la pose. La branche est ancienne (12:19) : CTRL vérifie qu'elle se pose sur la tête actuelle. |
| l.49 | P2 I2 canal meta.lesefehler | **TOUJOURS ABSENT** : aucun « lesefehler » dans src/data (queryClient.js), ni dans aucune branche. | DIAG | FEHLER est rattaché à DIAG (PORTEURS l.120 « I1, I2, I4 → DIAG ») ; DECISIONS 17:57Z. |
| l.51 | P2 I5 profil MA : photo illisible / refus serveur distingués | **TOUJOURS ABSENT** : aucun commit I5, aucun marqueur I5/04-10/04-11 dans src/modules/ma-profil. Je n'ai pas testé le comportement (pas de navigateur). | nav37 | DECISIONS 17:57Z (couloir auth/profil). |
| l.53 | P2 K2 DiagnoseView : magasins nichtGelesen | **TOUJOURS ABSENT** : aucun « nichtGelesen » dans src/modules/diagnose (42 ni branches). Le seul « nichtGelesen » est un compteur de src/diagnose/flex-zeilen.json:14, sans rapport. | DIAG | DECISIONS 17:57Z. |
| l.55 | P2 L3 waechter_uhr aktiv = true, puis passation `uebernommen` | **TOUJOURS ABSENT** : aucune migration ne met aktiv à true ni ne fait la passation famille par famille. Le seul `uebernommen = '{}'` est un commentaire @supabase/migrations/20261108250500_waechter_ks_beleg_mahnung.sql:44. | A.mig | DECISIONS 17:57Z « L3 → A.mig ». Le registre place l'allumage au 43 : c'est un geste prod, avec le feu M4. |
| l.57 | P3 P89 juge SQL par clé de cellule + lecture de state:wa_ohne | **TOUJOURS ABSENT** pour le juge SQL par clé (aucun commit P89). La part « lecture de state:wa_ohne » est **PRÉSENTE** via B7 @supabase/migrations/20261113433650_b7_wa_ohne_ma_verborgen.sql:2 (42). | A.mig | La part restante est du SQL. DECISIONS 17:57Z permettait aussi une fenêtre libre de M3 (plan-b) : à arbitrer par M6. |
| l.66 | P3 P98 refus de l'hôte ≠ arrêt des Schichten (part App.jsx) | **PRÉSENT** pour le code : @src/legacy/App.jsx:19838 (`opt.protokoll=2; /* A12 m1/m2 … */`, 42). Le banc qui épingle le vrai hôte est **LIVRÉ NON POSÉ** @m3/t42b-plan-b-1114@9fa439735b (commit 54c57c417a, banc src/__tests__/t42-p98-a12-hote/, absent du 42). | ASM-41-42 | Il ne reste que la pose du banc. |
| l.74 | P3 P106 part 2 : cartes Rückgabe / Nachweise | **DÉCIDÉ TROUS** : TROUS.md « P106-KARTEN (après 43) … reste inerte au 42 (option c) ». Note : la part 1 (phrase du Sakra-Kanal) est **LIVRÉE NON POSÉE** @m4/t42-rappels-1114@6ee7990687 (7467e061d5) ; son texte « QUI ÉCRIT ICI » est absent de kanaele.js dans le 42. | — (part 2) ; ASM-41-42 pour la pose de la part 1 | La part 2 sort du train par décision. |
| l.81 | P4 GF-23 aufgabeErledigtSetzen vérifie qui coche | **TOUJOURS ABSENT** : @src/modules/dispoteam/logic.js:524, la fonction pose « erledigt » sans regarder qui coche ; elle est appelée telle quelle @src/modules/dispoteam/nachrichtenRepository.js:211. | M5 (C1) | Couloir GF (C1) ; aucune des 12 fenêtres ne tient dispoteam. |
| l.82 | P4 GF-24 banc rouge flex-zeilen TeamleiterBereich.jsx:438/440 | **TOUJOURS ABSENT** : aucun commit GF-24 ; je n'ai pas joué le banc (consigne), donc je n'ai pas vu qu'il soit toujours rouge. | M5 (C1) | TeamleiterBereich est en couloir GF. PERF pourrait le prendre au titre de l'hygiène si M5 refuse. |
| l.87 | P4 SM-09 3 clés smart:* sans code | **NON VÉRIFIÉ** : le registre dit « noms non listés, à identifier » ; sans les noms des clés, la recherche par contenu est impossible. Aucun commit SM-09. | M5 (C4) | Couloir smart. Il faut d'abord la liste des 3 clés (audit F). |
| l.92 | P4 ST-15 Statistik = mêmes chiffres que la paie | **TOUJOURS ABSENT** : aucun commit ST-15 dans aucune branche. Pas de mesure des chiffres (il faudrait un banc). | M5 (C2) | Couloir Statistik. |
| l.96 | P4 ST-19 lohnkosten_ablage sans écran lohn (rouge restant) | **TOUJOURS ABSENT** : aucun commit ST-19. Banc non joué. | M5 (C2) | Couloir Statistik/paie. |
| l.105 | P4 FZ-05 tuevNeu sans clientRequestId | **TOUJOURS ABSENT** : @src/modules/fuhrpark/tuevNeu.js:44, `fp.ereignisSpeichern({ fahrzeugId, typ:"tuev", … })` sans clientRequestId. | M5 (C6) | Couloir Fahrzeuge. |
| l.106 | P4 FZ-13 aktueller_mitarbeiter_id rempli par l'app | **TOUJOURS ABSENT** : @src/modules/fuhrpark/repository.js:1656 « aktueller_mitarbeiter_id volontairement absent ». | M5 (C6) | Couloir Fahrzeuge ; le rattrapage côté données passe par A.mig (NUMEROS). |
| l.107 | P4 FZ-14 Fahrgemeinschaft : adresses corrigées pour l'avenir seulement | **TOUJOURS ABSENT** : aucun commit FZ-14. Comportement non mesuré par contenu (aucun marqueur nommé). | M5 (C6) | Couloir Fahrzeuge. |
| l.108 | P4 VW-13 Stammdaten : 6 550 nœuds de matrices rendus d'office | **TOUJOURS ABSENT** : aucun commit VW-13. Pas de mesure de temps (consigne). | PERF | C'est un défaut de performance (855 ms). Le fichier est à jeton : demande de jeton à M4/M6. |
| l.109 | P4 VW-14 Baustellen-Adressen : clic+sortie, « prüfen », droit retiré | **TOUJOURS ABSENT** : aucun commit VW-14 ; m5/t42-c9-1114 ne porte que VW-15 et VW-17. | M5 (C9) | Couloir Verwaltung. |
| l.111 | P4 VW-16 verwaltung:kosten_archiviert sans code | **PRÉSENT** @src/modules/verwaltung/kostenArchiv.js:15 (KOSTEN_ARCHIV_SCHALTER), lu @VerwaltungBereich.jsx:2181 (42). **DÉCIDÉ** clos : DECISIONS 17:07Z « VW-16 déjà en prod (30ffa7dd36) : clos ». | — | Rien à faire. |
| l.112 | P4 VW-17 « Prüfung nicht möglich » | **LIVRÉ NON POSÉ** @m5/t42-c9-1114@500214b48d (commit 2ef4a2728a, interrupteur verwaltung:lesefehler_nicht_planbar AUS). Absent du 42 (aucun « lesefehler_nicht_planbar »). | ASM-41-42 | Il ne reste que la pose. La même branche porte VW-15 (339dcf53d7, 500214b48d). |

## TRAIN-41 (19 lignes)

| ligne du registre | item | état mesuré + preuve | porteur proposé | raison |
|---|---|---|---|---|
| l.17 | P1 P33 coût salarial archivé à la clôture | **LIVRÉ NON POSÉ** @m5/t41-LE-a-1114-r@b7110268a5 (commit f18fc3631e, abschluss:lohnkosten_beim_abschluss AUS). Dans le 41, lohnkostenAblegen n'est appelé que @src/modules/statistik/components/StatistikBereich.jsx:370 ; aucun « lohnkosten_beim_abschluss ». | ASM-41-42 | Il ne reste que la pose (MonatsAbschluss.jsx, LohnBereich.jsx, lohnkosten.js). |
| l.28 | P1 P44 absence sur un jour futur confirmé → abgelehnt | **LIVRÉ NON POSÉ** @m5/t41-plan-b-1114-r@e6a9440a26 (commit 833479e4c5, abwesenheit:kollision_zukunft_abgelehnt AUS). Absent des deux têtes. | ASM-41-42 | Il ne reste que la pose. |
| l.101 | P3 P71 faecherBasis après le préfixe | **PRÉSENT** @src/modules/notifications/repository.js:2364 (`const kopf = id.indexOf(":")`) (41 @cceedc314c, commit de pose cceedc314c). | — | Posé depuis la passe 3. |
| l.104 | P3 P74 LN-Zeitraum par Baustelle | **PRÉSENT** @src/lib/lnZeitraum.js:57 (ln:auf_kommando) et @src/lib/dokument/planFolger.js:98 (SCHALTER_AUF_KOMMANDO) (41, pose 35dbeb8fa1). | — | Posé. |
| l.105 | P3 P75 qcm-los-l1 (LN gelé, folgeLn, fotoPdf) | **PRÉSENT** @src/lib/dokument/ablage.js:98 (folgeLn) et @src/lib/lnPapier.js:159 (fotoPdf) (41, poses ef3c1c819c et fad7ce528a). | — | Posé. |
| l.129 | P4 GF-20 Bericht reprend les Kennzahlen (K23.13) | **LIVRÉ NON POSÉ** @m5/t41-c1a-2-1114@b9d09fc1c5 (kachelKennzahlen.js, BerichtKennzahlenBand.jsx). Aucun K23.13 dans src du 41. | ASM-41-42 | Il ne reste que la pose. |
| l.130 | P4 GF-21 même fait 3 jours / 28 → Aufgabe wichtig | **LIVRÉ NON POSÉ** @m5/t41-c1b-1114@68e0663c67 (faktenGesehen dans koordination/logic.js, hooks.js, repository.js). Absent du 41. | ASM-41-42 | Il ne reste que la pose. |
| l.132 | P4 SM-04 part « bande » (Vorwarnungen dans la bande) | **TOUJOURS ABSENT** : bandMitVorwarnen, vorwarnReihen et vorwarnenFuer n'existent ni dans le 41 ni dans les 239 branches. | M5 (C4) | Couloir smart (C4, registre). |
| l.135 | P4 SM-15 bande Josan « chic » | **TOUJOURS ABSENT** : bloc « LA BANDE REDESSINÉE » nulle part. | M5 (C4) | PORTEURS l.117/146 : M5 C4, accepté par M5. styles.js est à jeton. |
| l.143 | P4 PN-08 joindre le Nachweis à un Nachtrag (K21.13) | **LIVRÉ NON POSÉ** @m5/t41-c3b-1114@069044ec84 (NachtragNachweis.jsx, nachtrag.js…). Le même contenu est aussi sur m5/t42-pn-20-1114 : à poser une seule fois, au 41. | ASM-41-42 | Il ne reste que la pose. |
| l.149 | P4 ST-04 avertissement à la clôture du mois en cours | **DÉCIDÉ COUVERT** : DECISIONS 17:25Z « ST-04 = COUVERT pour l'écran (la clôture du mois courant est déjà REFUSÉE) » ; l'allumage de abschluss.laufender_monat_zu → TROUS (ABSCHLUSS-LAUFENDER-MONAT-ALLUMAGE). laufenderMonatWarnung est absent partout. | — | Fermé par décision. |
| l.163 | P4 MT-06 catalogue de base semé une seule fois | **TOUJOURS ABSENT** : stammdatenSaen nulle part (41 ni branches). | M5 (C7) | Couloir Material (registre C7). |
| l.167 | P4 KS-04 exception du Tankmanager | **LIVRÉ NON POSÉ** @m5/t41-c5-1114@c5f2951ad7 (RueckzahlungAusnahmen.jsx, rueckzahlungAusnahme). Absent du 41. | ASM-41-42 | Il ne reste que la pose (écart « sans domaine neuf » accepté, DECISIONS 14:01Z). |
| l.172 | P4 KS-12 calcFuelWeek, euros jusqu'à l'écran | **LIVRÉ NON POSÉ** @m5/t41-c5-1114@c5f2951ad7 (src/lib/fuelwkTreffpunkt.js, geld.js, flotte:fuelwk_treffpunkt). Absent du 41. | ASM-41-42 | Pose, avec les quatre yeux d'a2-droits sur geld.js (DECISIONS 13:29Z, 14:17Z). |
| l.184 | P4 UK-05 loyer au jour près | **LIVRÉ NON POSÉ** @m5/t41-c8-unterkunft-1114@9b02e7da68 (commit 45d5fd5735, MIETE_ANTEILIG_AB) ; aussi sur m5/t42-leerstand-1114@636b59b9f5. Absent du 41. | ASM-41-42 | Pose au 41. L'allumage reste après 43 (DECISIONS 14:17Z, TROUS UK-05-ALLUMAGE). |
| l.186 | P4 UK-07 bouton seulement avec droit d'écriture (schreibRechte) | **LIVRÉ NON POSÉ** @m5/t41-c8-unterkunft-1114@9b02e7da68 (commit dfab240fb9 « UK-07 (audit 08-B7/B8) », ukSchreibRechte.js, interrupteur unterkunft:schreibrechte AUS, UnterkunftBereich.jsx : 16 lignes changées). La ligne App.jsx est déposée au bus : travail/M4/lignes/T41/UK-07.txt. **app37 disait JAMAIS FAIT : c'est faux**, le commit existe depuis 14:37. | ASM-41-42 | Pose de la branche, plus la ligne App.jsx (fichier à jeton). |
| l.192 | P4 VW-02 fix-verw-2 reste (AV-08, AV-16, AV-19…) | **LIVRÉ NON POSÉ, seulement sur une vieille branche** : m3/fix-verw-2-reste-39-1113@f2213a7a23 (base du 39 : ablaufPrioritaet.js, freigabeMelden.js, medizinOriginal.js). Absent du 41 et de m5/t41-c9-1114. | M5 (C9) | Ce n'est pas une pose simple : la branche date du 39, il faut la reprendre sur la v2. Couloir Verwaltung. La part AV-08 (nom médical) touche medizinSicht.js comme VW-04 : un seul écrivain à la fois. |
| l.194 | P4 VW-04 qcm-pa1 : contact d'urgence + masque médical | **MIXTE**. Masque médical (examinateur + note) : **LIVRÉ NON POSÉ** @m4/t41-vw04-maske-v2-1114@4c353e2e69 (fb6f4a714f, 0e086a6f3a, 4c353e2e69 ; clé personal:medizin_dokument_maske AUS). Absent du 41. Phrase « qui voit le contact d'urgence » (3 endroits) + export Excel : **TOUJOURS ABSENT** (pas de notfallkontakt.js ; texte fixe @src/modules/ma-profil/ProfilMaquette.jsx:574). ⚠ **Alerte** : le commit 0e086a6f3a met personal.gesundheit_lesen au catalogue client en citant la décision de 17:42Z. Or DECISIONS 17:51Z est revenue dessus : ce droit « N'ENTRE PAS au catalogue client ». CTRL doit trancher avant la pose : ne prendre que fb6f4a714f et le banc, ou faire confirmer par M4. | Masque : ASM-41-42 (pose, après l'arbitrage du catalogue) ; contact d'urgence + export : M5 (C9), relecture a2-droits | Le masque est déjà écrit (écrivain a2-droits, DECISIONS 17:32Z). La part Notfallkontakt est la même que B13 au 42. |
| l.195 | P4 VW-05 clef d'envoi déterministe ; Urlaubskonto rejoué ; retrait au journal des cascades | **MIXTE**. Urlaubskonto rejoué pas deux fois : **PRÉSENT** @src/modules/verwaltung/urlaubOp.js:2 (P1 P43, urlaub:op_id_einmal, urlaubOpId l.31) (41). Clef d'envoi déterministe (rufSaat/envoiRuf de l4c-d3) : **TOUJOURS ABSENT** partout. Retrait d'un MA écrit au journal des cascades : **TOUJOURS ABSENT** (aucun commit VW-05, aucun marqueur trouvé). | Clef d'envoi : M5 (C9) ; journal des cascades : VERLAUF | La clef d'envoi relève du module Verwaltung. Le journal des cascades est le couloir VERLAUF (cascade baustelle). |

## Résumé chiffré

### Par état
| état | 42 (27) | 41 (19) | total (46) |
|---|---|---|---|
| PRÉSENT (fermé dans la tête) | 3 : P53, P98 (code), VW-16 | 3 : P71, P74, P75 | 6 |
| LIVRÉ NON POSÉ | 2 : C11, VW-17 | 10 : P33, P44, GF-20, GF-21, PN-08, KS-04, KS-12, UK-05, UK-07, VW-02 (vieille branche) | 12 |
| DÉCIDÉ (couvert / TROUS) | 2 : B14 (serveur couvert, client = VW-04), P106 part 2 (TROUS) | 1 : ST-04 (couvert) | 3 |
| MIXTE (une part présente ou livrée, une part absente) | 0 | 2 : VW-04, VW-05 | 2 |
| TOUJOURS ABSENT | 19 : A23, A24, B9, B13, C10, I2, I5, K2, L3, P89 (juge SQL), GF-23, GF-24, ST-15, ST-19, FZ-05, FZ-13, FZ-14, VW-13, VW-14 | 3 : SM-04 (bande), SM-15, MT-06 | 22 |
| NON VÉRIFIÉ | 1 : SM-09 (clés non nommées) | 0 | 1 |
| REFUSÉ | 0 | 0 | 0 |

Corrections de la passe 3, prouvées par contenu :
- P53 était déjà présent.
- UK-07 était livré (dfab240fb9).
- P98 avait déjà sa part App.jsx dans le 42.
- VW-16 est présent et clos.

Avertissements :
- **VW-04 / 0e086a6f3a** contredit DECISIONS 17:51Z (catalogue client).
- **C11** vient d'une branche de 12:19 : à re-vérifier sur la tête.
- **VW-02** est sur une base du 39 : il faut la reprendre, pas la poser.

### Par porteur proposé (une part de ligne = une entrée)
| porteur | nombre | lignes |
|---|---|---|
| ASM-41-42 (pose seule) | 15 | 42 : B14 (via VW-04), C11, P98 (banc), VW-17, + P106 part 1 (hors liste) · 41 : P33, P44, GF-20, GF-21, PN-08, KS-04, KS-12, UK-05, UK-07, VW-04 (masque) |
| M5 | 16 | 42 : B13 (C9), GF-23 (C1), GF-24 (C1), SM-09 (C4), ST-15 (C2), ST-19 (C2), FZ-05 (C6), FZ-13 (C6), FZ-14 (C6), VW-14 (C9) · 41 : SM-04 bande (C4), SM-15 (C4), MT-06 (C7), VW-02 (C9), VW-04 contact d'urgence (C9, avec B13), VW-05 clef d'envoi (C9) |
| DIAG | 3 | B9, I2, K2 |
| PERF | 3 | A23, A24, VW-13 |
| A.mig | 2 | L3, P89 (juge SQL) |
| nav37 | 2 | C10, I5 |
| VERLAUF | 1 | VW-05 (journal des cascades) |
| aucun (fermé ou décidé) | 7 | P53, VW-16, P106 part 2, P71, P74, P75, ST-04 |
| RAPPELS, a2-droits, A11Y-TUTO, SOCLE-RESEAU, HORS-LIGNE, ASM-40 | 0 en porteur principal | a2-droits en relecture pour B13/VW-04 (texte des droits) et KS-12 (geld.js) ; A23 bancs de droits à relire par a2-droits |

M6 (fenêtre à créer) n'est pas nécessaire : toutes les lignes métier trouvent leur couloir chez M5 (C1, C2, C4, C6, C7, C9). À noter : DECISIONS 17:57Z autorisait aussi les 6 fenêtres libres de M3 pour les JAMAIS FAITS sans porteur (par exemple P89 chez M3.plan-b). C'est à M6 d'arbitrer s'il les préfère à M5 ou A.mig.

## Commandes clés utilisées
```
git -C /root/bus pull -q --rebase origin coord/bus-1111
git fetch -q origin m4/train41-cand-v2-1114 m4/train42-cand-v2-1114
git fetch -q origin 'refs/heads/m4/*:refs/remotes/origin/m4/*' 'refs/heads/m3/*:refs/remotes/origin/m3/*' 'refs/heads/m5/*:refs/remotes/origin/m5/*'
git merge-base --is-ancestor <ancienne tête> origin/m4/train4X-cand-v2-1114
git log --oneline a8a77b8ead..origin/m4/train41-cand-v2-1114
sed -n <l>p /root/bus/travail/M4/plan/registre/TRAIN-4X.txt
git grep -n -F -f <motifs> <tête> -- src supabase docs/schalter docs/ANFORDERUNGEN-WORTLAUT.md
git for-each-ref --format='%(refname:short) %(committerdate:unix)' refs/remotes/origin/m3 refs/remotes/origin/m4 refs/remotes/origin/m5   # 239 branches poussées depuis 00:00Z
for b in <239 branches>; do git grep -l -F -f <motifs> $b -- src supabase; done
git log --remotes='origin/m[345]/*' --since='2026-11-14T00:00:00Z' -F --grep=<ID>
git branch -r --contains <sha> ; git show --stat <sha>
git cat-file -e <tête>:<chemin du banc>    # banc présent ou non dans le 42
grep -n <ID> /root/bus/travail/M4/plan/DECISIONS-PROPRIETAIRE.md /root/bus/travail/M4/plan/TROUS.md /root/bus/travail/M4/controle/PORTEURS-40-43.md /root/bus/travail/NUMEROS.md
```
