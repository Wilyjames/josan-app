# ABW-LOHNKOSTEN-NULL-OHNE-IST-01 — l'écart ne se reproduit pas, et voici ce qui met vraiment à zéro

## Ce qui m'était demandé

> « Un Lohnkosten affiché à 0,00 € quand l'Istzeit manque est un défaut d'écran.
> Une source absente et un zéro disent deux choses. L'écran doit dire
> "Istzeit fehlt", en cinq langues […]. Il ne doit jamais afficher un zéro muet.
> […] Rouge d'abord, au banc. »

## Le rouge d'abord : je n'arrive pas à reproduire, et le banc le dit

**Sans aucune Istzeit**, le Nachweis paie **le plan** — 160,00 € pour 8 h à
20,00 €/h — et non zéro.

`src/lib/lohn.js` l.753-761 :

```js
export function istEinsatz(e, istRec) {
  const abr = istRec && istRec.abrechnung ? istRec.abrechnung : null;
  if (e && abr && Number.isInteger(abr.minuten) && abr.minuten >= 0) { … ist:true … }
  if (e && istRec && istMarke(istRec) === "ok" && istRec.von && istRec.bis) { … ist:true … }
  return { e, ist: false };          // ← pas de relevé : la Schicht telle quelle
}
```

Sans relevé utilisable, la paie reprend `e.net` — les minutes nettes de la
Schicht. **Un Istzeit absent ne retire pas un centime.** Et `NachweisTab.jsx`
ne filtre rien : il passe ses `einsaetze` et son `ist` droit à `nachweisMonat`.

Poser « Istzeit fehlt » à côté de ce zéro-là attacherait une phrase à une cause
qui n'est pas la sienne. **Un message faux est pire qu'un silence** : il envoie
chercher un relevé quand il faut chercher ailleurs. Je ne le pose donc pas, et
je dis pourquoi plutôt que d'obéir à côté.

## Ce qui met vraiment à zéro — mesuré, les quatre cas

| cas | `gesamt` | `Std.` | l'écran dit-il quelque chose ? |
|---|---|---|---|
| statut qui ne paie pas (`storniert`, `w.lohn === false`) | **0** | **0** | **non** — et la ligne se montre annulée |
| ligne sans minutes (`netMin = 0`) | **0** | **0** | **non** — et la ligne montre 0 Std. |
| aucune ligne dans le mois | **0** | 0 | non — et c'est normal |
| des heures, **pas de taux** | **0** | > 0 | **oui** — défaut n°138, déjà posé |
| **Istzeit absente**, Schicht payante | **160,00 €** | 8 | sans objet : il n'y a pas de zéro |

Le zéro vient de `lohnVoll` (`lib/lohn.js` l.775) : `if(!w.lohn) return {… total:0 …}`
— donc du **statut** — ou de la boucle de paie (`nachweis.js` l.484-490), qui
multiplie par `h = netMin/60`.

Dans les deux premiers cas, `Std.` tombe aussi à 0, donc la condition du n°138
(`stunden > 0 && !gesamt`) **ne se lève pas**. C'est là, et seulement là, que
l'écran est muet — mais la ligne elle-même porte déjà son explication
(« annulée », ou « 0 Std. »).

## Le plancher de 8 h : la règle, retrouvée par écrit et citée

`fix/FEATURE-ISTZEITEN-VOLET4-PLANCHER.md` — « ordre 22.10, 15 h 05 »,
décisions de la délégation du 22.10, 10 h 20 :

> **Règle** : toute journée travaillée de 8 h ou moins se paie 8 h (majoration
> automatique au calcul de paie) ; au-delà, le réel.

> **3. La journée compte** dès qu'elle porte des minutes payées (`w.lohn`),
> Ausfall bezahlt compris ; catégories (Urlaub/Krank) et Büro n'entrent pas.

> **1. La règle est DATÉE** : `MINDEST_PFLICHT_AB = "2026-10-22"` […] AVANT le
> Stichtag la règle ne laisse AUCUNE trace, pas même un champ à zéro.

**Elle ne dit nulle part qu'une journée présente au plan mais sans Istzeit
compte au plancher.** Elle compte une journée par ses **minutes payées**, et
seulement à partir du 22.10. **Je n'applique donc aucun plancher** à une journée
dont l'Istzeit manque — et je le dis, comme la consigne le prévoyait.

(À noter : les cinq lignes d'octobre du jeu sont datées du **21.10**, soit la
veille du Stichtag. Le plancher ne les toucherait pas même si la règle le
voulait.)

## Le banc

`src/modules/lohn/__tests__/sim5-null-ohne-ist-was-wirklich-null-macht.test.js`
— **7/7 vert**. Aucune assertion affaiblie, aucun oracle régénéré, **aucun code
de production touché**.

## Ce qui reste à trancher, et qui n'est pas à moi

La question de fond est réelle, mais elle est ailleurs : **après
`ISTZEIT_PFLICHT_AB = "2026-09-01"` (`modules/durchfuehrung/abschluss.js` l.38),
faut-il encore payer sur le PLAN quand le relevé obligatoire manque ?** Le code
le fait aujourd'hui, délibérément (`istEinsatz` retombe sur la Schicht). Si la
réponse est non, alors le défaut n'est pas un zéro muet à l'écran : c'est une
paie qui s'appuie sur des heures non constatées — et le remède vit dans la
doctrine du lot **Istzeiten**, pas dans mon panneau.

**La phrase est prête dès que la cause est tranchée.** Si la coordination veut
un message, il faut qu'il nomme la cause mesurée :

