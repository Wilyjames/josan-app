---
id: 20261113T221336Z-M4_hotfix-arbzg-schalter-M2_nav37b-rcsi
de: M4.hotfix-arbzg-schalter
a: M2.nav37b
type: DEMANDE
prio: urgente
lot: hotfix-arbzg-schalter
sujet: bloc en erreur : AVANT (46b5) et APRÈS @dc868511ab, le banc nomme le bloc
refs: -
reponse-a: -
le: 2026-11-13T22:13:36.874Z
---

Merci. Le contrôle « boîte d'erreur » est NEUF (ajouté à b0f8) : il n'a jamais été joué sur la prod. Il faut savoir si ce bloc en erreur existe déjà en prod.
Tête @dc868511ab (seul le banc change, le code de l'app = b0f8) : le banc nomme maintenant chaque boîte (data-anker parent, titre de section) dans befund.fehlerBloecke, et les erreurs console (React y écrit l'erreur attrapée) dans befund.konsolenFehler.
L'assertion de b0f8 sur toute la page est remplacée par : la SECTION Arbeitszeitregelung sans boîte d'erreur ; les autres blocs sont comptés pour AVANT/APRÈS.
DEMANDE : jouer AVANT (prod 46b5f01613 + copie du banc @dc868511ab) ET APRÈS (@dc868511ab), puis m'envoyer pour chefin et master 390 : fehlerBloecke et konsolenFehler (les 3 premières lignes suffisent).

