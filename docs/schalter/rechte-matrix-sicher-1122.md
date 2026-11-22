# Schalter `rechte:matrix_sicher_1122` — « Alle Rechte » und « Module je Profil » ohne die Fehler von mod-rechte / rev-rechte

M8 · NUIT 22.11.2026 · Mesure E2 du lot a/wagon-4-1-1111 (n°743). Les bancs mod-rechte-1111 et rev-rechte-1111 du wagon, rejoués sur la prod 1b24a72e31, sont rouges : la partie écran de ces deux lots est sortie de la prod avec la migration 303000 (train 32, 662479e7c7 « rev-rechte SORT », garde rollen-inventar-wache). Les défauts d'écran sont restés. Ce schalter les reprend **sans migration et sans changer aucun droit**.

## Befund (rouge sur 1b24a72e31)

- `src/modules/rechte/RechteMatrix.jsx` (`RechteMatrixRollen`) :
  - ① `laeuft` ne retient qu'UN droit : un second Haken libère le premier encore en vol (un second `rechte_setzen` du même droit devient possible) ;
  - ② la recherche prend les espaces au bord (le clavier du téléphone en ajoute un) : « Lohn␣ » ne trouve presque rien, « ␣␣␣ » vide la liste ;
  - ③ ni les Haken ni le champ de recherche n'ont de nom (aria-label) ;
  - rev ① la réponse `rechte_katalog` d'un ANCIEN client (supabase changé, écran quitté) écrase le catalogue affiché.
- `src/modules/rechte/ModuleJeProfil.jsx` :
  - ⑤ un état actuel absent de `modiFuer` (Mitarbeiter › Mein Konto = « Kein ») n'est pas dans la liste : le champ affiche une autre valeur que l'état.

Hors champ : ④ (Vorschau netto : déjà dans `vorschauBerechnen`, audit 11.11 L2), ⑥ « 1 Änderungen » et rev ② (langue), D2/D3 (phrases d'information).

## Diff

- `src/modules/rechte/matrixSicher1122.js` (neuf) : `RECHTE_MATRIX_SICHER_SCHALTER`, `matrixSicherAn()` (= `schalterAn(K) === true`, try/catch → false).
- `RechteMatrix.jsx` et `ModuleJeProfil.jsx` : lignes **remplacées**, aucune insérée (les numéros de ligne sont cités par le registre LAUF 4 : 162 et 112 lignes, inchangées).

## Deux positions

`app_config.read_from["rechte:matrix_sicher_1122"] = "an"` — **seulement `"an"`**. Absent, `""`, `"aus"`, `"ein"`, `true`, `"AN"` → AUS.

| État | Comportement |
|---|---|
| **AUS (défaut)** | l'écran d'hier, octet pour octet (aucun aria-label rendu, `laeuft` à un droit, recherche brute, pas de garde « weg », liste `modiFuer` seule) |
| `"an"` | ① chaque droit reste verrouillé jusqu'à SA réponse, un second geste pendant le vol n'envoie rien ; ② recherche sans espaces au bord ; ③ aria-label = libellé du droit, « Rechte suchen » sur la recherche ; rev ① seule la réponse du client actuel compte ; ⑤ l'état actuel figure en tête de liste quand il n'est pas un choix offert (y revenir = aucune modification) |

## Allumer / revenir

Allumer : `update public.app_config set value = value || '{"rechte:matrix_sicher_1122": "an"}'::jsonb where key = 'read_from';`
Revenir : `update public.app_config set value = value - 'rechte:matrix_sicher_1122' where key = 'read_from';`

## Banc

`src/__tests__/m8-nuit-1122/e2-rechte-matrix/rechte-matrix-sicher.test.jsx` : AUS = le comportement d'hier (7 cas), AN = corrigé (7 cas). Rouge avant : 7/14 (les 7 cas AN), vert après : 14/14.
