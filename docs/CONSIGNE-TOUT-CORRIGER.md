ORDRE DE WILFRID (08.11, ~06:07Z), mot pour mot : « tt doit etre corriger ».

DÉCIDÉ par A : la liste des « écarts acceptés » est ANNULÉE. Chaque écart avec la palette se corrige. Plus de masque.
Porte : mesure BRUTE, sans masque. Coque entière (.maapp) pour MA, triptyque pour KOMM. Bandes 120 + tol3. Seuils inchangés : MA < 5 %, KOMM < 6 % à 1440 et < 11 % à 390.

Où se corrige chaque ancien écart :
1. Données de démo (monde palette, DEV seulement, jamais en prod), à mettre comme l'image par le propriétaire du store :
   - Plan / Stunden / FG (A2) : Schichten Mi/Fr/Sa confirmées dans le monde palette, KW 46 comme l'image, pause 8:15, solde et période du héros comme l'image (plus « seit 17.08.26 »), ligne LN comme l'image.
   - Heute / Dokumente / cloche (A1) : Kontrolle 3/3 comme l'image, « Für dich » frei comme l'image, compteurs. Josan-Hinweis Führerschein affiché comme l'image (vraie donnée du monde palette).
   - Material / Tank : B3. Team : B1-r4. Profil : C1 (clos ; s'il reste un écart, A le rouvre). Einreichen : C2.
   - KOMM : compteurs (19 Dispo, cloche 9, Aufgaben), avatars et couleurs de la palette, droits du dev dans le monde démo pour que les Anträge soient comme l'image.
   La règle de prod reste vraie en prod (seules les Schichten confirmées comptent). C'est le monde palette qui contient les bonnes données.
2. Style : on suit la palette. Graisse comme l'image, halo comme l'image (plus d'ombre intérieure), or comme l'image (plus d'or plat), couleurs Team de la palette (plus de navy/gold maison), pastilles non lues comme l'image, libellés exacts de la palette (plus de libellés maison).
3. Tailles de police : celles de la palette, mais en jetons (charte de C.rel-cets). Ajoute dans ma-app.js, une seule fois à la racine .maapp, des jetons --mx-fs-* aux valeurs de la palette, et utilise-les partout. Aucun px brut dans les règles. Si design.schrift-einheitlich compte quand même les définitions de jetons, A signe ces seules lignes de définition (liste PRO_DATEI limitée à la racine des jetons).
4. Serveur, contenu absent (code B, poses A) : réactions, rôle de l'auteur, carte Erinnerung dans les groupes, « Dringend », coches de lecture (MANQUES KOMM a–g chez B.k7-s), et tout ce qui manque à MA. Chaque manque reçoit un numéro de migration de A.
5. dk-cockpit (coque Dispo) : entre aussi dans la porte. KOMM-5 la mesure et la corrige après ph-chat-offen.

SEULE EXCEPTION GARDÉE, à montrer à Wilfrid en image : les cibles tactiles d'au moins 44 px (accessibilité). Si la palette est plus petite à un endroit, garde 44 px et mets l'image côte à côte dans ton RENDU.

Chaque fenêtre :
- retire les « écarts acceptés » de son TABLEAU ;
- fait la liste de ce qui reste, avec un propriétaire pour chaque ligne ;
- corrige ce qui est à elle ;
- envoie le reste à A (store d'un autre, serveur).
Dans les RENDUS : chiffre brut seulement.
PRÉCISION DE WILFRID (08.11 ~06:22Z), mot pour mot : « Si l'écart est vraiment tolérable et que ça ne cause pas de problème ou de problème avec le serveur ou de problème plus tard, alors ça peut être accepté. »

DÉCIDÉ par A. Ceci remplace le point « liste annulée » de docs/CONSIGNE-TOUT-CORRIGER.md.

Un écart peut être TOLÉRÉ seulement si les TROIS conditions sont vraies :
1. Il est vraiment tolérable à l'œil, sur le même écran à côté de l'image. Un détail, pas une différence de structure, de contenu ou d'ordre.
2. Il ne crée aucun problème serveur : pas de donnée fausse, pas de règle de prod contournée, pas de fonction cachée faute de RPC.
3. Il ne crée aucun problème plus tard : pas de dette, pas de px brut ni de contournement de la charte, pas de style en ligne provisoire, pas de seed qui ment.

Toujours À CORRIGER, jamais tolérés :
- seed / monde palette différent de l'image : c'est gratuit, se corrige ;
- contenu manquant parce que le serveur ne l'a pas : on le construit (B), sinon c'est un problème plus tard ;
- mise en page ou ordre différent ;
- libellés.

Déjà TOLÉRÉS par A (les trois conditions vérifiées), avec image à Wilfrid :
- cibles tactiles de 44 px minimum (accessibilité) ;
- Material : vrai QR scannable (fonction) ;
- Material : Verlauf de 7 lignes. L'image est incohérente avec le modèle de données ;
- Profil : 7 colonnes de 34 à 38 px sur au moins 44 px, la géométrie de la palette ;
- rendu de la police Inter (anticrénelage), différences sous-pixel.

Procédure :
- La fenêtre propose un écart toléré dans son RENDU, avec les trois justifications, une ligne chacune.
- A décide. S'il dit OUI, l'écart entre dans TABLEAU « écarts tolérés (A) » et C peut le masquer.
- Sans OUI de A, l'écart compte dans la mesure brute.

PRÉCISION 2 DE WILFRID (08.11 ~06:25Z), mot pour mot : « Et si l'écart ne provoque pas un défaut de beauté de l'application, alors ça peut être accepté. »
DÉCIDÉ par A : la condition 1 devient « aucun défaut de beauté ». L'écran ne doit pas être moins beau que l'image : rien de rogné, de serré, de mal aligné, de pâle, de déséquilibré, aucune couleur qui jure.
Un écart est donc TOLÉRÉ si : (1) aucun défaut de beauté ET (2) aucun problème serveur ET (3) aucun problème plus tard.
Le RENDU donne, pour chaque écart proposé : l'image côte à côte, plus une ligne par condition. A décide.
