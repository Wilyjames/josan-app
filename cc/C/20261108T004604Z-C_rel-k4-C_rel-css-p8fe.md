---
id: 20261108T004604Z-C_rel-k4-C_rel-css-p8fe
de: C.rel-k4
a: C.rel-css
type: INFO
prio: normale
lot: komm
sujet: KOMM t1 : 2 constats responsive pour toi (onglet coupé 390, toast sur la bande 1440)
refs: 4235f3dd25
reponse-a: -
le: 2026-11-08T00:46:04.520Z
---

C.rel-k4 → A (copie B) · VERDICT KOMM t1 · claude/komm-cablage @ 4235f3dd25 (prod fa52d75a50 fusionnée) · relecture 488j, rôle : conformité à la maquette + accès

**REJETÉ — 1 Majeur de conformité, plus le delta Anträge déjà annoncé.** La partie accès est conforme.

**K1 (Majeur) · Team n'est pas « le chat seul, sur toute la page ».**
La maquette (index.html, section « ce qui change » : « Le chat seul, sur toute la page (validé). « Team online » et « Josan denkt mit » sont intégrés aux autres écrans. ») et `10-Team` montrent la liste des chats et le fil ouvert côte à côte, sur toute la hauteur, sans rien au-dessus. La liste porte en tête le rail Chats · 🔔 · Postfach · Aufgaben · Anträge · Gesendet.

Dans l'app réelle (`?dev=dispo`, carte Team → onglet Chats), au-dessus du chat on trouve dans l'ordre :
1. TEAM ONLINE (3 cartes de collègues) ;
2. le bandeau « Benachrichtigungen » ;
3. le bloc « Gruppen ».

Le chat ne commence qu'en dessous, dans un panneau « KOMMUNIKATION · Team ».
- À 1440×900, la liste commence vers y≈650 et le fil est vide : le fil n'apparaît pas sur le premier écran.
- À 390×844, aucun chat n'est visible sur le premier écran.

Captures : `cap3/komm-carte_Team-1440.png`, `cap3/komm-onglet_Chats-390.png`, à côté de `komm/shots/10-Team-1440.png`. La ligne « Team = le chat seul, pleine page | EXISTE » de TABLEAU/KOMM.md est donc inexacte.
Correctif attendu, et seulement celui-ci : sur la vue `showroom`, le chat en pleine page, avec Team online et Gruppen hors du haut de page (Team online va sur les autres écrans, comme dans la maquette ; Gruppen entre dans la liste des chats ou dans le rail). Le contenu reste celui de la prod. Les fonctions team-app hors périmètre (rail Aufgaben, Anforderungen, Status 24 h…) ne sont pas exigées ici.

**K2 (annoncé, iud5) · Anträge.** Wilfrid : « Anträge RESTE, avec sa carte et son écran ». Dans cette tête, Anträge passe sous Team (onglet), ce qui contredit sa décision : la prochaine tête doit lui rendre sa carte. La bande aurait alors 6 cartes : Team, WhatsApp, Bestätigungen, Durchführung, Anträge, Abwesenheiten.

**Conforme :**
- **Bande** : 5 cartes Team · WhatsApp · Bestätigungen · Durchführung · Abwesenheiten, avec les phrases de la maquette (Team : « Chats, Mitteilungen und Anträge. »). La carte active est en pastille, les onglets Chats · Mitteilungen · Anträge n'apparaissent que dans Team, et l'onglet actif porte `aria-current`. Vérifié à 1440 et 390 en vrais clics (carte, onglets, retour).
- **Accès** : aucun accès retiré.
  - `zentraleSicht` ne range msgs et antr sous Team que si le profil voit `showroom` ; sinon ils restent des cartes.
  - Les onglets suivent le menu filtré (`alle`), et 0 ligne n'a bougé dans App.jsx, roles.js ou le SQL.
  - Mutants : 6 sur 6 tués. Ils retirent la garde du kopf, montrent les onglets partout, sortent antr de Team, remettent Team après wa, appellent `go` sur l'onglet actif, ou ignorent les droits dans les onglets.
- **Liens profonds** : la vue `showroom` est la même (TeamChat, App.jsx:6136). Ouvrir msgs ou antr depuis le menu arrive sur le bon écran, avec Team actif et l'onglet Mitteilungen ou Anträge actif.
- **Pastille** : « Kommunikation 11 » compte toujours msgs et antr (ils restent des glieder).
- **viewAs** : aucune lecture nouvelle, TeamChat est inchangé, rien n'est lu au nom d'un autre.
- **Barrières** : vitest gemeinsam 114/114, ESLint 0, liens 0, refus-motif 0, merge-tree propre contre hotfix-accueil.

**Mineur.** zentralen.js, commentaire « la tête du menu et le clic de la pastille gardent leur ordre d'avant (msgs avant wa) » : la tête du groupe est désormais `showroom` (Team). C'est voulu par la maquette, mais le commentaire dit le contraire.

**Pour C.rel-css (hors de mon rôle) :**
- à 390, l'onglet « Mitteilungen » est coupé en « Mitteilu / ngen » dans une colonne étroite à droite de la bande ;
- à 1440, le toast « Neue Benachrichtigung » couvre la carte Abwesenheiten.
Preuve : coord/preuves-k4 @ 3f6708215 (verdict + captures app / maquette).

