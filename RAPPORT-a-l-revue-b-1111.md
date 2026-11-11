# RAPPORT — a/l-revue-b-1111 (A.l-revue-b, part B de la revue lib)

Branche neuve depuis `origin/claude/coord-trains-27-28-pamhni` @2a8b95bc09 (candidate du train 30 ; le train 30 n'était pas encore poussé sur `coord/train-ecrans-5` @ac82d59cc9 au démarrage).
Part B : racine de `src/lib` en f, g, h, i, k (sauf les fichiers tenus par d'autres fenêtres), `src/lib/dokument/**`, `src/lib/vorschau/**`, et leurs bancs.
Aucune migration (aucun numéro utilisé). Aucun geste prod/staging. Aucune PR.

## LOT 1 — FAIT (vert)

| n° | faute | fichier | commit | banc |
|---|---|---|---|---|
| 1 | P020-F2 — un document né du plan sans geste n'est plus signé du nom de la personne connectée dans le Verlauf (« Wochenplan (automatisch) ») | `src/lib/dokument/ablage.js` | c75426526 (cherry-pick -x de 9354d97370, a/corr-lib-sous-dossiers-1111) | `src/__tests__/corr-lib-sous-dossiers-1111/p020-f2-verlauf-geburt-ohne-geste-akteur.test.js` |
| 2 | T13 (audit mod-lib 7) — « BÜP » écrit en Unicode décomposé (macOS/Excel) est reconnu comme fonction | `src/lib/funktionen.js` | 9c85ab1b0 (repris de 6d12f7208, fichiers de la part seulement) | `src/__tests__/l-revue-b-1111/t8-t13-emoji-nfd.test.js` |
| 3 | T8 (audit mod-lib 7) — le bandeau de collision ne coupe plus un émoji en deux (« � ») | `src/lib/kollisionsText.js` | 9c85ab1b0 | idem |
| 4 | P094-01 (MAJEUR, reste à faire n°5 de rev-lib) — une saisie GARÉE (fusion H2 refusée) ne se dit plus « Jemand anderes hat inzwischen gespeichert — … wird automatisch zusammengeführt und gesendet » : une phrase par cause, toutes « … — bitte prüfen » | `src/lib/kollisionsText.js` | febc77a23, cf36ded02 | `src/__tests__/l-revue-b-1111/p094-01-geparkt-sagt-nicht-automatisch.test.js` (banc .rouge de a/parcours-094-1111 repris + 2 cas) ; `src/__tests__/h2bis/h2bis-tour6.test.js` mis à jour |
| 5 | P099-04 (MAJEUR, reste à faire n°6 de rev-lib), part lib — deux fonctions maison au même code : la première garde le code (« un code existant n'est jamais écrasé »), la seconde est refusée (« Dieser Code ist in der Liste schon vergeben. ») | `src/lib/funktionen.js` | febc77a23 | `src/__tests__/l-revue-b-1111/p099-04-funktion-code-doppelt.test.js` (banc .rouge de a/parcours-099-1111 repris) |
| 6 | F27, côté lecteur — une pièce qu'on n'a pas pu lire (hors ligne, 503) n'est plus dite « fehlt » : `getFileStand(id)` rend `da / fehlt / nicht_lesbar` ; `dateiEmpreinte` (Nachweis-Paket) dit « nicht_lesbar » (« Speicher nicht erreichbar: Datei ungeprüft. ») au lieu de « Datei nicht mehr im Speicher. » | `src/lib/files.js` | 9e29ea0bf | `src/__tests__/l-revue-b-1111/f27-getfile-hors-ligne.test.js` (6 cas, `sGet` réel) |
| 7 | P098-2 (MAJEUR), part lib — `prepFile(file, max, { erlaubt })` refuse un type hors liste AVANT toute lecture (« Nur PDF oder Foto ») ; sans `erlaubt`, rien ne change | `src/lib/files.js` | e2df8fe4d | `src/__tests__/l-revue-b-1111/p098-2-prepfile-erlaubt.test.js` (banc .rouge de a/parcours-098-1111 repris) |
| 8 | L-P028-K1 — la clé de la cloche s'appelle « Benachrichtigungen » dans le bandeau (plus « state:notifv2 ») | `src/lib/kollisionsText.js` | e2df8fe4d | `src/__tests__/l-revue-b-1111/l-p028-k1-notifv2-hat-einen-namen.test.js` |
| 9 | P091-3 = P094-01 — `geparktSatz(ursache)` exporté : la phrase d'une saisie garée, sans le mot « automatisch » (exigé par le banc .rouge de 091) | `src/lib/kollisionsText.js` | e2df8fe4d | `src/__tests__/l-revue-b-1111/p091-3-geparkt-satz-ohne-automatik.test.js` (banc .rouge de a/parcours-091-1111 repris) |

### Rejeu de a/rev-lib-1111 sur la part B
Des 43 commits devant la candidate, UN seul touche la part B : 6d12f7208 (mod-lib 7), qui touche aussi 7 fichiers d'autres parts. Repris à la main pour `funktionen.js` et `kollisionsText.js` seulement, avec un banc neuf limité à T8 et T13 (le banc d'origine `t5-t12-texte-suche-adresse.test.js` importe les fichiers des autres parts : il monte avec eux). Les deux « reste à faire » de rev-lib sur la part B (P094-01, P099-04) sont faits ici. `src/lib/dokument/**` : rev-lib n'y a rien (les écarts vus au diff sont la candidate, plus récente).

### Décisions tranchées (PROTOCOLE §5)
- **P094-01, les phrases** (la revue notifications devait les écrire, P091-3 : aucun commit vu). Par analogie avec les phrases H2-ter accordées (`docs/AUTOPILOT/VT2609/LAUF-4/RAPPORTS/H2-TER/PHRASES.md`, « … — bitte prüfen ») :
  `vorab_ohne_ausgangsstand` → « Beim Schließen der Seite gesichert, noch nicht gesendet — bitte prüfen » ; `ohne_ausgangsstand` → « Auf dem Server steht inzwischen etwas anderes — bitte prüfen » ; `positionell` → « Die Reihenfolge wurde inzwischen geändert — bitte prüfen » ; `liste_ohne_id` → « Dieselbe Liste wurde inzwischen geändert — bitte prüfen » ; cause encore inconnue → « Wartet auf deine Entscheidung — bitte prüfen ». La phrase de la collision ordinaire (non garée) ne change pas.
- **P094-01, phrase du routeur M1 non reprise** : le routeur proposait une phrase unique « Nicht automatisch zusammengeführt — bitte prüfen und senden oder verwerfen ». Elle contient « automatisch » : le banc .rouge de a/parcours-091-1111 (`not.toMatch(/automatisch/i)`) resterait rouge. Les phrases par cause verdissent les DEUX bancs (091 et 094). Pour `src/components/OfflineLeiste.jsx:416` (M1.c-components) : appeler `geparktSatz(x.geparkt.ursache)` de `lib/kollisionsText.js` — même phrase, mot pour mot.
- **Rejeu « jamais à la main »** : les deux lignes reprises de 6d12f7208 sont octet pour octet celles du commit (même empreinte du diff sur `funktionen.js` + `kollisionsText.js`) ; `git checkout <commit> -- <fichier>` aurait ramené les fichiers 495 commits en arrière.
- **Messages de commit** : les commits 9c85ab1b0, febc77a23, le commit « l-revue-b 3 », cf36ded02 et 03a8d698f portent encore une ligne Co-Authored-By / lien de session (poussés avant la consigne ; non réécrits, aucun force-push). Plus aucune depuis e2df8fe4d.
- **Banc h2bis tour 6** : il épinglait l'ancienne phrase pour une entrée garée « positionell » (la faute même). Son attente suit la correction ; son témoin « les autres motifs ne changent pas » porte maintenant sur la collision non garée. Ce n'est pas une borne.
- **P099-04** : le refus est jugé par IDENTITÉ de la ligne dans `sd.funktionen` (un brouillon hors liste n'est pas refusé) ; sans `sd`, rien ne change (les appels actuels d'`App.jsx:19020/19027` passent sans `sd`). L'AFFICHAGE (« aktiv » sur la seconde ligne, App.jsx:19020) reste à A.u-app1 : passer `sd` à `eigeneFunktionPruefen(f, sd)` suffit.
- **F27** : je ne change pas ce que `sGet` rend ; `getFileStand` lit `leseFehlerFuer("file:<id>")`, que l'attrapeur de `sGet` renseigne déjà. Accord écrit à A.l-storage (bus, id 20261111T035709Z-A_l-revue-b-A_l-storage-y2vm) ; sans réponse il est tenu pour acquis. `getFile` garde sa forme (37 appelants hors de ma part) ; les modules qui veulent distinguer « fehlt » de « nicht lesbar » ont maintenant `getFileStand`.

### Boîte du bus
- 20261111T035251Z…ekhe (M1.r15a, P028-1 `assistent/auftragKatalog.js`) : hors part B → transféré à A.l-revue-a (id …zp6y) ; `auftragLauf.js` est à A.l-f19.
- 20261111T035249Z…ujaj (M1.r15a, P027-2 `audit/nichtkonformitaeten.js`) : hors part B → transféré à A.l-revue-c (id …4hkk) ; déjà corrigée sur corr-lib-sous-dossiers 29f49f8d4.

## BANCS (codes nus)
- `npx vitest run src/__tests__/l-revue-b-1111` (4 fichiers, 19 cas) : 0
- P020-F2 `src/__tests__/corr-lib-sous-dossiers-1111/p020-f2-…test.js` : 0
- Lecteurs de `kollisionsText`, `haltZeile`, `files.js`, `getFile`, `dateiEmpreinte` + mes bancs, 68 fichiers / 1055 cas @cf36ded02 : 0
- Lecteurs de `funktionen`, `kollisionsText`, `dokument/ablage` + `src/lib/dokument` + `src/lib/vorschau`, 352 fichiers / 5619 cas (lancé @9c85ab1b0, pendant les commits 2 et 3) : 1 — deux rouges :
  - `src/__tests__/bugs947/l15/josan-v2-001-app-state-rechte-serverseitig.test.js` ⑥ : ROUGE SUR LA BASE (rejoué sur 2a8b95bc09 nu : même rouge, 121 ≠ 122 lignes de la matrice des droits ; pas mes fichiers).
  - `src/__tests__/h2bis/h2bis-tour6.test.js` : dû à P094-01, corrigé en cf36ded02 (vert dans la série de 68).
- Lecteurs de `funktionen`, 225 fichiers / 4066 cas @cf36ded02 : 1 — seul rouge `josan-v2-001 … ⑥` (rouge sur la base).
- Lecteurs de `kollisionsText`, `haltZeile`, `schluesselText`, `files.js`, `prepFile` + mes bancs (7 fichiers), 80 fichiers / 1140 cas @e2df8fe4d : 0
- `npm run build` @e2df8fe4d : 0

## DÉFAUTS VUS HORS PART (non corrigés ici)
- `josan-v2-001 … ⑥` rouge sur la candidate 2a8b95bc09 (matrice clé → domaine du SQL : 121 lignes contre 122 au code) → propriétaire de `rechteKatalog.js` / semis SQL (A.l-f47 / A.q-seed).

## POINT D'ARRÊT
Lot 1 rendu (voir RENDU sur le bus). Suite : (a) borne vidéo de `files.js` quand M1.t-serveur envoie la valeur décidée ; (b) revue en profondeur de `src/lib/dokument/**` puis racine f–k (trois relectures en cours, constats à vérifier un à un, banc rouge avant chaque correction).
