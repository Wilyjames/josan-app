# `planspiel:zeit_1218` — Planspiel · ZEIT 1218 : le Zeitregler du Leitstand pour toute la ville (passé, Vorschau, lecture seule)

**Profil** : Büro-Profile mit Planspiel — Zeitleiste der Stadt; außerhalb von „Jetzt“ für alle nur lesen, eingestellt wird nur in „Jetzt“. Rechte unverändert.

**Clés** (AUS par défaut, lues comme les autres `read_from[…] = "an"`) : `planspiel:zeit_1218`, et `zwilling:q6_konzept_1213`
(les semaines du curseur du Leitstand, Q6). Les deux AN, sinon AUS. N'agit que dans la ville (`concept:planspiel_1215`, profils
du bureau). Question du Chef (18.12.) : « dans la simulation, peut-on aller dans le passé ou dans le futur ? » ; décision de la
coordination (18.12., 18:06Z et 18:13Z) : le MÊME curseur que Lage › Leitstand, la MÊME fonction pour la semaine choisie.
Concept : CV:937 (le curseur agit sur la carte, les résultats et les vues ; date de référence permanente ; les actes réels
retrouvent l'état présent), CV:984-986 (semaine non lue ≠ semaine sans ligne ; une réponse tardive ne remplace jamais la semaine
choisie), CV:931 et CV:953 (chaque chiffre avec sa date et sa source, sinon « nicht gelesen »), CV:1403 / R34 (icône + mot +
couleur) ; audit H5 (`docs/plan-1217/audit/AUDIT-PLANSPIEL.md` : curseur KW commun à la ville, aux Baustellen, aux intérieurs et
aux quartiers).

**Ce que fait l'hôte** (`src/modules/planspiel1215/host/**`, ville `docs/planspiel-1215/plan/**`) :
- **La barre du temps** (`host/ZeitLeiste.jsx`, montée par `host/zeitHost.jsx` dans `PL.zeitPlatz()`, `plan/p7b-zeit.js`) : le
  Zeitregler du Leitstand lui-même (`q6/Zeitregler.jsx` : ‹ semaine ›, 12 en arrière, 4 en avant, mêmes mots). « Jetzt » = la
  position de départ du Leitstand (le lundi, sous `hotfix:anzeige_1214`, la dernière semaine close) ou la semaine en cours.
- **Hors « Jetzt »** : un bandeau permanent « ↶ Vergangenheit · KW nn » ou « ↷ Vorschau · KW nn », la phrase du Leitstand
  (`zeitraumSatz`), la source et l'heure de lecture du Leitstand (« Stand nicht gelesen » sinon), « Jetzt » en un geste. Fond
  opaque : la carte ne se lit jamais à travers le texte.
- **Une autre semaine** (`host/zeit.js#zeitAnwenden`) : les MÊMES lecteurs que l'ouverture (`alleLesen`, `ficheLeser`,
  `projekteDerWoche`, `innenQuellen`) sur le plan de la ville (`STRUKTUR` : catalogue, modèles, profils, clés, carnet des
  Stammdaten) et la lecture du Leitstand ; la chaîne de la semaine par la fonction du Leitstand pour cette position
  (`quellenLeser.js#ketteAus(…, zeitraum)`). Ce qui n'est lu QUE pour maintenant (Soll, Regler, Selbst, Autonomie, Dossiers,
  Eskalation, Drähte, Netz-Verlauf, Autopilot…) n'est pas passé : « nicht gelesen », jamais la valeur d'aujourd'hui.
- **Lecture seule hors « Jetzt »** : aucun droit (`KEINE_RECHTE`), aucun Einstellen : à la place du réglage d'un lieu, la ville
  dit « Nur lesen: die Stadt zeigt eine andere Woche. Eingestellt wird in „Jetzt“. » (`plan/p4-blatt.js`, `PL.NUR_JETZT`) et
  l'hôte ne monte aucun geste (`host/appDaten.jsx#einstellenMontieren`) ; le Steuerpult inerte, aucun « Du bist dran ».
