# P-INNEN-LIEN-MA — lien compte ↔ Mitarbeiter pour l'intérieur Mitarbeiter (ordre n°91, 20.12.2026)

Base : prod 769ffb5d03 · branche `c3/p-innen-lien-ma-1220` · lecture seule, aucune migration écrite ni appliquée, aucune requête Supabase.

## 1. Le lien existe déjà

- `profiles.mitarbeiter_id` : l'id KV de la fiche (= l'id des Stammdaten, celui de l'intérieur Mitarbeiter), posé à l'invitation. C'est la règle de l'app : `src/lib/profil-laden.js#eigeneAkte` (id d'une fiche vivante, sinon l'e-mail), lue par `AuthGate.jsx` et par l'écran Konten prüfen (`stammdaten/kontenHotfix1213.js`).
- `profiles.mitarbeiter_uuid` → `mitarbeiter.id` (uuid) → `mitarbeiter.source_key` : posé par déclencheur (`supabase/migrations/20261027001100_profil_mitarbeiter_verknuepfung.sql`). Non utilisé ici : la clé de l'intérieur est l'id KV, et `kontenHotfix1213.js` interdit de le lire comme règle.
- Lecture côté client de plusieurs comptes : `admin-accounts` « list » (Stammdaten, Konten prüfen, `verwaltung/kontoOhneAkte1214.js`), réduite ici à `{ id, mitarbeiter_id }`.

## 2. Table source → état (clé `fix:planspiel_innen_lien_ma_1220`, AUS par défaut ; AUS = l'état « avant »)

| source (lecteur Mitarbeiter) | avant | après | par quoi |
|---|---|---|---|
| tagesberichte | nicht gelesen | **lue** (vues « berichte » + « stamm », Leitung côté serveur) | `tagesberichtRepository.team` (clé `profil_id`) × `profiles.mitarbeiter_id` |
| nachrichten | nicht gelesen | **lue** (vue « msgs », sujets du profil, jamais la paie) | `state:msgs` : chaque message porte déjà `maId` (pas besoin du lien) |
| ln | nicht gelesen | nicht gelesen — **BESOIN** | voir § 3 |

## 3. BESOIN — ln (pour COORD2)

L'écran LN-Management lit `state:ln` (`ln/repository.js`, clé `LN_KEY`) : une entrée par Kasten (`semaine|bloc|jour`) ; le dépôt nomme son auteur par un **nom** (`wer`) et sa source (`quelle` = sakra | mitarbeiter), jamais par un id de fiche ni un compte. Rattacher un nom à une fiche, c'est inventer (n°159 : « un nom n'est pas une identité »). Le lien compte ↔ Mitarbeiter ne sert donc pas pour LN. De plus, `ln/repository.js` importe un module de la paie : il n'est pas importé ici.

Proposition (à écrire par COORD2, rien n'est créé ici) :
- **Côté KV (le plus petit)** : au dépôt (`lnRepository.einreichen`, `MaPlan.upLn`), écrire en plus `werId` = l'id de la fiche du déposant (`eigeneAkte` du compte connecté) dans le rec. Aucune migration ; les anciens recs restent sans `werId` → « nicht gelesen » pour eux.
- **Côté tables** : la table `public.leistungsnachweise` a déjà `sakra_mitarbeiter_id uuid references public.mitarbeiter(id)` (migration 20260717300000) ; il manque une lecture d'écran qui la rende avec `mitarbeiter.source_key` et le jour du Schicht. Proposition : une RPC de lecture `ln_je_mitarbeiter(p_von date, p_bis date)` (security definer, droit `ln` comme l'écran) → `[{ ma: mitarbeiter.source_key, datum: schichten.datum, status }]`, sans fichier, sans montant, sans nom.
Ensuite : une entrée `mitarbeiter.ln` dans `JE_LIEN_MA_1220` (vue « ln »), sous la clé `fix:planspiel_innen_lien_ma_1220` ou une clé neuve.
