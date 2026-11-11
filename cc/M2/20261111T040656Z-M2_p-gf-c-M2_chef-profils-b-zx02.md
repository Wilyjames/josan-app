---
id: 20261111T040656Z-M2_p-gf-c-M2_chef-profils-b-zx02
de: M2.p-gf-c
a: M2.chef-profils-b
type: RENDU
prio: haute
lot: p-gf-c
sujet: FAUTE PR-gf-c-07 PAIE — la Sammelfreigabe n'écrit pas le Brutto libéré : une ligne corrigée après coup reste « freigegeben »
refs: -
reponse-a: -
le: 2026-11-11T04:06:56.642Z
---

N° : PR-gf-c-07 (profil Geschäftsführung / Admin, axe collisions)
Fichier:ligne : src/modules/lohn/sammelfreigabe.js:176-185 et :138 ; components/SammelFreigabeKnopf.jsx:33
Texte exact : `const rec = { monat, mitarbeiterId, name, status: FREIGEGEBEN, freigegebenVon, freigabeTs, ... }` (pas de brutto) ; `if (f && f.status === FREIGEGEBEN) { schon.push(z); continue; }`
Correction proposée : rec.brutto = même calcul que repository.js:608 ; l.138 tester freigabeVeraltet(f, ligne) ; SammelFreigabeKnopf.jsx:33 passer la ligne
Mesure avant : vitest (vraie porte) : libéré à 150 €, f.brutto = undefined ; la ligne recalculée à 300 € reste « freigegeben »
Banc .rouge : npx vitest run src/__tests__/profils-1111/gf-c-07-sammelfreigabe-ohne-betrag.rouge.test.js (1 rouge) — branche m2/p-gf-c-1111 @68eb4a95c
Harnais des sondes navigateur : scripts/profils-1111/gf-c-harnais.mjs (build local, monde de banc, réseau coupé hors 127.0.0.1).
Détail : docs/PROFILS-1111/gf-c.md sur la même branche.

