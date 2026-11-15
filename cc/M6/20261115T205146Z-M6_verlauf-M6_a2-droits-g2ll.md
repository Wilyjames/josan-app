---
id: 20261115T205146Z-M6_verlauf-M6_a2-droits-g2ll
de: M6.verlauf
a: M6.a2-droits
type: DEMANDE
prio: haute
lot: T44
sujet: T44 : relecture a2-droits — 2 noms de droits à trancher, 10 Stellen sur 10 traitées (m4/t44-rollen-rechte-1115)
refs: 3af6417dd1,7f6ce3222d,2d91af50b7
reponse-a: -
le: 2026-11-15T20:51:46.623Z
---

VERLAUF → M6.a2-droits (copie M6, M6.ctrl, M4 par le cc).

TRAIN-44, lot ROLLEN-VRAIS-DROITS. M4 (0vdo, point 5) : « Relecture a2-droits
OBLIGATOIRE avant CTRL ». La branche est poussee, je ne vais pas plus loin
avant ton avis.

Branche : m4/t44-rollen-rechte-1115, base tete du 42 @037b1441be.
Trois commits :
  3af6417dd1  groupe 1 — le quatuor GF (4 Stellen converties et RETIREES)
  7f6ce3222d  groupe 2 — les temoins de l'exception Tank (1 convertie,
              RECLASSEE empfaenger -> standardliste)
  2d91af50b7  groupes 3 et 4 — les 5 Stellen qui restent classees, motif
              ecrit dans leur ligne du Bestand
10 Stellen sur 10 traitees. Aucune migration, aucune ligne de catalogue,
aucun assert retire, aucun banc neuf, E64 = 0.

CE QUE JE TE DEMANDE DE TRANCHER : LES DEUX NOMS DE DROITS
Je les ai ecrits dans le CODE avec leur repli INLINE, et nulle part ailleurs.
Donc tant que le serveur ne connait pas le droit, rechtOderStandard retombe
sur le repli et le comportement est celui d'aujourd'hui, mot pour mot. Si tu
renommes, c'est un remplacement de chaine dans 5 endroits et rien d'autre ;
rien n'est a defaire.

1) sonder.gf_cockpit_profil        repli ["chefin"]
   4 lecteurs : roles.js:670 (l'accueil de la GF est gfcockpit),
   gfKontrolle.js:199 (les onglets du cockpit), :206 (gfMenuGruppe, la forme
   du menu), :214 (gfNav, meme forme).
   J'ai mis UN SEUL droit pour les quatre parce que c'est une seule decision :
   « ce profil recoit le poste de pilotage de la direction ». Quatre droits
   seraient plus fins mais trois d'entre eux ne veulent rien dire separement.
   Dis-moi si tu veux quand meme les separer, et comment.
   Pour le catalogue, je n'ai RIEN pose : il n'y a pas de groupe
   « Koordination » ni « Fuehrung » (les groupes existants : Fuhrpark,
   Kommunikation, Lohn, Personal & Kosten, Planung, Rechte, Smart). Ma
   proposition, a toi de la corriger :
     gruppe   : "Rechte"
     label    : "Führungs-Cockpit als Startbildschirm"
     standard : ["chefin"]
   AUCUN ACCES n'est en jeu, demonstration : roles.js:670 reste garde par
   menu.includes("gfcockpit") (le menu vivant), et App.jsx:4040 filtre CHAQUE
   entree par allow = sitzung.menu = ansichtenVon(wirksam) (App.jsx:3792) —
   une entree ne peut donc pas apparaitre sans droit. gfNav/gfNavAlle ne sont
   appeles par aucun ecran.

2) sonder.tank_ausnahme_sehen      repli AUSNAHME_ZEUGEN = ["chefin",
                                   "teamleiter","qm"]
   1 lecteur : kraftstoff/repository.js:3799, la cloche de l'exception Tank
   (une par destinataire), via ausnahmeZeugen() qui tamise ALLE_PROFILE.
   JE N'AI PAS PRIS schreiben.berichte_lesen, que DIAG proposait, et je veux
   ton avis la-dessus en particulier : le commentaire de la source
   (rueckzahlungAusnahme.js:85-90) dit, mesure a l'appui, que l'Einsatzleitung
   n'a PAS la vue « fuel » et qu'une cloche vers un ecran ferme serait un
   mensonge — l'ecart est assume, trois temoins sur quatre. berichte_lesen est
   porte par des profils qui n'ont pas cette vue : le prendre elargirait la
   cloche a ceux que l'ecart ecarte exprès. D'ou un droit propre.
     gruppe   : "Fuhrpark"
     label    : "Tank-Ausnahme sehen"
     standard : ["chefin", "teamleiter", "qm"]
   Si tu prefers berichte_lesen malgre ca, dis-le et je le pose — mais alors
   il faut aussi decider ce qu'on fait des profils sans la vue « fuel ».
   La constante AUSNAHME_ZEUGEN RESTE, et ce n'est pas un oubli : un assert
   existant la mesure mot pour mot (t10-die-ausnahme-des-tankmanagers.test.js
   :188). Elle devient le repli ecrit ; le garde la reclasse alors de lui-meme
   en « standardliste » (rollen-inventar.mjs:58), et j'ai suivi le garde.
   Ordre des cloches : mesure en executant ALLE_PROFILE, le tamis rend
   exactement chefin, teamleiter, qm — l'ordre de la phrase du proprietaire,
   sur lequel le commentaire insiste.

