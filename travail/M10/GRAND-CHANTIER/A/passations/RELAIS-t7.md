# RELAIS — lot A8 (t7) « réglages de fonction » — passation du 04.12.2026

Écrit par M10-A8 au moment de l'arrêt ordonné (passation). Le successeur n'a que ce fichier, le brief et le disque.
Aucun secret, aucun nom de personne, aucune donnée de paie ci-dessous.

- Worktree : `/home/user/wt/t7` (node_modules lié). Ne JAMAIS travailler dans `/home/user/josan-app` ni dans `/home/user/bus`.
- Branche : `m10/a-t7-1204`, poussée sur origin. **Commit WIP : `d2a05e18c1ee79c879224b0c81806ab97063efb2`** (« WIP passation t7 — pas fini, ne pas relire »). Arbre propre après ce commit (rien de non commité).
- Auteur des commits : `git -c user.name=M10-A8 -c user.email=m10@bus commit` ; aucun Co-Authored-By, aucun Claude-Session, aucun nom de modèle.
- Notes de travail (doublon partiel de ce fichier) : `/tmp/claude-0/s/978880248723/scratchpad/NOTES-A8.md`.

---------------------------------------------------------------------------------------------------

## (a) Sources lues, avec les lignes — et ce que je n'ai PAS lu

