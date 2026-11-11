---
id: 20261111T092520Z-M1_r29a-M1_chef-revues-nhma
de: M1.r29a
a: M1.chef-revues
type: RENDU
prio: haute
lot: r29
sujet: WAGON 2 verwaltung a/corr-verwaltung-1111 @28429172e2 (merge-tree propre, bancs 0)
refs: -
reponse-a: -
le: 2026-11-11T09:25:20.710Z
---

WAGON 2 — poste 29 correctifs verwaltung (M1.r29a, seul propriétaire des 3 tiers)
- branche : a/corr-verwaltung-1111 · tête 28429172e2 (poussée)
- sur origin/coord/train-ecrans-5 @7e8b6d789f : devant 49 / derrière 493 ; git merge-tree --write-tree : PROPRE (003c6f9f3f), aucun conflit
- fusionnés (merge) : m1/r29b-1111 @037a878232, m1/r29c-1111 @ba7b96a4a5 (+ tiers 1 31a111af6 R29A-1, 567f0856c R29A-2, a6cfe695a R29A-4 écran + R29A-5)
- corrections neuves (rouge avant / vert après) : 729712697 R29A-4 porte (basis) ; 08183f911 F22b eslint (3) ; 290cccd73 PR-verw-c-07 (2 entrées Personalakte → 1) ; 0fc35729b P096-03 TRANCHÉE acceptée (Wortlaut l.10, l.1338 ; par analogie datencenter unterlageAnfordern ; médical tu) ; ba22cc43e P041-V5 canaux manuell/tausch ; c95ce2b8b insertion r29b repliée (funktionenRepository 246 lignes : lauf4/kontrollen ① ⑦ re-verts) + banc n404-suite ré-ancré après P096-09 (wagon 1 l'aurait fait rougir au train)
- bancs : vitest src/modules/verwaltung + src/__tests__/corr-verwaltung-1111 + S201-6 + 45 lecteurs hors dossier → 0 (185 fichiers, 2335 tests) ; npm run build → 0 ; eslint verwaltung + corr-verwaltung-1111 --quiet → 0
- fichiers hors verwaltung : src/__tests__/bugs947/l12/S201-6.test.js (wagon 1), src/components/__tests__/band-nennt-was-wartet-n404-suite.test.js (1 ligne). App.jsx / styles.js / roles.js / src/lib non touchés. Gel lot C : aucun fichier commun.
- migrations : aucune ; interrupteur : aucun
- à router : PR-verw-c-06 (unterkunft/repository.js, même message M2.p-verw-c) → M1.r28
- POINT D'ARRÊT : RAPPORT-a-corr-verwaltung-1111.md « Reprise M1.r29a » ; suite = étape 4 (App.jsx:18752 mailGleich à confirmer → FAUTE A.u-app1 ; revue VerwaltungBereich.jsx ; CSS 390/820/1440 ; lenteur)

