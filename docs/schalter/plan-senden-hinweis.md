# `plan:senden_hinweis` — la phrase d'aide du bouton d'envoi

**État livré : AUS.** T44, lot 41 P3 P39, second geste. Décision M6 du
16.11.2026 (message bus `20261116T163138Z-M6-M3_ma-b-cfhu`), sur écart relevé
par CTRL (`nrli`).

## Ce que la clé commande

Bouton « Plan an alle senden » (`PlanSendenKnopf.jsx`) :

| | Le bouton |
|---|---|
| **AUS** | celui d'aujourd'hui, **octet pour octet** : ni phrase, ni `title` |
| **AN** | « Planen ist still — senden ist dein Klick » à côté du libellé (classe `.plansend-h`, masquée sous 1100 px) et en `title`, pour qui survole ou lit à la voix |

Le libellé, le compte et le clic ne changent dans aucun des deux cas.

## Pourquoi une clé pour du texte

Le premier geste du 44 l'avait posée **sans clé**, en disant que c'était « du
pur texte » et que rien ne changeait. CTRL a eu raison de le relever : **du
texte en plus, c'est ce qu'on VOIT qui change**, et au 44 tout changement de
comportement est livré éteint — c'est la seule façon de revenir en arrière
sans redéployer.

La règle CSS `.plansend-h` (`src/styles.js`) **reste en place** sous AUS : rien
ne la porte, donc rien ne s'affiche. Son retrait serait un 2e geste — même
traitement que `plan:wochenplan_ohne_griff` (P37), accepté par M6.

## Fichiers

- `src/modules/einsatzsteuerung/sendenHinweisSchalter.js` — la clé et sa garde.
- `src/modules/einsatzsteuerung/components/PlanSendenKnopf.jsx` — la phrase et
  le `title`, tous deux gardés.
- `src/styles.js` — la classe, inerte sous AUS.

## Banc

`src/__tests__/t44-p39/p39-planen-ist-still.test.jsx` : les trois cas d'origine
valent clé ALLUMÉE (aucune assertion perdue) ; deux témoins disent l'autre
moitié — la garde fermée sans clé posée, et AUS sans phrase, sans classe et
sans `title`, le libellé et le compte intacts.

## Retour arrière

Retirer la clé de `app_config.read_from`, ou la mettre à autre chose que `an`.
Aucune migration, aucune donnée.
