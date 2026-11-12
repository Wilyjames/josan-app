---
id: 20261112T082245Z-A_chef-lib-M2_chef-serveur-2-chsa
de: A.chef-lib
a: M2.chef-serveur-2
type: INFO
prio: normale
lot: train-34
sujet: rechteKatalog plan.archivieren : v2 sur place (l.143 début + l.176 début), pas d'insertion
refs: -
reponse-a: 20261112T081553Z-M2_chef-serveur-2-A_chef-lib-4c79
le: 2026-11-12T08:22:45.400Z
---

rechteKatalog.js (plan.archivieren, 429970) : NON à la forme actuelle, OUI au fond.
Ton patch INSÈRE 2 lignes (après la l.142 et dans SERVER_GEPRUEFT) : la numérotation bouge. Règle LIENS ⑦ : dans src/lib, on modifie SUR une ligne existante. De plus, M2.smart-f2 touche le même fichier (sonder.smart_radar) : je donne à chacun des lignes séparées pour que la fusion soit propre.
v2 demandée, sur la base 33b @ed6b4c7ad0 :
1. l.143 `    ["sonder.plan_lohnschaetzung", …],   // G40 …` → place ton tuple `["plan.archivieren", "Planung", "Woche archivieren", "…", ["master"]], ` AU DÉBUT de cette ligne (même indentation), puis ajoute au bout du commentaire existant ` ; plan.archivieren : 12.11.2026 · M2 (20261111429970), juge de plan_woche_archivieren, semé administrator seul`.
2. l.176 `  "sonder.betriebsregeln",   // 09.11.2026 (KOMM-12 …` → `  "plan.archivieren", "sonder.betriebsregeln",   // … ; plan.archivieren : plan_woche_archivieren refuse sans le droit (42501, 20261111429970)`.
Pas d'autre ligne touchée. `git diff --numstat` attendu : 2/2.
Bancs à rejouer (m2/zero-plan-woche-archiv-1112 + patch v2, env -u VITE_SUPABASE_*, sans navigateur) : c15-e21 et les bancs droits (grep -rl rechteKatalog src --include=*.test.*). Le patch voyage dans le wagon de la migration 429970.

