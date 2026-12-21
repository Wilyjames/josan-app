# ADAPT-JUMEAU-2 (16.12.2026) — rapport

Branche `reprise/adapt-jumeau-2-1216`. Base : `origin/reprise/pose-1216-d` (dc0d65c4c8), fusionnée en avance rapide. Elle contient déjà
`reprise/adapt-jumeau-1216` (lots 1–3b). Choix : la consigne écrite disait `pose-1216-c`, puis @parent a précisé que `pose-1216-d` est la base
de la prochaine pose et que `pose-1216-c` est une ancienne branche de test. J'ai fusionné `pose-1216-d`.
Clé unique : **`concept:jumeau_ablaeufe_1216`, livrée AUS**. Les signaux SIGNALE restent sous `concept:signale_v2_1216`, et il faut les deux clés pour les voir.
Je n'ai lu aucun fichier de paie ni aucune donnée de paie. Je n'ai rien écrit en staging ni en prod.

## Lot 4 — « Das Netz »
- **Porte** (`katalogTor.js · jumeauNetzErgaenzen`). Clé AUS : les sources reçues, le même objet. Clé AN : les Abläufe du catalogue tiré du code s'ajoutent au réseau, dans la forme du serveur.
  Ils ne s'ajoutent que si la source `ablaeufe` a été lue : une source `null` reste « nicht gelesen ». Ils ne s'ajoutent que pour un id que le serveur ne sert pas.
  Aujourd'hui, l'ancien et le nouveau catalogue n'ont aucun id en commun.
- **Porteur = profil** : `funktion_id` vaut « profil:<profil> ». On n'invente ni fonction ni personne. Les pas de paie n'entrent pas dans le réseau.
  Un pas sans Frist compte 0 jour dans la simulation, et `frist_gemessen: false` le signale : un écran doit écrire « nicht gemessen », jamais 0.
- **AN + SIGNALE** : chaque signal donne une règle, portée par le 1er profil adressé, Lohn exclu. Un signal adressé au pas 1 d'un Ablauf donne en plus le lien
  « startet » vers cet Ablauf. P5 est inchangé : le lien propose l'Ablauf, il ne le démarre pas.
- **Branchement** : `ablaufNetz.js · netzBauen` enveloppe le noyau. Choix : le noyau `netzBasis.js` reste sans import, comme l'exige le banc du noyau (`netz-lauf` ⑥),
  et le moteur `verdrahtungKern.js`, côté serveur, garde le réseau d'hier.
  Tous les lecteurs de l'app passent par `ablaufNetz.js` : Was wäre, Was wäre komplett, Funktion einstellen, Verteilung übernehmen. Ils suivent donc la clé.
- `netzPruefen` : un porteur « profil: » n'est pas une fonction inconnue. Une règle SIGNALE n'est pas « ohne Aufgabe », puisque son pas est sa tâche. Ces gardes ne jouent que sur des entrées « profil: », qui n'existent que clé AN.
- **Banc ⑨–⑫** (`src/lib/zwilling/__tests__/jumeau-netz-1216.test.js`). Monde de test : les 48 modèles serveur générés. Le banc vérifie :
  - AUS : même objet, `netzBauen` identique à l'octet ;
  - ancien id ⇒ même Ablauf, mêmes befunde, même simulation de chaque signal (avec et sans panne), même `ausfallWirkung` pour chaque fonction, même chaîne exécutante. Vérifié en AN et en AN+SIGNALE ;
  - AN : les nouveaux Abläufe entrent, portés par des profils, sans paie ;
  - AN+SIGNALE : un nouveau signal démarre son Ablauf.
- Bancs voisins (86 fichiers qui touchent le Netz, Was wäre, la Verteilung ou la porte) : 1071 tests verts en TZ=UTC et en Europe/Berlin.
  5 rouges sont **préexistants** : ils sont aussi rouges sur la base sans mes changements (worktree). Ce sont `diagnose-register-projektion-lecteurs` ②, `zwilling-funktion-regler-1204-aus` ×2 et `zwilling-was-waere-komplett-1204-aus` ×2 (empreintes md5).

## Lot 5 — « Was wäre » (simulation, reglerSimulation, traegerUrteil)
- La simulation de Was wäre (« Ein Ereignis », « Jemand fällt aus », « Mehr Arbeit », Komplett) construit son réseau par `ablaufNetz.netzBauen`.
  Elle suit donc le lot 4 : clé AN, les nouveaux Abläufe et les nouveaux signaux entrent ; un ancien id donne le même résultat (banc ⑩).
