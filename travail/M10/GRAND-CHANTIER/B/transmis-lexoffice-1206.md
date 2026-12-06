# M10-L · mission 21, points 4 à 7 — défauts transmis de l'audit B (B2 → M3 / M9) · 06.12.2026

**Branche** `m10/b-transmis-lexoffice-1206` @**87eed81b0f**, base = prod `4673161e5a` (S80, contient a436ae41f5). 7 commits M10, poussés, aucun merge.
Aucune lecture ni écriture staging/prod. Données de test inventées. Pas de build lancé (bancs navigateur/Chromium exclus, voir plus bas).

## Statut par défaut (une ligne chacun)
- **(4) Rechnungen « Zuordnung aufheben » (T1)** — **corrigé**, 2 commits, clé client `ln:rechnung_aufheben_nr_1206` (AUS) :
  - Postfach @757ef76ec9 : `BaustellenPostfach.jsx` passe `nr` (Nr. du Kasten) par `src/modules/dateien/postfachRechnungAufheben.js` ; banc `src/modules/dateien/__tests__/m10-b-transmis-1206-rechnung-aufheben-nr.test.js` (rouge base 3/3) ;
  - App.jsx @87eed81b0f, sur le « oui de principe » de M3 (inbox/M10/20261206T060002Z) : 3 lignes remplacées en place (17071 cascade Statistik ; 17347 `setKasten` lit l'ancienne Nr. avant `updateWeek` ; 17353 la passe à `auditZuordnung`), 22520 lignes gardées, couche **RECHNUNGNR** (`docs/tagesbericht/RECHNUNGNR-APP-PATCH.md`, déclarée dans `_patchStand.js` après MEINZWILLING, basisSha256 inchangé). Banc `src/__tests__/m10-b-transmis-1206/app-rechnung-aufheben-nr.test.js` (la ligne d'App.jsx lue et évaluée, donnée à la vraie porte ; rouge base 2/3). **Oui final hunk par hunk de M3 attendu à la pose ; relecture K1 demandée par M3.**
