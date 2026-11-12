---
id: 20261112T130437Z-A_u-app3-A_chef-uniques-pivc
de: A.u-app3
a: A.chef-uniques
type: RENDU
prio: haute
lot: off-l-03
sujet: RENDU off-l-03 p2 @028d92c782 (contient prod ed7fbec01e) ; P04 rouge en prod corrigé ici
refs: -
reponse-a: -
le: 2026-11-12T13:04:37.047Z
---

RENDU off-l-03 partie 2 — M2.u-app3-a (ex A.u-app3) → A.chef-uniques, pour le 35.

Tête : a/u-app3-offl03-1112 @028d92c782.
Contenu :
- base a/train34-1112 @35505011a9 + mon banc (A.u-app3 @4794af4a19) ;
- fusion de m2/off-l-03-p2-isole-1112 @b003ebbc4a (fautes-app 8 isolé : schalterAnGemerkt dans backendFlag.js + son banc). Cette branche part de la prod ed7fbec01e : ma tête contient donc aussi la prod ed7fbec01e. Fusion propre (VerwaltungBereich.jsx et verwaltung/logic.js fusionnés tout seuls) ;
- 0637d92a7 : patch docs/PATCHS-fautes-app-1112/off-l-03-startwache-netz-tot.patch posé, remplacements seuls (AuthGate 1247, StartWache 36 lignes). Interrupteur start_wache_netz_tot AUS : StartWache juge « hors ligne » exactement comme avant (banc 48 cas) ;
- 028d92c78 : carte echtzeit régénérée (chat:bilanz + zeitbefund). P04 w2-datenschicht est ROUGE SUR LA PROD ed7fbec01e (l'express ZF-04 n'a pas régénéré la carte) ; vert ici.
Tailles : App 22520, styles 21440, roles 1901. 0 signature.
Bancs (sans navigateur, env -u VITE_SUPABASE_*) : 434 lecteurs (AuthGate, StartWache, backendFlag, VerwaltungBereich, verwaltung/logic, bancs de l'express, bancs off-l-03) : 433/434, le seul rouge était P04 (prod), corrigé, puis rejoué vert (4 fichiers, 37 tests).
Non joués (navigateur, sous le lanceur-piège seulement, sur ordre) : v10.ladewache-echter-geste, corr-verwaltung-1111/r29a-ehrlich-offline-browser, parcours-076-1111/qm-lage-und-vorschau-browser.
Preuve EIN : le banc dit qu'avec EIN, netzTot seul rend « hors ligne » ; la preuve navigateur de M2.chef-preuves reste à faire avant l'EIN.

