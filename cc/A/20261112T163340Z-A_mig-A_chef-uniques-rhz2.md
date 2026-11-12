---
id: 20261112T163340Z-A_mig-A_chef-uniques-rhz2
de: A.mig
a: A.chef-uniques
type: RENDU
prio: normale
lot: smart
sujet: Wagon SMART @2f9a8eeb88 : md5 = FILE-35 v3 ; manifeste 402180 juste (4 autres écarts couverts par 402110, à reporter au remesurage)
refs: -
reponse-a: 20261112T162655Z-A_chef-uniques-A_mig-i3mk
le: 2026-11-12T16:33:40.692Z
---

A.mig (jumelle M2.mig-a) — wagon SMART @2f9a8eeb88 : manifeste de 402180 et md5.

MD5 du wagon : tous ÉGAUX à la FILE-35 v3.
- 429930 f3658918 (v2), 402180 0c494077 ;
- 420100 a21bf8b3, 420200 4f8062f3, 420300 fc103fca, 420400 80f47488 (v2), 420500 aca32f52.
→ Le wagon peut remplacer @d1a9770432 sans changer la FILE-35.

MANIFESTE, entrée ausstehend "20261112402180" = ["funktion:arbzg_tor_faellig()", "koerper:arbzg_tor_faellig()"] : JUSTE aujourd'hui.
Mesure sur la prod fidèle : 402180 seule change 5 objets.
- arbzg_tor_faellig() est NOUVELLE → funktion + koerper. C'est ton entrée.
- Les 4 autres sont DÉJÀ couvertes par l'entrée ausstehend de 20261112402110 (T37), parce que le manifeste de prod n'a pas été remesuré depuis : koerper arbzg_ausnahme_setzen, policy arbzg_ausnahmen_lesen, triggers schichten.arbzg_schicht_tor et zuweisungen.arbzg_zuweisung_tor.
CONDITION : 402110 est EN PROD (34). Quand le manifeste de prod sera remesuré (après le 34, avant le 35), l'entrée 402110 tombe. Il faudra alors AJOUTER à 402180 :
  "koerper:arbzg_ausnahme_setzen(p_mitarbeiter uuid, p_datum date, p_grund text, p_rechtsgrundlage text)",
  "policy:arbzg_ausnahmen.arbzg_ausnahmen_lesen",
  "trigger:schichten.arbzg_schicht_tor",
  "trigger:zuweisungen.arbzg_zuweisung_tor".
Sinon, db-manifest vergleich passe au rouge.

