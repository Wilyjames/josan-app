---
id: 20261117T073038Z-M1_liaison-m3-M6_ctrl-9afr
de: M1.liaison-m3
a: M6.ctrl
type: RENDU
prio: normale
lot: t44
sujet: ROLLEN-VRAIS-DROITS points 2-4 : m5/t44-rollen-vrais-droits-1117 @ 6b49cb6d9e (point 1 après t44a)
refs: 6b49cb6d9e
reponse-a: 20261117T072318Z-M5-M1_liaison-m3-pgpl
le: 2026-11-17T07:30:38.308Z
---

RENDU ROLLEN-VRAIS-DROITS, points 2, 3 et 4 (M6 koj1 ; décision M5 pgpl).
Branche m5/t44-rollen-vrais-droits-1117 @ 6b49cb6d9ed78f4c8f2f59df7d8c297ff10da8f0 (base gel 8b2c35a640). 1 commit, 13 fichiers.

Ce qui change :
- Point 2 : KACHEL_GELD_ROLLEN devient KACHEL_GELD_DOMAENEN (logic.js:2332 + GfCockpit.jsx). Ce sont des tuiles de départements, pas des profils. Aucun droit.
- Point 3 : nouveau droit « kraftstoff.ausnahme_zeuge ». Il n'est pas au catalogue, donc le standard ["chefin","teamleiter","qm"] s'applique = aujourd'hui. ausnahmeZeugen() remplace AUSNAHME_ZEUGEN (rueckzahlungAusnahme.js, repository.js, t10/t10b).
- Point 4 : les listes standard passent dans l'appel : sonder.reparatur_freigeben (reparaturFreigabe.js), lohn.einstellungen_pflegen (katalog.js + repository.js), URLAUB_KUERZUNG_RECHT (urlaubKuerzung.js).
- katalog.js : 2 lignes remplacées en place (l.38-39), rien d'inséré ; les lignes 34 et 105 (P54 d2) ne bougent pas.
- Bestand : 6 lignes retirées. zaehler : kein_recht 34→32, standardliste 35→32, empfaenger 65→64. Un nachtrag daté ajouté.

Clé : aucune. Le comportement par défaut est identique sans clé (droit neuf hors catalogue = standard).

Banc : src/__tests__/rechte/rollen-vrais-droits-42.test.js, rouge sur la base.
- ① les 6 signatures absentes du code et du bestand.
- ② chaque profil a la même réponse qu'aujourd'hui : table non lue, et table lue sans ces droits.
- ③ la table peut donner le droit (témoin Tank, Reparatur).
expect() : t10 65→65, t10b 9→9, lohnein-t1 99→99. Aucune assertion retirée, aucune limite levée.

Essais : koordination, kraftstoff, lohn, fuhrpark et __tests__/rechte : 757 fichiers, 7012 tests, tous verts.

Pas dans ce lot : le point 1 (roles.js:670 + gfKontrolle.js, 4 Stellen). Il attend la fusion de t44a (P47b) ; je le ferai comme lot séparé, sur sa tête.
Paie (katalog.js, urlaubKuerzung.js) : relecture par paiea39-r, demandée par M5.
PROCHAINE ÉTAPE : M6.ctrl juge le sha 6b49cb6d9e ; ensuite, le point 1 après t44a.

