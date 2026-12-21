# concept:v2_reserve_soll_1220 — V2 · Tafel : Reserve-Vorgabe, Änderungslast und Wirkung einer Anschaffung auf dem echten Plan (compte 3, K-CONCEPT-TAFEL T3)

**Clé** : `read_from["concept:v2_reserve_soll_1220"] = "an"` — livrée **AUS** (absente), client seulement. Lue par
`reserveSollAn` (`src/modules/v2/ansicht/tafelZusatz/rahmenTafel.js`), calculée par `rahmenTafel`, appelée par
`useTafelZusatz` et montrée par `RahmenTeil` (`src/modules/v2/ansicht/tafelZusatz/TafelZusatz.jsx`, branché par T2 dans
`tafel/V2Tafel.jsx` en lignes complétées ; T3 ne touche pas V2Tafel.jsx).

**Profil** : wer die Tafel „Kennzahlen · Zähler und Nenner“ sieht UND das Recht „plan“ hat (sicht.js, wie „Ziel suchen ·
echter Plan“). Im aufgeklappten Teil : „Reserve, Änderungslast, Anschaffung“ — je Variante des echten Plans die freie
Reserve gegen die Vorgabe, die Zahl der Änderungen und der zu benachrichtigenden Personen, und was eine Person mehr je
offener Funktion an Dienststunden möglich macht. Ohne Recht „plan“ (Mitarbeiter) : nichts.

**Retour** (Rückweg) : clé absente ou ≠ « an » → rien n'est calculé (`rahmenTafel` jamais appelé), `bild` inchangé, écran
identique à l'octet (banc ①, composant complet). Rien n'est écrit ni lu en base : aucune migration.
`update public.app_config set value = value - 'concept:v2_reserve_soll_1220' where key = 'read_from';`

**Pourquoi** : concept 8.2 ④ (l.594) « Préserver la réserve définie par la direction », 8.2 ⑥ (l.596) « Minimiser les
changements tardifs, les kilomètres, les notifications et la charge induite », 8.3 (l.611) « Effet d'une acquisition :
heures de service rendues possibles et coût restant à instruire ». Relevé K-CONCEPT-A (`RESTE-CONCEPT-1220-A.tsv`, §08) :
« pas codé » — `ziel/rahmen.js` `reserveSollPruefen`, `aenderungsLast`, `erwerbWirkung` : 0 importeur.

**Ce que fait la clé (AN)** :
- la MÊME chaîne que `inverse/reelWelt.js` `zielEcht` sur le plan déjà chargé (`appStand`, données réelles) :
  `ziel/lesen/realZustand.js` → la nuit la plus tendue (`ziel/angespannt.js`) → `sucheFuer()` (`haus/hausSchalter.js`) :
  variantes « Bestehende Zusagen halten », « Sparsam », « Robust » ; horizon 7 jours dès aujourd'hui (Berlin) ;
- `reserveSollPruefen` : réserve libre de chaque variante contre la Vorgabe. **Aucune réserve fixée par la direction n'est
  enregistrée dans l'app** : l'écran le dit (« Reserve-Vorgabe der Geschäftsführung: nicht festgelegt ») et compare au
  standard du moteur, nommé (1 = eine Rückfalllösung, concept 8.1) ;
- `aenderungsLast` : changements et NOMBRE de personnes à prévenir par variante (jamais leurs noms ni leurs ids) ;
  « Kilometer nicht gemessen » (aucune distance dans l'état) ;
- `erwerbWirkung` : une personne de plus par fonction des postes ouverts, disponible sur tout l'horizon (la même situation
  rejouée), « +n Std. Dienst möglich » ; aucun prix enregistré → « Preis nicht festgelegt », jamais un montant ;
  mesuré contre le plan tenu par les personnes de l'entreprise (leviers « intern » + « erwerb »), SANS les renforts externes
  fictifs que realZustand propose pour chaque poste ouvert (sinon le gain serait toujours 0) ;
- copie 17.2 (echte_daten AUS) : rien n'est calculé ni montré ; plan réel non chargé : « nicht gelesen: der Wochenplan ist
  in dieser Sitzung nicht geladen ».
- Calcul seulement sous la clé, mémorisé par état (`useMemo`) ; mesuré 210 ms sur le monde fictif de 200 Kästen.

**Empfehlung: an** — après décision de la direction sur sa réserve (voir « Manque »).

**À allumer avec** : `concept:v2_ecran_tafel_1219`, `concept:v2_chiffres_1219` (Tafel, « an » en prod, n°65) et
`concept:v2_echte_daten_1217` (sinon « nicht gelesen »). Les mêmes règles de recherche que l'inverse réel :
`concept:v2_ziel_haus_1219` / `concept:v2_banc_croise_1219` s'ils sont « an ».

**Manque (à la coordination)** : la réserve fixée par la direction n'a ni champ ni table. Tant qu'elle n'existe pas,
l'écran compare au standard 1 et le dit. Les prix d'acquisition ne sont pas enregistrés (« Preis nicht festgelegt »).

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Aucune donnée de paie lue ni montrée ; aucun projet.

## Fichiers
- `src/modules/v2/ansicht/tafelZusatz/rahmenTafel.js` (neuf)
- `src/modules/v2/ansicht/tafelZusatz/TafelZusatz.jsx` (`RahmenTeil`, calcul sous clé + droit « plan » + données réelles)
- `src/modules/v2/ansicht/tafel/V2Tafel.jsx` : 0 ligne de T3 (le branchement est celui de T2)
- fichiers épinglés : 0 ligne ; `src/styles.js` inchangé ; aucun CSS neuf ; fichenIndex / schalterManifest : à régénérer
  au train (scripts C).

## Bancs
- `src/modules/v2/ansicht/tafelZusatz/__tests__/tafel-reserve-soll-1220.test.jsx` : ① AUS = octet du composant complet
  V2Tafel (4 cartes × 4 profils, empreintes de ce13bffb5b, UTC et Europe/Berlin ; clé AN sans droit « plan » = octet) ;
  ② AN sur le monde fictif `ziel/__tests__/_welt4wochen.js` ; ③ règles d'écran.
- Existants : ceux de T2 (fiche concept-v2-distinkt-klick-1220.md, liste complète) et `tafelZusatz/__tests__/tafel-distinkt-klick-1220`.

## Standardwerte
- Réserve : `RESERVE_SOLL_STANDARD = 1` (`ziel/rahmen.js`, concept 8.1 « conserver une solution de repli »), affiché comme
  standard, jamais comme décision de la direction.
- Horizon : `TAGE_STANDARD = 7` (`ziel/angespannt.js`, comme `zielEcht`).
- Acquisition : 1 personne par fonction ouverte, sur tout l'horizon.
