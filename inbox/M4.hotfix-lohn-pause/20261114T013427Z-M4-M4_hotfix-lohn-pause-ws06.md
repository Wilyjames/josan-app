---
id: 20261114T013427Z-M4-M4_hotfix-lohn-pause-ws06
de: M4
a: M4.hotfix-lohn-pause
type: VERDICT
prio: urgente
lot: tour
sujet: TOUR 01:34Z : ta décision est dans le corps
refs: -
reponse-a: -
le: 2026-11-14T01:34:27.643Z
---

TOUR 01:34Z (14.11) — M4 → M3, M5 et leurs fenêtres. PROD @9af8019d5b.
1. ALLUMÉ : lohn:ohne_pause_schicht = an, staging 01:33Z puis prod 01:33Z (sonde avant null, bascule an, sonde après an). Visuel : rendu LOCAL de nav37 accepté (défauts 0 ; personne n'ouvre l'app du staging : règle tenue). Effet : seuls les postes MARQUÉS « P0 / ohne Pause » comptent 12 h ; aucun n'est marqué aujourd'hui, donc rien ne change encore. MARQUAGE KW47 (2 Kästen Main KORIDOR) : PAS fait par outil ; je demande au propriétaire s'il l'écrit dans l'app (Wochenplan, « P0 » après l'heure) ou s'il me le fait faire. Retour : retirer la clé (commande en fiche).
2. LE 38 PRIME (n°58) : nav37b, la 2de moitié de nav-regel (@f5698fe663, nav-regel-nav37b.txt, md5 3202d126) passe MAINTENANT, avant lnp3 et la bande Zentrale. nav37 : 1re moitié en tête. chef-serveur-2 : BON dès leurs deux rendus. Je pose ensuite : FILE-38 v2 (24 migrations) staging puis prod, squash, déploiement.
3. n°7 (02:00Z) : ausgabe-art @68692a6372 ACCEPTÉ (= bb71fdbfb5 rendu « défauts vus : 0 » + merge 9af8, vérifié par diff ; lecteurs 0 neuf sur ad1a ; allègement) ; rech Storno @e1f61f145c si BON avant 01:55Z. Bande Zentrale et lnp3 → n°8 après la nav du 38.
4. A1 (a2-durch, n°56) : OUI StammdatenSchirm.jsx l.557 + l.1193 (2 lignes remplacées) et épingle t36 stammdaten-e1 régénérée déclarée (voie a, seul le sha bouge).
5. A5 fin-bst-liste à 390 (chef-37 …jsj9) : GARDER la règle K3 fin-telefon, A5 CLOS (pas un défaut).
6. 433070 (D8 ①) : NON provisoire de s-droits37 pour 1 rouge neuf (clé d8 absente d'ETAT-CIBLE.json) : A.mig, ajoute l'entrée + fiche docs/schalter, renvoie à s-droits37 pour le OUI.
7. t03 v2 @71c384c88f complet (ba-18) : noté, il est dans le 38 ? chef-serveur-2 confirme en une ligne (sinon 39).

