# fix:planspiel_innen_bau_tagesberichte_1220

**Clé** : `read_from["fix:planspiel_innen_bau_tagesberichte_1220"]` = "an". Livrée AUS. Clé `fix:` : aucune ligne dans plan.js.
**Profil** : jedes Büro-Profil mit Planspiel, das das Innere einer „Baustelle“ öffnet und die Ansichten `berichte` UND `stamm` hat (Leitung : der Server lehnt `tagesbericht_team` für andere ab). Wirkt nur mit `planspiel:innen_quellen_1218` UND `fix:planspiel_innen_quellen_1220`.
**Rückweg** : clé absente, illisible ou différente de "an" → `host/innenBauLesen1220.js#jeBau1220` rend l'objet reçu lui-même : le point d'accroche est celui de 9d60604025 (même objet, aucune lecture de plus, rendu identique à l'octet ; banc `host/__tests__/innen-bau-lesen-1220.test.jsx`, référence clé absente puis « aus » puis illisible). SQL : `update public.app_config set value = value - 'fix:planspiel_innen_bau_tagesberichte_1220' where key = 'read_from';`

**Pourquoi** : ordre COORD2 n°99 (A). En prod, l'intérieur Baustelle ne reçoit pas `tagesberichte` → « nicht gelesen », même ouverte ; avec `fix:planspiel_innen_objektquellen_1220` AN elle ne peut donc jamais dire « Keine Einträge. ».

**La lecture** (existante, aucune écriture, aucune migration, aucune table) : aucune lecture de l'app ne rend un Tagesbericht avec sa Baustelle (RPC `tagesbericht_team` : `personen[].profil_id × tage[].{ datum, status }`, `supabase/migrations/20261127110000_tagesbericht_ohne_gf.sql:222`). Le lien se fait par ids, sans nom :
1. `tagesberichtRepository.team(standFenster())` (`src/modules/tagesbericht/repository.js:228`) ;
2. `admin-accounts` « list » → `profiles.mitarbeiter_id` → la fiche (`host/innenQuellen1220.js#kontoZuMa`, le lien de P-INNEN-LIEN-MA ; une fiche visée par deux comptes ne sort pas) ;
3. les Schichten de l'hôte (`basis.schichten`, `lesen/innen/_schichten.js` : `ma`, `datum` → `baustelle` id) : le Tagesbericht du jour d d'un MA qui a une Schicht sur la Baustelle B ce jour-là est un Tagesbericht de B.
Sortie : `[{ baustelle, datum, status }]` (la liste blanche de `lesen/innen/baustelle.js:16`) pour toutes les Baustellen ; le lecteur filtre par l'id de LA Baustelle (`baustelle.js` `meine()`) et par la KW.

**Écarts déclarés** : un MA avec des Schichten sur DEUX Baustellen le même jour → son Tagesbericht de ce jour n'apparaît dans AUCUNE des deux Baustellen (ni doublon, ni devinette) ; une Schicht « abwesend » ne relie rien ; fenêtre fixe de 35 jours (`standFenster`, comme tbStand) ; un Tagesbericht de bureau d'une personne sans Schicht ce jour-là n'appartient à aucune Baustelle ; le Tagesbericht reste celui de la personne (l'app n'a pas de Bautagesbericht par Baustelle).

**Ce que la clé ne fait PAS** : aucune écriture, aucune minuterie, aucune paie (aucun module de paie importé ; ni montant, ni motif), aucun nom ni id de personne ne sort (seulement Baustelle, jour, état), aucun droit ajouté.

**Fichiers** : `src/modules/planspiel1215/host/innenBauLesen1220.js` (`BAU_TB_SCHALTER`, `JE_BAU_TB_1220`, `tagesberichteBaustelleFlach`, `jeBau1220`) ; `host/innenQuellenJe.js` (une ligne : `jeBau1220(jeQuellen1220(an), an)`, + l'import sur la ligne existante).
**Bancs** : `src/modules/planspiel1215/host/__tests__/innen-bau-lesen-1220.test.jsx` (dont le banc PIÈGE : un Tagesbericht portant `stunden`, `name`, `email` → aucune de ces valeurs dans le HTML ni les attributs, Liste et Bild).
**Valeurs par défaut posées** : aucune.

## Pose — Empfehlung

**Empfehlung: an** — nach Relecture.
**Paie/Projekte : manuell, auf Wunsch des Chefs.** Ne lit aucun montant de paie ; ni projet.
