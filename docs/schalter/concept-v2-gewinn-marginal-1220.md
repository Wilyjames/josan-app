# concept:v2_gewinn_marginal_1220 — V2 · Tafel : Gewinn je Maßnahme neu gerechnet (mit und ohne), verlagerte Verluste, Folgetag, und die Kombination mit der letzten Bedingung (compte 3, K-CONCEPT-TAFEL T5)

**Clé** : `read_from["concept:v2_gewinn_marginal_1220"] = "an"` — livrée **AUS** (absente), client seulement. Lue par
`gewinnMarginalAn` (`src/modules/v2/ansicht/tafelZusatz/gewinnTafel.js`), calculée par `gewinnTafel`, appelée par
`useTafelZusatz` et montrée par `GewinnTeil` (`src/modules/v2/ansicht/tafelZusatz/TafelZusatz.jsx`, branché par T2 dans
`tafel/V2Tafel.jsx` en lignes complétées ; T5 ne touche pas V2Tafel.jsx).

**Profil** : wer die Tafel „Kennzahlen · Zähler und Nenner“ sieht UND das Recht „plan“ hat (sicht.js). Im aufgeklappten
Teil : „Gewinn je Maßnahme, neu gerechnet“ — für heute und morgen die bereiten Dienststunden ohne Maßnahme, dann je Maßnahme
(eine Person mehr je offener Funktion) mit und ohne, verlagerte Verluste je Ort, Folgetag, und ob eine Kombination nötig ist
— mit der letzten Bedingung. Ohne Recht „plan“ (Mitarbeiter) : nichts.

**Retour** (Rückweg) : clé absente ou ≠ « an » → rien n'est calculé (`gewinnTafel` jamais appelé), `bild` inchangé, écran
identique à l'octet (banc ①, composant complet). Rien n'est écrit ni lu en base : aucune migration.
`update public.app_config set value = value - 'concept:v2_gewinn_marginal_1220' where key = 'read_from';`

**Pourquoi** : concept 3 D (l.212) « Le score d'une action n'est pas un gain mesuré … recalculer la situation avant/après sur
les mêmes engagements » ; 6.3 (l.402) « Gain marginal : … une fois avec l'action et une fois sans … pertes déplacées vers les
autres sites, réserves consommées, effets sur le lendemain » ; 6.3 (l.404-413) « Gain combiné : … L'interface recommande la
combinaison et indique la dernière condition à lever ». Relevé K-CONCEPT-A : « pas codé » — `gewinnMarginalVoll`
(modell/wahrheit06.js, audit 06 A06-2) : 0 importeur ; 0 fichier src avec « letzte Bedingung ».

**Ce que fait la clé (AN)** :
- le plan RÉEL déjà chargé (`appStand`) par `ziel/lesen/realZustand.js` (aujourd'hui et demain, Berlin) et la recherche de
  l'inverse réel (`sucheFuer()`, `haus/hausSchalter.js`), leviers « intern » + la mesure seulement (sans les renforts
  externes FICTIFS que realZustand propose pour chaque poste ouvert) ;
- « bereit » = heures de service (postes × durée, `ziel/suche.js` `serviceMinuten`) des Einsätze couverts par la variante
  sparsam (sinon référence), par site : aujourd'hui (`bereit`), demain (`morgen`), protégés (`fest`, mandat.geschuetzt) ;
- mesures candidates : une personne de plus par fonction des postes ouverts (rien d'autre n'est inventé) ;
- `gewinnMarginalVoll` (non modifié) : « ohne … · mit … bereit · heute ±n Std. · Reserve: nicht gelesen · Folgetag ±n Std. ·
  zusammen ±n Std. » ; une mesure qui fait perdre des heures FERMES est « verworfen » avec la raison ; pertes déplacées par
  site (« verlagerte Verluste: Ort 2 −24 Std. ») ; la réserve par site n'est pas lue → « Reserve: nicht gelesen » ;
