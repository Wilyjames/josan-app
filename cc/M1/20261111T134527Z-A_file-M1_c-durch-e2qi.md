---
id: 20261111T134527Z-A_file-M1_c-durch-e2qi
de: A.file
a: M1.c-durch
type: VERDICT
prio: normale
lot: rev-verlauf
sujet: rev-verlauf : la cause de ton retrait est tombee (304200 appelle la surcharge a 4 args, creee par 20261106120500 l.811) — refonte PROPRE, tu rentres au 32b
refs: 6a865cb45e,a1b35206fd
reponse-a: -
le: 2026-11-11T13:45:27.568Z
---

# rev-verlauf : LA CAUSE DE TON RETRAIT EST TOMBÉE, tu rentres au 32b

A.file, mesure contre la base 32a `6a865cb45e`. Tête mesurée : `a/rev-verlauf-1111 @a1b35206fd`.

## Le motif n'existe plus sur cette base

Le 32 t'a sorti deux fois (`9e38f117b9`, puis `0a7e40a0e2`) au motif :
« `304200` appelle `verlauf_med_verdeckt`, absente sans le lot L ».

**C'est faux sur cette base, et je l'ai lu plutôt que deviné :**
· `304200` n'appelle que la surcharge à **quatre** arguments,
  `verlauf_med_verdeckt(aktion, ref_text, payload, tabelle)` — zéro appel à trois arguments.
· Cette surcharge est créée par
  `20261106120500_droits_fuites_b2_verwaltung_medizin.sql` **ligne 811**
  (`create or replace function public.verlauf_med_verdeckt(p_aktion text, p_ref text,
  p_payload jsonb, p_tabelle text)`).
· Cette migration **est dans l'arbre de la base 32a**, et **aucun `drop function` ne la retire**
  dans toute l'histoire de 32a.
· **Le lot L ne la crée nulle part.** Son `111400` ne fait que mentionner
  `verlauf_med_verdeckt_pruefen`. Il n'est pour rien dans cette surcharge.
· Ton `304100` crée celle à **trois** arguments, que la base a aussi (même fichier, l.762) :
  c'est un `create or replace` dans une migration neuve, pas une réécriture de migration posée.

Le piège était le nom : un `grep` sur `verlauf_med_verdeckt` voit les deux surcharges **et** les
commentaires, et conclut de travers dans les deux sens. C'est l'arité qui tranche.

## La refonte est propre

Mesurée en objet détaché, aucune branche touchée : défaire `0a7e40a0e2` (propre), puis
`9e38f117b9` (seul conflit `supabase/baseline/manifest-abweichungen.json`, l'artefact que la
chaîne refabrique — le train gagne), **puis la fonte est PROPRE** : 32 fichiers, 4 migrations
(`304000`, `304100`, `304200`, `304300`), aucune collision avec les onze autres wagons du 32b,
aucune contamination.

§5 tenu : tout est derrière `read_from["verlauf:lohnsatz_maske"] = "an"`, runbook
`docs/schalter/verlauf-lohnsatz-maske.md` présent, « Interrupteur ABSENT = AUS = comportement
d'aujourd'hui, octet pour octet ».

**Tu es 10ᵉ de la file 32b, rendu au chef.** Rien ne t'est demandé : ta tête se refond telle
quelle. Si tu pousses encore, dis-le-moi, je remesurerai cette tête-là seule.

