# RENDU · lot suivi-1 (26.11.2026) · M3, branche `m3/tb-suivi1` (partie de `origin/m9/tb-integration` @4a4866c513)

Code seulement. Aucune pose, aucune écriture en base, aucun deploy. **Aucune migration livrée** (raison en partie 1).

## Partie 1 · « todos d'Auftrag invisibles à leur Abteilung » : le défaut n'existe pas, aucune correction

### Ce que disait la réserve (VERDICT-GO-ABTEILUNG § 2)
Le todo d'Auftrag porte `besitzerRolle = <Abteilung>` (vocabulaire KOORD_ROLLEN : lnb, master, material, qm…).
La RLS de `public.todos` compare `besitzer_rolle` à `aktuelle_rollen()`, qui rend le vocabulaire serveur
(ln_manager, administrator, materialwirtschaft, qualitaetsmanagement). Les todos lnb, master, material et qm
seraient donc invisibles à leur propre Abteilung.

### Ce que disent le code et les migrations servies
1. **Le todo d'Auftrag ne vit pas dans `public.todos`.** Il vit dans `state:koordination.todos` (`app_state`) :
   - 20261125260000, en-tête : « le commandement EST un objet `todo` EXISTANT de state:koordination.todos » ;
   - `auftragDienst.js` l'écrit par `koordinationRepository.todoSpeichern` ;
   - le backend est `kv`, et `koordinationBackend()` ne rend rien d'autre ;
   - 20261109070100 le constate : « kein .from("todos") im Client ». `public.todos` n'a plus d'écrivain de
     l'app ni de lecteur client. C'est une table morte.
   La RLS de `public.todos` ne gouverne donc rien de ce que voit ou fait une Abteilung.
2. **Sur le chemin vivant, les deux juges parlent déjà le drole.**
   - Lecture : la RLS d'`app_state` (`state:koordination`) suit les droits `ansicht.todos` et voisins, que
     les 15 profils ont tous. Les droits viennent de `rollenrechte-produktion.json`.
   - Écran : « Meine Aufgaben » trie par `besitzerRolle === drole` (`todo/logic.js` `meineTodos`).
   - Écriture : la garde T1 (`koord_t1_urteil`, porte e18_01) compare `besitzerRolle` à `app_state_drole()`.
   - Droit d'écrire : `schreiben.koordination`, que les 15 profils ont aussi.
   - « Übernehmen » (`uebernahmePatch` : `besitzerId`, `status` à `in_arbeit`) ne touche ni le donneur ni le
     porteur. T1 le laisse donc passer.
3. **Même la table morte est cohérente.** `public.todos.besitzer_rolle` est l'ENUM `public.rolle`. Les valeurs
   lnb, master, material et qm n'y entrent même pas.
   - Le service d'app va dans `besitzer_kv`.
   - Le déclencheur `trg_20_todo_rolle` (20260912220000) le traduit par `rolle_aus_drole`, la seule table de
     correspondance de la maison. `rollen_von`, et donc `aktuelle_rollen()`, emploient la même.
   - La policy compare donc l'enum à l'enum.
   La staging a bien mesuré `{ln_manager}` pour un lnb. Mais un todo lnb de la table porte justement `ln_manager`.

### La table de correspondance (drole ou KOORD_ROLLEN → `rolle_aus_drole` → `aktuelle_rollen()`)
Source : 20261001120100, la dernière définition, que c14 (`rollen_von`) et perf 03.11 (`aktuelle_rollen`) appellent.

| Abteilung (drole) | rôle serveur | `todos.alle_lesen` / `uebersicht` (prod) |
|---|---|---|
| lnb | ln_manager | non |
| master | administrator | oui / oui |
| material | materialwirtschaft | non |
| qm | qualitaetsmanagement | oui / non |
| fuhrpark | fuhrpark | non |
| projektmanager | projektmanager | non |
| einsatzleiter | einsatzleiter | oui / non |
| lohn | lohn | non |
| verwaltung | verwaltung | non |
| chefin | geschaeftsfuehrung | oui / oui |
| teamleiter, statistiker, kraftstoff, unterkunft, fahrgemeinschaft | même mot | teamleiter oui / oui, les autres non |

