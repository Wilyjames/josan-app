# AUDIT FINAL V2 — concept §12–§20 (fenêtre DOSSIER, 19.12.2026, ordre du Chef)

Concept : `docs/v2-1216/concept/JOSAN-Jumeau-numerique-V2.md` l. 878–1800. Pendant de `AUDIT-FINAL-V2.md` (C, §00–§11) : même
gabarit, mêmes états et classes (voir les « Références » de C). États : **prod** = code dans 89ca6594d4 ET clé an ; **prod (AUS)** =
code en prod, clé absente ; **pose m** = e1543740a3 ; **pose n** = pose-1218-n-essai 2dabda9b7e (+ branches non fusionnées, nommées) ;
**fehlt**. Suffixe « · écran fehlt » : moteur sans appelant dans ansicht/, components/ ni aucun .jsx (git grep). Classes : OUBLI (rien),
ERREUR (fait ou dit autre chose), MANQUE (partiel, dont moteur sans écran), LANGUE. Les audits du compte 2 sont cités, pas refaits ;
ceux à échelle inverse (AUDIT-09-10, AUDIT-10-1-10-2-16-5, AUDIT-10-5-12) sont reclassés, classe d'origine entre parenthèses.
Aucun code ; aucune paie ouverte. Livré par tranches (PRÊT par tranche) :

| Tranche | § | État |
|---|---|---|
| T1 | §12, §13, §14 | **livrée** |
| T2 | §15, §16 | **livrée** (ci-dessous) |
| T3 | §17, §18, §19, §20 | à venir |

# AUDIT FINAL V2 — §12 à §14 (concept l. 878–1110) : exigence par exigence, la preuve livrée et son état (19.12.2026)

Tranche §12–§14 de l'audit final (ordre COORD « audit profond des oublis / erreurs / manques »), au **format de
`docs/plan-1217/audit/AUDIT-FINAL-V2.md`** (`reprise/plan-1217`). Lecture seule : aucun code, aucune migration, aucune clé
touchée ; aucun fichier de paie ouvert (`ereignisse.js` cite `tagesbericht/vertretungQuelle.js` : citation seulement, cible non ouverte).
**Ce document ne refait pas les audits existants : il les cite** (ÉTUDE-2, AUDIT-10-5-12, AUDIT-12, AUDIT-13, AUDIT-14-15,
V2-RACCORD-16-6-ausfuehrer, ZWEI-TABS-C1, RECETTE-POSE-N-ESSAI, LIVRAISON-C2) et dit **où en est chaque écart aujourd'hui**.

## Références (relues le 19.12 entre 01:00 et 02:30 Berlin)

| Quoi | Où | sha |
|---|---|---|
| Concept | `docs/v2-1216/concept/JOSAN-Jumeau-numerique-V2.md` l. 878–1110 (§12 l. 878, §13 l. 924, §14 l. 992) | `reprise/pose-1218-m` = `pose-1218-n-essai` (même texte) |
| ÉTUDE-2 (état au 18.12 ~16 h, E2-001…E2-215 pour ces lignes) | `docs/plan-1217/etude-v2/ETUDE-2-concept-878-1800.md`, `reprise/etude-v2-2-1218` | `ea861c1ee8` (LISTE-RESTE) |
| AUDIT-10-5-12 (§12, **échelle inverse** OUBLI↔MANQUE, l. 7-8) | `docs/plan-1217/audit/`, `reprise/besoins-c2-1218` / pose n | `af7f886ac3` |
| AUDIT-12 (§12, compte 2, lot I16) | `docs/plan-1217/audit/AUDIT-12.md`, `reprise/c2-audit-12-1219` | `2dec4196a6` |
| AUDIT-13 (§13, compte 2, lot F25) | `reprise/c2-audit-13-1219` (dans la pose n) ; aussi `reprise/c2-403-c2-1219` | `5563575f1d` · `7d1e2cfca2` |
| AUDIT-14-15 (§14, compte 2, lot F26) | `reprise/c2-audit-14-15-1219` (dans la pose n) | `7f773f1b30` |
| V2-RACCORD-16-6-ausfuehrer, SIGNALE-SICHTBAR | `docs/plan-1217/audit/` sur la pose n | `2dabda9b7e` |
| ZWEI-TABS-C1 (pertes muettes à deux onglets) | `reprise/c2-zwei-tabs-c1-1219` | tête d'origin |
| RECETTE-POSE-N-ESSAI (inventaire c2 dans l'essai) | `reprise/c2-recette-pose-n-1219` | `becdfdeb28` (PRÊT) |
| LIVRAISON-C2 | `reprise/c2-livraison-1219` | `6d358f42dd` (23:34) |
| **Prod** | tête déployée citée par COORD | `89ca6594d4` (contient la pose k `84201a787f`) |
| Clés en prod | `docs/plan-1217/einstellung/read_from-prod.json` (`reprise/plan-1217`, relevé du 18.12 21:48 Berlin, 1 727 clés) | — |
| **Pose m** | `reprise/pose-1218-m` | `e1543740a3` |
| **Pose n** | `reprise/pose-1218-n-essai` `2dabda9b7e` + branches non fusionnées citées par nom (POSE-N-LISTE / POSE-N-ORDRE) : `dossier-r6-zwei-tabs-1218` `50213c418f`, `dossier-c2-patchs-1218` `da0351a8bd`, `dossier-c2-patchs-n-1218` `00702d4079`, `raccord-zwei-tabs-c1-1218` `3f245fef9b`, `b-projekte-deckel-1218` `48e8da908d`, `rouges-403-1218` `17df74ae46`, `raccord-c2-patchs-js-1218` `8c66c4ccd0`, `start-rpc-1218` `b70495d079`, `c-probe-fix-1218` `4aa7b552bd`, `dossier-rouges-n-1218` `c4631e4c39`, `wochenplan-gleichzeitig-1218` `b688ca6796`, `fuhrpark-gleichzeitig-1218` `d195cd1653`, `planspiel3-sicht-ma-1218` `65dd1c8023`, `planspiel2-signale-szene-1218` `32efa4d44d` | |

**États** (identiques à AUDIT-FINAL-V2) : **prod** = code dans `89ca6594d4` **et** clé « an » au relevé ; **prod (AUS)** = code en prod, clé
absente ; **pose m** / **pose n** = code dans cette pose (clé AUS sauf mention) ; **fehlt** = ni code ni branche. Suffixe
**« · écran fehlt »** quand seule la règle existe et qu'aucun fichier `ansicht/`, `components/` ni `.jsx` ne l'appelle (`git grep` sur la pose n).
Les moteurs V2 `concept:v2_*_1216` sont « an » en prod (relevé : `v2_propagation`, `v2_zeit`, `v2_dossier`, `v2_ausfuehrung`… l. du JSON),
mais un moteur « an » sans écran reste « · écran fehlt ».

**Classes** : **OK** · **OUBLI** = rien n'existe · **ERREUR** = le code fait ou dit autre chose · **MANQUE** = partiel (dont moteur
sans écran) · **LANGUE** = texte d'écran non allemand / « h » au lieu de « Std. » / 0 au lieu de « nicht gemessen ». AUDIT-10-5-12
emploie l'échelle **inverse** : ses verdicts sont reclassés ici, classe d'origine entre parenthèses.

**Lignes purement descriptives** (titres, renvois [Sxx]/[Nxx]/[Txx] contrôlés au §20 par une autre tranche) : non comptées, sauf quand elles
décrivent un fait vérifiable de Josan (alors vérifié).

---

## Constats transversaux (tranche §12–§14)

- **T2 · Aucune correction d'audit de cette tranche n'est allumée en prod.** Dans le relevé de prod, aucune des clés
  `concept:v2_audit_terrain_1218`, `v2_audit_12_1219`, `v2_zeit_audit13_1219`, `v2_audit_14_15_1219`, `v2_niveau4_1219`,
  `v2_signal_zyklus_1219`, `v2_events_factures_1219`, `v2_signal_eintraege_1219`, `zwilling:chat_ereignis_1219`, `v2_ereignisse_r10_1218`,
  `v2_befund_l2_1218`, `v2_erinnerung_sofort_1218`, `v2_dossier_1218`, `v2_ausfuehrung_1218` n'existe (vérifié par script sur le JSON).
  Les écrans V2 de cette tranche présents dans le code de prod (`SignalMarken.jsx`, `QuellenBand.jsx` R3, `ueberwachung/V2Ueberwachung.jsx`,
  `selbst/SelbstFaelle.jsx`) ont tous leur clé absente → **prod (AUS)**.
