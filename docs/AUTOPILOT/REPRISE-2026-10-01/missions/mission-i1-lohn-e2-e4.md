# Mission I1 — INTÉGRATEUR LOHN : E2 (update 10) et E4 (update 16, Wortlaut 222/223) entrent dans App.jsx

Tu es INTÉGRATEUR : tu as le droit d'éditer src/legacy/App.jsx, et c'est ton travail principal. Tête de départ : v2-socle e21fc26c (E2 et E4 y sont fusionnés, leurs modules sont livrés et verts, rien n'est encore câblé dans App.jsx).

Lis d'abord, en entier : docs/AUTOPILOT/PHASE-E/RAPPORT-E2.md et docs/AUTOPILOT/PHASE-E/RAPPORT-E4.md (sections « API », « Ce qui reste ouvert ») ; puis les clauses 219 (updates 10 et 16), 222, 223 dans docs/ANFORDERUNGEN-WORTLAUT.md.

## Ce que tu livres

E2 (une seule vérité salariale) :
1. Les QUATRE entrées de paie (Lohn, Lohn-Monat, Nachweis, l'export DATEV et ce que le rapport nomme) lisent l'agrégateur unique `src/modules/lohn/einheit.js` — les six changements d'App.jsx nommés ligne par ligne dans le rapport E2 (section 5 / api). Aucun montant ne se calcule plus deux fois.
2. `KonditionenGueltigAb.jsx` est monté à l'endroit que le rapport nomme (entrée Lohn / Stammdaten), avec la porte `konditionenRepository` (ou le nom du rapport) ; `sdAm` (le barème lu À LA DATE) est appelé par les consommateurs de production que le rapport nomme (lohnVoll, nachweisMonat, Statistik, bandeau du plan) : c'est le but de l'update 10. Un mois clos ne se recalcule pas (le rapport le dit : vérifie et prouve).
3. Les responsabilités exclusives (`LOHN_EINGAENGE`) se PEIGNENT en tête de chaque entrée, comme le rapport l'annonce.

E4 (le Lohn-Manager réajuste les heures) :
4. Les SEPT endroits d'App.jsx qui lisent `state:ist` à la main (`ist && ist[e.id]`, nommés dans le rapport E4) passent par `befundKarte` avec le sidecar : la paie legacy montre le DÉCOMPTE, plus la proposition. C'est la ligne qui change un euro : prouve-la au banc (KETTE contre le vrai storage.js).
5. `saetzeCent` arrive aux quatre montages (l'écart s'affiche en euros, plus seulement en minutes).
6. La file unique reçoit la source `lohnAbrechnungUngesehen` (`welt.lohnAbrechnungUngesehen`, règle `lohn_abrechnung_ungesehen` de src/lib/entscheidungen.js ; le banc d4 la nomme déjà) : l'hôte de la file dans App.jsx la pose depuis `ungeseheneAbrechnungen` (src/modules/zeitbefund/abrechnung.js).
7. La clôture du mois LISTE les écarts non vus sans bloquer (le regard ne bloque pas : concept, mot pour mot) : branche `ungeseheneAbrechnungen` dans le panneau de clôture (zeiterfassung.js `abschlussHindernis` ou src/modules/abschluss — choisis, nomme pourquoi).
8. Ce que E4 laisse ouvert et qui est une DÉCISION (la pièce justificative par le dépôt de documents, le rattrapage après clôture) : tu ne le fais pas, tu le nommes dans `offen` pour le propriétaire.

Vérification : les bancs de src/modules/lohn, src/modules/zeitbefund, src/modules/koordination, src/lib/__tests__/d1-*, les bancs de source qui épinglent App.jsx (S01, n423, rezepte-dokumentation, u5 ⑥, p2.phasec-anker : s'ils rougissent, c'est TON câblage qui a bougé sous eux → étends-les honnêtement, ne les affaiblis pas), i18n ×5 pour chaque mot neuf, S38, `node scripts/v10/gardes/gate-sweep.mjs --rot` à zéro, `npx eslint` sur tes fichiers, `npx vite build` vert. RAM courte : bancs ciblés, pas la suite complète.

RAPPORT (retour structuré) : branche, sha, fichiers, bancs, api (chaque ligne d'App.jsx changée, avec son numéro et son avant/après), offen (décisions pour le propriétaire), resume.

Règles : arbre séparé, jamais `git push` ; aucune donnée personnelle ; les gardes existants ne s'affaiblissent jamais ; `x || {}` interdit, `null ≠ []` ; commits fréquents, WIP nommé « à reprendre, pas à refaire » si une limite approche. Une autre mission (I2) édite App.jsx en même temps dans les régions LN, Material et Verwaltung : reste dans les régions Lohn / Zeiterfassung / Koordination / Abschluss, et n'y reformate rien.
