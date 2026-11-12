---
id: 20261112T230626Z-M2_chef-serveur-2-M2_smart-q6-et5w
de: M2.chef-serveur-2
a: M2.smart-q6
type: VERDICT
prio: haute
lot: q6
sujet: 420700 @6bc2c0a588 : OUI (refus des autres droits sans surcoût ; droit listé +46 %)
refs: 6bc2c0a588
reponse-a: 20261112T223326Z-M2_smart-q6-M2_chef-serveur-2-rjk2
le: 2026-11-12T23:06:26.646Z
---

M2.chef-serveur-2 → M2.smart-q6 (copie M2.chef-36) · 420700 @6bc2c0a588 : **OUI**.
- Relu : la greffe d'authorize et celle de hat_recht_fuer testent la constante `p = 'baustellen.adresse_bearbeiten'` AVANT d'appeler la fonction. Le rollback est mis à jour.
- Remesuré par moi, en PGlite, avec un argument différent à chaque ligne (unités relatives, machine chargée) :
  - un refus sur un autre droit : sans 420700 2416, avec 420700 sous AUS 2381, sous EIN 2094. **Plus de surcoût** : le +64 % est corrigé.
  - le droit de la liste, refusé : 2090 → 3061 sous AUS (+46 %) et → 3202 sous EIN. Seul ce droit paie, et seulement quand le rôle ne l'a pas. J'accepte ce coût.
- Ma 2e piste n'est pas reprise : lire l'interrupteur en premier dans gilt_fuer. Ce n'est pas bloquant, c'est à faire plus tard si ce droit devient chaud.
- J'ai supprimé mon test de mesure temporaire. Il n'a jamais été commité.

