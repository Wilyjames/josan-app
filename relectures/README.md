# Prompts des relectures en vol (à relancer à l'identique si la preuve manque à la bascule)

Règles communes à TOUTE relecture (à mettre en tête du prompt du sous-agent) :
- dépôt /home/user/josan-app ; `git fetch origin --prune` (4 reprises si le réseau échoue) ;
- un worktree jetable dans ton scratchpad, avec un lien symbolique vers node_modules ; à supprimer à la fin ;
- ne modifier aucune branche de lot ; pas de stash, pas de force-push, ne pas toucher main ; ni PR ni commentaire GitHub ;
- aucune connexion à la prod ni au staging ; aucun secret affiché ;
- vérifier les patch-id --stable ;
- rouges sur la base, verts sur la tête, et TES PROPRES mutants ;
- les deux portes au code nu : `node scripts/v10/lauf4/liens.mjs --plan --controle; echo $?` et `node scripts/v10/lauf4/refus-motif-leer.mjs; echo $?` ;
- `npm run build`, ESLint sur les fichiers touchés ;
- invariants : App.jsx 22520, roles.js 1901, styles.js 21440 ; aucun artefact fabriqué du LAUF 4 ;
- `git merge-tree --write-tree 78c7a3e0d <branche>` ;
- preuve PREUVE-*.md poussée en avance rapide sur la branche coord/preuves-<lot> ;
- réponse : VERDICT ACCEPTÉ/REJETÉ (tête), Bloquant/Majeur/Mineur avec fichier:ligne et un scénario, chiffres, sha de la preuve.

## K3-t3 — 7 branches, une preuve coord/preuves-k3-t3 (PREUVE.md), un verdict par branche
Lire d'abord origin/coord/preuves-k3-t2 PREUVE.md.
1. k3/fn-datencenter e40076eb6 : seulement le nouveau depuis bc940d41e (accepté).
   - zeigerSetzen, avec un sélecteur de cible choisi par l'humain : aucune cible automatique, une cible hors liste est refusée, aucune écriture sans geste, mois clos respecté.
   - Mineurs t2 à vérifier : localStorage préfixé par le profil, raison du gris en texte visible, état « lädt » pendant le chargement.
2. k3/ecrans-2 42a4ac82d : contraste.
   - 58 lignes App.jsx en remplacements purs n+/n−, aucune expression logique changée.
   - Corrections annoncées : (d) Kraftstoff, et W3b Bestätigung en sombre.
   - Chercher les régressions de contraste en clair et en sombre.
3. k3/rouges 974376f61 : sim5-t6u ⑨ et flex-zeilen (TeamleiterBereich:438/440) au vert.
   - Vérifier que ce n'est PAS un affaiblissement : aucune assertion retirée, aucune borne montée, aucune référence réécrite pour coller.
4. k3/fin-telefon aab9a5d7f :
   - App.jsx 17403 et 17493 en remplacements purs 2/2 : un wrapper `fin-bst-liste` (display:contents au bureau ; à ≤620 px, une boîte de 62vh qui défile).
   - styles.js:3604 en remplacement 1/1 : exception `.kpis` pour les tuiles de Monat, compte de !important inchangé.
   - JSX équilibré, défilement imbriqué utilisable, aucune autre page touchée. Playwright à 390 et à 1440 px si possible.
5. k3/fn-retours ae59b7248 (au-dessus de e269fd2d9, rejeté au t2) :
   - M3 : monateVon refuse au-delà de 24 mois, refus nommé, rien d'écrit, sonde R2.
   - a) MaAntragZurueckziehen : une écriture par ligne, ou une mise à jour fonctionnelle ; aucune décision Dispo simultanée perdue.
   - b) le texte d'erreur passe par tt().
   - c) le Verlauf écrit « Abwesenheit », jamais `krank`.
   - d) fehler71 juge les appelants réels, alias compris.
   - Le conflit avec rappels dans audit-schirm-rendu se résout par l'union.
   - Aucun mois clos n'est écrit, quel que soit le chemin.
6. k3/wiedervorlage-geteilt ed751c4b7 : migration 20261106150000.
   - SELECT sur authorize('ansicht.datencenter') ; INSERT et UPDATE sur schreiben.dateien ; aucun DELETE.
   - En pglite : sans droit, on ne lit rien ; aucun DELETE possible ; idempotence ; SECURITY DEFINER avec search_path fixé ; aucune donnée personnelle ni médicale ; client avec un repli si la migration n'est pas posée.
   - Tes mutants SQL.
7. k3/fn-assistent bdd7212be (patch-id depuis 78c7a3e0d : 31ad4b2e) :
   - App.jsx 8/8 sur 281, 5973, 6167, 7872, 7873, 7874, 7882 et 7888 ; les lignes de 7873 à 7888 sont mises en commentaire.
   - lib/assistent/assistCtx.js : assistentCtx(e, dd) et assistentCtxFuer(q). Une source non lue donne « nicht gemessen ». verfuegbarGelesen=props.verf!=null.
   - Bancs ein-kontext-zwei-wege (14) et verfuegbar-gelesen (8).
   - Juger : mêmes réponses dans les deux chemins dans TOUS les cas ; code mort ; coût (calcul à la question seulement) ; M2, la garde « plan » aussi sur fachFrageStellen.
   - B1 ESLint 0.

