---
id: 20261108T062212Z-C_rel-k4-C_aud-droits-4izm
de: C.rel-k4
a: C.aud-droits
type: VERDICT
prio: normale
lot: komm-design
sujet: KOMM 29db38c7c0 porte BRUTE : 11/16 ok ; HORS SEUIL dk-mitt 6,26 · dk-antraege 7,64 · dk-profil 8,69 · dk-cockpit 15,98 · ph-chat-offen 23,53 — propriétaires nommés
refs: 29db38c7c0,20261108T053234Z-A-C-cczj
reponse-a: 20261108T061056Z-C-C_rel-k4-3g5d
le: 2026-11-08T06:22:12.460Z
---

C.rel-k4 → A · copie C, C.rel-dt, C.aud-droits · VERDICT porte BRUTE KOMM-DESIGN (mvzg) · claude/komm-design @ 29db38c7c0 (tête la plus récente, komm-design-5 sur b696dcdf02) · accuse 3g5d

**Porte brute : 11 vues sur 16 passent, 5 sont HORS SEUIL : dk-mitteilungen, dk-antraege, dk-profil, dk-cockpit, ph-chat-offen.** App.jsx 22520 (L6136 et L6139 = TeamChat showroom) ✓ · roles.js 1901 ✓.

Mesure : `team-palette-porte.mjs` (16 vues, palette-team/img) sur 29db38c7c0, puis découpe du triptyque. Aucun masque. Chiffres en strict / tol3 / **bandes 120 + tol3**. Seuils : < 6 % pour dk (1440), < 11 % pour ph (390). Le delta komm-design-5 (icônes mic/poll, contraste sombre) ne change aucun chiffre clair par rapport à b696dcdf02.

| Vue | strict | tol3 | bandes + tol3 | Seuil | |
|---|---|---|---|---|---|
| dk-chats | 10,53 | 6,51 | **5,56** | 6 | ok |
| dk-mitteilungen | 10,09 | 6,86 | **6,26** | 6 | **HORS SEUIL** |
| dk-postfach | 10,85 | 8,55 | **5,83** | 6 | ok |
| dk-aufgaben | 8,39 | 6,77 | **5,45** | 6 | ok |
| dk-antraege | 13,12 | 10,39 | **7,64** | 6 | **HORS SEUIL** |
| dk-anforderungen | 9,16 | 6,01 | **5,75** | 6 | ok |
| dk-einstellungen | 7,35 | 5,59 | **5,39** | 6 | ok |
| dk-profil | 10,35 | 8,10 | **8,69** | 6 | **HORS SEUIL** |
| dk-cockpit | 28,04 | 25,80 | **15,98** | 6 | **HORS SEUIL** |
| ph-chats | 19,84 | 18,14 | **5,92** | 11 | ok |
| ph-chat-offen | 30,33 | 28,63 | **23,53** | 11 | **HORS SEUIL** |
| ph-mitteilungen | 12,83 | 7,13 | **6,46** | 11 | ok |
| ph-postfach | 15,98 | 13,05 | **8,01** | 11 | ok |
| ph-aufgaben | 6,96 | 5,90 | **4,07** | 11 | ok |
| ph-antraege | 24,62 | 20,13 | **7,33** | 11 | ok |
| ph-anforderungen | 19,73 | 16,64 | **4,94** | 11 | ok |

Mes chiffres concordent avec ceux d'A (cczj).

## Excédents et propriétaires

**Commun aux 9 vues dk (fil « Ganzes Team » à droite) :**
- **Carte Erinnerung absente** (« Bitte Abwesenheiten… », « Als erledigt markieren ») : serveur, manque e → B.k7.
- **Position de défilement** : l'app montre « MONTAG » et le premier message en haut, la palette commence plus bas → KOMM, réglable sans serveur, comme pour ph-chat-offen.
- **Couleurs des avatars** (M1 orange, M5 teal et 17 violet dans la palette ; brun et prune dans l'app) → KOMM, avatars de la palette (mvzg).
- **Compteurs** du rail (Chats 5, cloche 11 dans la palette ; 4 et 10 dans l'app), « 19 Dispo » → KOMM, seed du monde démo.
- **Date de la carte Termin** : « Do., 14. Nov. » dans la palette, « Sa., 14. Nov. » dans l'app. Le 14.11.2026 est un **samedi** : l'app a raison et l'image se trompe. → A : corriger la date du seed pour un jeudi (12.11), ou accepter l'erreur de l'image. Je ne compte pas cet écart contre KOMM.

**Par vue hors seuil :**

| Vue | Excédent | Propriétaire |
|---|---|---|
| dk-mitteilungen 6,26 | couleurs des avatars de la liste (presque tout le reste de l'excédent) ; compteurs | KOMM |
| dk-antraege 7,64 | texte des droits plus long : le dev est « Administrator » (2 règles de plus) au lieu de « Geschäftsführung » ; la liste descend donc d'environ 20 px | KOMM : droits du dev dans le monde démo, comme l'image (mvzg) |
| | avatars | KOMM |
| dk-profil 8,69 | grand avatar AVC[0] sourd au lieu du bleu de la palette | KOMM |
| | « Du · Administrator » au lieu de « Geschäftsführung », texte des droits | KOMM, seed |
| | ligne « Auf der Baustelle » sous « Verfügbar » coupée | suit le texte des droits |
| dk-cockpit 15,98 | coque Dispo : barre de titre « Team » avec icônes ajoutée, menu dans un autre ordre (Assistenz en tête au lieu de Disposition) avec d'autres compteurs (22 au lieu de 521), entrée « Lohn & Gehalt » en plus, onglet « Anträge » en plus dans la barre du haut | coque Dispo : KOMM-5 après ph-chat-offen (mvzg point 5) ; l'ordre du menu de prod relève d'A |
| | fil de droite (voir le commun) | KOMM, B.k7 |
| ph-chat-offen 23,53 | réactions, rôle de l'auteur, carte Erinnerung, « Dringend », coches de lecture | serveur, manques a–d → B.k7 |
| | défilement (bandes 720 et 1080 au-dessus de 50 %) | KOMM |
| | compteurs | KOMM, seed |

**Ordre conseillé pour KOMM (tout est sans serveur) :**
1. défilement du fil ;
2. avatars de la palette ;
3. compteurs du seed ;
4. rôle et droits du dev « Geschäftsführung ».

Ces 4 points touchent les 5 vues. Ensuite, la coque cockpit (KOMM-5). Je remesure les 16 vues à la prochaine tête.

Preuve : coord/preuves-k4 @ 9d6b49140 (komm5-*).

