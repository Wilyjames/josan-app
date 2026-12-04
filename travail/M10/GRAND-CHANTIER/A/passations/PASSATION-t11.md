PASSATION A10 (t11) — donnée par l'ancien agent Fable 5.2 à 13:2x UTC, recopiée telle quelle par M10.

Branche m10/a-t11-1204, worktree /home/user/wt/t11. Depuis l'ordre d'arrêt je n'ai rien écrit ni lancé : j'ai seulement lu la sortie de mon banc déjà parti et fait un `git branch -vv` / `git status` en lecture. Aucun fichier RELAIS écrit (demande annulée).

**État vu en lecture à l'instant** : le successeur a déjà commité par-dessus mon travail (tête locale 7a99720599, après 3a87562a3c et a5191e2a19) ; arbre propre ; aucune branche amont affichée, donc rien de poussé d'après le dépôt local. Mon seul commit était 08bad5b762 (empreintes AUS prises sur la base ecb654f141).

**1. Fichiers à mon arrêt**
- Finis et commités par moi (08bad5b762) : `src/modules/tagesbericht/__tests__/_t11-aus-faelle.js`, `netz-t11-1204-aus.test.jsx`, `fixtures/netz-t11-1204-aus.json` (13 rendus, md5 de la base).
- Écrits, joués une fois en pglite UTC, pas commités par moi : `supabase/migrations/20261204201100_netz_cockpit_teil.sql` (clé `netz:cockpit_alle_1204`), `20261204201110_netz_pause_fragt.sql` (clé `netz:pause_fragt_1204`), et leurs deux inverses dans `supabase/rollback/`.
- Écrit, 3 rouges ouverts : `src/modules/tagesbericht/__tests__/netz-t11-1204-pglite.test.js`.
- Écrits, jamais exécutés par moi (ni banc, ni eslint) : `src/modules/tagesbericht/cockpitAlle.js`, `components/NetzCockpitLesen.jsx`, et l'édition de `components/MeineAblaufSchritte.jsx` (1 import, 2 états, `uebernehmen`, 1 retour sous la clé).
- Pas commencés par moi : `netzPauseFragt.js`, `components/NetzPauseFragt.jsx`, la ligne d'import et la ligne de montage dans `NetzCockpit.jsx`, les bancs client, les deux fiches `docs/schalter/`, ETAT-CIBLE (.md/.json), `manifest-abweichungen.json`, les listes de migrations des bancs, la ligne dans `audit-schirm-rendu.test.js`, le rapport `/home/user/rapports/A/t11.md`. Le successeur en a commité une partie depuis ; je n'ai pas lu ce qu'il a fait.

**2. Bancs lancés par moi**
- `TZ=UTC npx vitest run src/modules/tagesbericht/__tests__/netz-t11-1204-aus.test.jsx --maxWorkers=1`, sur la base avant tout changement : 2/2 verts. Pas rejoué après l'édition de `MeineAblaufSchritte.jsx`. Berlin : pas joué.
- `TZ=UTC flock /tmp/m10-banc.lock npx vitest run src/modules/tagesbericht/__tests__/netz-t11-1204-pglite.test.js --maxWorkers=1` : 16 verts, 3 rouges sur 19 (tests 22 s, 17 min au mur à cause du verrou). Berlin : pas joué. Sortie : `/tmp/claude-0/-home-user-josan-app/65137546-a10f-5c0e-b095-7bc4678846bb/tasks/bpaeq8dc9.output`.
- Le rouge prouvé sans les migrations (`T11_ROT=1`, prévu dans le banc) n'a pas été joué.
- Aucun build, aucun eslint, aucun banc Chromium, aucun banc voisin.

