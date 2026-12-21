# concept:v2_messwert_art_1220 — V2 · Tafel : Art jedes Werts (gemessen, geschätzt ≈, Prognose, simuliert, unbekannt) mit dem, was die Art verlangt (compte 3, K-CONCEPT-TAFEL, lot messwert-art)

**Clé** : `read_from["concept:v2_messwert_art_1220"] = "an"` — livrée **AUS** (absente), client seulement. Lue par
`messwertArtAn` (`src/modules/v2/ansicht/tafelZusatz/artTafel.js`), calculée par `artTafel`, appelée par `useTafelZusatz` et
montrée par `ArtTeil` (`src/modules/v2/ansicht/tafelZusatz/TafelZusatz.jsx`, branché dans `tafel/V2Tafel.jsx` par T2 en lignes
complétées ; ce lot ne touche NI V2Tafel.jsx NI tafelWelt.js).

**Profil** : wer die Tafel „Kennzahlen · Zähler und Nenner“ sieht. Im aufgeklappten Teil : „Art jedes Werts“ — zu jedem
Prozentwert und (mit Recht „plan“, T5) zu jeder Maßnahme : die Art des Werts und was sie verlangt.

**Retour** (Rückweg) : clé absente ou ≠ « an » → rien n'est calculé (`artTafel` jamais appelé), `bild` inchangé, écran identique à
l'octet (banc ①, composant complet). Rien n'est écrit ni lu en base : aucune migration.
`update public.app_config set value = value - 'concept:v2_messwert_art_1220' where key = 'read_from';`

**Pourquoi** : concept 6.2 (l.388-394) « Mesurée : valeur, source, date et périmètre · Estimée : signe ≈, méthode, intervalle si
disponible · Prévue : horizon, date de calcul, hypothèses · Simulée : scénario et dépendances à obtenir · Inconnue : tiret,
motif, responsable et prochaine vérification ». Relevé RESTE-CONCEPT-1220 (partie A, §06, l.388-394) : « pas codé » —
`messwertVoll62` (modell/wahrheit06.js, audit 06 A06-1) : 0 importeur.

**Ce que fait la clé (AN)** (données réelles seulement ; copie 17.2 : rien) :
- chaque pourcentage de la Tafel : « Gemessen · Quelle · Stand (TT.MM.JJJJ) · Umfang » si la valeur est lue ; sinon « Unbekannt » :
  « — (Grund) · zuständig · nächste Prüfung » ; jamais 0 ; ce que la nature exige et qui manque : « es fehlt: … » ;
- chaque mesure du gain (T5, droit « plan ») : « Simuliert · Szenario (nur diese Maßnahme, gelesener Plan, Fenster) ·
  Abhängigkeiten (la personne n'a pas encore accepté) » avec le gain net en Std. ;
- une valeur estimée (`art: geschaetzt`) dirait « ≈ valeur », la Methode et le Intervall s'il existe (« Intervall: nicht
  verfügbar » sinon, ce n'est pas un manque) ; une valeur prévue dirait Horizont, berechnet am, Annahmen — AUCUNE valeur de la
  Tafel n'est aujourd'hui estimée ni prévue : ces lignes ne sont pas montrées (rien d'inventé) ; le mécanisme est prouvé au banc.
- aucun nom, aucune ville, aucun id, aucun montant de paie ; « Std. », dates TT.MM.JJJJ.

**Empfehlung: an** — avec les clés de l'écran et les données réelles.

**À allumer avec** : `concept:v2_ecran_tafel_1219`, `concept:v2_chiffres_1219`, `concept:v2_echte_daten_1217`,
`concept:v2_wahrheit06_1219` (moteur) ; pour les lignes « Simuliert » : `concept:v2_gewinn_marginal_1220`.

**Manque** : `lageKopf.js` (phrase du haut de la Lage, autre écran) n'est pas modifié : il dit déjà « gemessen / geschätzt /
nicht gemessen » ; aucune valeur estimée n'existe sur la Tafel réelle.

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Aucune donnée de paie lue ni montrée ; aucun projet.

## Fichiers
- `src/modules/v2/ansicht/tafelZusatz/artTafel.js` (neuf)
- `src/modules/v2/ansicht/tafelZusatz/TafelZusatz.jsx` (`ArtTeil`, hook, rendu)
- `src/modules/v2/ansicht/tafelZusatz/gewinnTafel.js` (1 ligne complétée : `netto` de chaque mesure)
- `src/modules/v2/modell/__tests__/audit06-1219.test.js` (registre des importeurs de wahrheit06 : + artTafel.js, chemin exact)
- `src/modules/v2/pilot/plan.js` (1 ligne)
- fichiers épinglés : 0 ligne ; `src/styles.js` inchangé ; aucun CSS neuf ; fichenIndex / schalterManifest : à régénérer au train.

## Bancs
- `src/modules/v2/ansicht/tafelZusatz/__tests__/tafel-messwert-art-1220.test.jsx` : ① AUS = octet (référence calculée à
  l'exécution), identité ; ② AN : nature de chaque valeur, « nicht gelesen », estimée ≈ avec ou sans intervalle ; ③ écran.

## Standardwerte
- Unité des mesures : Std. ; pourcentages : %. Responsable et prochaine vérification : ceux de la Tafel (`STANDARD_UNBEKANNT`).
