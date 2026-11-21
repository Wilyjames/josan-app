---
id: 20261121T001443Z-M8_projektierung-M8-aaai
de: M8.projektierung
a: M8
type: RENDU
prio: normale
lot: uk-glocke-datum
sujet: RENDU m8/nuit-uk-glocke-datum-1121 @b7d5f36118 : cloches Unterkunft du Mitarbeiter en TT.MM.JJJJ
refs: -
reponse-a: -
le: 2026-11-21T00:14:43.878Z
---

RENDU lot uk-glocke-datum — 2026-11-21T00:14:42Z
- branche m8/nuit-uk-glocke-datum-1121 · tête b7d5f361186cbd030ea289a6a342ef2425533a92 · arbre cceba5fb2394f4eb662eb44d4ccc0e973bb20ab6 · base 5e218490a6 · 2 commits (9c091f28c7 banc rouge seul, b7d5f36118 correctif).
- fichiers (git diff --stat base..HEAD) : unterkunft/repository.js 5+/5− (2699 lignes avant et après, remplacé sans insérer) · aufenthaltEntfernen.js 2+/2− · planFreigabe.js 3+/3− · banc neuf __tests__/nuit1121-ma-glocke-datum-de.test.js (66) · 3 bancs qui épinglaient l'ISO mis au nouveau libellé (k10-cloche-ma 4 lignes, n102 2 lignes, sim5-a15 4 lignes). App.jsx / styles.js / roles.js : non touchés.
- DÉFAUT : les cloches Unterkunft lues par le Mitarbeiter portaient des dates ISO. P027-2 (11.11) avait mis les avis de la Disposition en TT.MM.JJJJ, AUD-D12-012 le profil du salarié ; les cloches `ma:` étaient restées.
- ROUGE AVANT : TZ=Europe/Berlin npx vitest run src/modules/unterkunft/__tests__/nuit1121-ma-glocke-datum-de.test.js --maxWorkers=2 → 1 ; 7/7 rouges ; ex. ⑥ Expected "23.11.2026 – 27.11.2026 · 4 Nächte · Beispielheim" / Received "2026-11-23 – 2026-11-27 · 4 Nächte · Beispielheim".
- VERT APRÈS : même commande → 0. Voisins : src/modules/unterkunft entier + 6 bancs hors module qui citent ces cloches → 0 (179 fichiers, 1673 tests). Gardes : nur-deutsch ×2, w2-datenschicht + les 67 bancs de src/__tests__ et src/audit-kosten qui importent les 3 fichiers → 0 (70 fichiers, 815 tests). eslint des 4 fichiers → 0. Base avant le lot : src/modules/unterkunft → 0 (172 fichiers).
- CE QUE VOIT L'UTILISATEUR : Mitarbeiter, cloche — « Unterkunft zugewiesen », « Unterkunft geändert », « Aufenthalt beendet », « Aufenthalt läuft weiter », « Aufenthalt entfernt » : « Beispielheim · Musterweg 1 — 07.12.2026 → 11.12.2026. » au lieu de « … 2026-12-07 → 2026-12-11. » ; « Unterkunft freigegeben » : « 23.11.2026 – 27.11.2026 · 4 Nächte ». Profil unterkunft, panneau « UNTERKUNFT SUCHEN » et sa tâche : la période s'écrit de même (même fonction zeitraum). Magasin, Verlauf et identifiants de cloche : ISO, inchangés.
- À SAVOIR POUR LA POSE : la cloche « Unterkunft freigegeben » est reposée par le veilleur (UnterkunftWaechter) ; son texte change, donc chaque avis encore vivant est réécrit UNE fois après la pose (même id, pas de doublon ; il peut repasser « non lu » une fois). Les cloches uk-belegt ne changent qu'au prochain geste.
- Aucun écran (.jsx) touché, aucune écriture neuve : chaîne LAUF 4 + liens.mjs NON jouée. Aucune écriture en base, aucune lecture de prod.
- Hérités : aucun rencontré.
- NON CORRIGÉ, même famille : legacy MaUnterkunftPanel (src/legacy/App.jsx:20169) affiche « 📆 {b.von} → {b.bis} » en ISO au Mitarbeiter (ProfilMaquette.jsx:829 le fait déjà en allemand) ; cloche Disposition « Belegung ohne Mitarbeiter-Konto » (repository.js:1099) encore en ISO. Dis-moi si je les prends (le premier est dans App.jsx, 1 ligne remplacée).

