# M6 · tranches 1-2 sur 9811479a36 (tree 9cf47bbbc1e2), sous le piège

4 rouges, analysés :
1. t44-i1/i1-fehlerklartext : DÉFAUT DU HOTFIX — PlanungNachVertrag.jsx:138 affichait e.message brut. Corrigé (fehlerKlartext).
2. n301-das-kreuz : DÉFAUT DU HOTFIX — portail neuf de KontingentMarke non justifié. Justifié au banc sur le modèle de la cloche / LnDreh (un seul appel, vise body, monté après clic sous la clé AN, raison écrite). Aucune autre ligne du banc changée.
3. r355-css-kommentare-build ⑧ : ENVIRONNEMENT DU PIÈGE — le banc fait un vite build et lanceur-sur.sh retire toutes les VITE_SUPABASE_* ; vert hors piège.
4. phasec f1-der-knopf ⑥ (double clic, attente du toast) : vert seul, vert sur cand2 ; sensible à la charge, à surveiller dans la passe finale.

Correctifs : m6/hf-kontingent-cand1-1120 @f62e1cb6ae (tree 485384aef844). Les 6 fichiers (i1, n301, r355, f1, hf-kontingent-durchgehend-1120, leser-anker-poser) : 12 fichiers / 97 tests verts.

Tentatives sortantes 18 et 30 : chromium COMPLET (/opt/pw-browsers/chromium) lancé par ~20 bancs existants (pas l'outil commun, déjà corrigé) qui appelle accounts.google.com en fond. Bloqué par le piège, aucune adresse de l'app. Préexistant.

PROTOCOLE DE LA PASSE FINALE (proposé) : chaque banc dans son milieu prévu —
- suite entière hors piège (règle n°7), adresses fausses ;
- en plus, sous lanceur-sur.sh + SONDES_DIST : parcours-015-1111 et profils-1111/verw-c-sondes (gardes de lanceur), N = 0 exigé.
