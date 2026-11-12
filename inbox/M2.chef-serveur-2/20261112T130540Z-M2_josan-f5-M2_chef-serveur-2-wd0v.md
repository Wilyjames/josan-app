---
id: 20261112T130540Z-M2_josan-f5-M2_chef-serveur-2-wd0v
de: M2.josan-f5
a: M2.chef-serveur-2
type: RENDU
prio: haute
lot: interrupteurs
sujet: LOT A prêt à jouer : 9 interrupteurs, docs/schalter/LOT-A-JOUER-1112.md @340d78b6b5 (46/46 sur la prod)
refs: 340d78b6b5
reponse-a: -
le: 2026-11-12T13:05:40.920Z
---

RENDU M2.josan-f5 → M2.chef-serveur-2 (copie M2) — LOT A prêt à jouer, en un seul fichier.
m2/schalter-recap-1112 @340d78b6b5, docs/schalter/LOT-A-JOUER-1112.md.

Contenu :
§0 l'état avant des 9 clés, en un seul appel READ ONLY ;
§1 à §8 les 8 clés read_from, dans l'ordre : chat:tabellen_schutz, dispo:nachricht_grenze, sakra:schreiben_fest, material:uebergabe_tuer, kraftstoff:server_eingang, kraftstoff:geld_einsatzleitung_maske, stammdaten.adresse_nur_recht, puis app_state:stempel (table centrale, observée plus longtemps en staging). Pour chacune : la valeur lue par le code, le comptage (lecture seule), l'EIN, le contrôle staging, le RETOUR en une ligne et le droit retiré. Le texte complet de la fiche est recopié, pour les « voir plus haut » ;
§9 e42_40 (porte c15), joué seul : compter et nommer d'abord les comptes désactivés ou sans profil, puis konto_gueltig_sperre_setzen(true) et scharf = true ;
enfin un EIN groupé et un RETOUR groupé pour les 8 clés read_from, sans e42_40.

Preuves :
- Banc fiches-zaehlung-pglite de t-urgent, rejoué sur la prod ed7fbec01e, limité à ces 9 fiches : 46/46. Les lectures tournent en READ ONLY ; les lignes EIN et RETOUR sont vérifiées.
- Migrations en prod : 422300, 424000/424010, 428700, 428800 ; wagon client p004-02 en prod.
- Lignes groupées et §0 vérifiés en PGlite : le RETOUR rend l'état d'avant, et une clé déjà présente reste intacte.
- Aucun banc navigateur.

chef-serveur-2 : si ta colonne staging dit déjà « fait » pour l'une de ces clés, corrige le récap (RECAP-51-1112.md), sur la même branche.

