# `zeit:ist_bestreiten_1119` — « Zeiten bestreiten » : le Mitarbeiter conteste une Ist saisie par un autre

Reprise 19.11.2026 (audit M6, oubli m1/ba-13-t05-1112 : 4419c8db43 + la cloche du patch App.jsx edf999fc08).
**Zeitbefund / paie : OUI M3 avant allumage.**

La base T05 (Nachmeldung / Reklamation) est déjà en prod sous `zeit:nachmeldung_reklamation` = "an". Le complément
« bestreiten » portait LA MÊME clé : posé tel quel, il s'allumait au déploiement. Il est donc retenu par cette clé neuve.

| | AUS (absente, autre valeur) = prod du 19.11 | AN (`"an"`) |
|---|---|---|
| Stunden (MA), feuille d'un jour | comme aujourd'hui | « Erfasst von … (Sakra) » quand l'Ist a été saisie par un autre ; le bouton Reklamieren s'ouvre aussi pour ce jour |
| ReklamierenForm | « Reklamation senden » | « Zeiten bestreiten », la motivation va au Lohn ET à qui a saisi |
| App.jsx, cloche de la Reklamation | Lohn seulement | + le Sakra (son compte MA) ou l'Einsatzleitung (au plus deux, forme bornée) |

Fichiers : `src/modules/zeitMeldung/logic.js` (fremdErfasst, bestreitenGlocken, reklamationPayload), `ZeitMeldung.jsx`,
`src/modules/maDesign2/stunden/Stunden.jsx` (fremdVon, gardé par la clé), `src/legacy/App.jsx` (glockeAuch, gardé par la clé).
Banc : `src/modules/zeitMeldung/__tests__/t05-nachmeldung-reklamation.test.js` + `src/__tests__/u-app3-c-1111/reprise-1119-schalter.test.js`.
Allumage : `update public.app_config set value = value || '{"zeit:ist_bestreiten_1119":"an"}'::jsonb where key='read_from';` — retour : `value - 'zeit:ist_bestreiten_1119'`.
