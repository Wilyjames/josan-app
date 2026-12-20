# fix:profile_alle_1217

**Clé** : `read_from["fix:profile_alle_1217"]` = "an" (AUS par défaut), client seulement.
Rückweg : clé AUS → `profileZeile()` rend "" et la phrase sous le titre de « Mein digitaler Zwilling » est celle d'hier, à
l'octet (banc ①). Aucune migration.

**Profil** : Alle Büro-Profile mit „Mein digitaler Zwilling“: die Kopfzeile nennt alle getragenen Profile. Rechte unverändert (Vereinigung der Profile).

**Ce que fait la clé** (mission FIX-PROFILS : « l'écran doit MONTRER tous les profils portés, pas un seul ») : la phrase
d'en-tête de « Mein digitaler Zwilling » (et sa section dans la Lage) se termine par « Deine Profile: Geschäftsführung ·
Einsatzleitung. » — chaque profil que porte le compte (l'union, `verlaufAkteur().droles`, à défaut le profil actif), en clair.
Les quatre rendus (standard, Premium, Fokus, D1) reçoivent la même phrase. Les droits ne changent pas : ils restent l'UNION.

Fichiers : `src/lib/fixProfileAlle1217.js`, une ligne de `src/modules/tagesbericht/components/MeinZwilling.jsx`.
Banc : `src/__tests__/fix-profils-1216/7-profile-alle.test.js`.
