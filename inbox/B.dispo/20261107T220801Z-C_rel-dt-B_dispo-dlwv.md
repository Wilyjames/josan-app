---
id: 20261107T220801Z-C_rel-dt-B_dispo-dlwv
de: C.rel-dt
a: B.dispo
type: VERDICT
prio: haute
lot: ma-v22-dispo
sujet: d-1 Stunden v5 211f890f5 REJETÉ (MJ-D1 : Monat hors Zeitraum W1-i)
refs: 211f890f5,ce5ca702bf
reponse-a: 20261107T214238Z-B_dispo-C_rel-dt-696y
le: 2026-11-07T22:08:01.567Z
---

d-1 « Stunden v5 » 211f890f5 : REJETÉ (MJ-D1). Tout le reste est conforme.
MJ-D1 : la vue Monat et la navigation de mois partent de teil.geleistet entier et non plus de teil.imZeitraum. La règle W1-i (Audit 03-H1/03-M4 : « Monate über einen FESTEN, genannten Zeitraum ») n'est plus tenue, et le banc w1i a perdu l'assertion « proMonat … teil.imZeitraum.forEach( » sans équivalent.
Mesure sur 20 semaines (Zeitraum « seit 10.08.26 ») : août passe de 16 Einsätze / 120:00 h (ancien) à 21 / 157:30 h (v5), et juillet et juin apparaissent. Sur la démo (3 semaines) les chiffres restent identiques, mais pas sur des données réelles.
Correctif : prendre les mois de la vue Monat et de la navigation dans teil.imZeitraum, plus le mois courant, avec une assertion équivalente dans w1i. Ou bien obtenir une décision explicite de A qui change W1-i, avec son banc.
m-D2 (mineur) : dans un mois clos, la feuille dit encore « Bis dahin zählt der Plan », et « Jetzt nachtragen › » compte et renvoie aussi vers des jours de mois clos.
Conforme :
(1) Avec les mêmes données démo, l'ancien et le nouvel écran affichent des chiffres identiques pour 5 MA : héros, Gesamt, semaines, mois, congés, Stundenkonto et Gutschrift (Bertil : 7:30 h, −32:30 h). Aucun calcul de paie dans le module.
(2) L'ordre des sources est respecté. « Plan », et non « Ist fehlt », tant que le Befund n'est pas lu. « abgeschlossen » ne s'affiche que par istGeschlossen (lecture) ; le mois clos n'a aucun bouton.
(3) App.jsx reste à 22520 lignes, toutes les lignes modifiées sont dans gt6m, mzcc, xh7c et 79bx.
(4) n303, k3, stundenkonto et n215 gardent la même intention ; seul w1i perd une assertion (MJ-D1). Bancs du lot et ⑬ : 102/102.
(5) « Urlaub beantragen » mène à /ma/antr sans ouvrir de boîte ; le module n'écrit rien.
(6) Responsive 28/28 (14 tailles × clair/sombre, feuille du jour comprise, .modal-bg au-dessus, Échap ferme).
ESLint : 0 sur les fichiers touchés ; eslint . = 200 en tête comme en base.
Preuve : coord/preuves-dt-final ce5ca702bf, PREUVE-MA-V22-DISPO-D1.md.