- **La borne nr ≤ 8** : `katalogTor.nrMax(ablauf)` vaut 8 pour un ancien id, en AN comme en AUS. Clé AN, un Ablauf du catalogue va jusqu'à 40,
  et le plus long en a 30. La borne est branchée dans :
  - `traegerUrteil` (zwillingLernenKomplett) ;
  - `schrittSteuerung` (ordnung) ;
  - `eskalationKette` ;
  - `reglerSimulation` (relais du moteur).
- Choix : `reglerSimulation.js` reste sans import, comme l'exige son banc de contrat (« aucune horloge, aucun import »).
  Il lit la borne dans le Verlauf (`verlauf.nr_max`, comme `schwellen` ou `geld_stufe1`). Le seul chargeur du Verlauf, `steuerungRepository.verlauf`,
  l'ajoute par `katalogTor.jumeauVerlauf` clé AN. Clé AUS : la même promesse qu'hier. Champ absent : 8.
- **Banc ⑬–⑭** :
  - `rejoue` sur le Verlauf de banc, à l'octet, AUS contre AN+SIGNALE ;
  - `traegerUrteil`, `schrittAenderung` et `ketteAenderung` pour chaque ancien Ablauf, avec nr de 0 à 10 : identiques en AN et en AUS ;
  - un Ablauf du catalogue au-delà de 8 pas : refusé en AUS, comme hier, et jugé en AN ;
  - `jumeauVerlauf` : en AUS, le même objet.

## Lot 6 — App Mitarbeiter
- Le tiroir « Mein Zwilling » de l'App MA, dans ses deux rendus (d'hier et Premium). Clé AN, il ajoute « In der App erledigst du » : les 168 pas du profil
  « mitarbeiter », groupés par Ablauf (nom, titres des pas, nombre). Avec la clé SIGNALE en plus, il ajoute « Darüber wirst du benachrichtigt » (nom, moment).
  Ancres : `zwilling.ma-tiroir.app-schritte` et `zwilling.ma-tiroir.signale`.
- Choix : le catalogue (860 Ko) n'est chargé **qu'à la demande et clé AN** (`import()` de `maJumeau.js`). L'App MA d'hier ne charge rien de plus,
  et la clé est lue sans la porte (`MA_JUMEAU_SCHALTER`, que le banc compare à la porte).
  « Dein Stand » (`ma:zwilling_einfach_1213`) reste tel quel : il interdit les mots de bureau (« Ablauf », « Profil »…), et ce choix est noté.
- **Banc ⑱–⑲** :
  - AUS : les deux tiroirs identiques au caractère près, avec et sans la clé ;
  - AN : les pas « mitarbeiter » exactement, rien d'un autre profil, les signaux seulement sous les deux clés ;
  - le rendu : allemand, sans <select>, sans px, sans mot de paie.
  Avec les 5 bancs voisins (raccord7, D1 premium, Dein Stand, hotfix lesbar) : 100/100 verts en UTC et en Berlin.

## Lot serveur — migrations écrites, NON appliquées (à appliquer dans l'ordre, staging puis prod)
1. `20261216400000_jumeau_katalog_1216.sql` (générée par `node scripts/adapt-jumeau-1216/katalog-sql.mjs`, `--check` pour la vérifier).
   - La table `jumeau_katalog_1216` reçoit 943 pas hors paie, sans aucun pas « lohn ». Elle est sous RLS et lisible par service_role seulement.
   - Les lecteurs : `jumeau_ablaeufe_an()`, `jumeau_nr_max(ablauf)`, `jumeau_katalog_profile(ablauf)`, `jumeau_schritt_profil(ablauf, nr)`.
   - Clé AUS : 8 et null, la réponse d'hier.
2. `20261216400100_jumeau_nr_grenze.sql` : la borne nr du serveur suit `jumeau_nr_max`. Elle est le miroir de `nrMax` dans 7 fonctions :
   - le relais du moteur : `netz_motor_ausfuehren`, `netz_motor_ticken` ;
   - `netz_reglage_anwenden`, `netz_eskalation_anwenden`, `netz_schritt_steuerung_ende` ;
   - `tagesbericht_ablauf_weitergabe_eintragen`, `zwilling_darf_schliessen`.
   Les 5 tables du moteur acceptent nr de 1 à 40.
3. `20261216400200_jumeau_meine_ablaeufe.sql` : `zwilling_meine_ablaeufe` (Mein Zwilling, pas adressés par le catalogue). Clé AN, un dossier d'un Ablauf du catalogue
   va au profil qui porte CE pas ; jedes et lohn ne vont à personne. Un ancien id garde sa lecture d'hier.