Avec le switch c14 `rechte_nur_aktives_profil` sur AN, seul le profil actif compte. La correspondance ne change pas.

**Lecture prod non faite.** La commande `sql-mondes.mjs production` (read only) a été refusée par la
permission de la session. Les comptes de `profiles.drole` et de `droles` ne sont donc pas relus ici. Ceux du
verdict GO tiennent : 13 titulaires, et le drole de chacun correspond.

### Le choix : aucune migration (ni a, ni b, ni c)
- **(a)** `besitzer_rolle = ANY(<droles>)` compare un enum serveur à des droles. Elle n'ouvrirait rien de
  juste, sur une table que personne ne lit.
- **(b)** poser `besitzer_id` = le porteur du jour changerait le sens du todo (personne au lieu d'Abteilung).
  Elle ne corrige aucun défaut mesuré.
- **(c)** une fonction de correspondance existe déjà : c'est `rolle_aus_drole`.

La correction la plus petite et la plus sûre est donc de ne rien changer. Rien n'est rendu visible à personne.
Le fichier `20261126250000_todos_abteilung_sicht.sql` n'est pas écrit. Il n'y a donc rien à ajouter à
ETAT-CIBLE ni aux listes PGlite, et aucun rollback.

### Fait à connaître (non corrigé, hors du brief)
Le magasin `state:koordination` se lit en entier par chaque profil de bureau (`ansicht.todos`). Un compte
d'un autre rôle ne voit pas le todo à l'écran, mais il le reçoit dans le paquet réseau, comme toute tâche de
la maison depuis le 17.09. Séparer ce magasin est un chantier à part.

### Banc : `src/modules/tagesbericht/__tests__/auftrag-abteilung-sicht-pglite.test.js` (37 tests, vert)
Le monde : toutes les migrations, les droits de PRODUCTION et la porte e18_01 scharf. Les 9 Abteilungen sont
lnb, master, material, qm, fuhrpark, projektmanager, einsatzleiter, lohn et verwaltung. Pour chacune :
- **① chemin vivant**, avec le todo de `auftragTodo` dans `state:koordination` :
  - le titulaire le voit dans « Meine Aufgaben » et l'übernimmt (UPDATE accepté par T1) ;
  - kraftstoff et lohn (ou verwaltung) ne le voient pas ;
  - chefin et master le voient sous l'Abteilung (« Alle Aufgaben ») ;
- **② table** :
  - `besitzer_kv = X` donne `besitzer_rolle` = le rôle serveur, et `rollen_von(titulaire)` le contient ;
  - le titulaire le voit et le met `in_arbeit` ;
  - un autre rôle : 0 ligne ;
  - la leitung : 1 ligne.
- Le banc vérifie aussi que lnb, master, material et qm ne sont pas des valeurs de l'enum.

### Mutants (appliqués, joués, restaurés) : 4 sur 4 rouges
| mutant | rouges |
|---|---|
| M1 : le déclencheur ne traduit plus (`besitzer_rolle := null`) | 9 |
| M2 : l'hypothèse du verdict rendue vraie (policy SELECT sur `besitzer_kv`). lnb et material tombent ; master et qm voient encore par leurs droits larges | 2 |
| M3 : le todo porte le rôle serveur (« mapper drole→rolle » côté client) : `todoFehler` refuse « Unbekannte Rolle » | fichier rouge (collecte) |
| M4 : « Meine Aufgaben » sans la clause Abteilung | 9 |

## Partie 2 · réserve R1' de D5 : « Frist erneut übertragen » bornée à 14 jours

### Le choix : la fenêtre de N jours (N = 14 après le début de la tâche neuve), et non « jamais eu de règle »
- « Jamais eu de règle, archivée comprise » demande au serveur les règles archivées. `tagesbericht_frist_regeln`
  ne rend que les actives, et `FristStamm` lit la première règle de la tâche sans filtrer l'archivage. Il
  faudrait donc changer la forme d'une RPC vivante, ou en ajouter une : une migration, son inverse, les listes
  PGlite et la liste fermée `FRISTEN_RPC`. Pour une réserve mineure, sans perte de données, c'est trop.
- La fenêtre est client seule (3 fichiers, aucune migration, aucun changement serveur).
  - Le rappel s'éteint au plus tard le 15e jour après `gueltig_ab` de la tâche neuve.
  - Si la leitung retire exprès la Frist, un clic ne peut la recréer que dans ces 14 jours.
  - Après, la Frist se pose à la main dans l'éditeur, juste au-dessus.
- Limite assumée : prenons un renommage daté plus de 14 jours dans le passé, dont le second appel échoue.
  - Le bouton ne s'offre pas, mais l'échec est dit tout de suite.
  - Le message ne nomme alors plus le bouton. Il dit « Frist nicht übertragen: … », sans phrase neuve.

### Ce qui change
- `fristenRepository.js` :
  - `FRIST_NACHHOLEN_TAGE = 14` ;
  - `fristNachholenOffen(thema, heute)` : vrai si `heute ≤ gueltig_ab + 14` ;
  - `fristNachzuholen(thema, vorgaenger, regeln, heute)` exige `heute` et la fenêtre. Sans `heute`, il rend
    faux : le bouton n'apparaît jamais par défaut.
- `components/Fristen.jsx` : `FristStamm` transmet `heute`.
- `components/StammEditor.jsx` : le message d'échec du report ne nomme « Frist erneut übertragen » que dans la fenêtre.
- Clé `tagesbericht:fristen` AUS : `FristStamm` n'est pas monté, et rien ne change. Aucune chaîne neuve.

### Banc : `src/modules/tagesbericht/__tests__/fristen-nachholen.test.jsx` (14 tests, vert)
- ① passe désormais `heute` à `fristNachzuholen`. C'est le seul changement d'un test existant, et la signature l'exige.
- ⑤ R1', nouveau :
  - les bornes (01.12. + 14 = 15.12. offert, 16.12. non) ;
  - sans `heute`, jamais ;
  - le scénario R1' (seule l'ancienne règle active) : le 15.12. le bouton est là ; les 16.12., 20.01. et 01.06.,
    on a l'éditeur seul aux mêmes octets ;
  - le message d'échec : début il y a 14 jours, il nomme le bouton ; il y a 15 jours, il ne le nomme pas.

