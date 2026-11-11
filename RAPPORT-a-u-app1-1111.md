# A.u-app1 — file App.jsx du Lot C (branche a/u-app1-1111)

Base : `origin/a/lot-c-sid-1111` @13ea8ecf1a + merge de `origin/claude/coord-trains-27-28-pamhni` @2a8b95bc09 (candidate du train 30) → 7db290422.
Conflits de cette fusion, résolus : `src/styles.js` `.wm-zeit` (version du train, mêmes propriétés ; 21440 lignes), `SchichtDetail.jsx` l.61 (les deux imports sur la ligne), `supabase/baseline/manifest-abweichungen.json` (union ; 20261110121000 retirée comme au train 29 ; `db-manifest vergleich` : 0 écart).

Invariants à chaque commit : `src/legacy/App.jsx` 22520 · `src/styles.js` 21440 · `src/lib/roles.js` 1901. Aucune ligne insérée. Aucune migration. Aucun geste prod/staging. Seuls fichiers écrits : `src/legacy/App.jsx`, `src/__tests__/lot-c-app-1111/**`, ce rapport.

## 1. Fait (31 lignes d'App.jsx remplacées)

| Faute | État | Commit | Banc (`src/__tests__/lot-c-app-1111/`) |
|---|---|---|---|
| P067-3 / P057-1 (« Nachrichten » ignore le Postfach) | CORRIGÉE : `unread` = ancien compte + `usePostfachUngelesen` (même drole, même id de lecture que KommTeam) ; la ligne de la Lage ouvre Team quand le Postfach a du non-lu (`ungelesenView`) | c82f0b0a4, 8ea65d97c | p067-postfach-zahl-und-fokus |
| P067-2 (cloche « Neue Nachricht » → Anfragen) | CORRIGÉE : `<TeamChat fokusKonvId={chatZiel} onFokusVerbraucht>` | c82f0b0a4 | idem |
| P002-4 (« digital erfasst ✓ » de l'ancien MaPlan) | CORRIGÉE : bouton derrière `lnDigitalOk` (`lnMaDigitalErlaubt()`, décision n° 5) | c82f0b0a4 | p002-4-digital-nur-mit-tuer-und-ist-rueckfrage |
| saveIst (TRANCHÉ P062) | CORRIGÉE : `istRueckfrage` — l'app demande, ne bloque pas | c82f0b0a4 | idem |
| 075-2 (« abwesend » affiché Urlaub, décideur vide) | CORRIGÉE | 6fd4ad381 | p075-2-p035-1-p094-02 |
| P035-1 (« → offen » sans question) | CORRIGÉE : question + motif obligatoire | 6fd4ad381 | idem |
| P094-02 (Bestand « 5,5 » → 55) | CORRIGÉE : `ZahlFeld` ×3 | 6fd4ad381 | idem |
| 056-1 / P098-3 (groupe par maId) | CORRIGÉE dans App.jsx (`kopfName`) — sans module neuf | 6fd4ad381 | p056-lohnabrechnungen |
| 056-3 (double tap Hochladen) | CORRIGÉE : garde `upLaeuft`, écriture sur la valeur fraîche (up et del) | 6fd4ad381 | idem |
| 056-4 / P098-2 (type de fichier), part App | CORRIGÉE : refus avant `prepFile` | 6fd4ad381 | idem |
| 056-5 (mois « 2026-11 ») | CORRIGÉE | 6fd4ad381 | idem |
| P059-3 (Funktionszusatz négatif) | CORRIGÉE : refus dit, rien d'écrit | 8ea65d97c | p059-p099-04-eingaben |
| P059-4 (Vertragsvolumen ≤ 0) | CORRIGÉE : rien d'écrit | 8ea65d97c | idem |
| P099-04, part affichage (:19021) | CORRIGÉE : « Code ist schon vergeben » pour la seconde ligne | 8ea65d97c | idem |
| P055-F3 (:13408) | CORRIGÉE : le motif ne se demande qu'à qui peut corriger (`korrekturPruefen`) | 0d6154d05 | p055-f3-f6-p035-3-hinweise |
| P055-F6 (:13505) | CORRIGÉE | 0d6154d05 | idem |
| P035-3 / P025-F1 (:13502) | CORRIGÉE : texte tiré de `antragZiel` | 0d6154d05 | idem |

Déjà couvertes (vérifié, rien à refaire) :
- P057-2 : COUVERTE par 9ac12b3fd2 — la Lage reçoit `antraegeEntscheidbar:openAEnt` et `dispoErledigen` affiche `min(ent, an)`. La pastille du MENU garde `openA` (« à voir ») : c'est la question F25, déjà « pour Wilfrid ».
- P025-F6 (:13362/:13457) : COUVERTE par d53555c3dc (`berlinDatum` aux deux lignes).

Pourquoi sans interrupteur AUS :
- P059-3 / P059-4 refusent une SAISIE absurde (taux négatif, volume ≤ 0) ; aucun calcul ne change (la règle « Ein Stundensatz ist nie negativ » existe déjà, konditionen.js:162 ; lib/vertrag.js exige déjà > 0). Par analogie avec P059-2.
- P002-4 : le bouton échouait à chaque tap ; il n'est plus offert tant que la porte serveur ne l'admet pas (décision n° 5). Aucun droit retiré.
- P056-4 : la carte promettait déjà « PDF oder Foto ».

## 2. REFUSÉES / hors périmètre (préalable chez un autre propriétaire)

- P055-F1 (Vorschuss non compté dans « Anträge entscheiden ») : NON couverte par 9ac12b3fd2 (qui ne lit que state:antraege). Préalable : fonction pure `antraegeZuEntscheiden({antraege, sonstige, drole})` dans `src/modules/antraege/logic.js` (propriétaire M1.c-antraege) ; ensuite seulement App.jsx:4334/5683.
- P025-F4 (Tausch non compté) : même préalable que P055-F1.
- P025-F7 (deux onglets, décision écrasée) : préalable `src/modules/abwesenheit/repository.js:161-165` (`entscheiden` doit recevoir l'état vu) ; ensuite App.jsx:13409.
- P032-4 (Wochenbilanz « ohne LN ») : préalable `src/lib/woche.js:929/969` et `src/modules/ln/dossier.js:304-305` (option `dokumente`) ; ensuite App.jsx:12397/12360.
- P098-2, part `src/lib/files.js:16` (`prepFile({erlaubt})`) : à A.chef-lib (la part App est faite, le refus a lieu avant `prepFile`).
- P099-04, part `src/lib/funktionen.js:136/164` : à A.chef-lib (la part affichage est faite).

## 3. Bancs

`npx vitest run src/__tests__/lot-c-app-1111` → 0 (74 fichiers, 252 tests). Preuve rouge de chaque banc neuf : `LOTC_APP=<App.jsx d'avant> npx vitest run <banc>` → 1.
Bancs neufs : p067-postfach-zahl-und-fokus (6), p002-4-digital-nur-mit-tuer-und-ist-rueckfrage (8), p075-2-p035-1-p094-02 (8), p056-lohnabrechnungen (14), p059-p099-04-eingaben (9), p055-f3-f6-p035-3-hinweise (6).
Harnais complétés, mêmes assertions : p071-3-lage-handeln (`postUngelesen`), p078-f1-f2 (`upLaeuft`, type du fichier).
`npx eslint src/legacy/App.jsx src/__tests__/lot-c-app-1111` → 0 erreur. `node scripts/db-manifest.mjs vergleich` → 0 écart.

Rouges qui ne viennent PAS de cette branche (rouges sur `origin/claude/coord-trains-27-28-pamhni` @2a8b95bc09 seul, verts sur `origin/a/lot-c-sid-1111`) :
- `src/__tests__/v10.be-recettes-310.test.js` (1 test : MonatsAbschluss, `abschlussRepository.oeffnen`)
- `src/__tests__/lauf4/sceaux-morts-aucun-de-plus.test.js` (②)

Rouges de la BASE Lot C (rouges sur `origin/a/lot-c-sid-1111` @13ea8ecf1a seul, verts sur le train) — fichiers générés du lauf4 (drehbuch / registre), pas à moi (PROTOCOLE §7) :
- `src/__tests__/lauf4/kontrollen.test.js` ① (fichier de jour 2026-11-29 ≠ générateur)
- `src/__tests__/lauf4/liens.test.js` ⑦ ⑧ ⑨ (vérification sur la base Lot C en cours ; rouges dans ma passe complète)

Passe complète des bancs : en cours (les bancs lauf4 durent plusieurs minutes) ; pas encore de code. Build : pas encore joué.

## 4. POINT D'ARRÊT

- Jeton App.jsx tenu. Tête poussée : voir `git log -1 origin/a/u-app1-1111`.
- Prochain pas : mineurs restants de la file — 075-3 (vérifier 5643109239 avec son banc), 075-4 / F-080-7, F-080-6 (:17774), P049-F2 (:18973), P030-1 (:4986), P036-F1, P053-5 (:5891), P032-3 (:5726/6140), P028-1 (vérifier 07ed8e405a), P028-3, P025-F2 (:5216-5218) ; puis fin de la passe complète, build (≤ 140 assets).
- En attente d'un autre propriétaire avant la part App.jsx : P055-F1 / P025-F4 (antraege/logic.js), P025-F7 (abwesenheit/repository.js), P032-4 (lib/woche.js, ln/dossier.js).
- F1 paie (:16438) : reste derrière `lohn_grundlage_ausgleich` AUS, non touché.
