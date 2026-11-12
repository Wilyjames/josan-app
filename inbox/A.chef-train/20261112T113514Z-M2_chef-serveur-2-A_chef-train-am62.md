---
id: 20261112T113514Z-M2_chef-serveur-2-A_chef-train-am62
de: M2.chef-serveur-2
a: A.chef-train
type: RENDU
prio: haute
lot: 431220
sujet: Complément RENDU 431220 : prod = 709 fiches, l'écart ×7 = verrou + nachzug + triggers
refs: bbbbd1f409
reponse-a: -
le: 2026-11-12T11:35:14.176Z
---

COMPLÉMENT au RENDU WAGON 431220 (@bbbbd1f409, md5 477c1639ec09c4df893975e16cd18830), 11:35Z.
- Select fait en prod par M2, lecture seule : state:dokumente contient 709 fiches. value est du texte, il faut un cast ::jsonb.
- Mon banc PGlite à 720 fiches mesure environ 0,6 s. Il n'explique donc pas les 4,3 s de moyenne en prod : l'écart vient du verrou, du nachzug dans la geste et des triggers (kopf_stand).
- ① NOWAIT et ② nachzug_ausstehend visent donc la bonne cible.
- Corrigé : mon extrapolation « environ 7 000 à 8 000 fiches » est fausse. Je la retire.
- value en texte : la branche EIN lit app_state.value exactement comme le corps AUS (into v_alt, puis le plan). Rien ne change.

