# M8.lnw — circuits Disposition ↔ travailleurs (nuit 1121)

Base lue : `5e218490a6` (lot anfrage), puis `3858760959` (lots suivants). Preuves par lecture du code et bancs locaux (la lecture SQL prod/staging a été refusée par le garde-fou, voir BLOQUE au bus).

## Tableau

| Module | Circuit | État |
|---|---|---|
| ln | Réclamation « 📨 LN anfordern » (Disposition → Sakra/équipe → dépôt → clôture) | **défaut → lot `m8/nuit-lnw-anfrage-1121` @dcfd6412f6, sous la clé `ln:anfrage_ma_erfuellt_1121` (AUS)** ; « Erneut erinnern » sur une box servie → **lot `m8/nuit-lnw-erinnern-1121` @2e45077f1d** (empilé sur n°28, clé `ln:erinnern_nur_offen_1121` AUS) |
| ln | Dépôt du Mitarbeiter (`SakraLnBereich` → `lnRepository.einreichen`) → cloche LN-Management | vérifié sain (double dépôt, pièce déjà acceptée, motif au retrait) ; 2 remarques d'écran → voir « écran LN du Mitarbeiter » |
| ln | Écran LN du Mitarbeiter : dates ISO affichées, toast hors ligne | dates ISO → **lot `m8/nuit-lnw-datum-1121` @e32ac5ae90** (transmis) ; toast hors ligne : constat, bandeau global |
| ln | Prüfung : akzeptieren / ablehnen / zurücknehmen / entkoppeln (droits `ln`, mois clos, deux onglets) | état sain ; cloches jamais éteintes après décision → **lot `m8/nuit-lnw-glocken-1121`** @2e9d13e3ec, clé `ln:glocken_nach_entscheidung_1121` (AUS), « als erhalten » couvert ; portes de box : confirment une période, rien à retirer |
| ln | Unterschrift (zur Unterschrift, Fehlende Unterschrift anfordern, retour signé) | vérifié sain (lecture ; rappels et retrait côté serveur, E6) |
| ln | « Erledigen » de la bande sur `ln_korrektur_angefordert` | non corrigé (connu depuis rev-ln-1111 : table `ENTSCHEIDUNG_REITER` de lib, câblage App.jsx) |
| anforderungen | Anforderung Dispo → « Für dich » → réponse → panneau Dispo | lu ; texte « Checkliste : mindestens ein Punkt » (espace avant le deux-points) → **lot `m8/nuit-anforderungen-text-1121` @aa3f44388f** ; reste du circuit lu sain |
| bautagebuch | Saisie du Sakra (hors ligne, rejeu, refus) → Einsatzleitung → Freigabe client | **défaut prouvé → lot `m8/nuit-bautagebuch-entwurf-1121` @e1605ad49d** (clé `bautagebuch:abgelehnt_entwurf_1121` AUS) ; reste du circuit lu sain |
| ma-einreichen | Feuille « Anträge & Belege » → formulaires → Disposition | lu (Krank/Urlaub : constat seulement, M3) |
| dokumentation | LN-Buch (demandes, Klärungen, Quoten) | touché par le lot anfrage (demande servie dite « ohne Antwort ») |
| abschluss | Monatsabschluss ↔ LN | lu : paie → constat seulement ; cloches `lohn-monat-geschlossen:<mois>:<profil>` internes au bureau, remplacées par leur issue (même id) ; aucun circuit vers un travailleur |
| dateien | Baustellen-Postfach, Ablage | lu : cloches d'arrivée (information, bureau), une par pièce, id dérivé de la pièce ; rien à solder ; aucun circuit vers un travailleur |
| verlauf | Journal des gestes LN | lu, sain : libellés tenus complets par le banc `aktionen-balayage` ; chaque geste de mes lots garde sa trace |
| papierkorb | Corbeille (LN, LN-Anfragen) | lu côté client, sain ; règles au serveur lues, non rejouées (aucune écriture en base cette nuit) |
| rueckgaengig | « Rückgängig » sur le toast | lu (logique) ; rien à corriger à ce stade |
| datencenter | Cloche `unterlage-angefordert:<dokId>` jamais retirée à l'arrivée de la pièce | **défaut prouvé → lot `m8/nuit-unterlage-angefordert-glocke-1121` @853c71d0e5** (contient n°29 @26cd800231 ; clé `datencenter:unterlage_glocke_erledigt_1121` AUS) |

## LNW en 4 temps (réclamation)

1. **Disposition** — `LnManagementView.jsx:949` et `:972`, bouton « 📨 LN anfordern » / « Erneut erinnern » → `hooks.js` `lnAnfordern` → `lnAnfrageRepository.anfordern` (`anfrageRepository.js`). Droit `ln_anforderung` (`roles.js:1213` : master, chefin, lnb, teamleiter). Double tap : garde `anfordernEinmal.js` + clef du geste.
2. **Travailleur** — cloche `ln-anfrage:<id>:<ma>` « Leistungsnachweis angefordert » / « Leistungsnachweis — Erinnerung » (kritisch dès la 1re relance), texte « … — bitte den Leistungsnachweis hochladen. » ; carte « Leistungsnachweis angefordert · offen » dans Anträge (`App.jsx:21531`, lue par `fuerMitarbeiter`).
3. **Réponse** — `SakraLnBereich.jsx` « 📤 Leistungsnachweis hochladen » → `useSakraLn.einreichen` → `lnRepository.einreichen` (PDF seulement, pièce dédoublonnée, refus si déjà accepté).
4. **Retour** — cloche `ln-eingereicht:<key>` à `dispo:lnb` (« Leistungsnachweis eingereicht » / « … korrigiert — n. Prüfung »), ligne « zu prüfen » dans le LN-Management.

**Rupture trouvée** : au temps 3 rien ne referme la réclamation (seuls les deux dépôts faits PAR la Disposition appellent `erledigen`), et `erledigen` ne retirait pas la cloche.

## Constats laissés (non corrigés, dits à F3)

- Toast « hochgeladen — danke! » du Mitarbeiter quand le dépôt est seulement mis en file hors ligne (le bandeau global le dit ; pas de `wartetInSchlange` dans ln).
- `ENTSCHEIDUNG_REITER` sans `ln_korrektur_angefordert`, `reiterFuer` non câblé dans App.jsx (connu depuis rev-ln-1111, fichier unique).
- Entrée de Koordination `ln-abgelehnt:<key>` qui reste ouverte après l'acceptation (voulu : des humains la ferment).
- Détail Krank en dates ISO (paie/absence : M3, constat seulement).
- `postfachEingangNotif` nomme la Baustelle par semaine/index (cloche interne au bureau).
- `hotfix-1113-register-v5-rendu-browser.test.js` : code 124 à 600 s sur la base seule (hérité).
