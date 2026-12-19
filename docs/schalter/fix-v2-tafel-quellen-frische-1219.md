# fix:v2_tafel_quellen_frische_1219 — V2 · Tafel : die Quellen-Chips sagen das Alter ihrer Quelle (compte 2, I148l)

**Profil** : wer die Tafel „V2 Kennzahlen · Zähler und Nenner“ sieht (unter der Lage, Leitung mit Recht „plan“) — die Chips unter „Quellen“ sagen „veraltet“ oder „wird alt“, wenn die Quelle vor über 60 bzw. 5 Minuten gelesen wurde, statt immer „aktuell“.

**Clé** : `read_from["fix:v2_tafel_quellen_frische_1219"] = "an"` — livrée **AUS** (absente), client seulement. Lue par
`tafelQuellenFrischeAn` (`src/modules/v2/ansicht/tafel/schalter.js`), appliquée par `tafelBild` / `quellenStand` / `quelleAlter`
(`src/modules/v2/ansicht/tafel/tafelWelt.js`), montée par `src/modules/v2/ansicht/tafel/V2Tafel.jsx`. L'écran lui-même demande
`concept:v2_ecran_tafel_1219` et `concept:v2_chiffres_1219`. **Empfehlung: an** — avec `concept:v2_echte_daten_1217`.

**Pourquoi** (constat VSK n° 2, I150k ; mesuré par I148l sur la tête 7f29601cca, echte_daten + sans_kopie AN) : lu il y a
120 Min., chaque valeur dit « veraltet (nur Geschichte) · trägt keine Entscheidung », mais les puces disent encore
« Wochenplan: aktuell », « Qualifikationen: aktuell », « Stammdaten: aktuell ». L'état d'une puce venait du verdict
(« gelesen »), jamais de l'heure de lecture. Concept 6.2 (second axe) : « Une donnée peut être fraîche, vieillissante,
périmée, contradictoire ou inaccessible… Une mesure ancienne reste un fait historique. »

**Ce que fait la clé (AN)** : une puce dont le verdict dit « gelesen » prend l'âge de SES champs du relais
(`anschluss/quellenZeit.js` `FELD_JE_QUELLE` ; plusieurs champs : la lecture la plus ancienne), à défaut l'heure de lecture de
la Tafel, avec les mêmes seuils que les valeurs (`STANDARD_FRISCHE` : aktuell bis 5 Min., veraltet ab 60 Min.) et les mêmes
mots (`FRISCHE_TEXT` : « aktuell », « wird alt », « veraltet »). « nicht gelesen », « keine Berechtigung », « widersprüchlich »
restent tels quels. Rien d'autre ne change : ni les valeurs, ni leur qualification, ni le CSS. La copie (echte_daten AUS) a un
instant fixe : rien ne change.

Lohn/Projekte : manuell, auf Wunsch des Chefs — la clé ne touche ni la paie ni les projets.

**Rückweg** : clé absente ou ≠ "an" → `tafelBild` ne reçoit pas l'option : l'App est identique, à l'octet, pour tous les profils
(banc ci-dessous). Rien n'est écrit ni lu en base : aucune donnée, aucune migration, rien à défaire.

## Valeurs par défaut
Aucune valeur nouvelle : les seuils sont ceux des valeurs de la Tafel (`STANDARD_FRISCHE`, `modell/achsen62.js`), le lien
source → champ est celui du bandeau des sources (`FELD_JE_QUELLE`, `anschluss/quellenZeit.js`).

## Preuve
`src/__tests__/c2-constats-vsk-1219/tafel-quellen-frische-1219.test.jsx` : ① le constat (AUS) ; ② AUS (absente, "aus", "AN",
true) = octet contre les empreintes de la tête (`ref/tafel-tete-7f29601cca.json`, prises avant le correctif), 5 profils × 3 âges
× echte_daten AN/AUS ; ③ AN : « veraltet » / « wird alt », plus aucun « aktuell » périmé, tout le reste à l'octet ; lu il y a
2 Min. = octet ; chaque source à son heure ; ④ copie = octet ; ⑤ 0 fichier de paie lu.