LU EN ENTIER (texte intégral) :
- `/home/user/bus/travail/M10/GRAND-CHANTIER/BRIEF-AGENTS.md` (tout ; relu après sa modification de 13:39 : seul le §5 « Équipe B » et une entrée de journal avaient été ajoutés, la ligne A8 est inchangée).
- `/home/user/bus/travail/M10/GRAND-CHANTIER/PROMPT-GRAND-CHANTIER-1204.md` (tout, dont les règles absolues du §1).
- `/home/user/bus/travail/M10/GRAND-CHANTIER/ETAT.md` (tout, 727 lignes à ma lecture).
- `/home/user/bus/travail/M10/GRAND-CHANTIER/CONCEPT-JUMEAU-INTEGRAL.md` (lignes 1–5017, tout ; la partie 7 est une copie du journal d'ETAT).
- `docs/ANFORDERUNGEN-WORTLAUT.md` (9 651 lignes) : grep fait sur Vertretung / Träger / Kapazität / Höchstlast / Belastung / Auslastung / jumeau / Zwilling / remplaçant / titulaire / charge max / « Was wäre » / Tagesbericht ; lues en entier les sections trouvées : l. 6352–6392 (clauses 290–291, « le jumeau numérique » des sept dimensions SMART), l. 7605–7640 (clauses 381–383, « la simulation Zwilling » du Planungsassistent), l. 6139–6145 (clause 277), l. 9641–9643 (clause 558, Zwilling de la Planung). **Constat : aucune section de ce fichier ne parle de mon sujet** (charge maximale d'une fonction, titulaire / remplaçants du réseau, règle D1) ; le « Zwilling » qui y figure est celui de la Planung / du SMART. À dire au rapport final.
- Code, dans le worktree, lu en entier :
  - `src/modules/tagesbericht/wasWaere.js` (mon fichier exclusif ; NON modifié) ;
  - `src/modules/tagesbericht/wasWaereKomplett.js` (lot T9, 535 lignes) ;
  - `src/modules/tagesbericht/traegerAm.js` (la jumelle pure de la règle D1, tout) ;
  - `src/lib/zwilling/ablaufNetz.js` : `simuliereSignal` (l. 196–323) et `ausfallWirkung` ;
  - `src/modules/tagesbericht/components/NetzCockpit.jsx` : imports (l. 25–40), styles `S` (l. 42–62), zone de montage (l. 378–388), `WasWaereKarte` (l. 436–556) ;
  - `src/modules/tagesbericht/components/EntlastungKarte.jsx` (l. 1–60), `SignalSchwelleTeil.jsx` (lignes du motif / Übernehmen) ;
  - `src/modules/tagesbericht/zwillingSignalSchwelle.js` (modèle du dépôt client) ;
  - `supabase/migrations/20261204100000_netz_signal_schwelle.sql` (lot S, 353 lignes, modèle de ma migration) et son inverse `supabase/rollback/20261204100000_netz_signal_schwelle_inverse.sql` ;
  - `supabase/migrations/20261124210000_tagesbericht_basis.sql` l. 88–96 (table `tagesbericht_funktionen` : id texte `^[a-z0-9_]{2,40}$`, name, archiviert_am) ;
  - `src/modules/tagesbericht/schalter.js` (les fonctions `tagesberichtNetzAn`, `wasWaereAn`, `wasWaereDarf`, `netzSteuerungAn`) ;
  - `src/modules/tagesbericht/ablauf.js` (`werktagePlus`), `src/lib/dates.js` (`berlinTag`, `berlinTagPlus`) ;
  - `src/modules/tagesbericht/__tests__/_was-waere-komplett-aus.js`, `_netz-cockpit-daten.js` (harnais) ;
  - `docs/schalter/zwilling-was-waere-komplett-1204.md` (fiche T9, modèle de fiche), `docs/schalter/ETAT-CIBLE.md` (ligne du lot S, l. 57), `docs/schalter/ETAT-CIBLE.json` (entrée du lot S, vers l. 2596), `supabase/baseline/manifest-abweichungen.json` (entrée `"20261204100000"`, vers l. 2481, et la fin du fichier).

PAS LU (à faire ou à savoir) :
- `src/modules/tagesbericht/logic.js`, `konstanten.js` (importés par traegerAm.js ; je me fie à leurs exports).
- Le corps SQL de `tagesbericht_traeger_am` (20261125200000) : je me suis fié à l'en-tête de traegerAm.js qui se dit sa jumelle exacte.
- `src/__tests__/audit-schirm-rendu.test.js` : NON vérifié. D'autres lots ont dû y ajouter une ligne de déclaration pour un composant neuf ; ce fichier est HORS de mon périmètre → s'il rougit pour `FunktionReglerKarte.jsx`, ne pas le modifier sans le dire : le demander dans le rapport (ou vérifier si le brief l'autorise comme « liste »).
- Les bancs i18n (s'il en existe un qui exige que chaque `tt("…")` soit dans un dictionnaire) : NON vérifié.
- Le harnais pglite `src/__tests__/m2-s-droits/_welt.js` (`weltAufbauen`, `KONTEN`) et le banc pglite du lot S (`src/modules/tagesbericht/__tests__/netz-signal-schwelle-1204-pglite.test.js`) : lus avant la compaction de mon contexte, plus en mémoire détaillée → les relire avant d'écrire mon banc pglite (c'est le modèle à copier : `als(k, sql, p)`, `imTx`).
- Le banc navigateur du lot T9 (`zwilling-was-waere-komplett-1204-browser.test.js`) : à relire comme modèle du banc Chromium.
- `scripts/db-manifest.mjs` : pas relu ; commande connue `node scripts/db-manifest.mjs vergleich` (npm `test:db:rekonstruktion`).

---------------------------------------------------------------------------------------------------

## (b) Ce que j'ai compris du lot, mes décisions et leur raison

LE LOT (ligne A8 du §3 du brief) : `| A8 | t7 | réglages de fonction : charge max/jour, titulaire/remplaçants SIMULÉS (le jumeau lit D1), UI kapazitaet de Was wäre | 200900–200990 | wasWaere.js |`. Branche `m10/a-t7-1204`, base prod + merge de `origin/m10/zw-was-waere-komplett-1204`. Plage de migrations 20261204200900–20261204200990. Exclusivité : `src/modules/tagesbericht/wasWaere.js`.
Trou T7 du concept (Steuerung, ligne « Fonction | titulaire, remplaçants, charge maximale par jour ») : chaque réglage est versionné, simulé par le jumeau avant, annulable en un clic. RAPPORT-QR §5.1 : « Le jumeau compte une fonction absente comme une fonction sans porteur. En réel, la règle D1 passe au remplaçant… Un banc pourra le montrer quand le jumeau saura lire D1. » → c'est le cœur de T7. ETAT (T9 livré @88189d7445) : « Paramètre kapazitaet sans UI, en attente de T7 ».

DÉCISIONS (et pourquoi) :
1. **« Le jumeau lit D1 » = appeler `traegerAm(funktionId, datum, welt)`** de `traegerAm.js` (jumelle exacte de `tagesbericht_traeger_am`) sur un monde simulé, au lieu du compte simplifié `besetzungPruefer` de T9 (qui ignore rang, « Kann nicht », absence de la personne, geteilt / konflikt). Raison : une règle, une fois ; aucune copie de la règle.
2. **Absence simulée = une fenêtre d'absence simulée PAR PERSONNE** (`welt.fenster`) pour la ou les Hauptpersonen de la fonction sur [von, bis]. Conséquence voulue : les AUTRES fonctions tenues par la même personne sont touchées aussi (liste « Auch betroffen »), sans jamais nommer la personne.
3. **Titulaire / remplaçant simulés** = lignes d'affectation simulées dans le monde (jamais écrites) : choix « wie eingetragen » | « keine » | « die Hauptperson von ‹Y› » (valeur `von:<funktionId>`). La personne n'est jamais nommée : on dit la fonction qu'elle tient. « von:Y » REMPLACE les lignes saisies de ce rôle pour la fonction (pas en plus) ; si Y a plusieurs Hauptpersonen, la première saisie (une phrase le dit) ; si Y n'en a pas, l'hypothèse reste vide (une phrase le dit).
4. **Sémantique d'une étape** : elle commence le premier jour ouvré à partir duquel sa fonction est PORTÉE tous les jours ouvrés de sa durée (même sémantique de chevauchement que T9, pour que la Leitung voie la même chose dans les deux cartes). Raison technique : le contrat `verfuegbar(fid, beginn, faellig) → { ab, grund?, vertreten? }` de `simuliereSignal` ne permet pas d'allonger une durée ; un couplage d'état pruefer↔dauer aurait été fragile (fausse piste, voir g).
5. **Höchstlast pro Tag** = « au plus n débuts d'étape par jour ouvré et par fonction » (la règle de `kapazitaet` de T9 ; 1–50 ; 0 = aucune limite). Abläufe en plus : l'option `kapazitaet` de `simuliereSignal` (le paramètre de T9, tel quel). Dossiers en cours : une file à moi dans `funktionRegler.js` (même règle que `platzGeber` de T9, qui n'est pas exporté). Les deux files sont SÉPARÉES (dit à l'écran : `annahme_getrennt`).
6. **L'interface de `kapazitaet` vit dans une carte NEUVE** (`FunktionReglerKarte.jsx`), pas dans les 4 scénarios de `WasWaereKarte`. Raison : `WasWaereKarte` est dans `NetzCockpit.jsx`, fichier partagé où je n'ai droit qu'à 1 import + 1 montage ; ses appels à `mehrKomplett` / `ausfallKomplett` / `ereignisKomplett` n'ont aucune couture pour passer `kapazitaet` ; `wasWaereKomplett.js` est hors de mon périmètre. → ÉCART au concept à dire au rapport, avec la proposition d'un petit correctif pour A1 / M3 (passer `kapazitaet={lastKarte(...)}` aux trois appels).
7. **`wasWaere.js` (mon exclusivité) n'est PAS modifié.** Rien n'y manquait.
8. **Réglage réel = SEULEMENT la Höchstlast**, par « Übernehmen » versionné (migration 20261204200900). Titulaire et remplaçants réels restent dans Stamm › Zuordnungen (écran existant ; les Vertretungen réelles passent aussi par le lot A4 `netz_verteilung_uebernehmen`) : la carte le dit.
9. **Aucune fonction existante du serveur n'est redéfinie** (les corps du moteur appartiennent à A5 / A14 / A1 / A3). Conséquence honnête : **la Höchstlast ne freine PAS le moteur** ; le jumeau la lit et l'affiche (« Lage heute »). `netz_funktion_last_wert(p_funktion)` est posée pour un lecteur futur. → question à la propriétaire / M3.
10. **Absences réelles, « Kann nicht », comptes inactifs : NON lus** par le Cockpit (les lire = des données de personnes en plus dans le jumeau). Dit à chaque résultat (`annahme_echt`, « nicht gelesen »), jamais deviné. → question à la propriétaire.
11. Une ligne d'affectation sans `profil_id` (les fixtures de T9 n'en ont pas) vaut une personne inconnue À ELLE (identité opaque `?:<n>`), pour que le compte de T9 reste vrai sous D1.
12. Clé : `zwilling:funktion_regler_1204` (serveur ET client, seul « an » allume), dans un FICHIER NEUF `zwillingFunktionRegler.js`. La carte exige en plus : `tagesbericht:netz`, `an.wasWaere === true` (clé `zwilling:was_waere_1203` + Leitung — c'est aussi la condition pour que `zuordnungen` arrive au Cockpit), `an.steuerung === true` (`zwilling:steuerung_1201`), `wasWaereDarf(drole)`.
13. Avant / après : « vorher » = affectations telles que saisies, aucune absence, Höchstlasten ENREGISTRÉES ; « nachher » = les hypothèses.
14. « Übernehmen » exige au serveur que la simulation soit celle DU MÊME brouillon (même fonction, même valeur dans `p_ergebnis`), sinon 55000 — plus strict que le lot S.

---------------------------------------------------------------------------------------------------

## (c) Fait : commits, fichiers, migration, clé, fiches

COMMITS sur `m10/a-t7-1204` (tous poussés) :
- `0f97a0f99a` — base prod `ecb654f141` + merge du lot T9 (`origin/m10/zw-was-waere-komplett-1204` @88189d7445), merge propre.
- `89b4a86c3c` — empreinte AUS prise sur la base `0f97a0f99a` AVANT tout changement (le cas AN y était ROUGE : preuve « rouge avant »).
- `d2a05e18c1ee79c879224b0c81806ab97063efb2` — **WIP passation** : tout ce qui suit.

FICHIERS NEUFS (dans le WIP) :
- `src/modules/tagesbericht/zwillingFunktionRegler.js` — clé `FUNKTION_REGLER_SCHALTER = "zwilling:funktion_regler_1204"`, `funktionReglerAn()`, `funktionReglerHier(an, drole)`, `funktionLastRepository` { `lesen()`, `anwenden({ entwurf, grund, stand, ergebnis })`, `zurueck({ version, grund })` }, `_bancFunktionReglerClientSetzen(c)`, `FUNKTION_REGLER_DEMO_TEXT`. Import dynamique de `../../supabase.js` (comme le lot S, pas de chunk neuf attendu).
- `src/modules/tagesbericht/funktionRegler.js` — pur. Exports : `FREGLER_MAX_LAST` (50), `FREGLER_KALENDER_TAGE` (10), `FREGLER_HORIZONT` (400), `BESETZUNG_WIE` / `_KEINE` / `_VON`, `FREGLER_TEXT`, `lastKarte(antwort)`, `lastStand(antwort, fid)`, `lastEingabe(v)`, `besetzungWahl(v)`, `d1Welt({ zuordnungen, funktionen, annahme })`, `d1Pruefer(d1)` → { gelesen, pruefer, am }, `traegerTage(fid, tage, juge)`, `funktionSimulation({...})`, `lageHeute({ laufend, funktionId, lastAntwort })`, `versionZeile(v, funktionen)`.
  `funktionSimulation` rend { gueltig, satz, listen [{ art: traeger | laufend | mehr | blockiert | auch | annahmen, titel, zeilen [{ text }] }], nichtGelesen, zahlen, entwurf, ergebnis, stand, von?, bis? } ; `entwurf` = `{ art: "funktion_last", funktion, wert }` et `ergebnis` (résumé fermé, 17 clés + 2 si « mehr ») seulement si la valeur change ET que la valeur enregistrée a été lue ; sinon null.
- `src/modules/tagesbericht/components/FunktionReglerKarte.jsx` — carte « 👥 Funktion einstellen », racine `<div data-cockpit="funktion-regler">`. Repliée : titre, phrase, bouton « Öffnen » (0 lecture, 0 calcul). À la première ouverture : 1 lecture `repo.lesen()`. « Durchspielen » : 0 appel, sauf le verlauf (`steuerungRepo.verlauf(28)`) lu UNE fois au premier clic. « Übernehmen » : 1 écriture + 1 relecture. « Verwerfen » : 0 appel. « Zurücksetzen » (sur une version `gilt === true`) : 1 écriture + 1 relecture. Marques : `data-fregler-geste` (oeffnen | rechnen | uebernehmen | verwerfen | zurueck), `data-fregler-feld` (funktion | last | haupt | vertretung | ausfall | ab | tage | ablauf | anzahl), `data-fregler-form`, `-offen`, `-liest`, `-lage`, `-ergebnis`, `-satz`, `-teil`, `-weitere`, `-nicht-gelesen`, `-uebernahme`, `-keine-uebernahme`, `-grund`, `-meldung` (ok | fehler), `-fehler`, `-versionen`, `-version`, `-leer`. Prop de banc : `repo`.
- `supabase/migrations/20261204200900_netz_funktion_last.sql` — tables `netz_funktion_last` (funktion_id pk, max_pro_tag 0–50, version, geaendert_am) et `netz_funktion_last_versionen` (version pk, art anwenden | zurueck, funktion_id, alt, neu, zurueck_auf, ergebnis, grund 3–300, geaendert_am, geaendert_von) ; RLS sans policy, tout révoqué, service_role seul ; classe `system` dans `tabellen_klassen` ; index `netz_funktion_last_versionen_funktion`. Fonctions NEUVES (SECURITY DEFINER, `search_path ''