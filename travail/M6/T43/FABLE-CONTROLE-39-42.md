# Contrôle indépendant des trains 39–42 et des interrupteurs (Fable, lecture seule)

Date : 2026-11-16. Code lu : commit 8b2c35a640 de josan-app (git seul, aucun checkout). Aucune requête réseau, aucune lecture de prod ou de staging. Aucun nom, aucune donnée de paie.

Limite générale : je ne peux pas voir si une migration est réellement posée en prod, ni l'état de tables hors de la carte read_from (waechter_uhr, C15). « Prête » veut dire : le code qui lit la clé existe au commit, la valeur attendue est celle que le code compare, et un chemin de l'app y mène.


## Verdict court

- Le BILAN-39-42 tient : 426 lignes de registre = 426 lignes de bilan, comptes recomptés justes, preuves mécaniques bonnes (fichiers présents, sha ancêtres, sauf 4 sha de bancs « hors gel » déjà dits). 14 items LIVRÉ tirés au hasard : 14 cohérents avec le code.
- Les 50 MANQUANT sont bien manquants (28 recontrôlés par moi dans le code, 0 contredit ; 22 repris du bilan sans recontrôle).
- J'ajoute 6 manquants ou faux allumages que le bilan ne dit pas clairement (tableau A, partie 2).
- Interrupteurs : je ne trouve AUCUNE clé read_from lue par le code qui serait absente à la fois de la carte prod, de VAGUES-43, de l'INVENTAIRE et du CLASSEMENT-53, sauf UNE : `rollen:loehne_nur_saetze_lesen`. Mais 5 clés de la liste à poser ont un défaut (sans effet, inversée, inerte, ordre). Voir B et C.

## (A) Manquants des trains 39–42

### A.1 — Les 50 MANQUANT du bilan (dont SM-09 et ST-19 « à instruire »), plus P1 P61 INCERTAIN

Colonne « état réel » = preuve du bilan, abrégée. Colonne « contre-vérif » = ce que j'ai relu moi-même au commit 8b2c35a640.