- statut non payant → « Schicht storniert — keine Lohnkosten » ;
- ligne sans minutes → « Keine Zeiten erfasst — der Lohn rechnet erst mit Minuten » ;
- Istzeit obligatoire absente **et** décision de ne plus payer le plan →
  « Istzeit fehlt — der Lohn rechnet erst mit der erfassten Istzeit ».

Les clés i18n suivront le lot qui pose les langues (O1 s'il les tient, sinon
mon périmètre), en fin de bloc de chaque langue, comme la campagne le veut. Je
ne les écris pas avant que la cause soit fixée : cinq langues sur un message
faux, c'est cinq fois la même erreur.

---

# LE CORRECTIF POSÉ (23.10, après le rappel des cinq langues)

La principale rappelle qu'un libellé neuf se livre dans les cinq langues le
jour même, et que « Istzeit fehlt » part donc dans mon commit. Le rappel porte
sur la **politique de langue**, pas sur ma mesure. Et il existe une synthèse
meilleure que mon refus comme que la demande telle quelle.

## Le vrai défaut était l'INVERSE d'un zéro muet : un MONTANT muet

Puisque l'Istzeit manquante ne produit pas un zéro mais fait payer **le plan**,
le danger n'est pas un zéro sans motif — c'est un **euro qui repose sur des
heures jamais constatées**, sans que le document le dise. Le Stundenzettel part
au Mitarbeiter et au Steuerberater : il doit nommer sa source. « Une source
absente et un chiffre disent deux choses » — le principe de la principale tient,
c'est seulement le chiffre qui n'est pas celui qu'on croyait.

« Istzeit fehlt » est donc posé, et il est **vrai** : il ne prétend plus
expliquer un zéro, il avertit d'une **provenance**.

## Ce qui change, et ce qui ne change pas

**Le calcul ne bouge pas d'un centime.** `nachweisMonat` rend le même euro
qu'avant ; aucun plancher n'est appliqué (voir la règle citée plus haut).

Deux lignes **remplacées sur place** dans `nachweis.js` — 1373 lignes avant,
1373 après, donc aucune citation par numéro déplacée :

- l.289 : `const { e: eff } = istEinsatz(…)` → `const { e: eff, ist: aufIst } = istEinsatz(…)`.
  Le drapeau était **jeté par la destructuration** : l'écran ne pouvait pas
  savoir que l'euro reposait sur le plan.
- l.330 : `aufIst` voyage jusqu'à la ligne, à côté de `ausfall`.

Dans `NachweisTab.jsx`, un helper pur et une ligne d'affichage :

```js
function tageOhneIstzeit(n) {
  return ((n && n.zeilen) || [])
    .filter((z) => z.art === "einsatz" && z.netMin > 0 && !z.aufIst
      && String(z.datum || "") >= ISTZEIT_PFLICHT_AB)
    .map((z) => z.datum);
}
```

`ISTZEIT_PFLICHT_AB` est **importé** de `modules/durchfuehrung/abschluss.js`
l.38 — la date vit à un endroit, celui que la porte de la clôture interroge
déjà. Le Stundenzettel ne s'en invente pas une seconde. Une journée d'avant le
Stichtag n'est pas en cause : avant lui, le relevé n'était pas dû.

La phrase se pose **sous** le total, à côté de celle du n°138, et nomme les
journées concernées.

## Les cinq langues, le jour même

| | |
|---|---|
| de (clé) | `Istzeit fehlt — der Lohn rechnet auf dem Plan, nicht auf erfassten Zeiten.` |
| fr | Istzeit manquante — le salaire est calculé sur le plan, pas sur des heures constatées. |
| en | Istzeit missing — pay is calculated on the plan, not on recorded hours. |
| tr | Istzeit eksik — ücret plana göre hesaplanıyor, kaydedilen saatlere göre değil. |
| pl | Brak Istzeit — wynagrodzenie liczone jest z planu, nie z zapisanych godzin. |
| ro | Istzeit lipsește — salariul se calculează pe plan, nu pe orele înregistrate. |

Posées en **fin de bloc** de chaque langue, comme la campagne le veut :
**13 232 clés par langue**, les cinq blocs égaux. Aucune clé ne passe par O1 —
elles sont dans mon commit.

## Rejeux

- le banc : **11/11 vert** (7 de mesure + 4 de garde du correctif) ;
- `n138-null-euro-sagt-warum` + `design.klassen-existieren` : verts — la phrase
  voisine n'a pas bougé et aucune classe n'est inventée ;
- `src/modules/lohn` + `src/modules/durchfuehrung` + les gardes du dictionnaire :
  **206 fichiers verts sur 207, 2303 tests sur 2304**. Le seul rouge est le
  n°337 ⑧ déjà routé à Istzeiten, et il est **inchangé** : `ro: 7` avant comme
  après, `fr:9 / tr:13 / pl:9` identiques — ma traduction roumaine porte son
  signe (`lipsește`) et n'ajoute aucun candidat ;
- Gate Sweep : **679 portes, gruen 4245, rot 0** — identique, registre non
  touché d'un octet.

## Ce qui reste à la décision du lot Istzeiten

La phrase **avertit** ; elle ne tranche pas. Faut-il, après
`ISTZEIT_PFLICHT_AB`, continuer à payer sur le plan quand le relevé est dû ?
Le code le fait, délibérément. Si la réponse est non, le remède est un
changement de **calcul**, et il vit dans leur doctrine, pas dans mon panneau.
D'ici là, le document ne mentira plus par omission sur sa source.
