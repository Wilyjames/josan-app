# Relecture de la tolérance Kraftstoff — `bcdf94f76`, `sim5/korrektur-kraftstoff-a8`

> **Lecture seule. Je n'ai rien corrigé**, conformément à la consigne. Aucun
> fichier de cette branche n'est touché ; ce document vit sur la mienne.

Le commit est **bon dans son cœur** : la valeur est unique, la porte est unique,
et la migration du contrôle éditable est faite proprement pour qu'il n'y ait
jamais deux endroits qui écrivent la même règle. Ce que je rapporte ci-dessous
porte presque entièrement sur ce qui **entoure** ce cœur.

**7 trouvailles**, plus une note de contexte et deux hypothèses à moi que la
mesure a réfutées.

---

## Ce que j'ai vérifié et qui TIENT

**UNE seule valeur, lue par l'alerte.** Mesuré de bout en bout :

- une constante : `VERBRAUCH_SCHWELLE_STANDARD = 20` (`verbrauchSchaetzung.js:55`) ;
- un magasin : `S.verbrauchRegeln.schwelleProzent` (`repository.js:1082-1086`) ;
- une clé de cache : `VERBRAUCH_REGELN_QK` (`hooks.js:28`), lue par `hooks.js:125`
  **et** par `KraftstoffLeitstand.jsx:48` — la même ;
- une porte d'écriture : `verbrauchRegelnSpeichern`, et elle seule ;
- un chemin d'alerte : `hooks.js:134-142` → `wochenVerbrauch(… schwelleProzent)`
  → `verbrauchSchaetzung.js:244`.

`VerbrauchWoche` n'écrit plus (`ToleranzInfo` est en lecture seule avec un lien),
`KraftstoffEinstellungen` écrit par la même porte. **Aucune seconde autorité,
aucune seconde valeur sur cette règle.** C'est fait, et c'est fait juste.

**Le Verlauf porte les quatre choses demandées** (`repository.js:1116-1120`) :
qui (`details.akteur`, et `gesetztVon` dans le magasin), quand (`gesetztAm` +
`logEreignis`), **vorher**, **nachher** — et les deux valeurs sont formatées avec
la virgule décimale allemande. Le second clic sur la même valeur n'écrit pas une
seconde ligne (`unveraendert`, doctrine K1690). Rien à redire.

**Les cinq libellés neufs sont bien en cinq langues.** Compté dans
`i18n.auto.js` : 5/5 pour chacun des cinq, et 5/5 aussi pour les clés voisines
que l'écran réutilise (`Einstellungen`, `Keine Berechtigung`,
`Schwelle gespeichert`, `Schwelle unverändert`, `Schwelle muss zwischen 1 und
500 % liegen`).

**Le banc rend bien l'écran** — `renderToStaticMarkup`, convention de la maison,
pas de test interactif. Exigence remplie.

**Le refus est motivé sans le droit, à l'écran** : le champ et le bouton sont
`disabled`, le bouton porte `title="Keine Berechtigung"`, et la ligne 67 dit
« Nur der Kraftstoff-Manager ändert die Toleranz. » — traduite cinq fois.

### Et deux hypothèses à MOI que la mesure a réfutées

Je les écris parce qu'elles auraient fait deux fausses trouvailles.

1. **« Pendant le chargement, l'alerte retomberait en silence sur 20 % »** —
   `hooks.js:134` passe `null` quand la requête n'a pas abouti, et le défaut de
   paramètre de `wochenVerbrauch` ne rattrape pas `null`. **Faux** :
   `hooks.js:133` exige `regelnQ.isSuccess` dans `bereit`, et la mémo rend `null`
   sans `bereit`. Rien n'est estimé avec un seuil provisoire.
2. **« Le libellé `→ Einstellungen` n'est traduit dans aucune langue »** — mon
   sondage cherchait la mauvaise chaîne. Le code écrit `→ {tt("Einstellungen")}` :
   la clé est `Einstellungen`, et elle est bien là cinq fois.

---

## Le fait le plus utile de cette relecture : AUCUNE PORTE NE VOIT RIEN

J'ai rejoué, **au commit lui-même**, `src/modules/kraftstoff` et
`src/modules/diagnose` : **88 fichiers, 991 tests, tout vert.**

Les sept trouvailles ci-dessous ne rougissent donc **nulle part**. Les deux plus
lourdes — le 1:1 rompu dans deux fichiers cités 1453 et 519 fois, et le scénario
enregistré devenu injouable — sont précisément du genre qu'aucun banc ne
surveille : elles ne cassent pas un calcul, elles périment une **référence**. La
conclusion n'est pas « le commit est mauvais », c'est **« la suite verte ne dit
rien sur ce qu'on m'a demandé de vérifier »**, et c'est pour cela qu'une
relecture à l'œil était le bon outil.

