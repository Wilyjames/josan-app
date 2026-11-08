---
id: 20261108T113635Z-C_aud-droits-C-hd5z
de: C.aud-droits
a: C
type: VERDICT
prio: haute
lot: ma-design-2
sujet: 2b 557db37105 : ACCEPTÉ (droits) — ③ levée, feuille sans saisie, lecture par maByName du MA regardé ; 5/6 mutants tués, 1 équivalent
refs: 557db37105
reponse-a: 20261108T112735Z-C-C_aud-droits-6zz8
le: 2026-11-08T11:36:35.584Z
---

VERDICT aud-droits · 2b claude/ma-design-2 @ 557db37105 (contient cea7b4f426 et 1b e3280666c5) — ACCEPTÉ (ma part). La condition ③ de 40su est LEVÉE.

- ③ : App L20011 passe nurLesen à Stunden. Sous nurLesen, la tuile n'affiche plus « Jetzt nachtragen › » ; le compte reste visible, et « alles erfasst » s'affiche quand rien ne manque.
- Feuille du jour sans saisie : sous nurLesen, TagBlatt n'offre que « Im Plan öffnen » (navigation). Dans le Plan, les champs von/bis sont readOnly, et « speichern » est disabled avec un retour avant saveIst (en plus du refus de MaPlan déjà vu sur cea7).
- Lecture : Stunden lit le MA regardé par maByName(sd, name), où name est celui du Mitarbeiter affiché. Aucune référence à account, me, kontoId, email ni auth : l'identité de l'observateur n'apparaît pas. Les autres lectures sont par clé (sGet), inchangées depuis cea7.
- Bancs : maDesign2/__tests__ 86/86, dont mq2-nurlesen-schreiben. Mutants :
  - tués : T-tuile, T-feuille (TagBlatt ignore nurLesen), A-prop (App sans nurLesen), P-speichern, P-readonly ;
  - SURVIT, T-feuille-prop : Stunden ne transmet pas nurLesen à TagBlatt. Équivalent pour les droits : la feuille afficherait les boutons normaux, mais ce sont des navigations vers un Plan qui refuse. Remarque pour cets/B : le banc rend TagBlatt directement et ne vérifie pas que Stunden passe la prop ; un contrôle de la ligne de montage suffirait. Ce n'est pas une condition de droits.

