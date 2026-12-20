# `gate-sweep:refus_am_zustand_1122` — dans le Gate Sweep, un refus de second clic doit parler de l'état relu

M8.p6, nuit du 22.11.2026 (n°607 ; réécriture sur la prod 444f0ee967 de `refusAmZustand`, l4c-k12 @db18d2a9a5,
écrit le 15.10 et jamais posé). **Interrupteur de l'OUTIL** `scripts/v10/gardes/gate-sweep.mjs` : aucune ligne de
l'app, aucune lecture d'`app_config`, aucune migration, aucune donnée.

## Le défaut

Pour la colonne « DOUBLE CLICK », `IDIOM.refus` compte n'importe quel `throw` placé après la relecture de l'état comme
la garde du second clic. Une validation d'ARGUMENT (`if (!clean(text)) throw`, `if (fehler) throw`,
`if (!(m > 0)) throw`, un mois fermé) refuse le PREMIER clic autant que le second : elle ne dit rien de l'état déjà
posé. Le registre `src/diagnose/gate-sweep.json` montre donc des verts sans garde de rejeu.

## Ce que fait l'interrupteur

| valeur | effet |
|---|---|
| **AUS** (défaut ; variable absente ou autre que `an`) | la mesure d'aujourd'hui, cellule pour cellule ; l'empreinte `KRITERIEN` est inchangée (le registre en place reste valide) |
| **AN** | un `throw` ne compte comme refus de second clic que si sa condition (sa ligne ou une des quatre au-dessus) cite une valeur issue de la relecture (lue, ou dérivée de proche en proche) ; refusé, il ne retombe pas sur la voie du retour conditionnel ; `KRITERIEN.gelernt` nomme `refusAmZustand` |

Allumer : `balayen(SRC, { refusAmZustand: true })`, ou `GATE_SWEEP_REFUS_AM_ZUSTAND_1122=an` dans l'environnement du
banc qui écrit le registre (`src/__tests__/gate-sweep.test.js`). Éteindre : retirer la variable. Le registre n'est
**pas** régénéré par ce lot : sous AN, la garde de mémoire verra l'empreinte changer, et c'est à la pose de le réécrire.

## Mesure sur la prod (AUS → AN)

46 cellules DOUBLE CLICK bougent, aucune autre cellule :
- **8 vert → rouge** (aucune garde ne parle de l'état relu) : `anschlaegeRepository.aendern`,
  `sonstigeAntraegeRepository.antragLoeschen`, `fahrgemeinschaftRepository.anlegen`, `kraftstoffRepository.chatSenden`,
  `kraftstoffRepository.doppelbelegFreigeben`, `fuhrparkAbzugRepository.bestaetigen`,
  `materialRepository.rueckgabeEinreichen`, `verwaltungRepository.psaBestellungSpeichern` ;
- **1 vert → ohne** (D2) : `lnManagementRepository.boxNeuZuordnen` ;
- **37 restent vertes** mais citent leur vraie garde (`if (!alt) return { … schon: true }`, `if (gleicherRuf) return`…)
  au lieu de « Grund ist Pflicht » ou d'une validation.

Les quatre portes de création visées en octobre (`fahrzeugAnfrageStellen`, `zielSpeichern`, `inventarSpeichern`,
`psaArtikelSpeichern`) ont depuis une garde que la règle reconnaît : elles restent vertes.
À relire par CTRL : quelques preuves déplacées citent une ligne voisine plutôt qu'une garde nette
(`zeitbefundRepository.qualifizieren` :160, `backup.*` :860) — mesuré, non jugé ici.

## Banc

`src/__tests__/m8-nuit-1122/gate-sweep-refus-am-zustand.test.js` (21 cas) : AN = les 8 rouges, 3 témoins verts ; AUS =
les 8 verts d'aujourd'hui, `KRITERIEN` sans le critère, aucune cellule hors DOUBLE CLICK changée.
ROUGE 10/21 sur 444f0ee967 → VERT 21/21. Voisins : `gate-sweep.test.js` 41/41 ; lauf4 (liens, heritage, liens-format,
kontrollen, leser-anker-poser) 64/64.
