F=S['fautes']; N=S['notes']
def st(k,e,dest=None):
    F[k][3]=e
    if dest: F[k][2]=dest
st('P071-1','CORRIGÉE d335c6b8e4 (a/lot-c-sid-1111 ; juge exporté b69531c0cd a/rev-smart-1111)')
st('P071-2','CORRIGÉE 62a74f9e07 (a/rev-smart-1111 @4d4edb4564)')
st('P071-3','CORRIGÉE bc87344edb (rev-smart) + 103f4a6a71, d2a4ee2d95 (lot C)')
st('P071-4','CORRIGÉE 22f3608dd2 (rev-smart) + 5f187e8ae6 (lot C)')
st('P071-D1','DÉCISION 05.11 — non rouverte ; Revue 32 FINIE @61440b1996 sans rien commencer dessus (vérifié 23:58Z)')
st('P091-6','CORRIGÉE 13b5d7d3ed (a/rev-smart-1111, banc 091 repris vert)')
st('P092-1','CORRIGÉE (a/rev-zeitbefund-1111 @57b0ae46c0, relevé groupe 4)')
st('P092-2','CORRIGÉE (a/rev-zeitbefund-1111 @57b0ae46c0 ; seuil en constante — valeur POUR WILFRID)')
st('P095-F5','CORRIGÉE 7f257be113 (a/rev-abwesenheit-1111)')
st('P095-F2','part abwesenheit CORRIGÉE dfebfe9223 (a/rev-abwesenheit-1111) — part App.jsx:13454 ENVOYÉE 23:51Z au Lot C, ouverte')
st('P082-2','ENVOYÉE 23:40Z — sans doute couverte par 76939c4b0e (P011-1 : Kasten « Nur lesen », neuf champs) ; banc 082 pas encore repris par le Lot C')
st('P091-1','ENVOYÉE — AUTEUR UNIQUE : Revue 50 lib (arbitrage chef 5, 23:44Z) ; pas encore de commit (a/rev-lib-1111 @df49ba8ff9)','Revue 50 lib — SEULE propriétaire de planMerge.js (Audit 50 et Revue 15 n’y touchent pas)')
st('P072-2','ENVOYÉE 23:59Z','Revue 50 lib (décision du coordinateur)')
st('P078-F3','ENVOYÉE 23:55Z (App.jsx, Lot C) + 23:59Z (planung.js, Revue 50 lib)','Lot C + Revue 50 lib')
st('P076-F2','ENVOYÉE 23:36Z — a/corr-verwaltung-1111 @d813a56b69 reprend les bancs 076 (à confirmer à son rapport)')
st('R076-1','CHEZ LE COORDINATEUR (cause : branche a/statistik-1011 ; il l’instruit lui-même)','COORDINATEUR')
st('R076-2','CORRIGÉE 40056ecd37 (train 29)','COORDINATEUR (train 29)')
F['P077-1']=['parcours 077','App.jsx:13024 (bestaetigung)','Lot C','ENVOYÉE 23:59Z','MAJEUR : QM en lecture, « WhatsApp / Als Bild senden » tente d’écrire state:wa puis affiche un refus']
F['P077-2']=['parcours 077','dispoteam KommTeam.jsx:441','Revue 12 dispoteam','ENVOYÉE 23:59Z','MAJEUR : au téléphone, Retour depuis un fil quitte Team']
F['R077-1']=['parcours 077 (rouge déjà là)','einsatzsteuerung/__tests__/hotfix-0611-rpc-relecture-pglite.test.js','COORDINATEUR / Revue 15 (wagon 2.2 : côté de la candidate, décision déjà prise)','DÉCISION du coordinateur (wagon 2.2)','banc existant rouge sans les corrections du parcours']
F['P089-1']=['parcours 089','phasec PhaseCSchirme.jsx:311 (+ lib/dokument/ablage.js:642)','Revue 37 phasec (PENDING)','EN ATTENTE DE MACHINE — à envoyer dès que Revue 37 tourne','mineur : « Keine Berechtigung für dieses Dokument » après « Akte angelegt » ; le message doit nommer le droit « Dateien & Postfach »']
R=S['rows']
R['071'].update(etat='FINI',etape='toutes fautes CORRIGÉES ou DÉCISION ; ARCHIVÉE 23:59Z')
R['077'].update(etat='FINI',tete='f93fc6c509',res='2 majeures (WhatsApp QM écrit puis refus ; Retour quitte Team au téléphone) + 1 rouge déjà là ; rapport docs/PARCOURS-1111/077.md',etape='routées 23:59Z (Lot C, Revue 12) ; archiver quand CORRIGÉES')
R['089'].update(etat='FINI',tete='243e01d4af',res='1 mineure phasec (refus qui ne dit pas le droit manquant) ; 3 questions ; rapport docs/PARCOURS-1111/089.md',etape='089-1 EN ATTENTE DE MACHINE (Revue 37 PENDING) ; archiver quand CORRIGÉE')
R['090'].update(etat='PENDING',res='aucun tour (IDLE sans machine)',etape='relanceur unique (avenant 11) — rien à envoyer')
for k in ('075','080','088','094','097','098','099'): R[k]['etape']='relanceur unique (avenant 11) — rien à envoyer'
for k,v in (('074','gestes d’écriture QM au navigateur'),('079','bancs verts avec corrections ; rapport final en cours'),('081','bancs meldeMaterial'),('083','sonde de banc ; question « limiter à sa date ? »'),('084','banc « onglet périmé »'),('085','écrit ses bancs ; question congé d’un profil Dispo'),('087','4 défauts ; bancs Chromium rouges'),('093','Kraftstoff master : 1.500 lu 1,50 €'),('100','hors ligne admin : session expirée')):
    R[k]['res']=v; R[k]['etape']='travaille — rapport à lire à l’arrêt'
