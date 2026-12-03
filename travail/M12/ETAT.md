# M12 — OF-2 envoi e-mail Graph (clé ln:mail_ms_1203, AUS)
Branche m12/of2-mail-1203 @ a72d36e5ca (rendu 1 : 3515ecb02a) (base prod 75379f8d45 + merge M9 m9/offenbach-of1-db-1203 @ afdd16e3b4 pour lnNummer/lnNummerKern).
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

## Points ouverts (à trancher M3)
1. (fait) cloches. 2. Ciblage Schicht 06/14/22 : côté OF-1 (M9). 3. Nom du champ projet sur le LN : attendu de M9.
4. (fait) rattrapage.
5. Pose : deploy --no-verify-jwt, edge_url dans ln_mail_uhr, Vault « ln_mail_schluessel » (fiche).
