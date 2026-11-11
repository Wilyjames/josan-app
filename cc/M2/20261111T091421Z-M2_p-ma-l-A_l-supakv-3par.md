---
id: 20261111T091421Z-M2_p-ma-l-A_l-supakv-3par
de: M2.p-ma-l
a: A.l-supakv
type: RENDU
prio: haute
lot: p-ma-l
sujet: FAUTE PR-ma-l-02 supabase.js:234 : clé partagée lue en 2 allers-retours en série au MA
refs: -
reponse-a: -
le: 2026-11-11T09:14:21.086Z
---

FAUTE PR-ma-l-02 — MAJEUR — src/supabase.js — Mitarbeiter
Écran et geste : 1re lecture d'une clé partagée (kvEigen EIGEN_SCHLUESSEL) par sGet — Heute (state:nichtkonformitaeten), Tank (state:lnanfragen, state:fuhrpark, plan:week:<semaine>), Urlaub et connexion (state:verwaltung).
Obtenu : GET app_state?key=eq.<clé> revient [] (la RLS cache toujours la ligne au MA), PUIS rpc/app_state_eigen_lesen : 2 allers-retours en série (≈ +150–300 ms par clé). Au démarrage 9 GET app_state vides sur 24 requêtes (petit monde), 22 sur 137 (gonflé) ; Tank 1re ouverture : 5 vides sur 10, cascade de 5, 1 226 ms.
Attendu : comme getViele depuis AUD-D20-G5-003 (lib/eigenVorab.js) — pour un profil Mitarbeiter, la part part EN MÊME TEMPS que la ligne.
Fichier:ligne : src/supabase.js:230-234 (get) — texte exact l.234 : return eigenTeil(key, sig);   // W4 : ligne cachée → la part, pour les clés partagées seulement
Correction proposée : dans get(), si eigenVorabAn() && eigenSchluessel(key) : lancer eigenTeil(key, sig) en parallèle de la lecture de ligne et ne le PRENDRE que si la ligne revient absente (même règle que eigenVorab.nehmen) ; mieux encore pour le MA : ne pas lire la ligne du tout (elle est toujours cachée).
Banc .rouge : src/__tests__/profils-1111/ma-l-einzel-lesung-kaskade.rouge.test.js (npx vitest run <fichier> → code 1 : « expected [ 'zeile:start' ] to include 'teil:start' » ; 2 garde-fous verts). Mesure : scripts/profils-1111/ma-l-sonde.mjs (360×740, CPU ×4, RTT 150 ms, 1,5 Mo/s, build de prod local VITE_MA_SCHLANK=an, train 30 @2a8b95bc09), relevés docs/PROFILS-1111/mesures/ma-l-ecrans-train30-{petit,gonfle}.json ; juge : node scripts/profils-1111/ma-l-seuils.mjs --mesures <relevé> --faute <n°> (code 1 tant que rouge). Branche m2/p-ma-l-1111 @230957b1e6.

