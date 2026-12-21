# projekte:soll_lv_gruppen_1212 (client) — le Soll de TOUTES les fonctions, tiré des groupes de positions du LV
Ordre de la propriétaire, 12.12 : « Tous les Soll des 4 projets ne sont pas remplis — tous les Soll de toutes les fonctions doivent être remplis. » (Projekte › détail › grille Soll, `data-pj-soll="matrix"`).
Clé lue par `schalterAn` (`src/data/backendFlag.js`) dans `src/modules/projekte/sollLvGruppen1212.js` (`sollLvGruppenAn`) ; AN seulement si la carte dit `"an"`. Standard **AUS** (clé absente).

## Le fait
Les 4 projets d'Offenbach (`nachtragModell: true`, un Los au LV « Sicherungsleistungen 2027 ») n'ont que `sollStunden {150: 13750, 100: 8750}` et `preise {150: 26, 100: 25}`. Le LV chiffre des HEURES PAR GROUPE DE POSITIONS, pas par fonction : 01.01.0010 Einsatz Sicherungsaufsicht 13 750 h à 26 € ; 01.02.0010 Einsatz Sicherungspersonal 8 750 h à 25 € ; 03.02.0010 Zulage Bahnerdungsberechtigter 250 ZSS à 20 € (Zulage seule). Les autres colonnes restaient vides et `nachtragKandidaten` marquait toute autre fonction avec de l'Ist « Funktion X ist nicht im Soll vereinbart ».

## Projets visés
`nachtragModell === true` ET au moins une position-pool (`01.01.0010` / `01.02.0010`, unité `h`) dans les positions de ses Lose. Tout autre projet : rien ne change, même AN. Les positions se LISENT dans les Lose (Soll = Σ `mengeLV + mengeNT`, prix = le prix de la position s'il est le même dans tous les Lose, sinon aucun) ; rien n'est inventé.

## AN — le Soll effectif (calculé à l'affichage, jamais écrit)
Fonction → groupe : la table 102 des LN (`src/lib/lv/lnAbrufTabelle.js`, codes de `src/lib/funktionen.js`).
| Fonctions | Soll effectif | Preis effectif |
|---|---|---|
| 150 SA, 300 SAS | Pool 01.01 (heures de 01.01.0010), PARTAGÉ | prix de 01.01.0010 |
| 100 SI, 325 BÜP, 350 HBÜP, 375 HIB | Pool 01.02 (heures de 01.02.0010), PARTAGÉ | prix de 01.02.0010 |
| 250 BAE | « Zulage » : 03.02.0010 (ZSS), aucune heure | `preisVon` (projet, sinon catalogue) |
| 175, 200, 225, 275, 400, 425, fonctions maison | 0 h « nicht im LV » | `preisVon` |

- **La saisie l'emporte** : une heure saisie dans `projekt.sollStunden[code]` ÉGALE au pool laisse la fonction dans le pool (c'est la saisie du 03.12 tirée du LV) ; DIFFÉRENTE, la fonction a son propre Soll (« Eigenes Soll »), hors pool, compté à part et comparé code par code comme hier. Un prix saisi l'emporte sur le prix du LV. La grille montre la valeur dérivée en valeur d'appel (fond teinté) et n'écrit QUE ce que la Leitung tape (fokusMerken / feldGeaendert) : afficher n'écrit rien.
- **Soll gesamt** = chaque pool UNE fois (+ les Soll propres) : 13 750 + 8 750 = **22 500 h** — en-tête (MetaZahl Soll), cartes de la liste, `projektPremium.sollStundenVon` (tuiles premium), `nachtragErkennen.plan.stunden`.
- **Nachtrag-Kandidaten** (section 1 de `logic.js#nachtragKandidaten`) :
  - pool dépassé : UN candidat par groupe, Σ Ist de ses fonctions contre le pool, ref `sp:<gruppe>`, betreff `Pool 01.01 Sicherungsaufsicht (150 SA, 300 SAS): X h geleistet, Y h vereinbart`, montant = dépassement × prix de la position ;
  - Soll propre : le candidat d'hier (`st:<code>`) ;
  - Ist sur une fonction sans position : `funktion_fremd` (`ff:<code>`), texte d'hier « Funktion X ist nicht im Soll vereinbart », prix `preisVon` ;
  - 250 BAE : aucun candidat d'heures (la Zulage se règle au LV / Nachtrag-Modell).
  Remarque : un Nachtrag déjà saisi avec l'ancienne ref `st:150` ne bloque pas le candidat de pool `sp:01.01` (refs différentes) ; à regarder par la Leitung au premier allumage.
- **La grille** (`components/SollLvMatrix.jsx`) : au bureau deux rangées — les positions du LV (bandeaux 01.01 / 01.02 avec pool, prix, Σ Ist, jauge et % ; 03.02.0010 Zulage), puis « Ohne LV-Position » (Soll 0 h) ; badge par colonne (« Pool 01.01 · geteilt mit SAS », « Zulage 03.02.0010 · 250 ZSS × 20,00 € », « 0 h · nicht im LV ») ; aucune colonne repliée, pas de « + Funktion ». Sous 1 040 px de conteneur, une carte par fonction (Soll / Preis / Ist côte à côte), groupée sous son bandeau. Ist sans position : liseré d'alerte.

## AUS
L'écran et les candidats d'hier à l'octet : `sollGesamtLv` rend `undefined`, `nachtragKandidaten` reprend la boucle d'hier, la grille `.pj-sm` d'hier est rendue.

Allumage : `value || jsonb_build_object('projekte:soll_lv_gruppen_1212','an')` (clé `read_from`). Retour : `'aus'` (ou retirer la clé). Aucune migration, aucune donnée réécrite. Paie : aucun calcul touché.

Bancs : `src/modules/projekte/__tests__/soll-lv-gruppen-1212.test.jsx` (pur + rendu : pools, BAE, 0 h, saisie prioritaire, 22 500, Nachtrag groupé, AUS identique), `src/modules/projekte/__tests__/soll-lv-gruppen-1212-browser.test.js` (Chromium 390/1440, clair/sombre, AN/AUS ; captures `SOLL_LV_CAPTURES=<dossier>`).