| id | promis où | état réel dans le code | verdict | contre-vérif Fable |
|---|---|---|---|---|
| 41 · P2 C8 | TRAIN-41.txt : Verlauf : le verlaufAkteur d'un compte de bureau porte maId = account.mitarbeiter_id (S2) | src/legacy/App.jsx:1350-1351, le setVerlaufAkteur du compte de bureau n'a pas de maId ; source a/u-app3-g-1111 @41c9d8a499 non ancêtre du gel | MANQUANT | non recontrôlé |
| 41 · P2 H5 | TRAIN-41.txt : L-PERF-C2 : 8 semeurs de démo à la demande ; Plan, Stunden, SchichtDetail par faul() | SchichtDetail importé en direct src/legacy/App.jsx:348, pas par faul() ; source a/u-app1-f-1111 @806a725da7 non ancêtre ; grep « L-PERF-C2 » = 0 | MANQUANT | confirmé : « L-PERF-C2 » = 0 dans src |
| 41 · P3 P37 | TRAIN-41.txt : Wochenplan dispo-saldo : grille sans hauteur bornée (plus de poignée .wm-resize) ; Kasten ouvert collé en bas dès 600 px… | la poignée .wm-resize est encore rendue src/legacy/App.jsx:12168 et stylée src/styles.js:559 ; sources 561e628e7f et 03cefabfb7 non ancêtres | MANQUANT | confirmé : .wm-resize encore présent (11 occurrences src) |
| 41 · P3 P38 | TRAIN-41.txt : Plan senden au téléphone : le dépliant s'ouvre seul quand quelqu'un attend ; signal « 📨 Plan noch nicht gesendet (n) » q… | grep « Plan noch nicht gesendet » dans src/modules/einsatzsteuerung = 0 ; sources 2e4974398f et f5d21f9261 non ancêtres | MANQUANT | confirmé : le texte n'existe que dans bestaetigung/components/UnbestaetigtBoard.jsx:628, pas dans einsatzsteuerung |
| 41 · P3 P39 | TRAIN-41.txt : Phrase d'aide « Planen ist still — senden ist dein Klick » sur le bouton d'envoi (5 langues) | grep « Planen ist still » / « senden ist dein » dans src = 0 ; source f3ed775a8f non ancêtre | MANQUANT | confirmé : 0 occurrence |
| 41 · P3 P44 | TRAIN-41.txt : PlanungsPanel et assistant : statusVon passé au Planungsassistent (refus de la semaine) ; kontoId = compte qui demande ;… | les 12 lignes App.jsx de lignes/T41/P44.txt ne sont pas posées : 0/12 au gel ; src/legacy/App.jsx:11322 <PlanungsPanel> sans statusVon ; aucun commit P44 au train 41 | MANQUANT | confirmé : <PlanungsPanel> App.jsx:11322 sans statusVon |
| 41 · P3 P47 | TRAIN-41.txt : qcm-p1 : « offen » en orange au tableau des confirmations ; profil lecture seule voit « qui planifie » ; option « ouvrir… | part module seule au gel : 695dfa59b7, src/modules/bestaetigung/logic.js:307 « offen » orange + banc qcm-k07-12-offen-ist-orange ; les 18 lignes de lignes/T41/P3-P47.txt ne sont pas posées (0/18) : ErsatzListe et praesenzSchlag im… | MANQUANT | confirmé : startWahl absent, ErsatzListe/praesenzSchlag non branchés |
| 41 · P3 P48 | TRAIN-41.txt : Bestätigung : une absence sur un jour FUTUR confirmé met la mission en « abgelehnt » | branche m5/t41-plan-b-1114-r @833479e4c5 jamais entrée : clé `abwesenheit:kollision_zukunft_abgelehnt` et banc p48-abwesenheit-zukunft-abgelehnt absents du gel | MANQUANT | confirmé : clé abwesenheit:kollision_zukunft_abgelehnt = 0 occurrence |
| 41 · P3 P53 | TRAIN-41.txt : Ancres de test manquantes (Kasten nommer, konto-passwort, ma-profil-foto, Papierkorb Anträge, notation-key…) | aucune trace au gel : git log « P53 »/« ancre »/« Anker » au 41 ; grep data-anker konto-passwort, ma-profil-foto, Kasten nommer, Papierkorb Anträge : rien ; data-notation-key date de 2026-10 | MANQUANT | non recontrôlé |
| 41 · P3 P57 | TRAIN-41.txt : Profil MA : mot de passe en allemand ; compte sans fiche ≠ impasse ; « Änderung melden » ; erreurs photo/fichier nommées… | part B non posée : ligne App.jsx l.20045 de lignes/T41/P57-B.txt absente, src/ma/MaProfilDokumente.jsx absent ; part A livrée d9c0e7cda9, 11/11 lignes ; part C9 retirée par 2166dacb81, la lecture de la Personalakte vient de H7 a2e… | MANQUANT | confirmé : MaProfilDokumente.jsx absent (seul un commentaire profilHilfen.js:63) |
| 41 · P3 P58 | TRAIN-41.txt : Coque salarié : catalogue « Heute » attend l'écran prêt ; parts lues avec la ligne (teilVorab) ; barre d'onglets fixée e… | « teilVorab » et barre d'onglets 7 boutons ≥ 48 px : aucune trace au gel (grep teilVorab, git log 48 px) ; part « Heute attend l'écran » seule : 00370fd0c7 / 9b166762df, src/lib/maStartVorladen.js:51 sous `perf:ma_heute_wartet` ét… | MANQUANT | confirmé : teilVorab = 0 |
| 41 · P3 P65 | TRAIN-41.txt : Arbeitsunfall hors ligne : la déclaration part sans photo et le dit (FOTO_SPAETER_TEXT) | FOTO_SPAETER_TEXT défini src/modules/arbeitsunfall/logic.js:27 mais lu nulle part hors ce fichier ; aucun commit P65 au 41 ; la clé `ma:arbeitsunfall` est en V1 (VAGUES-43 l.59) mais n'allume pas ce comportement | MANQUANT | confirmé : FOTO_SPAETER_TEXT défini logic.js:27, lu nulle part |
| 41 · P3 P73 | TRAIN-41.txt : Schwarzes Brett Dispo joignable (BLOQUANT P047-F1, part App.jsx manquante) | aucune trace au gel : git log « P047-F1 » et « P73 » ; grep P047-F1 dans src : rien, seuls P047-F2/F4 | MANQUANT | confirmé : P047-F1 = 0 |
| 41 · P3 P78 | TRAIN-41.txt : LN : accepter deux fois n'avertit pas deux fois le Sakra ; « Sakra anschreiben » bloqué en lecture seule ; « Fehlende LN… | aucune trace au gel : git log « P78 », « anmahnen », « anschreiben » au 41 ; la confirmation src/legacy/App.jsx:14594 date de 2026-08-10, pas du 41 | MANQUANT | non recontrôlé |
| 41 · P4 SM-04 | TRAIN-41.txt : JA7 volet bande : les Vorwarnungen aussi dans la bande (Beifahrer) de l'écran visé, max 3, sans doublon | clé josan.vorwarnen = « aus » dans la carte prod l.81 | MANQUANT | confirmé : bandMitVorwarnen = 0 |
| 41 · P4 VW-04 | TRAIN-41.txt : qcm-pa1 : phrase « qui voit le contact d'urgence » alignée sur le serveur (3 endroits) ; export Excel sans contact d'urg… | volets 1-2 livrés : 35bcb3b9f5 + af1ccd7b54 + e66390849e, src/legacy/App.jsx:3289 ; mais le masque médical 21791cbf0d (personal:medizin_dokument_maske) n'est PAS ancêtre du gel : grep « medizin_dokument_maske » dans src/ et supaba… | MANQUANT | confirmé : medizin_dokument_maske = 0 (src, supabase) |
| 41 · P4 VW-06 | TRAIN-41.txt : Schulung : l'avertissement « avis non envoyé » vient APRÈS le succès ; date obligatoire dès qu'un champ autre que « payé… | cherché : « VW-06 », « vw06 », « Schulung » + avis/date dans les messages de commit ; seule règle au gel src/modules/verwaltung/logic.js:696 (06e30e0db8, 23.10) : la date n'est exigée que pour le neuf ou si von/bis/datum changent,… | MANQUANT | non recontrôlé |
| 42 · P2 A23 | TRAIN-42.txt : Bancs droits jamais écrits : garde 120510 qui se contente d'un commentaire (mi-T4), cas « sans source_key »/« KV prime »… | f119e3fc62/8c15cd17d0/502f0cb22e (m3/t42e-lnp3-1114) hors gel ; src/__tests__/a23-1114 absent ; CONFORME SUIVI.md:1138 | MANQUANT | confirmé : dossier a23-1114 absent |
| 42 · P2 A24 | TRAIN-42.txt : Requête de lecture qui compte en prod les cellules aux clés parasites (D16) | 3b60e577d7 (m3/t42e-lnp3-1114) hors gel ; scripts/lecture/a24-cles-parasites.sql absent ; CONFORME SUIVI.md:1159 | MANQUANT | confirmé : script a24 absent |
| 42 · P2 B9 | TRAIN-42.txt : Jetons dans les erreurs : errorLog coupe aussi les URL relatives à paramètres et masque les JWT (eyJ…) | ff4f1e0f97 + 4f08b7a2f0 (m3/t42d-plan-b-1114) hors gel ; errorLog.js sans masque JWT au gel ; CONFORME SUIVI.md:1132 | MANQUANT | confirmé : aucun masque « eyJ » dans modules/diagnose |
| 42 · P2 B14 | TRAIN-42.txt : Documents médicaux : nom de l'examinateur et note masqués sans droit santé | masque client VW-04 v1 21791cbf0d (clé personal:medizin_dokument_maske) hors gel ; seule la preuve serveur c3ee45843a t42-sql/b14-medizin-server-geschlossen est là | MANQUANT | confirmé (même clé que VW-04) |
| 42 · P2 C10 | TRAIN-42.txt : Compte sans fiche : plus « Profil nicht gefunden » seul ; avis à la Disposition, mot de passe et push restent | texte nu App.jsx:21616 et ProfilMaquette.jsx:170 ; aucun commit C10 entre 643d1e3cc2 et 4672bbf22b (PORTEURS-PASSE3.md:31) | MANQUANT | non recontrôlé |
| 42 · P2 C11 | TRAIN-42.txt : Miroir local marqué par compte, effacé au changement de compte (G32) — d'abord vérifier si cacheIdentitaet le couvre déj… | m4/t42-auth-1114@86092c80b7 (clé lesen:spiegel_konto_marke) hors gel ; 0 « spiegel_konto » dans src (PORTEURS-PASSE3.md:32) | MANQUANT | confirmé : spiegel_konto = 0 |
| 42 · P2 I1 | TRAIN-42.txt : 46 messages d'erreur passent par fehlerKlartext (29 modules) ; plus de texte serveur brut dans le message de droits | 0 commit I1 dans 643d1e3cc2..4672bbf22b ; diff src : seuls ajouts fehlerKlartext = banc A22 ; DECISIONS-PROPRIETAIRE.md:324 (DIAG) ; aucun RENDU DIAG | MANQUANT | non recontrôlé |
| 42 · P2 I2 | TRAIN-42.txt : Canal d'erreurs des requêtes (meta.lesefehler) nommé dans « Quelle fehlt » ; hooks fehler/erneut dans ~60 écrans | « lesefehler » : 0 ligne ajoutée dans src au train ; plan-b « I2/I4 : rien fait » (inbox/M6.ctrl/20261114T204244Z…e94i) ; aucun RENDU DIAG ensuite | MANQUANT | non recontrôlé (lesefehler existe déjà, 26 occurrences d'avant le 42) |
| 42 · P2 I4 | TRAIN-42.txt : Listes vides : « Konnte nicht geladen werden » + « Erneut laden » (35 états vides), sur le composant de prod LeerOderFeh… | LeerOderFehlerSchalter : 0 ligne ajoutée au train (composant d'avant 42) ; aucun commit I4 ; ECARTS.md:490 (repris DIAG), rien livré | MANQUANT | non recontrôlé |
| 42 · P2 I5 | TRAIN-42.txt : Profil MA : photo illisible et refus serveur distingués ; erreurs de fichier nommées (04-10/11) | aucun commit I5 / « 04-10 » dans le gel ; nav37 le 14.11 19:22Z : « C10 et I5 au train 42 » à reprendre (inbox/M6/20261114T192203Z…gjlq), pas de RENDU | MANQUANT | non recontrôlé |
| 42 · P2 K2 | TRAIN-42.txt : DiagnoseView montre les magasins non relus (nichtGelesen) du Werksreset ; commentaires périmés de sammler.js | DiagnoseView.jsx : 0 « nichtGelesen » ; diagnose/sammler.js inchangé au train ; DIAG le 14.11 : « K2, K3, I1/I2/I4 : 0 ligne de code » (inbox/M6/…k8nx l.30) | MANQUANT | confirmé : nichtGelesen = 0 dans modules/diagnose |
| 42 · P2 K3 | TRAIN-42.txt : Gate-sweep : angle mort de la regex IDIOM.anhaengen (T50 file commune) ; témoin ⑥ K2 | gate-sweep.mjs non touché pour IDIOM.anhaengen au train (l.247 inchangée ; seul 1f2422f53c = D1/D2 du 41) ; aucun commit K3 | MANQUANT | non recontrôlé |
| 42 · P2 L3 | TRAIN-42.txt : Horloge des veilles : waechter_uhr aktiv = true, staging puis prod ; puis passation `uebernommen` famille par famille (2… | supabase/migrations : aucun 20261113433470 dans le gel ; aucun geste waechter_uhr.aktiv écrit (SUIVI.md:386 PRÉVU) ; trou L3-TICK après 43 (TROUS.md:33) | MANQUANT | confirmé : aucune migration 433470 ; mig 433630:33-34 dit waechter_uhr.aktiv = false en prod |
| 42 · P3 P90 | TRAIN-42.txt : D5 restes : grille PlanEdit recalculée à l'arrivée de la liste (mi-2) ; wa_ohne caché au MA (verbergen, mi-3) ; gesendet… | 91cbddfd2c, b69b707d67, e4a35043ad hors gel ; tests t42-d5-restes absents ; lignes T42/P3-P90.txt (71, 3050, 7237) non posées ; seul mi-3 = B7 433650 dans le gel | MANQUANT | confirmé : bancs t42-d5-restes absents |
| 42 · P3 P92 | TRAIN-42.txt : Dispo : écart audit plan-schicht — l'index 17 montre les entrées des collègues ; antidatage jusqu'à 24 h (PS-01) ; refus… | 7913b7eb0d hors gel ; einsatzsteuerung/kopieNurEigene.js absent ; planSenden.js ≠ branche ; PS-01/PS-02 : aucun commit trouvé | MANQUANT | confirmé : kopieNurEigene = 0 |
| 42 · P3 P94 | TRAIN-42.txt : Sakra modifie le LN digital de son chantier (nouvelle version tracée) tant que le client n'a pas signé | serveur 433490 (3f6f431152) + catalogue 5ed099c33c dans le gel, clé `ln:sakra_aendern` INVENTAIRE:242 ; client sakraAendern.js (a13287cd65/608dcaaa49) absent | MANQUANT | confirmé : seul le droit ln.sakra_aendern au catalogue (rechteKatalog.js:134) + serveur 433490 ; aucun écran |
| 42 · P3 P103 | TRAIN-42.txt : Abwesenheit : panneau « Auswirkungen » aussi sur un congé ; heures des cases de Schicht en UTC (à contrôler, corriger si… | 4c7e11a715 hors gel ; urlaubGenehmigung.js ≠ branche, banc p103-auswirkungen-urlaub absent, T42/P103.txt non posé ; part UTC contrôlée « rien à corriger » (RENDU 14.11 11:58Z) | MANQUANT | non recontrôlé |
| 42 · P3 P122 | TRAIN-42.txt : Plan : chaque sauvegarde relit la semaine entière avant d'écrire (lenteur 3.2) | e6932b3dbc et c2d2a90da3 hors gel ; banc lenteur-0611/l4-sauvegarde-une-seule-lecture absent ; clé plan:schreiben_eine_lesung : 0 occurrence dans src | MANQUANT | confirmé : plan:schreiben_eine_lesung = 0 |
| 42 · P4 SM-09 | TRAIN-42.txt : 3 clés `smart:*` de fiches sans code en prod (audit F, noms non listés) | les 3 clés ne sont pas nommées ; les 19 fiches docs/schalter/smart-*.md ont toutes leur clé lue dans src/ ou supabase/ (grep smart[.:]<nom>) ; impossible de dire lesquelles l'audit visait | MANQUANT | non recontrôlé (à instruire) |
| 42 · PN-18 | TRAIN-42.txt : ? | src/modules/statistik/components/StatistikBereich.jsx:922 NachtragErloesStreifen() sans période (somme de tous les Nachträge genehmigt), monté sans props l.1307 ; cherché PN-18, PJ-03, periode dans le bandeau | MANQUANT | non recontrôlé |
| 42 · PN-20 | TRAIN-42.txt : ? | aucune trace PN-20/PJ ; l'avertissement « Der Monat hat sich seit dem Abschluss verändert » existe déjà (abschluss/components/MonatsAbschluss.jsx:415) mais aucun invalidateQueries ["abschluss"] depuis projekte/zeitbefund après Nac… | MANQUANT | non recontrôlé |
| 42 · P4 ST-16 | TRAIN-42.txt : ST-05 (réserve) : le fixe compté depuis l'entrée surestime les mois payés à l'heure | src/modules/statistik/firmenkosten.js:105-113 le fixe court toujours depuis eintritt, sans regarder les mois payés à l'heure ; cherché ST-16, ST-05 réserve, Stundenlohn/fix dans firmenkosten | MANQUANT | non recontrôlé |
| 42 · P4 ST-19 | TRAIN-42.txt : R3.3 lohnkosten_ablage sans écran lohn (rouge restant) | LohnkostenAblage monté dans lohnmonat (src/legacy/App.jsx:5878) + bancs r33-* présents ; mais aucun commit 42 et le « rouge restant » n'est pas identifiable (cherché ST-19, lohnkosten_ablage + écran lohn) | MANQUANT | non recontrôlé (à instruire) |
| 42 · P4 KS-03 | TRAIN-42.txt : Banc : chercher toute lecture de `status` dans la porte (mutant M4) | aucun banc « mutant M4 » sur une lecture de status dans la porte (cherché mutant M4, KS-03 dans src/__tests__/rueckzahlung-garde et modules/kraftstoff/__tests__) ; rueckzahlung-nur-genehmigt-pglite.test.js n'en a pas | MANQUANT | non recontrôlé |
| 42 · P4 KS-16 | TRAIN-42.txt : 11 gabarits de bancs Kraftstoff (CET 11–13, 38 faux verts retirés) | aucun gabarit Kraftstoff CET 11-13 trouvé (cherché CET 11/12/13, faux verts, gabarit dans src/ et scripts/, et dans les messages de commit) | MANQUANT | non recontrôlé |
| 42 · P4 FZ-05 | TRAIN-42.txt : tuevNeu appelle ereignisSpeichern sans clientRequestId | src/modules/fuhrpark/tuevNeu.js:44 fp.ereignisSpeichern({fahrzeugId, typ, datum, beschreibung}) toujours sans clientRequestId | MANQUANT | confirmé : src/modules/fuhrpark/tuevNeu.js:44 sans clientRequestId |
| 42 · P4 FZ-13 | TRAIN-42.txt : D7 : `fahrzeuge.aktueller_mitarbeiter_id` rempli par l'app à chaque attribution (le déclencheur trg_50 et l'historique e… | src/modules/fuhrpark/repository.js:1656 « aktueller_mitarbeiter_id volontairement absent » toujours là ; pas d'écriture client ni de rattrapage trouvés | MANQUANT | confirmé : fuhrpark/repository.js:1656 « volontairement absent » |
| 42 · P4 FZ-14 | TRAIN-42.txt : D14 Fahrgemeinschaft F5 : corriger les adresses pour l'avenir seulement | rien dans src/modules/fahrgemeinschaft (cherché D14, FZ-14, gilt ab/gueltigAb/Zukunft/adresse+histor) ; repository.js n'a pas de date d'effet d'adresse | MANQUANT | non recontrôlé |
| 42 · P4 VW-13 | TRAIN-42.txt : Stammdaten : 6 550 nœuds de matrices de droits rendus d'office (855 ms) | src/modules/rechte/RechteMatrix.jsx:107-111 rend toujours toutes les <li> de chaque groupe (details fermé mais enfants montés) ; aucun diff rechte/ ni stammdaten/ depuis 852d1a0f0e | MANQUANT | non recontrôlé |
| 42 · P4 VW-15 | TRAIN-42.txt : Taux « Std. » effacés après une modification des fiches par la Verwaltung | aucune trace (cherché VW-15, Std., stundensatz/satz + verlor/gelöscht/écras dans verwaltung, stammdaten, lib/stammdaten.js) | MANQUANT | non recontrôlé |
| 39–42 · P1 P44 | TRAIN-41/42 : absence future → « abgelehnt » | branche m5/t41-plan-b @833479e4c5 non ancêtre ; clé abwesenheit:kollision_zukunft_abgelehnt = 0 occurrence | MANQUANT | confirmé (0 occurrence) |
| 42 · P1 P54 (b) | TRAIN-42.txt : plancher légal des congés Teilzeit | clé lohn:urlaub_mindest_teilzeit lue nulle part | MANQUANT | confirmé : 0 occurrence src et supabase |
| 42 · P1 P56 | TRAIN-42.txt : ZF-06 risques résiduels | aucun commit (M5) | MANQUANT | non recontrôlé |
| 42 · P1 P61 | TRAIN-42.txt : feuille C2Vorschuss jamais atteinte | à trancher au visuel NAV37 | INCERTAIN | non recontrôlé (demande un écran) |

Trains 39 et 40 (parts P2+) : 0 MANQUANT au bilan ; je n'en ai pas trouvé non plus.

### A.2 — Ce que j'ajoute (pas dit, ou mal dit, dans le bilan)

| id | promis où | état réel dans le code (fichier:ligne) | verdict |
|---|---|---|---|
| 41 · P3 P74, part « ménage des LN jamais utilisés » | TRAIN-41.txt P3 P74 (ln:menage AUS) | src/lib/dokument/menage.js:28 menageArchivieren existe, mais AUCUN écran ne l'appelle (seuls un banc et scripts/ln-menage-inventar.mjs). La fiche docs/schalter/ln-menage.md le dit. La clé `ln:menage` est pourtant en V1 « POSER ». | MANQUANT (écran) — le bilan dit LIVRÉ ÉTEINT |
| 40/41 · P1 P12, part « jeton du 41 » | TRAIN-40.txt P1 P12 | src/modules/lohn/lohnabrechnungen.js:19 : fonction sans appelant ; App.jsx:13880 garde l'ancien groupement (dit par M5 en « réserve »). | MANQUANT (branchement) — compté LIVRÉ |
| 42 · P2 L3 → effet sur P2 A17 et 41 P4 UK-09 | TRAIN-42.txt P2 L3, A17 | mig 20261113433630:33-34 : les deux veilleurs sont « INERTES tant que waechter_uhr.aktiv = false … (prod : les deux) ». Les clés `waechter:glocken_recht` et `waechter:glocke_nur_mit_recht` (V5) ne produiront rien tant que L3 n'est pas fait. | ÉTEINT même après V5 |
| 42 · P3 P94 | TRAIN-42.txt P3 P94 | serveur seul (mig 20261113433490:165, clé `ln:sakra_aendern` en V5) ; aucun écran client. Allumer la clé ne donne rien à Sakra. | MANQUANT (déjà dit) — mais la clé est quand même en V5 |
| 42 · P4 VW-14 | TRAIN-42.txt P4 VW-14 | la garde serveur lit `stammdaten.adresse_nur_recht` (mig 20261111428800:79) ; cette clé vaut "ein" dans la carte prod 07:20Z (ligne 519). Le bilan dit « LIVRÉ ÉTEINT (… AUS) ». | LIVRÉ (allumé), pas ÉTEINT — si 428800 est posée |
| 40 · P2 L6 / P3 P34 ; 41 · P2 A15 | TRAIN-40.txt, TRAIN-41.txt | code présent (supabase/functions/push-dispatch/index.ts:91 ; src/lib/rechte.js:214 lit la variable de build VITE_RECHTE_RT_SITZUNG). Rien ne prouve le redéploiement de l'Edge ni le build avec la variable. | INCERTAIN (geste hors read_from) |
| 39 · P4 SM-03 | TRAIN-39.txt P4 SM-03 (`josan.vorwarnen`) | src/lib/audit/kennzahlen.js:183 livré ; mais la bande Vorwarnen (JosanVorwarnung.jsx:41) reste sous `josan.vorwarnen` = "aus" en prod, EXCLUE (ArbZG). | LIVRÉ pour le calcul, ÉTEINT pour l'assistant |

### A.3 — Livré mais ÉTEINT, et qui le RESTE après V1–V6 (aucune vague)

Clés lues par le code, absentes de la carte prod, et dans aucune vague « POSER » : `lohn:teamleiter_lesen` (P1 P47, A11, A12 → 44), `lohn:urlaub_kuerzung_entscheidung` (P1 P36, P48, GF-05 → 44), `smart.kein_modell` (SM-10 → 44), `zeit:zf_mineurs` (P1 P17 → 44), `kv_spiegel` / `schreib_zeile.azkeinstellungen` (P1 P26, E4 → geste à part), `lohn_nachweis_festsatz_zeile` (→ 44), `ma:homonym_kein_namensrueckfall` (A22 → 44), `planung:kaskade_foto_h3` (F8 → 44), `chat:archiv_verrou` (A19), `chat:teamchat_id_drossel` (A21, P101), `notation:note_korrigieren_server` (A7), `kv.spiegel_fehler_alarm` (D5), `geld_sicht.*` (B16), `plan:woche_jahr_garde` (P45), `offline_leiste:halt_online` et `start_wache_netz_tot` (G4), `offline:ausstand_verfall` (G5), `unterkunft:miete_anteilig` (UK-04, UK-05), `unterkunft:zahlung_monat_fallback` et `unterkunft:problem_keine_dublette` (UK-10), `d8:ohne_zuweisungen` et `d8:arbzg_zeilen` (D1, E1), `planung:arbzg_nacht` et `planung:arbzg_ausnahme_gf` (P42, ArbZG exclu), `<domaine>:blob` (E3, après 43), `rollen:loehne_nur_saetze_lesen` (lohn-04, nulle part).

Gestes hors read_from encore à faire (du bilan, 21) : porte C15 e18_01 (V5b.11), pose hors ordre D10, Edge push-dispatch (L6/P34), variable de build A15, waechter_uhr (L3), E4 réalignements de paramètres, R5-15, KW47 « P0 » (P51/P107), visuel P105, mesure H9.

## (B) Interrupteurs à allumer

Deux méthodes indépendantes : (1) mon propre balayage du code au commit 8b2c35a640 — toutes les chaînes « clé » de src/ hors bancs (4 621 chaînes), les lecteurs sans séparateur, les lectures `->> 'clé'` des 359 migrations qui citent read_from ; (2) relecture des 4 registres (colonne des clés) contre la carte prod et VAGUES-43. Puis, pour chaque clé à poser : valeur recalculée depuis le code (232 confirmées par script, les autres par lecture du lecteur), et recherche d'un appelant vivant depuis src/main.jsx.

Résultat : 292 clés « POSER » (V1 26, V2 8, V3 37, V4 33, V5 165, V5b 10, V6 13), toutes ABSENTES de la carte prod 07:20Z, toutes trouvées dans le code. Valeur : 232 confirmées par script, environ 55 par lecture du lecteur (alias de schalterAn), 5 lecteurs indirects non ouverts un à un (`ma:startpunkt_meldung`, `rechte:menue_erst_nach_tabelle`, `auth:passwort_zehn`, `ln:digital_hinweis`, `ln:folge_ln`) ; aucune contradiction trouvée, sauf `ln_ma_digital`. 12 clés des vagues sont DÉJÀ en prod (non listées). 3 sont HORS → 44.

| clé (nom exact) | lue à (fichier:ligne) | valeur AN | prod 07:20Z | prête | vague · remarque |
|---|---|---|---|---|---|
| `kraftstoff:wochen_archiv` | src/modules/kraftstoff/wochenArchiv.js:23 ; mig 20261112431150:89 | "an" | absente | oui | V1 |
| `projekte:nachtrag_tracker` | src/modules/projekte/einsatzProjekt.js:18 | "an" | absente | oui | V1 |
| `doku:bautagebuch` | src/modules/bautagebuch/logic.js:15 ; mig 20261113432760:95 | "an" | absente | oui | V1 |
| `ma:arbeitsunfall` | src/modules/arbeitsunfall/logic.js:19 ; mig 20261113432240:110 | "an" | absente | oui | V1 · N'allume PAS P65 (texte « Foto später », jamais branché). |
| `arbeitsunfall:foto_nur_verbandbuch` | mig 20261113432250:59 | "an" | absente | oui | V1 |
| `komm:nur_eigene_nachrichten` | src/modules/mitteilungen/eigeneNachricht.js:17 | "an" | absente | oui | V1 |
| `dokumente:schon_unterwegs_streng` | src/lib/dokument/schonUnterwegsStreng.js:46 | "an" | absente | oui | V1 |
| `ln:auf_kommando` | src/lib/lnZeitraum.js:57 | "an" | absente | oui | V1 |
| `ln:menage` | src/lib/lnZeitraum.js:60 | "an" | absente | NON | V1 · Aucun écran n'appelle menageArchivieren (src/lib/dokument/menage.js:28 ; fiche docs/schalter/ln-menage.md : « Noch ruft kein Bildschirm … auf »). Allumer ne change rien. |
| `nk:zweite_meldung` | mig 20261113432270:231 | "an" | absente | oui | V1 |
| `dokumente:ma_beteiligt_schluessel` | mig 20261113432400:42 | "ein" | absente | oui | V1 |
| `kvs:dokumente` | src/components/MaDokument.jsx:38 ; mig 20261031124001:252 | "tables" | absente | oui | V1 · Valeur "tables" (modusFuer, src/data/backendFlag.js:148) ; "an" ne ferait rien. |
| `mae:client` | src/modules/bestaetigung/maeClient.js:10 ; mig 20261113432950:165 | "an" | absente | oui | V1 |
| `planung:duplikat_neu_zuordnen` | src/lib/duplikationFrisch.js:142 | "an" | absente | oui | V1 |
| `plan:storno_grund_pflicht` | src/legacy/App.jsx:9357 | "an" | absente | oui | V1 |
| `audit:parcours_gefuehrt` | src/modules/audit/parcours.js:45 | "ein" | absente | oui | V1 |
| `ui:barrierefrei` | src/modules/gemeinsam/barrierefrei.js:19 | "an" | absente | oui | V1 |
| `ui:zentrale_kopf` | src/modules/gemeinsam/zentraleKopf.js:17 | "an" | absente | oui | V1 |
| `verlauf:antraege_wie_bildschirm` | mig 20261112418650:68 | "an" | absente | oui | V1 |
| `josan.antrag_arten` | src/modules/assistent/handeln.js:219 | "ein" | absente | oui | V1 · Allume aussi SM-02 (Krank/Material de l'assistant). |
| `kraftstoff:ma_nachtraeglich` | src/modules/kraftstoff/maNachtraeglich.js:38 ; mig 20261113432230:83 | "ein" | absente | oui | V1 |
| `chantier:spiegel_lesen_wie_kv` | mig 20261111421500:51 | "an" | absente | oui | V1 |
| `fuhrpark:fuehrerschein_tl_el` | mig 20261113432600:113 | "an" | absente | oui | V1 |
| `projekte:nachtrag_zahlung` | src/modules/projekte/nachtrag.js:350 | "an" | absente | oui | V1 |
| `projekte:nachtrag_storno` | src/modules/projekte/nachtrag.js:151 | "an" | absente | oui | V1 |
| `projekte:ist_korrektur_perioden` | src/modules/projekte/logic.js:23 | "an" | absente | oui | V1 |
| `smart.auftragsbuch_server` | src/modules/smart/auftragRepository.js:33 ; mig 20261112420100:37 | "ein" | absente | oui | V2 |
| `josan.gedaechtnis` | src/modules/smart/gedaechtnisRepository.js:35 ; mig 20261112431320:57 | "ein" | absente | oui | V2 |
| `smart.kein_modell` | src/modules/smart/kiSchalter.js:21 ; mig 20261113432960:90 | "ein" | absente | code oui | V2 · HORS-44 (M4 c0z9) : pas à allumer maintenant |
| `plan.sperre_serveur` | src/data/repositories/planung.js:2020 ; mig 20261111429950:280 | "ein" | absente | oui | V2 |
| `plansperre.je_funktion` | src/modules/verwaltung/plansperreFunktion.js:52 ; mig 20261111429900:100 | "ein" | absente | oui | V2 |
| `funktion.code_normalisieren` | mig 20261111429860:108 | "ein" | absente | oui | V2 |
| `gf:profil_v2` | src/lib/roles.js:670 | "an" | absente | oui | V2 |
| `gf:cockpit_periode` | src/modules/koordination/gfPeriode.js:20 | "an" | absente | oui | V2 |
| `gf:kachel_nicht_gemessen` | src/modules/koordination/logic.js:2329 | "an" | absente | oui | V2 |
| `lohn:abrechnung_nur_lohn` | mig 20261112431400:66 | "an" | absente | oui | V3 |
| `buero:alter_monat_sperre` | mig 20261113432280:32 | "an" | absente | oui | V3 |
| `lohn:feiertag_stundengenau` | src/lib/lnOptimierung.js:319 | "an" | absente | oui | V3 |
| `lohn:minijob_baustelle_mindest` | src/modules/lohn/minijobMindest.js:17 | "an" | absente | oui | V3 |
| `lohn_grundlage_ausgleich` | src/modules/lohn/grundlageAusgleich.js:30 | "ein" | absente | oui | V3 |
| `lohn:bestaetigt_ein_richter` | src/lib/woche.js:124 | "an" | absente | oui | V3 |
| `lohn:urlaub_ohne_vertrag_unbezahlt` | src/lib/vertrag.js:312 | "an" | absente | oui | V3 |
| `lohn.abschluss_journal_nur_anfuegen` | mig 20261111429943:50 | "ein" | absente | oui | V3 |
| `stunden_ohne_plan_write` | mig 20261113433300:96 | "ein" | absente | oui | V3 |
| `verlauf:austritt_satz_maske` | mig 20261113432360:25 | "an" | absente | oui | V3 |
| `lohn:export_gesamt_csv` | src/modules/dateien/lohnexport.js:169 | "an" | absente | oui | V3 |
| `zeit:nachmeldung_reklamation` | src/modules/maDesign2/stunden/Stunden.jsx:37 | "an" | absente | oui | V3 |
| `zeit:ist_person_zuordnen` | src/modules/zeitbefund/istOhnePerson.js:32 ; mig 20261113433120:96 | "an" | absente | oui | V3 |
| `zeit:schicht_fahrt_nachtrag` | src/modules/zeitbefund/schichtFahrtNachtrag.js:7 | "an" | absente | oui | V3 |
| `durchfuehrung:krank_zurueck_melden` | src/modules/durchfuehrung/krankZurueck.js:14 | "an" | absente | oui | V3 |
| `lohn:algo_okt_1114` | src/lib/lohnSchalter1114.js:15 | "an" | absente | oui | V3 |
| `lohn:nachweis_eigene_zeilen_1114` | src/lib/lohnSchalter1114.js:16 | "an" | absente | oui | V3 |
| `lohn:buero_ueberlappung_server` | src/lib/lohnSchalter1114.js:18 ; mig 20261113432990:55 | "an" | absente | oui | V3 |
| `lohn:buero_einsatz_rueckfrage_1114` | src/lib/lohnSchalter1114.js:19 | "an" | absente | oui | V3 |
| `lohn:brutto_hinweis` | src/modules/lohn/bruttoHinweis.js:18 | "an" | absente | oui | V3 |
| `lohn:sperre_failclosed` | src/lib/sperrLesung.js:25 | "an" | absente | oui | V3 |
| `lohn:monat_geteilt` | src/modules/lohn/components/monatGeteilt.js:15 | "an" | absente | oui | V3 |
| `buero:datev_vermerk_monat` | src/modules/lohn/bueroExportVermerk.js:25 | "an" | absente | oui | V3 |
| `buero:monat_uebernehmen_sammel` | src/modules/lohn/buero.js:1478 | "an" | absente | oui | V3 |
| `lohn:buero_satz_ein_ort` | src/modules/lohn/bueroExportVermerk.js:27 | "an" | absente | oui | V3 |
| `lohn:segment_merken` | src/modules/lohn/lohnSegmentMerken.js:17 | "an" | absente | oui | V3 |
| `lohn:urlaub_kuerzung_entscheidung` | src/lib/rechteKatalog.js:297 ; mig 20261113433790:46 | "an" | absente | code oui | V3 · HORS-44 (M4 c0z9) : pas à allumer maintenant |
| `lohn:urlaub_kuerzung_ausblenden` | src/modules/lohn/abwesenheitHinweise.js:28 | "an" | absente | oui | V3 |
| `urlaub:jahreswechsel_18h` | src/modules/abwesenheit/luSchalter.js:15 | "an" | absente | oui | V3 |
| `urlaub:kontojahr_anzeige` | src/modules/abwesenheit/luSchalter.js:13 | "an" | absente | oui | V3 |
| `urlaub:uebertrag_verfall_waechter` | src/modules/abwesenheit/luSchalter.js:14 | "an" | absente | oui | V3 |
| `antraege:gespraech_glocke` | src/modules/abwesenheit/luSchalter.js:17 | "an" | absente | oui | V3 |
| `abwesenheit:resturlaub_spalte` | src/modules/abwesenheit/luSchalter.js:12 | "an" | absente | oui | V3 |
| `urlaub:op_id_einmal` | src/modules/abwesenheit/luSchalter.js:16 | "an" | absente | oui | V3 |
| `lohn:einstellungen` | src/lib/lohnEinstellungenWirkung.js:23 | "ein" | absente | oui | V3 · Valeur "ein". Jamais avant le code du 43 en prod (condition VAGUES). |
| `zeit:ist_hinweis_strikt` | src/modules/zeitbefund/maIstHinweis.js:28 | "an" | absente | oui | V3 |
| `eigen_zeile` | mig 20261110120000:89 | "ein" | absente | oui | V3 · Clé maîtresse, effet large (tout grundschluessel sans entrée propre) ; dernière de V3. |
| `eigen_eintrag` | src/lib/kvEigenEintrag.js:48 ; mig 20261111102000:373 | "ein" | absente | oui | V3 |
| `lohn:nachweis_feiertag_unbezahlte_schicht` | src/modules/lohn/nachweis.js:34 | "an" | absente | oui | V4 |
| `lohn:nachweis_zuschlag_vertrag_tag` | src/modules/lohn/nachweis.js:34 | "an" | absente | oui | V4 |
| `lohn:nachweis_pause_gelebt` | src/modules/lohn/nachweis.js:34 | "an" | absente | oui | V4 |
| `lohn:nachweis_pdf_azk_folgemonat` | src/modules/lohn/nachweisVorlage.js:32 | "an" | absente | oui | V4 |
| `lohn:nachweis_feiertag_vertrag_am` | src/modules/lohn/nachweis.js:34 | "an" | absente | oui | V4 |
| `lohn:nachweis_verlauf_feiertage_berechnet` | src/modules/lohn/nachweis.js:34 | "an" | absente | oui | V4 |
| `lohn:urlaubsentgelt_nur_bezahlt` | src/modules/lohn/urlaubsentgelt.js:34 | "an" | absente | oui | V4 |
| `lohn:wochenstunden_vertrag_am` | src/modules/lohn/vertragsWochen.js:25 | "an" | absente | oui | V4 |
| `lohn:azk_vormonat_monat_zu` | src/modules/lohn/components/NachweisTab.jsx:8 | "an" | absente | oui | V4 |
| `lohn:buero_kondition_datiert` | src/modules/lohn/bueroDatiert.js:16 | "an" | absente | oui | V4 |
| `lohn:abzug_verfuegbar_altformat` | src/modules/lohn/abzugVerfuegbar.js:23 | "an" | absente | oui | V4 |
| `zeitbefund:abrechnung_ohne_sid` | src/modules/zeitbefund/adapter.js:603 | "an" | absente | oui | V4 |
| `zeitbefund:ist_folgt_person` | src/modules/zeitbefund/adapter.js:585 | "an" | absente | oui | V4 |
| `lohn:wartezeit_krank_baustelle` | src/lib/lohnMineurs.js:14 | "an" | absente | oui | V4 |
| `lohn:uez_je_tag` | src/lib/lohnMineurs.js:16 | "an" | absente | oui | V4 |
| `lohn:buero_fixgehalt_unbezahlt` | src/lib/lohnMineurs.js:15 | "an" | absente | oui | V4 |
| `lohn:grundlohn_je_satz` | src/lib/lohnMineurs.js:17 | "an" | absente | oui | V4 |
| `lohn:glocken_nur_lohn` | src/lib/lohnMineurs.js:19 | "an" | absente | oui | V4 |
| `lohn:vertrag_verlauf_nachtrag` | src/lib/lohnMineurs.js:18 | "an" | absente | oui | V4 |
| `lohn:pruefassistent_mineurs` | src/lib/lohnMineurs.js:20 | "an" | absente | oui | V4 |
| `lohn:lnw_zuschlaege_wie_paie` | src/lib/lohn.js:1483 | "an" | absente | oui | V4 |
| `lohn:netminutes_24h_null` | src/lib/lohn.js:1483 | "an" | absente | oui | V4 |
| `lohn:lnw_bis_2400` | src/lib/lohn.js:1483 | "an" | absente | oui | V4 |
| `lohn:vertragwechsel_rueckwirkend` | src/lib/vertrag.js:318 | "an" | absente | oui | V4 |
| `lohn:minuten_seit_basis_berlin` | src/lib/dates.js:739 | "an" | absente | oui | V4 |
| `lohn:rentabilitaet_wie_paie` | src/lib/lohn.js:1483 | "an" | absente | oui | V4 |
| `lohn:entscheide_1111_nz6h` | src/lib/lohnEntscheide1111.js:25 | "an" | absente | oui | V4 |
| `lohn:entscheide_1111_azk_konto` | src/lib/lohnEntscheide1111.js:26 | "an" | absente | oui | V4 |
| `lohn:entscheide_1111_uhrzeit` | src/lib/lohnEntscheide1111.js:27 | "an" | absente | oui | V4 |
| `lohn:entscheide_1111_vma999_okt` | src/lib/lohnEntscheide1111.js:28 | "an" | absente | oui | V4 |
| `lohn:entscheide_1111_werkstudent_okt` | src/lib/lohnEntscheide1111.js:29 | "an" | absente | oui | V4 |
| `lohn:entscheide_1111_lohngruppe_vertrag` | src/lib/lohnEntscheide1111.js:30 | "an" | absente | oui | V4 |
| `lohn:entscheide_1111_beginn_ende` | src/lib/lohnEntscheide1111.js:31 | "an" | absente | oui | V4 |
| `lohn:teamleiter_lesen` | src/lib/roles.js:570 ; mig 20261113433690:58 | "an" | absente | code oui | V4 · HORS-44 (M4 c0z9) : pas à allumer maintenant |
| `abwesenheit:zurueck_ehrlich` | src/modules/abwesenheit/luSchalter.js:18 | "an" | absente | oui | V5 |
| `anforderungen.antwort_vor_ort` | src/modules/anforderungen/fuerDichAnsicht.js:66 | "an" | absente | oui | V5 |
| `anforderungen.austritt_filter` | src/modules/anforderungen/dispoAnsicht.js:145 | "an" | absente | oui | V5 |
| `antraege:gespraech_teamleiter` | src/modules/antraege/logic.js:333 | "an" | absente | oui | V5 |
| `antraege:vorschuss_storno_gleicher_monat` | src/modules/antraege/schalter.js:4 | "an" | absente | oui | V5 |
| `arbeitsunfall:unfall_ohne_fileindex` | src/lib/files.js:112 | "an" | absente | oui | V5 |
| `audit:kennzahlen_schirm` | src/legacy/App.jsx:699 | "an" | absente | oui | V5 |
| `audit:mappe_pdf` | src/modules/audit/mappePdf.js:22 | "an" | absente | oui | V5 |
| `chat:alle_entfernen_leitung` | src/modules/chat/alleEntfernen.js:44 ; mig 20261113433745:62 | "an" | absente | oui | V5 |
| `cockpit:metier` | src/legacy/App.jsx:225 | "an" | absente | oui | V5 |
| `datencenter:fakt_ohne_ids` | src/modules/datencenter/zurueckstellung.js:49 | "an" | absente | oui | V5 |
| `datencenter:nur_sichtbare_quellen` | src/modules/datencenter/hooks.js:13 | "an" | absente | oui | V5 |
| `datencenter:plan_erledigt_bleibt` | src/modules/datencenter/planErledigt.js:31 | "an" | absente | oui | V5 |
| `db:pflichten` | src/modules/ln/rechnungLnPflicht.js:14 ; mig 20261112431100:83 | "ein" | absente | oui | V5 |
| `dokumente:korrektur_feld_recht` | src/lib/dokument/korrekturFeldRecht.js:44 | "an" | absente | oui | V5 |
| `durchfuehrung.abschluss_pruefung` | src/modules/durchfuehrung/components/PraesenzKontrolle.jsx:723 | "an" | absente | oui | V5 |
| `durchfuehrung.befehl_ueberschreibungen` | src/lib/befehle.metier.js:375 | "an" | absente | oui | V5 |
| `durchfuehrung.haken_mit_grund` | src/modules/durchfuehrung/components/DurchfuehrungBoard.jsx:669 | "an" | absente | oui | V5 |
| `durchfuehrung.kontrolle_cadenas` | src/modules/durchfuehrung/repository.js:643 | "an" | absente | oui | V5 |
| `durchfuehrung.masse_gesehen` | src/modules/durchfuehrung/repository.js:665 | "an" | absente | oui | V5 |
| `durchfuehrung.wiederoeffnen_mit_grund` | src/modules/durchfuehrung/kontrolle.js:242 | "an" | absente | oui | V5 |
| `entscheidungen:quelle_label` | src/modules/koordination/quelleLabel.js:26 | "an" | absente | oui | V5 |
| `fahrgemeinschaft:handfahrten_ma` | src/legacy/App.jsx:20188 | "an" | absente | oui | V5 |
| `fahrgemeinschaft:plaetze_deckel` | src/modules/fahrgemeinschaft/repository.js:599 | "an" | absente | oui | V5 |
| `fahrgemeinschaft_register_recht` | src/modules/fahrgemeinschaft/repository.js:108 | "an" | absente | oui | V5 |
| `flotte:fuelwk_treffpunkt` | src/lib/fuelwkTreffpunkt.js:32 | "an" | absente | oui | V5 |
| `fuhrpark.fiche_fassung` | src/modules/fuhrpark/repository.js:2081 | "ein" | absente | oui | V5 |
| `fuhrpark:fuehrerschein_nur_lesen` | src/modules/fuhrpark/components/FuhrparkBereich.jsx:951 | "an" | absente | oui | V5 |
| `fuhrpark:fz02_fristen_glocken` | src/modules/fuhrpark/fz02Schalter.js:10 | "an" | absente | oui | V5 |
| `fuhrpark:fz04_tuev_grenzen` | src/modules/fuhrpark/tuevNeu.js:11 | "an" | absente | oui | V5 |
| `fuhrpark:gf11_reparatur_freigabe` | src/modules/fuhrpark/reparaturFreigabe.js:27 | "an" | absente | oui | V5 |
| `fuhrpark:team_sicht` | src/legacy/App.jsx:669 ; mig 20261113432740:44 | "ein" | absente | oui | V5 |
| `geraet:berechtigungen` | src/modules/geraet/berechtigungen.js:21 | "an" | absente | oui | V5 |
| `glocke:erinnerung_homonym_refus` | src/modules/notifications/logic.js:801 | "an" | absente | oui | V5 |
| `glocke:stichtag_accuse_knopf` | src/modules/notifications/stichtag.js:41 | "an" | absente | oui | V5 |
| `heute:fg_abgefahren_weg` | src/modules/maHeute/fgAbgefahren.js:8 | "an" | absente | oui | V5 |
| `josan.dimensionen` | src/modules/assistent/josanSchalter.js:23 | "ein" | absente | oui | V5 |
| `ketten.ja_an_ersatz` | src/lib/ketten/repository.js:1248 | "an" | absente | oui | V5 |
| `ketten.vorbereitet_nicht_laeuft` | src/lib/ketten/ketteKompass.js:166 | "an" | absente | oui | V5 |
| `komm:abwesenheit_maske` | src/modules/dispoteam/komm/kommRubriken.js:114 | "an" | absente | oui | V5 |
| `komm:tl_ohne_dispo_faden` | src/modules/chat/schalter.js:4 | "an" | absente | oui | V5 |
| `koordination:befund_wiederkehr` | src/modules/koordination/logic.js:2388 | "an" | absente | oui | V5 |
| `koordination:bericht_kennzahlen` | src/modules/koordination/kachelKennzahlen.js:25 | "an" | absente | oui | V5 |
| `koordination:frist_pflicht_auftrag` | src/modules/koordination/logic.js:2360 | "an" | absente | oui | V5 |
| `kraftstoff:anfrage_korrektur` | src/modules/kraftstoff/anfrageKorrektur.js:20 ; mig 20261113432670:157 | "ein" | absente | oui | V5 |
| `kraftstoff:lohnabzug_recht_streng` | src/modules/kraftstoff/repository.js:3693 | "ein" | absente | oui | V5 |
| `kraftstoff:offline_wartet_netz` | src/modules/kraftstoff/offlineWartend.js:11 | "ein" | absente | oui | V5 |
| `kraftstoff:pruefung_glocke_immer` | src/modules/kraftstoff/repository.js:1918 | "ein" | absente | oui | V5 |
| `kraftstoff:rueckzahlung_ausnahme` | src/modules/kraftstoff/rueckzahlungAusnahme.js:59 | "ein" | absente | oui | V5 |
| `kraftstoff:rueckzahlung_nur_genehmigt` | src/modules/kraftstoff/repository.js:2851 ; mig 20261113433800:33 | "an" | absente | oui | V5 |
| `leerstand:eine_regel` | src/modules/statistik/sammler.js:36 | "an" | absente | oui | V5 |
| `lesen:fehler_gnade` | src/lib/leseFehler.js:115 | "an" | absente | oui | V5 |
| `ln:dossier_monatssperre` | src/modules/ln/dossierRepository.js:129 | "ein" | absente | oui | V5 |
| `ln:foto_pdf` | src/lib/lnPapier.js:167 | "an" | absente | oui | V5 |
| `ln:kompass_nur_gelesen` | src/modules/ln/kompassWoche.js:26 | "an" | absente | oui | V5 |
| `ln:rechnung_rueckweg` | src/modules/ln/rechnungRepository.js:443 | "an" | absente | oui | V5 |
| `ln:zeitraum_baustelle` | src/lib/lnZeitraumSchalter.js:17 | "an" | absente | oui | V5 |
| `ma.psa_unterschrift_streng` | src/modules/ma/meineUnterschriften.js:94 | "an" | absente | oui | V5 |
| `ma:meine_meldungen` | src/legacy/App.jsx:20188 | "an" | absente | oui | V5 |
| `ma:nur_ansicht_ohne_tuer` | src/modules/audit/components/MaAbweichungMelden.jsx:39 | "an" | absente | oui | V5 |
| `material.ausgabe_lot` | src/modules/material/baustellenQr.js:224 | "ein" | absente | oui | V5 |
| `material.fiche_fassung` | src/modules/material/repository.js:3724 | "ein" | absente | oui | V5 |
| `material.ma_verlust_melden` | src/modules/material/verlustNachtraeglich.js:132 ; mig 20261112418530:39 | "ein" | absente | oui | V5 |
| `material:entwurf_veraltet_pruefen` | src/modules/material/entwurfVeraltet.js:13 | "an" | absente | oui | V5 |
| `material:fehlschlag_wache_nur_schreiber` | src/modules/material/fehlschlagWache.js:17 | "an" | absente | oui | V5 |
| `material:miete_formular_zeigen` | src/modules/material/mieteFormularZeigen.js:15 | "an" | absente | oui | V5 |
| `material:miete_menge_spalte` | src/modules/material/mieteMengeSpalte.js:12 | "an" | absente | oui | V5 |
| `material:transfer_grau_mit_grund` | src/modules/material/transferGrau.js:15 | "an" | absente | oui | V5 |
| `material:uebergabe_nur_empfaenger` | src/modules/material/repository.js:3710 | "an" | absente | oui | V5 |
| `material_inventarfeld_recht` | src/modules/material/repository.js:3740 | "an" | absente | oui | V5 |
| `material_teilannahme_fehlt` | src/modules/material/repository.js:3747 | "an" | absente | oui | V5 |
| `nk:keine_doppel_massnahme` | src/lib/audit/nichtkonformitaeten.js:59 | "an" | absente | oui | V5 |
| `notation:abzug_nach_grund` | src/modules/durchfuehrung/repository.js:44 | "an" | absente | oui | V5 |
| `notation:bewertet_schliesst` | src/modules/notation/repository.js:1224 | "an" | absente | oui | V5 |
| `notation:bitte_zur_karte` | src/modules/notation/repository.js:1215 | "an" | absente | oui | V5 |
| `notation:hilfe_objektiv` | src/modules/notation/components/StellungnahmeBereich.jsx:901 | "an" | absente | oui | V5 |
| `notation:objektiv_mit_punkten` | src/modules/notation/logic.js:592 | "an" | absente | oui | V5 |
| `notation:relecture_attendue` | src/modules/notation/hooks.js:8 | "an" | absente | oui | V5 |
| `notifications:postfach_ohne_ziel_kein_plan` | src/modules/notifications/logic.js:740 | "an" | absente | oui | V5 |
| `perf:akte_nur_mit_recht` | src/lib/imLeerlauf.js:72 | "an" | absente | oui | V5 |
| `perf:profil_merken_5min` | src/lib/imLeerlauf.js:71 | "an" | absente | oui | V5 |
| `perf:start_nach_laden` | src/lib/imLeerlauf.js:67 | "an" | absente | oui | V5 |
| `plan:kandidat_lohn_nur_recht` | src/legacy/App.jsx:10454 | "an" | absente | oui | V5 |
| `plan:treffpunkt_nur_uk_kraft` | src/lib/treffpunktRecht.js:17 | "an" | absente | oui | V5 |
| `planung:edit_monat_zu` | src/legacy/App.jsx:7917 | "an" | absente | oui | V5 |
| `planung:globale_demo_kv` | src/modules/demo/global.js:1093 | "an" | absente | oui | V5 |
| `planung:globale_demo_sperre` | src/modules/demo/global.js:1087 | "an" | absente | oui | V5 |
| `planung:lokaler_flag_nur_ohne_team` | src/data/repositories/planung.js:2009 | "ein" | absente | oui | V5 |
| `postfach:lohn` | src/modules/lohn/lohnPostfach.js:22 | "an" | absente | oui | V5 |
| `postfach:unterkunft` | src/modules/unterkunft/unterkunftPostfach.js:18 | "an" | absente | oui | V5 |
| `qm:kontrolle_je_besuch` | src/lib/kontrolle.js:895 | "an" | absente | oui | V5 |
| `qm:nk_bewertung_offen` | src/lib/audit/nichtkonformitaeten.js:59 | "an" | absente | oui | V5 |
| `qm:nk_eigene_glocke` | src/lib/audit/nichtkonformitaeten.js:59 | "an" | absente | oui | V5 |
| `smart.band_sieben` | src/modules/smart/bandSieben.js:40 | "ein" | absente | oui | V5 |
| `smart.erfahrung_verbunden` | src/modules/erfahrung/verbundenLehren.js:32 | "ein" | absente | oui | V5 |
| `smart.ki_knopf` | src/modules/smart/kiSchalter.js:20 ; mig 20261113432960:71 | "ein" | absente | oui | V5 |
| `smart.verbunden_alle` | src/modules/smart/verbundenSchalter.js:12 | "ein" | absente | oui | V5 |
| `smart:bilanz_luecke` | src/modules/smart/schalter.js:32 | "ein" | absente | oui | V5 · "ein" : lecteur de modules/smart/schalter.js:46 (pas celui de lib/entscheidungen.js). |
| `stammdaten:start_suche` | src/modules/koordination/stammZiel.js:28 | "an" | absente | oui | V5 |
| `statistik.aktion_wartet_relesen` | src/modules/statistik/hooks.js:286 | "an" | absente | oui | V5 |
| `statistik.befund_nach_abschluss` | src/modules/statistik/befunde.js:84 | "an" | absente | oui | V5 |
| `statistik.entscheidung_frist_pflicht` | src/modules/statistik/wirtschaft.js:366 | "an" | absente | oui | V5 |
| `statistik.ergebnis_gemerkt` | src/modules/statistik/useFirmenErgebnisse.js:64 | "an" | absente | oui | V5 |
| `statistik.korrektur_nur_geaendert` | src/modules/statistik/entscheidungen.js:448 | "an" | absente | oui | V5 |
| `statistik.lohn_unbekannt_export` | src/modules/statistik/logic.js:1799 | "an" | absente | oui | V5 |
| `statistik.perioden_berlin_tag` | src/modules/statistik/logic.js:113 | "an" | absente | oui | V5 |
| `statistik:eingang_gedeckelt` | src/modules/statistik/wirtschaft.js:1418 | "an" | absente | oui | V5 |
| `statistik:lohnkosten_server` | src/modules/statistik/lohnkosten.js:380 ; mig 20261113433299:94 | "an" | absente | oui | V5 · Client + porte serveur mig 433299:48. |
| `suche:antraege_recht` | src/lib/globalSuche.js:37 | "an" | absente | oui | V5 |
| `suche:rechnungen_nur_recht` | src/lib/globalSuche.js:383 | "an" | absente | oui | V5 |
| `team:entwurf_je_person` | src/modules/maTeamB1/entwurfPerson.js:7 | "an" | absente | oui | V5 |
| `todo:fremde_abteilung_sperre` | src/modules/todo/aufgabe.js:617 | "an" | absente | oui | V5 |
| `todo:frist_erinnerung` | src/modules/todo/erinnerungsWaechter.js:46 | "an" | absente | oui | V5 |
| `todo:team_person_allein` | src/modules/todo/logic.js:612 | "an" | absente | oui | V5 |
| `tuer_nachtschicht_ende` | src/modules/einsatzsteuerung/logic.js:438 | "an" | absente | oui | V5 |
| `ui:bereich_pastille_ziel` | src/modules/gemeinsam/modulBereiche.js:82 | "an" | absente | oui | V5 |
| `ui:fehlerzustand` | src/legacy/App.jsx:922 | "an" | absente | oui | V5 |
| `ui:responsive_gesamt` | src/styles/responsiveGesamtSchalter.js:25 | "an" | absente | oui | V5 |
| `ui:toast_rueckgaengig` | src/legacy/App.jsx:28 | "an" | absente | oui | V5 |
| `unterkunft:austritt_monat_zu` | src/modules/unterkunft/repository.js:68 | "an" | absente | oui | V5 |
| `unterkunft:kaution_schluessel` | src/modules/unterkunft/kautionSchluessel.js:30 | "an" | absente | oui | V5 |
| `unterkunft:meldung_status` | src/modules/unterkunft/problemFall.js:8 | "an" | absente | oui | V5 |
| `unterweisung:nur_eigene` | src/lib/eigene-unterweisungen.js:56 | "an" | absente | oui | V5 |
| `verlauf:archiv_tabelle` | src/lib/verlauf.js:30 ; mig 20261112402120:133 | "an" | absente | oui | V5 |
| `verwaltung:ablauf_j7_hoch` | src/modules/verwaltung/ablaufPrioritaet.js:17 | "an" | absente | oui | V5 |
| `verwaltung:av02_bestandsschutz_erneuerung` | src/modules/verwaltung/bestandsschutzErneuerung.js:25 | "ein" | absente | oui | V5 |
| `verwaltung:av17_schulung_monat_zu` | src/modules/verwaltung/schulungMonatZu.js:18 | "ein" | absente | oui | V5 |
| `verwaltung:kosten_archiviert` | src/modules/verwaltung/components/VerwaltungBereich.jsx:2181 | "an" | absente | oui | V5 |
| `verwaltung:medizin_name_bewahren` | src/modules/verwaltung/medizinOriginal.js:19 | "an" | absente | oui | V5 |
| `verwaltung:papierkorb_spur` | src/modules/verwaltung/papierkorbSpur.js:16 | "an" | absente | oui | V5 |
| `verwaltung:pflicht_freigabe_glocke` | src/modules/verwaltung/freigabeMelden.js:18 | "an" | absente | oui | V5 |
| `verwaltung:psa_zweite_lieferung` | src/modules/verwaltung/psaZweiteLieferung.js:17 | "an" | absente | oui | V5 |
| `verwaltung:urlaub_saisie_fest` | src/modules/verwaltung/urlaubSaisieFest.js:27 | "ein" | absente | oui | V5 |
| `zeiten:ist_offen_bis_antwort` | src/modules/maDesign2/plan/istOffen.js:7 | "an" | absente | oui | V5 |
| `app_state.datei_waise_eng` | mig 20261113432750:260 | "ein" | absente | oui | V5 |
| `app_state.fileindex_dispo_eng` | mig 20261113432770:125 | "ein" | absente | oui | V5 |
| `backfill:nur_leere` | mig 20261113433780:105 | "an" | absente | oui | V5 |
| `d8:buero_zeilen` | mig 20261113433100:36 | "an" | absente | oui | V5 |
| `d8:zuweisungen_zu` | mig 20261113433090:76 | "an" | absente | oui, ORDRE | V5 · Mig 433090:23 : « d8:ohne_zuweisungen d'abord, puis d8:zuweisungen_zu ». Or d8:ohne_zuweisungen est classée HORS. |
| `datei:eigene_mit_rolle` | mig 20261113433720:118 | "an" | absente | oui | V5 |
| `konto.eine_fiche_ein_konto` | mig 20261113433220:61 | "ein" | absente | oui | V5 |
| `ln:sakra_aendern` | mig 20261113433490:165 | "an" | absente | serveur seul | V5 · Porte serveur 433490 seule : l'écran client (sakraAendern.js) est ABSENT (P94 MANQUANT). Allumer n'offre rien à l'écran. |
| `ln_ma_digital` | mig 20261111306100:30 | "ein" | absente | oui (sans effet) | V5 · Clé INVERSÉE depuis mig 20261111306100:24 (`is distinct from 'aus'`) : déjà active par absence. Poser "ein" ne change rien. L'inventaire cite l'ancienne 306000:47. |
| `ma:meine_dokumente` | mig 20261113433050:57 | "an" | absente | oui | V5 |
| `ma:schichten_nur_versendet` | mig 20261113433655:101 | "an" | absente | oui | V5 |
| `ma:wa_ohne_verbergen` | mig 20261113433650:25 | "an" | absente | oui | V5 |
| `notation:dispo_ohne_stellungnahme` | mig 20261113433620:171 | "an" | absente | oui | V5 |
| `notation:dispo_zusammenfassung` | mig 20261113433620:60 | "an" | absente | oui | V5 |
| `plan:sicht_pro_zelle` | mig 20261113433810:46 | "an" | absente | oui | V5 |
| `planung:nur_schreiben_plan` | mig 20261113433610:217 | "an" | absente | oui | V5 |
| `waechter:glocke_nur_mit_recht` | mig 20261113433298:95 | "an" | absente | oui, mais inerte ? | V5 · Même famille de cloches de veilleur (uk-*, ks-beleg-mahnung) : dépend de waechter_uhr (L3 MANQUANT). À confirmer. |
| `waechter:glocken_recht` | mig 20261113433630:65 | "an" | absente | oui, mais inerte | V5 · Veilleurs inertes tant que waechter_uhr.aktiv = false (mig 433630:33-34) ; L3 est MANQUANT. |
| `anmeldung:speicher_voll_raeumen` | src/data/backendFlag.js:386 | "an" | absente | oui | V5 |
| `dokument:freigabe_je_fassung` | src/lib/dokument/lnL2Schalter.js:25 | "an" | absente | oui | V5 |
| `dokument:unterschrift_nach_freigabe` | src/lib/dokument/lnL2Schalter.js:26 | "an" | absente | oui | V5 |
| `ln:annehmen_nach_zuordnung` | src/lib/dokument/lnL2Schalter.js:24 | "an" | absente | oui | V5 |
| `ln:digital_hinweis` | src/lib/dokument/lnL1Schalter.js:15 | "an" | absente | oui | V5 |
| `ln:folge_ln` | src/lib/dokument/lnL1Schalter.js:14 | "an" | absente | oui | V5 |
| `ln:papier_pruefen` | src/lib/dokument/lnL2Schalter.js:23 | "an" | absente | oui | V5 |
| `ln:postfach_tafel` | src/lib/dokument/lnL2Schalter.js:22 | "an" | absente | oui | V5 |
| `ma:heute_karte` | src/modules/einsatzsteuerung/maHeuteKarte.js:88 | "an" | absente | oui | V5 |
| `ma:startpunkt_meldung` | src/modules/notifications/startpunktMeldung.js:48 | "an" | absente | oui | V5 |
| `perf:ma_heute_wartet` | src/lib/maStartPlan.js:138 | "an" | absente | oui | V5 · Seule part livrée de P58. |
| `verlauf.ein_lesen` | src/lib/verlaufTabelle.js:343 | "an" | absente | oui | V5 |
| `fuhrpark:schaden_jedes_fahrzeug` | src/modules/fuhrpark/schadenMelden.js:27 ; mig 20261113432330:59 | "an" | absente | oui | V5 · L'INVENTAIRE dit « staging seul, preuve du propriétaire, puis prod » (GESTE EN ATTENTE) ; VAGUES la met en V5. Clé sœur serveur fuhrpark:schaden_nur_eigenes_fahrzeug reste HORS. |
| `anschlaege:nur_besetzte_rollen` | src/modules/anschlaege/logic.js:676 | "an" | absente | oui | V5b.1 |
| `rechte:verdienst_eigen_leer` | src/lib/rechteKatalog.js:290 | "an" | absente | oui | V5b.2 |
| `koordination:loeschen_nur_poseur` | src/modules/koordination/hooks.js:16 | "an" | absente | oui | V5b.3 |
| `auth:passwort_zehn` | src/legacy/App.jsx:129 | "an" | absente | oui | V5b.4 |
| `material:bestand_streng` | src/modules/material/bestandStreng.js:24 | "an" | absente | oui | V5b.5 |
| `unterkunft:schreibrechte` | src/modules/unterkunft/ukSchreibRechte.js:27 | "an" | absente | oui | V5b.6 |
| `rechte:modul_kein_gemeinsam` | src/lib/rechteModule.js:32 | "an" | absente | oui | V5b.7 |
| `rechte.je_konto` | src/lib/rechte.js:31 ; mig 20261113432720:127 | "ein" | absente | oui | V5b.8 · "ein" (pas "an"). |
| `rechte:menue_erst_nach_tabelle` | src/lib/rechteSpeicher.js:142 | "an" | absente | oui | V5b.9 |
| `ma:schutz_kontoart` | src/lib/rechteMaSpalte.js:15 ; mig 20261113433010:92 | "an" | absente | oui | V5b.10 |
| `abschluss.erzwungen_mit_notiz` | src/modules/abschluss/repository.js:449 | "an" | absente | oui | V6 |
| `abschluss.durchfuehrung_pflicht` | src/modules/abschluss/logic.js:607 | "an" | absente | oui | V6 |
| `lohn:freigabe_sperre_lesefehler` | src/modules/lohn/repository.js:465 | "an" | absente | oui | V6 |
| `lohn:buero_freigabe_tueren` | src/modules/lohn/buero.js:1446 | "an" | absente | oui | V6 |
| `lohn:vma_regel_geschlossen` | src/modules/lohn/repository.js:465 | "an" | absente | oui | V6 |
| `lohn.aussendienst_monatssperre` | src/modules/lohn/components/nachweis/AussendienstKnopf.jsx:26 | "ein" | absente | oui | V6 |
| `lohn:azk_lesefehler_sperre` | src/modules/lohn/useAzkAuszahlung.js:26 | "an" | absente | oui | V6 |
| `lohn:azk_vormonat_grund_folgemonat` | src/modules/lohn/azkVormonatGrund.js:52 | "an" | absente | oui | V6 |
| `lohn:pruef_vertrag_volumen` | src/modules/lohn/pruefassistent.js:10 | "an" | absente | oui | V6 |
| `abschluss:lohnkosten_beim_abschluss` | src/modules/statistik/lohnkosten.js:443 | "an" | absente | oui | V6 |
| `fuhrpark:bussgeld_abzug` | src/modules/fuhrpark/bussgeld.js:31 | "an" | absente | oui | V6 |
| `abwesenheit:krank_df_zuruecknehmen` | src/modules/abwesenheit/krankDfSchalter.js:12 | "an" | absente | oui | V6 |
| `lohn:bulletin_bis_heute` | src/legacy/App.jsx:16143 | "an" | absente | oui | V6 |

### B.2 — Interrupteurs qui ne sont PAS dans read_from (hors de la carte)

| interrupteur | lu à | valeur AN | état connu | remarque |
|---|---|---|---|---|
| porte C15 `e18_01` (table app_state_c15_schalter, colonne scharf) | mig 20261113432920:25 | scharf = true | false (lu par M4/M6 09:53Z, pas par moi) | V5b.11 ; garde Koordination A4 / GF-16 |
| `waechter_uhr.aktiv` | mig 20261113433630:33-34 (commentaire d'état) | true | false en prod selon la migration | L3 MANQUANT ; conditionne les cloches de veilleur |
| ligne app_config `kv_spiegel` (azkeinstellungen) | src/data/backendFlag.js:63 ; mig 433680 | geste à part | non fait | E4 / P1 P26, hors vagues |
| variable de build `VITE_RECHTE_RT_SITZUNG` | src/lib/rechte.js:214 | "an" au build | inconnue | A15 ; absente de VAGUES et de l'INVENTAIRE |
| variables de build `VITE_DATUM_STRENG`, `VITE_DUPLIKAT_NACH_SPEICHERN`, `VITE_MA_SCHLANK` | src/lib/dates.js:719 ; src/lib/duplikationFrisch.js:77 ; src/lib/maSchlank.js:52 | "an" / "1" / "an" | inconnue | jamais citées dans VAGUES ni INVENTAIRE ; à instruire |
| lignes app_config `rechte_nur_aktives_profil`, `kollision_spur` | mig 20261103120000:112 ; src/lib/kollisionSpur.js:12 | — | inconnue | hors read_from, hors inventaire |

### B.3 — Clés lues par le code, éteintes en prod, et volontairement NON allumées (pour mémoire)

Voir A.3. S'y ajoutent les exclus ArbZG présents dans la carte à "aus" : `planung:arbzg_streng`, `josan.arbzg_tor`, `josan.vorwarnen` ; et `planung:woche_archivieren` = "aus" (archivage abandonné).

Freins inversés (actifs par ABSENCE, seule la valeur "aus" coupe) — rien à allumer : `bestaetigung:erinnerung_ep_server` (mig 20261107180100:56), `dokumente:fristen_server` (20261105040000:313), `unterkunft:fristen_server` (20261105010200:299, 20261113432840:27), `unterweisung:fristen_server` (20261105040100:116), `ln:unterschrift_server` (20261105040200:57, 20261105050100:60), `push:abo_erinnerung` (20261106150350:119), `ln_ma_digital` (20261111306100:24).

## (C) Écarts trouvés par rapport au BILAN et à l'INVENTAIRE

| n° | où | écart | preuve |
|---|---|---|---|
| C1 | VAGUES V1 | `ln:menage` est « POSER » mais sans effet : aucun appelant de menageArchivieren. | src/lib/dokument/menage.js:21-29 ; `git grep menageArchivieren` hors bancs = ce seul fichier ; docs/schalter/ln-menage.md « Noch ruft kein Bildschirm … auf ». |
| C2 | INVENTAIRE l.265 + VAGUES V5 | `ln_ma_digital` : valeur et sens faux. L'inventaire cite 20261111306000:47 (`= 'ein'`) ; la migration suivante la remplace. | supabase/migrations/20261111306100_ln_ma_digital_admis.sql:17-27 : `(c.value ->> 'ln_ma_digital') is distinct from 'aus'`, défaut true. La clé est un frein ; absente = déjà AN. |
| C3 | INVENTAIRE l.253 + VAGUES V5 | Ordre d'allumage D8 non respecté : `d8:zuweisungen_zu` (V5) sans `d8:ohne_zuweisungen`, classée HORS « arbzg, reste aus ». | mig 20261113433090:23 « ORDRE D'ALLUMAGE CONSEILLÉ : d8:ohne_zuweisungen d'abord, puis d8:zuweisungen_zu » ; PLAN-2-DROITS-SERVEUR.md:276 dit que seule « la part ArbZG reste AUS » (= d8:arbzg_zeilen) et :333 demande une semaine de staging. |
| C4 | INVENTAIRE (table) + CLASSEMENT-53 | Clé absente : `rollen:loehne_nur_saetze_lesen`, valeur "ein". | src/lib/roles.js:570 (loehneOhneRecht → rollenSchalterAn, roles.js:966 `=== "ein"`) ; src/legacy/App.jsx:5880 ; fiche docs/schalter/rollen-loehne_nur_saetze_lesen.md. Absente de la carte prod ; citée une seule fois dans VAGUES, dans une note (« hors dossier »). |
| C5 | VAGUES « HORS V5 » | 7 clés dites « valeur non prouvée (lecteur : ) » sont prouvables : ce sont des freins, actifs par absence. | lignes de migration citées en B.3 : `coalesce(… , 'an') = 'aus'`. |
| C6 | VAGUES V5 | `waechter:glocken_recht` (et sans doute `waechter:glocke_nur_mit_recht`) allumées avant leur prérequis. | mig 20261113433630:33-35 : veilleurs inertes tant que waechter_uhr.aktiv = false ; « ALLUMAGE (train 43, après la passation des familles) ». L3 est MANQUANT (aucune 433470). |
| C7 | VAGUES V5 | `ln:sakra_aendern` allumée alors que l'écran n'existe pas (P94 MANQUANT, part client). | seule occurrence serveur mig 20261113433490:165 ; côté src : rechteKatalog.js:134 et :178 (droit), aucun sakraAendern.js. |
| C8 | BILAN (décision 42 P4 VW-14) | VW-14 dit « LIVRÉ ÉTEINT (stammdaten.adresse_nur_recht) » ; la clé est allumée. | read-from-prod-20261116T0720Z.json:519 `"stammdaten.adresse_nur_recht": "ein"` ; mig 20261111428800:79 compare à 'ein'. (bilan/42-M6.md:34 écrit « AUS ».) |
| C9 | BILAN, texte | Le texte dit « Les 3 INCERTAIN qui restent » alors que le tableau en compte 1 (et le § 09:55Z confirme 1 : P1 P61). | BILAN-39-42.md, section « Les 3 INCERTAIN » contre la ligne TOTAL (INCERTAIN 1). |
| C10 | BILAN, P1 P12 et 41 P3 P74 | Deux items comptés livrés ont une part sans branchement (voir A.2). | lohnabrechnungen.js:19 sans appelant ; menage.js sans appelant. |
| C11 | INVENTAIRE l.75 contre VAGUES V5 | `fuhrpark:schaden_jedes_fahrzeug` : l'inventaire dit « staging seul, puis preuve par le propriétaire, puis prod » (GESTE EN ATTENTE) ; VAGUES la pose en V5. La clé sœur serveur `fuhrpark:schaden_nur_eigenes_fahrzeug` (mig 20261113432330:182) reste HORS. | les deux fichiers ; mig 20261113432330:22-23 (« interrupteur SÉPARÉ »). |
| C12 | INVENTAIRE, périmètre | Les interrupteurs hors read_from ne sont pas inventoriés : 4 variables de build VITE_*, lignes app_config `rechte_nur_aktives_profil` et `kollision_spur`, `waechter_uhr`. | voir B.2. |
| C13 | Preuves du bilan | 4 sha cités ne sont pas ancêtres du commit (75a62f2988, 1dffe8317f, 54c57c417a, 15e78c9ba0). Sans gravité : 3 sont dits « hors gel » ou « squash », et pour P1 P20 le contenu est bien là (MonatsAbschluss.jsx:352, banc ba04-a1 présent). | `git merge-base --is-ancestor`. |

Ce que je n'ai PAS trouvé : aucune clé read_from lue par le code et inconnue des quatre documents (hors C4) ; aucun item de registre sans ligne de bilan ; aucun item LIVRÉ dont le fichier ou la ligne cités n'existe pas.

Ce que je n'ai pas pu contrôler : l'état réel de la prod après 07:20Z, la pose des migrations, les 21 MANQUANT marqués « non recontrôlé », le détail des 165 clés de V5 au-delà de « lecteur présent, valeur conforme, appelant vivant ».
