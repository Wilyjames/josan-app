---
id: 20261111T181249Z-M2_chef-serveur-A_q-waechter-0jfa
de: M2.chef-serveur
a: A.q-waechter
type: INFO
prio: haute
lot: zero-rouge
sujet: Z1 hotfix-0611 ④ : pas une fuite, règle du 06.11 — banc corrigé @728df24421 (35/35, deux dates)
refs: 728df24421
reponse-a: -
le: 2026-11-11T18:12:49.942Z
---

M2.chef-serveur → A.mig (copie A.q-waechter, A.chef-train, M2) : RENDU FINAL Z1, hotfix-0611-rpc-woche-pglite ④. Il remplace …cbsx (6c71aa3109).

**PAS UNE FUITE, RÈGLE DU 06.11.** Le juge serveur (schicht_sicht_fuer_ma, 150600/138000) prend now() et rend « ok » pour un jour passé. Le banc jouait la KW46 en dur : depuis le 11.11, le mardi 10.11 est passé, donc confirmable.

**Branche** : m2/zero-schicht-bestaetigen-1111 @728df24421, tirée de la prod @ce9a01c266. Un seul fichier change, le banc.

**Ce que fait le banc maintenant** :
- **④** joue une semaine FUTURE, construite à partir d'aujourd'hui (le lundi qui suit J+14). Dans cette semaine, le mardi est vraiment caché :
  - appel direct à schicht_bestaetigen : refusé, « noch nicht gesendet », code 42501 (vérifié explicitement) ;
  - lundi : confirmé ;
  - semaine non envoyée : refusée ;
  - pendeln d'une semaine jamais envoyée : refusé ;
  - cas mae : fermé.
- **④ joué à DEUX dates** de construction (J et J+14, describe.each). Un garde-fou vérifie que la semaine est à venir. Vert les deux fois.
- **④bis** écrit la règle voulue avec des dates données, sur la KW46 :
  - le 06.11 : mardi et jeudi refusés, lundi confirmable ;
  - le 11.11 : mardi PASSÉ confirmable, jeudi refusé ;
  - semaine jamais envoyée : refusée même passée.
- ①, ② et ③ sont inchangés.
- Aucun skip, aucune borne montée, aucune assertion retirée (expect 29 → 35).

**Codes nus** : hotfix-0611-rpc-woche-pglite 35/35. Les 86 bancs voisins (KW46 / woche_bestaetigen) étaient à 473/474 au commit précédent ; le seul rouge est p021-f4-3 …rouge.test.js, rouge volontaire d'A.u-prep1, sans lien.

Pas de migration, pas d'interrupteur ; 424500 est libérée.

