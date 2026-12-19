# FUHRPARK-GLEICHZEITIG — deux onglets, le même réglage (18.12.2026, fenêtre V2-TERRAIN)

Branche `reprise/fuhrpark-gleichzeitig-1218`, depuis `d454b85b13` (pose l). Clé `fix:fuhrpark_gleichzeitig_1218`,
AUS par défaut. Fiche : `docs/schalter/fix-fuhrpark-gleichzeitig-1218.md`. Aucune migration.

## Le défaut (RACCORD, AUDIT-16, à sec)

Deux onglets du même compte ouvrent Fuhrpark › Fahrzeugliste. A enregistre un réglage, puis B, qui avait l'écran
d'avant, enregistre le même champ : la valeur de B reste, celle de A disparaît, et aucun onglet ne dit rien.
Les deux cas rouges sont reproduits ici, clé AUS :

Banc à sec de RACCORD, `99de7f7958` (8 cas ; juge corrigé : Verbrauch vise « Auto », MELDUNG reconnaît « inzwischen geändert ») :

| Cas | Clé AUS | Clé AN |
|---|---|---|
| fuhrpark-verbrauch (Auto l/100 km) | ❌ « 7.3 » de A écrasé par « 9,4 », sans message | ✅ un effet (A) ; B voit « Gleichzeitig geändert … Meine behalten / Die andere behalten » |
| fuhrpark-zwei-fahrzeuge | ✅ | ✅ |
| fuhrpark-gleiches-fahrzeug (Kennzeichen) | ❌ X de A écrasé par Y, sans message | ✅ un effet (A) ; B voit la question |
| material-zwei-artikel | ✅ | ✅ |
| unterkunft-zwei-haeuser | ✅ | ✅ |
| unterkunft-gleiches-haus (nom) | ❌ X de A écrasé par Y, sans message | ✅ un effet (A) ; B voit la question |
| unterkunft-gleiches-bett | ✅ (règle 15) | ✅ |
| material-gleicher-artikel | ✅ (« inzwischen geändert — bitte neu öffnen ») | ✅ |

Rapports : `an/rapport.md` (code 0) et `aus/rapport.md` (code 1).

Commandes, avec le script de RACCORD repris **tel quel** (`8610f56e26`) :

    # AUS (comme livré)
    node scripts/recette-r7-1218/zwei-tabs-schirme.mjs --trocken --sortie /tmp/x-aus
    # AN : le crochet allume la clé dans le monde PGlite r33, sans toucher au script
    SCHALTER_AN=fix:fuhrpark_gleichzeitig_1218 node --import ./scripts/recette-r7-1218/schalter-an/register.mjs \
      scripts/recette-r7-1218/zwei-tabs-schirme.mjs --trocken --sortie /tmp/x-an

Résultat : AUS code 1 (trois rouges, comme RACCORD), AN code 0 (huit verts).

## La correction

- La couche `storage.js` reste telle quelle. L'écriture de B est conditionnelle (CAS) ; à la collision,
  `seriellesRepository` relit l'état frais et rejoue la mutation. Le défaut venait de là : la mutation rejouée
  recopiait la saisie de B sans regarder ce qui avait changé.
- `src/modules/fuhrpark/gleichzeitig.js` (pur) : trois valeurs par champ, celle qu'on a ouverte, la mienne et celle
  enregistrée maintenant.
  - Champ non touché : la valeur enregistrée reste.
  - Changé de mon côté seulement : ma valeur s'écrit.
  - Changé des deux côtés vers deux valeurs différentes : **rien ne s'écrit**, et l'erreur porte la liste.
  - 9,4 et 9.4 sont la même valeur.
- `repository.js`
  - `speichern` : il recevait déjà `vorher`, la fiche ouverte ; sous AN, la comparaison a lieu après la relecture.
  - `einstellungenSpeichern` : nouveau paramètre `vorher`, que l'écran n'envoie que sous AN. Sous AN, un champ
    non touché garde la valeur enregistrée (avant, B remettait aussi le Bus de A).
- `FuhrparkBereich.jsx`
  - Les formulaires Verbrauch et Fahrzeug montent `GleichzeitigFrage` (« Gleichzeitig geändert », les deux
    valeurs, « Meine behalten » / « Die andere behalten »).
  - Une fois la dernière réponse donnée, l'écriture repart.
  - Toutes les modifications tiennent sur des lignes existantes : aucune ligne citée par un banc ne bouge.
  - La tête des deux `tuSpeichern` est intacte (k4-plus-formulare les découpe par leur texte).
- AUS : la clé n'est lue que si une saisie porte `vorher`. L'écran des Einstellungen n'envoie pas `vorher`, et le
  repository écrit exactement ce qu'il écrivait. Le banc « AUS » de `gleichzeitig-1218` le vérifie (B écrase A,
  comme avant).

## Material et Unterkunft

- **Material, même Artikel renommé** (JAUNE chez RACCORD) : B n'est pas muet.
  - `inventarSpeichern` lève « Der Artikel wurde inzwischen geändert — bitte neu öffnen » (contrôle `_fp`, vérifié
    sur le repository), et `src/legacy/App.jsx` (`invSpeichern`) l'affiche en toast d'erreur.
  - Le juge (`MELDUNG`) ne reconnaît ni « inzwischen geändert » ni « bitte neu öffnen », et le toast a disparu
    avant la capture.
  - C'est un écart du juge, pas de l'app ; RACCORD est prévenu. Aucune modification ici (App.jsx : aucune ligne
    ajoutée).
- **Unterkunft, même maison changée** : rouge chez RACCORD (`unterkunft-gleiches-haus`, 99de7f7958). L'écran
  comparait la photo d'ouverture à son état LOCAL, sans relire, puis `aendern` écrivait sans contrôle. Corrigé sous
  la même clé :
  - `aendern(id, patch, akteur, { basis, behalten })` compare la photo d'ouverture à l'état relu ;
  - l'écran pose la même question ;
  - « Die andere behalten » reprend la valeur enregistrée ; « Meine behalten » ajoute le champ à `behalten`.
  - Clé AUS : l'écran ne passe pas le 4e argument, et rien n'est comparé.

## Remarque sur le banc

`verbrauchSetzen` cherche le champ par `getByText("Auto l/100 km")` puis `following::input[1]`. Comme l'input est à
l'intérieur du `<label>`, c'est le champ **Bus** qui est rempli : les captures montrent « Bus l/100 km … 9,4 ». Le
cas mesure donc Bus, et la correction couvre les deux champs. RACCORD est prévenu (suggestion : `getByLabel`).

## Bancs

- `src/modules/fuhrpark/__tests__/gleichzeitig-1218.test.jsx` 13/13 UTC + Berlin : le module pur ; Fahrzeug AUS et
  AN (question, Meine/Die andere behalten, deux champs différents fusionnés, 9.4 = 9.40) ; Einstellungen AUS et
  AN ; l'écran de la question.
- `audit-schirm-rendu` ⑨ : `fuhrpark/GleichzeitigFrage` ajouté à VIDE_PAR_DESSEIN (sans conflit elle rend null) ;
  621/621 UTC + Berlin.
- Gardes Fuhrpark : les bancs qui lisent `fuhrpark/repository`, `FuhrparkBereich` ou `fuhrpark/components`, plus
  `src/modules/fuhrpark/__tests__`, UTC + Berlin. L'état est dans `docs/plan-1217/etat/V2-TERRAIN.md`.
