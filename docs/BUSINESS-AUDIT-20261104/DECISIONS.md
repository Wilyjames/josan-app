# DECISIONS — prises seul, règle du §2 appliquée

| # | Heure | Décision | Règle / raison |
|---|---|---|---|
| 1 | 02:20 | BASE = `zug5` et non `ext/train-r364` (prompt §1 périmé : r364 date du 30.10 ; la production est c13c34fc9 depuis 01:23). | §2 « Choix de la branche de base » : le commit en ligne est connu par le témoin de déploiement de la coordination ; zug5 = en ligne + lots serveur déjà prêts. |
| 2 | 02:20 | Le train 5 (migrations serveur) part sur STAGING seulement cette nuit ; la production attend le réveil (MISE-EN-PRODUCTION.md). | §2 dernière ligne « production : jamais pendant la nuit » (consigne la plus récente du propriétaire, elle prime sur « déploie quand c'est vert »). |
| 3 | 02:20 | Comptes : les 30 comptes de campagne (15 rôles + M01–M15) remplacent `JOSAN_STAGING_KONTEN`. | §4 : secret de comptes disponible sous un autre nom ; jamais imprimé. |
| 4 | 02:20 | Les 10 vieux projets SIM-A/B/C de staging sont archivés à l'écran avant tout jeu (décision du propriétaire, 02:15). La semaine métier de l'audit se joue en données `AUDIT-` (§5.2) ; le monde SIM KW46 de la Schulung reste celui de la formation. | Décision propriétaire + §5.2. |
| 5 | 02:20 | Production : migrations 171300 (interrupteur Dokumente), 180290 (interrupteur S1 EIN) et 180395 (idle timeout, proposition) ne sont pas appliquées sans observation staging. | Prudence §2 migrations ; décisions antérieures de la coordination. |
| 6 | 02:40 | **Le propriétaire révoque la règle « jamais la prod la nuit »** (message du 04.11 ~02:40 : « publier également en prod dès que tout est vert »). Chaque train vert (suite complète + test:db + audit-rls) part staging PUIS prod ; migrations appliquées staging puis prod ; interrupteurs (171300, 180290) et 180395 seulement après observation staging. | Consigne explicite du propriétaire, elle prime sur PROMPT §2/§8. |
| 7 | 02:55 | **Fuite de secret** : le mot de passe de campagne a été écrit en clair dans un journal local du scratchpad (jamais commité ni poussé ; caviardé ; aucune copie restante, vérifié par grep sans affichage). Harnais corrigé (2ab65fef3 : `fill`, Call log purgé, secret masqué). **Action du propriétaire au réveil : changer le mot de passe de campagne** (comptes @josan-test.invalid du staging) et la variable JOSAN_V10_KAMPAGNE_PASSWORT. | Sécurité ; on ne change pas soi-même un secret qu'on ne peut pas reposer dans l'environnement. |
| 8 | 02:55 | Semaine métier (Schulung KW 46) : jouée **à ses vraies dates** (09.11–17.11 puis 01.12), recommandation de la préparation — le serveur suit l'horloge réelle (9 points de casse H1–H9 si on avance l'horloge du client). Cette nuit : lot L0 seulement (archivage des restes SIM à l'écran + création du monde) ; l'audit de la nuit joue ses gestes en données AUDIT- aux dates réelles. | §2 « exigence floue » → le code fait foi (horloge serveur). |
| 9 | 02:55 | Lien comptes m01–m11 ↔ nouvelles fiches : l'écran ne sait pas relier un compte existant à une autre fiche (invitation 409). Décision : **constat S2 de l'audit** (écran manquant « Konto umhängen » pour l'Administrator) à corriger en phase 6 par un écran, pas par une écriture en base. | « Tout à l'écran » (propriétaire) + §7.7 écran manquant exigé par le jeu. |
| 10 | 02:55 | Archivage des 10 vieux projets SIM : pas de bouton « Archivieren » ; « Löschen » définitif interdit → mention « ARCHIVIERT » dans le champ Anforderungen + lignes de plan au Papierkorb (30 jours, restaurable). Constat S3 : écran de projet sans archivage. | Décision propriétaire « archiver » + rien de destructif. |

## Décisions du propriétaire, 04.11.2026 ~06:10 (QCM)
- Q8 : mot de passe de campagne déjà changé.
- Q7 : OUI, REVOKE anon/authenticated sur les 11 tables relationnelles mortes (audit/vorschlag-g4a-tote-tabellen, bancs à relancer).
- Q11 : retirer schreiben.nachtrag_entscheiden à einsatzleiter (seuls Master et Chefin).
- Q12 : OUI, activer la purge staging des photos be_schluss > 6 mois (supabase/nur-staging/20261104030800).
- Q1 : chantier de rattachement (Wortlaut 45) — état actuel gardé, vorschlag-g4a-leerstand NON fusionné.
- Q2 : compter ce qui est versé (196 € pour deux contrats sur le mois).
- Q3 : jours bornes incluses — inchangé.
- Q4 : Zuschläge sur Grundlohn + Funktionszusatz — inchangé, seul le libellé de l'écran suit ; vorschlag-d16-zuschlag-basis NON fusionné.
- Q13a : seconde Freigabe Kraftstoff refusée sauf motif écrit — état actuel.
- Q13b : avertir à l'Annahme si aucun véhicule n'est planifié (sans bloquer).
- Q13c : « Chaque virement doit avoir obligatoirement son Tankbeleg » — Belegpflicht pour chaque Auszahlung.
- Q14a : signer aussi un brouillon complet — interrupteur LNW_UNTERSCHRIFT_NUR_FREIGEGEBEN reste false.
- Q14b : classique geprüft reste « à prüfen » (Wortlaut 266) — inchangé.
- Q14c : OUI, archiver les 64 racines LNW doubles et versions identiques consécutives, après sauvegarde, staging puis prod.
- Q5 : allumer l'assistant IA pour les MA (e22_12).
- Q6 : construire la liste « Meine Unterschriften » dans l'app MA.
- Q14d : laissé à la coordination → tables LN/Kraftstoff déclarées inutilisées (COMMENT OBSOLET + REVOKE client, comme Q7).
- Q12 (précisé 04.11 ~12:30) : la « Photo » est l'instantané de base de staging du 24.09 (be_schluss_photo_kopie, 205 tables), pas des photos de chantier — la question initiale était mal formulée. Propriétaire, après explication : « garde la purge ». Cron mensuel staging conservé ; première suppression possible 03.04.2027.
- Rattrapage AUD-BACK-G6-003 (attribution des lignes de plan) — propriétaire 04.11 ~12:35 : « lance et corrige tout ». Vérifié avant : mois 2026-09 (7) et 2026-10 (31), aucun mois clôturé (monatsabschluesse vide pour ces mois) ; attribution par kv_id de la ligne. Sauvegarde public.audit_g6_nz_sicherung_20261104 (id + anciens gemeldet/abgerechnet_mitarbeiter_id, sans droit client). Exécuté staging (58 gemeldet / 20 abgerechnet) puis prod (37 / 38) ; relance à sec = 0. Retour arrière : update schicht_zeilen depuis la table de sauvegarde.

## 04.11.2026 ~18:15 — paie (train 9)
- Q4 RÉVISÉE (propriétaire : « selon les documents ») : les Zuschläge en % (ÜZ/NZ/SZ/FZ) se calculent sur le GRUNDLOHN SEUL, comme dans les 93 classeurs de Lohnnachweise (commit serene 39bb95018). Remplace la réponse Q4 du matin.
- Date d'effet de toutes les nouvelles règles de paie : 01.09.2026 (« toutes les règles c'est ab 01.09 »).
- Mois déjà payés septembre / octobre 2026 : « On corrige partout staging et prod » → corriger ces mois sur staging puis prod (pas seulement une correction sur un mois suivant). Exigence de mise en œuvre : sauvegarde avant, différence avant/après par personne et par mois produite et montrée, trace Verlauf, staging d'abord.
- 04.11.2026 ~19:30 — Octobre 2026 (déjà payé) : choix B — on rouvre octobre et on le recalcule avec les nouvelles règles ; novembre compense ce qui a déjà été versé (aucune heure AZK payée deux fois : l'AZK Aufbau d'octobre déjà versé sous l'ancienne règle est porté « bereits ausgezahlt » et retranché du versement de novembre). Préalable : correction du Brutto négatif (retenue AZK > brut du mois), banc ; tableau avant/après refait et montré avant prod.
- 04.11.2026 ~23:20 — Paie : « ok paie » du propriétaire sur le tableau v3 (prod, lecture seule : sept. −3,80 €, oct. −5 554,12 € dont 322,25 h AZK déjà payées, Ausgleich −5 389,21 € en novembre, offen 164,91 €). VMA : « 8 € comme pour le document » → 8,00 € par jour de Baustelle ≥ 8 h nettes, même mois, pour toute personne (pas de filtre par contrat dans le code ; les 4 Vollzeit sans VMA dans les documents restent une question ouverte de saisie, pas de règle).

## 05.11.2026 ~03:40 — QCM VORSCHLAG lot B (propriétaire)
- Staging 2026-08 « geschlossen » hors KV : ALIGNER sur les données (staging seulement, trace Verlauf).
- admin-accounts : redéployer AVEC vérification du jeton (staging puis prod, contrôle écran Comptes avant prod).
- Miroir Stammdaten staging : ALLUMER + RÉALIGNER (staging seulement).
- CHECK statuts : OUI, NOT VALID, seulement là où un banc prouve que l'app n'écrit que des valeurs de la liste ; staging puis prod.
- zuweisungen : BASCULER déclencheurs/droits vers schicht_zeilen (bancs, pas de double heures/cloches), puis mettre zuweisungen à l'arrêt ; staging d'abord ; aucune suppression.
- Cloches Unterkunft (Miete/Vertrag) : produites CÔTÉ SERVEUR (tâche quotidienne, sans doublon) ; staging puis prod.
- fahrzeuge.aktueller_mitarbeiter_id : REMPLI par l'app à chaque attribution (historique des périodes) ; banc + staging d'abord.
- 05.11.2026 ~03:50 — CORRECTION du propriétaire : « rien n'a été versé de l'app, nous faisons des tests, tout peut encore être réaligné ». → plus aucun mois « bereits ausgezahlt » : LN_BEREITS_AUSGEZAHLT_ALT = [] (mécanisme gardé, activable par sd.bereitsAusgezahltAlt) ; sept./oct./nov. = calcul des nouvelles règles, sans Ausgleich. Remplace le choix B du 04.11 (qui supposait octobre versé). Correctif en priorité, hors train 10.
- 05.11.2026 ~03:55 — Propriétaire : « je veux que tout soit réaligné selon et UNIQUEMENT selon les documents » (Lohnnachweise). → toute règle de paie = celle des documents ; une règle absente des documents ne s'applique pas ; VMA seulement pour les contrats qui l'ont dans les documents (Vollzeit + Werkstudent, pas Teilzeit/Geringfügig) ; preuve : rejouer les feuilles des documents dans le moteur de l'app (mêmes heures) et comparer au centime, par feuille.
- 05.11.2026 ~04:00 — « Même en production rien n'a été versé ; tout ce qui est là doit être réaligné à la vérité. » Inventaire prod (lecture seule) : aucun résultat de paie stocké (abrechnungen, exporte, monatsabschluss, ma_nachweise, nachweis_azk = 0). À réaligner sur les documents : les PARAMÈTRES (state:lohnsaetze / lohnsatz_kv_eintraege 80 / lohn_stundensaetze 499, lohnkonditionen, lohnkonfig, nachweis, lohnkosten, lohnklaerung, app:stammdaten : contrats, Funktionen, Eintritt, Soll, AZK-Saldo). Méthode : tableau prod vs documents par personne → réalignement par la voie de l'app, staging puis prod après accord.

## 05.11 — Délégation des petites questions
- Le propriétaire : « les questions comme ça tu tranches selon ton Vorschlag ».
- Eintritt : champ ajouté à la fiche Mitarbeiter, éditable, avec une entrée Verlauf (lot E2).
- Verlauf, anciennes entrées : l'e-mail en petit reste affiché (demande du 06.09, seule identité connue pour ces entrées).
- Cloche ×72 : pas d'assouplissement de la règle « résultat terminé » ; lectures en vol partagées (E5, 72 → ≤ 2).
- Heute vs Anträge : une seule fonction lnOffenFuerMa (E5).
- Document qui expire : cloche MA par tâche serveur quotidienne (pg_cron), interrupteur read_from (E6).
- Unterweisung fällig : cloche MA à J-14, J-3 et le jour J. LN zur Unterschrift : cloche à la demande, rappel à J+2 puis J+4, deux rappels au plus (E6).
- 05.11 QCM propriétaire : G6-036 app_config en liste blanche pour les MA (4 clés techniques), staging puis prod — OUI. G6-022 : 11 tables retirées de la publication Realtime (app_state_signal et role_permissions gardées), staging puis prod — OUI.
- 05.11 05:23 UTC : « ok paie » de Wilfrid (fenêtre serene-cray, message vérifié dans son transcript). La paie (32428d458 + e8e9106b2) part AVEC le lot AZK (décision B), staging puis prod.

## 05.11.2026 — Coordination K2 (session_01CJuqpoX8JHaJHyDkj4sHAG)
- ~10:50 Berlin : « Go prod » du propriétaire pour le TRAIN 13 (intégration f1739fac6 : E8 20261105070000, ancres Büro/Material de gate-sweep, banc tutoriel non bloquant). Fait : mesure à blanc E8 0/13 en prod juste avant ; E8 posée en prod ; `deploy:beide` → prod et staging = index-xBlKk5UQ.js ; manifeste régénéré (bb28eda7d) ; VALIDATE des 13 contraintes en staging puis en prod (13/13), migration 20261105080000 qui les écrit (6e8a2b7ca) — enregistrée en staging, en attente d'enregistrement en prod.
- ~10:50 Berlin : le propriétaire rappelle la délégation : « tu dois travailler de façon responsable ; prochaine fois tu tranches selon ton Vorschlag ». Appliqué à D19-G1 (serene 47326f7dd, lenteur Lohn 13,0 s → 3,6 s, montants identiques octet pour octet, 392 bancs paie verts) : Vorschlag = train 14 après le train 13, staging d'abord ; la prod reste sur « go prod » du propriétaire.
- 05.11 : quatre fenêtres synchronisées par la branche `coord/sync-fenetres` (SYNC/GO.md écrit par la coordination seule, SYNC/ETAT-<fenêtre>.md par chaque fenêtre) ; la refonte tourne sur le compte K3 (session_01UVC4SsEjXGWMNiNxyfzt4J), serene-cray et gate-sweep sur K2.
- ~11:15 Berlin : DÉLÉGATION ÉLARGIE du propriétaire à la coordination K2 : « Je t'ai demandé de travailler de façon responsable, ne me demande plus rien. Fais ce que je t'ai demandé de faire. Si ça doit aller dans le sens de ton travail, tu décides toi-même. » → la coordination tranche seule les trains (fusion, staging, prod), les migrations et leurs mesures, selon son Vorschlag, et consigne ici chaque décision. Restent intangibles (règles de la maison, pas des questions) : aucune suppression de données en prod (on archive), aucune correction de paie en SQL (seulement par les écrans de l'app), aucun droit d'accès retiré, staging toujours avant prod, mesure à blanc avant tout CHECK.
- ~11:15 : 20261105080000 (VALIDATE E8) inscrite en prod (contraintes déjà validées, aucun changement de schéma).
- ~11:15 : warueck (`bestaetigung_kv_rueckmeldungen.status` lit `daten->>'status'` alors que l'app écrit `st` → NULL partout, 39 lignes prod / 3 staging, aucun lecteur) : décidé — redéfinir sur `daten->>'st'` puis CHECK sur offen/validiert/verworfen/zurueckgenommen (seules valeurs mesurées), staging puis prod, dans un train après mesure.
- ~11:15 : E9 (serene d19ba5723 : FG-Probleme borné, inventaire G6-013) → train 14. Mesure lecture seule E9 : aucune valeur hors liste, staging et prod.
- ~11:50 Berlin : « Go train 14 » du propriétaire. TRAIN 14 EN PROD : intégration ea04c19e2 (D19-G1 serene, E9 code serene, 4 correctifs produit gate-sweep ff7670385/56f21ad2a/af7328f98/53ddac151 repris seuls avec 5 épingles de 1565b1e75, citations FAKTEN recalées par recale-un-passage) ; prod = staging = index-DWXSNm8q.js ; aucune migration. Avant : prod = index-xBlKk5UQ (train 13). Retour arrière client : redéployer 6e8a2b7ca.
- ~12:05–13:00 Berlin : TRAIN 15 sur staging (090000 4 CHECK E9, 090100 warueck status = `st`, 090200 VALIDATE). Bancs : jeux d'essai PGlite à valeurs inventées corrigés aux valeurs réelles (0598b1e1f, 9fc50185e, 7ee1b339b) — les contraintes E8/E9 ne bougent pas. La pose prod a été arrêtée par le contrôle automatique : attente du go.
- ~14:40 Berlin : TRAIN 16 sur staging (1b043f71b, index-DsGBAxNV.js) : lenteur Diagnose/Dispo (serene a0b701e82, cbddc854a, 6b9aabaa4, eb03a6ff6 + bancs ae3666779, 573f3dae6), papierLnAnlegen sans orphelin (gate-sweep bc17806d0 + 455c968e0). Revue adversariale (10 agents) sans défaut produit ; chaîne LAUF 4 au point fixe global ; écran 8/8.
- ~15:10 Berlin : décisions de la vague 1 de gate-sweep tranchées par la coordination sur délégation (SYNC/GO.md 85be3fe40). Seule réservée au propriétaire : matrice des droits (rueckgabeEntscheiden / rôle Material).
- ~15:10 Berlin : « Go prod train 15 + 16 » du propriétaire. TRAIN 15 EN PROD : mesure à sec 0, 090000 + 090100 + 090200 posées, 5/5 validées, warueck 3 offen / 36 validiert, kv_spiegel_fehler 0 ; manifeste réécrit, vergleich 0 écart (030100 seule hors prod, par décision) ; intégration 40211a70b. TRAIN 16 EN PROD : deploy:beide, prod = staging = index-DsGBAxNV.js. Repli : ea04c19e2 / index-DWXSNm8q.js.
- Train 17 en montage sur audit/train17 (3d6522918) : ancres App.jsx gate-sweep, serene (b) démo + (c) reconnexion, 4 correctifs produit gate-sweep ; revue adversariale en cours.
