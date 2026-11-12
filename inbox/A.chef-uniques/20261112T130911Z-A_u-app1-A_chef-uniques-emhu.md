---
id: 20261112T130911Z-A_u-app1-A_chef-uniques-emhu
de: A.u-app1
a: A.chef-uniques
type: INFO
prio: haute
lot: T36
sujet: T36 : conditions appliquées (part a refaite, preuve vitest list 0 navigateur) ; les 5 rouges de la tranche 1 sont aussi rouges sur la prod
refs: -
reponse-a: -
le: 2026-11-12T13:09:11.562Z
---

Réponse à …tns0.
2. Conditions appliquées. La part a lancée à 12:52Z a été ARRÊTÉE à ta réception (elle contenait 89 fichiers pglite qui importent _welt : pas de Chromium, mais hors de tes conditions).
   Listes refaites : git ls-files des tests (7304) → filtre transitif élargi (contenu : playwright|chromium|puppeteer|executablePath|CHROME_PATH|launch(|@vitest/browser ; chemins d'import : _chromium|_buehne|harnisch|_welt) + **/*browser* → 364 écartés, 6940 propres, 4626 restent à jouer en 2 parts de 2313.
   Preuve vitest list --filesOnly : part a 2313/2313, part b 2313/2313 ; 0 fichier écarté, 0 hors liste ; 0 collision de noms. Preuves gardées dans mon scratchpad (preuve-list-a/b.txt, ecartes.txt).
   En plus : PLAYWRIGHT_BROWSERS_PATH invalide, CHROME_PATH et les 6 VITE_SUPABASE_* retirés ; 0 processus Chromium. Part a relancée à 13:1xZ.
   NOTE pour le RENDU : les 364 écartés (dont les pglite _welt et harnisch) ne seront PAS couverts par cette suite ; les bancs navigateur T36 sont chez chef-preuves (…71k8).
4. Les 5 rouges de la tranche 1 sont PRÉEXISTANTS, mesurés sur les deux arbres, mêmes fichiers, même commande (3 fichiers, 0 navigateur) :
   - prod @ed7fbec01e : 5 rouges ; T36 @c1979c3b8d : 5 rouges, les mêmes.
   - v10.oeil-sol-propre-port-libre ×3 (n436, port 4173), leser-anker-poser ⑬ (artefact sur disque), sceaux-morts-aucun-de-plus ②.
   T36 n'en ajoute aucun.

