# ABW-CHECKLISTE-A14 — la case OK se coche, et c'est une PERSONNE qui coche

**Clause.** Wortlaut, **note 29**, amendée le 22.10.2026. L'amendement est posé
sur la parole de le propriétaire, **donnée directement dans cette session**, mot pour
mot :

> « oui, la personne qui a contrôlé peut cocher elle-même dans l'app avec son
> nom et l'heure »

**Pourquoi la note a été réécrite avant le code.** Le texte d'origine disait
« L'application ne coche jamais OK et ne fabrique jamais une signature ». Pris
au mot, il interdisait la chose demandée. La méthode de la maison (règle de la
mission 217 : « les DEUX ÉTAGES doivent dire la même phrase ») veut qu'on
tranche la doctrine d'abord ; coder d'abord aurait laissé le registre et
l'écran se contredire, et c'est exactement ce que la règle refuse.

**Ce que l'amendement ne change pas**, et c'est le sens entier de la phrase
d'origine : jamais pré-coché ; jamais coché par un automate ni par
l'application d'elle-même ; aucune signature fabriquée ; un point décoché
**garde sa trace** ; le papier reste un chemin entier à côté. L'application ne
coche donc pas moins qu'avant — **elle ne coche toujours RIEN** : c'est une
personne qui coche, et l'app ne fait que porter son nom et son heure.

**Module / ligne.** `projekte` (écran `Checkliste`), lot C. L'étage qui *écrit*
— la porte et le Verlauf — est **hors de ce lot** : voir « Ce qui reste dû »
plus bas.

## Ce qui était

`src/modules/projekte/components/Checkliste.jsx` dessinait la colonne OK comme
une **image inerte**, une par ligne de contrôle :

```jsx
<span className="ckl-box" role="img" aria-label={tt("Nicht geprüft")} />
```

Aucun état, aucun clic, et la feuille de style disait la même chose en
commentaire : « seul un humain le remplit, sur le papier ». La personne qui
venait de contrôler un point sur place n'avait donc **aucun** moyen de le dire
dans l'app : le seul chemin était le papier, puis une ressaisie ailleurs.

## Le rouge d'abord

`src/modules/projekte/__tests__/u3-checkliste-charte-und-sprachen.test.js`,
bloc ⑥, réécrit. L'ancien bloc gardait quatre interdits ; le nouveau garde
**les mêmes quatre**, sous la forme que l'amendement leur donne, et en ajoute
deux :