- **(5) cache Lexoffice 60 s (T2)** — **corrigé** @90d61788ed, clé client `kraftstoff:lexoffice_status_frisch_1206` : relecture quand un Beleg change (signature du Beleg vue par la carte), après Freigabe/reprise/correction, et chaque minute tant qu'une unité est en route (wartet hors Testlauf, bail) ; abonnement partagé. Banc `src/modules/kraftstoff/__tests__/m10-b-transmis-1206-lexoffice-frisch.test.jsx` (rouge base 6/7). Limite : les effets React de la carte sont prouvés par le module + le câblage source (pas de DOM dans vitest ici).
- **(6) ticket remplacé de même montant après envoi (T3)** — **corrigé** @a4f7f0d95d, migration **20261206100500_kraftstoff_lexoffice_ersetzt_pruefen** (+ inverse), clé serveur `kraftstoff:lexoffice_ersetzt_pruefen_1206` : AN, autres pièces sur une ligne dont un POST a pu partir → la marque du retrait reste (« in Lexoffice prüfen »). Corps de 005140 + 2 passages marqués, garde md5 (42883/55000), aucune donnée touchée. Banc PGlite `src/__tests__/m10-b-transmis-1206/lexoffice-ersetzt-pruefen-pglite.test.js` (rouge base 3/5 ; témoin et « comme hier » verts des deux côtés).
- **(7) T4** — **corrigé** @f59223a7e5, clé client `kraftstoff:lexoffice_testlauf_rueckzug_1206` : Testlauf retiré sans POST ni voucher → « Nicht mehr angenommen — wird nicht gesendet » (gris). Banc `src/modules/kraftstoff/__tests__/m10-b-transmis-1206-lexoffice-testlauf-rueckzug.test.jsx` (rouge base 2/3 ; matrice : seules les lignes visées changent).
- **(7) T5** — **corrigé** @75adef43c9, migration **20261206100700_kraftstoff_lexoffice_tick_trocken** (+ inverse), clé serveur `kraftstoff:lexoffice_tick_trocken_1206` : AN, Testläufe en attente de la clé seuls échus et aucun signe de mode réel depuis 60 min → au plus 1 appel/h (retour `testlauf_wartet`, rien d'écrit). Corps de 005100 + 2 passages marqués, garde md5. Banc PGlite `src/__tests__/m10-b-transmis-1206/lexoffice-tick-trocken-pglite.test.js` (pg_net et Vault en attrappes ; rouge base 3/4 ; AUS = mêmes réponses et appels dans 9 situations). Limite connue : le mode de l'edge (clé d'environnement) est illisible en SQL, l'appel horaire le sonde ; dès qu'un appel réel prend des lignes, le pas de 5 min revient.
- Ajout de liste @a0490f7689 : `vertretung-pglite` NACH + 100500/100700 (aucune assertion retirée).

## Clés neuves (toutes AUS, fiche docs/schalter/ + ligne ETAT-CIBLE.md ; serveur aussi dans ETAT-CIBLE.json)
`ln:rechnung_aufheben_nr_1206` (client) · `kraftstoff:lexoffice_status_frisch_1206` (client) · `kraftstoff:lexoffice_testlauf_rueckzug_1206` (client) · `kraftstoff:lexoffice_ersetzt_pruefen_1206` (serveur) · `kraftstoff:lexoffice_tick_trocken_1206` (serveur).

## Migrations (ordre de pose ; inverses dans supabase/rollback/, jamais d'office, 55000 sous leur clé AN)
1. `20261206100500_kraftstoff_lexoffice_ersetzt_pruefen.sql` (MM=05) — redéfinit `kraftstoff_lexoffice_eintragen` seul.
2. `20261206100700_kraftstoff_lexoffice_tick_trocken.sql` (MM=07) — redéfinit `kraftstoff_lexoffice_ticken` seul.
Security definer, search_path '' ; aucun DELETE ; aucune paie.

## Bancs (tête 87eed81b0f, --maxWorkers=2, BANK_AUSSCHLUSS = *browser* / *chromium*)
Périmètre : src/modules/kraftstoff, src/modules/dateien, src/modules/ln, 117 bancs de src/__tests__ qui citent BaustellenPostfach / lexofficeStatus / LeitstandBelege / kraftstoff_lexoffice / rechnungRepository, les bancs neufs, t12, manifestes w2, vertretung-pglite, tagesbericht-basis, a16c-ordre-de-pose, integration-7-kette, lauf4/kontrollen, couches App.jsx (app-kopplung, erfassungs-stand, tb-ersatz-bericht-tag, wochen-vorrat), kasten-rechnungsnr-refus, s58.
- **Berlin : 544 fichiers verts (1 sauté), 6 985 tests verts, 0 rouge.**
- **UTC : 541 fichiers verts, 6 813 tests verts ; 3 rouges, tous expliqués** : `lauf4/banc-befunde` K6 ①② et `lauf4/banc-spielen` (exigent TZ=Europe/Berlin — rouges identiques sur la base 4673161e5a, rejoués) ; `design.klassen-existieren` = timeout 20 s sous charge, vert seul (6/6).
- Non joués (règle « pas de build ») : les bancs `*-browser*` / `*chromium*` (l'un d'eux, ln/hotfix-1113-register-v5-browser, lance `vite build`) — à jouer par qui tient le build.
- eslint 0 sur tous les fichiers touchés ; App.jsx garde ses 4 problèmes d'avant (l. 127, 4492, 10203, 10231), aucun nouveau.

## Pour M3
- Pose : migrations 100500 puis 100700, front ; clés AUS. Oui final App.jsx hunk par hunk (3 hunks, RECHNUNGNR). Relecture K1.
- Fichiers de P8 (netz-vorschlaege, netzVerbindungen, netzVorschlaege, drahtT15bis) : non touchés.
