# M12 — OF-2 envoi e-mail Graph (clé ln:mail_ms_1203, AUS)

> **05.12, 19:24Z — LOT 5 « emoji des composants communs » PRÊT** : `m12/lot5-emoji-gemeinsam-1205` @ **329bfd98bb** (base m3/train25-1205 @9a974c34a3). Clé client `ui:emoji_gemeinsam_1205` AUS. AUS = prod au caractère près (banc au composant, empreinte écrite sur la prod). Suite 1812 UTC puis Berlin verte (p015 sous lanceur). D70 : 140 assets, 0/0/0/0. Captures lot5-gemeinsam (180). Rapport : inbox/M3/20261205T192424Z-M12-lot5-pret.md. Relectrice NZ.

> **05.12, 15:13Z — LOT 4 « emoji Fuhrpark » PRÊT** : `m12/lot4-emoji-1205` @ **37202e723b** (base prod 8de73ed3ef, lot 3 en prod au train23). Clé client `fuhrpark:emoji_lot4_1205` AUS, aucune migration. 8 bancs épinglés adaptés (commit 18282dd059). UTC 824/824, Berlin 822/824 (2 bornes de temps, vertes seules tête et base). Captures lot4-emoji (48). Rapport : inbox/M3/20261205T151355Z-M12-lot4-emoji-pret.md. Relecteur NZ (M3 15:14Z) ; branche gelée pendant la relecture.

> **05.12, 13:05Z — LOT 3 PRÊT** : `m12/lot3-1205` @ **d75fc304b6** (base prod 2a6dfe85c4, train21 fusionné). D10 30/7 (100930), D9 (100940 + App.jsx l.4735, GO M3, réépinglé _patchStand 9cb1d056…), F5, F4. Clé `fuhrpark:glocke_lot3_1205` AUS. Bancs UTC puis Berlin, build 140 assets (= base), manifest 0, captures lot3-ui (48). Rapport : inbox/M3/20261205T130534Z-M12-lot3-pret.md. Relecteur RC. En attente M3.
Branche m12/of2-mail-1203 @ 1d1c5609f0 (rendu 1 : 3515ecb02a ; suite : a72d36e5ca) (base prod 75379f8d45 + merge M9 m9/offenbach-of1-db-1203 @ afdd16e3b4 pour lnNummer/lnNummerKern).
Spec : travail/M3/OFFENBACH-LN-MAIL-1203.md. Fiche : docs/schalter/ln-mail-ms-1203.md (gestes de pose staging → prod).

