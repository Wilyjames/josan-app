# `smart.fuer_dich_einmal` — un seul « Für dich » dans Heute (AUS)

Item SM-14. Ordre écrit : `travail/M4/audit/ORDRES-LOT-16.md`, ligne
`preuves-k4:PREUVE-ma-cablage-T2.md:48` — « Sans Schicht, ne pas afficher deux titres
"Für dich" dans Heute ». Relevé « jamais corrigé » le 08.11.2026.

## La faute
Dans Heute, quand le Mitarbeiter n'a pas de Schicht ce jour-là, le mot paraît deux fois :
- comme **titre de la liste à faire** (`LageMitarbeiter.jsx`, `tunTitel`) ;
- comme **bloc des Anforderungen** (`FuerDichPlatz` → `MaFuerDich`), monté plus bas dans le
  même écran.

## Les deux états
| valeur | effet |
|---|---|
| **AUS (défaut)** | rien ne change : le titre de la liste reste « Für dich ». C'est la prod. |
| **AN** | sans Schicht, le titre de la liste redevient **« Jetzt zu tun »** — le libellé qu'elle porte déjà quand les sources manquent. « Für dich » ne nomme plus que le bloc des Anforderungen. |

Aucun libellé neuf n'est introduit : les deux mots existent déjà dans le même ternaire, donc
rien à traduire. Avec une Schicht, les titres « Vor deiner Schicht » et « Noch offen » sont
inchangés dans les deux états.

## Code et banc
- `src/modules/smart/schalter.js` : `SMART_SCHALTER.FUER_DICH_EINMAL`.
- `src/modules/smart/components/LageMitarbeiter.jsx` : `tunTitel`.
- Banc : `src/modules/smart/__tests__/sm14-fuer-dich-einmal.test.jsx` (3 cas).
  Le bloc `MaFuerDich` ne se **rend** pas en banc : il lit `team_fuer_dich_lesen` (auth.uid())
  et ne s'affiche pas sans session. Le banc mesure donc le titre sous AUS et sous AN, et
  atteste la seconde source du mot sur le fichier, à l'endroit que l'ordre écrit désigne.

## Allumage
`smart.fuer_dich_einmal = ein`, après contrôle visuel de Heute sans Schicht (375 et 1280 px,
clair et sombre).
