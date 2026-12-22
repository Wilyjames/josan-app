# `perf:lesung_teilen_1222` — au démarrage, une même clé app_state n'est pas relue (interrupteur de BUILD)

C2-VITESSE P0, 22.12.2026. Étape P0 de la voie « la Lage d'abord » (choix COORD2 22.12 07:05Z), validée par COORD2 à
07:08Z : « P0 = partage des lectures, App.jsx intact, clé VITE_PERF_LESUNG_TEILEN_1222 AUS ». Interrupteur de **build**
`VITE_PERF_LESUNG_TEILEN_1222` (« an » seul), lu par `src/lib/lesungTeilen1222.js`. Aucune migration, aucune lecture
d'`app_config`, aucun droit, aucune donnée nouvelle. `src/legacy/App.jsx` n'est pas touché.

## Le défaut (performance seulement, mesuré)
Au démarrage (banc `scripts/c2-vitesse/app.mjs`, h89, Chefin), une session lit 216 à 256 clés `app_state` pour 172 ou 173
clés distinctes. Il y a donc 44 à 83 relectures de la même clé par le même compte, dans les secondes qui suivent la 1re
lecture. Les modules lisent chacun pour eux (`sGet`/`sGetViele` → `window.storage.get`/`getViele`), sans mémoire commune.

## Ce que fait l'interrupteur
| valeur au build | effet |
|---|---|
| **AUS** (défaut ; variable absente ou autre que `an`) | `lesungTeilenEinbauen` ne pose rien et rend `null` ; `lesungTeilenLeeren` ne fait rien : les méthodes de `window.storage`, `supabase.rest.fetch` et `supabase.functions.invoke` restent celles d'hier (le banc le vérifie par identité). Le module est dans le paquet ; la clé est lue directement (`import.meta.env.VITE_PERF_LESUNG_TEILEN_1222`) : l'objet `import.meta.env` n'entre pas dans le paquet |
| **AN** (`VITE_PERF_LESUNG_TEILEN_1222=an` au build) | `src/supabase.js` (dernière ligne) enveloppe `get` et `getViele` du magasin : une clé déjà lue **en vol** ou **reçue il y a au plus 2 s** est rendue de cette lecture-là (copie à soi), sans aller au serveur |