## Livré (rien déployé, rien allumé, aucune écriture staging/prod)
- Migration 20261203001200_ln_mail.sql (+ inverse supabase/rollback, jamais joué d'office) — numéro à confirmer par M3.
  Droit neuf sonder.ln_mail_senden (lnb/chefin/master). Tables absender, einstellungen (+ '*' global), einstellungen_verlauf,
  versand, versand_ln, eingang, eingang_datei, termin_lauf, uhr. RLS : lecture ln_mail_senden|vollzugriff ; réglages écrits
  par vollzugriff ET clé AN ; journal/retours par le service (RPC). Règle d'or au serveur : ln_mail_lns + ln_mail_versand_beginnen
  (22023 si un LN n'est pas freigegeben ou si le PDF n'est pas celui de la Freigabe). Idempotence : inhalt (projet|période|LN:version)
  unique, (LN, version) unique, « erneut » seulement avec motif. Cron pg_cron « ln-mail » minutes 3,13,23,33,43,53.
- Edge supabase/functions/ln-mail (index.ts + kern.js pur) : JWT + hat_recht_fuer au serveur ; actions faellig (service seul),
  vorschau, senden, erneut, testmail, eingang ; sans secrets → « E-Mail-Versand nicht eingerichtet » ; AUS → « aus ».
  Graph : brouillon → pièces une à une → send (au lieu de /sendMail seul : il faut conversationId + internetMessageId pour les retours).
  Objet = modèle + « [LN F-2026-0001] » (lnMailBetreff de M9, lnNummerKern.js, non recopié).
- Retours (Mail.Read) : conversationId connue ou [LN …] valide, pièces PDF fileAttachment seules → proposition (nom de fichier,
  numéro unique de l'objet, LN unique de l'envoi) sinon « Zuordnen ». Reprise HUMAINE : bouton « Unterschrift Bauüberwacher
  vorhanden ✓ » = dokumentAblage.rueckgabe (même chemin que l'upload) puis ln_mail_eingang_erledigen.
- Écran « LN-Versand (E-Mail) » : Bereich de Projekte & Nachträge (sous AN + droit), .plan-toolbar .seg2 :
  Absender (+Testmail, abwesend, Zuständig/Vertretung) · Empfänger (To/CC/BCC, global + projet) · Standardnachricht
  (variables, aperçu, aperçu LN réel) · Zeitplan · Verlauf (envois, retours, historique, Jetzt senden / Erneut senden).
- Badge LnVersandBadge.jsx (composant neuf, AUS = rien) — insertion dans la vue LN : à M9.
- Fichiers communs touchés (insertions minimales, prévenus) : ProjekteBereich.jsx (M11, 4 lignes modifiées, 0 ajoutée),
  src/lib/rechteKatalog.js (1 ligne, SONDERRECHTE_HINTER_SCHALTER), docs/schalter/ETAT-CIBLE.json (1 entrée). App.jsx intouché.

## Bancs (vitest ciblé)
- src/modules/projekte/lnVersand/__tests__/of2-ln-mail-pglite.test.js 11/11 (règle d'or, 42501/55000/22023/23505/23514, RLS 16 rôles, historique, retours)
- of2-ln-mail-kern.test.js 17/17 (variables, KW, Zeitplan Berlin hiver/été, Absender, Graph simulé, retours)
- of2-ln-mail-aus.test.js 4/4 (AUS = mêmes listes/références, catalogue d'hier ; badge)
- src/modules/projekte (119 fichiers, 807) + rechteKatalog (36 fichiers) + 29 bancs qui parcourent toutes les migrations + ETAT-CIBLE : verts.
- UI : 390/1280 × clair/sombre × 5 onglets : 0 débordement, 0 cible < 44 px, 0 erreur console (captures/).

## Suite M3 03.12 (commit a72d36e5ca)
- Cloches LN-Management (canal notifications existant, dispo:lnb = lnb + master, un type par cas, quelle_id ln-mail:<art>:<clé>,
  dédupliquées, retirées quand réglé) : ln_mail_fehlt (LN pas freigegeben après le Termin), ln_mail_fehler (échec ; « Erneut senden »),
  ln_mail_erinnerung (pas de retour signé après N jours ouvrés, défaut 5), ln_mail_nachholen (« Versand nachholen? »).
- Rattrapage : période du dernier Termin (manqué depuis < 1 période) rattrapée toute seule ; au-delà → « verpasst » + cloche,
  rien ne part ; « Jetzt senden » (Verlauf) → « nachgeholt ».
- Mail.Read : boîtes de la liste Absender (Testmail OK), messages APRÈS le 1er envoi de la boîte, [LN …] / conversationId connu,
  PDF ≤ 10 Mo, ≤ 10 par message, refus comptés au journal. Stocké : PDF, n° LN, date, boîte (+ ids Graph pour dédoublonner).
- LN↔projet : projet posé sur le LN par OF-1 (champ « lnProjekt » proposé à M9, en attente du nom), repli A-Nummer.
- Fiche : gestes exacts Vault (vault.create_secret … 'ln_mail_schluessel') et edge_url.
- Bancs : pglite 14/14, kern 25/25, aus 4/4.

## Revue de sécurité M3 — 8 points (commit 1d1c5609f0)
1 faellig → 403 pour un utilisateur. 2 curseur par boîte (ln_mail_postfach_stand), n'avance que jusqu'au dernier message lu
entièrement ; pagination @odata.nextLink (≤ 20 pages, graph.microsoft.com seul). 3 /sendMail SEUL (Mail.Send ; le brouillon
exigeait Mail.ReadWrite, non accordé) ; marque josan-ln-v<id> (propriété étendue filtrable) + en-tête x-josan-ln (LN:version) ;
toute reprise cherche d'abord dans Gesendete Elemente (trouvé = gesendet ; recherche impossible = rien ne part), même boîte ;
ids relus ensuite (ln_mail_versand_ids_setzen). Au-delà de 2,9 Mo base64 : parties « (Teil k/n) » marquées une à une.
4 laeuft > 15 min → fehler/zeitueberschreitung + cloche (ln_mail_haengende_aufraeumen). 5 ln_mail_freigabe_pruefen juste avant
/sendMail. 6 texte ≤ 8000 (client maxLength + 400 serveur + CHECK). 7 retours ≤ 5 PDF ≤ 10 Mo ; « Absender unbekannt »
(sha-256 des destinataires d'origine, aucun texte clair). 8 LN↔projet par rec.lnProjekt (variante infrago_buero) ; repli
A-Nummer seulement si unique parmi les projets Büro, sinon refus explicite anr_mehrdeutig.
Bancs : lnVersand 62/62 (pglite 21, kern 32, aus 4, porte edge 5) ; + projekte + 29 bancs migrations + ETAT-CIBLE : 160 fichiers / 1312 verts.

## Points ouverts (à trancher M3)
1. (fait) cloches. 2. Ciblage Schicht 06/14/22 : côté OF-1 (M9). 3. Nom du champ projet sur le LN : attendu de M9.
4. (fait) rattrapage.
5. Pose : deploy --no-verify-jwt, edge_url dans ln_mail_uhr, Vault « ln_mail_schluessel » (fiche).

## OF-3 — invitations par Microsoft (03.12) — LIVRÉ
- Branche m12/of3-einladung-1203 @ 8b05163dfc (fast-forward de m12/of2-mail-1203 @ 7c3c547bfe → OF-3 suppose OF-2).
- Noyau Graph partagé : supabase/functions/_shared/graph.js (ln-mail/kern.js le réexporte). Pas de copie.
- admin-accounts : invite, reinvite, reset → einladungOderSupabase. Clé ≠ an (ou lecture impossible) → l'appel d'hier, module MS non chargé (import() à la demande). Clé an mais secrets/Absender pas prêts → appel d'hier aussi.
- Migration 20261203001300_einladung_ms.sql (colonne einladung_absender sur '*') + rollback. Numéro à confirmer par M3.
- Écran LN-Versand > Absender : « Absender für Einladungen » (actifs, Testmail OK) ou « Standard (Supabase) ».
- Bancs : of3-einladung (kern, porte, modèles, pglite) + lnVersand + 34 bancs admin-accounts existants (541/541) + scanners migration : tout vert.
- Jamais journalisé : lien, jeton, adresse (seul le code Graph assaini).
- 19cf6dcb22 (précision M3) : échec Graph sur le chemin MS → 502 « Einladung über Microsoft fehlgeschlagen – bitte Absender prüfen » (grund ms_versand), jamais de repli silencieux sur Brevo. Bancs 59 fichiers / 879 tests verts. Migration 20261203001300 confirmée par M3.
- fe96cbdd1a : kit staging OF-2/OF-3 (scripts/of2-of3-staging + docs/schalter/staging-pruefung-of2-of3.md), lecture/essai seulement, sortie masquée. Retour simulé hors ligne 3/3.

## 04.12 — base prod e379d421f4 fusionnée
- OF-2 : m12/of2-mail-1203 @ cb8457e58e (fusion fb5d323293, conflits ETAT-CIBLE.md + manifest-abweichungen.json en union ; ausstehend 20261203001200 ajouté, 254 objets ln_mail — manquait).
- OF-3 : m12/of3-einladung-1203 @ d75d95a4f7 (OF-2 fusionnée ; ausstehend 20261203001300 ; auth:einladung_ms_1203 retirée de ETAT-CIBLE.json car lue par l'edge seule → ligne ETAT-CIBLE.md).
- Bancs : OF-3 complet 1201+ verts ; manifeste prod (m02) vert ; ETAT-CIBLE vert.
- Préexistant sur la base e379d421f4 (pas M12) : anciens-39/a1-stamm-konten-404 échoue au build (rejeuRechner.worker.js?worker&inline non couvert par le plugin du banc, regex /\?(url|inline|raw|worker)$/).
- 689583b92b (revue M3 OF-3) : F1 corrigé — invite : existence lue avant generateLink, échec Graph → seul le compte né de cet appel supprimé ; préexistant ou inconnu jamais touché. Jeton Graph en cache (exp − 5 min). En-tête 001300 corrigé. Bancs 52 fichiers / 571 verts (+ admin-accounts verts ; a1-stamm préexistant base).
- 04.12 7f20c80857 (m12/of3-einladung-1203, fast-forward du train OF-1 m3/train-of1-1204 @732e8a9451) : LnVersandBadge posé dans DokumentAnsicht avec accord M9 (1 ligne accrochée, 1824 lignes inchangé), LN seuls, AUS = rien. Bancs DokumentAnsicht + lnVersand UTC et Berlin : 1499 verts ; échec préexistant du train : v10.ladewache ⑦ (écouteurs de components/Hinweis*.jsx, M9 01.12).
- 04.12 3b5a8d06dd (m12/of3-einladung-1203, contient le train 131d3536d5) : secret du tic né dans la base (20261204001200 ln_mail_dienst_ok, edge ln-mail), fiche d'installation docs/schalter/ln-mail-einrichtung-1204.md (préparée, non exécutée), admin-accounts module absent → chemin d'hier. Bancs 1295 verts.
- 04.12 fiche ln-mail-ms-1203 alignée (Vault aléatoire), avance rapide de m3/train2-1204 @272e84693a.
- 04.12 audit S38 : 7 boutons LnVersandSchirm avec title (avance rapide m3/train5-1204 @3ae450df14).
- 04.12 179a9146a1 : rouges de base LnVersandSchirm — 459 (9 JosanWahl), VT10F (« Jetzt versenden »), perf-0511 lecteurs ② (règles pures → src/modules/projekte/lnVersand/lnMailRegeln.js, kern ré-exporte). Restent hors M12 : 459 ProjektLnModus (M9), entete-modell-1123 (préexistant train5).
- 04.12 m12/badge-schrift-1204 @354690de8c (train11 16c6b87d81) : badge fontSize → var(--fs-sm), design.schrift-einheitlich vert UTC+Berlin.
- 04.12 m12/ln-mail-revoke-1204 @5a569445de (train13b 82a1cf9214) : 20261204300000 revoke anon sur ln_mail_adressen_ok (+ inverse, banc). c15-38-10 ④ + s-secu37 ② verts UTC/Berlin.

## 04.12 — hotfix format Projekte / LN-Versand
- Branche m12/projekt-format-1204 @ad6f399ddb (base m3/train14-1204 ; merge m3/hotfix-pjband-1204 ; banc renommé projekt-detail-lnversand pour éviter la collision avec la scène de M11).
- Captures avant/après (48) + TABLEAU.md : travail/M12/captures-format-1204/.
- Banc ciblé 12/12, eslint propre ; banc complet UTC/Berlin en cours.
- Recouvrement M11 : ProjekteBereich.jsx l.36 (M11) / l.37 (M12), garder les deux.

## 04.12 lnb-projekte — BLOQUÉ (garde-fous), décision M3
- m12/lnb-projekte-1204 @5ac090e959, en local, pas poussée.
- Le menu suit role_permissions (ansicht.projekte, déjà semé, sans ln_manager), donc DISPO_ALLOW seul n'a aucun effet en prod.
- 5 garde-fous d'autres lots en échec à cause du changement (sim5, qm1, lauf4/profile, w4-rechte-einheit, a2-outils-06). UTC et Berlin identiques.
- Options envoyées à M3 : (A) la propriétaire coche le droit dans Rechte (recommandé), ou (B) migration de saat + mise à jour des garde-fous.

## 04.12 lnb-projekte — option (B) décidée par M3 — POUSSÉE @7bbba1a7ee (base b0470)
- Migration 20261204400000_lnb_ansicht_projekte.sql, additive et idempotente : ansicht.projekte + projekte.select pour ln_manager, standard += lnb.
- roles.js : lnb voit « projekte ». STANDARD_NACH_W4 mis à jour.
- Garde-fous mis à jour pour lnb seulement : sim5, qm1, a2-outils-06, lauf4/profile (+ geste 15.12), rollen-16.
- LIENS-PLAN, JOUBAR, PROFIL-TAGE régénérés (+1 geste).
- 920 fichiers, UTC et Berlin : aucun rouge propre au lot ; les rouges restants sont identiques sur prod.
## 04.12 projekt-format3 (train 18)
- V-C2-6 bfa75a419c : Machbarkeit à 2 graisses + banc des cartes.
- V-C2-3 9319d64a3b : DokumentAnsicht passe aux icônes au trait, un seul geste plein ; lignes inchangées ; banc navigateur.

## 05.12 00:25Z — lnb-projekte EN PROD (b00df8f9fd)
- Migration 20261204400000 posée par M3 à 00:17Z, front à 00:20Z.
- Prod relue par M3 : ln_manager a ansicht.projekte, aucun droit d écriture.
- Correctif final @db1d9cd52d : Rückweg 27.10 (ENTSCHEIDE LNB-PJ) + liste vertretung.
- projekt-format3 @b97d6436e7 part dans le train 18 (m3/train18-1204).

## 05.12 01:16Z — TRAIN 18 EN PROD (36f731e830)
- Contient projekt-format3 (V-C2-3, V-C2-6) et ln-speichern (keine_zeile).
- Prochaine base : 36f731e830.

## 05.12 05:35Z — base prod = 08fbe1140e (intégration 5 de M10)

## 05.12 · audit Glocke/Fuhrpark — correctifs livrés
- Branche m12/audit-glocke-1205 @68c0acd2f6 (base afd5b1e51c), poussée.
- C1 : migration 20261205100000_material_bestand_1064_inhalt (+ inverse supabase/rollback/…_inverse.sql) ; banc bestand-1064-inhalt-pglite rouge avant, vert après.
- C2 : repository.js meldeNiedrigenBestand gardé par materialBestandServerSchalterAn (ligne-neutre, 3754 lignes) ; banc bestand-geste-unter-schalter rouge avant, vert après.
- Bancs 231 fichiers : Berlin 231/231 ; UTC 229/231 (banc-spielen hérité d'afd5b1e51c ; t45 ⑦ volume < 1 s, timing sous charge, identique avec et sans C1).
- Captures : C1/C2 ne changent aucun écran → les 24 « vorher » valent « nachher ».
- D1–D10, F1–F5 : signalés, en attente de décision M3.

## 05.12 · lot 2 — ARRÊT et push sur ordre du propriétaire
- m12/audit-glocke-lot2-1205 @c2a0812d3e : LN-Modus, D1, D3, D4, D5, D6 (bancs rouge→vert UTC/Berlin).
- m12/audit-glocke-lot2-ui @0799974489 (fille) : F1 F2 F4 F5 EN COURS, non relu ; banc 22/22 vert, suite voisine non passée.
- Pas fait : D7, D8, D10 ; captures F* ; banc complet.

## 05.12 ~10:06Z · lot 2 — PRÊT À POSER : m12/lot2-final-1205 @dd4b9bb2d5
- Contient : prod (front afd5b1e51c + 20261205100700/100800 via 0c3bbd76e0, merge), lot 1 68c0acd2f6, LN-Modus, D1, D3–D8, D10, F1, F2, F4, F5. D9 non fait (ordre M3). D2, F3 non demandés.
- Clé NEUVE `fuhrpark:glocke_lot2_1205` (AUS) pour tous les correctifs serveur du lot 2 ; inverses refusant 55000 sous la clé.
- Bancs : suite voisine 460 fichiers UTC puis Berlin, 460/460 ; manifeste 0 écart ; build factice OK (aucune réf. projet Supabase dans dist/, dist/ non commité).
- Captures : audit-glocke-1205/captures/lot2-ui/ (40 + 2 protocoles).
- Rapport : inbox/M3/20261205T100606Z-M12-lot2-pret.md.

## 05.12 10:18Z · lot 2 — base train19 fusionnée : m12/lot2-final-1205 @c589e582a2
- Merge m3/train19-1205 @9e6fed5808 (34575c9f0b) + LIENS régénérés par générateurs (c589e582a2). Preuve A (9e6fed5808) OK, recouvrement B = 3 fichiers (LIENS ×2, liste vertretung).
- Suite voisine 480 fichiers : UTC 480/480 puis Berlin 480/480 (5510) ; manifeste 0 ; build factice OK. Captures inchangées (aucun écran du module touché par la fusion).