**3. Les 3 rouges de ce passage**
- A⑨ : faute du banc, pas une fuite. Le motif interdit contient `dossier` et la réponse contient la clé `gelesen.dossiers` (qu'A③ exige et qui passe). Remplacer `dossier` par un motif plus précis (`funktion_folge:` y est déjà).
- B⑧ : pendant ma pause, `netz_steuerung_zurueck(1, …, null)` (l'ancien ⏸) répond `55000 … nur mit Simulation`. Cause déduite du message, non vérifiée dans la table : revenir à la version 1 remonterait `stufe_max`. Le scénario du banc est donc à refaire (remonter le plafond par une autre voie pour tester « extern »).
- B⑥ : cause inconnue. Toutes les assertions « à l'identique » passent (valeurs, lignes, niveaux, `netz_echt_status` automatique). Seule la dernière tombe : sur 8 jours simulés après la reprise, aucun geste de niveau 3 exécuté seul sur les 4 étapes neuves. Je ne sais pas si c'est le scénario (étapes ouvertes avant `echt_seit`, `tb.heute` déjà avancé par B⑤) ou le moteur. À comprendre avant de toucher l'assertion ; ne pas l'affaiblir.
- Verts utiles : B④ (pause = une version, réseau toujours en réel, tout ≤ 1, rien d'autre touché), B⑤ (passages réels, propositions seulement, le « Ja » de la Leitung exécuté), B⑦, B⑨ (sous « alles » : pause + reprise ne l'éteignent pas, paie ≤ 1), B⑩ (objets, inverse).

**4. Reste à faire pour livrer, dans l'ordre**
1. Corriger A⑨ et B⑧ dans le banc, élucider B⑥ ; rejouer en UTC puis en Berlin ; jouer `T11_ROT=1` pour le rouge.
2. Finir le client de la pause (dépôt avec les 3 RPC en littéraux, carte, 1 import + 1 montage dans `NetzCockpit.jsx`).
3. Bancs client des deux composants ; rejouer `netz-t11-1204-aus.test.jsx` (md5 AUS = base) ; voisins (cockpit-1202, qv2, `audit-schirm-rendu`, t12-etat-cible, liste triée de `vertretung-pglite`, bancs de chunks).
4. Fiches, ETAT-CIBLE, manifest (`node scripts/db-manifest.mjs vergleich`).
5. eslint ; `npx vite build` sous flock (140 assets).
6. Commit, push, rapport `/home/user/rapports/A/t11.md`.

**5. Faits invisibles sur le disque**
- Conséquence produit de B⑧ : clé de la pause AN et pause en cours, l'ancien bouton ⏸ du Cockpit (ligne 355, Testbetrieb) échoue en « simulation nécessaire ». Avec la règle « ajout seul » dans `NetzCockpit.jsx`, on ne peut pas le cacher : deux boutons « pausieren » coexistent tant que la ligne 355 n'est pas amendée.
- Clé de la pause passée à AUS pendant une pause : les 3 RPC répondent 55000, le plafond reste à 1 ; retour seulement par la Steuerung avec simulation. L'inverse refuse aussi tant que la pause est active. À écrire dans la fiche : reprendre avant d'éteindre.
- Reprise écrite en `art='zurueck'` avec `zurueck_auf = vorher_version` : c'est ce qui évite d'éteindre `netz_echt_alles_frei()` (qui tombe si `zurueck_auf` < son pointeur). B⑨ le couvre.
- `netz_cockpit_teil` ne rend les propositions que si `netz:qv_vorschlaege_1203` est AN ; sinon `null` (« nicht gelesen »), y compris pour la GF. L'état vient de `netz_echt_status` : `null` si `netz:echt_anwenden_1202` est éteinte.
- « Wartet auf dich » = les étapes ouvertes du compte, passées par `MeineAblaufSchritte` (`meineOffen`) ; `null` si elles n'ont pas été lues.
- Aucune fonction existante redéfinie par mes deux migrations ; 0 DELETE ; aucun edge.
- `docs/ANFORDERUNGEN-WORTLAUT.md` n'a aucune section sur le cockpit du Netz ni la pause (à dire dans le rapport).
- Fichier temporaire : seulement la sortie de banc citée au point 2. Rien dans le scratchpad de ma part.

**6. Questions ouvertes**
- M10 / M3 : accord pour amender la ligne 355 de `NetzCockpit.jsx` (`… && laufendAn && !pauseFragtHier(an, ich && ich.drole)`), hors de la règle « ajout seul » ? Sinon, n'allumer `netz:pause_fragt_1204` qu'avec cet amendement fait par l'intégrateur.
- Propriétaire : sous la clé AN, le cockpit en lecture remplace « Mein Teil des Netzes » (QV-2) dans Mein Tagesbericht au lieu de s'y ajouter — d'accord ?
- Propriétaire : la phrase d'état pour qui ne décide pas (« … es fragt die Geschäftsführung vorher », « Das Netz macht gerade nichts von allein ») est de moi, pas du concept — à valider.
- M3 : ordre d'allumage supposé — `netz:leitstand_1201` puis `netz:cockpit_alle_1204` ; `netz:steuerung_1201` et moteur puis `netz:pause_fragt_1204`.