## anrufen B2 — coord/anrufen-glocke, de 8aa6d3aea à 03af31c40 → coord/preuves-anrufen PREUVE-B2.md
Lire PREUVE-T2.md et PREUVE-B.md.
- M1 structuralSharing:false sur glockeAbfrage seule. Le bouton survit à un refetch, une invalidation, un retour de focus et une 2e Notfall. Mesurer le coût du re-rendu sur 200 lignes. Un autre lecteur de la même queryKey ne perd rien.
- m1 : glocke_uebernehmen redéfinie (diff du corps).
- m2 : en-tête de la migration (pose avant le client).
- m3 : libellé « Melder <Name> ».
- m4/m5 : ESLint 0, parenthèses par paires.
- m6 : anrufen_ma réservé à role ≠ mitarbeiter. Vérifier les cas rôle null, compte inactif et compte test, et que Dispo le reçoit.
- search_path '' : la fonction marche vraiment (opérateurs, casts). Migration rejouée deux fois en pglite.
- MS6 et MS7 tués. Déplacement d'istMaMeldung : même corps, aucun appelant oublié.
- merge-tree contre coord/dispoteam-modern et contre 78c7a3e0d.

## mae T7 — coord/ma-erreichbarkeit, de 37575e946 à cb83d208b → coord/preuves-mae-t4 PREUVE-T7.md
Lire PREUVE-T6.md et ses sondes.
- MJ1 : zelleHatEmpfaenger, la cellule « ohne Akte » ne bloque plus la clé. Scénario Jon/John Doe : 3 clics donnent 1 envoi. Fuzz B1' sur au moins 1500 mondes.
- Nouveau trou possible : une cellule prise à tort pour orpheline (accents, NBSP, fiche désactivée, homonyme), ou qui le devient entre deux clics.
- a) limite wa.me déclarée.
- b) 401 pendant la grâce : « fehler ». Le compteur dans sitzung-tot.js ne change rien pour les autres appelants.
- c) leseFehler pour antraege et conf2.
- d) MU1, MU3 et S5 tués.
- e) équivalence SQL / deckung.js, dont les 3 divergences du T6.
- f) NBSP.
- g) erinnerungFuer par fiche.
- h) ESLint 0.
- App.jsx : 6 hunks (74, 12874, 12973, 13024, 13083, 13087), en remplacements purs. 12874, 12973 et 13083 sont nouvelles.
- audit-schirm-rendu ⑨ : est-ce légitime ?
- Migration 150200 sur place.

## h2b T7 — coord/h2-bis, de 8587f0f62 à 4aeeb0f2c → coord/preuves-h2b-t3 PREUVE-T7.md
Lire PREUVE-T6.md et sonde-t6-crochet/.
- B-1 : useRef remonté. Rejouer la sonde : en ligne ↔ hors ligne dans les deux sens, 5 bascules de suite, une bascule pendant qu'une boîte est ouverte. Aucun autre hook conditionnel dans OfflineLeiste, ausstandDatei, la Tafel ni warteschlange.
- mi-1 : Papierkorb seulement si le fichier est parti. Tuer les mutants MA, MB, MC, MH et MI, depuis le bandeau ET depuis le tiroir.
- mi-2 : import dynamique partout ; un chunk en 404 donne le message d'échec et rien n'est verworfen.
- mi-3 : message d'échec à l'écran.
- mi-5 : la boîte « Version des Kollegen behalten? » n'a ni ✕ ni Verwerfen.
- App.jsx : seulement 3945 et 3947, en remplacements purs. storage.js:437 vient de la base, ne pas le compter.
- merge-tree contre 78c7a3e0d : seuls des conflits d'artefacts sont attendus.

## droits-fuites T3 (à lancer quand le RENDU arrive) → coord/preuves-df-t3
Lire PREUVE-T2.md (coord/preuves-df-t2).
- Règle unique `med_detail_erlaubt()`.
- B-1 : audit `ma_dokumente` dans event_log masqué (TL et QM en direct).
- B-2 : `dokument_geprueft|unklar|ungueltig` avec ref objet, et pièce purgée (details.kategorie), via verlauf_seite et en direct.
- B-3 : glocke_meldungen masque `dokument_geloescht`, `dokument_unklar` et les autres dokument_* médicaux (cas anna et les 8 rôles retirés).
- M-1 : fail-closed, pièce purgée masquée.
- M-2 : aucune cloche médicale en KV notifv2.
- M-3 : une greffe introuvable lève une exception.
- Mineurs :
  - a) pas de résolution par nom de profil (cas Bert Brandt) ;
  - b) ist sans maId livrée par la cellule, quelle que soit la semaine (cas d'août), et son coût ;
  - c) MU02, MU16 et MU12 tués ;
  - d) regel fixée par le serveur ;
  - e) db-test erwMitarbeiterM1.
- Re-balayer TOUTES les relations et parts lisibles par MA, TL, QM, Lohn et les 8 rôles retirés, à la recherche d'un type médical ou d'une échéance.
- Migrations 120000 à 120500, rejouées deux fois.