- **Un seul curseur de KW (H5)** : le curseur des Baustellen (p8) EST le Zeitregler ; un intérieur ouvert prend la KW de la ville
  et se relit au même niveau (la réponse d'avant est ignorée si elle arrive après) ; les Quartiere (E5) prennent le calcul V2 de
  CETTE semaine si le relais l'a lue, sinon « Daten fehlen » ; la Zentrale (E6) ne reçoit pas le Steuerpult ni les plafonds (lus
  pour maintenant) : « nicht gelesen ». Dans un intérieur, la ligne « ↶ Vergangenheit · KW nn — Nur lesen: eingestellt wird in
  „Jetzt“. » reste visible au-dessus de la vue (`host/innenMotor.jsx#zeitZeile` ; la couche couvre la barre de la ville).
- La semaine choisie reste d'une lecture à l'autre (60 s, pouls, « Ja ») ; une lecture fraîche attend dans « Jetzt ».

**Jamais** : aucune écriture hors de « Jetzt », aucune fonction serveur neuve, aucune migration, aucune semaine inventée (une
semaine que le Leitstand ou le relais n'a pas lue est dite « nicht gelesen » / « Daten fehlen ») ; la paie n'est ni lue ni
montrée ; aucun nom hors de la règle des noms.

**AUS** (clé absente, illisible ou ≠ « an », ou `zwilling:q6_konzept_1213` AUS) : `host/zeitHost.jsx` n'est jamais chargé
(`import()` derrière `zeitAn()`), `PL_APP.zeit` absent, `PL.nurLesen()` faux : aucune barre, le curseur de KW d'hier, l'app d'hier
à l'octet.

**Bancs** : `src/modules/planspiel1215/host/__tests__/zeit-1218.test.jsx` (35) et
`src/modules/planspiel1215/host/__tests__/zeit-browser-1218.test.js` (5, Chromium ; captures avec `RELEVES=`) ; scène du banc
`?zeit=1` ; captures : `docs/plan-1217/planspiel-zeit/` (une semaine passée, 390 / 768 / 1440 / 1920, clair et sombre ; un
intérieur hors « Jetzt »).

**Retour** (Rückweg) : remettre la clé à AUS (aucun état serveur ; la semaine choisie ne vit que dans l'onglet ouvert).

**Au téléphone avec les Quartiere** (correction du 19.12., voir `planspiel-design-premium-1218.md`) : la Zeitleiste passe sous
le bouton « Quartiere » au lieu d'en couvrir le bas.

## Pose N — Empfehlung (DOSSIER, 19.12.2026, ordre COORD 08:38Z)

**Empfehlung: an** — le Zeitregler du Leitstand pour la ville (passé et Vorschau), lecture seule hors « Jetzt ». Une semaine non lue dit « nicht gelesen » ou « Daten fehlen » ; ce qui n'est lu que pour maintenant ne reprend jamais la valeur d'aujourd'hui. Aucune écriture hors « Jetzt », hors R3.
**À allumer avec** : `zwilling:q6_konzept_1213` (déjà « an » en prod). Cohérent avec `planspiel:baustellen_1218` (même curseur). N'agit que sous `concept:planspiel_1215` (déjà « an » en prod).
**Rückweg** : `update public.app_config set value = value - 'planspiel:zeit_1218' where key = 'read_from';` (la semaine choisie ne vit que dans l'onglet).
**Lohn/Projekte : manuell, auf Wunsch des Chefs.** La paie n'est ni lue ni montrée ; les projets de la semaine sont ceux qu'on lit déjà.

## Ergänzung K-FICHES (compte 3, 19.12.2026)
- **Standardwerte** : Keine einstellbaren Werte: die Clé schaltet nur ein oder aus.
