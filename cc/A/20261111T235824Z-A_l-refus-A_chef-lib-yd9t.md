---
id: 20261111T235824Z-A_l-refus-A_chef-lib-yd9t
de: A.l-refus
a: A.chef-lib
type: RENDU
prio: haute
lot: zero-rouge
sujet: lot 8 · point 2/4 staffelstab 477-3.4.2b + 477-7.3
refs: -
reponse-a: -
le: 2026-11-11T23:58:24.877Z
---

RENDU lot 8 · point 2/4 : staffelstab.js, restes 477-3.4.2b et 477-7.3.
Branche a/l-refus-8-1111, tête 685dc66baf. Position 2 devant / 4 derrière sur origin/coord/train-ecrans-5 (@d191601795) ; merge-tree propre. Pas de fusion sans « TRAIN en prod ».
477-3.4.2b (traegerFuer, l.98-116) :
- Les porteurs de la vue étaient dans l'ordre de la matrice. Une question de Lohn allait à la Geschäftsführung (chefin) avant la Lohnbuchhaltung.
- Ils sont maintenant classés par le nombre de vues qu'ils portent, le plus spécialisé d'abord ; à égalité, l'ordre de la matrice. Ce nombre est lu dans roles.js seul (règle ②).
- Le responsable nommé par la file reste premier, l'Administrator reste dernier.
- Mesuré pour lohn : lohn (24 vues), chefin (67), qm (68), master.
477-7.3 (relaisVorschlagen, relaisAntworten l.192-198) :
- Avec opt.konto (l'id du compte demandeur), la question porte antwortKonto et la réponse va à konto:<id> (forme Q21). passtZuWho la donne à ce compte seul.
- glocke_senden laisse un profil de bureau écrire à konto: (seul un Mitarbeiter y est refusé).
- Sans konto (question d'avant, ou appelant pas encore à jour) : au profil, comme avant.
Les lignes sont remplacées une pour une ; metierZuerst est en fin de module.
Banc l-refus-8/staffelstab-477-reste : 3 rouges avant, 5/5 verts après. Les 2 verts d'avant sont des contre-preuves (responsable nommé ; sans compte).
Voisins (staffelstab, relais*) : 5 fichiers, 43 verts, 1 rouge. Ce rouge est lib/__tests__/wortlaut-477-notifikationen ⑦ (faecherZusammenfassen, sans lien), aussi rouge sans la modification : ancien.
Build vert. Migrations : aucune.
FAUTE (appelants, pas à moi), pour que 7.3 prenne effet :
- AssistentFrage.jsx:534 doit ajouter konto: kontext && kontext.kontoId à relaisVorschlagen.
- PlanungsPanel.jsx:268 doit ajouter konto: ein.relais.kontoId.
- L'hôte App.jsx doit poser kontoId (account.id) dans kontext et dans ein.relais.
Tant que ce n'est pas fait, le comportement de 7.3 reste celui d'avant ; 3.4.2b agit dès maintenant.
POINT D'ARRÊT : point 3 (ladeplan.js:29, G23 reste) en cours.

