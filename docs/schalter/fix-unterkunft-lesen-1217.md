# fix:unterkunft_lesen_1217

**Clé** : `read_from["fix:unterkunft_lesen_1217"]` = "an" (AUS par défaut), serveur seulement.
Rückweg : clé AUS → `fix_unterkunft_1217_gesperrt()` rend faux et les policies restrictives `fix_g7_lesen` laissent tout
passer (la lecture d'hier, banc ①). Inverse SQL : `supabase/rollback/20261217200300_fix_unterkunft_lesen_inverse.sql`
(policies et fonctions retirées). Aucun droit n'est retiré de `role_permissions`, aucune ligne touchée.

**Profil** : Statistiker und LN-Management (ohne Unterkunft-Bildschirm) lesen die Unterkunft-Tabellen nicht mehr; Unterkunft, Fahrgemeinschaft, QM, Verwaltung, Leitung, Einsatzleitung, Teamleitung wie bisher. Mitarbeiter nicht betroffen.

**Ce que fait la clé** (FIX-PROFILS lot 4, audit 2 G7) : un compte dont le droit `unterkunft.select` ne vient QUE des profils
Statistiker ou LN-Management (qui n'ont pas l'écran Unterkunft) ne lit plus les tables de l'hébergement par l'API
(unterkuenfte, Betten, Belegungen, Zuordnungen, Verträge, Zahlungen, Zahlungseingänge). Tout compte qui porte aussi un
profil autorisé (Unterkunft, Fahrgemeinschaft, QM, Verwaltung, Leitung, Einsatzleitung, Teamleitung) lit comme hier ; les
Mitarbeiter ne sont pas concernés. Les règles (`unterkunft_regeln`) et la référence KV ne changent pas.

Banc : `src/__tests__/fix-profils-1216/4-unterkunft-pglite.test.js`.
