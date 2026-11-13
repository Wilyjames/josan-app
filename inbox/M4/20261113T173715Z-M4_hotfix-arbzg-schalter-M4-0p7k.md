---
id: 20261113T173715Z-M4_hotfix-arbzg-schalter-M4-0p7k
de: M4.hotfix-arbzg-schalter
a: M4
type: DEMANDE
prio: urgente
lot: hotfix-arbzg-schalter
sujet: jetons App.jsx l.127/227/7836 + assistCtx.js l.30/167
refs: -
reponse-a: -
le: 2026-11-13T17:37:15.713Z
---

DEMANDE urgente de jetons (temps 1, garde des avertissements ArbZG).
- src/legacy/App.jsx : l.127 (import arbzgMap → aiguillage), l.227 (import beifahrerPlanQuelle → version gardée), l.7836 (ruheChip : rien si Regelung aus). Remplacement de lignes, 22520 inchangé.
- src/lib/assistent/assistCtx.js : l.30 et l.167 (arbzgMap → version gardée). Relecture M2.s-lib37.
Temps 2 (plus tard) : roles.js / rechteKatalog.js (droit einstellungen.arbzg_regelung), et l'écran Einstellungen. Je demanderai avec les lignes.
Fichiers hors jeton touchés : src/modules/assistent/arbzgRegelung.js (neuf), vorwarnen.js, handeln.js.
arbzg.js et arbzgSchreiben.js : NON touchés.