- Choix de méthode : 400100 et 400200 ne recopient pas les corps des fonctions. Elles partent de la définition **en vigueur** (`pg_get_functiondef`)
  et y font des remplacements exacts, dont chaque motif doit être trouvé exactement une fois, faute de quoi elles s'arrêtent sans rien écrire.
  Rejouées, elles ne font rien. Staging et prod gardent ainsi tout ce qui a été posé depuis.
- Choix : `tagesbericht_ablauf_schreiben` et la table `tagesbericht_ablaeufe` restent à 8 pas. Un modèle écrit à l'écran reste à 8 pas au plus,
  donc un ancien id ne dépasse jamais 8 : c'est la garantie de l'absence de perte.
- **Inverses**, à jouer dans cet ordre : `supabase/rollback/20261216400200…`, puis `…400100…`, puis `…400000…_inverse.sql`.
- **Constat (non corrigé)** : 8 ids du catalogue tiré du code dépassent 40 caractères, la limite de `^[a-z0-9_]{2,40}$` des tables du moteur.
  Ces 8 Abläufe ne pourront pas tourner dans le moteur serveur tant que leur id n'est pas raccourci (session ABL) ou la règle élargie.
- **Reste pour un lot suivant** : il reste 34 fonctions serveur qui filtrent encore leurs pas par `'^[1-8]$'` ou `folge_[1-8]`, sur des données existantes.
  Elles sont inchangées et sans perte, mais elles ignoreront un pas 9+ d'un Ablauf du catalogue :
  autopilot_mz_ergaenzen, frist_eine_1216_ins_modell, n3_engpass_traeger, netz_cockpit_teil, netz_dossier_stand, netz_eskalation_ketten, netz_eskalation_lesen, netz_eskalation_schutz, netz_frist_mindest_aufgabe_roh, netz_geld_stufe1_verlauf, netz_leitstand, netz_motor_dossiers, netz_motor_einstellungen_setzen, netz_motor_fakt_da, netz_motor_schutz_element, netz_paie_schritt_klassen, netz_schritt_ende_ketten, netz_schritt_steuerung_kern, netz_schritt_steuerung_lage, netz_stufe3_grund, netz_stufe3_vorschlag_plan, netz_verantwortung_erlaubt, netz_zwilling_verlauf_roh, tagesbericht_mein_zwilling_lesen, tagesbericht_mein_zwilling_profil_schritte, tagesbericht_netz_lage, zwilling_ablauf_kontrolle, zwilling_frist_setzen, zwilling_frist_wert, zwilling_hp_schritt_empfaenger, zwilling_mein_zwilling_profil_lesen, zwilling_netz_spiegeln, zwilling_schritt_aufgaben, zwilling_szenario_rechnen.
- Bancs du lot 5 après le correctif (`verlauf.nr_max`, `reglerSimulation.js` sans import) : 72 fichiers voisins, 803 tests verts en TZ=UTC.
  Le seul rouge est **préexistant** : `diagnose-register-projektion-lecteurs` ②. Le passage en Europe/Berlin a été lancé avec le même jeu, mais son résultat n'est pas encore relevé.

## Où j'en suis (PAUSE demandée par @parent, 16.12 — priorité à la dissection D2/D4/D5)
- **Fait et poussé** :
  - lot 4 (Netz) ;
  - lot 5 (Was wäre / borne nr, côté client) ;
  - lot 6 (App MA) ;
  - les trois migrations serveur écrites avec leurs inverses ;
  - la fiche de la clé complétée. Les deux scripts ont été relancés (`zwilling-fichen-index`, `messung-schalter-manifest`) et n'ont changé aucun fichier généré.
- **Pas encore fait** :
  - le banc pglite `src/lib/zwilling/__tests__/jumeau-server-1216-pglite.test.js` est écrit mais **pas encore exécuté**. Les migrations 400000/400100/400200
    ne sont donc **pas prouvées** sur une base : à lancer avant toute application, en staging d'abord ;
  - le build (≤ 140 assets) n'a pas été remesuré après le lot 6. Le `import()` de `maJumeau.js` peut ajouter un asset (139 → 140 ?) ;
  - les 34 filtres serveur `[1-8]` (liste ci-dessus).
- **Reprise** : relancer `node scripts/adapt-jumeau-1216/katalog-sql.mjs` sur le catalogue complet (D2, D4, D5), puis `entsprechung.mjs`, puis le banc pglite et le build.
