# Les BLOCKED, recomptés sur la tête POSÉE `8d25a78a9` — le chiffre publiable

> Train 95, 15.10.2026. Recompte demandé par la coordination après la règle du
> boss : **deux mesures sur deux têtes ne se réconcilient pas, elles se
> REFONT sur la tête du jour.** Celle-ci est une tête POSÉE, pas une base.

## Le dénominateur, et un piège qu'il faut nommer

```
cellules de contrôle   9 886
NICHT_SPIELBAR         3 118
```

**Ce sont EXACTEMENT les chiffres que la coordination avait relayés.** Mes
3 163 sur 10 227 n'étaient ni faux ni en désaccord : ils portaient sur **une
autre population** — les preuves de mon rejeu unique, socle `12d5b06e7`. Deux
mesures justes sur deux arbres. Le boss avait raison et ma « réconciliation »
aurait été une perte de temps.

**LE PIÈGE, pour qui recomptera : cette tête porte TRENTE fichiers
`BEWEIS-BANC-*.jsonl`, pas vingt-huit.** Deux jours — 26.11 et 27.11 —
existent en double, dans `LAUF-4/` **et** dans `LAUF-4/BANC-ESSAI/`. Un
recompte qui ratisse récursivement compte ces deux jours deux fois et publie un
dénominateur gonflé. **Les 28 du dossier principal sont les preuves ; `BANC-ESSAI/`
est un essai.** Compté ici sans lui.

## La répartition

```
 2 070   A   le geste A ÉTÉ REFUSÉ — rien à rejouer, doubler ou défaire
   387   E   l'essai exige une donnée que le geste ne porte pas
   224   C   le monde MEM n'a pas la mécanique (version/CAS inerte)
   174   B   le geste N'ÉCRIT RIEN — pas d'acte à tracer
    97   D   aucun champ de motif dans l'eingabe
    94   F   pas de faux profil, ou le droit est inaliénable
    72   Z   reste à classer un par un
```

## Le chiffre publiable

La réserve qui a tué mon « 73 % » de ce matin **tient sur cette tête aussi**, et
plus durement :

```
famille A, verdict du GESTE qui porte la cellule :  FAIL 1 991  ·  PASS 61
```

```
JUSTES, exclusion signable  61 + 174 (B) + 94 (F)  =   329   11 %
EN AVAL D'UN FAIL — tombent avec lui                = 1 991   64 %
MANQUE DU DREHBUCH (D + E)                          =   484   16 %
LIMITE DU MONDE MEM (C)                             =   224    7 %
À CLASSER (Z)                                       =    72    2 %
```

**329 lignes à faire signer un jour, et non 2 316.** Onze pour cent, pas
soixante-treize. La correction que j'ai publiée ce matin ne dépendait donc pas
de ma population : **elle se reproduit sur la tête posée, et le chiffre y est
encore un peu plus dur.**

## Et dix-huit refus d'OUTIL sur cette tête

```
cellules NICHT_SPIELBAR portant une erreur JS : 18
```

J'en avais quatorze sur ma population et je les ai fermées aujourd'hui (les
quatre `(mitarbeiter||[]).map`, les quatre `(weeks||[]).flatMap`, les deux
`jetzt.toISOString`, les deux `Cannot destructure 'schreiben'`). **Dix-huit
ici : quatre de plus, que je n'ai pas encore vues.** Elles sont à moi, et je ne
les compte pas comme fermées tant que je ne les aurai pas nommées une par une.

## Ce que ce chiffre dit du travail

Les 1 991 ne se signent pas, ils se travaillent. **La file des FAIL et la liste
d'exclusions ne sont pas deux chantiers, c'est le même** — et il n'y a que 329
lignes à faire signer au bout. Le travail est plus grand qu'annoncé ce matin, et
c'est la vérité.

---

# ⚠ CE CHIFFRE EST MESURÉ SUR UN INSTRUMENT QUI N'EST PAS LE MIEN

Écrit après avoir nommé les dix-huit refus d'outil un par un, comme promis. Ce
que j'ai trouvé change la portée du 329 et doit se lire avec lui.

## Les dix-huit, nommés — et les dix-huit sont déjà fermés chez moi

```
 4   verwaltungRepository.dokumentAblaufMelden   (mitarbeiter || []).map is not a function
 4   distanzRepository.setzenViele               (paare || []).filter is not a function
 4   baustelleCascade.verwaisteBaustellen…       (weeks || []).flatMap is not a function
 4   verwaltungRepository.urlaubSpeichern        Cannot read properties of undefined ('jahr')
 2   lohnsaetze.stammdatenSchreiben              Cannot destructure property 'schreiben'
```

Joués sur MA tête, monde chargé : **les cinq familles passent.**
`urlaubSpeichern` y rend `modus = signature`, trois arguments positionnels
(`"m15"`, le konto, l'acteur), et **l'appel passe**. `setzenViele` y rend
`modus = signature`, deux arguments, et **l'appel passe**. Les trois autres sont
fermées par mes correctifs du jour.

## Pourquoi : le socle posé porte une version ANCIENNE de mon banc

```
scripts/v10/lauf4/banc/aufrufer.mjs
   sur 8d25a78a9 :  2 500 lignes
   sur l4c-k2    :  2 909 lignes

ce que le socle posé NE porte PAS :
   einzelArgument        (correctif ⑥, poussé AVANT aujourd'hui)
   parameterFormen · formenAusDeklaration   (la signature déstructurée)
   uhrWert               (l'instant ISO reçu en Date)
   avisTor               (les portes d'avis)
```

**Je ne pose jamais sur `v2-socle`** — c'est ma consigne et je m'y tiens. La
conséquence est celle-ci, et elle n'est ni un reproche ni une excuse : **le
chiffre publié décrit l'état du socle posé, mesuré avec un instrument de 409
lignes plus ancien que celui qui est livré sur `l4c-k2`.**

## Ce que ça fait au 329

Le 329 **reste le bon chiffre à publier aujourd'hui** : c'est l'état du socle
posé, et un chiffre publié se prend sur une tête posée. Mais il **bougera au
train qui prendra ma branche**, et dans un sens mesuré, pas supposé : mon rejeu
de huit jours sur `853c8f843` donne déjà **FAIL −40** et **18 → 0** cellules
mortes sur erreur JS pour ces jours-là.

**Donc : 329 aujourd'hui, et il faudra le refaire après la fusion.** Le refaire,
pas le corriger — c'est la règle du boss, et elle vaut aussi contre moi.

## Ce que je n'ai pas tracé

`urlaubSpeichern` tourne en `objet` sur le socle posé et en `signature` chez
moi, alors que les deux portent `argumenteNachSignatur`. **Je n'ai pas tracé
laquelle des 409 lignes fait cette différence, et je ne la devine pas.** Ce que
je mesure : là-bas la porte lève, ici elle passe.