- **T6 · Clés de la tranche absentes de tout document d'allumage** (`git grep` sur `reprise/plan-1217:docs/plan-1217/allumage-pose-*.md`) :
  `concept:v2_audit_terrain_1218`, `v2_terrain_l1_1218`, `v2_ereignisse_r10_1218`, `v2_befund_l2_1218`, `v2_erinnerung_sofort_1218`
  (allumage-pose-m.md l. 24 les exclut : « leur fiche ne recommande pas l'allumage »), `v2_audit_12_1219`, `v2_zeit_audit13_1219`,
  `v2_audit_14_15_1219`, `v2_niveau4_1219`, `v2_signal_zyklus_1219`, `v2_events_factures_1219`, `v2_signal_eintraege_1219`,
  `zwilling:chat_ereignis_1219`, `v2_zeit_genau_1219`, `v2_ecran_zeit_1219`, `v2_nutzen_1219`, `v2audit:g7_vorpruefung_1218`,
  `v2audit:k1_zweiter_1218`, `fix:v2_dossier_zwei_tabs_1218`, `fix:selbst_rueckgaengig_1218`, `fix:vernetzung_rueckgaengig_1218`.
  Présentes : `v2_signale_1218`, `v2_signal_zustaende_1218`, `v2_ueberwachung_1218` (pose l / l-reste), `v2_selbst_faelle_1217` (l-reste),
  `v2_dossier_1218`, `v2_ausfuehrung_1218`, `v2_audit_19_1218` (pose m), `v2audit:g3_messung_1218` (m, n), `v2_maxalter_1219`,
  `v2_quellen_zeit_1218` (n). Classe : **OUBLI** (pose) → lignes 12-X1, 14-X2.
- **T7 · L'audit §12 du compte 2 n'arrive dans aucune pose.** `reprise/c2-audit-12-1219` `2dec4196a6` (PRÊT, PRETS.md l. 139) est
  postérieur à LIVRAISON-C2 (`6d358f42dd`, 23:34 ; aucune ligne « audit-12 ») ; RECETTE-POSE-N-ESSAI l. 62 le classe « manquante » et
  l. 148 demande de l'ajouter ; ni POSE-N-LISTE ni POSE-N-ORDRE ne le citent. `merge-base --is-ancestor` : absent de la pose n et des
  14 branches restantes ; `src/modules/v2/propagation/audit12.js` n'existe dans aucune d'elles. Ses 5 ERREUR restent donc ouvertes. **OUBLI** (COORD).
- **T8 · Le dossier de décision stocké (R6) n'a aucun créateur.** `dossier/speicher.js:78` `dossierSpeichern` n'est appelé par
  aucun fichier hors tests (pose n et les 5 branches DOSSIER/RACCORD vérifiées) ; ZWEI-TABS-C1 le constate (« aucun écran de la pose m
  n'appelle `entscheiden` »). L'écran d'exécution (Lot E, `ansicht/ausfuehrung/V2Ausfuehrung.jsx`, pose m) ne peut donc lister que des
  dossiers que personne n'écrit. **MANQUE** grave (DOSSIER).
- **T9 · Deux moteurs V2 se contredisent sur Projekte.** `autonomie/zulaessigkeit.js:38-40` (pose n et `b-projekte-deckel-1218`) :
  Projekte « suit son Bereich puis le réglage für alle Bereiche » ; `autonomie/niveau4.js` (en-tête l. 10-11) : Projekte « MANUELL … jamais
  par für alle Bereiche » ; et `b-projekte-deckel-1218` migration `20261218600000` l. 2 « tout automatique SAUF la paie et les projets »
  plafonne 9 Abläufe Projekte à 2 au serveur. Après la pose n, l'origine de niveau affichée pour Projekte sera fausse. **ERREUR** (SELBST / B).

---

## §12 · La propagation entre les modules (l. 878–923)

Corrections : V2-TERRAIN `propagation/audit1218.js` (clé `concept:v2_audit_terrain_1218`), L1 `anschluss/l1.js` (`v2_terrain_l1_1218`),
R10 `propagation/r10.js` + migration `20261218500000` (`v2_ereignisse_r10_1218`), L2 `l2.js` + `20261218525000` (`v2_befund_l2_1218`),
L3 `20261218520000` (`v2_erinnerung_sofort_1218`), R4 `anschluss/marken.js` + `20261218170000` (`v2_signal_zustaende_1218`) — pose m ;
compte 2 : `geldAuftrag.js` (`v2_events_factures_1219`), `zyklus.js` (`v2_signal_zyklus_1219`), `signalEintraege.js` (`v2_signal_eintraege_1219`),
`kanal/chatEreignis.js` + `20261219503600` (`zwilling:chat_ereignis_1219`) — pose n ; **`c2-audit-12-1219` `2dec4196a6` (`v2_audit_12_1219`) : nulle part (T7)**.
Audits cités : AUDIT-10-5-12 (inverse), AUDIT-12, ÉTUDE-2 E2-003…E2-049.

| Id | Exigence (ligne du concept) | Classe | Ce qui est livré (fichier:ligne, branche sha, clé) | État | Propriétaire |
|---|---|---|---|---|---|
| 12-01 | l. 882 « Le concept V1 décrit déjà les principaux raccordements » ; aperçus d'impact, assistants, files, modèles d'actions = point de départ (fait décrit) | OK | V1 en prod : `zwillingZustand/n3Emittenten1213.js` (émetteurs), clés `concept:impakt_vor_speichern_1214`, `zwilling:katalog_1204` « an » (relevé) ; E2-003/E2-004 | prod | — |
| 12-02 | l. 882 « La V2 donne à chaque enchaînement un critère de fin et un résultat attendu » | MANQUE | `ereignisse.js:44-109` `abschluss` (17 lignes) ; A1 `audit1218.js` le porte au dossier (`v2_audit_terrain_1218`) ; L1 le montre dans « Meine Signale » (`l1.js`, `signaleTor.js:40`, `v2_terrain_l1_1218`). Aucun dossier ne se **ferme** sur `abschluss` relu ; `abschlussStand` (AUDIT-12) jamais livré (T7). AUDIT-10-5-12 : « OUBLI → corrigé » (= MANQUE ici) | pose m (AUS, hors allumage T6) | TERRAIN / compte 2 |
| 12-03 | l. 886 Demande commerciale → « offre conditionnelle ou ferme explicitée, ou refus motivé et nouvelle possibilité datée » | MANQUE | Événement `neuer_auftrag` en prod (`ereignisse.js:44-45`, émetteur `n3Emittenten1213.js:34`) ; aucun objet « offre bedingt/fest / Absage + neuer Termin » (E2-008, rien de neuf) ; Projekte = manuel (`geldAuftrag.js` en-tête) | prod (événement) · clôture **fehlt** | COORD (Projekte manuel) |
| 12-04 | l. 887 Changement de commande → « nouvelle version rapprochée du plan et reçue par les responsables » | ERREUR | `ereignisse.js:48-49` `server_ohne_emitter` (art `sperrpause`) ; lecteur des Nachträge `geldAuftrag.js` (pose n, AUS, **aucun importeur**) ; AUDIT-12 : id `ereignis:auftrag_geaendert:…` ≠ id serveur `ereignis:sperrpause:…` → même fait compté deux fois ; correctif `audit12.js serverId` jamais livré (T7) | pose n (AUS) · écran fehlt | compte 2 / COORD |
| 12-05 | l. 888 Indisponibilité confirmée → « remplacement confirmé ou conséquence résiduelle explicitement acceptée par le responsable » | ERREUR | Chaîne réelle `anschluss/signale.js:25-35` → dossier → signal (pose l+). Porteur = `SERVER_PROFILE.ausfall[0]` = `chefin` (`ereignisse.js:32`, `benachrichtigung.js:58`) : la Einsatzleitung n'est qu'observatrice, l'escalade vers la GF ne part jamais (AUDIT-12 12.1, non livré T7). Geste « Restfolge annehmen » : aucun (E2-010) | prod (AUS, `v2_signale_1218`) | compte 2 (audit12) / TERRAIN |
| 12-06 | l. 889 Vacation déplacée → « versions cohérentes et obligations à nouveau satisfaites » | MANQUE | `planaenderung` en prod (`ereignisse.js:56-57`) ; porteur `unterkunft` (`ereignisse.js:25`, AUDIT-12 « ERREUR mineure », non livré) ; recontrôle conjoint des 8 effets : `anschluss/neuberechnen.js` sans appelant (AUDIT-16) | prod (événement) · recontrôle écran fehlt | RACCORD / compte 2 |
| 12-07 | l. 890 Conducteur indisponible → « groupe admissible, transport confirmé ou passagers replacés » | MANQUE | L2 : art serveur `fahrer_fehlt` (`20261218525000`, `l2.js:11`, pose m). Mais le flux réel force `domaene: "personal"` (`anschluss/signale.js:45`, pose n) : aucun verdict véhicule n'atteint `ereignisseAusVerdikten` (AUDIT-12 « MANQUE en prod ») | pose m (AUS, hors allumage) | TERRAIN / RACCORD |
| 12-08 | l. 891 Panne véhicule → « affectations réalisables et réponses reçues » | MANQUE | `ereignisse.js:64-65` `server_ohne_emitter` : `fuhrpark/hooks.js:112 panneMelden` n'émet toujours pas `panne` (texte du catalogue, pose n) ; R10 ne couvre pas `panne` (`r10.js:5`) | pose n · émetteur **fehlt** | TERRAIN |
| 12-09 | l. 892 Matériel absent / retour défectueux → « quantité conforme … sans engager une unité indisponible » | MANQUE | R10 `material_defekt → material_fehlt` (`r10.js:15`, `20261218500000`, pose m) ; mêmes limites que 12-07 (`signale.js:45`) | pose m (AUS, hors allumage) | TERRAIN |
| 12-10 | l. 893 Hébergement annulé → « solution confirmée pour chaque nuit … coûts résiduels identifiés » | MANQUE | L2 `unterkunft_weg` (pose m) ; conditions d'annulation jamais lues (E2-015, rien de neuf : `grep storno` → seul le mot dans `ereignisse.js`) | pose m (AUS) · coûts **fehlt** | TERRAIN / COORD (prix Chefin) |
| 12-11 | l. 894 Échéance d'un titre → « preuve valide à la date ou affectation autorisée de remplacement » | MANQUE | `nachweis_ablauf` en prod (`ereignisse.js:76-77`) ; fermeture sur preuve relue : aucune (E2-016) | prod (événement) · clôture fehlt | DOSSIER |
| 12-12 | l. 895 Nouvelle personne → « conditions réellement exigées pour la première mission remplies » | MANQUE | `aufnahme` en prod (`ereignisse.js:80-81`) ; liste des conditions de la 1re mission : aucune (E2-017) | prod (événement) · contrôle fehlt | RACCORD |
| 12-13 | l. 896 Fin de vacation → « variations expliquées ou dossier d'écart attribué » | MANQUE | R10 `schicht_offen` / `schicht_ende` (`r10.js:16-17`, pose m) ; le catalogue garde `stand: "v2"` « aucun événement » (`ereignisse.js:84-85`) ; dossier d'écart attribué : aucun (AUDIT-12 « MANQUE ») | pose m (AUS) | TERRAIN |
| 12-14 | l. 897 LN rejeté → « version recevable et prise en compte par le destinataire habilité » | MANQUE | `ln_abgelehnt` en prod (`ereignisse.js:88-89`) ; fermeture sur version recevable : aucune | prod (événement) · clôture fehlt | DOSSIER |
| 12-15 | l. 898 Quantité LV bientôt épuisée → « quantité restante établie, arbitrage ou avenant traité » | MANQUE | L2 `lv_knapp` (pose m) ; arbitrage / avenant : Projekte manuel (`niveau4.js` en-tête) | pose m (AUS) | B / COORD |
| 12-16 | l. 899 Facture absente ou corrigée → « rapprochement économique attesté, avec tout reliquat » | MANQUE | `geldAuftrag.js` (storno, non rapprochée, absente ; profils Geld ; pose n) **sans importeur** ; l'encaissement n'est pas lu (AUDIT-12) | pose n (AUS) · écran fehlt | compte 2 / RACCORD |
| 12-17 | l. 900 Fin d'un chantier → « liste de clôture justifiée, dépenses résiduelles et leçons » | MANQUE | `baustellenende` en prod (`ereignisse.js:100-101`) ; liste de clôture : aucune (E2-022) | prod (événement) · liste **fehlt** | DOSSIER |
| 12-18 | l. 901 Alerte grave → « accusé et traitement dans la voie métier prévue ; diffusion limitée aux besoins de chaque profil » | ERREUR | Voie prioritaire `kanal: "vorrang"` (`benachrichtigung.js:74`) ; porteur `arbeitsunfall[0]` = `chefin` (`ereignisse.js:31`) alors que signalPlan `ma_notfall` → einsatzleiter (AUDIT-12, non livré T7) ; diffusion par profil `propagation/sichtbarkeit.js` | prod (AUS) | compte 2 (audit12) |
| 12-19 | l. 902 Absence d'un responsable → « transfert réellement accepté ou dossiers sans relais soumis à la direction » | MANQUE | L2 `verantwortlich_fehlt` (pose m) ; source citée `vertretungQuelle.js:198` (**non ouverte, paie**) ; « soumis à la direction » : rien | pose m (AUS) · non vérifié côté suppléance | B / TERRAIN |
| 12-20 | l. 906 Plusieurs faits légitimes reliés à une origine commune sans effacer leurs états propres ; chaque profil voit sa part | MANQUE | `propagation/dossier.js` (un dossier par objet source) ; vue MA / parc / coordination / projet du même dossier : seule « Meine Signale » par profil du bureau existe (SIGNALE-SICHTBAR : 28 types adressés à un rôle absents) | prod (AUS) · 4 vues fehlt | TERRAIN / MZ |
| 12-21 | l. 908 Identifiant d'événement source et d'incident | OK | `dossier.js:104-109` (AUDIT-10-5-12, AUDIT-12 OK) | prod (moteur « an ») · écran fehlt | — |
| 12-22 | l. 908 Version de chaque objet atteint et actions déjà réalisées | MANQUE | A2 `audit1218.js dossierZusatz` (`stand`, `getan`, « nicht gelesen ») + L1 passe `getan` depuis les marques (`signaleTor.js:39`) ; versions des Schichten jamais fournies (AUDIT-10-5-12 « MANQUE → moteur corrigé », = MANQUE) | pose m (AUS) | TERRAIN |
| 12-23 | l. 908 Deux incidents distincts gardent deux causes ; heures sur leur union | OK | `dossier.js:115-125` `minutenEinmal` ; banc `propagation.test.js:74` | prod (moteur) · écran fehlt | — |
| 12-24 | l. 910 Chat + formulaire : association proposée si les identifiants concordent | MANQUE | Canal chat livré : `20261219503600_v2_chat_ereignis.sql`, `kanal/chatEreignis.js`, appelé par `hooks/useC2Quellen.js:136,143` (pose n) ; **la clé `zwilling:chat_ereignis_1219` manque dans `docs/schalter/ETAT-CIBLE.json`** (banc t12 rouge, POSE-N-LISTE compte 2) ; rejeu = 2 « Meldungen » (AUDIT-12 ERREUR, correctif `ereignisseRejeu` non livré) | pose n (AUS, hors allumage) | compte 2 / COORD |
| 12-25 | l. 910 Rapprochement par texte seul = à confirmer | MANQUE | `dossier.js:34-45` `zu_bestaetigen` ; geste « Zuordnung bestätigen » : aucun écran | prod (moteur) · écran fehlt | RACCORD |
| 12-26 | l. 910 Réseau des processus et chaînes métier : un seul propriétaire de l'exécution par geste | OK | Vernetzung V5 `src/lib/vernetzung/ausfuehren.js:42-58` (clé `vernetzung:ausfuehrer_1217` « an ») ; `20261217410200_c14_hand_beweis.sql` | prod | — |
| 12-27 | l. 914 La notification annonce ce qui a changé, qui doit agir, avant quand | ERREUR | Ligne « Meine Signale » : « handelt: X · bis HH Uhr » (`signale.js:72`) ; « qui » = chefin pour ausfall (12-05) ; « ce qui a changé » absent : `was` = ids internes joints (`benachrichtigung.js:69`, AUDIT-12 LANGUE, correctif `wasText` non livré) | prod (AUS, `v2_signale_1218`) | compte 2 / RACCORD |
| 12-28 | l. 914 Elle renvoie au dossier autorisé | MANQUE | R4 : `z.dossierId` (`signale.js:76` en prod, `:78` pose n) et `SignalMarken.jsx` monté dans `EchtAnsicht.jsx:70` (en prod, AUS) ; signal `entscheidung_auftrag` → `?v2dossier=` (V2Ausfuehrung, pose m) **sans émetteur** (SIGNALE-SICHTBAR « ne sonne jamais ») | prod (AUS) | RACCORD / DOSSIER |
| 12-29 | l. 915 Mises à jour informatives regroupées | MANQUE | `benachrichtigung.js` `buendeln` : aucun appelant V2 (`git grep buendeln` → seuls des homonymes V1) ; tout part en « still » | prod (moteur) · écran fehlt | RACCORD |
| 12-30 | l. 915 Changement important de consigne / date / destinataire → notification explicite | MANQUE | `WICHTIGE_AENDERUNGEN` ; les événements réels n'ont jamais `aenderung` (AUDIT-10-5-12 « OUBLI », = MANQUE ici) | prod (moteur) · écran fehlt | TERRAIN |
| 12-31 | l. 916 Lu / pris en charge / exécuté / vérifié : quatre états distincts | MANQUE | Table `v2_signal_marken` (`20261218170000`, en prod) + `SignalMarken.jsx` (prod, AUS) ; marques déduites de l'exécution `zyklus.js` (pose n) **sans importeur**, et AUDIT-12 : `zyklus.js:51` déduit pour `reagieren[0]` (= chefin), n'exclut pas Projekte (ERREUR non corrigée) | prod (AUS) + pose n · zyklus écran fehlt | RACCORD / compte 2 |
| 12-32 | l. 917 Réponse utile reçue → annuler les rappels devenus inutiles | MANQUE | L3 `20261218520000` (retrait immédiat sur `state:conf2`, `v2_erinnerung_sofort_1218`, pose m, hors allumage) ; côté V2 `v2Signale` n'est jamais appelé avec `antworten` / `erinnerungen` (`signaleTor.js:40`, `SignalMarken.jsx:42`) | pose m (AUS) | TERRAIN / RACCORD |
| 12-33 | l. 917 Réponse sur une version dépassée : la montrer sans fermer à tort la demande actuelle | ERREUR | `20261218520000` l. 19-20 « LIMITE CONNUE : une réponse donnée sur une version dépassée compte comme répondue » → la cloche est retirée à tort ; le `hinweis` du moteur (`benachrichtigung.js:80`) n'est jamais alimenté | pose m (AUS) | TERRAIN |
| 12-34 | l. 918 Voies d'alerte prioritaires distinctes du classement économique | OK | `benachrichtigung.js:74` `vorrang`, hors regroupement ; `signalEintraege.js` règle 5 | prod (moteur) | — |
| 12-X1 | Allumage des corrections §12 (T6) | OUBLI | `v2_audit_terrain_1218`, `v2_terrain_l1_1218`, `v2_ereignisse_r10_1218`, `v2_befund_l2_1218`, `v2_erinnerung_sofort_1218`, `zwilling:chat_ereignis_1219`, `v2_events_factures_1219`, `v2_signal_zyklus_1219` : dans aucun `allumage-pose-*.md` | fehlt | COORD |
| 12-X2 | Livraison de l'audit §12 du compte 2 (T7) | OUBLI | `c2-audit-12-1219` `2dec4196a6` absent de LIVRAISON-C2, POSE-N-LISTE, POSE-N-ORDRE et de la pose n (RECETTE-POSE-N-ESSAI l. 62, 148) | fehlt | COORD / compte 2 |

## §13 · Le temps, la prévision et la qualité des données (l. 924–991)

Corrections : V2-RACCORD R3 `anschluss/quellenZeit.js` + `QuellenBand.jsx:64-101` (`concept:v2_quellen_zeit_1218`, **code en prod**),
V2-TERRAIN R8 `ansicht/ueberwachung/**` + `20261218200000` (`v2_ueberwachung_1218`, **code en prod**) ; compte 2 : `zeit/genau.js`,
`ansicht/zeit/V2ZeitBand.jsx` (`v2_zeit_genau_1219` + `v2_ecran_zeit_1219`), `zeit/audit13.js` (`v2_zeit_audit13_1219`, `c2-audit-13-1219`
`5563575f1d`), `anschluss/maxAlter.js` (`v2_maxalter_1219`) — pose n. `zeit/voreinstellung.js` (`c2-einstellen-b-1219`) : **dans aucune pose**.
Audits cités : AUDIT-13 (0 OUBLI, 2 ERREUR, 12 MANQUE), ÉTUDE-2 E2-050…E2-117.

| Id | Exigence (ligne du concept) | Classe | Ce qui est livré (fichier:ligne, branche sha, clé) | État | Propriétaire |
|---|---|---|---|---|---|
| 13-01 | l. 930 Passé : ce que l'on savait à l'époque + corrections connues depuis ; conserver les deux lectures | MANQUE | `zeitachse.js:61-68` `wissenAm` / `korrekturenNach`, appelé par `gedaechtnis/nachspielen.js` seulement ; aucun écran « damals gewusst / heute bekannt » | prod (moteur « an ») · écran fehlt | RACCORD |
| 13-02 | l. 930 « Le rejeu d'une semaine existe déjà » (fait décrit) | OK | `zwillingRegler/q2/wocheNachspielen.js` (E2-054) | prod | — |
| 13-03 | l. 931 Maintenant : lecture datée par source | MANQUE | Heure de lecture par source `quellenZeit.js:42,65-87` dans `QuellenBand.jsx` (prod, clés `v2_quellen_zeit_1218` + `v2_echte_daten_1217` absentes) | prod (AUS) | RACCORD |
| 13-04 | l. 931 Aucun indicateur global de fraîcheur si une dépendance critique est périmée | MANQUE | `gesamtFrisch` / `zuverlaessigkeitGesamt` : **aucun appelant** (`git grep`, pose n) ; LIVRAISON-C2 l. 350 « QuellenBand.jsx total gesamtFrisch » ouvert | pose n · écran fehlt | RACCORD |
| 13-05 | l. 932 Prochaines 24 h : départs, confirmations, ressources, délais de secours ; calcul par intervalle | MANQUE | Horizon `zeitachse.js:28` (texte) ; aucune vue « nächste 24 Std. » | prod (moteur) · écran fehlt | V2 / P |
| 13-06 | l. 933 7 jours : inclure les intervalles voisins (première et dernière mission) | OK | `quellenZeit.js:52-58` `nachbarWochen` S−1/S+1 (AUDIT-13 OK) | prod (AUS) | — |
| 13-07 | l. 934 30 jours : distinguer plan publié, projet de plan, hypothèses | MANQUE | `genau.js` `planStaende` appelé avec `[]` → toujours « nicht gemessen » (AUDIT-13) | pose n (AUS) · source fehlt | RACCORD |
| 13-08 | l. 935 90 jours : fourchettes et hypothèses, pas de précision à la vacation | MANQUE | `zeitachse.js:31` texte seulement (AUDIT-13) | prod (moteur) · calcul fehlt | V2 |
| 13-09 | l. 937 Le curseur temporel agit sur liste, carte, résultats, hypothèses | MANQUE | `V2ZeitBand.jsx` : boutons sur la bande seulement ; `audit13.js zeitSchnitt` **sans appelant** ; carte : rien (AUDIT-13) | pose n (AUS) · écran fehlt | RACCORD / PLANSPIEL |
| 13-10 | l. 937 Une vue historique / prospective indique sa date de référence en permanence | OK | `V2ZeitBand.jsx` bande `position:sticky`, `genau.js bezugsLeiste` (AUDIT-13 OK) ; RECETTE-POSE-N-ESSAI R1 : libellé « (Europe/Berlin) » lu comme une ville, correctif sur `c2-recette-an` absent de l'essai → voir 13-L1 | pose n (AUS) | — |
| 13-11 | l. 937 Les actes réels retrouvent l'état présent avant toute exécution | MANQUE | `ausfuehrungsBasis` : aucun appelant ; la relecture avant décision existe côté dossier (`speicher.js:211 vorpruefen`, G7 `20261218540200`, pose n) mais aucun écran n'appelle `entscheiden` (T8) | pose n (AUS) · écran fehlt | DOSSIER |
| 13-12 | l. 941 Quatre dates d'un fait (effet, déclaration, réception, dernière vérification) conservées | MANQUE | Moteur `zeitachse.js:51-55`, `genau.js vierDaten` (copie à l'écran) ; `zwilling_fakten` n'a que `erste_am` / `letzte_am` (`20261213050000` l. 36-37, AUDIT-13) ; migration demandée au compte 1 : non faite | pose n (AUS) · base fehlt | QUELLEN / B |
| 13-13 | l. 941 Correction tardive : change le résultat du lundi sans changer ce que l'on savait lundi matin | MANQUE | `wissenAm` (banc `zeit.test.js:168`) ; aucun écran | prod (moteur) · écran fehlt | RACCORD |
| 13-14 | l. 943 Nuits : instants absolus, fuseau métier, jours locaux, nuit de changement d'heure testée | OK | `kern/zeit.js` ; bancs 29.03 / 25.10 (`kern.test.js`, `zeit-genau-1219.test.js:43`) ; `nachtDauer` sans appelant (sans effet : la durée vient du kern) | prod (moteur) | — |
| 13-15 | l. 943 Journée comptable et rémunération sous l'autorité des modules concernés | OK | Aucun module V2 n'importe la paie (bancs `keine-paie`) ; côté paie : non vérifié (interdit) | prod | — |
| 13-16 | l. 947 File partagée, publications du navigateur, actualisation entre postes ; durée de visibilité (fait décrit) | OK | `zwilling_fakten` (`20261213050000`), `zwilling:ein_zustand_1213` « an » (E2-071/072) | prod | — |
| 13-17 | l. 947 La disparition d'un fait de l'écran ne prouve pas sa résolution | MANQUE | V2 : « nicht mehr gemeldet » compté à part (`ueberwachung/modell.js:43-55`, prod AUS) ; V1 : un fait non redit se ferme toujours (E2-073, LISTE-RESTE §1 n° 5 « à faire R8 ») — pas d'état distinct dans la file V1 | prod (AUS) | TERRAIN |
| 13-18 | l. 951 Lue, complète, vide → montrer le périmètre et la date | OK | `quellenZeit.js:77` (AUDIT-13) | prod (AUS) | — |
| 13-19 | l. 952 Lue en partie → part couverte, conclusions bornées | MANQUE | Part chiffrée pour le Wochenplan seul (`quellenZeit.js:74`) ; bornage `audit13.js schluesseNachQuellen` **sans appelant** | prod (AUS) + pose n · écran fehlt | RACCORD |
| 13-20 | l. 953 Non lue / hors ligne → dernière valeur datée + besoin de relecture | OK | `quellenZeit.js:77`, bouton « Neu lesen » + « letzter Versuch » (`QuellenBand.jsx:99-101`) | prod (AUS) | — |
| 13-21 | l. 954 Périmée → invalider les décisions dont elle est une condition ferme | ERREUR | `zeit/lage.js:89-94` : source ≠ « gelesen » → « wartet » (attend au lieu d'invalider ; AUDIT-13 ERREUR) ; correctif `audit13.js schluesseNachQuellen` **sans appelant** ; durées `maxAlter.js` = proposition (`v2_maxalter_1219`, allumage-pose-n) | pose n (AUS) · correctif écran fehlt | RACCORD / COORD (durées) |
| 13-22 | l. 955 Contradictoire → conserver, attribuer le rapprochement, suspendre | OUBLI | `quellenZeit.js:13` « aucun détecteur de contradiction n'existe encore » ; aucune attribution (LIVRAISON-C2 l. 352 ouvert) | fehlt | RACCORD |
| 13-23 | l. 956 Non autorisée → statut permis seulement, sans dévoiler l'existence | OK | `quellenZeit.js:77-78` ; `anschluss/sicht.js` | prod (AUS) | — |
| 13-24 | l. 958 Mesurer en test ce qui marche navigateurs fermés ; annoncer la période non surveillée | MANQUE | Écran `ueberwachung` (« am Server » / « nur mit offenem Browser », « Ob seither ein Browser offen war, ist nicht gemessen », `modell.js:47-48`), migration `20261218200000` — en prod, clé absente ; mesure en staging navigateurs fermés : non trouvée (R7) | prod (AUS) | TERRAIN / RECETTE |
| 13-25 | l. 958 Si une alerte dépend d'un navigateur ouvert : calcul serveur ciblé | MANQUE | Ticks serveur R10/L2 (`20261218500000`, `20261218525000`, pose m) ; exécution Vernetzung toujours « à l'ouverture de Mein Zwilling » (`lib/vernetzung/ausfuehren.js:7`, prod) | pose m (AUS) | TERRAIN / B |
| 13-26 | l. 958 Éviter un deuxième producteur de fait (alerte concurrente) | MANQUE | Ids serveur partagés (`ereignisse.js:131`, A3 « même id ») ; doublon V1 Ausfall / ligne V2 « Schicht ohne Besetzung » dans « Meine Signale » : aucun dédoublonnage ni banc (E2-084, rien de neuf trouvé) | prod (AUS) | RACCORD |
| 13-27 | l. 962 Prévision conservée avec date d'émission, horizon, périmètre, données, version de règle | MANQUE | Moteur `zeitachse.js:107-113` ; aucune prévision V2 enregistrée en base (AUDIT-13 BESOIN 5 ; V1 `20261213660000_n3_prognose_ist.sql` sans version de règle) | prod (moteur) · base fehlt | B / RACCORD |
| 13-28 | l. 962 À l'échéance : réalisé défini d'avance, nombre de cas comparables ; « résultat incomplet » | MANQUE | `zeitachse.js:119-124,142-153` ; écran : copie seulement (`V2ZeitBand.jsx`, données réelles → « nicht gemessen ») | pose n (AUS) · écran partiel | RACCORD |
| 13-29 | l. 964 Commencer par des prévisions déterministes (titres qui expirent avant une mission) | MANQUE | Alerte V1 `src/lib/entscheidungen.js:702` « Nachweis läuft vor einer geplanten Schicht ab » ; pas comme prévision enregistrée / évaluée (AUDIT-13) | prod (alerte V1) | RACCORD |
| 13-30 | l. 964 Tendances observables (délai habituel de retour des pièces) | OUBLI | Aucun calcul de délai de retour LN dans `src/modules/v2` (E2-090 ; rien de neuf) | fehlt | V2 |
| 13-31 | l. 964 Référence simple (dernière semaine comparable) | OK | `zeitachse.js:148-151` (AUDIT-13 OK) | prod (moteur) | — |
| 13-32 | l. 964 MAE, biais, part évaluable **par horizon** | MANQUE | `zeitachse.js:142` total unique (ERREUR de portée) ; `audit13.js fehlerJeHorizont` **sans appelant** | pose n (AUS) · écran fehlt | RACCORD |
| 13-33 | l. 966 Score de probabilité seulement après validation hors réglage ; sinon faits, hypothèses, scénarios | OK | `zeitachse.js:155-158` ; aucun % affiché ; scénarios `ansicht/V2Vergleich.jsx` (prod, AUS) | prod (AUS) | — |
| 13-34 | l. 966 Indisponibilités hypothétiques pour exercices de résistance ; aucun pronostic médical | OK | `szenario/krise.js stresstest` ; aucune sortie de risque par personne (E2-096) | prod (AUS, écran Krise) | — |
| 13-35 | l. 970 Ist nommé à la sauvegarde ; trois comparaisons chacune à sa maturité | MANQUE | `genau.js prognoseGerecht` (AUDIT-13 OK moteur) ; pas d'enregistrement (13-27), écran sur copie seulement | pose n (AUS) · écran fehlt (réel) | RACCORD |
| 13-36 | l. 972-978 Exemple 100/96/90/82 → −4/−10/−18 ; écart documentaire 8 h « à qualifier » ; écarts non additionnés | OK | bancs `zeit.test.js:197`, `zeit-genau-1219.test.js:86` | pose n (moteur) | — |
| 13-37 | l. 978 Résultat à l'échéance et corrections tardives séparés | MANQUE | `prognoseGerecht.spaeter` (moteur) ; aucun résultat figé stocké (13-27) | pose n · base fehlt | B |
| 13-38 | l. 980 Premier démarrage : « Prévision enregistrée le … · première comparaison possible le … » / « Aucune prévision enregistrée » | MANQUE | `zeitachse.js:127-135 ersterStart` : **aucun appelant V2** (`git grep -w ersterStart` → homonymes Vernetzung) | prod (moteur) · écran fehlt | RACCORD |
| 13-39 | l. 980 Cas évaluables / émis, exclus et motifs ; référence manquante → erreur inconnue ; population explicite | OK | `zeitachse.js:143-149` (AUDIT-13 OK) | prod (moteur) · écran fehlt | — |
| 13-40 | l. 984 Comparateur : dernière lecture complète datée, encore utilisable, relecture proposée ; 6 états de lecture | MANQUE | `zeitachse.js:163-177 naechsteWoche` : aucun appelant V2 ; « Neu lesen » existe pour les sources (13-20) mais pas pour la semaine suivante du comparateur | prod (moteur) · écran fehlt | RACCORD |
| 13-41 | l. 984 Variante dépendante = hypothèse ; application attend les données indispensables | MANQUE | `zeitachse.js:174` ; non monté | prod (moteur) · écran fehlt | RACCORD |
| 13-42 | l. 986 Après reprise : variante d'origine gardée + variante recalculée avec postes touchés | MANQUE | `varianteNeuBerechnen` : aucun appelant ; `anschluss/neuberechnen.js` sans appelant (AUDIT-16) | prod (moteur) · écran fehlt | RACCORD |
| 13-43 | l. 986 Une réponse tardive de la semaine précédente ne remplace jamais la semaine sélectionnée | MANQUE | `antwortGilt` appelé seulement par `recette/beweise.js` ; garde dans le lecteur réel non vérifiée | prod (moteur) · non vérifié dans le lecteur | RACCORD |
| 13-44 | l. 986 L'écran des sources : service responsable et dernière tentative, même si aucun poste n'était ouvert | MANQUE | « letzter Versuch » (`QuellenBand.jsx:101`, prod AUS) ; service responsable : `zeit/voreinstellung.js` dans **aucune** pose ; tentative sans poste ouvert : la lecture reste client | prod (AUS) · « zuständig » fehlt | RACCORD / compte 2 |
| 13-L1 | l. 937 (texte) « Bezugszeit … (Europe/Berlin) » : identifiant anglais lu comme une ville | LANGUE | `zeit/genau.js` + `V2ZeitBand.jsx` ; correctif « (Berliner Zeit) » sur `c2-recette-an` `8d813bc928`, absent de l'essai (RECETTE-POSE-N-ESSAI R1) | pose n (AUS) | compte 2 / COORD |
| 13-X1 | Allumage des corrections §13 (T6) | OUBLI | `v2_zeit_audit13_1219`, `v2_zeit_genau_1219`, `v2_ecran_zeit_1219` : dans aucun `allumage-pose-*.md` | fehlt | COORD |

## §14 · La décision, son exécution et l'Autopilot (l. 992–1110)

Corrections : DOSSIER R6 `dossier/speicher.js` + `20261218490000` (`concept:v2_dossier_1218`), Lot E `ansicht/ausfuehrung/V2Ausfuehrung.jsx`
(`v2_ausfuehrung_1218`), G3/G6/G7/K1 (`v2audit:*`, `20261218540000`–`570000`) — pose m / pose n ; deux onglets `dossier-r6-zwei-tabs-1218`
`50213c418f` (`fix:v2_dossier_zwei_tabs_1218`, `20261218590000`), `raccord-zwei-tabs-c1-1218` `3f245fef9b` (`20261218580000`, `581000`),
`dossier-c2-patchs-n-1218` `00702d4079` (garde F50 bureau) — branches pose n ; `b-projekte-deckel-1218` `48e8da908d` (`20261218600000`) ;
compte 2 : `c2-audit-14-15-1219` `7f773f1b30` (`concept:v2_audit_14_15_1219` : `variantenVerlauf.js`, `konfliktAlternative.js`),
`c2-niveau4-1219` `cf24e9244f` (`v2_niveau4_1219` : `autonomie/niveau4.js`, `ausfuehrung/nachweis.js`), `ansicht/nutzen/V2Nutzen.jsx` — pose n.
Audits cités : AUDIT-14-15 (§14 : 1 ERREUR, 3 MANQUE, 4 LANGUE), V2-RACCORD-16-6-ausfuehrer, ZWEI-TABS-C1, ÉTUDE-2 E2-118…E2-215.

| Id | Exigence (ligne du concept) | Classe | Ce qui est livré (fichier:ligne, branche sha, clé) | État | Propriétaire |
|---|---|---|---|---|---|
| 14-01 | l. 996 Référence unique de décision entre scénario, métier qui écrit, preuve et analyse économique | MANQUE | `zwilling_entscheidungen` (`20261218490000`, pose m) relie dossier ↔ ordre Vernetzung (`auftrag_id`, clé `v2dossier:<id>:<option>`) ; lien vers la mesure économique : G3 `messungErfassen` (`speicher.js:178`) ; **aucun créateur de dossier** (T8) | pose m (AUS) · écran de création fehlt | DOSSIER |
| 14-02 | l. 996 Les enregistrements existants restent dans leurs modules | OK | `20261218490000` l. 9-12 : aucune donnée métier, aucun ordre créé ; exécution par la Vernetzung | pose m (AUS) | — |
| 14-03 | l. 1000 Mandat : objet, responsable, objectif, engagements protégés, périmètre, validité | OK | `entscheidung.js:77-79` (AUDIT-14-15 OK) ; colonne `mandat` | prod (moteur) / pose m (table) | — |
| 14-04 | l. 1001 État de départ : versions, lecture manquante, unités, date de référence | OK | `entscheidung.js:80-81` ; colonne `diagnose` | prod (moteur) / pose m | — |
| 14-05 | l. 1002 Variantes : hypothèses, solutions rejetées et motifs, impacts locaux et transversaux, coûts, réserves | MANQUE | `entscheidung.js:100-107` ; « impacts locaux / transversaux » et « réserves » sans champ propre (E2-125) ; coûts « nicht gemessen » (pas de prix) | prod (moteur) | DOSSIER / COORD (prix) |
| 14-06 | l. 1003 Choix : variante, auteur habilité, approbation, délai d'opposition, limite de coût, changements admis | MANQUE | `entscheidung.js:110-125` ; QUI/QUAND posés par le serveur (`20261218490000` l. 5-6) ; garde « bureau » F50 (`dossier-c2-patchs-n-1218`) ; deuxième décideur K1 (`20261218550000`/`570000`) ; pas d'écran de choix (T8) | pose n (AUS) · écran fehlt | DOSSIER |
| 14-07 | l. 1004 Exécution : opérations, module, dépendances, identité de requête, réponse métier | MANQUE | Moteur `entscheidung.js:142-172` ; en réel : un dossier = UN ordre Vernetzung (`speicher.js` `entscheiden`), sans dépendances entre opérations | pose m (AUS) | DOSSIER / B |
| 14-08 | l. 1005 Vérification : état relu, preuves manquantes, attendu / observé, horizon | MANQUE | `pruefungSetzen` (moteur) ; Lot E : « drei Fragen » (`stand.js:131-149`, `v2_audit_19_1218`) ; observé = statut de l'ordre seulement | pose m (AUS) | DOSSIER |
| 14-09 | l. 1006 Suite : incidents résiduels, reprise, correction, leçon, lien vers la mesure économique | MANQUE | `folgeSetzen` (moteur) ; G3 mesure (`V2Ausfuehrung.jsx` `MESS_FELDER`) ; leçon / incidents résiduels non stockés | pose m (AUS) | DOSSIER |
| 14-10 | l. 1008 Chaque opération : préparatoire / réversible / soumise à accord / irréversible ; confirmations avant engagements | MANQUE | `entscheidung.js:130,135,153` ; les gestes Vernetzung (`lib/vernetzung/gesten.js`) ne portent pas ces 4 natures (E2-130, rien de neuf) | prod (moteur) · Vernetzung fehlt | B |
| 14-11 | l. 1012-1027 Cycle de vie (13 états du schéma) | MANQUE | Moteur : 16 phases (`entscheidung.js:23-48`) ; stocké : `phase in ('gespeichert','entschieden','verworfen')` (`20261218490000` l. 35) + statut d'ordre ; « Revalidation », « À reprendre », « Résultat vérifié », « Clôture ou correction » non stockés | pose m (AUS) | DOSSIER |
| 14-12 | l. 1029 Un exercice peut être abandonné sans effet métier | OK | `uebung → verworfen` ; `krise/uebung.js:120` ouvre un dossier non stocké ; `verwerfen` (`speicher.js:121`) | prod (AUS) | — |
| 14-13 | l. 1029 Une variante conservée se recalcule sans réécrire son résultat historique | MANQUE | `entscheidung.js:101-104` écrase à id égal (AUDIT-14-15 E-14.2) ; correctif `dossier/variantenVerlauf.js` importé seulement par `konfliktAlternative.js` / `rahmenZeilen.js`, eux-mêmes **sans appelant** ; le serveur ne réécrit jamais diagnostic/options (`20261218490000` l. 7) | pose n (AUS) · écran fehlt | compte 2 / DOSSIER |
| 14-14 | l. 1029 Un scénario retenu décrit exactement les effets autorisés et garde l'identité des objets | OK | `aenderungenErlaubt`, ids stables (AUDIT-14-15 OK) | prod (moteur) | — |
| 14-15 | l. 1033 (1) Relire objets touchés, droits courants, disponibilités concurrentes | MANQUE | G7 `vorpruefen` (`speicher.js:211`) + `20261218540200` (pose n) ; qui fournit `relesen` ? aucun écran n'appelle `entscheiden` (T8) | pose n (AUS) · écran fehlt | DOSSIER |
| 14-16 | l. 1034 (2) Comparer versions, recalculer ; prix / date / personne / repli invalide l'autorisation | OK | `vorpruefung.js:17,43-60` ; `neuPruefenText` (`speicher.js:227`) | prod (moteur) / pose n | — |
| 14-17 | l. 1035 (3) Montrer les écarts, garder les actions valides ; sans effet opérationnel → pas de nouvelle étude | MANQUE | `vorpruefung.js:50,67-71` ; écran des écarts : aucun | prod (moteur) · écran fehlt | DOSSIER |
| 14-18 | l. 1036 (4) Même ressource demandée deux fois : la réservation fait foi ; le second reçoit un conflit **et une alternative** | MANQUE | Conflit sans alternative (`vorpruefung.js:61-64` « Alternative nötig ») ; `konfliktAlternative.js` **sans appelant** ; réservation serveur à deux onglets : `20261218590000` (`dossier-r6-zwei-tabs-1218`) corrige l'« ordre orphelin muet » (ZWEI-TABS-C1) | branche pose n (AUS) · alternative écran fehlt | DOSSIER / compte 2 |
| 14-19 | l. 1037 (5) Porte habituelle du module, réponse enregistrée, étapes dépendantes vérifiées | MANQUE | Un seul exécuteur : la Vernetzung (`speicher.js` en-tête ; décision LISTE-RESTE §H) — conforme ; `ausfuehrung/ausfuehren.js` reste sans appelant (V2-RACCORD-16-6) ; pas de dépendances entre ordres | pose m (AUS) | DOSSIER / B |
| 14-20 | l. 1039 Appel sans réponse ≠ échec ; vérifier avant de répéter ; sans clé de requête → vérification métier | OK | Clé `schluessel` unique de `zwilling_auftraege` ; Lot E : « un schluessel = un ordre » (`V2Ausfuehrung.jsx:11`) ; `ausfuehren.js:116-125` (moteur) | pose m (AUS) | — |
| 14-21 | l. 1043 Reprise partielle : garder la voiture, suspendre ce qui dépend du logement, proposer un autre lit | MANQUE | Moteur `wiederaufnahme.js` (AUDIT-14-15 OK) ; en réel un dossier = un ordre : pas d'opération partielle ; écran : « Neu entscheiden » = texte seulement (`V2Ausfuehrung.jsx:116`) | pose m (AUS) · écran fehlt | DOSSIER |
| 14-22 | l. 1043 Si renoncement : la voiture peut-elle être annulée, à quel coût, avec quelle autorisation | MANQUE | `wiederaufnahme.js:230-239` (moteur) ; coût « nicht gemessen » ; conditions d'annulation Fuhrpark/Unterkunft jamais lues | prod (moteur) · données fehlt | DOSSIER / COORD |
| 14-23 | l. 1045 Une annulation est une nouvelle opération documentée | OK | Rückgängig de la Vernetzung (`zwilling_auftrag_rueckgaengig`) appelé par le Lot E ; réservation contre le double retour `20261218581000` (`raccord-zwei-tabs-c1-1218`, ZWEI-TABS-C1 « double effet muet ») | pose m (AUS) + branche pose n | — |
| 14-24 | l. 1045 Message déjà reçu : correction explicite | MANQUE | `wasRueckgaengig` (moteur, `korrektur_noetig`) ; non appelé par le Lot E | prod (moteur) · écran fehlt | DOSSIER |
| 14-25 | l. 1045 Le bouton « annuler » indique ce qu'il peut effectivement restaurer | OK | `stand.js:90` « Nimmt zurück: … » + confirmation (`V2Ausfuehrung.jsx:107`) | pose m (AUS) | — |
| 14-26 | l. 1045 Le dossier garde les effets qui demeurent malgré la correction | MANQUE | `stand.js:90` rend toujours `bleibt: "nicht gelesen"` (« le registre des gestes ne le dit pas », l. 84) | pose m (AUS) | DOSSIER / B |
| 14-27 | l. 1051 *Selbstständigkeit* : cinq niveaux (fait décrit) | OK | `zwillingRegler/selbst/selbst.js:12-17` | prod | — |
| 14-28 | l. 1051 Aperçu 661 / 104, 765 entrées = politique, pas activité ; l'activité vient des traces | MANQUE | Prod : `selbst.js:44-45` `vorschauSatz` « 661 … 104 … » + « 765 Katalogeinträge, heute … » (`hotfix:lesbar_1215` « an ») alors qu'AUTO-MAX a changé le catalogue (E2-154) ; `niveau4.js` (familles lues, activité « nicht gelesen ») → `V2Nutzen.jsx` (pose n, AUS) | prod (texte figé) + pose n (AUS) | SELBST / compte 2 |
| 14-29 | l. 1053-1064 Neuf familles et leur lecture | MANQUE | `niveau4.js` (9 familles, Lesart) monté par `V2Nutzen.jsx` → `pilot/V2Pilot.jsx` (pose n, clés `v2_niveau4_1219` + `v2_pilot_1219`, hors allumage) | pose n (AUS) | compte 2 / COORD |
| 14-30 | l. 1055 Communication : gestes de coordination rapprochés des réponses attendues | MANQUE | `selbst/faelle.js` « beantwortet » par domaine (`20261218150000`/`160000` en prod ; clé `v2_selbst_faelle_1217` absente) | prod (AUS) | SELBST |
| 14-31 | l. 1056 Processus et réseau : étape et processus = deux identités | OK | `stufeFuer({ ablauf, schritt })` (`lib/vernetzung/ausfuehren.js:47`) | prod | — |
| 14-32 | l. 1057 Administration : droits et preuve d'exécution propres au geste | MANQUE | Preuve par geste : `ausfuehrung/nachweis.js` **sans importeur** (AUDIT-14-15 E-14.7 ; LIVRAISON-C2 l. 385 ouvert) | pose n (AUS) · écran fehlt | SELBST (BESOIN compte 1) |
| 14-33 | l. 1058 Ressources : une proposition de covoiturage doit encore être confirmée | MANQUE | `wirkung.js fgStand` : seul `NIVEAU_TEXT` est importé hors V2 (`selbst/faelle.js:13`) ; module Fahrgemeinschaft n'affiche pas l'état | prod (moteur) · écran fehlt | TERRAIN |
| 14-34 | l. 1059 Terrain : destinataire réel et éventuel remplaçant à contrôler | OUBLI | Aucun contrôle destinataire / remplaçant dans `ausfuehrung/` ni `autonomie/` (E2-163, rien de neuf) | fehlt | V2 |
| 14-35 | l. 1060 Centrale : décisions humaines non incluses comme gestes automatiques | MANQUE | AUTO-MAX `20261217202100` touche « chaque ligne hors paie » : exclusion des `entscheidung` non vérifiée (E2-164 ; non vérifié ici) | prod · **non vérifié** | B |
| 14-36 | l. 1061 Planning : accepter un échange et l'écrire au plan = deux événements | MANQUE | V1 `autopilotPlanung/tauschAuto.js:21` `TAUSCH_AUTO_FREIGEGEBEN = false` (prod) ; libellé « akzeptiert · einzutragen » : nulle part hors V2 (`git grep einzutragen`) ; `tauschVerlauf.js` sans appelant | prod (règle) · écran fehlt | TERRAIN / compte 2 |
| 14-37 | l. 1062 Prestation et LN : statut du constat et validation de la pièce lisibles séparément | MANQUE | V1 `concept:zeitbefund_ln_1214` ; V2 `nachweis.js:72-84` sans importeur | prod (V1) · V2 écran fehlt | SELBST |
| 14-38 | l. 1063 Argent hors paie : contraintes du transfert de justificatifs | OK | `20261214160200_geld_lexoffice_nie_automatisch` ; `autopilot:geld_1214` « aus » (relevé) | prod | — |
| 14-39 | l. 1066 104 = 52 Projekte + 38 réglage propre + 14 paie | OK | `niveau4.js` (AUDIT-14-15 OK) ; témoin daté | pose n (AUS) | — |
| 14-40 | l. 1066 Projets commence au niveau 2 et exige un accord explicite pour changer de niveau | ERREUR | `zulaessigkeit.js:38-40,74` (pose n et `b-projekte-deckel-1218`) : Projekte suit « für alle Bereiche » (AUDIT-14-15 E-14.5, « BESOIN COMPTE 1 », non corrigé) ; contredit `niveau4.js` (Projekte manuel) et le plafond serveur `20261218600000` (9 Abläufe Projekte → 2) — T9 | pose n (ERREUR) · deckel en branche pose n | SELBST / B |
| 14-41 | l. 1066 La paie demeure humaine au niveau 1 | OK | `zulaessigkeit.js` `LOHN_SATZ` ; AUTO-MAX « paie intouchée » (COORD) ; côté paie : non ouvert | prod | — |
| 14-42 | l. 1066 Vue personnelle : titre seul pour certaines étapes de paie / argent | OK | `tagesbericht/components/AutopilotNurTitel.jsx` (prod) | prod | — |
| 14-43 | l. 1070-1076 Libellés des niveaux 1–5 | OK | `selbst.js:12-17` | prod | — |
| 14-44 | l. 1072 Niveau 1 : constat et source, aucune exécution | OK | `lib/vernetzung/ausfuehren.js:51` (`effekt: "signal"`) | prod | — |
| 14-45 | l. 1073 Niveau 2 : options et conséquences, décision à l'utilisateur | MANQUE | Brouillon Vernetzung (un geste, sans conséquences chiffrées) | prod | B |
| 14-46 | l. 1074 Niveau 3 : « Ja » valable pour **cette version** et ce périmètre | MANQUE | Ordre `wartet_ja` puis Ja (`zwilling_auftrag_ja`) ; caducité du Ja si l'entwurf change : **non vérifié** ; côté dossier, G7 relit avant décision (pose n) | prod · non vérifié | B |
| 14-47 | l. 1075 Niveau 4 : le geste peut partir seul, délai, oppositions, **preuves indispensables** | MANQUE | Plafond par geste + délai d'Einspruch (`ausfuehren.js:42-58`) ; « sources lues » avant départ : moteur V2 seul (`zulaessigkeit.js`) | prod | B |
| 14-48 | l. 1076 Niveau 5 : disponibilité, seuils, bornes ; garder la version antérieure ; mesurer | MANQUE | `lib/vernetzung/ausfuehren.js:49` `Math.min(r.wirksam, deckel, 4)` : niveau 5 traité comme 4 (« 5 : V12 », l. 6) ; AUTO-MAX a mis 3 lignes à 5 ; mesure avant/après : rien | prod (niveau 5 = 4) | B |
| 14-49 | l. 1078 Contrat commun : 1–2 proposition, 3 accord, 4–5 action sous conditions ; 5e niveau avec son contrôle ; échelle interne du Netz | OK | `zulaessigkeit.js vertragsModus` ; `stufe5/stand.js` ; échelle Netz 0–3 | prod | — |
| 14-50 | l. 1078 Afficher l'origine du niveau effectif | ERREUR | `effektiveStufe` rend `herkunft` (`zulaessigkeit.js:72-76`) — pour Projekte l'origine affichée sera « für alle Bereiche » à tort (14-40) ; écran Selbst montre le contrat, pas l'origine (E2-183) | pose n (AUS) | SELBST |
| 14-51 | l. 1082 (1) Geste exact et règle la plus récente ; protections spécifiques avant la catégorie | OK | `tore.js:95-129` ; `gesteDeckel` (`lib/vernetzung/ausfuehren.js:48`) | prod | — |
| 14-52 | l. 1083 (2) Droit du responsable et de l'exécutant, périmètre, délégation, version de la demande | MANQUE | Serveur revérifie le niveau (`ausfuehren.js:7`) ; garde bureau F50 (dossier) ; délégation expirée au moment de l'exécution : moteur seul (`zulaessigkeit.js`) | prod (partiel) | B / DOSSIER |
| 14-53 | l. 1084 (3) `zwilling:autopilot_1214` + `autopilot:<code>_1214` ; zentral / projekte propre réglage | OK | Relevé : `zwilling:autopilot_1214` an ; plan/terrain/res/verw/komm an ; geld aus ; `ln` passe par la Vernetzung (`zulaessigkeit.js` `VERNETZUNG_DOMAENEN`, décision LISTE-RESTE §H) | prod | — |
| 14-54 | l. 1085 (4) Niveau effectif, exceptions, dépendances, mandat, sources ; afficher ce qui empêche l'exécution | MANQUE | `gesteZulaessig` / blocages ordonnés (moteur) ; aucun écran « Warum läuft das nicht von allein? » | prod (moteur) · écran fehlt | SELBST |
| 14-55 | l. 1086 (5) Accord, fin du délai, absence d'opposition ; règle illisible → suspension, anciens parcours gardés | OK | `vernetzung_tick` → « faellig » ; `zwilling_auftrag_nein` ; `lib/vernetzung/leser.js` (carte absente → chemin d'aujourd'hui) | prod | — |
| 14-56 | l. 1087 (6) Rapprocher la réponse du module et l'état relu ; un échec ne suspend que ses suites | MANQUE | Statut d'ordre lu par jointure (Lot E) ; aucune dépendance entre ordres | pose m (AUS) | B / DOSSIER |
| 14-57 | l. 1089 Lexoffice : vérification humaine à tous les niveaux ; annonce / 72 h / réactivation ≠ accord ; la fiche prime sur « trois jours » | MANQUE | Serveur conforme (`20261214160200`) ; AUDIT-04-05 / LIVRAISON-C2 l. 407 : phrase « 72 h » encore dans `kraftstoff/geldAutopilot1214.js:50` (chemin mort, non corrigé) | prod | compte 2 / B |
| 14-58 | l. 1091 Paie : ni calcul, ni montant, ni décision ; aucune autorisation ne s'y propage | OK | V2 : `tore.js:100`, `speicher.js` `NIE`/`VERBOTEN`, `20261218490000` ③ (refus 22023) ; `20261218600000` « PAIE : AUCUNE ligne touchée » ; paie non ouverte | prod / pose m | — |
| 14-59 | l. 1097 Relance planning : dernière relance datée, réponse, état, prochaine échéance ; une relance ne résout rien | MANQUE | `selbst/faelle.js:2-3` tentatives ≠ dossiers (prod AUS) ; « prochaine échéance » : `nachweis.js:46-64` sans importeur | prod (AUS) + pose n · écran fehlt | SELBST |
| 14-60 | l. 1098 Échange : « accepté · à inscrire » jusqu'à la relecture du plan ; revérifier si le plan a changé | MANQUE | `wirkung.js` `tauschStand` (moteur) ; libellé absent de Planung (voir 14-36) | prod (moteur) · écran fehlt | TERRAIN |
| 14-61 | l. 1099 Covoiturage : 4 états, invalidation à tout changement | MANQUE | `wirkung.js` `fgStand` ; propositions toujours calculées à l'ouverture (`autopilotRessourcen/RessourcenAutopilot.jsx`) ; « Analyse nicht gestartet » : nulle part | prod (moteur) · écran fehlt | TERRAIN |
| 14-62 | l. 1100 Constat et justificatif : identité, version, validation, vacations couvertes | MANQUE | `nachweis.js:72-84` sans importeur | pose n · écran fehlt | SELBST |
| 14-63 | l. 1101 Justificatif carburant : autorisation humaine, réponse, rapprochement ; aucun envoi depuis une simulation | MANQUE | Autorisation humaine en prod (14-38) ; rapprochement de la pièce transmise : `nachweis.js:92-101` sans importeur | prod (règle) · écran fehlt | SELBST |
| 14-64 | l. 1103 Tableau de suivi 12/10/9/6/4 **avec les identifiants** ; tentatives ≠ dossiers distincts | MANQUE | Comptes par domaine (`faelle.js`, serveur `v2_selbst_faelle`) : nombres sans liste d'identifiants (E2-209) | prod (AUS) | SELBST |
| 14-65 | l. 1105 Surveillance par domaine : dernières exécutions, gestes, délais, **erreurs, reprises, corrections humaines** | MANQUE | `SelbstFaelle.jsx` (losgeschickt / beantwortet / geschlossen) et `V2Ueberwachung.jsx` (prod, AUS) ; erreurs / reprises / corrections humaines par domaine : absentes de `faelle.js` | prod (AUS) | SELBST |
| 14-66 | l. 1105 Contrôler quels traitements continuent navigateurs fermés | OK | `ueberwachung/modell.js` « am Server » / « nur mit offenem Browser » par Bereich | prod (AUS) | — |
| 14-67 | l. 1105 Suspension : bloque les nouveaux départs, préserve et rapproche les actes transmis | MANQUE | Stopp par Bereich (`20261218450000_bereich_stopp`, prod) ; « vieux Rückgängig défait un Stopp » (ZWEI-TABS-C1, perte muette) corrigé par `20261218580000` (`raccord-zwei-tabs-c1-1218`, `fix:selbst_rueckgaengig_1218`, hors allumage) | prod (défaut ouvert) · correctif branche pose n | RACCORD / COORD |
| 14-68 | l. 1105 Une même variante mêle rappel admissible, réservation sous accord, transfert interdit | MANQUE | `tore.js torPruefen` par opération (moteur) ; un dossier stocké = un seul ordre (14-07) | prod (moteur) | DOSSIER |
| 14-L1 | l. 1037 (texte) « Keine Tür des Moduls angeschlossen. » (calque de « porte ») | LANGUE | `ausfuehrung/ausfuehren.js:72` (AUDIT-14-15 E-L1, non corrigé) | prod (moteur, sans appelant) | compte 2 / RACCORD |
| 14-L2 | l. 1082 (texte) « Kein bestehender Autopilot-Geste … » / « den bestehenden Geste » (genre faux) | LANGUE | `ausfuehrung/tore.js:104`, `:129` (E-L2, E-L3, non corrigés) | prod (moteur) | compte 2 / RACCORD |
| 14-L3 | l. 1082 (texte) « Geste und eigene Schutzregel » | LANGUE | `autonomie/zulaessigkeit.js:49` `PUNKT_TEXT` (E-L4, non corrigé) | prod (moteur) | compte 2 / SELBST |
| 14-X1 | Créer un dossier de décision depuis un écran (T8) | OUBLI | `dossierSpeichern` (`speicher.js:78`) : aucun appelant hors tests (pose n, `dossier-r6-zwei-tabs`, `dossier-c2-patchs(-n)`, `raccord-c2-patchs-js`, `raccord-zwei-tabs-c1`) | fehlt | DOSSIER |
| 14-X2 | Allumage des corrections §14 (T6) | OUBLI | `v2_audit_14_15_1219`, `v2_niveau4_1219`, `v2_nutzen_1219`, `v2audit:g7_vorpruefung_1218`, `v2audit:k1_zweiter_1218`, `fix:v2_dossier_zwei_tabs_1218`, `fix:selbst_rueckgaengig_1218`, `fix:vernetzung_rueckgaengig_1218` : dans aucun `allumage-pose-*.md` | fehlt | COORD |

---

## Synthèse

**Comptage par script** (`compter.py` : lignes de tableau dont l'Id commence par `12-`, `13-`, `14-`, colonne « Classe ») :
`155 {'OK': 42, 'MANQUE': 93, 'ERREUR': 8, 'OUBLI': 8, 'LANGUE': 4}`

| § | Comptes (script) |
|---|---|
| §12 | `{'OK': 5, 'MANQUE': 24, 'ERREUR': 5, 'OUBLI': 2}` |
| §13 | `{'MANQUE': 27, 'OK': 14, 'ERREUR': 1, 'OUBLI': 3, 'LANGUE': 1}` |
| §14 | `{'MANQUE': 42, 'OK': 23, 'OUBLI': 3, 'ERREUR': 2, 'LANGUE': 3}` |

Lecture : presque tout le §12–§14 existe **en règle de calcul** (moteurs « an » en prod) ; ce qui manque, c'est l'écran, la donnée
réelle ou l'allumage. Aucune ligne de cette tranche n'est « prod » au sens plein si elle demande un écran V2 : toutes les clés d'écran
sont absentes du relevé de prod (T2).

### Les 10 OUBLI / ERREUR les plus lourds

| # | Id | Classe | Écart | À faire | Propriétaire |
|---|---|---|---|---|---|
| 1 | 14-X1 (T8) | OUBLI | Aucun écran ne crée de dossier de décision : `dossierSpeichern` sans appelant ; le Lot E n'a rien à exécuter | monter « Entscheidung speichern / wählen » dans Vergleich ou Krise (`dossierSpeichern` puis `entscheiden` avec `relesen` G7 et la garde F50), banc Chromium deux onglets | DOSSIER |
| 2 | 12-X2 (T7) | OUBLI | `c2-audit-12-1219` `2dec4196a6` (5 ERREUR §12) hors LIVRAISON-C2, POSE-N-LISTE, POSE-N-ORDRE | l'inscrire dans POSE-N-LISTE / ORDRE, fusionner, brancher `audit12.js` dans `anschluss/signale.js` ; ajouter `v2_audit_12_1219` à l'allumage | COORD / compte 2 |
| 3 | 12-05, 12-18 | ERREUR | Le porteur d'« Indisponibilité » et de l'« Alerte grave » est la GF (`ereignisse.js:31-32`, `benachrichtigung.js:58`) ; l'escalade ne part jamais | prendre le porteur de `signalPlan.js` (einsatzleiter), GF à l'échéance (= `audit12.js signaleNachAudit12`) | compte 2 / RACCORD |
| 4 | 14-40, 14-50 (T9) | ERREUR | Projekte : `zulaessigkeit.js:38-40` suit « für alle Bereiche » ; `niveau4.js` et `20261218600000` disent manuel / plafond 2 | aligner `effektiveStufe` (Projekte = 2, changement seulement par accord explicite) dans la même pose que `b-projekte-deckel-1218` ; banc de concordance client/serveur | SELBST / B |
| 5 | 12-33 | ERREUR | L3 (`20261218520000` l. 19-20) retire la cloche quand la réponse porte sur une version dépassée | lire la version de la confirmation au serveur (ou ne pas retirer si elle est inconnue) ; banc PGlite « ancienne version → rappel gardé » | TERRAIN |
| 6 | 13-21 | ERREUR | Source périmée : la décision « attend » (`zeit/lage.js:89-94`) au lieu d'être invalidée | monter `audit13.js schluesseNachQuellen` dans `zeit/lage.js` ; fixer les durées `maxAlter` (décision métier) | RACCORD / COORD |
| 7 | 12-04 | ERREUR | « Auftrag geändert » : id `auftrag_geaendert` ≠ id serveur `sperrpause` (doublon) ; `geldAuftrag.js` sans importeur | `audit12.js serverId` ; brancher `geldAuftrag.js` dans le flux des signaux (profils Geld) | compte 2 / RACCORD |
| 8 | 12-27 | ERREUR | La notification ne dit pas ce qui a changé (`was` = ids joints, `benachrichtigung.js:69`) | `wasText` (audit12) + `aenderung` tirée des faits `planaenderung` | compte 2 / TERRAIN |
| 9 | 12-X1, 13-X1, 14-X2 (T6) | OUBLI | 21 clés de correction de la tranche dans aucun `allumage-pose-*.md` (R10, L2, L3, L1, audit_terrain, zeit, niveau4, zwei-tabs…) | les ajouter aux documents d'allumage m / n avec prérequis et ordre ; ajouter `zwilling:chat_ereignis_1219` à ETAT-CIBLE (t12) | COORD |
| 10 | 13-22 | OUBLI | Aucune détection de sources contradictoires ni attribution du rapprochement (`quellenZeit.js:13`) | détecteur dans `anschluss/quellenZeit.js` + responsable du rapprochement, conclusion suspendue | RACCORD |

Non vérifié (dit dans les lignes) : 14-35 (AUTO-MAX et les `entscheidung` de la Centrale), 14-46 (caducité du Ja si l'entwurf change),
12-19 (suppléance : fichier de paie non ouvert), 13-43 (garde `antwortGilt` dans le lecteur réel).

---

# AUDIT FINAL V2 — tranche T2 : §15 (apprentissage, Josan-Assistent) et §16 (architecture de transition)

Concept : `docs/v2-1216/concept/JOSAN-Jumeau-numerique-V2.md`, l. 1111–1183 (§15) et l. 1184–1292 (§16), lu sur
`reprise/pose-1218-n-essai`. Lecture seule, le 19.12.2026 : aucun code, aucune migration, aucune clé, aucun commit. La paie
n'a été ni ouverte ni cherchée. Les recherches `git grep` excluent `lohn*`, `AbwesenheitenView.jsx`, `src/lib/woche.js` et
`vertretungQuelle.js`.

## Références

| Quoi | Où | sha |
|---|---|---|
| **Prod** (code) | tête déployée citée par COORD ; elle contient la pose k `84201a787f` et la pose l `975579de5c` (`git merge-base --is-ancestor`) | `89ca6594d4` |
| Clés en prod | `docs/plan-1217/einstellung/read_from-prod.json` (`reprise/plan-1217`), relevé du 18.12 à 21:48 Berlin. `fix:v2_geld_sicht_1218` a été allumée ensuite (22:19Z, selon AUDIT-FINAL-V2) | — |
| Migrations en prod | `supabase/baseline/manifest-produktion.json` sur `89ca6594d4` (lu le 18.12 à 19:28Z), dernière `20261218160000` | — |
| **Pose m** | `reprise/pose-1218-m` | `e1543740a3` |
| **Pose n** (essai) | `reprise/pose-1218-n-essai` | `2dabda9b7e` |
| Branches non fusionnées, regardées une par une (diff contre l'essai) | `rouges-403` 17df74ae46, `raccord-zwei-tabs-c1` 3f245fef9b, `dossier-r6-zwei-tabs` 50213c418f, `dossier-c2-patchs` da0351a8bd, `dossier-c2-patchs-n` 00702d4079, `dossier-rouges-n` c4631e4c39, `b-projekte-deckel` 48e8da908d, `raccord-c2-patchs-js` 8c66c4ccd0, `wochenplan-gleichzeitig` b688ca6796, `fuhrpark-gleichzeitig` d195cd1653, `start-rpc` b70495d079, `c-probe-fix` 4aa7b552bd, `planspiel3-sicht-ma` 65dd1c8023, `planspiel2-signale-szene` 32efa4d44d | — |
| ÉTUDE-2 (état au 18.12 vers 16 h) | `docs/plan-1217/etude-v2/ETUDE-2-concept-878-1800.md`, `reprise/etude-v2-2-1218`, E2-216…E2-351 | `ea861c1ee8` |
| Audits du compte 1 et du compte 2 cités (pas refaits) | AUDIT-14-15 (F26), AUDIT-16 (V2, + G5, F30), AUDIT-10-1-10-2-16-5 (QUELLEN, **échelle inverse**, reclassée ci-dessous), V2-RACCORD-16-6-ausfuehrer, AUDIT-19 : tous sur la pose n ; AUDIT-RESTE-C2, F50-403-pose-n : `reprise/c2-403-c2-1219` `7d1e2cfca2` ; ZWEI-TABS-C1 : `reprise/c2-zwei-tabs-c1-1219` `bc79c01fcf` ; PRETS.md : `reprise/c2-controle-pose-n-1219` `ef7fd5e623` ; AUDIT-REVUE-1219 : `reprise/c2-audit-revue-1219` `3d5b0e770f` | — |

**États.**
- **prod** : le code est dans `89ca6594d4` et la clé y est « an ».
- **prod (AUS)** : le code est en prod, la clé est absente.
- **pose m**, **pose n** : le code est dans cette pose, clé AUS. « pose n+ » désigne une branche non fusionnée, nommée dans la ligne.
- **fehlt** : ni code ni branche.
- **· écran fehlt** : seul le moteur existe ; aucun fichier sous `ansicht/` ou `components/`, et aucun `.jsx`, ne l'appelle (vérifié par `git grep` sur `2dabda9b7e`, sans les `__tests__`).

**Classes.**
- **OK** : l'exigence est tenue.
- **OUBLI** : rien n'existe.
- **ERREUR** : le code fait ou dit autre chose que le concept.
- **MANQUE** : partiel, y compris un moteur sans écran.
- **LANGUE** : texte non allemand ou mal formé à l'écran.

---

## §15 · L'apprentissage et Josan-Assistent (l. 1111–1183)

**Corrections existantes.**

| Branche | sha | Clé | Contenu | Où |
|---|---|---|---|---|
| `reprise/c2-audit-14-15-1219` | `7f773f1b30` | `concept:v2_audit_14_15_1219` | `rahmenZeilen.js`, `variantenVerlauf.js`, `konfliktAlternative.js` | pose n seulement |
| `reprise/c2-lernen-1219` | `5923740ce6` | — | `gedaechtnis/voreinstellung.js` | pose n |
| R9 (fenêtre V2) | — | `concept:v2_assistent_1218`, `concept:v2_ergebnis_1218` | Assistent et Ergebniskontrolle | code en prod, clés absentes |

Aucune clé de ces corrections n'est « an » en prod (`read_from-prod.json`). `concept:v2_audit_14_15_1219` ne figure dans **aucun**
`docs/plan-1217/allumage-pose-*.md`.

Audits cités : AUDIT-14-15 (pose l `6a43136fc0`), E-15.2, E-15.3a, E-15.3b, E-15.3c, E-15.3d ; AUDIT-RESTE-C2 n° 35–39 (`7d1e2cfca2`).
AUDIT-REVUE-1219 l. 80-81 : `kontextBehalten` a été **refusé** (fichier épinglé) et `voreinstellung` a été **différé** à la pose n.

| Id | Exigence (ligne du concept) | Classe | Ce qui est livré (fichier:ligne, branche sha, clé) | État | Propriétaire |
|---|---|---|---|---|---|
| 15-01 | l. 1115 « rapprocher les éléments de preuve plutôt que créer plusieurs historiques indépendants » | MANQUE | `gedaechtnis/beweis.js` relie dossier, acte et résultat (moteur). Le dossier stocké R6 et ses mesures existent : migrations `20261218490000`, `20261218540100` (pose m). Mais l'écran Ergebniskontrolle ne les lit pas : `ansicht/ergebnis/beispiel.js:3-5` dit « aucun lecteur réel n'existe encore pour la chaîne hebdomadaire, les dossiers de décision ni les transports », et en données réelles chaque bloc affiche « nicht gelesen ». `beispiel.js` n'importe pas `dossier/speicher.js` (`git grep`). | prod (AUS) · écran sur copie seulement | V2 + DOSSIER |
| 15-02 | l. 1117-1124 six niveaux de preuve et leurs formulations | OK | `beweis.js:16-21` (de « Vorschlag angesehen » à « Wirtschaftliches Ergebnis ») ; affichés dans `V2Ergebniskontrolle.jsx` ① (clé `concept:v2_ergebnis_1218`) | prod (AUS) | V2 |
| 15-03 | l. 1126 exemple 75 / 39 / 8 → 28 ouvertes, 47 mesurées, aucune attribution | OK | `V2Ergebniskontrolle.jsx:4-5` (« 47 Std. besser · 28 Std. offen » sans attribution) ; `beweis.js:76` (`zugeschriebenMinuten` = l'effet estimé seulement, jamais les réponses observées) | prod (AUS) | V2 |
| 15-04 | l. 1132-1140 Q6 : +1 faux, −1 sur les paires alignées ; un tiret ≠ un zéro mesuré | OK | V2 : `wochen.js:9-10`. V1 : `hotfix:wirkung_datum_1215` AN (ÉTUDE-2 E2-229 à E2-232) | prod | V2 |
| 15-05 | l. 1144 lundi ISO avec l'année, périmètre, maillon, **définition et dénominateur** | MANQUE | La clé de semaine porte le lundi, la KW et le périmètre (`wochen.js:32-37`). La chaîne réelle n'a qu'un périmètre, « betrieb » (`wochen.js:28`). La définition et le dénominateur ne sont comparés que si l'appelant les fournit (`wochenLauf.js:67` `populationWechsel`) ; aucune source réelle ne les fournit. | prod (AUS) | V2 |
| 15-06 | l. 1144 contrôler les changements de site, de population et de méthode | MANQUE | `wochenLauf.js:67` `populationWechsel`, `wochenLauf.js:28` (version de méthode). Aucun lecteur réel de `zwilling_kette_woche` n'est branché (15-01). | prod (AUS) · écran sur copie seulement | V2 |
| 15-07 | l. 1145 jointure semaine + périmètre, paires incomplètes écartées, zéros gardés, exclusions expliquées, révisions traitées | OK | `wochen.js:43-60` (révisions), `:85` (`ausgeschlossen` avec `grund`) | prod (moteur) | V2 |
| 15-08 | l. 1146 minimum 4 sur les paires alignées, seuil 0,50, 12 semaines ; série constante → « nicht messbar » | OK | `wochen.js:10`, `:25-26` | prod (moteur) | V2 |
| 15-09 | l. 1147 retirer le signal positif ; « 4 semaines communes sur 6 · association négative · échantillon limité » | MANQUE | V2 : rendu à part (`wochen.js:171`), affiché seulement sur la copie. V1 (`WirktAuf`, en prod) ne montre aucune association négative : ÉTUDE-2 E2-242, noté « pas maintenant » (PRETS.md l. 54, `ef7fd5e623`). | prod (AUS) | V2 |
| 15-10 | l. 1147 quatre paires ne justifient aucun changement autonome de seuil | MANQUE | V2 : `autonomErlaubt: false` (`lektion.js:61`). V1 niveau 5 : garde « ≥ N paires » absente selon ÉTUDE-2 E2-243 (« pas maintenant ») ; **non revérifié ici**. | prod (moteur V2) | V2 / SELBST |
| 15-11 | l. 1148 un décalage d'une semaine est testé comme hypothèse annoncée avant le calcul, à part | OK | `wochenLauf.js:53` `versatzHypothese` (`angekuendigt` d'abord, `hauptergebnisUnveraendert`) | prod (AUS) · écran sur copie | V2 |
| 15-12 | l. 1148 relier chaque pièce à sa semaine de prestation ; garder la date de réception pour mesurer les délais | OUBLI | Aucun lecteur de LN ou de justificatifs dans `gedaechtnis/` (`git grep` sur Lieferschein, Leistungswoche, Eingang : 0). ÉTUDE-2 E2-245 « PAS FAIT », toujours vrai. | fehlt | V2 + QUELLEN |
| 15-13 | l. 1149 recalculer avec une version de méthode, suggestions à réexaminer, ancienne trace, responsable prévenu | MANQUE | `wochenLauf.js:28` (version, `zuPruefen`, signal au responsable seulement si une décision ouverte s'en sert) ; type de signal `lektion_revision` (`signale1216/signalPlan.js:380`). Rien ne tourne sur l'historique réel (15-01). | prod (AUS) · écran sur copie | V2 |
| 15-14 | l. 1149 une association seule ne justifie aucune attribution causale | OK | `beweis.js:76` ; textes « hängt zusammen mit » (V1, ÉTUDE-2 E2-248) | prod | V2 |
| 15-15 | l. 1153 dix champs de la leçon, dispersion d'une durée, non-clôturés ≠ succès | OK | `lektion.js:20`, `:33` (« nicht abgeschlossen » exclu), `:40` (p10/p90, `streuung` si ≥ 5 cas) | prod (moteur) | V2 |
| 15-16 | l. 1153 la leçon est conservée (révision, responsable) | MANQUE | Aucune table de leçons (`git grep -i lektion supabase/migrations` : 0). Les valeurs par défaut (`gedaechtnis/voreinstellung.js`, `c2-lernen` `5923740ce6`) ne sont importées nulle part (E-15.2, AUDIT-RESTE-C2 n° 35). | pose n · écran fehlt | V2 + compte 2 |
| 15-17 | l. 1155 départs de nuit par plage, type de site et transport ; contrôle de la charge ; aucun groupe témoin artificiel | MANQUE | `lektionPruefung.js:21`, `:25`, `:34` `lastKontrolle`, `:57` `nachtAbfahrtLektion`. Sans données de transport : « nicht gelesen » (en-tête l. 10). Affiché seulement sur la copie (`beispiel.js`). | prod (AUS) · écran sur copie | V2 + TERRAIN (transport) |
| 15-18 | l. 1157 seuil rejoué sur l'historique puis observé ; adoption selon les niveaux ; ancienne valeur gardée | MANQUE | `lektion.js:55-61` `schwelleAnpassen`. Aucun appelant hors `lektion.js` (`git grep`). Non relié au niveau 5. | prod (moteur) · écran fehlt | V2 / SELBST |
| 15-19 | l. 1161-1168 six demandes reconnues, avec le calcul attendu nommé | OK | `gedaechtnis/assistent.js:19-26` `FRAGETYPEN` | prod (AUS) | RACCORD |
| 15-20 | l. 1163-1168 chaque type reçoit son calcul (engagements concurrents, même population, options qui expirent, retrait du conducteur, suite d'une décision) | MANQUE | `anschluss/assistent.js:61-66` : seuls `investition` et « einstellen » ont un calcul propre. Les cinq autres types retombent sur la réponse de la semaine (`:67-80`). E-15.3b, toujours ouvert sur la pose n. | prod (AUS) | RACCORD |
| 15-21 | l. 1163 « coût connu et validité de l'option » | OUBLI | Aucun coût ni validité d'option dans la réponse. Seul « Kosten nicht gemessen » apparaît, pour le type investissement (`anschluss/assistent.js:65`). Dépend des prix (décision Chefin, LISTE-RESTE §H). | fehlt | RACCORD + décision Chefin |
| 15-22 | l. 1168 « Que s'est-il passé après ma décision ? » → exécution, résultat, incertitude, suites | MANQUE | `gedaechtnis/assistent.js:82` `nachEntscheidungAntworten` : aucun appelant (`git grep`). Le dossier stocké existe pourtant dans la pose m (`dossier/speicher.js` `dossierLesen`). | pose m (support) · écran fehlt | RACCORD + DOSSIER |
| 15-23 | l. 1170 afficher la date, le périmètre, la source, le calcul, les données manquantes et l'action proposée | MANQUE | Le cadre est calculé (`anschluss/assistent.js:70-74`, `rahmen`), mais `AssistentFrage.jsx` ne le montre pas (0 occurrence de « rahmen »). Le correctif `gedaechtnis/rahmenZeilen.js` `mitRahmen` (`c2-audit-14-15` `7f773f1b30`) n'a aucun appelant. E-15.3a. | prod (AUS) ; correctif pose n · écran fehlt | RACCORD |
| 15-24 | l. 1170 le moteur produit les chiffres ; l'assistant prépare un exercice | MANQUE | Seuls les chiffres de source « motor » sont gardés (`gedaechtnis/assistent.js:51`). Le lien vers un exercice sur copie (`ZIEL_UEBUNG`) n'existe que pour « einstellen » avec l'intention « uebung » (`anschluss/assistent.js:89`), pas pour les cinq autres types. | prod (AUS) | RACCORD |
| 15-25 | l. 1172 question, exercice et application sont trois intentions distinctes | OK | `gedaechtnis/assistent.js:31-36` ; utilisé par `anschluss/assistent.js:38`, `:76` | prod (AUS) | RACCORD |
| 15-26 | l. 1172 avant tout geste réel, le même circuit d'autorisation que dans l'écran métier | ERREUR | L'en-tête de `anschluss/assistent.js:8-9` dit qu'une demande d'action reçoit `anwendungPruefen`. Elle ne l'est jamais : la seule occurrence est ce commentaire (`git grep`). La réponse dit toujours « Ausführen kann ich das nicht » (`:76`), donc aucun geste ne part. `anwendungPruefen` utiliserait d'ailleurs `gesteZulaessig` (V2), et non le circuit réel de la Vernetzung (ÉTUDE-2 E2-270). | prod (AUS) | RACCORD |
| 15-27 | l. 1172 l'assistant ne crée ni disponibilité, ni qualification, ni prix absent | OK | `gedaechtnis/assistent.js:51-52` ; `anschluss/assistent.js:39` (« solange ist kein Verdikt „bereit“ ») | prod (AUS) | RACCORD |
| 15-28 | l. 1172 une nouvelle question ne garde le contexte que pour les objets encore autorisés | MANQUE (orig. OUBLI, E-15.3c) | `gedaechtnis/assistent.js:74` `kontextBehalten` : aucun appelant. Le correctif a été **refusé** (fichier épinglé, AUDIT-REVUE-1219 l. 80). | prod (moteur) · écran fehlt | COORD (épingle) |
| 15-29 | l. 1176 « déficit estimé de 53 journées-personnes par fonction », six postes contrôlés par bloc | MANQUE | `gedaechtnis/einstellen.js:40-53` attend `welt.deckung`. L'hôte de l'Assistent ne le fournit jamais : 0 occurrence de « deckung » transmise dans `src/lib/assistent` ou `src/modules/assistent`. En données réelles, la réponse dit donc toujours « Deckung je Funktion (Personentage) nicht gelesen » (`einstellen.js:42`) et jamais le déficit. | prod (AUS) | RACCORD |
| 15-30 | l. 1178 le bouton ouvre le contrôle commun **avec la semaine sélectionnée** | MANQUE | `einstellen.js:24` `ZIEL_GEMEINSAM = { view: "plan", anker: "v2.dossier.172" }` : aucune semaine transmise | prod (AUS) | RACCORD |
| 15-31 | l. 1178 dates et fonctions qui justifient chaque renfort, hypothèses de disponibilité, solutions déjà testées | OK | `einstellen.js:58` (« Begründet Verstärkung: Tag · Baustelle · fehlt … »), `:59` (« Annahme: … »), `:60` (« Schon geprüft (Kopie) ») | prod (AUS) | RACCORD |
| 15-32 | l. 1178 la conclusion sur un besoin durable reste ouverte **seulement** si les semaines suivantes sont illisibles | MANQUE | `anschluss/assistent.js:88` passe `folgewochen: null` : la conclusion reste toujours ouverte, même quand les semaines suivantes sont lues. E-15.3d. | prod (AUS) | RACCORD |

---

## §16 · L'architecture de transition (l. 1184–1292)

**Corrections existantes.**

| Branche | sha | Clé | Contenu | Où |
|---|---|---|---|---|
| AUDIT-16 B1/B2 | — | `concept:v2_audit16_1218` | `anschluss/audit16.js` | pose m ; aucun document d'allumage |
| G5 | — | `concept:v2_vertraege_echt_1218` | `anschluss/vertragEcht.js` | pose n ; `allumage-pose-n.md` § 4 |
| F30 compte 2 | `cc7122dbab` (selon `allumage-pose-n.md` l. 20) | `concept:v2_ressource_rueckkehr_1219` | `ressourcen/rueckkehr.js` | pose n |
| R6 (DOSSIER) | — | `concept:v2_dossier_1218` | `dossier/speicher.js`, migration `20261218490000` | pose m |
| Lot E | — | `concept:v2_ausfuehrung_1218` | `ansicht/ausfuehrung/V2Ausfuehrung.jsx` | pose m |
| G3 | — | `v2audit:g3_messung_1218` | mesures du dossier | pose m |
| G7 | — | `v2audit:g7_vorpruefung_1218` | relecture avant décision | pose n |
| PERF-LAUF | — | `perf:lauf_worker_1218` | `anschluss/laufHintergrund.js` | pose m ; aucun document d'allumage |
| Raccord 19 du compte 2 | `9c68d4e0bc` (`c2-raccords-c1-1219`) | `concept:v2_neuberechnen_1219` | — | **nulle part** : `neuBewertungMerken` 0 dans la pose n |
| Deux onglets | voir 16-50 | `fix:v2_dossier_zwei_tabs_1218` et autres | — | pose n+ |

**16.5 (fenêtre QUELLEN).** `fix:v2_geld_sicht_1218` (`reprise/fix-geld-sicht-1218` `9d602cf4fd`) est la seule correction
d'audit en prod et allumée. AUDIT-10-1-10-2-16-5 emploie l'**échelle inverse** (OUBLI ↔ MANQUE) : ses verdicts sont reclassés
ci-dessous, avec la classe d'origine entre parenthèses.

Audits cités : AUDIT-16, V2-RACCORD-16-6-ausfuehrer, ZWEI-TABS-C1 (`bc79c01fcf`), PRETS.md C2-ARCHI et C2-RUECKWEG (`ef7fd5e623`).

| Id | Exigence (ligne du concept) | Classe | Ce qui est livré (fichier:ligne, branche sha, clé) | État | Propriétaire |
|---|---|---|---|---|---|
| 16-01 | l. 1186 responsabilités, choix du stockage et du calcul ouverts | OK | Choix tranché et écrit : calcul dans le navigateur, avec Worker (16-22) ; dossier stocké dans l'ordre de la Vernetzung (LISTE-RESTE-V2 §H « tranché ») | — | COORD |
| 16-02 | l. 1191-1193 modules et événements → lecture datée et provenance | OK | `anschluss/lesen.js`, `quellen.js` (« gelesen » / « nicht gelesen », version par source) ; `concept:v2_echte_daten_1217` absente en prod | prod (AUS) | RACCORD |
| 16-03 | l. 1195 objets et relations temporelles ← file commune et historique | MANQUE | Aucune lecture de `zwilling_fakten` ni de `lib/verlauf` dans `src/modules/v2` : seulement des commentaires (`anschluss/l1.js:6`, `propagation/audit1218.js:8,23`) ; `lib/verlauf` : 0 | fehlt (branchement) | TERRAIN (L1) |
| 16-04 | l. 1197-1201 état constaté et variantes isolées | OK | `anschluss/echt.js` (`lauf`, un calcul par version) ; `zeit/vertraege.js:20-24` (une copie n'écrit pas) | prod (AUS) | V2 |
| 16-05 | l. 1203 mêmes règles métier (pas de copie divergente) | OK | Règles injectées ; banc d'égalité `ressourcen/__tests__/zuteilung-gleich-1218.test.js` (pose m ; il ferme l'OUBLI d'AUDIT-16) et banc des constantes de `tore.js` | pose m | V2 |
| 16-06 | l. 1205-1207 faisabilité → **dossier et choix sous autorisation** → opérations métier existantes | MANQUE | Le dossier stocké et sa porte unique existent : `dossier/speicher.js:8-12` (le choix passe par `stufeHandeln` de la Vernetzung, clé d'ordre `v2dossier:<id>:<option>`), migration `20261218490000`. Mais **aucun écran ne crée ni ne décide un dossier** : `dossierSpeichern`, `entscheiden` et `vorpruefen` n'ont aucun appelant sur la pose n ni sur les branches non fusionnées (`git grep`). ZWEI-TABS-C1 le confirme : « aucun écran de la pose m n'appelle `entscheiden` ». `V2Ausfuehrung.jsx:20` ne fait que lire. | pose m · écran fehlt | DOSSIER + RACCORD |
| 16-07 | l. 1209 relecture et mesure du résultat | MANQUE | Mesure sur le dossier : `V2Ausfuehrung.jsx:20` `messungErfassen` (clé `v2audit:g3_messung_1218`, pose m). Ergebniskontrolle lit la copie seulement (15-01). | pose m | DOSSIER + V2 |
| 16-08 | l. 1216 état daté et explicite des lecteurs, réponse absente comprise | OK | `anschluss/lesen.js` (« nicht gelesen », jamais un vide) ; pour `zwilling_fakten`, voir 16-03 | prod (AUS) | RACCORD |
| 16-09 | l. 1217 / l. 1233 identité stable du besoin, volume ferme, période, validité, nature de la source ; engagement avec projet, poste, échéance, priorité, état commercial | MANQUE | `anschluss/vertragEcht.js` (G5, pose n) : `nachfrage`, `prioritaet`, `kommerziell`, `projekt`, `frist` et `volumen` sont « nicht erfasst » sur chaque engagement réel (AUDIT-16, suite G5). `projekte` et `projektierung` ne sont pas lus (`git grep projektierung` dans `anschluss/` : 0). | pose n | V2 + QUELLEN |
| 16-10 | l. 1218 affectation globale des candidats admissibles, avec motifs d'exclusion | OK | `personal/motor.js` ; données réelles via `anschluss/echt.js` | prod (AUS) | V2 |
| 16-11 | l. 1219 / l. 1234 / l. 1270 capacités par intervalle **et disponibilité après restitution / date de réemploi** | MANQUE | Ressources réelles par Schicht : `anschluss/gesamtEcht.js:1-14` (lot 4f). Remise en service : `anschluss/audit16.js` `slotBelegung` (pose m) et `ressourcen/rueckkehr.js` `rueckkehrErkennen` / `mitRueckkehr` (pose n), mais **aucun appelant** hors de leur fichier (`git grep`). `allumage-pose-n.md` l. 39 : « aucun écran ne l'importe encore ». | pose n · écran fehlt | V2 + TERRAIN |
| 16-12 | l. 1220 référence commune, contrefactuel, comparaison nette, recherche par objectif | OK | `zeit/vertraege.js` `gleicheBasis`, `ziel/suche.js`, `ziel/varianten.js` ; écran Vergleich | prod (AUS) | V2 |
| 16-13 | l. 1221 populations mesurées, échéances, dédoublonnage des unités exposées | OK | `l0/messung.js`, `zeit/ketteWoche.js`, `gedaechtnis/nachspielen.js` (AUDIT-16 « Couvert ») | prod (AUS) | V2 |
| 16-14 | l. 1222 plan de gestes ordonnés et suivi du résultat, **sans dupliquer les exécuteurs** | MANQUE | L'exécuteur unique est la Vernetzung (`src/lib/vernetzung/ausfuehren.js`, `vernetzung:ausfuehrer_1217` « an » en prod). `V2Ausfuehrung.jsx:19` n'utilise que `jaSagen`, `neinSagen` et `rueckgaengigMachen`. Le moteur V2 `ausfuehrung/ausfuehren.js` reste dans le code **sans appelant** : aucun import hors de son dossier, seul un banc l'exécute (16-38). Le plan de gestes V2 n'atteint jamais la Vernetzung (16-06). | prod (Vernetzung) ; V2 pose m · écran fehlt | DOSSIER + RACCORD |
| 16-15 | l. 1223 références entre décision, opération réalisée, quantité et preuve économique | MANQUE | `gedaechtnis/wirtschaft.js` (moteur, aucune facture lue) ; le lien dossier ↔ ordre existe (`zwilling_entscheidung_entscheiden(…, p_auftrag_id)`, migration `20261218490000`) ; aucun lien avec la Statistik ni le LN | pose m (lien) | DOSSIER + QUELLEN |
| 16-16 | l. 1227 pas de migration automatique ; réutiliser les attributs natifs | OK | `zeit/vertraege.js` en mémoire. Les tables R6 (`20261218490000` et suivantes) résultent d'une décision explicite (§H), pas d'une migration automatique des contrats. | — | V2 |
| 16-17 | l. 1231-1238 champs indispensables des huit ensembles, contrôlés sur les vrais objets | MANQUE | Champs complets au moteur : `anschluss/audit16.js` `vertragPruefen` (B1, pose m, `concept:v2_audit16_1218`). Sur les vrais appelants, seuls Fait et Engagement passent par le contrat (`vertragEcht.js` dans `lage.js:15`, pose n) ; Relation, Créneau, Scénario, Décision et Mesure n'y passent jamais (AUDIT-16 « Vue d'ensemble 16.3 »). | pose m / pose n | V2 |
| 16-18 | l. 1236 la synthèse se réconcilie avec le détail (coûts compris) | OK | `ansicht/vergleich.js` `abgleich` (G5, `concept:v2_vertraege_echt_1218`) | pose n | V2 |
| 16-19 | l. 1237 une opération reçue deux fois ne produit pas deux effets | OK | `zwilling_auftraege.schluessel` est `not null unique` (`20261217120400:22`, RELECTURE-C1-POSE-M l. 49) ; clé déterministe `v2dossier:` (`speicher.js`) | prod | DOSSIER |
| 16-20 | l. 1238 les nouvelles observations complètent la trace sans réécrire la prévision | OK | Mesures en insertion seule : `zwilling_entscheidung_messungen` (`20261218540100:80`) ; `messungErgaenzen` (`vertraege.js`) | pose m | DOSSIER |
| 16-21 | l. 1242 calculs locaux sur les éléments autorisés ; contrôle final par la voie métier | OK | `anschluss/echt.js` (état déjà chargé) ; porte serveur de la Vernetzung | prod (AUS) | V2 |
| 16-22 | l. 1242 les calculs volumineux ne bloquent pas la navigation | OK | `anschluss/laufHintergrund.js:2-21` (Worker, `perf:lauf_worker_1218`) ; mesure dans la fiche `perf-lauf-worker-1218.md:10-17` : plus longue tâche 893 → 0 ms (voll) et 3109 → 157 ms (gross). La clé n'est dans **aucun** `allumage-pose-*.md`. | pose m | V2 (PERF) |
| 16-23 | l. 1244 ne recalculer que les objets potentiellement modifiés | MANQUE | Réutilisation par version : oui (cache `echt.js`). Recalcul partiel : non (AUDIT-16 G2). `aenderungenErkennen` et `invalidierung` ne servent qu'à l'affichage (`anschluss/seitSimulation.js:10`). | pose m (partiel) | V2 |
| 16-24 | l. 1245 élargir aux sites qui partagent une ressource ; un filtre d'écran ne masque pas un conflit | OK | `anschluss/lage.js:9-10` (calcul sur la semaine entière, filtre après coup) | prod (AUS) | V2 |
| 16-25 | l. 1246 ignorer le résultat tardif ; identifiant de calcul et version de la base | OK | `anschluss/rechnen.js` (`neueAnfrage`, `rechnungsId`) ; `lage.js` `kopf.basis` (AUDIT-16) | prod (AUS) | V2 |
| 16-26 | l. 1247 interruption, progression, réponse partielle qualifiée | OK | `anschluss/Fortschritt.jsx` (« n von m », « Abbrechen », « Teilergebnis ») | prod (AUS) | V2 |
| 16-27 | l. 1248 médiane et p95 sur un jeu représentatif ; < 300 ms local ; premier résultat < 5 s sur le petit exercice du ch. 09 | MANQUE | Mesures Node (`MESSUNG-16-4`) et Chromium CPU ×1/×4 (fiche perf l. 10-17) : premier résultat gross 2,7 s. **Aucune mesure sur téléphone** ; le petit exercice du ch. 09 n'est pas nommé comme jeu de mesure. | pose m | V2 (PERF) |
| 16-28 | l. 1252 ressource engagée sur un site invisible → « indisponible sur ce créneau », sans site ni personne | MANQUE (orig. MANQUE, échelle inverse) | `propagation/sichtbarkeit.js:56-71` sait le faire, mais aucun écran ne l'appelle. L'app n'a **aucun périmètre par chantier** : `anschluss/sicht.js` filtre par domaine (AUDIT-10-1-10-2-16-5 n° 9 ; décision H attendue). | prod (moteur) · écran fehlt | QUELLEN + décision |
| 16-29 | l. 1252 « à vérifier » si aucun service autorisé ne peut vérifier le conflit | MANQUE | `sichtbarkeit.js:69` (`zu_bestaetigen`), sans appelant à l'écran | prod (moteur) · écran fehlt | QUELLEN |
| 16-30 | l. 1254 scénarios, comparaisons, exports, assistant, historique et notifications : même périmètre | MANQUE (orig. OUBLI, échelle inverse) | Écrans, Meine Signale et Josan : porte `anschluss/sicht.js` (prod, AUS). `fuerKanal` n'a aucun appelant hors `sichtbarkeit.js` (`git grep`). Historique (`ansicht/ergebnis`) : ne passe pas par `sicht.js`. | prod (AUS) partiel | QUELLEN |
| 16-31 | l. 1254 vérifier l'habilitation au chargement, à la relecture du dossier et à l'exécution | MANQUE | Chargement : `sicht.js`. Exécution : `ausfuehrung/tore.js:70` et porte serveur de la Vernetzung. Relecture du dossier stocké : droits de `zwilling_entscheidungen_lesen` (`20261218490000:210`) **non relus ici** (non vérifié) ; garde bureau F50 dans `dossier-c2-patchs-n-1218` `00702d4079` (pose n+). | pose m / pose n+ | DOSSIER + QUELLEN |
| 16-32 | l. 1254 la fin d'une suppléance s'applique aux liens enregistrés | MANQUE (orig. MANQUE (preuve)) | `warum/adresse.js:35` réévalue au moment d'ouvrir ; `autonomie/zulaessigkeit.js:128` (`delegationBis`) ; banc `recette/__tests__/r30-relais-1218.test.js:60` (pose m) teste `leseZugriff` sur une suppléance expirée. Aucun banc ne couvre un lien enregistré vers un dossier stocké. | pose m | QUELLEN |
| 16-33 | l. 1256 analyse économique sur agrégats autorisés ; un écart portant sur une seule personne ne révèle ni paie ni motif | MANQUE | `fix:v2_geld_sicht_1218` : aucun montant hors `GELD_PROFILE`, à toute profondeur (`sicht.js:31-34`) — prod, allumée. `aggregat` (≥ 3 éléments) n'est appelé que par `propagation/geldAuftrag.js`, qu'aucun fichier n'importe. | prod (en partie) | QUELLEN |
| 16-34 | l. 1250 audit (journal des lectures) | MANQUE | `sichtbarkeit.js` `auditEintrag` : jamais appelé ni écrit (`git grep`) | prod (moteur) · écran fehlt | QUELLEN |
| 16-35 | l. 1260 règles dans leurs modules, adaptateurs de lecture, calculs purs sur données fictives | OK | `anschluss/werkzeugTor.js` ; bancs de pureté ; mondes inventés | prod | V2 |
| 16-36 | l. 1260 comparer V1 et V2 en parallèle, sans écriture, sur la même population | OK | `anschluss/echt.js` `v1Machbarkeit` ; `lage.js` `v1` ; banc `anschluss/__tests__/parallel-1218.test.js` (v2-g3-parallel, pose n) | prod (AUS) / pose n | V2 |
| 16-37 | l. 1262 interrupteurs identifiés, désactivation vérifiée ; AUS = l'app identique à l'octet | OK | `zeit/__tests__/zeit.test.js:322` (liste fermée `V2_HOSTS`) ; `src/modules/v2/__tests__/rueckweg-16-6-1219.test.js` ① (inventaire clé → fiche → banc AUS, pose n) | pose n | V2 + compte 2 |
| 16-38 | l. 1262 une désactivation retire les propositions et empêche les départs, sans annuler ni effacer ce qui est lancé ; **les dossiers ouverts restent repris** | ERREUR | Le banc ② de `rueckweg-16-6-1219.test.js` prouve la règle sur `ausfuehrung/ausfuehren.js` (import l. 13), un moteur **sans appelant**, et non sur le chemin réel (dossier stocké R6 et ordre de la Vernetzung). `speicher-r6-pglite.test.js` ① teste seulement « clé AUS → 55000 ». Aucun banc ne fait AUS puis AN avec un ordre en cours ; pendant AUS, `zwilling_entscheidungen_lesen` refuse, donc les dossiers ouverts sont invisibles (les ordres restent dans « Mein Zwilling »). La preuve existe, mais sur le mauvais exécuteur. | pose n | DOSSIER + compte 2 |
| 16-39 | l. 1268 besoins et personnes → convergence de Deckung, Machbarkeit, Disposition, projets et Vergleich | MANQUE | `anschluss/lage.js:57-60` `VERBRAUCHER` : 3 consommateurs seulement (écrans V2, Mein Zwilling, Josan). Les écrans V1 calculent encore seuls, ce qui est voulu pendant la transition (AUDIT-16 G3). | prod (AUS) | V2 |
| 16-40 | l. 1269 chantier hypothétique → comparateur, étude de projet, recherche par objectif | MANQUE | `szenario/neueBaustelle.js` est importé par `ansicht/zwilling/modell.js` seulement ; l'étude de projet n'est pas branchée | prod (AUS) partiel | V2 |
| 16-41 | l. 1270 ressources → projet, logement, parc, matériel, **contrôle avant envoi du plan** | MANQUE | Lecteurs et verdicts réels : `gesamtEcht.js`. Pas de date de réemploi (16-11). Aucun contrôle V2 avant l'envoi du plan (le contrôle V1 est `concept:plan_unterkunft_1214`, AN). | prod (AUS) | V2 + TERRAIN |
| 16-42 | l. 1271 impact → Lage, **Ziele, fiches d'alerte**, vue personnelle, assistant | MANQUE | Ziele et fiches d'alerte ne figurent pas dans `VERBRAUCHER` (`lage.js:57-60`) | prod (AUS) | V2 |
| 16-43 | l. 1272 historique → *Wirkt auf*, prévisions, contrôle des seuils | MANQUE | `gedaechtnis/wochen.js` n'est importé que par `ansicht/ergebnis` (`git grep`). `WirktAuf` (V1) garde son calcul daté. | prod (AUS) | V2 |
| 16-44 | l. 1273 action et résultat : identité du dossier, geste et version, réponse métier, preuve de relecture, résultat à l'échéance → vue personnelle, Abläufe, autonomie, statistique | MANQUE | `V2Ausfuehrung.jsx` (Mein Zwilling, pose m) lit le dossier et l'état de l'ordre. Rien n'alimente Abläufe ni la Statistik. Aucun dossier ne peut être créé (16-06). | pose m | DOSSIER + MZ |
| 16-45 | l. 1275 écrans à questions propres ; une mesure commune = même population et même calcul | OK | `echt.js` (même id kern pour Lage, Wochenplan, Dossier et Vergleich) | prod (AUS) | V2 |
| 16-46 | l. 1275 chaque résultat porte sa date de référence, sa fenêtre, ses sources manquantes et l'identité de sa variante | OK | `anschluss/lage.js:21-30` `lageKopf` | prod (AUS) | V2 |
| 16-47 | l. 1275 chaque vue ne reçoit que le détail autorisé ; un filtre d'affichage ne libère rien | OK | `anschluss/sicht.js` ; `lage.js:9-10` | prod (AUS) | QUELLEN + V2 |
| 16-48 | l. 1279-1285 tableau 16.8 : invalidation minimale et nouvel accord | MANQUE | `anschluss/neuberechnen.js` `ZEILEN_168`, affiché en comptes par `anschluss/SeitSimulation.jsx` (pose m, clé `concept:v2_warum_1218`). `freigabePruefen` (`neuberechnen.js:211`) n'a aucun appelant. `vorpruefen` (`speicher.js:211`, G7) n'est appelé que par `entscheiden` (`speicher.js:103`), qui n'a lui-même aucun appelant. Le raccord 19 (`concept:v2_neuberechnen_1219`) n'est pas dans la pose n. | pose m (affichage) · nouvel accord : écran fehlt | V2 + DOSSIER |
| 16-49 | l. 1279-1285 un seul moteur pour 16.8 | ERREUR | Il y en a toujours deux : `zeit/vertraege.js:120` `neuBewerten` (cases `zeit_oder_quali`…) et `anschluss/neuberechnen.js` (`zeit_quali`…). Doublon divergent relevé par AUDIT-16 ; aucune correction. | prod / pose n | V2 |
| 16-50 | l. 1287 essai de concurrence : deux copies de même version ; la première réservation réelle en recette fait foi | MANQUE | Wochenplan : `recette/__tests__/r7-staging-szenarien-pglite.test.js` (PGlite, pose m). Deux onglets : ZWEI-TABS-C1 (`bc79c01fcf`) a confirmé trois pertes muettes. Leurs correctifs sont dans des branches non fusionnées : `dossier-r6-zwei-tabs` `50213c418f` (`20261218590000`), `raccord-zwei-tabs-c1` `3f245fef9b` (`20261218580000`, `20261218581000`), `fuhrpark-gleichzeitig` `d195cd1653`, `wochenplan-gleichzeitig` `b688ca6796`. L'essai sur la vraie recette (staging) n'est **pas vérifié**. | pose m + pose n+ | RACCORD, DOSSIER, TERRAIN, ROUGES |
| 16-51 | l. 1287 un identifiant de requête protège contre la répétition du même geste | OK | `schluessel` unique (16-19) ; R18 dans le banc r7 | prod | DOSSIER |
| 16-52 | l. 1287 exclusivité de la ressource pour **deux demandes différentes** (lit, véhicule, article) | OUBLI | Aucune contrainte d'exclusion dans les migrations (`git grep -i "exclude using"` : 0) et aucun banc de deux réservations concurrentes sur une même ressource. AUDIT-16 G6 n'a jamais été lancé. | fehlt | TERRAIN + DOSSIER |

### Constats transversaux de la tranche (non comptés dans les tableaux)

- **Clés d'audit en prod.** `read_from-prod.json` ne contient que les 11 clés moteur `concept:v2_*_1216`, plus
  `vernetzung:ausfuehrer_1217`. Toutes les clés de §15 et §16 sont **absentes** (AUS) :
  - écrans et calcul réel : `concept:v2_assistent_1218`, `concept:v2_ergebnis_1218`, `concept:v2_echte_daten_1217` ;
  - corrections d'audit : `concept:v2_audit_14_15_1219`, `concept:v2_audit16_1218`, `concept:v2_vertraege_echt_1218`,
    `concept:v2_ressource_rueckkehr_1219` ;
  - dossier stocké : `concept:v2_dossier_1218`, `concept:v2_ausfuehrung_1218`, `v2audit:g3_*`, `v2audit:g7_*` ;
  - performance : `perf:lauf_worker_1218`.

  Seule exception : `fix:v2_geld_sicht_1218`.
- **Allumage.** Clés absentes des quatre `docs/plan-1217/allumage-pose-{l,l-reste,m,n}.md` (`git grep` sur `reprise/plan-1217`) :
  `concept:v2_audit_14_15_1219`, `concept:v2_audit16_1218`, `perf:lauf_worker_1218`, `v2audit:g7_vorpruefung_1218`,
  `concept:v2_neuberechnen_1219` → **OUBLI** (propriétaire COORD).
  - `concept:v2_assistent_1218` n'apparaît que dans `allumage-pose-l-reste.md`.
  - `concept:v2_ergebnis_1218` apparaît dans `allumage-pose-l-reste.md` et `allumage-pose-n.md`.
- **Registre de livraison.** `docs/v2-1216/REGISTRE-LIVRAISON.md` (pose n) a été généré contre la pose l `975579de5c`, contenue
  dans la prod `89ca6594d4` : la référence est cohérente. En revanche, son read_from date du 18.12 à 15:40, avant
  `fix:v2_geld_sicht_1218`. La colonne « Tests » vaut « Lauf nicht gelesen », et les lignes 16.1, 16.2, 16.3 et 16.5 ont
  « Stand » = « — » (registre l. 161-165). Il faut le régénérer après la pose n (`node scripts/v2-registre/registre.mjs`).
- **LANGUE (hors de ma portée, §14, rappel).** Les textes E-L1 à E-L4 d'AUDIT-14-15 sont toujours dans la pose n :
  - `ausfuehrung/ausfuehren.js:72` « Keine Tür des Moduls » ;
  - `ausfuehrung/tore.js:104` « Kein bestehender Autopilot-Geste » ;
  - `ausfuehrung/tore.js:129` « den bestehenden Geste » ;
  - `autonomie/zulaessigkeit.js:49` « Geste und eigene Schutzregel ».

  Les patchs du compte 2 (`c2-langue-patches-1219` `d032535807`, 02 et 03) ne sont pas fusionnés. Aucun texte en « h » ni en
  français n'a été trouvé dans les fichiers de §15 et §16 lus (`einstellen.js`, `lektion.js`, `beweis.js`,
  `anschluss/assistent.js`).

---

## Synthèse

Compté par script (`python3`) sur les lignes des deux tableaux ; une ligne compte sous la première classe de sa cellule :

| | OK | OUBLI | ERREUR | MANQUE | LANGUE | Total |
|---|---:|---:|---:|---:|---:|---:|
| §15 | 12 | 2 | 1 | 17 | 0 | 32 |
| §16 | 24 | 1 | 2 | 25 | 0 | 52 |
| **Total** | 36 | 3 | 3 | 42 | 0 | 84 |

Hors tableau : 1 OUBLI transversal (clés absentes des documents d'allumage, COORD) ; 4 LANGUE de §14 rappelées, non comptées.

### Les 10 OUBLI / ERREUR / MANQUE les plus lourds, avec ce qu'il faut faire

1. **16-06 / 16-14 / 16-44 — Aucun écran ne crée ni ne décide un dossier de décision** : `dossierSpeichern`, `entscheiden` et
   `vorpruefen` n'ont aucun appelant ; l'écran d'exécution ne lit qu'un dossier qui ne peut pas exister. À faire (DOSSIER +
   RACCORD) : monter la création et le choix (avec la relecture G7 et la garde F50) depuis le Dossier ou le Vergleich, avec la
   `handeln` de la Vernetzung.
2. **16-38 — La réversibilité 16.6 est prouvée sur le mauvais exécuteur** (`ausfuehren.js`, sans appelant). À faire (DOSSIER) :
   un banc PGlite sur le chemin réel (ordre en `einspruch_frist`, clé AUS puis AN, dossier relu et repris) ; décider si les
   dossiers restent lisibles quand la clé est AUS.
3. **16-52 — L'exclusivité d'une ressource entre deux demandes différentes n'est ni garantie ni testée.** À faire (TERRAIN +
   DOSSIER) : lot G6, une contrainte ou un verrou par lit, véhicule et article, avec son banc PGlite puis staging.
4. **15-23 — Le cadre de réponse de Josan (date, périmètre, source, calcul, données manquantes, action) n'est jamais
   affiché.** À faire (RACCORD) : envelopper les deux `return` de `anschluss/assistent.js` avec `mitRahmen` (`rahmenZeilen.js`)
   et l'allumer.
5. **15-29 / 15-32 — La réponse « Personal einstellen? » ne montre jamais le déficit ni la conclusion durable.** `welt.deckung`
   n'est jamais fourni, et `folgewochen: null` est écrit en dur. À faire (RACCORD) : passer la Deckung par fonction et le
   nombre de semaines suivantes lues.
6. **15-20 / 15-22 — Cinq des six questions de 15.3 n'ont pas leur calcul**, dont « Que s'est-il passé après ma décision ? »
   alors que le dossier stocké existe. À faire (RACCORD) : brancher `nachEntscheidungAntworten` sur `dossierLesen`, puis
   Krise (options qui expirent), `resilienz/mobilitaet` (conducteur) et `neueBaustelle` (chantier).
7. **15-01 / 15-13 / 16-07 — L'apprentissage ne tourne que sur des données inventées** : Ergebniskontrolle n'a aucun lecteur
   réel (chaîne hebdomadaire, dossiers, mesures). À faire (V2) : lire `zwilling_kette_woche` dans `wochenLauf`, et les
   dossiers et mesures stockés dans le bloc ①.
8. **16-11 / 16-41 — La disponibilité après restitution n'est utilisée nulle part** (`rueckkehr.js`, `slotBelegung` sans
   appelant). À faire (V2 + TERRAIN) : brancher `rueckkehrErkennen` / `mitRueckkehr` dans `echt.js`, et le `nachlauf` dans la
   recherche commune.
9. **16-49 — Deux moteurs 16.8 divergents** (`vertraege.js#neuBewerten` et `neuberechnen.js`). À faire (V2) : supprimer
   `neuBewerten` ou le faire déléguer ; puis brancher `freigabePruefen` sur le dossier ouvert (16-48).
10. **15-26 — Josan annonce un contrôle d'autorisation qu'il ne fait pas** (`anwendungPruefen` cité dans l'en-tête, jamais
    appelé). À faire (RACCORD) : soit l'appeler avec le circuit de la Vernetzung pour dire ce qui serait permis, soit corriger
    l'en-tête.

Hors tableau, à faire par COORD : inscrire `concept:v2_audit_14_15_1219`, `concept:v2_audit16_1218`, `perf:lauf_worker_1218`
et `v2audit:g7_vorpruefung_1218` dans un document d'allumage ; décider du sort de `kontextBehalten` (15-28, épingle) et du
périmètre par chantier (16-28).
