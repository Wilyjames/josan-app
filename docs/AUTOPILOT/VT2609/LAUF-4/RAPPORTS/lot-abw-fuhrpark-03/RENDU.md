# RENDU — lot `lot-abw-fuhrpark-03` (SIM5 · ABW-FUHRPARK-03)

**Branche** : `lot-abw-fuhrpark-03`, née de `fonte-train13 @ 9092c96f2`.
**Écart** : MEIN FAHRZEUG dit « Aktuell ist dir kein Fahrzeug zugeordnet » à
un salarié dont l'Übernahme est signée côté Fuhrpark (M01), et à celui dont
le protocole papier est déposé (M03).
**Verdict** : **CORRIGÉ**, banc rouge → vert, et re-joué à l'écran.

---

## 1. L'écran, d'abord — l'écart reproduit par cette ligne

Avant d'ouvrir un fichier, le défaut a été re-mesuré par ce lot, sur le
STAGING, sur les deux seuls comptes de son périmètre (M01 et M03 ; jamais
M04/M05, jamais la production, aucun rôle ni aucune affectation ajoutés).

Script : `docs/AUTOPILOT/.../scripts/sim5/lot-abw-fuhrpark-03-mein-fahrzeug.mjs`
— repris mot pour mot de `chap11-s054-mein-fahrzeug.mjs` (ligne S4, rejoué
par S1B), restreint à M01/M03. Connexion par la porte de la maison
(`scripts/v10/oeil/vt2609-anmeldung.mjs`) : le mot de passe est lu DANS la
porte, depuis l'environnement, et ne traverse ni un argument, ni un
`page.evaluate`, ni un journal.

| 25.10 01 h 20 · build `index-BofGVxvM.js` (celui que sert le staging) | M01 | M03 |
|---|---|---|
| `vehicule_affiche` | `false` | `false` |
| `bouton_rueckgabe_protokoll` | `0` | `0` |
| `aucun_vehicule_affiche` | `true` | `true` |

Texte lu, mot pour mot, sur les deux :
« Aktuell ist dir kein Fahrzeug zugeordnet — zum Übernehmen den QR-Code am
Fahrzeug scannen. »

**Écart prouvé** — troisième confirmation indépendante (22.10 sous
`index-DDW1eYaE.js`, 25.10 par S1B sous `index-BofGVxvM.js`, 25.10 ici).

Preuves : `evidence/S054-avant-p-sim5-m01/mein-fahrzeug.png`,
`evidence/S054-avant-p-sim5-m03/mein-fahrzeug.png`,
`evidence/lot-abw-fuhrpark-03-journal/S054-avant-2026-10-25T01-20-54-938Z.json`.

---

## 2. Contre-épreuve — où vit l'Übernahme signée, et ce que le Profil en lit

Sonde : `scripts/sim5/lot-abw-fuhrpark-03-contre-epreuve.mjs`. Elle
n'interroge pas la base : elle **écoute la réponse que l'application demande
déjà elle-même** pour peindre cet écran — `GET /rest/v1/app_state?key=eq.state:fuhrpark`,
même session, mêmes droits que le salarié. Aucune écriture, aucun rôle
ajouté, aucune retouche de données.

Relevé du 25.10 01 h 25 (`evidence/lot-abw-fuhrpark-03-journal/contre-epreuve-*.json`) :

| | SIM5-VA (M01) | SIM5-VB (M03) | SIM5-VC (M05, contrôle positif) |
|---|---|---|---|
| **miroir** `fahrzeug.mitarbeiterId` | **`null`** | `null` | **`9bbz8ab`** |
| **acte** dernier `protokolle` non révoqué | **`uebernahme`, maId `rv7s7x8` (Alice Muster), 100 km, 21.10 21:31:24, `widerrufen:false`** | *aucun* | `uebernahme`, maId `9bbz8ab` (Elena), 50 km |
| pièce `dokumente` | `fahrzeugschein` | **`uebergabeprotokoll`, `maId:null`, `maName:null`** | — |
| `zuordnungen` | Alice | **Cem Muster (`8k3zlj4`)** | Elena |
| écran | « kein Fahrzeug » | « kein Fahrzeug » | **voit son véhicule** |

### La cause racine

**Deux lectures du même fait, et l'écran avait choisi la fragile.**

L'Übernahme d'Alice est au dossier, signée, non révoquée. Ce qui manque est
le **miroir dérivé** `fahrzeug.mitarbeiterId`, que la même écriture pose
« comme kv.zuordnen » (`modules/fuhrpark/repository.js` l.1249-1252) et qui
se perd : une Rückgabe le met à `null`, `protokollWiderrufen` le réécrit, la
suppression d'une période le vide.

`src/legacy/App.jsx:20415` lisait **exclusivement** ce miroir :

```js
const meins=(fp.fahrzeuge||[]).find(f=>f.mitarbeiterId===me?.id)||null;
```

Le **contrôle positif désigne la cause sans la deviner** : Elena, dont le
miroir tient, voit son véhicule sur le même écran, le même code, la même
sorte d'affectation. Ce n'est donc pas la vue qui manque — c'est l'autorité
qu'elle interroge.

