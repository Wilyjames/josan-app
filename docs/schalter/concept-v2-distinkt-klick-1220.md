# concept:v2_distinkt_klick_1220 — V2 · Tafel : bedrohte Stunden, jede nur einmal ; per Klick sehen beide Dienste dieselben Einsätze (compte 3, K-CONCEPT-TAFEL T2)

**Clé** : `read_from["concept:v2_distinkt_klick_1220"] = "an"` — livrée **AUS** (absente), client seulement. Lue par
`distinktKlickAn` (`src/modules/v2/ansicht/tafelZusatz/distinktKlick.js`), calculée par `useTafelZusatz` et montrée par
`DistinktTeil` (`src/modules/v2/ansicht/tafelZusatz/TafelZusatz.jsx`), branchés dans `tafel/V2Tafel.jsx` par des lignes
COMPLÉTÉES (aucune ligne ajoutée à l'hôte).

**Profil** : wer die Tafel „Kennzahlen · Zähler und Nenner“ unter der Lage sieht (Leitung, Disposition mit Recht „plan“). Im
aufgeklappten Teil steht „Bedrohte Stunden, jede nur einmal“ : der Satz aus 6.7, darunter je Dienst (Disposition, Fuhrpark,
Unterkunft, Material) ein aufklappbarer Eintrag mit SEINEN Einsätzen — mit denselben Bezeichnungen wie beim anderen Dienst.

**Retour** (Rückweg) : clé absente ou ≠ « an » → rien n'est calculé, aucun champ `distinkt`, aucun bloc : l'écran est
identique à l'octet (banc ①, composant complet). Sur la copie 17.2 (echte_daten AUS), rien n'est calculé non plus, même AN. Rien n'est écrit ni lu en base : aucune migration, rien à défaire.
`update public.app_config set value = value - 'concept:v2_distinkt_klick_1220' where key = 'read_from';`

**Pourquoi** : concept 6.7, l.460 : « 8 h menacées · 2 causes · 0 h rétablie par une seule intervention · 8 h si les deux
sont levées. Au clic, les deux responsables voient les mêmes identifiants de vacation. » Relevé K-CONCEPT-A
(`docs/plan-1217/audit/RESTE-CONCEPT-1220-A.tsv`, §06 l.460) : « pas codé » — `modell/distinkt67.js` calcule, aucun écran
n'ouvre la liste commune.

**Ce que fait la clé (AN)** :
- les verdicts que la Tafel lit déjà (copie 17.2 ou réel après le filtre des droits) deviennent des postes (un Einsatz daté =
  un poste) et des signaux : une cause = un domaine que le verdict a JUGÉ « nicht_moeglich » (`domaenen` de
  `anschluss/gesamtEcht.js` ; sans `domaenen`, le verdict Personal) ; service responsable : Personal → Disposition, Fahrzeug →
  Fuhrpark, Unterkunft → Unterkunft, Material → Material ;
- `distinkteStunden` (moteur `modell/distinkt67.js`, non modifié) : union par poste, la phrase « … Std. bedroht · n Ursachen ·
  … durch eine einzelne Maßnahme · …, wenn alle behoben sind », la liste des postes par service et les postes communs ;
- chaque Einsatz reçoit UN libellé neutre, le même dans toutes les listes : « Einsatz 2 · 14.12.2026, 22:00–06:00 Uhr »
  (ordre du temps, fuseau de Josan, TT.MM.JJJJ). Aucun id technique, aucune Baustelle, aucune ville, aucun nom ;
- le niveau est dit : « direkt … (Ebene: Posten) · ein Posten = ein ganzer Einsatz » (les manques ne portent pas d'intervalle
  propre à l'écran : la cause couvre l'Einsatz entier) ;
- un domaine qu'aucun verdict ne juge : « nicht geprüft: Fahrzeug, Unterkunft, Material », jamais 0 ; aucun Einsatz daté lu :
  « Bedrohte Stunden: nicht gelesen » ; rien de bloqué : « 0 Std. bedroht · n Einsätze gelesen » (mesuré).
- Le clic : un `<details>` par service (aucun `<select>`). Aucune nouvelle feuille CSS (classes v2t- existantes).
- Copie 17.2 (echte_daten AUS) : rien n'est calculé ni montré (données inventées).

**Empfehlung: an** — avec les clés de l'écran.

**À allumer avec** : `concept:v2_ecran_tafel_1219` et `concept:v2_chiffres_1219` (l'écran Tafel, déjà « an » en prod, n°65),
`concept:v2_echte_daten_1217` (données réelles). Les causes Fahrzeug / Unterkunft / Material n'apparaissent que si
`concept:v2_domaenen_alle_1219` juge ces domaines ; sinon elles sont dites « nicht geprüft ».

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** La clé ne lit ni ne montre la paie ; aucun projet.

## Fichiers
- `src/modules/v2/ansicht/tafelZusatz/distinktKlick.js` (neuf : clé, traduction verdicts → postes/signaux, libellés)
- `src/modules/v2/ansicht/tafelZusatz/TafelZusatz.jsx` (neuf : `useTafelZusatz`, `DistinktTeil`, `ZusatzTeile`)
- `src/modules/v2/ansicht/tafel/tafelWelt.js` (1 ligne complétée : réexport du moteur 6.7 — seul `tafel/` importe les
  modules de chiffres, banc `modell/__tests__/chiffres-1219`)
- `src/modules/v2/ansicht/tafel/V2Tafel.jsx` (4 lignes complétées, 0 ajoutée : import, `<ZusatzTeile>`, `useTafelZusatz`,
  retour ; la ligne `tafelBild(quelle, …)` reste celle que vérifie `modell/__tests__/audit06-1219`)
- fichiers épinglés : 0 ligne ; `src/styles.js` inchangé ; fichenIndex / schalterManifest : à régénérer au train (scripts C).

## Bancs
- `src/modules/v2/ansicht/tafelZusatz/__tests__/tafel-distinkt-klick-1220.test.jsx` : ① AUS = octet (empreintes de
  `tafelBild` et du HTML de `TafelAnsicht` relevées sur la base 437ee538df AVANT le lot, 3 sources × 2 jeux d'options, UTC et
  Europe/Berlin ; clé lue « an » seulement pour « an ») ; ② AN : la phrase, les listes par service, les mêmes libellés,
  « nicht geprüft », « nicht gelesen », 0 id ; ③ règles d'écran.
- Existants : `tafel/__tests__/tafel-1219`, `tafel-a06-6-1219`, `tafel-frische-1219`, `ansicht/__tests__/datum-anzeige-1219`,
  `modell/__tests__/audit06-1219`, `chiffres-1219`, `audit54`, `__tests__/c2-cles-2bis-1219`, `rechte-c2-ecrans-1219`,
  `src/__tests__/c2-datenwahl-repli-1219`, `c2-constats-vsk-1219/tafel-quellen-frische-1219` (rouge dès la base), etc.

## Standardwerte
Aucune valeur nouvelle inventée. Correspondance domaine → service : `DIENST_JE_DOMAENE` (Personal → Disposition, comme
`STANDARD_UNBEKANNT.verantwortlich` de `tafelWelt.js` ; Fahrzeug → Fuhrpark, Unterkunft → Unterkunft, Material → Material,
comme les profils de `propagation/ereignisse.js` `SERVER_PROFILE`).
