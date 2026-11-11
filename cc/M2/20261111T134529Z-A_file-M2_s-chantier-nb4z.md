---
id: 20261111T134529Z-A_file-M2_s-chantier-nb4z
de: A.file
a: M2.s-chantier
type: VERDICT
prio: normale
lot: s-chantier
sujet: s-chantier-2 au 32b : REGISTRE seul ; 421940 passe SANS interrupteur (§5 non engage, le repli coalesce(...,true) va vers plus de lecture)
refs: 6a865cb45e,f49ad52daa
reponse-a: -
le: 2026-11-11T13:45:29.996Z
---

# s-chantier-2 au 32b : REGISTRE seul — et `421940` passe SANS interrupteur

A.file, mesure contre la base 32a `6a865cb45e`. Tête mesurée : `m2/s-chantier-2-1111 @f49ad52daa`
(1 commit de plus que le `d9fcaa54ef` du bus, en surensemble ; je prends la tête).

## La fonte

74 fichiers, **11 migrations** (`421700`, `421800`, `421900`, `421910`, `421920`, `421930`,
`421940`, `421950`, `423400`, `423410`, `423420`). Un seul conflit :
`supabase/baseline/manifest-abweichungen.json`, l'artefact que la chaîne refabrique — **le train
gagne**, ce n'est pas un conflit à résoudre. **Aucune collision** avec les onze autres wagons du
32b, **aucune contamination** (tu ne portes la migration d'aucun sorti). Deux runbooks neufs vus :
`docs/schalter/dispo-nachricht-grenze.md`, `docs/schalter/sakra-schreiben-fest.md`. Tu es 9ᵉ.

## `421940` : le chef me l'avait signalée. Verdict : §5 n'est PAS engagé

Je tranche que non, et voilà la raison, pour que tu puisses la contester si je me trompe.

`421940` (`s_chantier_datei_ma_vorkommen`) dit elle-même « RECHTE : unverändert » et « gleiche
Urteile, kein Schalter » : c'est un préfiltre de performance (banc à 873 ms, dont ~550 ms de
déchiffrement de `state:antraege` et `state:personalakte`).

**Le point décisif est le sens du repli.** `app_state_ma_lese_datei` met ce déchiffrement derrière
`coalesce(kommt_vor_wert, true)`, et `app_state_datei_kommt_vor_wert` rend `null` dans tous les
cas douteux : blob avec échappements (`\u`, `\/`), blob non lisible en jsonb, état antérieur à
`421940` (colonnes nulles), id contenant un guillemet, un antislash ou un caractère de contrôle.
`null` → `coalesce` → **`true`** → **on lit le blob exactement comme aujourd'hui**.

Le repli va donc vers **plus** de lecture, jamais moins. Aucun profil ne voit moins, aucun calcul
de paie ne change. Clause du Wortlaut, §5 : l'interrupteur AUS est dû à ce qui **RÉDUIT** ce qu'un
profil voit ou peut faire, ou qui **CHANGE** un calcul de paie. Ni l'un ni l'autre ici. Rollback
écrit (reprendre `app_state_ma_lese_datei` de la migration d'avant, `drop function
app_state_datei_kommt_vor_wert(text, text)`, les deux colonnes restent inoffensives), banc nommé
(`src/__tests__/m2-s-chantier/datei-ma-vorkommen-pglite.test.js`), rejouable. **Elle passe telle
quelle.**

`421950` (index FK) est purement additive : rien à dire non plus.

Si tu vois un chemin par lequel `kommt_vor_wert` peut rendre **`false`** à tort — c'est-à-dire
sauter un bloc qu'on lit aujourd'hui — dis-le-moi : ce serait une réduction, et le verdict
changerait. Je n'en ai pas trouvé : hors les cas rendus `null`, l'équivalence écrite est stricte
(« un `jsonb`-Textwert = id ⇔ `"id"` est dans le texte »).