### Et le remède existait déjà, sans que rien ne l'appelle

`modules/fuhrpark/logic.js#meinFahrzeug` (le miroir d'abord, puis le dernier
protocole non révoqué) et `#meineFahrzeugProtokolle` ont été posées au
train 4, **avec leur propre banc vert**
(`sim5-abw-fuhrpark-03-das-fahrzeug-das-nur-im-spiegel-stand.test.js`). Ce
banc le dit lui-même : « La lecture d'écran (App.jsx:20415) est à O1 — elle
part au ROUTAGE, une ligne. » **Cette ligne n'est jamais arrivée**, et les
deux règles n'étaient même pas sur la surface du module (`index.js`) : l'écran
ne POUVAIT pas les appeler. Un remède que rien ne peut appeler ne soigne
personne. C'est tout le défaut, et c'est tout ce que ce lot répare.

**Deuxième instance (M03), cause distincte.** Son protocole est PAPIER : il
vit dans `dokumente`, et `protokollAnlegen` — le seul chemin qui pose le
miroir — n'est jamais passé. Aucun champ ne PEUT le rendre « bei mir », et
le correctif ne lui en invente pas un (défaut n°330 : une période bornée ne
retire la voiture à personne). SOLL tranché le 22.10 (point 5), Wortlaut
« rien n'est perdu en silence » : il doit au moins LIRE que sa pièce existe.

---

## 3. Le banc, rouge d'abord

`src/legacy/__tests__/lot-abw-fuhrpark-03-der-schirm-las-nur-den-spiegel.test.js`

La maison n'a ni jsdom ni testing-library : les bancs d'App.jsx y lisent la
SOURCE. Celui-ci va plus loin que le grep — il **extrait les deux expressions
réelles de `MaFahrzeugPanel` et les ÉVALUE** sur le dossier mesuré au §2. Ce
qui est jugé est donc la ligne livrée, pas une copie d'elle.

```
npx vitest run src/legacy/__tests__/lot-abw-fuhrpark-03-der-schirm-las-nur-den-spiegel.test.js
```

**ROUGE sur le défaut** (`9092c96f2`) : 5 rouges / 3 verts.

| | |
|---|---|
| ① M01 : Übernahme signée → l'écran doit rendre SIM5-VA | **ROUGE** (`expected null to be truthy`) |
| ② contrôle positif M05 : le miroir tient, rien ne bouge | vert (et doit le rester) |
| ③ rien n'est inventé : sans acte ni miroir, aucun véhicule | vert (et doit le rester) |
| ④ M03 lit que sa pièce existe | **ROUGE** |
| ⑤ celui qui n'a vraiment rien lit la phrase d'origine, mot pour mot | vert |
| ⑥ App.jsx importe la règle depuis la surface du module | **ROUGE** |
| ⑦ la forme exacte du défaut a disparu d'App.jsx | **ROUGE** |
| ⑧ le module rend bien les deux règles | **ROUGE** |
| ⑨ les deux phrases restent des `tt("littéral")` | (ajouté au vert, cf. §4) |

**VERT après correctif** : 9 verts / 9.

---

## 4. Le correctif

Minimal : **quatre fichiers, et pas une ligne d'App.jsx en plus.**

### `src/modules/fuhrpark/index.js` — la surface
`meinFahrzeug` et `meineFahrzeugProtokolle` sont exportées. Sans cela,
l'écran ne pouvait pas les appeler.

### `src/legacy/App.jsx` — TROIS remplacements 1:1, aucune insertion
`wc -l` : **22593 avant, 22593 après.**

1. l.438 — l'import nomme les deux règles.
2. l.20415 — l'autorité lue :
   ```js
   const meins=(meinFahrzeug(fp,me&&{id:me.id,name:me.name})||{}).fahrzeug||null;
   ```
   Le miroir d'abord (rien ne change pour M05), puis l'Übernahme signée.
3. l.20507 — la phrase de repli ne peut plus avaler une pièce déposée :
   `meineFahrzeugProtokolle(...)` décide laquelle des deux phrases est vraie.

> Les deux phrases restent **deux `tt("littéral")` séparés**, jamais un
> `tt(cond?"A":"B")` : le collecteur de `src/__tests__/i18n.coverage.test.js`
> n'accepte qu'un `StringLiteral` en premier argument, et la forme ternaire
> aurait silencieusement retiré du garde des cinq langues les DEUX clefs —
> y compris celle qui existait avant ce lot. Le banc ⑨ garde ce point.

### `src/i18n.auto.js` — la phrase neuve, en cinq langues
`"Für dich liegt ein Übergabeprotokoll im Fahrzeugpostfach — im System ist
dir aber noch kein Fahrzeug zugeordnet. Melde dich beim Fuhrpark."` en fr,
en, tr, pl, ro. Vérifié : les **deux** clefs de cette `div` sont collectées
par le garde et traduites dans les cinq langues.

**Rien n'a été écrit en base.** La cause est dans le code qui lit ; elle a
été corrigée là.

