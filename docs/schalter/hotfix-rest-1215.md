# hotfix:rest_1215 — les restes ouverts des 15 corrections (REPRISE, 15.12.2026)

**Clé** : `read_from["hotfix:rest_1215"] = "an"` — AUS par défaut. Clé client, **sans migration**.
Module pur : `src/lib/hotfixRest1215.js` (`REST_SCHALTER`, `restAn`, `uebersichtOffenText`, `abweichungRahmen`,
`abweichungGrund`, `alarmKw`, `autopilotTeile`, `autopilotTeileZahlen`). Composant neuf : `tagesbericht/components/AutopilotTeile1215.jsx`.

**Rückweg** : clé absente ou ≠ "an" → rien de ce lot n'est appelé ni lu : l'app d'aujourd'hui, à l'octet (bancs AUS).

## Ce qui était déjà en prod (44cd4f079a), vérifié par banc, inchangé

- Correction 11, R26 : Mein Zwilling (Fokus, la vue bureau en prod) ne dit « Alles erledigt » que si la liste commune est
  lue et vide (`mzRuheTitel` / `mzRuheSatz`, `hotfix:lesbar_1215`).
- Correction 11, R53 : Team-Cockpit « davon N fällig, M heute noch möglich » (`hotfix:lesbar_1215`) ; Kalender du Digitaler
  Zwilling « N Tage überfällig · M heute noch offen » (`hotfix:zahlen_1215`).
- Correction 12, R56 : « 765 Katalogeinträge, heute 0 ausgeführt (laut Protokoll) » ; un clic n'écrit plus « ausgeführt ».
- Correction 14, R28 : Leitstand, Kette, plan de semaine (`hotfix:periode_jeton_1215`).

## Ce que fait la clé

1. **R26/R53 — Übersicht du Digitaler Zwilling** (`tagesbericht/digzwLage.js`, `uebersichtLage`) : le statut orange disait
   « 8 Tage offen im Zeitraum » en comptant la journée en cours, pas encore due. Désormais : « 6 Tage überfällig · 2 heute
   noch offen » ; seulement des jours d'aujourd'hui : « 2 heute noch offen, noch nicht fällig ». Le compte du jour vient de
   `teamKennzahlen` (`gesamt.heuteOffen`) ; absent : le texte d'hier. Les chiffres (offene Tage, Quote) ne bougent pas.
2. **R28 — « Zwilling · Vorhersage gegen Ist »** (`zwillingRegler/verhalten/DiagnoseZwilling.jsx`, `VorhersageIstPanel`) :
   le même jeton de période que la correction 14 (`jetonKasse`, `periodeStand`, `periodeWert`). Pendant la lecture d'un
   autre jour, l'ancienne valeur n'est plus montrée sous la nouvelle date (le panneau attend, comme à l'ouverture) ; une
   réponse d'un autre jour ou dépassée est ignorée.
3. **VerbrauchWoche** (`kraftstoff/components/VerbrauchWoche.jsx`) : l'« Abweichung » d'une ligne dit sa base, sa semaine
   et son unité : « +12,5 % » puis « von 80,00 € Schätzung · KW 50 ». Sans Schätzung complète, « Abweichung » et
   « Schätzung − Ausgezahlt » disent « nicht gemessen » et pourquoi (« Schätzung unvollständig », « keine Fahrt im Plan »)
   au lieu de « — ». L'alerte d'en-tête (deux semaines) dit la semaine de chaque dépassement : « (+12,5 % · KW 50) ».
   Aucun calcul ne change (`verbrauchSchaetzung.js` intact ; le Prüfassistent du Lohn n'est pas touché).
4. **R56 — carte de l'autopilote** (Cockpit « Abläufe · Netz », `AutopilotKarte.jsx`) : sous « Heute automatisch
   ausgeführt (laut Protokoll) », trois tuiles d'après le protocole du jour : « Erinnerungen heute », « Vorgänge betroffen »
   (« N davon noch offen »), « Vorgänge abgeschlossen ». Deux relances du même cas ouvert : 2 · 1 (1 davon noch offen) · 0.
   Lecture seule de `netz_zwilling_verlauf(1)` (déjà lue par la Steuerung, Leitung seule, paie retirée par le serveur),
   seulement s'il y a au moins une exécution du jour. Lecture refusée ou illisible : « nicht gemessen · Protokoll nicht
   gelesen », jamais 0.

Fichiers existants : lignes COMPLÉTÉES, aucune ajoutée (`digzwLage.js`, `DiagnoseZwilling.jsx`, `VerbrauchWoche.jsx`,
`AutopilotKarte.jsx`). Rien dans App.jsx ni AssistentFrage.jsx ; paie intouchée ; aucune donnée de paie lue.
Bancs (`src/__tests__/rest-1215/`, UTC et Europe/Berlin, carte de la prod gt2 en base) : `rest-1215.test.jsx` et
`rest-1215-lesen.test.jsx` (les cas AN rouges sur 44cd4f079a, verts après) ; `rest-1215-aus-octet.test.jsx` (AUS = le relevé
fait sur 44cd4f079a, à l'octet) ; `rest-1215-prod-beweis.test.jsx` (ce qui était déjà fait, vert sur 44cd4f079a et après).
Données inventées.
