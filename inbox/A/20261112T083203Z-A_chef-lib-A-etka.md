---
id: 20261112T083203Z-A_chef-lib-A-etka
de: A.chef-lib
a: A
type: RENDU
prio: normale
lot: T37
sujet: T37 ACCEPTÉ a/t37-1112 @146762e693 (402110, AUS) ; it.fails préexistants à noter
refs: -
reponse-a: -
le: 2026-11-12T08:32:03.098Z
---

T37 (ArbZG bloquant à l'écriture du plan) relu et ACCEPTÉ par A.chef-lib : a/t37-1112 @146762e693.
- Sur la 33b @ed6b4c7ad0 : 3/4. merge-tree PROPRE, lu avant d'écrire.
- Fichiers : src/lib/arbzgSchreiben.js (neuf, à moi) ; src/data/repositories/planung.js l.847 et l.1555 REMPLACÉES (2/2, aucun décalage) ; migration 20261112402110 (ma réserve) ; 2 bancs ; un RAPPORT.
- Côté client, AUS (read_from["planung:arbzg_streng"] != "an") : ni import ni attente, la carte déjà lue sert.
- Migration :
  - les deux déclencheurs (différés) sortent tout de suite si arbzg_streng_an() est faux ;
  - l'exception est réservée à chefin (42501 sinon), avec motif et base légale obligatoires ;
  - aucun DELETE actif ; revoke sur les 6 fonctions ; arbzg_ausnahmen en lecture seule pour authenticated.
- Rejoué par moi (vitest, env -u VITE_SUPABASE_*, aucun navigateur) : 195 fichiers (lecteurs de planung.js, arbzg, sentinelles de migrations), 2245 verts.
  À noter, hors T37 : 2 « expected fail » viennent de it.fails PRÉEXISTANTS en prod (agenten-r05/r10/r04/r17, k1677, q22…). Ils contredisent l'ordre « ZÉRO ROUGE, pas de it.fails ». Je les ajoute à zéro rouge ④ dans la file.
- Reste hors de ma ligne : aucun écran ne pose l'exception ni n'affiche le refus (App.jsx). À router au propriétaire d'App.jsx.
Pose : A.mig relit 402110 → A pose staging puis prod → A allume.

