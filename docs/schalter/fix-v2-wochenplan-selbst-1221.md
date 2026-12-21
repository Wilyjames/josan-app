# `fix:v2_wochenplan_selbst_1221` — V2 · der Wochenplan ist gelesen, ohne die Wochenplanung zu öffnen

**Clé** : `read_from["fix:v2_wochenplan_selbst_1221"] = "an"` — AUS par défaut (absente). **Empfehlung: an**.
Clé client seulement : aucune migration, aucune écriture, aucune notification, aucune lecture réseau de plus.
Agit seulement avec `concept:v2_echte_daten_1217` AN. Une clé `fix:` n'a pas de ligne plan.js.

**Relevé** (prod 7ddc0be2d0, profil GF, téléphone, 21.12.2026) : sur la Lage, « Offene Schichten heute nicht gelesen ·
Wartende Anträge nicht gelesen », « Heute auf den Baustellen : Wochenplan: nicht gelesen », « Bestätigung nicht gemessen »,
« Freigabe nicht gelesen », « Fünf Fragen » 1-5 « nicht gelesen », « Quellen: 3 nicht gelesen · 12 gelesen ».
Cause : le Wochenplan n'arrivait aux écrans V2 que par le relais de la Wochenplanung (`ansicht/planHost.jsx` →
`anschluss/appStand.js appStandMelden`), monté seulement quand la vue « plan » est ouverte ; `fix:v2_selbst_lesen_1219`
laissait le Wochenplan « nicht gelesen » avec la raison « bitte die Woche öffnen ».

**AN** :
- dès qu'un écran V2 lit l'état (`QuellenBand.jsx useAppStand` : Lage, Mein Zwilling, Vergleich, Krise…) — à l'ouverture de
  l'app, à chaque retour sur l'écran (au plus une lecture par minute) et toutes les 5 minutes tant qu'il est ouvert —, la V2
  fait lire le Wochenplan par l'APP, hors V2 (`src/lib/v2Zufuhr.js v2WocheLaden`, porte appTor « v2Zufuhr ») : même chemin que
  le démarrage de l'app (index du plan, `planung.wochenLesen` en lecture pure `basis: false`, la semaine passée, la courante et
  la suivante ; `weekIndexForDate` pour la semaine du jour ; Stammdaten, Verfügbarkeit, Anträge, Qualifikationen par `sGet`) ;
- le résultat est déposé dans le relais (`anschluss/wocheSelbst1221.js` → `appStandMelden`) : la Lage (Heute auf den
  Baustellen, Bestätigung, Freigabe, Fünf Fragen, Offene Schichten, Wartende Anträge), Mein Zwilling, Vergleich, Krise lisent
  les vraies valeurs, sans ouvrir la Wochenplanung ;
- étape 2 : le **Vertretungsplan**, par le chemin de l'écran « Vertretungsplan » de l'app (`v2VertretungLaden` :
  seulement si l'app l'a allumé — `tagesberichtVertretungAn` —, `vertretungRepository.planLesen` sur lundi de la semaine du
  jour + 11 jours, projeté par `planProjizieren`), déposé comme part (`vertretungsplan`) ; refus du serveur (leitung seule) ou
  échec → rien, « nicht gelesen » ;
- la Wochenplanung ouverte garde la main : son relais n'est jamais écrasé par la lecture autonome ;
- la raison « Nur über die Wochenplanung der App lesbar: bitte die Woche öffnen. » n'est plus affichée (QuellenBand).

**Profil** : Alle Profile mit Disposition (GF, Administrateur, Chefin, Einsatzleitung, Büro) — die Lage zeigt beim Öffnen der
App die echten Werte des Wochenplans (aktuelle und folgende Woche, so wie die App sie geladen hat). Nur Profile mit
Planrecht (`darf.plan`, wie die Bildschirme) lösen das Lesen aus; der Server behält seine Rechte. Mitarbeiter: unverändert.

**Standardwerte** : clé absente = AUS. lecture au plus une fois par minute (écran remonté) et toutes les 5 minutes (écran
ouvert). Lecture échouée (réseau, droits, index illisible, porte vide) : rien n'est déposé, la source reste « nicht gelesen » —
jamais de faux 0. Aucune écriture (la base d'écriture de l'app n'est pas touchée : `basis: false`).

**Rückweg** : clé absente ou ≠ "an" → `useAppStand` ne lance rien, `wocheSelbstAnstossen`/`wocheSelbstMelden` ne font rien :
appStand inchangé, les écrans rendent l'octet d'avant.

**Fichiers** : `src/modules/v2/anschluss/wocheSelbst1221.js` (neuf), `src/lib/v2Zufuhr.js` (`v2WocheLaden`, `v2VertretungLaden` ajoutés),
`src/modules/v2/anschluss/QuellenBand.jsx` (`useAppStand` déclenche ; phrase sans « bitte die Woche öffnen » sous AN ; aucune
ligne ajoutée). Aucun hôte épinglé touché (App.jsx intouché).

**Bancs** : `src/modules/v2/anschluss/__tests__/woche-selbst-1221.test.jsx` (écran, AUS à l'octet, échec, droits),
`src/lib/__tests__/v2-woche-laden-1221.test.js` (le chemin de l'app, base simulée).