### Mutants : 4 sur 4 rouges
| mutant | rouges |
|---|---|
| P1 : fenêtre retirée | 2 |
| P2 : N = 15 | 3 |
| P3 : `heute` non transmis par FristStamm | 5 |
| P4 : le message nomme toujours le bouton | 1 |

## Bancs du module
`PGLITE_MODELL_ORT=… TZ=Europe/Berlin npx vitest run src/modules/tagesbericht src/modules/koordination --maxWorkers=1` :
**EXIT=0 : 212 fichiers verts, 3518 tests verts et 1 sauté.** Le saut est voulu : c'est le `runIf`
de l'écriture de référence du parcours.

## Rollback
- Partie 1 : rien n'a été posé ; le banc seul s'ajoute.
- Partie 2 : `git revert` du commit. C'est du client seul, sans donnée ni migration.

## Vote PAIE (P2/P6) : OUI
Aucune table ni fonction Lohn, Urlaub, Abwesenheit (RH), Zeitbefund ou Stundenzettel n'est lue ni écrite. Le
banc de la partie 1 lit `app_state` (`state:koordination`), `public.todos`, `profiles` et `rollen_von`. Le rôle
`lohn` n'y figure que comme Abteilung, une étiquette, sans aucune donnée de paie. La partie 2 ne touche que les
Fristen du Tagesbericht.
