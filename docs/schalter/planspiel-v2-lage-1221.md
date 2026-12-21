# planspiel:v2_lage_1221 — Planspiel : la Lage sous la ville (C3, 21.12.2026, ordre n°138, lot L1 P-V2-LAGE)

**Clé** : `read_from["planspiel:v2_lage_1221"] = "an"` — **livrée AUS** (absente). Lue par le client seulement :
`src/modules/planspiel1215/host/lage1221/schalter.js` (`v2LageOrtAn`), appelée par `lage1221/lageOrtTor.jsx#lageOrtDazu`,
montée par le relais V2 du Planspiel `src/modules/v2/ansicht/stadt/stadtHost.jsx#V2StadtTor` (ligne complétée).
`PlanspielTor.jsx`, `MeinZwilling.jsx`, `V2MeinZwilling.jsx` (épinglés) ne sont PAS touchés.

**Retour / Rückweg** : « aus » ou absente → `lageOrtDazu` rend null : `V2StadtTor` rend exactement ce qu'il rendait hier
(null, ou la couche V2) ; `LageOrt.jsx` n'est jamais chargé ; aucune lecture, aucune écriture. Retrait complet : supprimer
`src/modules/planspiel1215/host/lage1221/`, rendre à `V2StadtTor` ses deux lignes d'hier (et l'import), la ligne de
`src/modules/v2/pilot/plan.js` et l'entrée `planspiel-v2-lage-1221.md` de `HORS_V2` (pilot-173-174.test.js).

**Profil** : Geschäftsführung, Administrator (chefin, master) — les mêmes droits que la Lage de « Mein Zwilling »
(Lage.jsx). Les autres profils du Planspiel ne voient rien de neuf.

## Ce que fait la clé AN

Sous la ville du Planspiel (onglet « Planspiel » de « Mein Zwilling »), après le Steuerpult et avant la couche V2, une section **Lage** :
- « Was finde ich hier? » : les neuf parties du concept et l'endroit de chacune (texte seul) ;
- « Lage öffnen » : rien n'est chargé ni lu avant ce geste ; puis trois onglets (boutons, aucun `<select>`) :
  - **Lage** → `V2LageKopf` (le MÊME composant que Mein Zwilling › Leitstand), avec le MÊME calcul de la semaine
    (`useLeitstandDaten` + `lageErgebnis`, comme `Leitstand.jsx`). Avec ses clés AN : la Lage complète (V2LageVoll) —
    cinq questions, trois gestes, Überfällig daté, Warum?, Varianten (Antwort), Kennzahlen (Basis), Experte (Vertrag-Felder).
  - **Mein Regelkreis** → `ProfilZieleVoll` (le MÊME composant que Mein Zwilling › Lage › Mein Regelkreis : Reihenfolge, Fälligkeit).
  - **Abläufe je Dossier** → `AblaeufeDossierKarte` (la carte d'« Entscheidungen & Abläufe »), seulement si
    `concept:v2_ablaeufe_dossier_1220` ET `concept:v2_echte_daten_1217` sont AN ; sinon « Abläufe je Dossier sind nicht eingeschaltet. »
- Chaque écran monté garde SES clés : ce qu'il montre dépend d'elles, comme dans Mein Zwilling. Une lecture absente se dit
  « nicht gelesen ». Rien n'est inventé.

## Limites déclarées
- Les Fälle du Kompass ne sont pas lus dans le Planspiel : `faelle` = null (le Leitstand fait de même tant qu'il ne les a pas lus).
- Aucun lien vers un module : « Schichten prüfen » n'apparaît pas (onGehZu = null), le Planspiel ne navigue pas.
- Ouvrir « Lage » ou « Mein Regelkreis » fait la MÊME lecture que la Lage de Mein Zwilling, et donc son entretien habituel par
  les portes existantes (Vorwoche / Prognose de la semaine, idempotents, profils Leitung) — aucune porte neuve, aucune écriture neuve.
- « Mit Lage abgleichen » (concept 2.1, `concept:v2_ziele_lage_abgleich_1220`) : moteur sans écran (l'hôte Steuerung reste OFF
  par décision) — non monté (BLOQUÉ dans le rapport du lot).

## Empfehlung
**Empfehlung: an** après relecture des captures `docs/plan-1217/compte3/captures-planspiel-v2-lage-1221/`.
À allumer avec `concept:planspiel_1215` (l'onglet Planspiel) ; la Lage montrée suit `zwilling:leitstand_voll_1213` /
`concept:v2_ecran_lage_1217` / `concept:v2_ecran_lage_voll_1218` et les clés de chaque partie. **Lohn/Projekte : manuell, auf Wunsch des Chefs.**

## Bancs (UTC et Europe/Berlin)
`src/modules/planspiel1215/host/lage1221/__tests__/lage-ort-1221.test.jsx` : AUS = `V2StadtTor` à l'octet (couche V2 AN et AUS),
rien chargé ; AN = la section, les neuf parties, chaque onglet monte le composant d'origine avec les props du Leitstand ;
profil hors Leitung : rien.
