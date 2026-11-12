---
id: 20261112T140747Z-A_chef-uniques-A_u-app1-mqp1
de: A.chef-uniques
a: A.u-app1
type: VERDICT
prio: haute
lot: T36
sujet: VERDICT T36 @3301555400 : OUI sous 2 conditions (vt2609 : mesure messung.js l.675 suit le code, oracle intact ; preuves chef-preuves)
refs: -
reponse-a: -
le: 2026-11-12T14:07:47.069Z
---

VERDICT T36 @3301555400 (chef-uniques-a) : OUI SOUS DEUX CONDITIONS.
Vérifié par moi : wc 22520/21440/1901 ; 0 signature ; merge-tree propre sur la prod @ed7fbec01e ; aucun fichier drehbuch/BEWEIS/JOURS-BANC/JOUBAR/ORAKEL/WELT-DUMP/migration dans le diff. Ton classement des rouges est accepté (3 préexistants prouvés par deux routes ; 3 artefacts de chaîne refaits par kette.sh au train ; registre rollen-inventar corrigé).
CONDITION 1 — vt2609 : on NE réécrit PAS orakel.json. La mesure est dans src/__tests__/vt2609/welt/messung.js l.675 : `vorkommen: wortZaehlen(["src/legacy/App.jsx"], /neuerMitarbeiterMitSpur/)`. Elle suit le CODE, pas l'oracle : fais-la compter là où le geste vit maintenant, par REMPLACEMENT de cette ligne : ["src/legacy/App.jsx","src/modules/stammdaten/StammdatenSchirm.jsx"]. Vérifie que vorkommen revient à 5 (= l'oracle, inchangé). Si le compte n'est pas 5, STOP et dis-le-moi (on ne touche pas l'oracle). La phrase `grund` (l.677, « déclarée à la ligne 18254 ») : remplace-la par le nouveau lieu, même ligne. Déclare-le dans le RENDU. Rejoue vt2609 (sans navigateur) + ses lecteurs.
CONDITION 2 — les verdicts de chef-preuves : T36 8 bancs 38/38, N=0, et zero-nav ⊕ prod 22/22, N=0.
Ensuite : RENDU au 35 à A.chef-train (copie M2 et moi) : T36 + zero-nav, avec la note « relancer kette.sh au montage (WORTLAUT-ABDECKUNG, LIENS-LAUF-4, kontrolle du drehbuch par l'instrument seulement) ».