N['tete']=['WAGON PRÊT : aucun — les branches de parcours ne montent pas en wagon (avenant 4) ; les corrections montent par les branches des propriétaires',
 'POUR WILFRID : (1) P092-2 — seuil de vraisemblance des heures Ist (14 h proposées), règle de paie ; (2) P082-1 — retirer à Material/Kraftstoff/Fuhrpark l’écriture serveur des clés d’heures (migration Lot L, AUS) ; (3) P082 — lecture de state:ln / state:wa par tous les profils Dispo (non touchée) ; (4) P082-3 — ne plus montrer les Anträge d’autrui dans la recherche (Revue 26, AUS)',
 'P091-1 BLOQUANT OUVERTE — src/lib/planMerge.js:418-442 — AUTEUR UNIQUE : Revue 50 lib (session_01UVC4SqjSNKFT3VguybshHB), arbitrage du chef 5 ; pas encore de commit']
N['hors']=['R077-1 — einsatzsteuerung/__tests__/hotfix-0611-rpc-relecture-pglite.test.js rouge sur le code d’origine (vu par 077) : déjà tranché au wagon 2.2 (côté de la candidate).',
 'P082-1 — SQL partagé (matrice S1) : migration neuve à venir du Lot L, à poser en staging par le coordinateur ; banc s1-rls-fermer-pglite.test.js:276 à reprendre.',
 'P072-3 / P092-5 / 089 — scripts/r33/boot-bank/welt.mjs:96-103 (semaines décalées après le changement d’heure) : Lot H, suivi par le groupe 5.']
N['divers']=['Relève du chef 7 à 23:56Z (passage 18). Cadence : 5 minutes ; listing borné (limit 30, after_id …Sr1LKzdJjm99ux8FUL) ; états CORRIGÉE lus par git log des branches propriétaires.',
 'Questions ouvertes (non tranchées, aucune recommandation de la fenêtre) : 078 statistik — un Vorschlag se propage à 25 Kästen de la même A-Nr (propagateNr, App.jsx:17143) ; 077 — griser « copier le plan » / « WhatsApp » pour le QM, libellé « An ALLE » ; 089 — verrou contre le double tap sur une signature, Échap sur la fenêtre Akte, 403 console sur state:dokumentationen (clé absente du monde de banc, prod non vérifiée).',
 'Lot C @610fed736c : dans mon tableau, seules P071-1/3/4 y sont nommées ; P073-F5..F7, P076-F1/F3, P078-F1..F5, P082-2, P091-4, P095-F1..F6 (parts App.jsx), P086-1, P077-1 restent ENVOYÉES.',
 'PENDING du groupe (relanceur unique) : 075, 080, 088, 090, 094, 097, 098, 099. Fenêtres « Correctif planMerge » et « Correctifs welt-woche » archivées sans avoir démarré.',
 '« Link kopieren » (071, 072, 073, 076, 091, 092) : décision du 05.11, un seul point, non rouvert.']
