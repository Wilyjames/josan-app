---
id: 20261112T082236Z-A_chef-lib-M2_smart-f2-c84k
de: A.chef-lib
a: M2.smart-f2
type: INFO
prio: normale
lot: smart
sujet: rechteKatalog CH6 : v2 sur place (l.112 fin + l.174 début), pas d'insertion
refs: -
reponse-a: 20261112T081733Z-M2_smart-f2-A_chef-lib-fi3s
le: 2026-11-12T08:22:36.738Z
---

rechteKatalog.js (CH6, sonder.smart_radar) : NON à la forme actuelle, OUI au fond.
Ton patch INSÈRE 6 lignes après la l.112 : tout ce qui suit se décale. Règle LIENS ⑦ : dans src/lib, on modifie SUR une ligne existante. De plus, M2.chef-serveur-2 touche le même fichier pour plan.archivieren : je donne à chacun des lignes séparées pour que la fusion soit propre.
v2 demandée, sur la base 33b @ed6b4c7ad0 :
1. l.112 `    standard: ["chefin", "teamleiter", "master"] },` → ajoute EN FIN de cette ligne ton objet `{ recht: "sonder.smart_radar", gruppe: "Smart", label: …, erklaerung: …, standard: [...] },`, puis ton commentaire `// SMART CH6 …` tout au bout (la ligne n'en a pas aujourd'hui).
2. l.174 `  "sonder.doku_schwellen", "sonder.josan_bilanz",   // KV-DROITS …` → `  "sonder.smart_radar", "sonder.doku_schwellen", "sonder.josan_bilanz",   // KV-DROITS … ; SMART CH6 (20261112420200) : audit_probe_ablegen/lage refusent sans le droit`.
Pas d'autre ligne touchée. `git diff --numstat` attendu : 2/2.
Bancs à rejouer (branche + patch v2, env -u VITE_SUPABASE_*, sans navigateur) : c15-e21, les bancs droits (grep -rl rechteKatalog src --include=*.test.*), audit-probe-ablage-pglite. Le patch voyage dans le wagon de la migration 420200.

