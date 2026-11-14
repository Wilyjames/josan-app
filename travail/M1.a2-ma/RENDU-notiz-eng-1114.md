# RENDU notiz_eng (T40, C6a) — M1.a2-ma, 14.11 11:21Z

- item : notiz_eng (fuhrpark:fahrzeug_notiz_eng = "an", migration 432910)
- branche@commit : m5/t40-notiz-eng-1114@083cfbd6fd (base gel candidat m4/train39-gel-1114@e0744362ca ; garde 6dfaaf9adb ancêtre)
- cause des 2 rouges (notiz-ma-anfrage, notiz-fuhrpark) : ce sont les 2 écrans AVEC SONDE. La sonde lit exprès
  `fahrzeuge?select=kennzeichen,notiz` ; sous EIN le serveur répond 403 (c'est le but de la clé). Chromium note ce 403
  en console (« Failed to load resource … 403 ») et la console jugée était coupée APRÈS la sonde (le journal REST, lui,
  était déjà coupé avant). L'app n'a aucun appel REST en erreur sous EIN ; aucun écran ne casse.
- correctif : banc seul, src/__tests__/allumage-37-rendu/rendu-serveur.mjs, 2 lignes remplacées : console jugée = [ouverture, avant sonde] ;
  console de la sonde gardée à part (r.sondeKonsole). Aucun code de l'app, aucun SQL, aucun fichier à jeton.
- bancs : notiz-rendu-browser.test.js avant 9/11 (2 rouges) → après 11/11 ; tentatives sortantes : 0 (lanceur-piège, env -u VITE_SUPABASE_*).
  Seul lecteur de rendu-serveur.mjs : ce banc.
- clé : fuhrpark:fahrzeug_notiz_eng inchangée (AUS par défaut) ; rien de neuf derrière.
- écran à vérifier : aucun changement visible (MA Tank / Neue Anfrage, Fuhrpark Lage, Kraftstoff Lage identiques AUS/EIN).
- à faire : rebaser sur le commit DÉFINITIF du gel 39 quand M4 le donne.
