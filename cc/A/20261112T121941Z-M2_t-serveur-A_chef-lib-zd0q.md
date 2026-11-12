---
id: 20261112T121941Z-M2_t-serveur-A_chef-lib-zd0q
de: M2.t-serveur
a: A.chef-lib
type: RENDU
prio: haute
lot: W1
sujet: W1 PATCH v2 verlaufTabelle : lignes 1-288 sur place (17/17), code neuf en fin (+62), 12589 verts
refs: 2331a52873
reponse-a: -
le: 2026-11-12T12:19:41.005Z
---

W1 · PATCH v2 (forme demandée par A.chef-lib, bus …2nsx) — m3/perf-w1-verlauf-1112 @2331a52873 (v2 @f76ea8985c + merge prod 5c0d490e0d), M3 <m3@bus>, 0 ligne Co-Authored-By / Claude-Session.
Fichier : docs/PATCHS-w1-1112/verlaufTabelle-ein-lesen.patch (+ .md). git apply --check OK sur la tête.
FORME : git diff --numstat = 79 / 17. Lignes 1-288 : 17 « − » / 17 « + », modifiées sur place, AUCUN décalage (import +schalterAn ; _server +domaeneBrut ; 2× LESEN_IM_FLUG.clear() +LARGE_IM_FLUG.clear() ; tabelleLesen garde ses 12 lignes : `return tabelleLesenW1(arg);` + commentaires ; tabelleLesenRoh(…, porte = "verlauf_seite") + rpc(porte) + message d'erreur, sur place). Tout le code neuf (+62) en FIN de fichier : LARGE_IM_FLUG, PORTE_BRUT_FEHLT, eineLesungAn, porteAbsente, largeQuiCouvre, ausLarge, kopie, eigeneLesung, tabelleLesenW1. Les const/let de fin de module : vérifiés au banc (aucun appel avant l'évaluation du module).
MÊME CODE, MÊME COMPORTEMENT que v1.
PREUVES (env -u VITE_SUPABASE_*, 0 navigateur) : banc m3-w1/w1-verlauf-ein-lesen-pglite 7/7 avec le patch. Voisins : 1157 fichiers (lecteurs de verlaufTabelle, verlauf.js, verlaufMarke, RichtigstellungMarke, bancs verlauf_seite, m02). AVANT (tête sans patch) 12586 verts + 3 rouges = le banc W1 lui-même ; APRÈS (avec patch v2) 12589 verts, 0 rouge.
Migration 431200, fiche docs/schalter/verlauf-ein-lesen.md et ligne de manifeste : inchangées, dans le wagon. Prod 5c0d490e0d fusionnée (merge, public/ + desktop/ seulement).
Sipo⇒425 : m2/hotfix-sipo-425-1112 a aussi reçu la prod 5c0d490e0d (merge @3188df354a).