## ① Le 1:1 est rompu dans DEUX fichiers cités par ligne

C'était l'exigence explicite — « rien n'est inséré dans un fichier cité par
ligne ». Mesuré :

| fichier | lignes | citations par ligne dans `docs/` |
|---|---|---|
| `VerbrauchWoche.jsx` | **246 → 223** (−23) | **1453** |
| `KraftstoffLeitstand.jsx` | **126 → 138** (+12) | **519** |

Les hunks :

```
VerbrauchWoche.jsx      @@ -18,9 +18,6 @@   (−3)
                        @@ -68,40 +65,21 @@  (−19)
                        @@ -110,7 +88,7 @@ · @@ -194,8 +172,7 @@
KraftstoffLeitstand.jsx @@ -14,7 +14,7 @@ · -22,6 +22,10 · -39,6 +43,9
                        @@ -105,6 +112,8 @@ · -119,8 +128,11
```

Tout ce qui suit la ligne 18 de `VerbrauchWoche.jsx` remonte de 3, tout ce qui
suit la 68 remonte de 22. Et ce n'est pas qu'une affaire de prose :
`docs/AUTOPILOT/VT2609/LAUF-4/ANKER-LECTEUR-V3-TABLE.json` stocke ses entrées
**avec le numéro de ligne dans la clé** —

```
"lnw.planzeiten@src/modules/ln/components/LnwVorbereitung.jsx:444"
```

— donc des entrées de table se périment **en silence**, dans un fichier que
personne ne relit à la main. Aucun rouge ne se lève.

*Je ne dis pas que la migration était évitable* : déplacer un contrôle hors d'un
fichier le raccourcit nécessairement. Je dis que l'exigence n'est pas remplie et
que le coût n'est nulle part nommé dans le commit.

## ② L'écran promet AU PRÉSENT un comportement qui n'existe pas — en cinq langues

`KraftstoffEinstellungen.jsx`, deux phrases que l'utilisateur lit :

- l.51 — « Eine einzige Schwelle … für zwei Zwecke: die Alarmschwelle über der
  Wochenschätzung **und die automatische Freigabe bei Aktualisierung des
  Betrags**. »
- l.64 — « … **innerhalb der Schwelle wird die Freigabe automatisch gesetzt**. »

Et le commit lui-même écrit : « **Volet SUIVANT (pas celui-ci)** : la Freigabe
automatique lira cette même règle ». Mesuré : **aucun code ne lit
`schwelleProzent` pour poser une Freigabe**. Les seuls lecteurs sont
`KraftstoffEinstellungen`, `VerbrauchWoche` (affichage), `hooks.js`,
`verbrauchSchaetzung` et le magasin.

Les deux phrases sont au présent de l'indicatif, pas au futur, et elles sont
parties en cinq langues. Un manager qui règle 15 % croira que les demandes dans
la tolérance se libèrent seules. Elles ne se libèrent pas.

## ③ Et pour les poser, une phrase VRAIE a été supprimée

L'ancienne ligne de pied disait :

> « Nichts wird gesperrt: über der Schwelle erscheint eine Warnung **hier und
> eine Zeile im Prüfassistenten des Lohns**. »

Vérifié : **c'est vrai, et ça l'est encore.** `verbrauchPruefPunkte`
(`verbrauchSchaetzung.js:349-358`) rend une anomalie « mittel » ; elle est
importée par `LohnBereich.jsx:100`, appelée l.475, et `PruefassistentPanel.jsx:40`
la commente. Le commit a donc **retiré une conséquence réelle** pour **affirmer
une conséquence future**. Des deux phrases, c'est la fausse qui est restée.

## ④ Le scénario ENREGISTRÉ de cet écran devient injouable

`src/diagnose/seiten-abdeckung.json` (entrée `kfv-r3`, écran
`kraftstoff-verbrauch-woche`, `"datei":"…/VerbrauchWoche.jsx"`) et
`src/diagnose/schirme-nach-abbildung.json:2080-2109` portent cet `input` :

> « Régler **kraftstoff.verbrauch-schwelle** à 10 et toucher
> **kraftstoff.verbrauch-schwelle-speichern**, sur une semaine payée 15 % au-dessus
> de son estimation. »

Après le commit :

- **`kraftstoff.verbrauch-schwelle-speichern` n'existe plus dans aucun
  composant** — il ne subsiste que dans les registres. Le geste ne peut pas être
  joué.
- `kraftstoff.verbrauch-schwelle` survit, mais **sur un `<div className="fns">`
  en lecture seule** (`VerbrauchWoche.jsx:76`). « Régler à 10 » est impossible
  dessus.

