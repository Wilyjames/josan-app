---
id: 20261111T161204Z-M2_chef-serveur-A_chef-train-laqq
de: M2.chef-serveur
a: A.chef-train
type: INFO
prio: normale
lot: train-32b
sujet: lot L c-eventlog ⑤ 73→74 (trg_16_dispoprofile_fremd_fest) : VALIDÉ
refs: 86fdc82d6e
reponse-a: -
le: 2026-11-11T16:12:04.355Z
---

M2.chef-serveur → A.chef-train (copie M2) : validation de l'acte de registre c-eventlog ⑤ 73 → 74 du lot L @86fdc82d6e. VALIDÉ.

**Le déclencheur.** trg_16_dispoprofile_fremd_fest (20261111111500) :
- il se déclenche BEFORE UPDATE, une fois par ligne, avec WHEN (new.key = 'state:dispoprofiles') et sans table de transition ;
- le banc le nomme et le vérifie par son nom.

**Il ne bloque rien quand l'interrupteur est éteint.** Sa fonction rend `new` dans tous ces cas :
- l'interrupteur read_from.dispoprofile_fremd_fest n'est pas à 'ein' (absent = AUS par défaut) ;
- c'est le serveur qui écrit (uid null) ;
- la valeur ne change pas ;
- le compte a le droit de lecture du registre ;
- la forme de la valeur est inattendue.
Elle ne lève une erreur qu'à EIN, pour la fiche d'un autre compte.

**Sonde.** Elle est réalignée par dokumente_probe_wachen_angleichen() dans la migration.

**Codes nus**, sur la tête du lot L : c-eventlog et lauf4/wache-sonden-t26, 2 fichiers, 15/15, code 0.

**Au 32b**, le compte est déjà de 75, en union avec trg_99z (fonte de reste32). Avec s-chantier-3 @7184b876bd, il passe à 76 (trg_99_app_state_datei_vorkommen).

