# LAUF 4 · ARRÊT AVANT D'ÉCRIRE — le remède prescrit ne soigne pas ⑧ et raturerait 8 liens

**Je m'arrête et je l'écris, comme la consigne du coordinateur le demande** :
« tu t'arrêtes et tu me le dis si un lien ou un contrôle disparaît. » Un lien
disparaîtrait. Aucun générateur n'a tourné en mode écriture ; **rien n'a été
écrit** (`git status` propre après chaque mesure).

Diagnostic fait entièrement par les modes de contrôle (`liens.mjs --zeige`),
qui n'écrivent rien.

## Ce que ⑧ compare réellement

`src/__tests__/lauf4/liens.test.js:219` :

```js
const ids = new Set(erste.liens.map((l) => l.id));   // erste = await liensBerechnen(RACINE)
const connu = (x) => ids.has(x) || (rayes.has(x) && …);
… else if (!connu(d.slice(5))) fehler.push(`${g.id} : lien inconnu ${d}`);
```

`ids` vient du **RECALCUL sur l'arbre courant**, jamais du registre écrit. ⑧
mesure donc le drehbuch contre le code d'aujourd'hui, pas contre le fichier.

## La mesure, même outil, les deux arbres

`node scripts/v10/lauf4/liens.mjs --zeige planungRepository.writeWeekZusammengefuehrt`

| arbre | liens recalculés pour la porte |
|---|---|
| `origin/sim5/integration` | **10** — dont les 8 `tabelle:*` que le drehbuch cite |
| `origin/sim5/train-2-base` | **2** — `kv:state:eventlog` et `lokal:verlauf:offen` seulement |

Et le registre écrit (`LIENS-LAUF-4.json`) est **identique au bit sur les deux
têtes** (empreinte `737c1d1650ac5dfc`, `erzeugtAm` 2026-10-22T15:18:29.579Z,
2117 liens, 10 pour cette porte) : il a été produit sur l'intégration et
committé tel quel des deux côtés.

Donc **l'artefact est EN AVANCE sur le code de `train-2-base`**, pas en retard.
C'est l'inverse du diagnostic « les artefacts ne sont pas au niveau du code ».

## Les deux conséquences, et c'est pour elles que je m'arrête

1. **Régénérer ne peut PAS corriger ⑧.** ⑧ ne lit jamais le fichier pour
   construire `ids`. Relancer `liens.mjs` sur cette tête laisserait le rouge
   exactement où il est.
2. **Écrire raturerait 8 liens.** En mode écriture, `liens.mjs` réécrit le
   registre depuis le recalcul — donc depuis 2 liens au lieu de 10. Les 8
   `tabelle:konversationen, notifications, plan_bloecke, plan_wochen,
   schicht_zeilen, schichten, tankbelege, zuweisungen` disparaîtraient du
   registre. C'est une rature, et elle est interdite.

## Le remède qui marche

Composer dans `sim5/train-2` le code qui **produit** ces liens. Un lien exige un
fait écrit par une porte **et lu par un autre module** : la porte est identique
sur les deux arbres (`planung.js:836`, et le diff n'est qu'un remplacement 36/36),
donc ce sont les **LECTEURS** qui manquent à `train-2-base`. C'est exactement
le remède que le banc ⑨ documente lui-même : « rouge si l'arbre n'est pas celui
qui l'a faite, puisque cela se répare **en fusionnant le socle** ».

Deux chemins possibles, au choix du coordinateur :

- composer dans `train-2` les commits d'intégration qui portent ces lecteurs,
  puis relancer la chaîne — elle sera alors additive, et je la joue ;
- ou, si ces 8 liens sont volontairement hors de `train-2`, les faire **rayer
  par décision signée** : le banc prévoit ce cas nommément (`rayesSignes`, état
  « rayé du registre »), et un lien rayé n'est pas un lien inconnu. Ce n'est pas
  à moi de signer cette décision.

## Une correction au diagnostic relayé

« 20 liens » n'est pas un nombre de liens : c'est le **plafond d'affichage du
banc** — `expect(fehler.slice(0, 20)).toEqual([])`. Le nombre réel d'erreurs
peut être plus élevé ; les 20 montrées sont 8 faits × 3 gestes du 2026-11-26
(`ohne-r2`, `ohne-s3`, `passage`), tronquées.

## Ce qui n'a pas été diagnostiqué

`kontrollen.test.js` ①③ et `leser-anker-poser.test.js` ⑬ ne sont pas examinés
ici : la même question se pose pour eux (artefact en avance ou en retard ?) et
elle se tranche de la même façon, par leur mode de contrôle, sur la tête
`sim5/train-2` quand elle existera. Je ne les ai pas joués sur une base dont je
sais déjà qu'elle n'est pas celle du train.