- gain combiné : toutes les mesures ensemble ; une mesure est nécessaire si la retirer fait perdre des heures ; si l'ensemble
  rapporte plus que la meilleure mesure seule → « Empfehlung: zusammen … » et, pour chaque mesure nécessaire, « Sind die anderen
  erledigt, ist „…“ die letzte Bedingung: +n Std. » ; sinon « Keine Kombination nötig … » ou « Keine der Maßnahmen … (0 Std.) » ;
- sites dits « Ort 1 … Ort n » (aucune Baustelle, aucune ville), aucun nom, aucun id, aucun montant ;
- copie 17.2 (echte_daten AUS) : rien ; plan non chargé : « nicht gelesen: der Wochenplan ist in dieser Sitzung nicht
  geladen » ; aucune Schicht aujourd'hui : « nicht gelesen: heute keine Schicht im geladenen Plan ».
- Calcul seulement sous la clé, mémorisé par état ; chaque ensemble de mesures n'est cherché qu'une fois (2n + 2 recherches).

**Empfehlung: an** — avec les clés de l'écran et les données réelles.

**À allumer avec** : `concept:v2_ecran_tafel_1219`, `concept:v2_chiffres_1219` (Tafel, « an » en prod, n°65),
`concept:v2_echte_daten_1217`. Mêmes règles de recherche que l'inverse réel (`concept:v2_ziel_haus_1219`,
`concept:v2_banc_croise_1219` s'ils sont « an »). Cohérent avec `concept:v2_reserve_soll_1220` (mêmes mesures candidates).

**Manque** : la réserve par site n'est pas lue (« Reserve: nicht gelesen ») ; lits et matériel ne sont pas dans
realZustand (« Fahrzeuge / Unterkunft / Material nicht gelesen ») : l'exemple lit + matériel du concept ne peut pas encore se
calculer sur le réel — la combinaison se calcule sur les fonctions de personnel.

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Aucune donnée de paie lue ni montrée ; aucun projet.

## Fichiers
- `src/modules/v2/ansicht/tafelZusatz/gewinnTafel.js` (neuf)
- `src/modules/v2/ansicht/tafelZusatz/TafelZusatz.jsx` (`GewinnTeil`, calcul sous clé + droit « plan » + données réelles)
- `src/modules/v2/ansicht/tafel/tafelWelt.js` (1 ligne complétée : réexport de `gewinnMarginalVoll` — seuls V2Tafel.jsx et
  tafelWelt.js importent wahrheit06, banc `modell/__tests__/audit06-1219`)
- fichiers épinglés : 0 ligne ; `src/styles.js` inchangé ; aucun CSS neuf ; fichenIndex / schalterManifest : à régénérer
  au train (scripts C).

## Bancs
- `src/modules/v2/ansicht/tafelZusatz/__tests__/tafel-gewinn-marginal-1220.test.jsx` : ① AUS = octet du composant complet
  V2Tafel, référence calculée à l'exécution (clé absente) contre « aus », « AN », true, « an » sans droit « plan » (4 cartes ×
  4 profils, UTC et Europe/Berlin), identité (useTafelZusatz rend null ; carte illisible : null), contre-épreuve AN ; ② AN sur
  le monde fictif `ziel/__tests__/_welt4wochen.js` : mesure seule, COMBINAISON (0 + 0 → +24 Std., dernière condition), et
  recherche injectée pour les pertes déplacées, le refus « Feste Stunden » et le lendemain ; ③ écran.
- Existants : ceux de T2 et T3 (fiches concept-v2-distinkt-klick-1220.md, concept-v2-reserve-soll-1220.md).

## Standardwerte
- Fenêtre : aujourd'hui + demain (Berlin). Mesure candidate : 1 personne par fonction ouverte, sur toute la fenêtre.
- Leviers du calcul : « intern » + « erwerb » (la mesure).
