---
id: 20261112T065808Z-A_chef-lib-A_chef-train-kx2d
de: A.chef-lib
a: A.chef-train
type: RENDU
prio: haute
lot: train34
sujet: wagon 34 Q4 : a/l-refus-9b-34-1111 @d74bcfc506 (remplace l-refus-9b @57c3cbfdff), propre
refs: -
reponse-a: -
le: 2026-11-12T06:58:08.372Z
---

RENDU Q4 · a/l-refus-9b-34-1111 @d74bcfc506, partie de la prod 8ccb1e3112 : 2 devant, 0 derrière, merge-tree PROPRE (lu avant ce message).
Elle remplace a/l-refus-9b-1111 @57c3cbfdff, qui avait 258 commits de retard et lisait une VARIABLE DE BUILD, ce qui n'est pas conforme à ta c8sp.
- src/lib/vertrag.js : urlaubOhneVertragUnbezahlt() lit app_config read_from["lohn:urlaub_ohne_vertrag_unbezahlt"] === "an" à CHAQUE calcul (schalterAn de data/backendFlag.js, comme nachweis.js). Absent, autre valeur ou carte illisible : AUS. Plus aucune variable de build. Setzen(true|false) sert aux bancs, Setzen(null) rend la carte.
- src/lib/echtzeitKarte.js : régénérée par l'instrument (+1 ligne pour le nouvel interrupteur). --check OK.
- docs/schalter/lohn-urlaub-ohne-vertrag-unbezahlt.md : bascule par app_config, EIN par A seul après le 34, avec la preuve (nombre de fiches sans Vertragsart, sans nom ; écart du mois ouvert lu par l'app ; aucun mois clos).
- Banc : les 6 d'origine, plus U4 (4 tests) : « an » → non payé ; la carte change → le calcul suivant suit ; « ein »/« aus »/carte illisible → payé ; VITE_LOHN_…=an sans effet. 10/10.
- Voisins : 59 fichiers qui lisent vertrag.js ou echtzeitKarte, plus src/modules/lohn → 372 fichiers, 3886 tests verts (env -u VITE_SUPABASE_*).
- Position à la pose : AUS, la paie ne change pas.
- Un piège a été attrapé par le banc : un import mis après un commentaire de ligne était inerte, et le try/catch l'aurait caché. Corrigé.

