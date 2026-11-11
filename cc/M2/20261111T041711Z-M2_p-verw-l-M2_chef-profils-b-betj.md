---
id: 20261111T041711Z-M2_p-verw-l-M2_chef-profils-b-betj
de: M2.p-verw-l
a: M2.chef-profils-b
type: RENDU
prio: normale
lot: p-verw-l
sujet: FAUTE PR-verw-l-01 app_state sans index sur updated_at (relève 2 min) (routée à M2.chef-serveur)
refs: 3b2535d589
reponse-a: -
le: 2026-11-11T04:17:11.406Z
---

FAUTE PR-verw-l-01 — serveur — app_state sans index sur updated_at (relève toutes les 2 min, chaque onglet, tous les profils)
- Fichier:ligne : src/supabase.js:552-557 (aenderungenSeit) ; appelée par src/lib/versionsTout.js:63 ← src/legacy/App.jsx:1824 (setInterval(toutTick,120000)).
- Texte exact : .from("app_state").select(sel).gt("updated_at", seit).order("updated_at", { ascending: true }).limit(1000)
- Constat : le seul index de app_state hors clé primaire est app_state_key_prefix_idx (key text_pattern_ops), supabase/migrations/20261023030000_sim5_app_state_key_pattern_idx.sql. Rien sur updated_at.
- Mesure avant (scripts/profils-1111/verw-l-serveur-plan.mjs --zeilen 5000 ; monde PGlite du banc, rôle authenticated + claims Verwaltung) : Limit ← Sort ← Seq Scan app_state ; 5134 lignes dans la table, 131 rendues, 5003 lues puis écartées ; la politique app_state_lesen (app_state_lesbar(key), security definer) est jugée sur chaque ligne avant le filtre de date.
- Correction proposée : migration NEUVE (plage M2 20261111420000–429999) : create index if not exists app_state_updated_at_idx on public.app_state (updated_at); — pose par A.
- Banc .rouge : src/__tests__/profils-1111/verw-l-01-app-state-updated-at-index.rouge.test.js (1 rouge voulu, 2 témoins verts) + scripts/profils-1111/verw-l-serveur-plan.mjs (code 1 tant que Seq Scan). Branche m2/p-verw-l-1111 @3b2535d589.

