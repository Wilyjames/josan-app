# Interrupteur `read_from["plan:nicht_gesendet_signal"] = "an"` (P3 P38, train 41)

14.11.2026, M1.allumage (couloir C-PLAN-b repris). Interrupteur **client**, lu par
`src/modules/einsatzsteuerung/planSendenHinweis.js`. **AUS partout** (aucune entrée).
Aucune migration ne lit cette clé : pas d'entrée dans `ETAT-CIBLE.json` (règle du banc T12).
Banc : `src/modules/einsatzsteuerung/__tests__/p38-plan-nicht-gesendet-telefon.test.jsx`.
Source : `m1/ba-02-plan-gesendet-1111 @2e4974398f` (item `40b030c75c`) — les deux gestes
et les deux ancres, pas son calcul.

## Le défaut
Depuis les dépliants (`DispoFalte`), la ligne « Plan senden » est **repliée au téléphone** :
son chiffre — le nombre d'eingeplante qui n'ont pas reçu leur Schicht — vit derrière un
résumé qu'il faut penser à ouvrir. Au téléphone, personne ne l'ouvre. Le fait le plus cher
de l'écran (personne ne sait qu'il travaille lundi) est donc le mieux caché.

## Ce que l'interrupteur change
Deux gestes, une seule clé.

**① Le dépliant s'ouvre seul quand quelqu'un attend.** `offen={signalAn && n > 0}` sur le
`DispoFalte` de la ligne. Dette soldée, il reste replié comme hier — il ne s'ouvre que
lorsqu'il y a quelque chose à faire.

**② Un signal en haut du Wochenplan.** `PlanNichtGesendetHinweis` rend une puce
`📨 Plan noch nicht gesendet (n)`, ancre `plan.nicht-gesendet`. Le clic ouvre le dépliant
(un `scrollIntoView` sur un contenu replié ne montre rien) puis amène la ligne à l'écran
par l'ancre `plan.senden-zeile`. **Il n'envoie rien** : le seul geste d'envoi reste le
bouton de la ligne.

AUS : le dépliant reste fermé, le signal rend `null`, et la ligne ne porte même pas l'ancre
neuve — l'écran du 41, à l'identique.

## Le chiffre est CELUI de la ligne
La ligne et le signal lisent la même `planSendenLage` par un crochet unique,
`useSendeLage` (`PlanSendenKnopf.jsx`) : `mae:client` compris (`waSicht`, `ausser`). Le
`useSendeLage` de la source ignore `mae:client` et son `planSendenLage` est l'ancien ; le
reprendre aurait fait dire au signal un autre chiffre que la ligne. Le banc l'épingle :
il lit le chiffre du bouton et exige le même dans le signal.

## La part App.jsx
Le montage du signal est dans `App.jsx` — le commit source le dit lui-même. Il part en
lignes : `travail/M4/lignes/T41/P38.txt`, **deux lignes remplacées**, 0 insertion
(l.74 l'import, l.11148 la `plan-toolbar`), numérotées sur le candidat 41 `@ef7531a740`.
Posées et vérifiées : 22520 lignes conservées, `eslint` sans aucune faute neuve, banc vert
sur le candidat avec les lignes en place. Sans ces deux lignes, ① marche seul et ② n'est
monté nulle part — rien ne casse.

## Allumer
```sql
update public.app_config set value = value || '{"plan:nicht_gesendet_signal": "an"}'::jsonb where key = 'read_from';
```
Le cache se relit seul (5 min), sans redéploiement. Toute autre valeur, et l'absence, valent AUS.
Ordre : staging, observation, puis prod.

## Observer
Le dépliant s'ouvre-t-il seul en 390 quand une dette existe ? Le signal amène-t-il bien au
bouton (dépliant ouvert, ligne centrée) ? Le chiffre du signal est-il celui du bouton ?

## Retour
```sql
update public.app_config set value = value - 'plan:nicht_gesendet_signal' where key = 'read_from';
```
Immédiat, sans deploy, sans migration.

## Limites connues
- Le signal ne sait pas distinguer « jamais reçu » de « reçu avant une modification » : il
  dit la dette totale, comme le bouton. Le détail reste dans la ligne.
- Il ne paraît que là où App.jsx le monte (la `plan-toolbar` du Wochenplan) : les autres
  écrans ne le voient pas.
- `③ pas de droit d'écrire le plan` → le signal se tait, comme la ligne.
