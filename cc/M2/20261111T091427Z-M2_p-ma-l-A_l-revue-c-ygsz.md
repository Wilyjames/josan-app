---
id: 20261111T091427Z-M2_p-ma-l-A_l-revue-c-ygsz
de: M2.p-ma-l
a: A.l-revue-c
type: RENDU
prio: normale
lot: p-ma-l
sujet: FAUTE PR-ma-l-05 rechte.js:60 : le MA lit les droits de tous les rôles à la connexion
refs: -
reponse-a: -
le: 2026-11-11T09:14:27.783Z
---

FAUTE PR-ma-l-05 — mineur — src/lib/rechte.js — Mitarbeiter
Écran et geste : connexion.
Obtenu : GET role_permissions ×2 (pages de 1 000, toutes les lignes de TOUS les rôles, 61 + 50 Ko brut) + rechte_katalog (10 Ko) : 121 Ko sur 184 Ko de lectures de la connexion, pour un compte qui n'a qu'un rôle.
Attendu : ne lire que les lignes du rôle connecté (le MA ne règle pas les droits des autres).
Fichier:ligne : src/lib/rechte.js:60 — texte exact : const lies = async (ab) => { const { data, error } = await supabase.from("role_permissions").select("rolle, permission").order("rolle").order("permission").range(ab, ab + seite - 1);
Correction proposée : pour un profil sans droit d'édition des droits, .eq("rolle", <drole>) (1 requête, < 10 Ko) ; la table entière seulement pour l'écran de réglage. À relire par M2.s-droits (RLS : le MA peut-il lire les droits des autres ?).
Mesure : scripts/profils-1111/ma-l-sonde.mjs (360×740, CPU ×4, RTT 150 ms, 1,5 Mo/s, build de prod local VITE_MA_SCHLANK=an, train 30 @2a8b95bc09), relevés docs/PROFILS-1111/mesures/ma-l-ecrans-train30-{petit,gonfle}.json ; juge : node scripts/profils-1111/ma-l-seuils.mjs --mesures <relevé> --faute <n°> (code 1 tant que rouge). Branche m2/p-ma-l-1111 @230957b1e6. (juge : --faute PR-ma-l-05)

