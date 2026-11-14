# PLAN 2 — DROITS, SÉCURITÉ, SERVEUR et socle (lecture seule, 14.11)

Références : PROD = origin/coord/train-ecrans-5 @86cba9abef. T39 = origin/a/train39b-1113 @536a7f2678.
Colonne « conflit » : mesurée par `git merge-tree --write-tree` contre **T39** (la tête d'après-39), sauf mention. « manif. » = le seul conflit est `supabase/baseline/manifest-abweichungen.json` (registre, union simple). « doc » = seul un fichier de doc/banc est en conflit.
Fichiers à jeton : App.jsx, styles.js, roles.js, backup.js. Les nouveaux numéros de migration partent de 433200 : ceux proposés ici sont À CONFIRMER par A.mig.
Frontière : la paie (lohn:*, buero:*), le métier (Plansperre, Kraftstoff, Material, Unterkunft, LN, Smart, Josan, Arbeitsunfall, D5 ma-erreichbarkeit, D6 Ist sans maId) sont aux autres plans. Je les cite seulement quand un de mes items en dépend.

## Ce que le 39 apporte déjà pour ce domaine
Q6 droits par compte (432720, RechteJeKonto, RechteMatrix, `a/chef-uniques-q6-app-1112`) ; fzteam « Fahrzeuge meines Teams » pour le Teamleiter (432730/432740) ; profil GF L1–L5 (gf-profil-38, roles.js + backup.js déjà passés au jeton) ; T32-38 (en-têtes et états vides, ZentraleKopf) ; T33-38 tutoriel des profils bureau ; T18 sauvegardes, Worker (ba-24-t18w-38, t18-sicherung-1113) ; D11 partiel (m-k : la marque « réaction vue » ne garde plus l'e-mail ; css-mobile m2 « Abmelden » par ancre) ; lot j nurLesen ; lot H (banc rapide) ; torWache client ; D4 rueckzahlung 432930 (argent, frontière). Rien de tout cela n'est en prod.

## Tableau des items

### A. Droits et catalogue
| n° | item | sources | conflit (vs T39) | fichiers (zone) | jeton | migration | interrupteur | écran / CSS | dépend de | TRAIN | couloir | taille |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A1 | Q6 : droits réglables par compte (onglet « Einzelne Personen ») | a/chef-uniques-q6-app-1112 (dans T39) | — | src/lib/rechte.js, modules/rechte | App.jsx (déjà passé) | 432720 (au 39) | — | Rechte › Einzelne Personen | — | 39 | — | M |
| A2 | Q6 suite D15 : le bon bouton actif et la bonne taille de texte dans « Einzelne Personen » | m3/paie-39-d15-1113 @bff1f868d8 | non | RechteMatrix.jsx, RechteJeKonto.jsx | non | non | — | Rechte › Einzelne Personen (contrôle CSS 390/1280) | A1 | 39 (ajout) | — | P |
| A3 | A2-droits 02/04/05/06 : miroir verwaltung = lesematrix B2 ; menu attend la table des droits ; panne réseau ne ferme plus un domaine ; « Kein » sur tous les modules retire le domaine | m2/a2-droits-1113 @fca815c8fa (= m2/a2-droits-min37-1113 @7b1149a1ea, même contenu : n'en prendre qu'une) | non | src/lib/rechte*.js, kvLeseRecht.js, lohnsaetze.js, recht-gedaechtnis.js, backendFlag.js, ModuleJeProfil.jsx | non | non | rechte:menue_erst_nach_tabelle AUS→AN ; rechte:modul_kein_gemeinsam AUS→AN | Rechte › Module je Profil | — | 39 (ajout) | — | M |
| A4 | Garde Koordination T1/R3 côté serveur : un tiers ne valide, ne rouvre, ne vide plus les Aufgaben d'un autre ; le porteur n'efface plus une tâche donnée | m2/s-koord-d3-39-1113 @d1daac97e4 (remplace coord/koord-garde-t1 @889decb104, 135300/135400) | non | src/lib/rechteKatalog.js | non | oui : 432920 garde Aufgaben (numéro déjà donné) | c15 e18_01 (scharf false → true) | GF-Cockpit, Teamleiter : un refus doit être lisible | — | 39 (ajout) | — | M |
| A5 | K1-MA-Schutz : une session est MA selon le type de compte ; le serveur refuse de donner au rôle mitarbeiter un droit hors catalogue | m1/e7-qcm-1113 @b6f33ab042 (reprend fix/ma-schutz-mitarbeiter 110600/136600) | manif. | supabase/migrations | non | oui : 433010 (ma_sitzung + rechte_setzen) | ma:schutz_kontoart AUS→AN | aucun (serveur) ; banc « MA écrit state:ist d'un collègue = refus » | — | 41 | SQL | M |
| A6 | Colonne « Mitarbeiter » verrouillée dans l'écran des droits (sauf droits prévus pour les MA) | fix/ma-schutz-mitarbeiter @fbbecbd607 (rechteMaSpalte.js) — à réécrire | oui | src/lib/rechteMaSpalte.js, RechteMatrix.jsx, ModuleJeProfil.jsx | non | non | suit ma:schutz_kontoart | Rechte-Schirm, colonne MA (CSS) | A5 | 41 | DROITS-LIB | P |
| A7 | Note : corriger/retirer un Notenpunkt exige `sonder.note_korrigieren` aussi au serveur | m1/e7-qcm-1113 @b6f33ab042 (ex-110900) | manif. | supabase/migrations | non | oui : 432980 | notation:note_korrigieren_server AUS→AN | Notation (refus lisible) | — | 41 | SQL | P |
| A8 | Führerschein GF : « Standard wiederherstellen » ne reprend plus le droit `sonder.fuehrerschein_pflegen` à la Geschäftsführung (catalogue serveur + standard client) | a/l-f47-f94-1111 @a2559725b7 (F94, 404700) + a/l-refus-10-1111 @54fd6106fd (H3 client) | oui (rechteKatalog.js) | src/lib/rechteKatalog.js, migration | non | oui : 404700 → **433210** (ajout seul au standard) | — | Rechte › Standard wiederherstellen | — | 41 | SQL + DROITS-LIB | P |
| A9 | Masque du permis côté client : sans `sonder.fuehrerschein_pflegen`, la base des permis se lit (pas d'échec à l'enregistrement) | fix/k3-reparatur-freigabe @adbc7bd386 (09-M4, fuehrerscheinRecht.js) — à réécrire | oui | modules/fuhrpark (FuhrparkBereich.jsx, repository.js) | non | non | — | Fuhrpark › Führerscheine (lecture seule + avis) | A8 | 42 | — | P |
| A10 | Permis TL/EL v4 : la clé est livrée, il manque l'allumage | prod 432600 | — | — | non | posée | fuhrpark:fuehrerschein_tl_el AUS→AN | Fuhrpark › Führerscheine (TL, EL) | — | 43 | — | P |
| A11 | Teamleiter et paie : accès à toute la paie (lecture, ou écriture) — la branche a été tranchée trois fois ; le serveur ne suit pas | t11-decisions @0ba36ee6e8 (roles.js) + migration à écrire (role_permissions, app_state_bereich_standard) | oui | src/lib/roles.js, migration | **roles.js** | oui : **433390** droits paie Teamleiter | matrice des Schreibrechte | Lohn, Monatsabschluss, Büro (profil Teamleiter) | DÉCISION propriétaire | 42 | jeton | M |
| A12 | Matrice incohérente B4 : QM a `ansicht.medizinisch` sans droit de lecture ; Teamleiter a `verdienst_je_person` sans données | jamais écrit (audit-prod-0611/6) | — | roles.js + migration | **roles.js** | oui : **433400** | — | Rechte-Schirm | A11 | 42 | jeton | P |
| A13 | Droit séparé « LN-Postfach : accepter, archiver, clôturer » (sonder.ln_postfach_entscheiden), retirable à l'écran Droits | feat/qcm-los-l2 @0d1ef73e28 (131500 + postfachFile.js) ; E7 « ABANDON : droit sans lecteur » | oui | src/modules/ln/postfachFile.js, rechteSpeicher.js, migration | non | oui : 131500 → **433340** | le droit lui-même | LN-Postfach, Rechte-Schirm | voir § Abandonnés | 43 | — | M |
| A14 | rechte_setzen : le nom de rôle (303000) et le mot « chefin » corrigé dans le message SQL (D29) | commit 662479e7c7 (dans a/ba11-e1-1111 et 4 autres) ; D29 jamais écrit | — | migration | non | oui : 303000 → **433270** (sur le corps de 433010) | — | Rechte-Schirm (message de refus) | A5 | 41 | SQL | P |
| A15 | rechte_rt seulement avec une session (aucun abonnement Realtime anonyme) | m2/rechte-rt-session-1112 @fa20006073 | oui (rechte.js) | src/lib/rechte.js | non | non | rechte_rt_sitzung + VITE_RECHTE_RT_SITZUNG AUS→AN | aucun | A3 | 41 | DROITS-LIB | P |
| A16 | Wochenplan : seul `schreiben.plan` écrit le plan côté serveur (RPC + policies), exception « ses colonnes » LN/Material (K05.22) | fix/cockpit-k4-k05-plan-schreiben @332ce27609 (110400) — à réécrire sur plan_woche_schreiben de 431130 | oui | migration, manifest | non | oui : **433610** | — | Wochenplan sous TL / Material / LN : écriture refusée, colonnes permises | — | 42 | SQL | G |
| A17 | Cloches des veilleurs liées au droit côté serveur (uk-* → schreiben.unterkunft ; ks-beleg-mahnung → kraftstoff.bearbeiten) | fix/k3-waechter-server @a1bd382c70 (121000, E7 « remplacée ») — à réécrire | oui | migration (trigger notifications) | non | oui : **433330** | — | cloches Unterkunft/Kraftstoff, profil sans droit | — | 42 | SQL | M |
| A18 | Documents : la demande de correction « feld » passe sous le droit « dateien » | t10-gs-audit @6ec122993c (ablage.js) — à réécrire | oui | src/lib/dokument/ablage.js | non | non | — | Dokumente › Korrektur anfordern | — | 42 | — | P |
| A19 | Fil archivé et message retiré : verrou aussi au serveur (aujourd'hui seulement à l'écran) | jamais écrit (audit-droits:79) | — | migration | non | oui : **433410** | — | Chat (refus) | — | 42 | SQL | M |
| A20 | Un salarié peut écrire `file:a1` ; des claims sans rôle passent sur `file:*` | jamais écrit (preuves-srv-declencheurs R-c) | — | migration | non | oui : **433420** | — | aucun | — | 42 | SQL | M |
| A21 | Chat d'équipe : id d'entrée préfixé par l'id serveur du compte ; limite de débit à l'envoi | jamais écrit (preuves-t2droits:28/29) | — | migration + modules/chat | non | oui : **433440** | — | Team-Chat | — | 42 | SQL | M |
| A22 | Restes audit-droits : homonymes NK (saisie au nom sans maId) ; clé conf/conf2 « jour_nom » partagée par deux homonymes ; motif 23505 inexact (K4-PLUS) | jamais écrit (audit-droits:26/63/97) | — | migration + messages | non | oui : **433430** (clé conf) | — | NK-Register, Bestätigung | — | 42 | SQL | M |
| A23 | Bancs droits jamais écrits : garde 120510 qui se contente d'un commentaire (mi-T4), cas « sans source_key »/« KV prime » (mi-T5), sondes zz-rv-t5, mutant Q6 brett/alle, bancs R8 m1–m4, Q6 témoin de membre | jamais écrit (preuves-df-t3, preuves-komm-e8, preuves-r8) | — | src/__tests__ | non | non | — | aucun | — | 42 | BANCS | M |
| A24 | Requête de lecture qui compte en prod les cellules aux clés parasites (D16) | jamais écrit (DECISIONS-1111 D16) | — | scripts | non | non | — | aucun | — | 42 | BANCS | P |

### B. Fuites et masques
| n° | item | sources | conflit | fichiers | jeton | migration | interrupteur | écran / CSS | dépend de | TRAIN | couloir | taille |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| B1 | Verlauf des sortis : le Stundenlohn d'un MA retiré se tait au serveur pour qui n'a pas lohn.betraege_lesen | m2/a2-droits-verlauf-1113 @7c8cb15515 (= m1/rendu-38-austritt-1113 @b076ce644b : n'en poser qu'UNE) ; 432780 n'existe dans aucune branche | manif. + banc w4 | migration | non | oui : 432360 → **433200** | verlauf:austritt_satz_maske AUS→AN | Verlauf (profil TL/QM) | — | 41 | SQL | P |
| B2 | Masque Lohn du Verlauf (G10) | m2/zero-g10-verlauf-maske-1111 @02e5d83bde (429910) | — | — | — | DÉJÀ : couvert par 431350 (verlauf:lohn_verdeckt = an). Reste à prouver : la tranche KV du journal (③ de G10) | — | — | — | 42 (preuve seule) | BANCS | P |
| B3 | Datencenter ne charge que les sources des catégories visibles (Lohn, AU, Akte non lus sans droit) ; tuiles « Stand nicht gelesen » ; protocole de suppression relu | fix/luecken-datencenter @49eef180a9 — à réécrire | oui (DatencenterView.jsx) | src/modules/datencenter | non | non | — | Datencenter sous Material/Lager (onglet réseau) | — | 41 | DATENCENTER | M |
| B4 | Wiedervorlage : `fakt` porte des ids pseudonymes lisibles par tout porteur de ansicht.datencenter | jamais écrit (preuves-k3-t3:207) | — | src/modules/datencenter | non | non | — | Datencenter | B3 | 42 | DATENCENTER | P |
| B5 | Datencenter : planErledigt ne survit pas à la fermeture (sans effet) | jamais écrit (preuves-k3-fn:109) | — | DatencenterSituationen.jsx | non | non | — | — | B3 | 42 | DATENCENTER | P |
| B6 | Schichten non envoyées côté serveur : un client API lit encore state:wa et les semaines brutes | jamais écrit (preuves-hotfix-schicht m5) | — | migration (projection MA) | non | oui : **433350** | à créer, AUS | MaPlan (semaine non envoyée invisible) | D5 (frontière) | 42 | SQL | M |
| B7 | Cacher state:wa_ohne au MA (liste « verbergen »), pas seulement par S1 | jamais écrit (preuves-mae-t4 T10 mi-3) | — | migration | non | oui (avec B6) | — | — | D5 432940 | 42 | SQL | P |
| B8 | Client « Schicht nach dem Versand » juge comme le serveur | m2/fix-nach-versand-client-1111 @6578e2aa0a | non | bestaetigung, einsatzsteuerung (planSenden) | non | non | schicht:nach_versand_streng | SchichtBestaetigung | — | 40 | (doublon possible plan métier) | P |
| B9 | Jetons dans les erreurs : errorLog coupe aussi les URL relatives à paramètres et masque les JWT (eyJ…) | jamais écrit (preuves-sante-prod m2) | — | src/modules/diagnose/errorLog.js | non | non | — | aucun | — | 42 | DIAG | P |
| B10 | E-mail gardé : App.jsx utilise l'e-mail comme nom (`wer`, setVerlaufAkteur, invitations) | jamais écrit (preuves-dt-p1:124 ; T39 App.jsx:1350/1379) | — | src/legacy/App.jsx | **App.jsx** | non | — | Verlauf (akteur) | C8 | 42 | jeton | P |
| B11 | E-mail gardé : une version d'Audit-Mappe nomme la personne, jamais son e-mail (F16) | a/rev-lib-1111 @1af4f418fd (44 fichiers : extraire F16 seul) | oui | data/repositories/auditMappe.js | non | non | — | Audit › Mappe › Versionen | — | 41 | DATENCENTER | P |
| B12 | Purge des noms en clair des champs « wer » (FAKTEN, Drehbuch) et des scripts de garde | a/kontrollen-wer-purge-1111 @6666e2e6e3 | oui (scripts, json) | scripts/v10, src/diagnose/gate-sweep.json | non | non | — | aucun | — | 41 | DIAG | P |
| B13 | Notfallkontakt : texte « qui voit » aligné sur role_permissions ; export Excel sans ces colonnes pour qui n'a pas le droit | feat/qcm-pa1 @9642d99804 — à réécrire | oui | verwaltung/notfallkontakt.js, src/lib/excel.js, ProfilMaquette.jsx, App.jsx | **App.jsx** | non | — | Profil MA, Stammdaten › Excel | — | 42 | jeton | P |
| B14 | Documents médicaux : nom de l'examinateur et note masqués sans droit santé | feat/qcm-pa1 @9642d99804 (medizinSicht.js) — à réécrire | oui | modules/verwaltung | non | non | — | Verwaltung › Dokumente & Befähigungen | — | 42 | — | M |
| B15 | Notation : vue Dispo sans texte de Stellungnahme ni justification de faute (K26.7c) + profils bureau : résumé seul (K26.7d) | K26.7d : m1/e7-qcm-1113 (432970) ; K26.7c : fix/cockpit-k4-k26-notation-projektion @eea145405b (110500) — à réécrire | manif. / oui | migrations | non | 432970 + **433320** | notation:dispo_zusammenfassung AUS→AN | Wochenplan › comparaison de candidats (profil Material) | — | 41 (432970) / 42 (433320) | SQL | P |
| B16 | s-flotte : montants Miete/Kaution lisibles par les seuls profils argent (client 4/5 en prod, SQL jamais posé) | m2/s-flotte-1111 @d8c5d1274d (422000, 422200) | manif. | migrations | non | oui : **433290**, **433300** | — | Material › Miete (profil sans argent) | — | 41 | SQL | P |
| B17 | « abwesend » montré aussi pour les congés, pour qu'on ne devine plus la maladie | jamais écrit (preuves-t2droits fe5638591) | — | modules team | non | non | — | Team MA | DÉCISION | 42 | — | P |

### C. Comptes, AuthGate, mot de passe
| n° | item | sources | conflit | fichiers | jeton | migration | interrupteur | écran / CSS | dépend de | TRAIN | couloir | taille |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| C1 | AuthGate ne lit plus `profiles` sans session (refus 42501 anonyme) | m2/zero-authgate-1111 @0b8a48f337 | non | src/AuthGate.jsx | non | non | — | connexion | — | 40 | AUTH | P |
| C2 | Une fiche, un compte (trigger trg_08 sur profiles + garde paie au compte lié) | m2/zero-g38-pdf-1111 @aa0d06acb9 (429880) | manif. | migration | non | oui : 429880 → **433220** | konto.eine_fiche_ein_konto AUS→AN | aucun | C4 | 41 | SQL | M |
| C3 | Stammdaten : un échec de lecture des comptes (admin-accounts 404) ne lance plus de toast par-dessus l'écran | m2/a2-durch-a1-1114 @bf1a0b78dc | non | StammdatenSchirm.jsx | non | non | — | Stammdaten 390 px | — | 40 | AUTH | P |
| C4 | Comptes de test : archiver les 16 comptes test (outil R8 en prod, jeu jamais prouvé), désactiver les 2 encore actifs (S5), corriger le compte Dispo au rôle serveur « mitarbeiter » (S6), changer le mot de passe commun | coord/r8-testkonten @f4c017f5b4 (outil) ; coord/sante-prod S5/S6 ; SYNC/GO.md | — | gestes dans l'app (+ essai à blanc R8) | non | non | — | Admin › Konten | DÉCISION (geste propriétaire) | 43 | — | P |
| C5 | Connexion : « mémoire du navigateur pleine » au lieu de « service bloqué » ; la session tient quand le stockage est plein (on retire d'abord les copies hors ligne) | hotfix/anmeldung-speicher-voll @c61cf83a8c — à réécrire (réutiliser fehlerKlartext.js:45) | oui | sessionMeldungen.js, sitzungsmagazin.js, src/supabase.js (auth.storage) | non | non | — | écran de connexion | — | 41 | SOCLE-RESEAU | M |
| C6 | Mot de passe : 10 caractères minimum (PasswordModal, MaProfil) | a/u-app3-d-1111 @204b040fc4 (T-02) | oui (App.jsx) | src/legacy/App.jsx | **App.jsx** | non | interrupteur T-02 AUS→AN | Passwort ändern | — | 41 | jeton | P |
| C7 | Mot de passe : erreur en allemand (passwortFehlerText) ; une seule source dans fehlerKlartext (P100-11) | P100-11 : a/l-revue-b-1111 @4751b27e6e (kontenFehler.js) ; 04-6 : fix/k3-ma-dokumente @c0c59ef82c — à réécrire dans ProfilMaquette | non (P100-11) / oui (04-6) | kontenFehler.js ; ma-profil/ProfilMaquette.jsx | non | non | — | Profil › Passwort | — | 40 (P100-11) / 42 (04-6) | AUTH | P |
| C8 | Verlauf : le verlaufAkteur d'un compte de bureau porte maId = account.mitarbeiter_id (S2) | a/u-app3-g-1111 @41c9d8a499 (= a/u-app3-f-1111 @cfbed27255) | oui (App.jsx) | src/legacy/App.jsx | **App.jsx** | non | — | Verlauf | — | 41 | jeton | P |
| C9 | Assistant : la réponse va au compte qui a demandé (kontoId = account.id dans 4 kontext + relais) | a/u-app3-g-1111 @41c9d8a499 (477-7.3) | oui (App.jsx) | src/legacy/App.jsx | **App.jsx** | non | — | Planungsassistent | C8 | 41 | jeton | P |
| C10 | Compte sans fiche : plus « Profil nicht gefunden » seul ; avis à la Disposition, mot de passe et push restent | fix/k3-ma-dokumente @c0c59ef82c (04-7) — à réécrire | oui | ProfilMaquette.jsx | non | non | — | Profil MA sans fiche | — | 42 | AUTH | P |
| C11 | Miroir local marqué par compte, effacé au changement de compte (G32) — d'abord vérifier si cacheIdentitaet le couvre déjà | fix/w1b-ma-projektion @80fbf9a7f5 (spiegelKonto.js) | oui | AuthGate.jsx, src/lib | non | non | — | 2 comptes, même appareil | — | 42 | AUTH | P |
| C12 | admin-accounts : garde master pour resetPassword/setActive/delete ; vérification du jeton (E2) | coord/admin-a1 @d6da2a3357 | — | — | — | DÉJÀ : prod admin-accounts exige rechte.write ; E2 clos (preuve 401) | — | — | — | — (rien) | — | — |
| C13 | Déconnexion forcée de tous les comptes après e16_01 | jamais écrit (UEBERGABE-K1-K2:90) | — | geste | non | non | — | — | DÉCISION | 43 | — | P |

### D. Migrations jamais posées (AUDIT-MIGRATIONS-OUBLIS + 31 d'avant le train 1 + série I/II)
| n° | item | sources | conflit | fichiers | jeton | migration | interrupteur | écran / CSS | dépend de | TRAIN | couloir | taille |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| D1 | Dérive git ↔ prod : 433070 et 433080 sont posées en base mais absentes du dépôt | a/d8-1114 @0c43792ded (les 2 fichiers seuls) | non (fichiers seuls) | supabase/migrations | non | 433070, 433080 (déjà en base : ajout au git seulement) | d8:ohne_zuweisungen | aucun | — | 39 (ajout) | — | P |
| D2 | 31 migrations d'avant le train 1 : verdicts | AUDIT-MIGRATIONS-OUBLIS §D | — | — | — | 20261027000400…001000, 027040000, 028050000, 031099650/099800/110400/121000, 031110100/110210, 031110800 : DÉJÀ (remplacées ou couvertes) — NE JAMAIS POSER ; 110500+110700 → 432970, 110900 → 432980, 142900 → 432990, 110600+136600 → 433010, 123100 → 433050 (au 41, A5/A7/B15) ; 110200, 141700, 120100, 131500, 123400, part « ln.sakra_aendern » de 120300 : ABANDON écrit (voir § Abandonnés) ; 570100/570150/570200 : voir E3/E4 | — | — | — | — | — | — |
| D3 | Série I jamais posées : 135300/135400 (→ 432920, A4), 155100/190100 (→ 433000 L-D7, paie), 157500 (couverte par 420200), 201000 (→ 432930, au 39), 150500/150700 (→ 432940/432950, D5), 270900 (dérive staging, voir L6) | AUDIT-MIGRATIONS-OUBLIS | — | — | — | rien de neuf à écrire pour mon domaine | — | — | — | (suivent A4, D5, paie) | — | — |
| D4 | Fichiers « A » (89 fichiers, 28 noms) : version de branche d'une migration déjà posée | AUDIT-MIGRATIONS-OUBLIS §A | — | — | — | NE JAMAIS fusionner ; tout wagon qui les porte les retire | — | — | — | règle de tous les trains | — | — |
| D5 | G42 : alarme agrégée des erreurs kv_spiegel_fehler (une cloche par heure, jamais la valeur) | m2/zero-g42-spiegel-alarm-1111 @0e8d0888bb (429920) | manif. | migration | non | oui : 429920 → **433230** | kv.spiegel_fehler_alarm AUS→AN | cloche chefin | — | 41 | SQL | P |
| D6 | Stunden : le Disponent qui porte une fiche est jugé comme un MA sur les six clés d'heures (428600, lot L) | m2/zero-ein-fix-stunden-1111 @a000822ffa | manif. | migration | non | oui : 428600 → **433250** | stunden_ohne_plan_write (même clé) | aucun | — | 41 | SQL | P |
| D7 | Journaux de clôture en ajout seul (policies RESTRICTIVE for update) | m2/zero-abschluss-journal-1111 @2f371a28de (429943) | manif. | migration | non | oui : 429943 → **433240** | lohn.abschluss_journal_nur_anfuegen AUS→AN | aucun | (frontière paie : à poser par le couloir SQL) | 41 | SQL | P |
| D8 | s-realtime : read_from posé clé par clé (426100) | commit 31b63375d8 (dans a/ba11-e1-1111, a/c15-ausnahme-424110-1112…) | — | migration | non | oui : 426100 → **433280** | — | aucun | — | 41 | SQL | P |
| D9 | Dérive staging : 20261108270900 waechter_uk_bedarf_berlin « posé en STAGING seul » | coord/b-rouges-sondes | — | — | — | NE PAS poser en prod (réponse inchangée) ; vérifier schema_migrations staging et déclarer | — | — | — | 43 (geste staging) | — | P |
| D11 | Backfill du plan : ne remplit que les lignes vides + mode essai (abandon écrit « M4 hbwx », repris sur décision de tout réintégrer) | feat/qcm-los-d2 @acb7f21446 (123400) — à réécrire sur la version à 4 paramètres (099400) | oui | migration | non | oui : **433480** | — | aucun (serveur) | — | 42 | SQL | M |
| D10 | Pose des numéros < 433080 après 433070/433080 (432920, 432970–433010, 433050, 433120, 433130) : hors ordre pour la base | — | — | — | — | `db push --include-all` seulement après `--dry-run` vérifié (règle du kit hygiène) | — | — | — | 39–41 | SQL | P |

### E. Bascule zuweisungen → schicht_zeilen, lecture par lignes
| n° | item | sources | conflit | fichiers | jeton | migration | interrupteur | écran / CSS | dépend de | TRAIN | couloir | taille |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| E1 | D8 ⑥ : zuweisungen à l'arrêt pour les clients (garde trg_000_d8_zu) ; Büro-Tag et ArbZG serveur relus sur schicht_zeilen.gemeldet_mitarbeiter_id | a/d8-1114 @0c43792ded (433090 v2, 433100, 433110) | doc seul (ETAT-CIBLE.json) → prendre les 3 SQL seuls, entrée ETAT-CIBLE réécrite à la main | supabase/migrations | non | 433090, 433100, 433110 (réservés) | d8:ohne_zuweisungen, d8:buero_zeile… AUS→AN ; la part ArbZG reste AUS | aucun | D1 | 40 | SQL | M |
| E2 | Fin de zuweisungen : retirer les 14 déclencheurs et lecteurs restants, puis REVOKE | jamais écrit (QCM 05.11 ; 104120600 « NICHT OBSOLET ») | — | migration | non | oui : **433450** | après E1 allumé et observé | aucun | E1 + 2 semaines d'observation | 43 | SQL | M |
| E3 | ZEILE-C « Blob aus » par domaine + liste de validation (kv_blob_aus_hindernis) | feat/r3638-zeile-c @e66c82e88d, feat/r3638-zeile-d @ae0d95d5e5 (570100/570150/570200 ①) — à RÉÉCRIRE sur u1 161100+ | oui | src/data/backendFlag.js, src/lib/liesZeile.js, schreibZeile, migrations | non | oui : **433360**, **433370** | read_from["<domaine>:blob"] = aus, domaine par domaine | Lohn et Planung avec un domaine en Blob aus | DÉCISION (architecture) | 42 | LIGNES | G |
| E4 | AZK-Einstellungen : copie serveur en lignes + inscription au KERN (zeile-d ②) | feat/r3638-zeile-d @ae0d95d5e5 — à séparer et réécrire | oui | src/data (kvLeseQuellen, kvSpiegelKv4), src/lib/umzug/zeileA.js | non | oui : **433380** | kv_spiegel.azkeinstellungen, schreib_zeile.azkeinstellungen | Lohn › AZK-Einstellungen | — | 42 | LIGNES | M |
| E5 | Lot C : clé stable `sid` des éléments ; renommage refusé gardé à l'écran (P029-3 « × ») | a/lot-c-sid-1111 @5a6fe4a7e4 (34 fichiers, 204 commits) | oui (34 fichiers) | OfflineLeiste, backendFlag, files.js, elementSid.js, App.jsx, backup.js… | **App.jsx, backup.js** | non | — | Plan, Dokumente (renommage) | — | 41 | LIGNES + jeton | G |
| E6 | state:dokumente (3,25 Mo, réécrit entier, +14 %/jour) : poser la bascule D2 (lecture par tables) | kit en prod : docs/…/LENTEUR-KIT-D2.md ; jamais joué | — | geste de config | non | non | bascule D2 dokumente | Dateien, Datencenter | E3 non requis | 43 | — | M |

### F. Sauvegardes, Verlauf, archives
| n° | item | sources | conflit | fichiers | jeton | migration | interrupteur | écran / CSS | dépend de | TRAIN | couloir | taille |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| F1 | T18 sauvegardes (SQL + Worker) | prod 432690/700/710 ; Worker au 39 | — | — | — | posées | — | — | — | 39 (Worker) ; branches a/t18-1112, m2/t18-sicherung-1112, m2/t18-worker-1112 : DÉPASSÉES, ne pas reprendre | — | — |
| F2 | R2 : la purge de rétention S2 n'est plus vue comme une cassure de la chaîne d'audit (sceau « purge ») | m3/r2-purge-38-1113 @e29b453286 (433130 ; remplace m1/ba-19-t38r16-1113 432380) | non | migration | non | 433130 (numéro donné) | — | aucun | E1 (poser après 433110) | 40 | SQL | P |
| F3 | Journal (Verlauf) : la vidange par paquets de 50 vers les archives ne tournait jamais | lot-n484-paquet @0871a980d9 — reposer à la main l.653 | oui | src/lib/verlauf.js | non | non | — | Verlauf après ~100 actes | — | 41 | VERLAUF | P |
| F4 | Verlauf : la colonne akteur nomme la personne (distanz, fuhrpark, kanal) | t10-gs-audit @6ec122993c — à réécrire | oui | einsatzsteuerung/fuhrpark/ln repositories | non | non | — | Verlauf | C8 | 42 | VERLAUF | P |
| F5 | Journal du profil Verwaltung montre aussi le domaine stammdaten (AV-18) | a/u-app3-d-1111 @204b040fc4 | oui (App.jsx) | src/legacy/App.jsx | **App.jsx** | non | — | Verwaltung › Verlauf | — | 41 | jeton | P |
| F6 | Plan : une semaine archivée ne revient plus par plan:index ni par la copie KV | m2/t14-union-archiv-1112 @efc1a78605 (contient m2/zero-plan-woche-archiv-1112 : ne pas reprendre celle-ci seule) | non | src/data/repositories/planung.js | non | non | — | Wochenplan (texte « archiviert ») | — | 40 | VERLAUF | P |
| F7 | Archiver (jamais supprimer) la semaine aberrante du 28.08.2056 par le geste T21 | geste disponible (402100) ; exécution jamais attestée | — | geste | non | non | — | — | — | 43 | — | P |
| F8 | Sauvegarde : sammleBackup de baustelleCascade.js photographie aussi avec les notes H3 | jamais écrit (preuves-serene-h3 :39) | — | src/lib/baustelleCascade.js | non | non | — | — | — | 42 | VERLAUF | P |
| F9 | Remise à zéro des tableaux : le Verlauf compte les domaines qui avaient des données ; effacement des journaux : cloche chefin avec le nombre | l4c-d1 (backup.js) — à réécrire | oui | src/lib/backup.js | **backup.js** | non | — | Admin › Dashboards zurücksetzen / Protokolle löschen | — | 41 | jeton | P |
| F10 | H3 critique : la réindexation d'un « Duplizieren » ne réécrit plus 8 magasins après une lecture tombée | coord/h3-appjsx-dup @a745016055 (duplikationSchreiben.js ; la part App.jsx:8598 reste à vérifier) | non | src/lib/duplikationSchreiben.js | non (App.jsx à contrôler) | non | — | Plan › Duplizieren | — | 40 | VERLAUF | P |

### G. Hors ligne et Service Worker
| n° | item | sources | conflit | fichiers | jeton | migration | interrupteur | écran / CSS | dépend de | TRAIN | couloir | taille |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| G1 | SW : les vraies pages de public/ (Datenschutz, Impressum, Download) ne sont plus copiées sous /index.html | m2/zero-pr-off-f-01-1111 @00a585bd33 | non | public/sw.js | non | non | — | pages publiques hors ligne | — | 40 | HORS-LIGNE | P |
| G2 | SW : la nouvelle coquille n'entre au cache qu'avec tous ses /assets/ | m2/zero-pr-off-f-04-1111 @b22b51b7d7 (sans conflit avec G1) | non | public/sw.js | non | non | — | mise à jour de version | G1 | 40 | HORS-LIGNE | P |
| G3 | Garde de démarrage des 12 s inline dans dist/index.html (existe hors ligne dès la 1re visite) | m2/off-l-04-35-1112 @dd2a7b93e8 | non | vite.config.js, public/_headers (CSP) | non | non | — | démarrage hors ligne | — | 40 | HORS-LIGNE | P |
| G4 | Réseau mort avec onLine vrai : storage.js et supabase.js le voient, la garde de démarrage ne vide plus la session ; l'interrupteur se lit hors ligne | a/off-l-03-lib-1112 @1bf1659c11 + part ②③ et off-c-01 de m2/fautes-app-1112 @0ca3da8a70 (wagon partagé avec la paie : prendre netzTot.js/backendFlag.js seuls) | non | src/data/netzTot.js, src/lib/storage.js, src/supabase.js | non | non | start_wache_netz_tot ; offline_leiste:halt_online | bandeau hors ligne | — | 40 | HORS-LIGNE | M |
| G5 | Saisies hors ligne de plus de 7 jours : retenues, envoyées après un geste | feat/qcm-m2 @f7c48f8e4c — à réécrire | oui | src/lib/storage.js, kollisionsText.js, App.jsx | **App.jsx** (petite part) | non | — | bandeau hors ligne | G4 | 41 | SOCLE-RESEAU + jeton | M |
| G6 | SW : repli dans `activate` si aucun GET même origine (n-1) ; banc du délai de 8 s (n-2) | n-1 jamais écrit ; n-2 coord/faul-hors-ligne-t23 @e986559c88 (conflit sw.js) | oui | public/sw.js, bancs | non | non | — | — | G1, G2 | 42 | HORS-LIGNE | P |
| G7 | Lot G : hors ligne sûr, numéros serveur — le reste des 26 commits | a/lot-g-offline-nummern-1111 @e4668b7f92 | oui (8 fichiers) | src/lib, modules (numéros) | à vérifier | 107000/107100 déjà posées | — | saisie hors ligne | E5 | 41 | SOCLE-RESEAU | M |

### H. Performance
| n° | item | sources | conflit | fichiers | jeton | migration | interrupteur | écran / CSS | dépend de | TRAIN | couloir | taille |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| H1 | W1 : une seule lecture du Verlauf à l'ouverture du Wochenplan (verlauf_seite_brut) | a/w1-verlauf-lib-1112 @3600fbe41b (= m3/perf-w1-verlauf-1112 @2331a52873 pour le SQL) | oui (verlaufTabelle.js + manif.) | src/lib/verlaufTabelle.js, migration | non | oui : 431200 → **433260** | — | Wochenplan (mesure) | H2 | 41 | VERLAUF | M |
| H2 | perf-plan-2 : une lecture de domaine se sert de la lecture entière déjà en vol | a/perf-plan-2-verlauf-1111 @78bc3693bc | non | src/lib/verlaufTabelle.js | non | non | — | Wochenplan | — | 40 | VERLAUF | P |
| H3 | tl-l-02 : 4 portes de lecture (frische.js l.108) | a/tl-l-02-lib-1112 @6e249137a0 | non | src/lib/frische.js | non | non | — | — | — | 40 | SOCLE-RESEAU | P |
| H4 | l-perf : préchargement Kraftstoff après `load` (C1b) ; veille de version après le chargement (C4) | a/l-perf-1111 @3fadf21efd | oui (scripts/lib/chunk-plan.mjs) | main.jsx, imLeerlauf.js, kraftstoffVorladen.js, chunkFehler.js | non | non | — | démarrage | — | 41 | PERF | P |
| H5 | L-PERF-C2 : 8 semeurs de démo à la demande ; Plan, Stunden, SchichtDetail par faul() | a/u-app1-f-1111 @806a725da7 | oui (App.jsx) | src/legacy/App.jsx | **App.jsx** | non | — | démarrage (bundle) | H4 | 41 | jeton | P |
| H6 | Démarrage salarié : catalogue « Heute » attendu (wennMaSteht) ; parts lues en parallèle (teilVorab) ; barre d'onglets fixe ≥ 48 px | perf/k3-ma-schale @6aa4d886b1 (= rettung/k3-ma-schale-merge) — à réécrire | oui | src/lib/maStart*.js, teilVorab.js, src/supabase.js, src/ma/MaSchlank.jsx | non | non | — | démarrage MA ≤ 520 px | C5 (supabase.js) | 41 | PERF | M |
| H7 | Profil MA : Lohnabrechnungen et Unterweisungen gardées 5 min ; démarrage MA ne lit plus la Personalakte sans droit (04-11/12/13) | fix/k3-ma-dokumente @c0c59ef82c — à réécrire | oui | src/lib/eigene-unterweisungen.js, lohn/meineAbrechnungen.js, verwaltung/akteNoetig.js, rechte.js | non | non | — | Profil MA | A3 | 42 | PERF | P |
| H8 | Diagnose : registres servis sans les champs inutiles (plugin de build) | claude/serene-cray-0ys45e @49cd96feaf (register-projektion.mjs) — refaire le branchement | oui | scripts/lib/register-projektion.mjs, vite.config.js | non | non | — | Diagnose | G3 (vite.config) | 41 | DIAG | P |
| H9 | Mesures jamais faites : Verlauf 10–25 s (AUD-D19-G1-001, re-mesure après H1), Diagnose 7,6–21 s (G1-002), démarrage Dispo 6,5–19,6 s (G1-011), crash Chromium (G1-013), Dokumente & Befähigungen 4,3 s (D03-G1-005), +530 ms à confirmer, PERF.csv et « mesure finale » | jamais écrit (BUSINESS-AUDIT, preuves-lenteur, AUDIT-ORDRES §5) | — | mesures + correctifs à nommer | non | non | — | ces écrans | H1–H8 | 42 (correctifs) / 43 (mesure finale) | PERF | G |
| H10 | Hygiène base : rétention ~47 Mo, index role_permissions, stockage en double, pg_stat_statements, relevés cron ; 17 600 transactions annulées/jour à expliquer ; fichiers temporaires ; 95 rechargements de schéma ; state:msgs qui grossit ; le plan relit la semaine avant d'écrire | coord/hygiene-pose @01f3bce167 (kit, scripts seuls, non fusionné) ; le reste jamais écrit (sante-prod, audit-prod-0611/3) | non (kit) | scripts/v10/hygiene-base, migration à écrire | non | oui : **433460** (hygiène) | — | aucun | — | 40 (kit) / 42 (correctifs) | PERF | M |

### I. Messages d'erreur (fehlerKlartext)
| n° | item | sources | conflit | fichiers | jeton | migration | interrupteur | écran / CSS | dépend de | TRAIN | couloir | taille |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| I1 | 46 messages d'erreur passent par fehlerKlartext (29 modules) ; plus de texte serveur brut dans le message de droits | fix/luecken-fehlertexte-k1 @e033ecc896 (34 conflits) — à refaire module par module | oui | modules métier + App.jsx | **App.jsx** (part) | non | — | chaque écran (provoquer une erreur serveur) | couloirs métier finis | 42 | FEHLER | G |
| I2 | Canal d'erreurs des requêtes (meta.lesefehler) nommé dans « Quelle fehlt » ; hooks fehler/erneut dans ~60 écrans | fix/luecken-fehlertexte-k1b @12e5634f06 (68 conflits, « wip ») | oui | src/data/queryClient.js, src/lib/leseFehlerHook.js, hooks | non | non | — | OfflineLeiste, écrans réseau coupé | I1 | 42 | FEHLER | G |
| I3 | sGetPraefix / sGetViele signalent leurs erreurs de lecture (famille plan:week:*) | fix/luecken-fehlertexte-k1 (G6) — à réécrire | oui | src/lib/storage.js | non | non | — | Plan / MA hors réseau | G4 | 41 | SOCLE-RESEAU | P |
| I4 | Listes vides : « Konnte nicht geladen werden » + « Erneut laden » (35 états vides), sur le composant de prod LeerOderFehlerSchalter | fix/luecken-fehlertexte-k1 — à réécrire | oui | components/LeseFehler.jsx, App.jsx | **App.jsx** | non | — | MA, Lohn, Material, Kraftstoff, LN | T28 (plan CSS) | 42 | FEHLER + jeton | M |
| I5 | Profil MA : photo illisible et refus serveur distingués ; erreurs de fichier nommées (04-10/11) | fix/k3-ma-dokumente — à réécrire | oui | ProfilMaquette.jsx, profilHilfen.js | non | non | — | Profil › Foto, Lohnabrechnung | — | 42 | AUTH | P |

### J. Accessibilité et tutoriel
| n° | item | sources | conflit | fichiers | jeton | migration | interrupteur | écran / CSS | dépend de | TRAIN | couloir | taille |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| J1 | T31 : fenêtres et boutons « fermer » utilisables au clavier et au lecteur d'écran | m3/t31-39-1113 @1a31f73280 (contient t31-37) | non (mais App.jsx 18 lignes) | 15 composants + src/lib/dialogFokus.js + App.jsx | **App.jsx** | non | — | toutes les modales (contrôle CSS nav, focus visible) | — | 41 (part App.jsx par le jeton, le reste en 40 si séparé) | jeton | M |
| J2 | T31/T32 reste : étiquettes reliées aux champs, lignes au clavier ; ZentraleKopf | m3/t31-t32-reste-38-1113 @133a11abf9 (+ banc visuel m3/sicht-38-ui-1113 @b33a6a75e8, même code : un seul wagon) | non | modules antraege, fuhrpark, kraftstoff, lohn, verwaltung, gemeinsam | non | non | ui:barrierefrei, ui:zentrale_kopf AUS→AN | bf-*, kopf-* (contrôle visuel nav) | J1 | 40 | A11Y | M |
| J3 | Cibles : fil d'Ariane 17,8 → 24 px ; champs et petits gestes du bureau à 44 px | m3/css-navfaden-1112 @f14222bbc0 ; a/hotfix-ecrans-bureau-1111 @d478431b3a | non | src/styles/bueroEcrans.js, NavFaden | non (feuilles séparées) | non | — | bureau 1280 px, souris | — | 40 | A11Y (doublon possible plan CSS) | P |
| J4 | Panneau « Alles zur Schicht » : focus dans le dialog et rendu au bouton ; fermeture par Échap et par le fond (banc) | jamais écrit (preuves-k4 ma-cablage-2) | — | maHeute/components/HeuteKarten.jsx | non | non | — | MA › Heute | J1 | 42 | A11Y | P |
| J5 | Tutoriel : les 13 chapitres qui pointaient vers un élément absent sont corrigés | m3/tutorial-13-39-1113 @58fdd91534 (remplace a/mod-tutorial-1111 @aa7ba1d191, WIP) | non | src/lib/tutorial/kapitel/*, modules/tutorial | non | non | — | visite de chaque profil | T33-38 (au 39) | 40 | TUTO | M |

### K. Diagnose
| n° | item | sources | conflit | fichiers | jeton | migration | interrupteur | écran / CSS | dépend de | TRAIN | couloir | taille |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| K1 | Gate Sweep : chaque contrôle « nicht gespielt » dit pourquoi ; garde ㉒ rougit sans preuve ; seiten-abdeckung rougit si le fichier suivi diffère | coord/l4-k12-t24 @2351187d47 | oui | GateSweepTafel.jsx, src/diagnose/seiten-abdeckung.json, bancs | non | non | — | Diagnose › Gate Sweep | — | 41 | DIAG | P |
| K2 | DiagnoseView montre les magasins non relus (nichtGelesen) du Werksreset ; commentaires périmés de sammler.js | jamais écrit (SYNC/ETAT-serene-cray ; preuves-dt-final n-2) | — | src/modules/diagnose | non | non | — | Diagnose | K1 | 42 | DIAG | P |
| K3 | Gate-sweep : angle mort de la regex IDIOM.anhaengen (T50 file commune) ; témoin ⑥ K2 | jamais écrit ; coord/l4-k2-t24 (témoin) | — | scripts/v10/gardes/gate-sweep.mjs, bancs | non | non | — | — | K1 | 42 | DIAG | P |

### L. E1, E3, staging, relance serveur et rappels automatiques
| n° | item | sources | conflit | fichiers | jeton | migration | interrupteur | écran / CSS | dépend de | TRAIN | couloir | taille |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| L1 | E1 : idle_in_transaction_session_timeout = 60 s (geste ALTER, jamais en migration) | E1 v3 a/mig-1111 @5893dce5b7 ; supabase/vorschlaege/20261103180395 (NE JAMAIS remettre en migration) | — | geste base | non | non | — | aucun | observation staging 48 h | 43 | — | P |
| L2 | E3 staging : août 2026 « geschlossen » hors KV aligné ; miroir Stammdaten staging allumé et réaligné ; restauration après l'incident (chats à null, photos, documents) ; nettoyage (dok-oc2oel9, objets AUDIT-) ; tables de sauvegarde | QCM 05.11 ; REPRISE-COORDINATEUR ; BUSINESS-AUDIT M | — | gestes staging | non | non | — | — | — | 43 | — | M |
| L3 | Horloge des veilles : waechter_uhr aktiv = true, staging puis prod ; puis passation `uebernommen` famille par famille (250500, 250800, ks-beleg-mahnung) | jamais écrit (sante-prod S1 b ; preuves-k5-250500/250800) | — | migration de passation | non | oui : **433470** (uebernommen par famille) | waechter_uhr.aktiv false→true | cloches serveur (une par tâche) | — | 42 (SQL) / 43 (allumage) | SQL | M |
| L4 | Rappel d'échéance des tâches envoyé tout seul une fois par jour | fix/luecken-aufgaben @5154555a8a (erinnerungsWaechter.js) — à réécrire | oui | todo/erinnerungsWaechter.js, KoordinationWaechter.jsx, todo/repository.js | non | non | — | cloches « Heute fällig » | L3 | 41 | RAPPELS | M |
| L5 | Vérifier en prod le cron team-anforderung-auto-erinnern (*/15) ; m-R1 « Letzte Erinnerung » d'emblée après 3 jours | jamais écrit (preuves-dt-final ; audit-notifications:254) | — | geste + src/modules/notifications | non | non | — | cloche MA | L3 | 42 | RAPPELS | P |
| L6 | Push serveur : le lien profond encode l'id (+ & #) | m2/zero-n2-push-1111 @60693b6cce | non | supabase/functions/push-dispatch | non | non | — | ouverture d'une notification | — | 40 (déployer l'Edge) | RAPPELS | P |
| L7 | Déployer en prod les Edge admin-accounts, notify, kartenlink (geste réservé au propriétaire) | PASSATION-COORDINATEUR-1111 | — | geste | non | non | — | — | L6 | 43 | — | P |

### M. Interrupteurs éteints de la section F (hors paie et métier) — voir aussi § Allumages
| n° | clé | livrée | ce qu'il faut avant | TRAIN |
|---|---|---|---|---|
| M1 | kvs:dokumente | 20261031021000 | OUI du propriétaire (14.11) ; contrôle staging | 43 (rang 1) |
| M2 | chantier:spiegel_lesen_wie_kv | 421500 | « allumable maintenant » ; contrôle Dateien sous profil Baustelle | 43 |
| M3 | verlauf:antraege_wie_bildschirm + c15 e21_02 | 418650 | contrôle Verlauf › Anträge (CSS) | 43 |
| M4 | c15 e23 (renommage : warueck et verwaltung suivent) | 418520 | banc renommage vert | 43 |
| M5 | verlauf:archiv_tabelle | 402120 | H1 en prod ; geste d'archivage essayé en staging | 43 |
| M6 | chat:nach_abschluss | 418440 | contrôle Chat MA après clôture | 43 |
| M7 | dokumente:ma_beteiligt_schluessel | train 37 | contrôle Dokumente MA | 43 |
| M8 | eigen_zeile puis eigen_eintrag | 110120000 / 111102000 | D6 « Ist sans maId » réglé (frontière) ; MA test écrit sa ligne | 43 |
| M9 | stunden_ohne_plan_write | 111111950 | D6 (433250) posée | 43 |
| M10 | planung:arbzg_streng, josan.arbzg_tor, josan.vorwarnen | 402110 | **restent AUS (ordre du propriétaire)** | — |
| M11 | Frontière (aux autres plans) : lohn:abrechnung_nur_lohn, buero:alter_monat_sperre, funktion.code_normalisieren, plan.sperre_serveur, plansperre.je_funktion, smart.auftragsbuch_server, josan.gedaechtnis, db:pflichten (R9/R10 Rechnung), kraftstoff:wochen_archiv, ma:arbeitsunfall, arbeitsunfall:foto_nur_verbandbuch, nk:zweite_meldung, kraftstoff:ma_nachtraeglich, 26 clés de fiches sans code | — | — | — |

---

## Comptes par train
39 : 6 (2 déjà dans le 39 : A1, F1 ; 4 ajouts : A2, A3, A4, D1) · 40 : 19 · 41 : 36 · 42 : 45 · 43 : 11 gestes + 21 rangs d'allumage · rien à faire (DÉJÀ / règle) : 7 (C12, D2, D3, D4, D10, M10, M11).

## 1. Couloirs (train 41, et 40/42 quand utile)
| couloir | zone de fichiers (personne d'autre ne la touche) | items | fenêtres |
|---|---|---|---|
| SQL | supabase/migrations + supabase/baseline/manifest-abweichungen.json (UN seul écrivain du manifeste) | A5, A7, A8 (SQL), A14, B1, B15 (432970), B16, C2, D5–D8, E1, F2 + en 42 : A11–A12 (SQL), A16, A17, A19–A22, B6, B7, B15 (433320), E2, L3 | 1 (+1 pour écrire les bancs pglite) |
| DROITS-LIB | src/lib/rechte*.js, rechteKatalog.js, rechteMaSpalte.js, src/modules/rechte/* | A6, A8 (client), A15 | 1 |
| AUTH | src/AuthGate.jsx, src/modules/ma-profil/*, src/ma/MaProfilDokumente.jsx, kontenFehler.js, StammdatenSchirm.jsx | C1, C3, C7, C10, C11, I5 | 1 |
| SOCLE-RESEAU | src/supabase.js, src/lib/storage.js, src/data/netzTot.js, sessionMeldungen.js, sitzungsmagazin.js, frische.js | C5, G4, G5 (hors App.jsx), G7, H3, I3 | 1 (séquentiel : storage.js est le cœur) |
| HORS-LIGNE | public/sw.js, public/_headers, vite.config.js | G1, G2, G3, G6 | 1 |
| VERLAUF | src/lib/verlauf.js, verlaufTabelle.js, duplikationSchreiben.js, baustelleCascade.js, src/data/repositories/planung.js | F3, F4, F6, F8, F10, H1, H2 | 1 |
| PERF | scripts/lib/chunk-plan.mjs, src/main.jsx, src/lib/imLeerlauf.js, src/lib/kraftstoffVorladen.js (ajout M4 14.11 11:48Z, H4), maStart*.js, teilVorab.js, src/ma/MaSchlank.jsx | H4, H6, H7, H9, H10 | 1 |
| DATENCENTER | src/modules/datencenter/*, src/data/repositories/auditMappe.js | B3, B4, B5, B11 | 1 |
| DIAG | src/modules/diagnose/*, src/diagnose/*.json, scripts/v10/*, scripts/lib/register-projektion.mjs | B9, B12, H8, K1, K2, K3 | 1 |
| A11Y + TUTO | composants des modales (hors App.jsx), src/modules/gemeinsam/barrierefrei.js, src/lib/tutorial/* | J2, J3, J4, J5 | 1 |
| RAPPELS | src/modules/todo/*, koordination/components/KoordinationWaechter.jsx, supabase/functions/push-dispatch | L4, L5, L6 | 1 |
| LIGNES (42) | src/data/backendFlag.js, src/lib/liesZeile.js, schreibZeile, src/lib/umzug/*, src/lib/elementSid.js | E3, E4, E5 (hors jeton) | 1 (après décision) |
| FEHLER (42, en dernier) | modules métier, un module à la fois, APRÈS les couloirs métier | I1, I2, I4 | 2 |
| BANCS (42) | src/__tests__ seulement | A23, A24, B2 | 1 |
Total conseillé : 13 couloirs, 14 à 15 fenêtres au plus fort du 41/42.

## 2. File des jetons (une ligne à la fois, en dernier dans le train)
1. App.jsx — J1 T31 (18 lignes, m3/t31-39-1113) — 41
2. App.jsx — C6 T-02 mot de passe 10 caractères + F5 AV-18 (même branche a/u-app3-d-1111) — 41
3. App.jsx — C8 S2 verlaufAkteur maId + C9 477-7.3 kontoId (a/u-app3-g-1111) — 41
4. App.jsx — H5 L-PERF-C2 (a/u-app1-f-1111) — 41
5. App.jsx — G5 qcm-m2 veraltet (petite part) — 41
6. App.jsx + backup.js — E5 lot C clé stable sid — 41 (le plus gros : en fin de file)
7. backup.js — F9 mitDaten + cloche chefin à l'effacement des journaux — 41
8. App.jsx — B10 e-mail comme nom (après C8) — 42
9. App.jsx — B13 Notfallkontakt (texte + export) — 42
10. App.jsx — I4 états vides LeerOderFehler, puis I1 part App.jsx — 42
11. roles.js — A11 Teamleiter et paie (après DÉCISION) puis A12 B4 — 42
(styles.js : aucun item de ce domaine. Frontière : state:wa_ohne dans BACKUP_KEYS appartient au lot D5.)

## 3. Migrations, dans l'ordre
| ordre | numéro | sujet | dépend de | train |
|---|---|---|---|---|
| 1 | 433070, 433080 | D8 ① ③ : ajout au git seulement (déjà en base) | — | 39 |
| 2 | 432920 | T1/R3 garde Koordination (c15 e18_01 AUS) | — | 39 (`--include-all`, dry-run) |
| 3 | 433090 v2, 433100, 433110 | D8 ⑥ + Büro-Tag + ArbZG relus sur schicht_zeilen | 1 | 40 |
| 4 | 433130 | R2 sceau « purge » de la rétention S2 | 3 | 40 |
| 5 | 432970, 432980, 433010, 433050 (+ 432990 paie) | e7 : K26.7d, K27.6b, K1-MA-Schutz, meine_dokumente | — | 41 |
| 6 | 433200 | masque Verlauf des sortis (ex-432360) | — | 41 |
| 7 | 433210 | F94 Führerschein GF au standard (ex-404700) | — | 41 |
| 8 | 433220 | une fiche, un compte (ex-429880) | C4 fait | 41 |
| 9 | 433230 | alarme kv_spiegel_fehler (ex-429920) | — | 41 |
| 10 | 433240 | journaux de clôture en ajout seul (ex-429943, frontière paie) | — | 41 |
| 11 | 433250 | Stunden : Disponent avec fiche jugé comme MA (ex-428600) | — | 41 |
| 12 | 433260 | verlauf_seite_brut (ex-431200) | — | 41 |
| 13 | 433270 | rechte_setzen rollenname + message « chefin » (ex-303000, D29) | 5 (433010) | 41 |
| 14 | 433280 | read_from clé par clé (ex-426100) | — | 41 |
| 15 | 433290, 433300 | s-flotte Miete/Kaution aux profils argent (ex-422000/422200) | — | 41 |
| 16 | 433610 (M4 17:25Z : était 433310, déjà donné à B5 P36 ; NUMEROS l.197) | K05.22 plan écrit seulement avec schreiben.plan | — | 42 |
| 17 | 433320 | K26.7c notation sans texte de Stellungnahme | 5 (432970) | 42 |
| 18 | 433330 | cloches des veilleurs liées au droit | — | 42 |
| 19 | 433350 | Schichten non envoyées : projection serveur (+ wa_ohne caché au MA) | D5 432940 | 42 |
| 20 | 433360, 433370 | zeile-c Blob aus + hindernis | DÉCISION | 42 |
| 21 | 433380 | AZK-Einstellungen en lignes | — | 42 |
| 22 | 433390, 433400 | Teamleiter paie ; matrice B4 | DÉCISION | 42 |
| 23 | 433410–433440 | verrou chat archivé, file:a1/claims, clé conf, id chat préfixé + débit | — | 42 |
| 24 | 433460 | hygiène base | kit 40 | 42 |
| 25 | 433470 | passation `uebernommen` des veilles | — | 42 |
| 25b | 433480 | backfill « lignes vides seulement » + mode essai (ex-123400) | — | 42 |
| 26 | 433340 | droit LN-Postfach séparé (si repris) | client postfachFile | 43 |
| 27 | 433450 | fin de zuweisungen (REVOKE, retrait des 14 déclencheurs) | 3 + observation | 43 |
Jamais : les 89 fichiers « A », 20261103180395 (E1 = geste), 20261108270900, 431340, 431500, 439990, 030100.

## 4. Allumages (train 43, dans cet ordre)
| rang | interrupteur | code en prod ? | écran / contrôle CSS nav | avant |
|---|---|---|---|---|
| 1 | kvs:dokumente | oui | aucun | OUI propriétaire donné ; essai staging |
| 2 | chantier:spiegel_lesen_wie_kv | oui | Dateien (profil Baustelle) | — |
| 3 | rechte:menue_erst_nach_tabelle, rechte:modul_kein_gemeinsam | au 39 (A3) | Rechte › Module je Profil, menu au démarrage | A3 en prod |
| 4 | c15 e18_01 (koordination:aufgaben_garde) | 39 (A4) | GF-Cockpit, Teamleiter : refus lisible | A4 en prod |
| 5 | ma:schutz_kontoart, puis ma:meine_dokumente, notation:note_korrigieren_server, notation:dispo_zusammenfassung | 41 | Rechte (colonne MA verrouillée A6), Profil MA, Notation | A5, A6 en prod |
| 6 | verlauf:austritt_satz_maske, verlauf:antraege_wie_bildschirm + e21_02 | 41 / oui | Verlauf (TL, QM) | B1 en prod |
| 7 | c15 e23 | oui | Stammdaten › umbenennen | banc renommage |
| 8 | fuhrpark:fuehrerschein_tl_el | oui | Fuhrpark › Führerscheine | A8, A9 en prod |
| 9 | d8:ohne_zuweisungen, puis d8:buero_zeile… (la part ArbZG reste AUS) | 40 | aucun (serveur) ; Büro-Tag | E1 en prod ; 1 semaine observée avant E2 |
| 10 | stunden_ohne_plan_write, puis eigen_zeile, puis eigen_eintrag | oui (+ 433250) | Stunden MA, Zeiterfassung | D6 (433250) ; D6 « Ist sans maId » (frontière) |
| 11 | konto.eine_fiche_ein_konto | 41 | aucun | C4 comptes de test faits ; 0 compte MA sans fiche |
| 12 | kv.spiegel_fehler_alarm | 41 | cloche chefin | — |
| 13 | rechte_rt_sitzung (+ VITE_RECHTE_RT_SITZUNG au build) | 41 | aucun | A15 |
| 14 | start_wache_netz_tot, offline_leiste:halt_online | 40 | bandeau hors ligne (téléphone) | G4 ; fiches par profil |
| 15 | interrupteur T-02 (mot de passe 10 caractères) | 41 | Passwort ändern | C6 |
| 16 | ui:barrierefrei, ui:zentrale_kopf | 40 | **contrôle visuel CSS nav obligatoire** (bf-*, kopf-*, clair/sombre, 390/1280) | J2 |
| 17 | verlauf:archiv_tabelle, chat:nach_abschluss, dokumente:ma_beteiligt_schluessel | oui | Verlauf, Chat MA, Dokumente MA | H1 (archive lue vite) |
| 18 | lohn.abschluss_journal_nur_anfuegen | 41 | aucun | accord du plan paie |
| 19 | waechter_uhr.aktiv (staging, puis prod) | oui | cloches | L3 (passation) |
| 20 | bascule D2 dokumente (tables) | kit | Dateien, Datencenter | staging ; sauvegarde fraîche |
| 21 | read_from["<domaine>:blob"] = aus, un domaine à la fois | 42 | Lohn, Planung | E3 ; DÉCISION |
| — | planung:arbzg_streng, josan.arbzg_tor, josan.vorwarnen | oui | — | **restent AUS** |

## 5. Abandonnés (section G de l'audit + abandons écrits de mon domaine) — proposition
| item | proposition | raison (une phrase) |
|---|---|---|
| vorschlag-g4a-leerstand (Q1) | ne pas reprendre sans décision | la règle « état gardé » tient ; reprendre seulement si le propriétaire tranche Wortlaut 45 contre la simulation (frontière Statistik). |
| vorschlag-d16-zuschlag-basis (Q4) | ne pas reprendre | refusé par le propriétaire. |
| R1 (avis Unterkunft réinjectés) | ne pas reprendre | refusé par le propriétaire. |
| 20261103120000 dispoteam_praesenz | rien à faire | déjà posée sous 140000/140100. |
| 20261107170000 glocke_droits liste | rien à faire | remplacée par « …_sachverhalt » (posée). |
| 44 renumérotées + 13 connues | rien à faire | même contenu posé sous un autre numéro ; 030100 refusé ; 431500 couvert par le permis v4 (432600) ; 432200 suit T03 v2 (métier). |
| smart-ki-36 (420600/420800) | déjà repris | smart-ki revient au 39 (a2-durch-ki). |
| ketten-einmal / t38-klassen (431340/431360) | ne pas reprendre | couvert par 432340 et numéro en collision avec ketten-500. |
| coord/b-rouges-sondes (270900, 20261108990000) | ne pas reprendre | changement de commentaire seul ; déclarer la dérive staging (D9). |
| s-lib37-waise-brouillon (439990) | ne pas reprendre | A2' est en prod (432750). |
| design-stamm5-refus | ne pas reprendre | le bon lot est m3/design-stamm5-39 (plan CSS). |
| k3/deploy-t27 | rien à faire | données de banc seulement. |
| kvs:lohnsaetze | ne pas reprendre | refusé, retiré exprès par 20261103120200. |
| coord/h3*, coord/train-A, refonte-fix-*3, hotfix-kaskade | ne pas reprendre, SAUF coord/h3-appjsx-dup | dépassées par t6 bis ; mais le H3 « Duplizieren » n'est pas en prod : reprendre F10. |
| c2_ln_postfach_recht (A13) | reprendre | la branche porte aussi le lecteur (postfachFile.js) : le motif « droit sans lecteur » tombe. |
| ln.sakra_aendern (part de 120300) | reprendre avec le plan LN | sakraAendern.js existe ; à poser après K1 (433010) ; frontière LN. |
| k3_reparatur_freigabe_recht (120100) | reprendre avec le plan Fuhrpark | le client ReparaturFreigabe.jsx existe ; frontière métier. |
| qcm_d12_backfill_nur_leere (123400) | reprendre (42, réécrit sur la version à 4 paramètres) | « ne remplit que les lignes vides + mode essai » protège les données ; petit. |
| k4_g24 enum storniert (110200) | ne pas reprendre sauf si `nachtraege` reçoit encore des lignes | import unique d'après 20261031093000. |
| qcm_a5 nachtraege wache (141700) | ne pas reprendre | la prod a choisi l'archivage (G25, 110200). |
| a/mod-tutorial-1111 | ne pas reprendre | remplacé par m3/tutorial-13-39 (J5). |
| koepfe-direkt (431370, « NON PROPOSÉ ») | vérifier, puis reprendre seulement si s-noms37 (au 39) ne couvre pas | même but (têtes lues directement). |
| l-perf (dit « repris au 39 ») | reprendre au 41 (H4) | la branche n'est pas dans le 39. |
| zero-g10 (429910) | ne pas reprendre | couvert par 431350 ; seule la preuve du journal KV reste (B2). |
| m1/ba-19-t38r16 (432380), m1/rendu-38-austritt OU a2-droits-verlauf | ne pas reprendre le doublon | une seule branche par sujet (F2, B1). |
| t18 (a/t18, m2/t18-sicherung, m2/t18-worker) | ne pas reprendre | T18 en prod (432690–710), Worker au 39. |
| coord/koord-garde-t1, coord/kv-droits, coord/dispomsgs-garde, coord/admin-a1, droits-fuites-pose | ne pas reprendre | contenu déjà en prod ou remplacé (A4, 20261108100000–100300, 150400, admin-accounts v17). |

## 6. Décisions du propriétaire vraiment nécessaires
1. Teamleiter et paie : lecture seule, ou lecture et écriture (A11) ?
2. Lecture par lignes : lancer ou non la bascule « Blob aus » domaine par domaine (E3/E4) ?
3. Comptes de test : archiver les 16, désactiver les 2 actifs, corriger le compte Dispo, changer le mot de passe commun — geste dans l'app par lui (C4).
4. QM voit-il la Diagnose (Wortlaut 161 la réserve à l'Administrator) ? Et « abwesend » pour les congés, modération de « Alle Mitarbeiter » (B17, A21) ?
5. Q1 Leerstand (seulement si on veut le reprendre).

## 7. Risques
1. storage.js et supabase.js (couloir SOCLE-RESEAU) sont le cœur : une erreur casse toute l'app ; un seul écrivain, banc complet à chaque wagon.
2. Les numéros < 433080 (432920, e7, 433130…) se posent hors ordre : `--include-all` sans dry-run vérifié pourrait rejouer une version « A » ; vérifier la liste avant chaque pose.
3. Le manifeste (manifest-abweichungen.json) est en conflit dans presque tous les wagons SQL : un seul écrivain, régénération par l'outil, jamais à la main.
4. E1 (433090 « zuweisungen à l'arrêt ») peut bloquer un écrivain oublié : allumer d8:ohne_zuweisungen seulement après une semaine sans erreur en staging.
5. fehlerKlartext (I1/I2) touche ~100 fichiers métier : à faire en dernier, module par module, sinon il bloque les couloirs métier.