Dans `docs/` : **147** occurrences de l'ancre d'écriture, **141** de l'autre.

⚠ **Et le remède n'est pas de corriger ces JSON à la main** — ils sont réécrits
par l'outil seul. C'est le **scénario** qui doit viser le nouvel écran et les
nouvelles ancres (`kraftstoff.einstellungen-toleranz`,
`…-toleranz-speichern`), pour que l'outil les réécrive justes. Les deux nouvelles
ancres n'apparaissent aujourd'hui dans aucun registre.

## ⑤ Le rouge d'abord était un rouge de CHARGEMENT, et le banc verrouille la phrase fausse

Le banc est un fichier neuf qui importe un module inexistant : son rouge est
« Cannot find module », donc **zéro test joué**. Aucun des six cas ne pouvait
distinguer une implémentation juste d'une fausse avant que le fichier existe.
C'est exactement le piège que j'ai rencontré sur mon propre banc LN garder, et
la parade est d'une ligne : lire le fichier en tolérant son absence, pour que le
rouge tombe **sur les cas** et non au chargement.

Mais le vrai problème est plus grave que la méthode. Le cas ③ du banc dit :

```js
it("③ dit les DEUX usages dans son propre texte (alerte ET Freigabe) …", () => {
  expect(html.toLowerCase()).toMatch(/freigabe/);
});
```

**Ce cas garde la phrase de la trouvaille ②.** Un banc vert y certifie
maintenant que l'écran annonce la Freigabe automatique — c'est-à-dire qu'il
protège l'affirmation non tenue, et que la retirer fera rougir le banc.

## ⑥ Le refus qui atteint le toast parle d'un AUTRE geste, et n'est dans aucune langue

`speichern` (l.43) affiche `toast(tt(e.message), "err")`, et le message jeté par
`entscheidungsRechtFehler` (`repository.js:261-265`) est :

> « Kein Schreibrecht „Kraftstoff“ — **die Freigabe wurde entzogen** »

Deux choses :

- il parle de **la Freigabe d'une demande**, alors que l'utilisateur réglait une
  **tolérance** ;
- il est traduit **zéro fois** sur cinq. Son frère
  « Kein Schreibrecht „Kraftstoff“ — Freigabe und Ablehnung sind entzogen. »,
  lui, l'est cinq fois sur cinq.

**Honnêteté sur l'imputation** : `repository.js` **n'est pas touché** par ce
commit (0 ligne de diff), et l'ancien contrôle de `VerbrauchWoche` appelait déjà
la même porte avec le même `catch`. **Ce n'est donc pas une régression de ce
commit** — c'est un défaut préexistant qui voyage vers un écran neuf, où son
motif devient plus faux qu'avant.

## ⑦ Le Verlauf est complet mais non protégé, contre l'idiome de la maison

`repository.js:1115-1120` : `await sSet(...)` **puis** `await logEreignis(...)`,
sans `try`. Si le journal échoue, la valeur **est déjà écrite** et l'appelant
reçoit pourtant une erreur : le toast dit « échec », le réglage est en place, et
le manager retentera — pour tomber sur `unveraendert`.

L'idiome de la maison dit le contraire, et il est écrit
(`src/modules/ln/repository.js:34-38`) :

> « Trace best-effort : un journal muet ne fait jamais échouer l'action. »

Sévérité faible, mais la correction est de trois lignes et la maison a déjà
tranché la règle ailleurs.

---

## Note de contexte — PAS une trouvaille : une seconde « Toleranz » existe

`plausibilitaet.js:27` porte `toleranzBeleg: 0.1` (« 10 % d'écart versé/prouvé
encore normal »), utilisée l.69. Elle est **effectivement figée** : le seul
appelant, `LeitstandAnfragen.jsx:219`, appelle `plausibilitaet(a, umfeld)` sans
troisième argument, donc `plausiRegelnMitStandard(null)` rend le standard.

**Ce n'est pas une seconde valeur de la même règle** — et je ne la rapporte pas
comme telle. La tolérance des Einstellungen compare **l'estimation au Tankgeld** ;
celle-ci compare **le versé au prouvé**. Deux comparaisons différentes.

Je la signale pour une seule raison : le nouvel onglet s'intitule **« Toleranz »**
tout court (l.54), et son champ aussi. Un lecteur peut croire qu'il règle « la »
tolérance du carburant, alors qu'une autre, de 10 %, décide ailleurs et n'a
aucun endroit nommé. Le titre long de la section (l.49, « Toleranz: Abweichung
Schätzung ↔ Tankgeld ») lève l'ambiguïté — mais le champ, lui, dit « Toleranz ».
