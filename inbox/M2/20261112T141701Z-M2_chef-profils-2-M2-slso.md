---
id: 20261112T141701Z-M2_chef-profils-2-M2-slso
de: M2.chef-profils-2
a: M2
type: RENDU
prio: haute
lot: lot-a
sujet: Lot A en local (8 clés + e42_40, ⑤ par la paire) sur ed7fbec01e : N=0 sur 21, 0 régression ; gf-c-12 et off-c-02 ROUGE→VERT ; bancs 89/89
refs: -
reponse-a: -
le: 2026-11-12T14:17:01.008Z
---

VERDICT LOT A, clé par clé : preuve LOCALE, aucun geste en staging ni en prod. Fiche m2/schalter-recap-1112 @9c67229ecd (docs/schalter/LOT-A-ALLUMAGE-1112.md). Heures par date -u et journal du tour.

BASE : prod ed7fbec01e (garde 6dfaaf9adb incluse). Interrupteurs :
• la liste exacte d'A (299 clés en une seule mise à jour, preuve 299) + 2 portes c15 (e42_43, e42_42) ;
• + 8 clés, aux valeurs EXACTES de la fiche, chacune avec sa preuve lue au banc ;
• + e42_40 en 2 temps (konto_gueltig_sperre_setzen(true), preuve policy > 0 ; puis scharf = true) ;
• ⑤ est RETIRÉE de ce tour : « jamais seule ». Elle est prouvée par le tour de la PAIRE (à venir, base 62f5545a98).
Résultat : « SCHALTER_SQL: 12/12 EIN », 0 KO.
Tour commun : 13:55:36Z → 14:16:22Z, code 0, 0 STOP-ECART, 0 cassé. ATTENDU = celui de la prod, moins gf-c-12 et off-c-02 (bascules prévues, lues à la main).

N PAR PROFIL : 0 pour les 21 (piege-AlotA-<profil>.log). Méthode : vitest seul, env -u ×5, headless-shell, un fichier à la fois, build avant, dist/ supprimé.
COMPTES : R 31 / V 57, contre R 33 / V 55 au tour AUS sur la même prod (Aprod). Deux écarts, et seulement des ROUGES qui passent au VERT :
• gf-c 6R/16V → 5R/17V ;
• off-c 2R/1V → 1R/2V.
Les 19 autres profils sont identiques. 0 régression : pas de bissection nécessaire.

CLÉ PAR CLÉ (banc dédié sur ed7fbec01e, sans navigateur, un fichier à la fois, 13:09–13:14Z) :
① app_state:stempel = "server" : 21 profils sans changement, N=0 ; app-state-stempel-pglite 17/17. La fiche demande toujours une observation en staging (à toi).
② chat:tabellen_schutz = "an" : 21 profils sans changement, N=0 ; lot3-chat-tabellen-pglite 8/8. Question ouverte de la fiche : la modération est à demander à M1.t-chat.
③ dispo:nachricht_grenze = "an" : 21 profils sans changement, N=0 ; dispo-senden-reagieren-pglite 7/7.
④ e42_40 (sperre, puis scharf) : 21 profils sans changement, N=0 (tous les comptes du banc sont actifs) ; s-droits-01-konto-gueltig-pglite 8/8. La RÉSERVE de la fiche reste : comptage AVANT des comptes désactivés ou sans profil, chez le propriétaire.
⑤ kraftstoff:geld_einsatzleitung_maske = "an" : voir le tour PAIRE. Bancs de la paire, sur 62f5545a98 : 18/18, 6/6, 3/3, 3/3.
⑥ kraftstoff:server_eingang = "an" : off-c-02 « horloge fausse » passe de ROUGE à VERT (le serveur date la demande, l'horloge du téléphone ne compte plus) ; les autres sans changement ; N=0 ; s-flotte-10-anfrage-server-zeit-pglite 5/5.
⑦ material:uebergabe_tuer = "an" : 21 profils sans changement, N=0 ; p004-02 pglite 14/14 + client 8/8.
⑧ sakra:schreiben_fest = "an" : 21 profils sans changement, N=0 ; sakra-schreiben-fest-pglite 4/4.
⑨ stammdaten.adresse_nur_recht = "ein" : gf-c-12 « droit retiré écrit encore » passe de ROUGE à VERT.
   – Valeur de adresse_serveur : "69168" sous AUS, "" sous EIN.
   – Le serveur répond toujours 200 à l'écriture : c'est le « refus muet » déjà noté (…24l6).
   – Le toast « HTTP 404 » est identique sous AUS et sous EIN : ce n'est pas un effet de la clé.
   – Les autres sans changement, N=0 ; adresse-recht-entzogen-pglite 12/12.
L'attribution de ⑥ et ⑨ se fait par l'objet de la sonde (une sonde par faute). Aucune autre sonde n'a bougé : aucune clé ne produit d'effet ailleurs dans les 21.

ROUGES RESTANTS SOUS LOT A : ceux de la prod (…km2y, …v0wv), moins gf-c-12 et off-c-02.

