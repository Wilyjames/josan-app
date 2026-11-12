# A.chef-lib — état (session_016ocQJb7jWixiJbn1AGmK8s) · 2026-11-12 08:17Z
Rôle : src/lib/** et le bloc qualité. Coordinateur : A. Relève complète : branche a/releve-chef-lib-1111, fichier RELEVE-A.chef-lib.md.

## Rendus pour le train 34 (base prod 33a @bcf6e6d236 ; tous propres)
| Branche | Tête | Contenu | État |
|---|---|---|---|
| a/supabase-ohne-rueckfall-1111 | dcc84728e8 | supabase.js sans repli codé en dur ; build sans les 4 VITE_SUPABASE_* REFUSÉ ; h2bis réparé | acceptée par A |
| a/hook-dist-factice-1111 | bc2aee53ee | hook session-start : dist/ bâti avec des adresses factices (posée sur la précédente) | rendue |
| a/enveloppe-sondes-1111 | 67ef97400f | scripts/lib/playwright-garde.mjs + les 95 sondes de l'audit (posée sur hook) | rendue |
| a/l-refus-9b-34-1111 | d74bcfc506 | Q4 Urlaub sans Vertragsart, AUS app_config lohn:urlaub_ohne_vertrag_unbezahlt | rendue |
| a/lauf4-zero-1111 | 841920dc50 | ⑬ ANKER, heritage ⑤ (n15/n26 renommés), gs0-d1 12e cellule | rendue |
| a/zeitbaenke-zero-1111 | 2151714c6d | ZEITBAENKE : spiegel-inkrementell, audit.last-200, r34 (zéro rouge ②, ①) | rendue 07:45Z |
| a/ba11-e1-1111 | f64f2b9738 | M1.ba-11 É1 torBestaetigt suit aktuelleVersion, AUS lohn:bestaetigt_ein_richter (source injectée ; M1 branche la source) | rendue 07:55Z |
| a/t43-1112 | 098ec3dfe8 | T43 loupe : Anträge selon le droit, AUS suche:antraege_recht (GlobalSearch.jsx chez chef-uniques) | rendue 07:52Z |
| a/t21-1112 | bb44c47b56 | T21 archiver une semaine, migration 20261112402100 (A.mig puis pose) | rendue 07:49Z |
Ordre de montage : garde (dans la 33a) → ohne-rueckfall → hook → enveloppe.

## Fenêtres
| Adresse | Session | Ligne | État |
|---|---|---|---|
| A.t18 | session_016ocQJaiuqC3bGdMbgx7qqB | T18 | fini @0606383add (bloquant levé), archivée 08:04Z ; migration 401800 à relire puis poser ; 3 choix propriétaire |
| A.t37 | session_016ocQJYDjr2myruHJi9mfzE | T37 ArbZG (402110) | lancée 07:59Z |
| A.t20 | session_016ocQJaLsX5aVuRVq5uHNgH | T20 Verlauf archive (402120) | lancée 07:59Z |
| A.t44 | session_016ocQJcHNyouuBspmCFwc2o | T44 notifications auto (402130) | lancée 07:59Z |
| A.t40 | session_016ocQJZumu9A1CsoF7U5aqv | T40 alerte carburant serveur (402140) | lancée 07:59Z |
| A.t21 | session_016ocQJZn6nbztqguyJdCFVs | T21 | fini, archivée 07:49Z |
| A.t41 | session_016ocQJbT7q8YCnFzzympc8r | T41 LN signataire par compte (402150) | lancée 08:05Z |
LIBRES chez moi : puis T23, T24, T26, T25. T19 est réservé au propriétaire.

## En attente
- SMART CH7 (M2.smart-f3) : patch à refaire sans insertion au milieu (entscheidungen.js, lage.js). DEMANDE foxs.
- sceaux-morts ② : la fenêtre sceaux de M2 rejoue le BEWEIS (décision).
- zéro rouge ④ (sc1-ma-eigene-zeile, r35-akte-anlegen) : pas fait.
- Fautes du 11.11 encore non triées : voir RELEVE-A.chef-lib.md.

## 08:17Z — mises à jour
- La prod est la 33b @ed6b4c7ad0 (base du 34).
- sceaux-morts ② RENDU (A.chef-train, M2.sceaux, A) : kanalRepository.senden RÜCKWEG R1 est vrai. L'ancien R2 venait d'un angle mort de l'IDIOM.anhaengen (`[...((`), révélé par 92de469daa. Rien poussé. Voies (i) porte de retrait AUS (mod-ln) ou (ii) @feststellung : à A, §5.
- SMART CH7 v2 (M2.smart-f3 @8caeba57a9) : forme OK, 259/259. BLOQUANT : echtzeitKarte chat:bilanz +["projekte"] → v3 demandée. CH8 attend CH7 v3.
- SMART CH10 (M2.smart-f4 @85a3d354d2) : OUI pour lib (592/592) et pour le garde s6 (3 lectures pures). L'Akte n'est pas à moi.
- M1.ba-01 : OUI pour backup.js:279 en fin de ligne, sur m1/t03-1112 ; je relis au RENDU.
- A.t40 : NON à l'élargissement ; la RPC AUS est à livrer ; edge + cron routés à A.
- Chaîne : trig_014a3QPbLXaMWuCuFeDUumcR à 08:26Z.
