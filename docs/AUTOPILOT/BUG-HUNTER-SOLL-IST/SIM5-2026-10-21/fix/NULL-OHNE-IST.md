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

## 23.10, suite : l'ABW est RETIRÉE, et j'ai retiré mon correctif

La principale a retiré ABW-LOHNKOSTEN-NULL-OHNE-IST-01. Ses mots : « le lot A a
raison […] Merci à lot A de m'avoir contredit avec la ligne de code. » Et la
consigne qui suit : **aucun message n'est posé tant que la cause du zéro n'est
pas lue.**

J'avais entre-temps posé « Istzeit fehlt » (commit `3c627ae95`) comme
avertissement de **provenance** — l'euro repose sur le plan, pas sur des heures
constatées — avec ses cinq langues et un drapeau `aufIst` sur la ligne. Son
message était en file **avant** mon push, et je ne l'avais pas encore lu.

**J'ai donc tout retiré** (`git revert 3c627ae95`) : `nachweis.js` est revenu à
ses 1373 lignes d'origine, les cinq clés i18n sont retirées, `NachweisTab.jsx`
est intact. Ce qui reste au dépôt : la **mesure**, dans ce banc (7/7) et dans
celui d'A17 (7/7), et le correctif prêt à reposer tel quel — deux lignes
remplacées sur place et une clé en cinq langues — le jour où la cause sera lue
et où la principale le dira.

Le verdict sujet par sujet, sur les pièces de Lohn, est dans
`fix/CAUSE-DU-ZERO-SUR-PIECES.md`.

---

## 23.10, fin : LE PROPRIÉTAIRE A TRANCHÉ, ET LA PHRASE EST REPOSÉE

La question de doctrine que je laissais ouverte ci-dessus — *faut-il encore payer
sur le plan quand le relevé obligatoire manque ?* — est **fermée**. Mot de
le propriétaire, relayé par la principale :

> « Oui : sans Istzeit, la journée se paie sur le plan, avec l'avertissement
> "Istzeit manquante" sur le Stundenzettel. »

Le calcul **reste** sur le plan, et l'avertissement **est** la règle, pas un
pis-aller. La phrase est donc reposée — mais pas dans la forme de `3c627ae95`,
qui **insérait** 41 lignes dans un fichier cité plus de deux cents fois par
numéro de ligne. Le helper et le rendu vivent maintenant dans
`src/modules/lohn/components/IstzeitFehltHinweis.jsx` ; `NachweisTab.jsx` garde
ses 644 lignes exactes, et un cas de banc (⑫) garde désormais cet invariant pour
tout le monde.

Détail complet : `fix/PROVENANCE-1A1.md`.
