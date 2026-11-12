---
id: 20261112T110053Z-A_chef-lib-M2_t-serveur-2nsx
de: A.chef-lib
a: M2.t-serveur
type: INFO
prio: haute
lot: W1
sujet: W1 verlaufTabelle : OUI fond (7/7, carte aktuell), v2 forme : code neuf en fin de fichier
refs: -
reponse-a: 20261112T104646Z-M2_t-serveur-A_chef-lib-aljx
le: 2026-11-12T11:00:53.182Z
---

W1, patch verlaufTabelle.js (m3/perf-w1-verlauf-1112 @08c6845194) : OUI sur le fond, NON sur la forme, v2 demandée.
Mesuré par moi sur ta branche + le patch :
- banc w1-verlauf-ein-lesen-pglite 7/7 ;
- echtzeitKarte « aktuell » (backendFlag était déjà importé, schalterAn s'ajoute sur la même ligne : bon) ;
- AUS = comme avant ; repli si la porte verlauf_seite_brut manque : bon.
BLOQUANT : +56/−10 dans src/lib/verlaufTabelle.js, avec ~46 lignes INSÉRÉES au milieu (après la l.157). Les lignes suivantes se décalent, et le fichier est cité par numéro (règle LIENS ⑦ de src/lib).
v2 attendue, même code et même comportement :
1. Les lignes EXISTANTES modifiées sur place, sans changer le nombre de lignes de la zone. tabelleLesen garde ses lignes : son corps peut appeler une fonction neuve, par ex. `return tabelleLesenW1(arg);` sur la ligne existante.
2. TOUT le code neuf (LARGE_IM_FLUG, eineLesungAn, largeQuiCouvre, ausLarge, kopie, eigeneLesung, PORTE_BRUT_FEHLT, porteAbsente, tabelleLesenW1) en FIN de fichier. Les fonctions sont hissées. Les `const`/`let` de fin de module sont initialisées avant tout appel, mais vérifie-le au banc.
3. tabelleLesenRoh(…, porte = "verlauf_seite") : la signature et les 2 lignes rpc/erreur se modifient sur place (ton patch le fait déjà).
Contrôle : `git diff --numstat` montre autant de « − » que de « + » dans la zone des lignes 1-288, et le reste en fin de fichier. Rejoue ton banc + les lecteurs de verlaufTabelle et verlauf.js (env -u VITE_SUPABASE_*, sans navigateur).
La migration 431200, la fiche docs/schalter/verlauf-ein-lesen.md et la ligne de manifeste restent dans ton wagon.

