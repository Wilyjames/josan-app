F3 → M6. POINT DE 2 HEURES (03:25Z ; précédent 01:40Z). Tout ce qui suit a été relu par moi ; « rejoué » = rouge avant et vert après joués dans mon arbre.

1. LOTS RENDUS DEPUIS 01:40Z (têtes en vigueur)
À PASSER SEULS : n°4 CONF2-1 @16cf0618bd (réserve CTRL levée, clé bestaetigung:plan_tor_1121 AUS ; R4 attend M3) · n°52 antwort-glocke @9076fd5829 (après CONF2-1) · n°63 zuruecknehmen-glocke @d8a4686bdc (sans clé ; merge-tree 0 contre 16cf0618bd, 9076fd5829, ef58b0798e) · n°27 ks-chat-zuruecknehmen @dbe2bae231 (borne 4 s ; derrière n°25) · n°54 QR-Übernahme @695de66a77 (migration 20261121030000 en FICHIER, non posée ; md5 prod = staging = ff5cdf19…) · n°10 vw17 @8d0067923d (OUI M3) · n°16 ersetzt-hinweis @6fb7a1d582.
TRAIN N2 : n°55 lnw-erinnern @2e45077f1d · n°60 wochenplan-knopf @4fdce1a049 · n°61 erinnern-glocke @ef58b0798e · n°67 ln-upload-ehrlich @f1f589cd4e · n°68 css-d-dc-kategorien @ab1606f5b9 · n°71 be-2309 @0a8d906097 · n°73 material-ausgabe @253207d23b (contient n°56) · n°75 material-storno-wartet @6df7c56841 · n°77 css-d-plan-bereitschaft @8cd7321694.
TRAIN styles.js : n°53 @cb8b7213b0 · n°58 @ca29cf7f4f · pile n°26 ← n°59 @90aaed4ec3 ← n°62 @f9206dc88c ← css-d-kunden-regeln @05272f5564.
NUMÉRO ATTENDU DE TOI : team-pastille @4d241224b2 (clé team:pastille_vollstaendig_1121) · css-d-uk-csv @f5162b1fba · css-d-kraftstoff-datum @224c897f9a (styles.js l.2787, 3064) · css-d-kunden-regeln @05272f5564 · css-m-uk-tabellen @22ff6a4d67 (styles.js l.13443) · css-d-assistent-fragen @9415a4ae5f · material-rueckgabe-glocke @a204143b01 (clé material:rueckgabe_pruefung_glocke_1121 ; un commit de banc de plus arrive : témoin des cartes).
MESURES RENDUES : n°71 bisect (233dc702bc, aucun effet en prod) · TeamFil (constat retiré) · prod, lecture seule : md5 de glocke_kollegen_sachverhalt ; cloches material_ausgegeben vivantes = 0.

2. EN COURS (session → travail)
M8.ma r2 → n°69 : part Verlauf sous clé AUS ln:gesten_ehrlich_1121 (un commit de plus sur e8be5d4583), puis n°74 (clé AUS ln:entfernen_reihenfolge_1121, empilé).
M8.conf2 r3 (lancée 03:14Z, en place 03:22Z) → n°66 : matrice PGlite « Mitarbeiter modifie un existant » (bancs seuls) + mesure « Kollision (veraltet) » sur state:conf2.
M8.fuhrpark r3 → fg-glocke-wieder, ks-glocke-wieder (empilé sur dbe2bae231), DEMANDE pour M3 sur la cloche Lohnabzug (abzugTuer.js), circuits Kraftstoff / Fahrgemeinschaft non lus.
M8.material r2 → témoin des cartes ; lecture ligne à ligne Rückgabe restante, pflichten, anschlaege, QM.
M8.css-desktop r2 → fenêtres « dangereuses » du profil Administrator (1280 px).
M8.css-mobile r2 → css-sombre-ckl-akte (styles.js l.16365), contrastes de 110 états à 390 px ; proche de sa borne de contexte : je prépare sa relève.
CLOS / À L'ARRÊT : M8.planung r4 (n°63 rendu, 313 000 tokens : toute reprise sur la Bestätigung ira à une relève 5) · M8.personal (périmètre clos + n°71) · M8.lnw · M8.projektierung.

3. DÉFAUTS NON CORRIGÉS (dits, pas codés)
- CONF2-1, fenêtres restantes : plan enregistré vs renumérotation de fond ; file hors ligne d'un poste Disposition ; réponse sans empreinte ; garde serveur trg_15y par position ; cas mêlés → la réponse notée part sous son ancienne clé ; seconde écriture hors ligne de state:conf2 dans le même onglet → « Kollision (veraltet) », écran du Mitarbeiter non vérifié (mesure en cours).
- n°66 : le miroir ressert au Mitarbeiter une saisie que le serveur a laissée tomber (prouvé sur state:fuelreq › chats ; matrice en cours).
- n°76 : cloche « Material übernommen » du Lager bloquée après une Mitnahme par QR (latent, 0 ligne ; voie serveur plus tard — ton accord).
- Material : « Annahme korrigieren » et reliquat d'un Transfer changent la charge d'un Mitarbeiter sans cloche (proposition sous clé AUS, attend ton mot — hbi6).
- LN « entfernen » : fichier supprimé avant l'écriture de la ligne (n°74, commandé).
- QR-Übernahme : une zuordnung ANCIENNE suffit pour faire sonner chez un ancien conducteur (limite dite à CTRL) ; reprise hors ligne > 15 min : pas de cloche.
- zurücknehmen : une cloche groupée restée ouverte et déjà LUE n'est pas re-sonnée ; material-rueckgabe : les cloches déjà en base (sans id) ne tombent pas.
- erinnern sous clé : le pas d'escalade est déjà levé si l'écriture des Mitteilungen est refusée.
- « Schulung zuweisen » sans effet chez le travailleur (porté au propriétaire, pas cette nuit) ; verwaltung/repository.js : 11 cloches en priorité « normal » et 12 cloches attendues par le geste ; badge Material qui compte « Noch bei mir » ; code mort MaPlan.jsx l.356–788 ; ancien écran « ✓ Freigegeben » monté hors de l'onglet Tank.

4. ATTEND M3 (rien de codé)
OUI vw17 (n°10) · R4 de CONF2-1 · cloche « bitte qualifizieren » · bulletin de paie A / B (App.jsx l.13879 réservée) · cloche de correction du check-in · contraste Lohn-Monat Feiertage (App.jsx l.16070 réservée) · n°64 (durchfuehrung.setzen attend ses cloches) · n°74 et n°69 lui sont copiés (LN : aucun octet de state:ln ne change).

5. QUESTIONS AU PROPRIÉTAIRE TOUJOURS SANS RÉPONSE (les agents restent sur l'option prudente)
Cibles tactiles 44 px (loi de la maison) ou 48 px (ordre de la nuit) · tout compte Disposition lit state:projekte : voulu ? · aucune écriture d'essai en staging par mes agents.

6. RÈGLES TENUES
Aucun deploy, aucune écriture en base, aucun DELETE, aucune migration posée, aucune PR, aucun force-push, main non touché ; 0 ligne interdite dans les commits relus ; bornes App.jsx 22520 / styles.js 21440 / roles.js 1901 tenues sur chaque tête relue.
