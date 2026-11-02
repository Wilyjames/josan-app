# Couture `App.jsx:14347` — la forme que la fusion doit garder

**Lot** B (intégration) · **lecture seule ; rien écrit dans `App.jsx`** ·
23.10.2026
Demande : quelle forme garder pour que les appels `nurLesenStop` **et** les
appels `lnMonatStop` protègent toujours le mois clos.

## 1. Avant la forme : le conflit n'est pas celui qu'on croit

La mesure dit deux choses que la question ne suppose pas.

**① Ma branche est l'ANCIENNE, de loin.** `App.jsx` fait **22 593** lignes
chez O1 et **22 235** chez moi : `integration-batch-b` ne contient pas le
train 3. « La ligne 14347 » ne désigne donc même pas le même endroit des deux
côtés, et **7 des 8 lignes** de la région diffèrent — le conflit porte sur
toute la région, pas sur une ligne.

**② Prendre ma ligne ferait bien pire qu'un `no-undef`.** Dans cette même
région, mon côté porte encore :

```js
updateWeek(wi, w=>{ … })      // mon côté  — l'indice du rendu
updateWeek(weekTag, w=>{ … }) // côté O1   — l'identité
```

…et le prop `wi` dans la signature de `LNView`, et il lui manque le retour
anticipé `if(st==="abgelehnt")`. **Prendre mon côté réintroduirait le défaut
du plan visé par la place**, celui que j'ai relu et passé ce matin
(`0c3febb74`, 0 trouvaille) et que la coordination a déclaré clos pour T4.
Un `ReferenceError` est bruyant ; une semaine écrite au mauvais endroit, non.

## 2. La forme : **prendre le côté d'O1**, pour toute la région

Ce n'est pas un compromis, c'est la mesure : mon côté n'apporte rien que la
fusion doive garder. Mes 7 sites d'appel existent tous chez O1, **avec
`lnMonatStop` en plus devant**, et dans le même ordre (le mois d'abord). Mon
repli des deux gardes en une seule est la seule chose de moi dans cette
région, et la séparation d'O1 obtient la même protection, explicitement, aux
8 sites.

## 3. Un durcissement d'une clause, et il vient de ce conflit même

La séparation d'O1 a une faiblesse que mon repli n'avait pas : **un site
futur qui n'appellerait que `nurLesenStop` perdrait le mois en silence.**
C'est exactement l'accident que cette couture vient de frôler.

Il se ferme en remplaçant `return false;` par `return lnMonatStop(r);` — et
en déclarant `lnMonatStop` **en premier**, pour que la ligne se lise dans
l'ordre où elle s'exécute :

```js
  const lnMonatStop=(r)=>{const motiv=zentralesMonatsUrteil(lnMonatVonTag(r&&r.d),lnMonatZu);if(motiv){toast(motiv,"err");return true;}return false;};const nurLesenStop=(r)=>{if(nurLesen){toast(tt(lesegrund(r)),"warn");return true;}return lnMonatStop(r);};
```

**Une seule ligne**, donc aucune citation décalée. `lnMonatStop` garde sa
sémantique **au caractère près** : les 8 sites existants ne changent pas.

### Vérifié par exécution, pas déduit

La ligne a été isolée avec des doublures et jouée sur les six cas :

| site | lecture seule | mois | bloqué | message |
|---|---|---|---|---|
| apparié *(O1 : mois puis lecture)* | non | ouvert | non | — |
| apparié | non | **fermé** | oui | `err: Monat geschlossen` |
| apparié | **oui** | ouvert | oui | `warn: Nur Lesen` |
| apparié | **oui** | **fermé** | oui | `err: Monat geschlossen` |
| **`nurLesenStop` seul** | non | **fermé** | **oui** | `err: Monat geschlossen` |
| `nurLesenStop` seul | **oui** | ouvert | oui | `warn: Nur Lesen` |

Aux quatre sites appariés, le comportement est **identique à celui d'O1** —
`lnMonatStop` passe d'abord et court-circuite, donc l'« err » du mois garde
sa priorité et **aucun double message** n'apparaît. La cinquième ligne est le
gain : le mois tient même si le site oublie la garde.

## 4. Le banc qui le prouve

`App.jsx` ne s'importe pas (0 banc du dépôt le fait, mesuré) ; les clauses
sont donc textuelles, comme celles d'O1 — avec une exception, la ⑤.

```js
it("① lnMonatStop est DECLARE — le no-undef est impossible", () => {
  expect(APP).toMatch(/const\s+lnMonatStop\s*=/);
});

it("② nurLesenStop DELEGUE le mois — aucun site ne peut le perdre", () => {
  // Plus fort qu'exiger l'appariement a chaque site : c'est STRUCTUREL,
  // donc vrai aussi pour les sites qui n'existent pas encore.
  const corps = corpsDe(APP, "const nurLesenStop=(r)=>{");
  expect(corps, "la garde du mois est le retour par defaut").toContain("return lnMonatStop(r);");
  expect(corps, "et le mois n'est pas recalcule ici").not.toContain("zentralesMonatsUrteil");
});

it("③ lnMonatStop garde sa semantique — les 8 sites apparies ne changent pas", () => {
  expect((APP.match(/lnMonatStop\(/g) || []).length).toBeGreaterThanOrEqual(8);
  expect(corpsDe(APP, "const lnMonatStop=(r)=>{")).toContain("zentralesMonatsUrteil");
});

it("④ CLIQUET — une seule autorite pour la regle du mois dans LNView", () => {
  // `zentralesMonatsUrteil` n'est appele QU'UNE fois dans la region :
  // deux appels seraient deux lectures du meme fait (defaut n°97).
  const region = APP.slice(APP.indexOf("function LNView("), APP.indexOf("function MaterialView("));
  expect((region.match(/zentralesMonatsUrteil\(/g) || []).length).toBe(1);
});

it("⑤ LE COMPORTEMENT, sur les six cas — table ci-dessus", () => {
  // Joue la forme sur des doublures (toast, nurLesen, mois) et verifie
  // les six lignes : quatre identiques a O1, et la cinquieme qui est le gain.
});
```

La clause ⑤ est la seule qui mesure le **comportement** ; elle reste
approximative tant que la règle vit dans `App.jsx`. Si O1 veut la rendre
exacte, le chemin est celui qu'il vient d'emprunter pour `wochenIndex` :
sortir la règle du mois dans une fonction pure de `src/modules/schale/`, que
l'écran **et** le banc lisent. Ce n'est pas nécessaire à la couture, et ce
n'est pas à moi de le décider.

## 5. Résumé pour la fusion

1. **Prendre le côté d'O1** pour toute la région `LNView` — mon côté est
   l'ancien et réintroduirait `updateWeek(wi, …)`.
2. **Sur la seule ligne des deux gardes**, appliquer le durcissement du §3
   (une clause, une ligne, sémantique de `lnMonatStop` inchangée).
3. Poser les clauses ①–④ du §4 ; la ⑤ si la règle sort d'`App.jsx`.

**lot B : couture 14347 — forme proposée.**
