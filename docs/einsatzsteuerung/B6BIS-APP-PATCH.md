# Einsatzsteuerung · M9 B6bis-2 — l'envoi individuel sous `mae:client` AUS écrit aussi la clé `<tag>#<maId>` (un remplacement dans chacune des lignes 74 et 13024)

**Le trou.** Depuis B6bis (β, 71ac4810df), « Plan senden » écrit dans `state:wa`, en plus de la clé par nom
`<tag>_<nom>` → heure, la clé `<tag>#<maId>` → `{ am, s: [sid des jours envoyés] }` pour chaque maId destinataire
que porte une case partie : `planAnAlleSenden` (AUS et `mae:client`) et le lien wa.me sous `mae:client`
(`waGesendet`). Le lien wa.me **sous AUS** (App.jsx l.13024, `gesendet`, branche après `if(mae){…}`) n'écrivait
que `setWaState({...waState,[curKey]:…})` : la clé par nom seule. Une semaine envoyée ainsi, puis réécrite sous une
autre graphie de la case (même maId), redevenait vide pour le Mitarbeiter (B6, zellUrteil).

**Le geste.** La même heure `t` va à la clé par nom ET, par `waMaIdEinzeln` (planSenden.js, fin de fichier), aux
clés `<tag>#<maId>` des cases parties sous `curKey` — la maId du destinataire exactement comme `waGesendet`
(`ficheFuer` : la maId que portent ses cases, sinon sa fiche par le nom). Sans maId sur la case : rien de nouveau,
la carte écrite est octet pour octet celle d'hier. Le droit d'écrire (`P077-1`), la branche `mae`, le texte, la
Mitteilung : inchangés.

**UN remplacement dans CHACUNE des deux lignes (l. 74, l. 13024), aucune insertion.** Aucune autre couche ne touche
ces lignes : l'« avant » est la ligne de la base d'hier. Le fichier garde ses 22520 lignes.
`enteteModell.js`, `AuthGate.jsx`, `roles.js`, `styles.js` : rien. Patch : `b6bis-app.patch` (`git apply --check`
sur la pointe de m9/hf-b6bis-maid-2).

## Ligne 74

L'import, dans l'import EXISTANT de `planSenden.js` (la ligne qui importe déjà `waGesendet`). Pas en fin de ligne :
la ligne 74 finit par un commentaire `//` (un import posé après lui serait commenté) ; et pas un second import du
même module. L'extrait « après » ne contient pas l'« avant » : la couche se lit sans ambiguïté (_patchStand.js).

Avant (extrait, mot pour mot) :

```js
waGesendet, waPersonGesendet,
```

Après :

```js
waGesendet, waMaIdEinzeln, waPersonGesendet,
```

Seul `waMaIdEinzeln, ` s'ajoute ; le reste de la ligne est mot pour mot.

## Ligne 13024

L'envoi individuel (`gesendet` du `WhatsAppExport`), branche AUS.

Avant (extrait, mot pour mot) :

```js
return setWaState({...waState,[curKey]:new Date().toISOString()});};   // P077-1
```

Après :

```js
{const t=new Date().toISOString();return setWaState({...waState,[curKey]:t,...waMaIdEinzeln(week,eins,cur,data.stammdaten,curKey,t)});}};   // M9 B6bis-2 (30.11) : sous AUS, l'envoi individuel écrit AUSSI « <tag>#<maId> » → { am, s } (planSenden.js waMaIdEinzeln, comme waGesendet ; importé l.74) (hier : la clé par nom seule)   // P077-1
```

Seule la fin de la branche AUS change ; le droit (`darfConf` / `darfSchreiben`), la branche `if(mae){…}` et le
commentaire `P077-1` restent mot pour mot.

Contrôle : `TZ=Europe/Berlin npx vitest run --maxWorkers=1 src/__tests__/hf-ma-sicht-1129/b6bis-app-einzeln.test.js src/modules/tagesbericht/__tests__/app-kopplung.test.js src/modules/tagesbericht/__tests__/erfassungs-stand.test.jsx src/modules/tagesbericht/__tests__/wochen-vorrat.test.jsx src/modules/todo/__tests__/tb-ersatz-bericht-tag.test.jsx`.