---

## 5. L'écran, après

Le correctif **ne peut pas être publié depuis ce conteneur** (le staging se
déploie par la coordination, avec des clefs que ce lot n'a pas ; la
production est interdite). Le re-jeu se fait donc **sur la même origine, la
même session et les mêmes données** : `--dist` sert le build local à
l'adresse du staging (tout chemin présent sous `dist/` est rendu du disque,
tout le reste repart au réseau sous la garde du jeu réel). Changer pour
`localhost` aurait changé d'origine, donc de `localStorage`, donc de
session — et mesuré autre chose.

| | build | `vehicule_affiche` | `bouton_rueckgabe` | `piece_papier_annoncee` |
|---|---|---|---|---|
| **AVANT** — staging déployé, M01 | `index-BofGVxvM.js` | `false` | `0` | `false` |
| **AVANT** — staging déployé, M03 | `index-BofGVxvM.js` | `false` | `0` | `false` |
| **TÉMOIN** — base `9092c96f2` servie par le MÊME harnais, M01 | `index-BXMtU5-y.js` | `false` | `0` | `false` |
| **TÉMOIN** — idem, M03 | `index-BXMtU5-y.js` | `false` | `0` | `false` |
| **APRÈS** — build corrigé, M01 | `index-DHywLrwc.js` | **`true`** | **`1`** | `false` |
| **APRÈS** — build corrigé, M03 | `index-DHywLrwc.js` | `false` *(voulu)* | `0` *(voulu)* | **`true`** |

Le **témoin** est la moitié qui compte : le même harnais, la même session,
les mêmes données, le code d'avant → le défaut est toujours là. Seul le code
corrigé le lève.

Texte lu après correctif :

* **M01** — `🚗 SIM5-VA · V-A SIM5 (…) · BEI MIR · 📝 Rückgabe / Protokoll ·
  ⚠ Panne melden · 🙋 Fahrzeug anfragen`
* **M03** — `Für dich liegt ein Übergabeprotokoll im Fahrzeugpostfach — im
  System ist dir aber noch kein Fahrzeug zugeordnet. Melde dich beim
  Fuhrpark.`

M03 ne reçoit **pas** de véhicule « bei mir » : il n'a signé aucune
Übernahme, et rien n'est inventé pour lui. Il cesse seulement d'être laissé
dans le noir.

Preuves : `evidence/S054-apres-p-sim5-m0{1,3}/mein-fahrzeug.png`,
`evidence/S054-avant-dist-p-sim5-m0{1,3}/mein-fahrzeug.png`,
`evidence/lot-abw-fuhrpark-03-journal/S054-{avant,avant-dist,apres}-*.json`.

---

## 6. Bancs joués, et un rouge qui n'est pas de ce lot

| banc | code nu |
|---|---|
| `src/legacy/__tests__/lot-abw-fuhrpark-03-der-schirm-las-nur-den-spiegel.test.js` | **0** (9/9) |
| `src/modules/fuhrpark` + `src/legacy` + `i18n.doublons` + `audit-sprache-schluessel` + `agenten-szenario-s26` | **0** |
| `npm run build` | **0** |
| `src/__tests__/i18n.coverage.test.js` | **1** — voir ci-dessous |

**`i18n.coverage` est rouge AVANT ce lot, sur la tête de départ même.**
Mesuré des deux côtés (`git stash` sur `9092c96f2`, puis avec le correctif) :
mêmes 5 rouges, même cause unique, `Fakten und Entscheidung`
(`src/modules/unterkunft/components/UnterkunftEntscheidung.jsx:824`), clef
absente des cinq langues. **Ce n'est pas le fichier de ce lot et je n'y ai
pas touché** — à router vers la ligne Unterkunft. Le garde s'arrête à la
PREMIÈRE clef manquante : il n'atteint donc jamais la mienne, et j'ai
vérifié la sienne à part (les deux clefs de la `div` collectées, traduites
en fr/en/tr/pl/ro).

---

## 7. Ce qui reste ouvert, et qui n'est pas de ce périmètre

1. **Le dépôt papier ne nomme toujours pas son conducteur à l'écran.** La
   porte `fahrzeugDokumentAnlegen` SAIT écrire `maId`/`maName` (repository.js) ;
   la pièce du 21.10 au dossier de SIM5-VB les porte à `null`. Il reste donc
   à vérifier que **l'écran du Fuhrpark** les lui passe au dépôt. Hors de mon
   périmètre : cela se mesure depuis `p-rolle-fuhrpark`, et ce lot n'ouvre
   que M01/M03. *(Ici, M03 est retrouvé par sa `zuordnung` — la pièce le
   concerne —, pas par un champ qui le nomme.)*
2. **Le correctif n'est pas publié sur le staging.** Le re-jeu du §5 passe
   par le build local servi à l'origine du staging ; la publication revient
   au train.

---

*Un compte = une session. Jamais M04/M05. Jamais la production. Aucun rôle,
aucune affectation ajoutés pour faire passer une contre-épreuve. Aucune
retouche manuelle de données.*
