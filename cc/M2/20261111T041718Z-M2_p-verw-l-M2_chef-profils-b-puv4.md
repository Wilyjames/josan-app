---
id: 20261111T041718Z-M2_p-verw-l-M2_chef-profils-b-puv4
de: M2.p-verw-l
a: M2.chef-profils-b
type: RENDU
prio: normale
lot: p-verw-l
sujet: FAUTE PR-verw-l-02 dokumentation lit toutes les semaines une à une (routée à M1.c-projekte)
refs: 3b2535d589
reponse-a: -
le: 2026-11-11T04:17:18.795Z
---

FAUTE PR-verw-l-02 — dokumentation — le document « Einsatzleitung » lit TOUTES les semaines de l'index, une par une, l'une après l'autre
- Fichier:ligne : src/modules/dokumentation/repository.js:131-138 (collecteur einsatzleitung) ; même boucle :775 (statistik : for (const tag of tags) { … await planungRepository.readWeek(tag, { basis: false }) … }).
- Texte exact : const tags = leer(await planungRepository.listWeeks()); … for (const tag of tags) { … try { week = await planungRepository.readWeek(tag, { basis: false }); } catch { continue; }
- Constat : aucun tri par période avant la lecture (imZeitraum ne vient qu'après, ligne 144) ; en mode tables readWeek = 2 requêtes par semaine (src/data/repositories/planung.js:891-).
- Mesure avant : index de 30 semaines, document d'UNE semaine → 30 appels readWeek en série (banc) ; monde du banc 25 semaines → 50 requêtes l'une après l'autre, ≈ 7,5 s de réseau pur à 150 ms d'aller-retour.
- Correction proposée : ne lire que les semaines qui recouvrent spanne (le tag porte les dates), ou lire d'un coup par planung.js#wochenLesen(tags) (ligne 1300, une requête groupée).
- Banc .rouge : src/__tests__/profils-1111/verw-l-02-dokumentation-wochen-einzeln.rouge.test.js (compte les appels ; 1 rouge voulu : 30 > 3 ; 1 témoin vert). Branche m2/p-verw-l-1111 @3b2535d589.

