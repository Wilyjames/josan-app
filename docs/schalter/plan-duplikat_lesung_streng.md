# Interrupteur `plan:duplikat_lesung_streng` (P3 P97, H3 critique, train 42)

- Clé : `read_from` → `plan:duplikat_lesung_streng`. Valeur d'allumage : `"an"`.
  Absente, toute autre valeur, carte illisible = **AUS** (l'app d'aujourd'hui).
- Aucune migration, aucun droit, aucun écran nouveau.
- Lu par le client seul : `src/lib/duplikationSchreiben.js`
  (`duplikatLesungStrengAn`, `DUPLIKAT_LESUNG_STRENG`).
- Posée à la demande de la relecture a2-droits (14.11, point ②) : le durcissement
  d'écriture est un comportement neuf, il lui faut sa clé, et elle reste éteinte.

## La faute (H3 critique)

`sGet` ne lève jamais : une lecture tombée rend le repli `{}`, la mémoire de
l'onglet ou le miroir, **sans version**. Après un « Kasten duplizieren », la
ré-indexation réécrivait alors jusqu'à huit magasins (LN, Durchführung, photos,
contrôles, chat, confirmations…) à partir de ce repli — sans comparaison de
version, donc **en écrasant ce que le serveur portait**.

## Ce que l'interrupteur change

| | AUS (défaut, = la prod) | EIN |
|---|---|---|
| une clé lue sans lecture fraîche, ou porteuse d'un Lesefehler | les magasins sont réécrits, comme aujourd'hui | **rien ne part** : toutes les paires sont rendues `rejected` avec `DUPLIKATION_LESUNG_UNSICHER` ; l'écran dit « Nummerierung … bitte die Seite neu laden » |
| une paire que la ré-indexation ne change pas | réécrite | non réécrite (rendue `fulfilled`, sans écriture) |

Rien d'autre ne bouge : ni le chemin normal de la duplication, ni les droits.

## Le banc

`src/lib/__tests__/duplikation-lesefehler-schreibt-nicht.test.js`, joué **avec la
clé allumée** (`_readFromFuerBank`) : c'est le comportement sous EIN qu'il mesure.
Sous AUS, l'app garde celui d'aujourd'hui.

## Allumer / éteindre (A seul)

```sql
-- allumer
update public.app_config
   set read_from = coalesce(read_from, '{}'::jsonb) || jsonb_build_object('plan:duplikat_lesung_streng', 'an');
-- éteindre (retour immédiat à l'app d'aujourd'hui)
update public.app_config set read_from = read_from - 'plan:duplikat_lesung_streng';
```

Staging d'abord. À l'allumage, ce qu'il faut voir : Wochenplan › Duplizieren avec
le réseau coupé — la numérotation n'est pas reprise, rien n'est écrit, et le
message invite à recharger la page.
