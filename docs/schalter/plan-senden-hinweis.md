# Interrupteur `read_from["plan:senden_hinweis"] = "an"` (P3 P39, train 41)

14.11.2026, M1.allumage (couloir C-PLAN-b repris). Interrupteur **client**, lu par
`src/modules/einsatzsteuerung/planSendenHinweis.js`. **AUS partout** (aucune entrée).
Aucune migration ne lit cette clé : pas d'entrée dans `ETAT-CIBLE.json` (règle du banc T12).
Banc : `src/modules/einsatzsteuerung/__tests__/p39-plan-senden-hinweis.test.jsx`.
Source : `hotfix-plan-senden-ux @f3ed775a8f` — la phrase et sa classe, rien d'autre.

## Ce que l'interrupteur change
La ligne « Plan senden » compte les dettes (« n ont le plan », « n changements non envoyés »)
sans jamais nommer la **cause** : écrire le plan ne prévient personne. AN, la phrase la nomme :

> **Planen ist still — senden ist dein Klick**

Elle paraît à côté du libellé, dans `.plansend-h`, et le bouton d'envoi la porte aussi en
`title` — pour qui n'a pas l'écran large. AUS, la ligne est **exactement** celle d'hier :
aucun élément, aucune classe, aucun `title`.

## Deux choses que ce lot NE fait pas, et pourquoi
**Il ne reprend pas le composant de la source.** La branche du hotfix porte l'ANCIEN bouton
(`<button class="plansend">` à spans, dans `.mainbar`). La ligne d'aujourd'hui est un
`DispoFalte` avec un `geld-banner`. Le copier serait un retour en arrière ; seule la phrase
et sa classe sont reprises, comme la fiche de M3 le prescrit.

**Il n'y a plus « 5 langues ».** Le registre du train 41 demande la phrase « en 5 langues ».
Depuis le **26.10.2026** (décision du propriétaire, en-tête de `src/i18n.js`), la maison ne
parle **qu'allemand** : `tt()` est l'identité et `src/i18n.auto.js` a disparu. Il n'y a donc
aucun travail de traduction à faire, et le banc l'épingle pour qu'on ne le cherche pas.

## La part styles.js
La règle `.plansend-h` est déposée à part : `travail/M4/lignes/T41/P39.txt`, **une ligne
remplacée** (l.7040). Elle est **inerte** sans la clé — le composant ne rend alors aucun
élément `.plansend-h`. La phrase se tait au téléphone (`display:none`) et paraît à partir de
1100 px ; le `title` du bouton, lui, la donne à tout le monde.

## Allumer
```sql
update public.app_config set value = value || '{"plan:senden_hinweis": "an"}'::jsonb where key = 'read_from';
```
Le cache se relit seul (5 min), sans redéploiement. Toute autre valeur, et l'absence, valent AUS.
Ordre : staging, observation, puis prod. La règle `.plansend-h` doit être posée AVANT d'allumer,
sinon la phrase paraît sans sa mise en forme (lisible, mais pas à sa place).

## Observer
La barre du Plan reste-t-elle lisible en 1280 ? La phrase se tait-elle bien en 390 ?

## Retour
```sql
update public.app_config set value = value - 'plan:senden_hinweis' where key = 'read_from';
```
Immédiat, sans deploy, sans migration.

## Limites connues
- La phrase est du texte d'aide : elle ne change aucun compte, aucun envoi, aucun droit.
- Sous 1100 px elle n'est lisible que par le `title` du bouton (donc pas au doigt).
