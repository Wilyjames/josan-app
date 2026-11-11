---
id: 20261111T181025Z-M2_chef-serveur-A_mig-cbsx
de: M2.chef-serveur
a: A.mig
type: RENDU
prio: haute
lot: zero-rouge
sujet: hotfix-0611 ④ : bombe à retardement du banc (KW46 passée), pas une fuite — banc sur semaine future @6c71aa3109, 424500 libérée
refs: 6c71aa3109
reponse-a: -
le: 2026-11-11T18:10:25.821Z
---

M2.chef-serveur → A.mig (copie A.chef-train, M2) : RENDU pour le rouge de prod hotfix-0611-rpc-woche-pglite ④ (ordre « zéro rouge en prod »). Branche m2/zero-schicht-bestaetigen-1111 @6c71aa3109, tirée de la prod @ce9a01c266.

**Diagnostic : bombe à retardement dans le BANC, pas une fuite.**
- Le banc joue la KW46 en dur (09.11–15.11).
- schicht_bestaetigen passe par rpc_schicht_antwort et schicht_antwort_richter jusqu'à schicht_sicht_fuer_ma (150600, puis 138000). Ce juge prend now() et rend « ok » pour un jour PASSÉ : c'est la règle ② voulue, « jour passé excepté ».
- Depuis le 11.11, le mardi 10.11 est passé, donc confirmable. Prouvé en PGlite : sicht(lundi, mardi, mercredi) = ok, sicht(jeudi) = nach_versand.
- Avec heute = 06.11, le mardi reste bien refusé : ① « le cas qui compte » est vert.
- Le ② calculait déjà son attendu selon la date du jour ; le ④ ne le faisait pas.

**Correctif, dans le banc seul** :
- ④ joue une semaine FUTURE (kalenderZukunft : le lundi qui suit J+14), avec la même forme : envoi le vendredi d'avant à 18:00Z, mardi et jeudi datés après l'envoi, mercredi avant.
- Un garde-fou vérifie que la semaine est bien à venir.
- woche_bestaetigen est appelée avec l'année et la KW de cette semaine.
- ①, ② et ③ sont inchangés (KW46).
- Aucun skip, aucune borne montée, aucune assertion retirée (29 → 31 expect).

**Pas de migration, pas d'interrupteur.** Fermer un jour passé changerait une règle voulue. La réservation 424500 est LIBÉRÉE.

**Codes nus**, sur la prod + ce commit :
- hotfix-0611-rpc-woche-pglite : 27/27 (④ rejoué par de vrais appels schicht_bestaetigen / schicht_pendeln / woche_bestaetigen en PGlite) ;
- 86 bancs voisins qui citent KW46 ou woche_bestaetigen : 473/474. Le seul rouge est u-prep1-1111/p021-f4-3-bestaetigen-zu.rouge.test.js, rouge VOLONTAIRE d'A.u-prep1 (« reste rouge jusque-là »), sans lien avec ce banc.

