# UN DOSSIER, DU PROBLÈME À LA PREUVE · ordre du Chef, 25.12.2026, 01:48 (« ok fait le concept »)

Source : étude « Le Planspiel avec SMART » (18 pages, lue en entier par COORD). Clé commune, NEUVE : `zwilling:dossier_1225` (livrée dans le code, allumée par COORD avec le train). Base : la tête de `c4/zug43-stand-0045`, puis `c4/zug44-…`.

## L'idée
Le même dossier s'ouvre dans Smart, dans la ville et chez Wily. Ce que la personne a choisi (postes, jours, étapes écartées) la suit à l'aller ET au retour. Elle voit ce qui est possible, ce que son appui va faire, puis la preuve que c'est réglé.

## Ce que COORD a tranché (volonté du Chef avant l'étude)
1. UN appui règle le problème. Les contrôles tournent derrière ; on n'ajoute ni étape, ni case à cocher, ni deuxième « Ja ».
2. Chaque dossier porte TOUS ses boutons de solution (registre `src/lib/zwilling/loesen`), avec les alternatives.
3. Le dossier vaut pour tout, pas seulement pour un poste ouvert : absence, véhicule, Tankbeleg, Leistungsnachweis, Unterkunft, Lohn, QM.
4. Entête, menu, navigation, « Start » : inchangés. Mots allemands courts, premium, clair et sombre, 390 et 1440. Jamais « validé » ni « erledigt » sans relecture.

## Le contrat (SMART-1 l'écrit en premier, les autres le lisent)
`src/lib/zwilling/dossier1225.js`, pur, essayé :
`{ id, art, titel, ort, dinge: [{ id, tag, von, bis, funktion, gewaehlt }], schritteAus: [id], variante: 'A'|'B'|'C'|null, planFassung, gelesenAm, modus: 'jetzt'|'simulation'|'vorschau'|'verlauf', zurueck: { view, reiter, filter, scroll } }`
Fonctions : `dossierOeffnen`, `dossierWahl`, `dossierPruefen(fassungNeu)` → `gleich | geaendert | weg`, `dossierZurueck`. En mémoire et sessionStorage (petit), jamais un nom dans la clé. Le changement de profil vide ce que ce profil n'a pas le droit de voir.

## Qui fait quoi
| Fenêtre | Part |
|---|---|
| SMART-1 | le contrat ci-dessus + « Smart » : « Im Zwilling ansehen » et « Probe starten » ouvrent AVEC le dossier ; le retour rend le filtre, la sélection, la position |
| LOTS-VILLE | la ville lit le dossier : panneau SMART à droite (lieu, postes cochés / ouverts, Machbarkeit, bouton plein, ligne « Wily · Was fehlt für … ? »), frise « Ausgangslage · Prüfen · Ergebnis », bandeau « Probe · Keine Änderung am Plan ». Elle répond ce qui est VRAIMENT à l'écran ; sinon « Gesamtansicht geöffnet » + « Fall wiederfinden ». Plus d'expiration muette à 90 s |
| SMART-2 | Machbarkeit à quatre réponses : « Bereit », « Mit Bedingung » (laquelle, qui la lève), « Gesperrt » (le motif + le plus petit changement qui aide), « Nicht geprüft » (source, heure, « Neu lesen »). Un service bloqué par deux motifs compte une fois |
| SMART-4 | « Was passiert nach dem Ja? » : Wochenplan (Posten füllen ou neuer Eintrag), Material, Unterkunft, Fahrten, Team informieren. Le doublon de « Drei Pläne » : une place ouverte se remplit, un bloc ne se crée que pour ce qui manque. Plan changé entre-temps : on recalcule, on n'écrit pas |
| SMART-3 | la preuve : après l'appui, relire le poste dans sa source ; « eingetragen / gesendet / zugesagt / geprüft » séparés ; un problème revenu rouvre le dossier ; une lecture ratée n'est jamais une réussite |
| JUMEAU-1 | les neuf moteurs en trois groupes repliables : Verstehen (Fristenvorschau, Auswirkungen, Machbarkeit), Entscheiden (Wochenziel, Planempfehlung, Ausfallsicherheit), Kontrollieren (Mehrkosten, Autopilot-Freigaben, Erfahrungswerte), chacun ouvert SUR le dossier. Animation : choix 180 ms, cadrage, liens utiles, résultat ; rien ne bouge sans événement ; mouvement réduit = état final |
| JUMEAU-2 | le même dossier pour les autres problèmes et profils : Tankbeleg, Leistungsnachweis, Unterkunft, Fahrzeug, Lohn, QM |
| JUMEAU-3 | téléphone 360/390 : un seul volet, lieu + jour + mode toujours visibles, Wily s'ouvre dans le même volet et rend le dossier en se fermant |
| S2 + S5 | Wily parle du dossier ouvert : « was fehlt für Samstag? », « nur Samstag », « nimm B », « mach das » s'entendent sur LUI, sans IA |
| Z4 | les dix essais de l'étude joués au banc (aller-retour, étape écartée, ville ancienne, source coupée, double motif, droits retirés, plan changé, double appui, Unterkunft/Fahrt interrompue, relecture après le jour), avec images |

Chacun : petit lot, sha à COORD, pas d'attente des autres (tant que le contrat n'est pas là : écrire contre la forme ci-dessus).
