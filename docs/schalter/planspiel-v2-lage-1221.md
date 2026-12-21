# planspiel:v2_lage_1221 — Planspiel : la Lage sous la ville (C3, 21.12.2026, ordre n°138, lot L1 P-V2-LAGE)

**Clé** : `read_from["planspiel:v2_lage_1221"] = "an"` — **livrée AUS** (absente). Lue par le client seulement :
`src/modules/planspiel1215/host/lage1221/schalter.js` (`v2LageOrtAn`), appelée par `lage1221/lageOrtTor.jsx#lageOrtDazu`,
montée par le Steuerpult `src/modules/planspiel1215/host/pupitre/Pupitre.jsx` (4 lignes complétées, aucune ajoutée : l'import
et les trois retours). `PlanspielTor.jsx`, `MeinZwilling.jsx`, `V2MeinZwilling.jsx` (épinglés) ne sont PAS touchés ; la V2
non plus (la section n'importe aucun fichier de src/modules/v2 : elle monte les écrans de zwillingRegler, hôtes d'hier).
Elle suit donc la porte du Steuerpult (`planspiel:pupitre_1217`, AN en prod, ordre n°71).

**Retour / Rückweg** : « aus » ou absente → `lageOrtDazu` rend null : le Steuerpult rend exactement ce qu'il rendait hier
(un fragment autour de la même section, `null` ne rend rien) ; `LageOrt.jsx` n'est jamais chargé ; aucune lecture, aucune
écriture. Retrait complet : supprimer `src/modules/planspiel1215/host/lage1221/`, rendre à `Pupitre.jsx` ses 4 lignes d'hier, la ligne de
`src/modules/v2/pilot/plan.js` et l'entrée `planspiel-v2-lage-1221.md` de `HORS_V2` (pilot-173-174.test.js).

**Profil** : Geschäftsführung, Administrator (chefin, master) — les mêmes droits que la Lage de « Mein Zwilling »
(Lage.jsx). Les autres profils du Planspiel ne voient rien de neuf.

## Ce que fait la clé AN

Sous la ville du Planspiel (onglet « Planspiel » de « Mein Zwilling »), juste après le Steuerpult, une section **Lage** :
- « Was finde ich hier? » : les neuf parties du concept et l'endroit de chacune (texte seul) ;
- « Lage öffnen » : rien n'est chargé ni lu avant ce geste ; puis trois onglets (boutons, aucun `<select>`) :
  - **Lage** → `Leitstand` (le MÊME écran que Mein Zwilling › Lage, monté comme Lage.jsx le monte), en lecture
    (`darf` = false : aucun réglage depuis le Planspiel). En tête, la Lage V2 (`V2LageKopf`, même calcul de la semaine) ;
    avec ses clés AN : la Lage complète (V2LageVoll) — cinq questions, trois gestes, Überfällig daté, Warum?, Varianten
    (Antwort), Kennzahlen (Basis), Experte (Vertrag-Felder) ; dessous, le reste du Leitstand, comme dans Mein Zwilling.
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
`src/modules/planspiel1215/host/lage1221/__tests__/lage-ort-1221.test.jsx` : AUS = porte null, Pupitre.jsx sur lignes
complétées (191 lignes, aucune ajoutée), aucun import de la V2 ; AN = la section, les neuf parties, chaque onglet monte
l'écran d'origine avec les props de la Lage ; profil hors Leitung : rien. Gardes V2 (keine-paie, A61, R33, zeit, lot6) :
pas de nouveau rouge (UTC et Berlin).