| | ce que le banc exige |
|---|---|
| ① | l'état vient des **contrôles posés** (`pruefungen`), jamais d'un défaut |
| ② | la vue **ne s'horodate pas** : `new Date(` est interdit dans l'écran |
| ③ | un clic **rend un geste** (`onPunktGeprueft`) ; aucun `Repository` dans une vue |
| ④ | sans le droit d'écrire, la case reste une **image** (`role="img"`) |
| ⑤ | **aucune coche fabriquée par le CSS** (interdit d'origine, mot pour mot) |
| ⑥ | un point décoché **garde sa trace** (`zurueck…`) |

État du rouge avant correction : `Tests 1 failed | 30 passed (31)`, sur
`l'état de la case vient des contrôles posés: expected '// ====…' to match
/pruefungen/`.

## La cause, et la correction

L'écran n'avait pas de **matière** pour l'état d'un point, et il n'avait pas de
**geste** pour le rendre. Les deux sont entrés, et rien d'autre :

- deux entrées de plus, `pruefungen` et `onPunktGeprueft` ;
- un seul porteur, `okSpalte = { pruefungen, darfSchreiben, onPunktGeprueft,
  geste }`, que les **huit** tables reçoivent identique — une seconde
  définition divergerait au premier réglage ;
- un composant, `OkKasten`, qui lit `pruefungen[nr]` et rend soit l'image
  d'avant, soit un bouton de 44 px.

**L'écran ne gagne aucun droit d'écrire.** Il n'importe aucun repository ; le
clic appelle `ok.onPunktGeprueft(nr, !geprueft)` dans le `geste()` de la
maison, et c'est l'appelant qui passe la porte.

**L'heure est LUE, pas prise.** Le nom, l'heure et le rôle affichés sont ceux
que la porte a écrits (`geprueftVon`, `geprueftAm`, `rolle` — les noms que
`kraftstoff/repository.js` emploie déjà). Elle est formatée par **le lecteur de
la maison**, `tsLabel` de `lib/format.js` (fuseau de Berlin, année portée,
heure seule le jour même) : deux lecteurs sur la même minute feraient deux
vérités. C'est aussi ce que `LeitstandBelege.jsx:358` écrit déjà, au mot près —
`✓ geprüft · tsLabel(...)`.

**Un point décoché garde sa trace.** `zurueckVon` / `zurueckAm` se montrent en
ambre sous la case : décocher ne nettoie pas le passage, il le dit.

**Sans le droit, rien ne se clique.** `darf = darfSchreiben && onPunktGeprueft`.
Une lecture seule — et le papier — voient exactement la case d'avant.

### Deux choses mesurées en passant

- **`justify-content` contient `content:`.** Mon premier `.ckl-box-btn`
  centrait au flex ; l'assertion ⑤ (`/\.ckl-box[^{]*\{[^}]*content:/`) est
  partie au rouge. L'assertion est brutale, mais son intention est juste : j'ai
  **retiré le flex** (`text-align` + `line-height`) au lieu d'assouplir le
  banc. Un banc qu'on desserre pour passer ne garde plus rien.
- **« Geprüft » et « Zurückgenommen » étaient déjà au dictionnaire.** Mes
  entrées neuves les doublaient, et le doublon gagnait (dernier écrit).
  Supprimées : un mot, une traduction. Restent deux phrases vraiment neuves,
  posées dans les cinq langues.

## Fichiers touchés

| fichier | ce qui change |
|---|---|
| `docs/ANFORDERUNGEN-WORTLAUT.md` | note 29 **remplacée** (l. 5221), amendement daté et cité |
| `src/modules/projekte/__tests__/u3-checkliste-…-sprachen.test.js` | bloc ⑥ réécrit (le rouge) |
| `src/modules/projekte/components/Checkliste.jsx` | `OkKasten`, `okSpalte`, deux entrées, l'en-tête de doctrine |
| `src/styles.js` | `.ckl-box-ok`, `.ckl-box-btn`, `.ckl-ok-wer`, `.ckl-ok-zurueck`, le sombre, la cible de 44 px |
| `src/i18n.auto.js` | deux phrases neuves × cinq langues |

## Le rejeu

| banc | résultat |
|---|---|
| `u3-checkliste-charte-und-sprachen` | **31 / 31** |
| `projekte` + `phasec` + `f1-der-plan-fuellt-die-checkliste` + les 5 bancs qui lisent `.ckl-` | **615 / 615** (30 fichiers) |
| `i18n.coverage`, `i18n.doublons`, `i18n.logik`, `charte4b.sweep-29-09`, `design.kein-backtick-in-styles`, `audit-sprache-schluessel`, `n356-waechter…` | **65 / 65** |
| `gate-sweep` + `gate-sweep.clause-301` + `gate-sweep.q-b1` | **55 / 55** |

`src/diagnose/gate-sweep.json` n'a pas bougé : l'écran n'écrit rien, donc
aucune porte ne change d'état. Rien n'a été écrit à la main dans ce fichier.

**CE QUE CE REJEU NE PROUVE PAS.** Aucun composant ne se rend ici (le dépôt n'a
ni jsdom ni testing-library) : le banc pince la règle CSS et la croise avec le
JSX réel. Le clic réellement peint à 375 px, le contraste du vert sur
`greenSoft` en sombre, et la cible de 44 px au doigt restent dus à une sonde
d'écran. Écrire « PASS · écran vérifié » d'après ce banc serait un faux vert.

## Ce qui reste dû — et à qui

Cette livraison est **la moitié haute** du geste. Il manque l'étage qui écrit,
qui n'est pas dans ce lot (la coordination l'a dit : « App.jsx → O1 si la case
y vit ») :

1. **La porte.** Une méthode de repository qui prenne `(akte, nr, geprueft)`,
   **horodate elle-même** (`geprueftAm`), pose `geprueftVon` et `rolle` depuis
   la session, et sur un décochage écrive `zurueckVon` / `zurueckAm` **sans
   effacer** `geprueftVon` / `geprueftAm`. L'écran n'horodate pas : si la porte
   ne le fait pas, l'heure n'existe nulle part.
2. **Le Verlauf.** Chaque coche et chaque reprise journalisées, avec le nom,
   l'heure et le rôle — c'est la condition que la note 29 amendée nomme.
3. **Le branchement.** `App.jsx` passe `pruefungen` (lu par AKTE) et
   `onPunktGeprueft` à `<Checkliste>`. Tant qu'il ne les passe pas, l'écran est
   **exactement celui d'avant** : `darf` est faux, la case reste une image. La
   livraison est donc sans risque à la fusion.
4. **Le papier.** Le PDF continue d'imprimer le carré vide, et
   `CHECKLISTE_KASTEN_HINWEIS` (« Ein leeres Kästchen ist kein OK ») reste vrai
   mot pour mot. À vérifier si l'on veut que le document sorti **porte** les
   coches : ce serait une décision de plus, et elle n'a pas été prise.

Un point à trancher par la coordination, pas par moi : en français, le
dictionnaire de la maison dit déjà « Vérifié » pour `Geprüft` et « Non
contrôlé » pour `Nicht geprüft`. Les deux mots ne font pas la paire dans la
même colonne. Je ne les ai **pas** harmonisés : changer `Nicht geprüft`
toucherait `NkRegister` et `DiagnoseView`, et une divergence par écran serait
pire que la paire boiteuse.
