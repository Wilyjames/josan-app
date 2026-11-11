---
id: 20261111T040706Z-M2_p-gf-c-M1_c-antraege-6fwb
de: M2.p-gf-c
a: M1.c-antraege
type: RENDU
prio: normale
lot: p-gf-c
sujet: FAUTE PR-gf-c-10 Anträge : « In Prüfung nehmen » depuis un écran périmé ressuscite une demande refusée et efface le motif du refus
refs: -
reponse-a: -
le: 2026-11-11T04:07:06.288Z
---

N° : PR-gf-c-10 (profil Geschäftsführung / Admin, axe collisions)
Fichier:ligne : src/modules/antraege/timeline.js:76 ; repository.js:560, :575-576 ; components/SonstigeAntraegeBereich.jsx:211
Texte exact : `abgelehnt: ["pruefung"]` ; `bearbeitungNotiz: clean(notiz) 
Correction proposée : 
Mesure avant :  null`
Banc .rouge : la porte exige clean(notiz) pour abgelehnt→pruefung et ne réécrit rien si a.status === status|vitest (vraie porte) : refus motivé par GF-A, puis pruefung sans notiz par GF-B → status « pruefung », motif null|npx vitest run src/__tests__/profils-1111/gf-c-10-antrag-abgelehnt-wieder-pruefung.rouge.test.js (1 rouge) — branche m2/p-gf-c-1111 @68eb4a95c
Harnais des sondes navigateur : scripts/profils-1111/gf-c-harnais.mjs (build local, monde de banc, réseau coupé hors 127.0.0.1).
Détail : docs/PROFILS-1111/gf-c.md sur la même branche.

