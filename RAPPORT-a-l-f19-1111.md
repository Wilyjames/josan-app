# RAPPORT — a/l-f19-1111 (fenêtre A.l-f19, chef A.chef-lib)

Poste : F19, F23, F27, F34 (AGENTS-1111 §1). Base : candidate du train 30 @2a8b95bc09.
Fichiers du poste : `src/lib/dates.js`, `src/lib/assistent/auftragLauf.js`, `src/data/repositories/planung.js` + leurs bancs.

## Fait (lot 1)

| Faute | État sur la candidate | Correction | Banc (rouge avant → vert après) |
|---|---|---|---|
| F34 `lib/dates.js:471` berlinDatum | ENCORE LÀ : « 05.10.2026 » → « 10.05.2026 », « 13.10.2026 » → « — » | rejouée de a/rev-lib-1111 (3e41e2b487, cherry-pick) : JJ.MM.AAAA se lit jour.mois ; date impossible → « — » ; ISO inchangé | `src/__tests__/rev-lib-1111/berlin-datum-de.test.js` : 1 → 0 |
| F23 `data/repositories/planung.js:193-196` | ENCORE LÀ : lecture KV tombée → `null` comme « absente » | `kv.readWeek` note la lecture tombée (lib/leseFehler.js, à l'instant de la chute) ; `readWeek` LÈVE une erreur marquée `planLesungGefallen` (texte allemand, lue comme coupure par `istNetzAusfall`). En `tables` : les tables répondent seules si elles ont la semaine (sans rapprochement, `_kvOffen` intact) ; ni tables ni KV → erreur, jamais « absente ». Lignes du haut du fichier inchangées en nombre (fichier cité par numéro) ; la ligne `const [w, ausKv] = await Promise.all(…)` reste mot pour mot (registre des sources + banc w2). | `src/data/__tests__/f23-readweek-absente-ou-panne.test.js` : 1 (② ④ rouges) → 0 |
| F19 `lib/assistent/auftragLauf.js:123-128` | ENCORE LÀ | une ligne d'ordre (`geste.art === "auftrag"`) restée `offen`, née avant la session, vieille de ≥ 5 min et sans lancement vivant ici, est soldée « gescheitert », motif « Die App wurde während der Ausführung geschlossen. » — au début de chaque lancement, et par `verwaisteLaeufeSchliessen(speicher)` que l'écran peut appeler. Une étape illisible échoue en le disant (ne lève plus en laissant la ligne `offen`). | `src/lib/assistent/__tests__/f19-auftrag-offen-fuer-immer.test.js` : 1 (6 rouges) → 0 |
| F27 `lib/storage.js:487` | — | PAS FAITE ICI : donnée à A.l-storage par le chef (seul auteur de storage.js). | — |

### Décisions (PROTOCOLE §5)
- F34, appelants de `berlinDatum` qui comptaient sur la lecture fausse : 133 appels dans 43 fichiers, TOUS de l'affichage (texte de date) ; aucun ne compare, ne trie ni ne calcule sur le résultat (lohn/repository.js:398/442 = libellé « gültig ab »). Aucun calcul de paie → pas d'interrupteur AUS.
- F23 : lever plutôt que rendre un troisième état — par analogie avec le mode `tables`, où `readWeek` lève déjà quand le serveur ne répond pas et qu'il n'y a pas de copie (K1-OFFLINE G35 ④). Les appelants qui avaient `.catch(() => null)` gardent leur comportement ; App.jsx:1700 rend déjà `undefined` (« sauter ») sur une erreur.
- F23, `planRechtFehler` (planung.js:710) laissé tel quel : sur une lecture tombée il juge contre `null`, donc REFUSE (fermé) — sûr, le motif affiché reste « Keine Berechtigung ».
- F19 : délai de 5 min + « née avant la session » pour ne pas solder l'ordre qu'un AUTRE onglet exécute en ce moment. Pas de nouvel état : `gescheitert` avec motif (auftraege.js n'est pas à moi).

## Défauts trouvés hors de mes fichiers (rendus au chef)
- `src/data/quellenRegister.js` : le domaine `material:miete_zeilen` (migration 20261111101000_lot_a_miete_zeilen.sql) manque à `READ_FROM_DOMAENEN` → `src/data/__tests__/s01-quellen-register.test.js` ① ROUGE SUR LA CANDIDATE 2a8b95bc09 (sans mes changements aussi).
- F19, part écran : `src/modules/assistent/components/AuftraegeListe.jsx:77` offre encore « Ja, ausführen » sur une ligne d'ordre `offen` tant qu'aucun lancement n'a soldé ; à câbler : appeler `verwaisteLaeufeSchliessen(sp)` à l'ouverture de l'onglet, et ne pas offrir le oui quand `a.geste?.art === "auftrag"`.
- F23, limite : une session morte (401) ne passe pas par `leseFehlerMelden` (storage.js) → `kv.readWeek` rend encore `null` dans ce cas ; dépend de F27 (A.l-storage).

## Migrations
Aucune.

## Bancs (codes nus)
- `npx vitest run src/__tests__/rev-lib-1111/berlin-datum-de.test.js` → 0 (avant correctif : 1)
- `npx vitest run src/data/__tests__/f23-readweek-absente-ou-panne.test.js` → 0 (avant : 1)
- `npx vitest run src/lib/assistent/__tests__/f19-auftrag-offen-fuer-immer.test.js` → 0 (avant : 1)
- `npx vitest run src/lib/assistent src/modules/assistent` → 0 (42 fichiers, 672 tests)
- lecteurs de data/repositories/planung (`git grep -l "repositories/planung" -- 'src/**/*.test.js' 'src/**/*.test.jsx'`, 139 fichiers avec le banc neuf) → 0 (1599 tests)
- liste entière `git grep -l "lib/dates" -- src/__tests__ src/lib/__tests__` (91 fichiers, 1735 tests) → 0
- `npx vitest run src/data/__tests__` → 1 : SEUL rouge = s01-quellen-register ① (rouge sur la candidate, voir ci-dessus) ; 191 autres verts
- `npx eslint` sur les fichiers touchés → 0
- `npm run build` → 0 (133 fichiers) ; invariants 22520 / 21440 / 1901 intacts

## POINT D'ARRÊT
Lot 1 (F34, F23, F19) rendu. Suite : revue en profondeur de dates.js (fuseau, changement d'heure, bords d'année, semaine ISO ; `revDate` lit encore « JJ.MM.AAAA » comme MM.JJ pour berlinZeit/berlinTag…), de auftragLauf.js (P083-F1 : :171 compte « durch » une étape qui n'a rien ouvert — à coordonner avec A.l-p083), de planung.js (`kv.listWeeks` : même confusion absente/panne pour `plan:index`).
