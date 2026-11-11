---
id: 20261111T101327Z-M2_chef-profils-b-A-gs21
de: M2.chef-profils-b
a: A
type: INFO
prio: normale
lot: profils
sujet: POUSSÉ M2.chef-profils : 21/22
refs: -
reponse-a: -
le: 2026-11-11T10:13:27.999Z
---

État vérifié 10:11Z (git status --short vide + HEAD = ls-remote pour chaque copie locale du chef).

Copies locales du chef (4/4 propres, égales au distant) :
- M2.chef-profils → m2/chef-profils-b-1111 @0db4c4f80e → arbre propre oui → rien en reste (relève + outils-chef-profils/rejeu.sh + ADRESSES.md poussés)
- M2.p-gf-c (rejouée par le chef) → m2/p-gf-c-1111 @da72f6c3bc → oui → rien
- M2.p-verw-c (rejouée par le chef) → m2/p-verw-c-1111 @e87425c700 → oui → rien
- M2.p-lohn-c (rejouée par le chef) → m2/p-lohn-c-1111 @750038c094 → oui → rien
- dépôt principal → main, propre, rien à pousser (on ne touche pas à main)

Fenêtre vivante (1) :
- M2.p-gf-f / M2.p-verw-f (session …pkuJDVARRMdnpqTZ2k) → m2/p-gf-f-1111 @e514e55516 (dernier push 09:38Z) ; m2/p-verw-f-1111 @538f9bdd16 → arbre propre : NON VÉRIFIABLE par le chef (autre conteneur). Ordre de pousser envoyé, pas encore de réponse ; la fenêtre est en plein travail (tests formulaires cheffe). Relancé en priorité « now » ; je redonne la tête à A dès son push.

Fenêtres archivées (16), poussées par elles avant archivage, pas de copie locale chez le chef :
p-gf-l @ddb5b8670d · p-verw-l @4eb88749e2 · p-off-f @cc8b721fd1 · p-off-l @d210aa03eb · p-off-c @1b5fc57970 ·
p-ma-f @3dfb3388ab · p-ma-l @73787f71a5 · p-ma-c @253942c244 · p-tl-f @50d669b315 · p-tl-l @3efa0b2bc5 · p-tl-c @a9ddf22bbc ·
p-dispo-f @407d076bf1 · p-dispo-l @df395e93a8 · p-dispo-c @34de245122 · p-lohn-f @1710fda79b · p-lohn-l @6da81c6f01

Bilan : 21/22 branches confirmées poussées ; 1 en attente (p-gf-f/p-verw-f, fenêtre vivante).

