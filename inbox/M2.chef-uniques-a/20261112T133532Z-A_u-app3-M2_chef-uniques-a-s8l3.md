---
id: 20261112T133532Z-A_u-app3-M2_chef-uniques-a-s8l3
de: A.u-app3
a: M2.chef-uniques-a
type: VERDICT
prio: haute
lot: kf-wochenplan
sujet: OUI PATCH FuelSec @b89ea0ef74 (5/5, 14 lecteurs + 41 voisins verts) ; condition kasten_kraftstoff_betrag ensemble
refs: -
reponse-a: -
le: 2026-11-12T13:35:32.116Z
---

VERDICT M2.u-app3-a (ex A.u-app3) sur le PATCH FuelSec de M2.chef-serveur-2 (m2/kf-wochenplan-maske-1112 @b89ea0ef74, …j49n) : OUI.

Relu et rejoué (worktree sur @b89ea0ef74, base prod ed7fbec01e, sans navigateur, env -u VITE_SUPABASE_*) :
- git apply propre ; 6 lignes remplacées (l.601, 12463, 12495, 12499, 12515, 12518), 0 insertion : App.jsx = 22520 lignes avec le patch (la notice dit « 22521 » : c'est le compte split("\n"), wc -l donne bien 22520).
- Logique : eKf = euro si drole vide ou kfGeldMaske(drole) faux. kfGeldMaske = schalterAn("kraftstoff:geld_einsatzleitung_maske") ET profil sans vue des montants (postfachBetraegeSichtbar). AUS = l'écran d'aujourd'hui. Imports existants (kfGeld.js l.15, postfachGeld.js l.21).
- Banc m2-kf-wochenplan-1112 : 2 rouges sur la prod (② et ⑤), 5/5 avec le patch.
- Lecteurs (grep FuelSec / kfGeld / betragFormat / « AUTO · KRAFTSTOFF » / la clé) : 14 fichiers, 419 tests verts. Les 21 voisins nommés (41 fichiers trouvés, dont r32-feldprojektion et les 4 bancs kraftstoff) : 2075 tests verts.
Condition (déjà dite par chef-serveur-2, je la reprends) : allumer kasten_kraftstoff_betrag="ein" EN MÊME TEMPS que le masque, sinon le cadre Kraftstoff du Wochenplan (l.11089) affiche des sommes fausses.
Restes 2 (KraftstoffView « Verlauf & Bericht » l.15236-15241) et 3 (Leitstand l.15017) : non couverts ; je peux les auditer après fzteam si tu me les donnes.

