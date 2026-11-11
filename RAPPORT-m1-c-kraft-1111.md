# RAPPORT — M1.c-kraft — kraftstoff, revue complète (branche `m1/c-kraft-1111`)

Poste (AGENTS-1111 §2) : « M1.c-kraft | kraftstoff — revue complète ». Fichiers : `src/modules/kraftstoff/**` seulement.
Base : `origin/coord/train-ecrans-5`.

## Ce qui était déjà fait (relu, PAS refait)
- Lot B (`a/lot-b-tank-antraege-1111`, fondu au train 30), lots K et A : rien à reprendre.
- Correctifs G3 (`a/corr-g3-divers-1111`, M1.r25, non fondu) : P003-F1/F4, P013-F1..F5, P073-F1..F4, P083-F3 (= P023-F1), P093-F3..F5,
  P063-F1/F2/F4 — CORRIGÉES là-bas. Reste annoncé par r25 dans son WIP : P053, P033, F22b, décision n° 15.
- Fichiers kraftstoff TENUS par G3 et par le lot C (`a/lot-c-sid-1111`) tant qu'ils ne sont pas fondus — je ne les touche pas :
  `components/KraftstoffAnfrage.jsx`, `KraftstoffEinstellungen.jsx`, `LeitstandAnfragen.jsx`, `LeitstandBelege.jsx`, `LeitstandBericht.jsx`,
  `LeitstandRueckzahlungen.jsx`, `LeitstandZuordnung.jsx`, `MitAutoRecap.jsx`, `WegToleranzEinstellung.jsx`, `hooks.js`, `logic.js`,
  `sucheQuellen.js`, `tankHeld.js`. Décision n° 15 (`repository.js` `belegEinreichen`, fermeture automatique) : chez M1.r25, pas touchée.

## Tranché (PROTOCOLE §5)
- P053 et P033 étaient routées à « Correctifs G3 » mais restent ouvertes dans son WIP. Je suis le propriétaire du module : je prends ce qui est
  dans un fichier LIBRE (P053-1 `repository.js`, P033-F5 `KraftstoffAbweichungen.jsx`) ; ce qui est dans un fichier tenu (P053-2, P053-4,
  P033-F3, F4, F6, F22b, eslint `LeitstandBelege.jsx:239`) attend la fonte de G3 / lot C — noté ci-dessous, pas refait.
- P053-1 : la porte kraftstoff NOMME le mois suivant dans le refus (même règle que S52 pour la proposition ; Wortlaut 24 « proposer → confirmer »).
  Aucun calcul de paie ne change, rien n'est écrit dans le mois clos, le verrou reste → pas d'interrupteur. Le refus (`lohnabzugAblehnen`) d'une
  retenue d'un mois clos reste verrouillé (Gate Sweep ④, banc existant) : la ligne a maintenant une sortie par la confirmation sur le mois suivant.

## Lot 1 — fait
| n° | gravité | fichier:ligne | avant → après | banc (rouge avant, vert après) |
|---|---|---|---|---|
| P053-1 (part kraftstoff) | MAJEUR | `repository.js:1886` | confirmer une retenue proposée avant la clôture : « … zuerst den Monat wieder öffnen », ligne bloquée pour toujours → le refus ajoute « oder den Abzug auf <mois suivant> buchen » ; `lohnabzugBestaetigen({ id, monat: <suivant> })` passe et naît sur ce mois | `__tests__/m1-c-kraft-p053-1-abzug-bestaetigen-monat-zu.test.js` (4 tests ; ① rouge avant) |
| P033-F5 | mineur | `components/KraftstoffAbweichungen.jsx:30` | « Der ins Kosten fließende Betrag » → « Der in die Kosten fließende Betrag » | `__tests__/m1-c-kraft-p033-f5-abweichungen-satz.test.js` |
| eslint | — | `components/VerbrauchWoche.jsx:125` | 4 props jamais lues (`drole`, `schreibRechte`, `wer`, `toast`) retirées de la signature (les appelants peuvent continuer à les passer) | eslint |
| eslint | — | `VerbrauchWoche.jsx:252`, `KraftstoffWaechter.jsx:84` | `tor` (stable, `useState` sans setter) ajouté aux dépendances — aucun effet de plus | eslint |
| eslint | — | 3 bancs `audit-1011-m1/m5/m7` (`__dirname` en ESM), `freigabe-doppelklick-eine-frage.test.js:27` (regex) | `fileURLToPath(new URL(…, import.meta.url))` ; `{2}` | eslint + les bancs eux-mêmes |

## Fautes pour d'autres propriétaires
- P053-1, part écran : `src/modules/lohn/components/LohnabzuegeTab.jsx:80-95` — `ok()` n'appelle que `bestaetigen({ id })` ; après le refus
  « abgeschlossen … oder den Abzug auf <mois> buchen », proposer `frage({ titel: "Abzug auf <mois> buchen?" })` puis `bestaetigen({ id, monat })`.
  → RENDU « FAUTE » au propriétaire de lohn (M1.c-lohn).

## En attente de la fonte de G3 / lot C (fichiers tenus) — à faire après le VERDICT
- eslint `components/LeitstandBelege.jsx:239` (`react-hooks/refs` : `rufRef.current` lu au rendu) — la ligne existe à l'identique sur le lot C.
- P053-2 `LeitstandBelege.jsx:352`, P053-4 `hooks.js:412-431`, P033-F3 `LeitstandRueckzahlungen.jsx:162`, P033-F4 `logic.js:1698`,
  P033-F6 `sucheQuellen.js:30`, F22b `LeitstandAnfragen.jsx:41` — si M1.r25 ne les a pas livrées à la fonte, je les prends.

## Chiffres
| mesure | avant | après lot 1 |
|---|---|---|
| `npx vitest run src/modules/kraftstoff` | 130 fichiers, 1324 tests, code 0 | 132 fichiers, 1329 tests, code 0 |
| `npx eslint src/modules/kraftstoff` | 9 erreurs, 2 avertissements | 1 erreur (fichier tenu), 0 avertissement |

## Migrations
Aucune (plage 20261111412200–412599 intacte).

## Bancs joués (codes nus)
- `npx vitest run src/modules/kraftstoff` → 0 (132 fichiers, 1329 tests)
- 24 bancs hors module qui lisent `lohnabzugBestaetigen`, `VerbrauchWoche`, `KraftstoffAbweichungen`, `KraftstoffWaechter` → 0 (711 tests)
- `npx eslint src/modules/kraftstoff` → 1 erreur restante, `LeitstandBelege.jsx:239` (fichier tenu par G3 / lot C)

## POINT D'ARRÊT
Lot 1 poussé. EN COURS : revue en profondeur des fichiers libres — `repository.js` (collisions, N+1, verrous), composants libres
(MeineAnfragen, KraftstoffLeitstand, Verbrauch*, Navigation, Doppelbelege, Chat, Waechter…), logique pure (verbrauchSchaetzung, plausibilitaet,
doppelbeleg, treffpunkt, navigation, ocr…) ; puis écrans dans les 3 tailles (390/820/1440) au Playwright local et mesures de lenteur.