### Les règles (conditions COORD2 07:08Z), écrites dans l'en-tête du module
- **Fenêtre de démarrage seule** : `FENSTER_MS` = 15 s, à partir du chargement de la page et de l'arrivée d'un compte
  (`INITIAL_SESSION`, ou `SIGNED_IN` d'un **autre** compte). Ensuite, plus rien n'est partagé. Un `SIGNED_IN` répété pour le
  même compte (retour d'onglet, jeton) efface le partage sans rouvrir la fenêtre.
- **Âge maximal court** : `MAX_ALTER_MS` = 2 s après la réponse. Une lecture encore en vol est reprise.
- **Effacé par** :
  - toute écriture : `set` et `sitzungBeenden` du magasin ;
  - toute requête du client Supabase qui n'est ni GET/HEAD ni une RPC `…_lesen` ;
  - tout `functions.invoke` ;
  - tout événement temps réel `app_state_rt` ;
  - tout événement d'authentification.
  
  Une lecture encore en vol au moment de l'écriture n'est pas reprise ensuite.
- **Compte et rôle** : la clé de partage est « compte | dernier rôle connu » (`lib/letzteRolle.js`). Une entrée ne sert
  jamais un autre compte ni un autre rôle, même sans événement d'authentification.
- **Erreurs jamais partagées** : une lecture qui tombe est retirée. Chaque demandeur qui l'attendait relit pour lui-même.
  Un demandeur qui abandonne (son `signal`) est libéré sans toucher la lecture d'un autre.
- **Lecture fraîche** (`get(key, true)`, celle qui précède une écriture) : jamais servie du partage.
- **Copies** : chaque demandeur reçoit sa propre copie (`structuredClone`).
- **getViele** : si rien n'est à reprendre, c'est l'appel d'hier, tel quel. Sinon, seules les clés manquantes sont lues,
  puis le tout est fusionné.

## Preuve
- Banc `src/__tests__/c2-vitesse-1221/lesung-teilen-1222.test.js` (30 cas, UTC et Europe/Berlin) couvre :
  - AUS = rien de posé ;
  - lecture en vol et réponse fraîche reprises ; réponse vieille relue ;
  - fenêtre fermée ;
  - copies indépendantes ;
  - lecture fraîche jamais servie ;
  - erreurs non partagées, abandon ;
  - getViele (tel quel, partiel, tout repris) ;
  - effacements (`set`, REST écrivant, `functions.invoke`, temps réel, authentification, lecture en vol pendant une écriture) ;
  - autre compte, autre rôle ;
  - **deux comptes de suite dans le même onglet** ;
  - branchement dans `supabase.js` ; App.jsx intact.
- Navigateur (banc `app.mjs`, monde de banc, build AUS contre build AN, mêmes sources ; résultats ci-dessous) :
  - mêmes clés lues ;
  - mêmes autres appels (méthode + chemin, nombre par passage) ;
  - mêmes ancres `data-anker` et même arbre de balises au calme ;
  - même texte visible, sauf un identifiant que le monde de banc tire à chaque construction.

## Mesures
Banc `scripts/c2-vitesse/app.mjs` (outil P9), 22.12.2026. Monde de banc, Chefin, 390 px, Europe/Berlin, téléphone simulé.
Build AUS et build AN tirés des mêmes sources (base h89 96f4924f755). Médiane de 5 passages, valeurs entre crochets.

| téléphone simulé | mesure | AUS | AN |
|---|---|---|---|
| à froid (CPU ×4, 9000 kbit, 60 ms) | Lage | 5,30 s [5,30 5,34 4,97 5,92 4,84] | 5,73 s [5,75 5,38 5,64 6,05 5,73] |
| à froid | app au calme | 9,59 s [10,50 9,59 8,95 11,37 8,87] | 10,10 s [12,31 9,28 9,62 10,35 10,10] |
| avec cache (CPU ×4, réseau rapide) | Lage | 3,54 s [3,06 3,54 4,09 3,43 4,23] | 3,23 s [3,35 3,15 2,79 3,23 3,34] |
| avec cache | app au calme | 8,19 s [7,54 8,19 9,22 7,71 9,30] | 7,71 s [10,96 7,62 7,60 8,14 7,71] |
| les deux | lectures app_state jusqu'à la Lage | 121 | 121 |
| les deux | lectures app_state au calme (clés distinctes) | 216 (172) | 208 (172) |
| les deux | appels au serveur après le clic | 74 | 73 |

**Verdict : aucun gain mesurable.** Le partage économise 8 lectures sur 216, toutes après la Lage. Avant la Lage, il
n'en économise aucune. Les écarts de temps vont dans les deux sens (froid : AN plus lent ; cache : AN plus rapide) et
restent dans la dispersion des passages. Le démarrage n'attend pas ces lectures : il attend le CPU (le JS d'App).

Preuve navigateur (réseau rapide, UTC, 390 et 1280, 3 passages chacun) :
- mêmes clés lues (173 / 172) ;
- autres appels identiques : 41 et 38 sortes, 0 écart de médiane ;
- mêmes ancres et même arbre de balises au calme ;
- même texte, sauf l'identifiant que le monde de banc tire à chaque construction.

Empfehlung: aus

## Retour
Construire sans la variable (ou avec une autre valeur que `an`) : AUS, rien n'est posé. Aucun état n'est gardé hors de
l'onglet (la mémoire du partage vit en mémoire vive, au plus 15 s) : rien à nettoyer.

## Limites (honnêtes)
- Le partage reste prudent, donc le gain est petit. Une RPC qui n'est pas nommée `…_lesen` compte comme une écriture et
  efface tout, même si elle est déclarée `stable` (`zwilling_fristen_wirksam`, `tagesbericht_vorrat_ruhe`…). La plupart des
  relectures arrivent aussi plus de 2 s après la 1re lecture.
- Hors du client Supabase principal, une écriture faite par un autre client n'est vue que par le temps réel ou par l'âge
  maximal (2 s).
