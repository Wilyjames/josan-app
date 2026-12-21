# concept:v2_erstes_bild_1219 — V2 · Erstes Bild je Profil (A10, Entscheid D5, Lot F10)

**Clé** : `read_from["concept:v2_erstes_bild_1219"] = "an"` — AUS par défaut (absente), client seulement. **Empfehlung: an**
après le pilote. Effet SEULEMENT avec `concept:v2_echte_daten_1217` AN aussi. Lue par `src/modules/schale/erstesBild.js`
(`erstesBildAn`), appelée par l'enveloppe `src/modules/schale/startWahl.js` (non épinglée), que App.jsx appelle déjà au
démarrage sous `schale:qcm_p1_schirm`. `src/lib/roles.js` (gelé, T44) et App.jsx (épinglé) : 0 ligne.

**Profil** : Geschäftsführung, Administrator (Leitung) ; Statistiker, Kraftstoff, Fuhrpark, Verwaltung, Materialwirtschaft,
LN-Management, Projektmanager, Unterkunft, Fahrgemeinschaft, Qualitätsmanagement (Sachbearbeitung, Vorschlag). Teamleiter,
Einsatzleitung, Lohnbuchhaltung: unverändert. Mitarbeiter: unverändert (die App öffnet schon den Plan mit dem nächsten Einsatz).

**Rückweg** : clé absente ou ≠ "an", ou `concept:v2_echte_daten_1217` ≠ "an" → `erstesBildAnsicht` rend `null` ;
`startWahlAnsicht` et `startAnsichtMitWahl` rendent exactement ce qu'elles rendaient. Aucune migration, aucune écriture.

## Ce que fait la clé (ARBITRAGE.erstesBild, `src/modules/v2/zeit/glossar.js`)
- leitung → « Entscheidungen » : l'écran existant `entscheidungen` (vue D5).
- sachbearbeitung → « datierte Pflichten » : l'écran existant `todos` (Meine Aufgaben, mit Fristen).
- feld → « nächster Einsatz » : comptes Mitarbeiter, déjà ouverts sur le plan, Schicht du jour sinon la prochaine
  (`src/lib/maStartPlan.js`). Rien ne change ici.
- Un écran absent du menu VIVANT du profil (`ansichtenVon`, role_permissions) n'est jamais l'accueil : rien ne change.
- La coche personnelle « direkt auf den Plan » passe AVANT.
- Seulement au démarrage, et seulement si l'écran n'a pas encore été quitté à la main (règle de l'hôte App.jsx l.4036).

## Valeurs par défaut posées
- Groupe « sachbearbeitung » : NON DÉFINI dans le code. **Vorschlag, à confirmer par COORD2**, rôle par rôle
  (écran visé « todos » ; s'il manque au menu vivant du rôle → inchangé) :
  - statistiker (Statistiker) — Vorschlag, à confirmer par COORD2
  - kraftstoff (Kraftstoff) — Vorschlag, à confirmer par COORD2
  - fuhrpark (Fuhrpark) — Vorschlag, à confirmer par COORD2
  - verwaltung (Verwaltung) — Vorschlag, à confirmer par COORD2
  - material (Materialwirtschaft) — Vorschlag, à confirmer par COORD2
  - lnb (LN-Management) — Vorschlag, à confirmer par COORD2
  - projektmanager (Projektmanager) — Vorschlag, à confirmer par COORD2 (Projekte restent OFF ; seul l'écran « todos » est visé)
  - unterkunft (Unterkunft) — Vorschlag, à confirmer par COORD2
  - fahrgemeinschaft (Fahrgemeinschaft) — Vorschlag, à confirmer par COORD2
  - qm (Qualitätsmanagement) — Vorschlag, à confirmer par COORD2
- Clé AUS : rien ne change pour aucun de ces rôles.
- Teamleiter et Einsatzleitung : non définis → inchangés.

## Ce que la clé ne fait PAS
- Aucun écran neuf, aucune donnée lue ni inventée : chaque écran visé garde sa lecture.
- **Lohn/Projekte : manuell, auf Wunsch des Chefs.** Le profil Lohnbuchhaltung est hors du lot. Aucun montant, aucun motif.

## Bancs (UTC et Europe/Berlin, sous la wache stricte)
- `src/modules/schale/__tests__/erstes-bild-f10-1219.test.js` : AUS = enveloppe identique (source = base moins 3 blocs
  nommés ; réponses pour les 15 profils, KEIN_PROFIL, inconnu) ; AN sans données réelles = AUS ; AN : Leitung →
  entscheidungen, Sachbearbeitung → todos, coche Plan prioritaire ; menu vivant : « ansicht.todos » retiré à
  verwaltung et « ansicht.entscheidungen » retiré à chefin → inchangés (témoin avant) ; contre-épreuves.
