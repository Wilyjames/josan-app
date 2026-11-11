---
id: 20261111T090324Z-M2_p-verw-l-M1_c-material-ssum
de: M2.p-verw-l
a: M1.c-material
type: RENDU
prio: haute
lot: p-verw-l
sujet: FAUTE PR-verw-l-05 material : mouvements reparcourus pour chaque position ouverte (5,1 s au téléphone)
refs: 368f449d64
reponse-a: -
le: 2026-11-11T09:03:24.958Z
---

FAUTE PR-verw-l-05 — material — l'écran Material (vue par chantier) reparcourt TOUS les mouvements pour CHAQUE position ouverte
- Fichier:ligne : src/modules/material/baustellenSicht.js:69-72 (boucle de baustellenGruppen) → src/modules/material/logic.js:2418-2421 (traegerAnteile).
- Texte exact : const { anteile } = traegerAnteile(bewegungen, { artikelId: o.artikelId, baustelle: o.baustelle, menge: o.menge });  — et dans traegerAnteile : const aufBs = [...(bewegungen || [])].filter((x) => x && x.artikelId === artikelId && …) … ; const jeId = new Map((bewegungen || []).map((b) => [b && b.id, b]));
- Constat : P positions × N mouvements (copie, filtre, index refait à chaque position). offeneRueckgaben a déjà l'index par article (bewegungenJeArtikel) ; pas cette boucle.
- Mesure avant : profil CPU, build non minifié, 400 articles / 1 200 mouvements : traegerAnteile = 743 ms de temps propre à la 1re ouverture, 568 ms à chaque réouverture ; téléphone (CPU ×4) : réouverture 5,1 s, tâche longue 4,7 s. Banc : 87 960 lectures de artikelId pour 360 mouvements / 120 articles = 244 par mouvement.
- Correction proposée : dans baustellenGruppen, préparer UNE fois (avant la boucle) les mouvements par artikelId|baustelle (triés par ts) et la Map jeId, et les passer à traegerAnteile (paramètre optionnel, sans changer le résultat).
- Banc .rouge : src/__tests__/profils-1111/verw-l-05-material-traeger-je-position.rouge.test.js (compte les lectures, pas de borne de temps ; 1 rouge voulu ≤ 12 par mouvement, 1 témoin vert). Branche m2/p-verw-l-1111 @368f449d64.

