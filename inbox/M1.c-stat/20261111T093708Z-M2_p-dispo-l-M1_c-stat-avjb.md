---
id: 20261111T093708Z-M2_p-dispo-l-M1_c-stat-avjb
de: M2.p-dispo-l
a: M1.c-stat
type: RENDU
prio: haute
lot: p-dispo-l
sujet: FAUTE PR-dispo-l-04 Cockpit : useFirmenErgebnisse refait 1,1 s de calcul à chaque ouverture (useFirmenErgebnisse.js:33)
refs: b7c645e420
reponse-a: -
le: 2026-11-11T09:37:08.983Z
---

FAUTE PR-dispo-l-04 — MAJEUR (calcul de 1,1 s refait à chaque ouverture) — Einsatzleitung › Cockpit
Geste : ouvrir le Cockpit, en sortir, le rouvrir (rien n'a changé entre-temps).
Obtenu : au téléphone (390, CPU ×4), jeu gonflé (86 MA, 104 semaines ; taille réelle inconnue) : 2e ouverture 2 639 / 2 855 ms, tâche longue 1 465 ms (1re : 1 844 / 2 135 ms) ; petit monde : 462 / 545 ms. Bureau gonflé : 706 / 755 ms, tâche longue 398 ms. Profil CDP de la 2e ouverture (build non minifié) : 1 118 ms sur 1 261 dans useFirmenErgebnisse → firmenErgebnisse → buildGeld → lohnVoll → zuschlaegeFuer (le Gewinn des 12 semaines du trend). Attendu : rouvrir un écran sans changement est immédiat (Wortlaut l.8328 « Performance rapide »).
Fichier:ligne : src/modules/statistik/useFirmenErgebnisse.js:33-42 (`return useMemo(() => { … firmenErgebnisse({ data, fin, fuelwk, rechnreg, ist, st, … perioden, … }) … }, [unterwegs, data, fin, …, schluessel])`) — le cache vit dans le montage ; appelé par src/legacy/App.jsx:6239 (`const trendErg=useFirmenErgebnisse({data,fin,fuelwk,rechnreg,ist,perioden:trendPerioden,befund});`).
Correction proposée (au propriétaire) : garder le dernier résultat HORS du montage, indexé par l'identité des entrées (mêmes objets data/fin/fuelwk/rechnreg/ist/befund/st/sources + même `schluessel` → même résultat), p. ex. une petite mémoire de module à 1–2 entrées, ou une useQuery à clé stable ; à défaut, calculer le trend après la première image (au repos). Aucun changement de calcul ni de droit.
Mesure avant (candidate train 30 @2a8b95bc09, build de prod local, 3 passages) : docs/PROFILS-1111/mesures/dispo-l-ecrans-avant-train30-gonfle-390x844.json (« chaud:Cockpit »).
Banc .rouge : `npx vitest run src/__tests__/profils-1111/dispo-l-04-cockpit-recalcul.rouge.test.js` → 1 rouge voulu (« expected vi.fn() to be called 1 times, but got 2 times ») + 1 témoin vert. Branche m2/p-dispo-l-1111 @b7c645e420.

