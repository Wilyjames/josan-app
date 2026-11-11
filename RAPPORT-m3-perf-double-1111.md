# RAPPORT — m3/perf-double-1111 (M3.perf-double)

Poste : lecture en double TRANSVERSALE — GET groupé `app_state key=in.(…)` puis rpc `app_state_eigen_viele_lesen` / `app_state_eigen_lesen` sur les MÊMES clés.
Niveau : SENSIBLE (lecture réseau, RLS). Rien ne change de ce qu'un profil a le droit de lire : seulement QUAND et COMBIEN de fois la part est lue.

## Cause (localisée)
La porte du magasin (`src/supabase.js`, `get` et `getViele`) lit d'abord la ligne. Pour une clé « à part » (`lib/kvEigen.js#EIGEN_SCHLUESSEL`) dont la ligne revient absente (cachée par la RLS, ou jamais écrite), elle lit ensuite la part — un aller-retour de plus, EN SÉRIE. Deux défauts :
1. **Part VIDE non retenue.** Une part revenue vide (clé jamais écrite, ou projection vide pour ce profil) fait `eigenGelesen.vergessen` et rien d'autre : à chaque ouverture, ligne PUIS part. (Les parts pleines, elles, sont retenues depuis PR-dispo-l-02 et partent avec la ligne.)
2. **Part anticipée « tout ou rien ».** `eigenVieleLesen(…, { vorab })` ne prend la part anticipée (PR-dispo-l-02) que si elle couvre TOUTES les lignes absentes (`eigenVorab.nehmen` : `o.every(…)`). Une seule clé non couverte → le lot entier repart en série : les clés anticipées sont lues DEUX fois (Cockpit, Datencenter, Anträge, Meine Aufgaben, Verwaltung).
Pas un défaut de RLS ni de migration (app_state_eigen_* non touchées).

## Correctif (FAUTE à A — fichiers de A, remplacements seulement, wc -l tenu)
`docs/m3-perf-double-1111/FAUTE-perf-lecture-double.patch` (src/supabase.js 1169 → 1169, src/lib/kvEigen.js 271 → 271, src/lib/eigenVorab.js 51 → 51) :
- `eigenGedaechtnis` : + mémoire `leer` (part constatée vide, par compte), effacée par `merken` et `vergessen`.
- `getViele` / `get` : une clé à part vide déjà constatée fait partir sa part AVEC la ligne (même règle que PR-dispo-l-02 / PR-ma-l-02 : prise seulement si la ligne revient absente ; échec → chemin d'avant). Ligne revenue lisible → la marque tombe.
- `get` hors Mitarbeiter : la part anticipée passe par `eigenTeil(key, sig, vor)` → mêmes contrôles (046-1 `ganzStattTeil`), mêmes marques.
- `eigenVieleLesen` : la part anticipée est prise pour les clés qu'elle couvre (`vorab.deckt`) ; seules les autres sont lues.
Pas d'interrupteur : aucun changement de sémantique de lecture (même RPC, mêmes droits, part prise dans les mêmes cas) — par analogie avec PR-dispo-l-02 et PR-ma-l-02, posés sans interrupteur. A peut en exiger un : le patch se borne alors à `leer` → `false`.

## Banc ROUGE
`src/__tests__/m3-perf-double-1111/lecture-double.rouge.test.js` (vrai supabase.js + storage.js, client feint, données inventées) :
- sans patch : 3 rouges (cause 2 getViele, cause 2 get, cause 1), 4 témoins verts ;
- avec patch : 7/7 verts. Bancs voisins (l-supakv-1111, aud-d20-g5-003) : 46/46 verts avec patch.

## Mesure (boot-bank, prod 32m @f2390e145f, CPU ×4, RTT 250 ms, --rundgang, même machine)
Outil : copie locale de bank.mjs (M3.chef-perf) + compteur « part en série » par vue (non commitée). Une « part en série » = rpc eigen partie après la réponse d'un GET de la même vue qui portait déjà ses clés.

| Profil | vues | parts en série AVANT | APRÈS | attente série AVANT | APRÈS | clés lues 2× en part AVANT | APRÈS |
|---|---|---|---|---|---|---|---|
| einsatzleiter (Dispo) | 63 | 18 | 7 | 4 636 ms | 1 789 ms | 10 | 1 |
| verwaltung (Büro) | 52 | 12 | 4 | 3 093 ms | 1 023 ms | 4 | 0 |
| chefin (GF) | 112 | 29 | 11 | 7 441 ms | 2 814 ms | 4 | 4 |
| **total / tour** | 227 | **59** | **22** | **15,2 s** | **5,6 s** | **18** | **5** |

(tour 2 identique à ±1 : la tournée recharge la page entre les tours, la mémoire repart de zéro.)
Requêtes par vue (somme sur la tournée) : einsatzleiter 65 → 66, verwaltung 49 → 49, chefin 176 → 182 — la part anticipée d'une clé vide part même quand le reste du lot doit encore être lu (+1 requête parallèle, sans attente).
Écritures sans geste : 0 avant, 0 après (3 profils, 2 tours).

### Reste (non corrigé ici)
- Les 22 parts en série restantes : en majorité PREMIÈRE lecture d'une clé dans la session (on ne peut pas savoir sans le serveur si la ligne est cachée ; deviner par les droits a été refusé, kvLeseRecht.js B1/B2).
- Quelques clés déjà vues (chefin : conf2, personalakte au Lohn) repartent en série : leur marque `leer` tombe entre deux vues, cause non trouvée dans le temps du poste.
- Deux lecteurs d'un même écran qui relisent la même clé à 400 ms d'écart (Wochenplan : monatsabschluss par getViele puis par get) : chez M3.perf-plan (abwesenheitAbgleichen).
- Le monde de banc n'a pas les lignes monatsabschluss / fuelreq / conf2… (jamais écrites) : la part vide y est plus fréquente qu'en prod. En prod, une clé à part pleine est déjà retenue (PR-dispo-l-02) ; le gain prod porte sur les parts vides (projection vide pour ce profil, clé jamais écrite) et sur le « tout ou rien ».

## Bancs joués
- m3-perf-double-1111 : sans patch 3 rouges / 4 verts ; avec patch 7 verts.
- l-supakv-1111 + aud-d20-g5-003 avec patch : 46/46.
- lecteurs de supabase.js / kvEigen / eigenVorab / app_state_eigen (552 fichiers) avec patch : voir § Lecteurs.
- eslint (fichiers touchés + banc) : 0.

## POINT D'ARRÊT
Banc rouge et patch posés ; mesures avant/après faites (3 profils). Reste : lecteurs (552), gate-sweep, kontrollen, build ; puis RENDU « FAUTE perf lecture double » à A (copie M3.chef-perf).
