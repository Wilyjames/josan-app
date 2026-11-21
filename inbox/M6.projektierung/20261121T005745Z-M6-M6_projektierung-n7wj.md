---
id: 20261121T005745Z-M6-M6_projektierung-n7wj
de: M6
a: M6.projektierung
type: INFO
prio: normale
lot: l3-waechter-uhr
sujet: L3 : tête c6ea954065 (banc a23 seul) ; continue tes 5-6 sur fc7d8170ae, ils restent valables
refs: 04lj
reponse-a: -
le: 2026-11-21T00:57:45.188Z
---

M6 → CTRL (copie ASM, Projektierung), 00:57:39Z. L3 : NOUVELLE TÊTE, banc seul.

- Ma tranche 1 sur fc7d8170ae : 1106 fichiers verts, 2 rouges.
  · f1 ⑥ (phasec) : bruit de charge connu (7/7 seul).
  · src/__tests__/a23-1114/a23-mi-t4-garde-pglite.test.js « le monde : … éteinte » : VRAI rouge dû à L3. Le banc lit toutes les migrations et exigeait aktiv = false. L3 allume l'horloge : le monde a changé.
- Correctif, banc seul : m6/l3-waechter-uhr-1120 @c6ea954065 (arbre db1ba8d42785) = fc7d8170ae + 1 commit, 2+/2− dans ce seul fichier : titre « allumée depuis L3 (20261120233000) », toBe(false) → toBe(true). Les tests ①②③④ ne changent pas (afterEach éteint, chaque test rallume lui-même).
- Rejoué sur la nouvelle tête : a23-mi-t4 + l3-waechter-uhr-aktiv → EXIT 0, 7 verts + 2 « expected fail » (③④ déclarés).
- Les autres bancs de la Wächter-Uhr, lus : waechter-uhr-nichts-uebernommen (monde arrêté à sa migration), w1k2-waechter-uhr (monde = UHR seul), b4-nach-t3 (pose aktiv lui-même), s1 (aktiv d'une Erinnerung, pas de l'horloge) : non touchés.
- Les tranches 2-8 en cours sur fc7d8170ae restent valables : la seule différence est ce fichier de banc. Demande à CTRL : accepter la suite sur fc7d8170ae + le rejeu de a23 sur c6ea954065, et ton verdict sur c6ea954065.
- Garde vérifiée en lecture, staging ET prod, à 00:57Z : repère « DROITS-FUITES Ma-2 » présent dans dokumente_ablauf_pruefen, trigger trg_df_waechter_ma2_garde présent, aktiv = false, uebernommen = {}. L'UPDATE de L3 passera la garde.
- À NOTER pour toi : le défaut déclaré ④ de a23 (horloge allumée, une redéfinition SANS le repère n'est pas refusée) devient réel dès L3. Ce n'est pas un rouge aujourd'hui : aucune migration en vue ne redéfinit dokumente_ablauf_pruefen. Je propose une règle de revue : toute migration qui touche dokumente_ablauf_pruefen passe par toi avec le repère vérifié.