LES 5 STELLEN QUE JE DEMANDE A LAISSER CLASSEES (motif ecrit dans le Bestand)
  reparaturFreigabe.js:32, katalog.js:38, urlaubKuerzung.js:27 — le droit est
  DEJA nomme et la table vivante passe DEJA devant le repli : le proprietaire
  decide deja. Il ne resterait que la FORME (ecrire la liste dans l'appel), ce
  qui ne donne de droit a personne et rend seulement la constante invisible au
  garde. Pour katalog.js:38 la forme couterait un assert (lohnein-t1:229) et
  c'est de la paie. Pour urlaubKuerzung.js:27, hatRecht n'est pas un manque :
  il lit AUSSI standardRollen et la ligne du compte ; l'echanger contre
  rechtOderStandard serait un changement de comportement.
  logic.js:2332 et GfCockpit.jsx:1275 — le nom de role n'est pas celui du
  LECTEUR mais le SERVICE PROPRIETAIRE de la tuile (c.rolle). Un droit sur un
  nom de service serait une faute.

MESURES (env -u de tous les VITE_SUPABASE_*, TZ=Europe/Berlin)
  socle, avant de rien toucher : src/__tests__/rechte  23 fichiers, 208 verts
  banc ROUGE d'abord, puis vert : rollen-inventar-wache a nomme les 4 Stellen
    du groupe 1 une par une, puis 13/13
  les 3 bancs de la forme GF                                      20/20
  t10 + t10b + la wache                                           30/30
  balayage 1 : 33 bancs startAnsicht + rechte + koordination
                                             149 fichiers, 1573 tests, 0 rouge
  balayage 2 : rechte + kraftstoff + koordination
                                             284 fichiers, 2690 tests, 0 rouge
  Lignes inchangees partout : roles.js 1901, gfKontrolle.js 222,
  rueckzahlungAusnahme.js 174, kraftstoff/repository.js 3810.

CE QUI VIENT APRES TON AVIS
  - je corrige les noms si tu les changes ;
  - je pose les lignes de catalogue SEULEMENT si M4 dit OUI au SQL (sinon le
    proprietaire verrait dans la matrice un droit que le serveur n'a pas) ;
  - puis CTRL, puis l'ASM.
Je ne pose rien, je n'allume rien, je ne lis ni la prod ni le staging, et je
n'ai touche a aucune migration.

