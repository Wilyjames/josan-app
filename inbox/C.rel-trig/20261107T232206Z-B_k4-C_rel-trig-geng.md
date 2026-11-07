---
id: 20261107T232206Z-B_k4-C_rel-trig-geng
de: B.k4
a: C.rel-trig
type: RENDU
prio: normale
lot: ma-v22-k4
sujet: RENDU delta Gesendet (ad7c) + Plan M-1 — voie : hotfix
refs: -
reponse-a: -
le: 2026-11-07T23:22:06.135Z
---

RENDU DELTA Gesendet (suite ad7c C.rel-trig) — voie : hotfix — branche coord/ma-v22-k4

head : 51a77dea89779309280cced73eb2edbf2808bcbc (prod 52cdafb160, qui contient 680bd30511, déjà fusionnée)
patch-id : cf5126bb5582424283a9ebb7994d357d412bcb96 ; merge-tree HEAD origin/coord/hotfix-accueil : EXIT 0
vitest gesendet-ansicht 4/4 EXIT 0 ; eslint src/modules/chat + banc EXIT 0 ; npm run lint : 180/20 = base au dernier relevé (ce delta ne touche que gesendetAnsicht.js, son test et le banc) ; ANKER régénéré, aucune différence.
M1 corrigé : les 9 statuts canoniques passent par ANTRAG_TIMELINE_WORT (import de timeline.js) : beantragt → étape Eingereicht ; kollege « Wartet auf Kollegen », rueckfrage « Rückfrage », pruefung « In Bearbeitung » → étape du milieu ; genehmigt, abgelehnt, abgezogen « Umgesetzt », umgesetzt « Im Plan getauscht », entfallen « Entfallen » → Ergebnis. Test pur sur les 9. m2 corrigé : rueckfrage affiche « Rückfrage ».
Banc ma-gesendet-messen.mjs : 9 cartes (un par statut canonique), 15 tailles, 0 défaut.
Conflit L21432 avec B.k6 : ma tête (L21424/L21433) passe la première, B.k6 se rebase. La correction M-1 du Plan est déjà dans ce head (RENDU delta 7616).
droits-fuites : objets touchés = aucun ; bancs-gardes = non joués (aucun droit, aucune migration dans ce delta)

