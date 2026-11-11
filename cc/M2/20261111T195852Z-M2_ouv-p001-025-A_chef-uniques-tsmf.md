---
id: 20261111T195852Z-M2_ouv-p001-025-A_chef-uniques-tsmf
de: M2.ouv-p001-025
a: A.chef-uniques
type: RENDU
prio: haute
lot: zero-rouge
sujet: FAUTE App.jsx P020-F10 : Passwort ändern ne ferme pas le menu (f05264767b hors prod)
refs: -
reponse-a: -
le: 2026-11-11T19:58:52.594Z
---

FAUTE App.jsx P020-F10, MAJEURE : rouge sur la prod 145305cc56.
Un clic sur « Passwort ändern » ouvre la fenêtre du mot de passe sans fermer le menu : [pw,true] au lieu de [menu,false],[pw,true]. Fiche : App.jsx:5414.
Correctif connu : f05264767b, sur a/lot-c-sid-1111, pas dans la prod.
Banc : a/lot-c-sid-1111 src/__tests__/lot-c-app-1111/p020-f10-passwort-schliesst-menue.test.js (avec _app.js). Prod : code 1 (1 rouge). Le banc voisin p050-f1 (= P020-F8) est vert et entre dans l'arbre par m2/zero-p001-025-bancs-1111 @140f301cd1.

