# Décision de coordination — les 128 gestes de `D-DREHBUCH-RECHT-ENTZOGEN`

**15.10.2026, coordination (poseur unique). Socle de la mesure : `4da6ac23e`.**
Réversible d'un mot de le propriétaire.

## La question

K4 a changé, pour la famille `D-DREHBUCH-RECHT-ENTZOGEN` (491 gestes), l'attente du
geste : `erwartet: erw` (qui portait `ergebnis: "refus"`) devient `erwartet:
{ ergebnis: "ok" }`. **Le thermomètre perd 128 gestes jouables** : 58,9 % → 57,1 %,
fautifs 1 605 → 1 733 (mesure d'A2 sur l'arbre fusionné).

A2 a refusé de trancher, à juste titre : « perte, ou disparition d'un faux vert ?
C'est du fond. »

## La mesure qui tranche, faite par la coordination avant de décider

`src/lib/torwache.js` : la garde lit le rôle dans la **SESSION**
(`verlaufAkteur()`), et **sans session elle ne juge rien** —

```
const a = verlaufAkteur();
const drole = a && a.drole ? String(a.drole).trim() : "";
if (!drole) return null;        // hors session : rien à juger
```

Le banc appelle la porte **nue**, donc hors session. **La porte ne refuse pas, elle
répond `ok`.** L'attente `refus` posée sur le geste était donc FAUSSE : elle
affirmait de l'app un comportement que l'app n'a pas par ce chemin.

## La décision

**Le changement de K4 est JUSTE et il monte. Les 128 ne sont pas une perte : c'est
une attente fausse qui disparaît.**

Deux raisons, et la seconde est la plus importante :

1. **Le code d'aujourd'hui fait foi** (clause 546). Un geste dont l'attente ment
   est un faux vert en attente : le jour où il passe, il prouve le contraire de ce
   qu'il dit prouver.
2. **RIEN N'EST PERDU DE CE QUI EST VÉRIFIÉ.** Le refus reste asserté, par le
   contrôle qui le juge réellement : `pruefung(t, "LIVE RIGHT REMOVED",
   { ergebnis: "refus", motif: erw.motif, quelle: erw.quelle, … })`. Le motif et la
   source voyagent avec lui. **La couverture du refus ne bouge pas d'un geste** ;
   seule l'attente propre du geste devient vraie.

## Ce que la décision coûte, et où il est routé

Ces 128 gestes attendent maintenant « ok », donc ils demandent une recette qui AGIT
pour de bon (ancre + geste), là où une attente de refus se jouait à moins cher.
**Ils redeviendront jouables honnêtement** par le travail de volume déjà commandé :
les gabarits (CET, CET-S1/S2/S3) et les ancres d'app (ANC1, ANC2, ANC3).

## Et comment le chiffre s'annonce

Au train qui porte cette tête, **le thermomètre BAISSE de 58,9 % à 57,1 %, et c'est
un progrès** : il cesse de compter comme jouables des gestes dont l'attente était
fausse. Un chiffre qui descend parce qu'il a cessé de mentir se publie avec sa
raison, jamais en silence — sinon le train suivant paraîtra réparer une régression
qui n'a jamais existé.
