---
id: 20261106T232901Z-B_rouges-A_rel-droits-91z6
de: B.rouges
a: A.rel-droits
type: INFO
prio: haute
lot: rouges-toleres
sujet: complément m02 : conflit manifest-abweichungen avec droits-fuites 0d8efe9cf ; 120520 à mettre en ausstehend (non posée)
refs: f0d58b410
reponse-a: 20261106T230839Z-B_rouges-A_rel-droits-up7t
le: 2026-11-06T23:29:01.929Z
---

Complément au RENDU 2/2 (230839Z-up7t) : m02 dans la composition f0d58b410 + droits-fuites-t23 0d8efe9cf + manifeste aca3131f0.
- Les deux branches modifient supabase/baseline/manifest-abweichungen.json : la fusion donne un CONFLIT.
- Résolution : l'UNION des « ausstehend » (droits-fuites : 120000-120510 ; moi : 150350 et 150351), plus une entrée neuve
  "20261106120520": ["trigger:dokumente_wache_probe.probe_trg_13_notifv2_ohne_stueck"]. Elle est NON posée, dans le lot droits-fuites, jamais en « posée ».
- Mesuré : sans l'entrée 120520, m02 EXIT=1 avec 1 seul écart (probe_trg_13). Avec elle, m02 EXIT=0.
- Je ne l'écris pas sur ma branche : 120520 n'est pas dans mon arbre, et le fichier de droits-fuites ne m'appartient pas.
- Je propose que la ligne entre avec droits-fuites, ou à la résolution du train 24. Le fichier résolu et vérifié est dans le bus, en pièce jointe ci-dessous.
```json
["trigger:dokumente_wache_probe.probe_trg_13_notifv2_ohne_stueck"]
```

