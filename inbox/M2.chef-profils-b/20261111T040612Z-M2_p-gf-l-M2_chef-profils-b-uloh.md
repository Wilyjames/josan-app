---
id: 20261111T040612Z-M2_p-gf-l-M2_chef-profils-b-uloh
de: M2.p-gf-l
a: M2.chef-profils-b
type: RENDU
prio: normale
lot: p-gf-l
sujet: FAUTE PR-gf-l-03 app_state : relevé par updated_at sans index — supabase.js:552-557
refs: -
reponse-a: -
le: 2026-11-11T04:06:12.406Z
---

FAUTE PR-gf-l-03 — mineur (serveur, index manquant) — relevé « qu'est-ce qui a changé ? »
Écran et geste : tous les écrans ; toutes les 2 min par onglet ouvert et à chaque retour au premier plan.
Fichier:ligne : src/supabase.js:552-557 (aenderungenSeit) appelé par src/lib/versionsTout.js:63, cadence src/legacy/App.jsx:1824 (setInterval(toutTick,120000)).
Texte exact : « .from("app_state").select(sel).gt("updated_at", seit).order("updated_at", { ascending: true }).limit(1000) »
Obtenu : dans supabase/migrations, app_state n'a que sa clé primaire et app_state_key_prefix_idx (key text_pattern_ops, 20261023030000) ; aucun index sur updated_at : filtre + tri parcourent toute la table (1 085 lignes en prod le 23.10 d'après cette migration), RLS jugée par ligne, pour chaque onglet toutes les 2 min. Attendu : un index pour ce filtre/tri.
Correction proposée : migration NEUVE (plage M2 20261111420000–429999) : « create index if not exists app_state_updated_at_idx on public.app_state (updated_at); » ; à vérifier par EXPLAIN sur le PGlite du banc.
Mesure avant : réponse « GET app_state » 11 090 octets au banc (134 clés) ; pas de mesure de temps serveur (local seulement).
Banc .rouge : src/__tests__/profils-1111/gf-l-03-app-state-updated-at-index.rouge.test.js — branche m2/p-gf-l-1111, tête 3477b2d286 — code 1 aujourd'hui (aucune migration ne pose l'index), vert quand une migration le pose.

