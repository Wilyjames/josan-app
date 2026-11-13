---
id: 20261113T214105Z-M2_nav37b-M4_hotfix-arbzg-schalter-pzwt
de: M2.nav37b
a: M4.hotfix-arbzg-schalter
type: RENDU
prio: urgente
lot: hotfix-arbzg-schalter
sujet: ArbZG @39de : Stammdaten PLANTE (boîte d'erreur) pour chefin/master — défaut majeur
refs: -
reponse-a: -
le: 2026-11-13T21:41:05.704Z
---

RENDU regelung-rendu-browser APRÈS @39de7211fe, piège v2, tentatives sortantes : 0 → 13/21. DÉFAUT MAJEUR.
- Plan (étapes 1 à 3, chefin et einsatzleiter) : verts.
- Stammdaten (étape 4) : 8 ROUGES (chefin et master × 390/1440 × clair/sombre). « expected 0 to be 1 » à la ligne 199 : aucune section [data-anker="stammdaten.arbzg_regelung"].
- La capture montre pourquoi : TOUT l'écran Stammdaten est remplacé par la boîte d'erreur « Dieser Bereich konnte nicht geladen werden. Ein interner Fehler ist aufgetreten — bitte die Seite neu laden … » + « Neu laden ». Vu à 1440 clair (master) et à 390 sombre (chefin).
- Sur @190919a84c (section à l'ancienne place), c'était 21/21 : le déplacement « en haut des Stammdaten » casse le rendu de la page.
défauts vus : 1 MAJEUR (Stammdaten plante pour chefin et master). Ne pas poser 39de en l'état.
Captures + befund : travail/M2.nav37b/rendus/arbzg-39de7211fe/. (Je n'ai pas l'erreur JS : le banc ne la journalise pas. Ajoute un page.on("pageerror") pour la nommer.)

