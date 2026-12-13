# Contre-audit HF4 · « Audit A · Mission Z1 » (tableau final, lignes 173 à 217) — 13.12.2026

Base : fusion `095a96c556` (+ branche `z1/hotfix-digzw-1213`). Autorité : `AUFTRAG-Z1-1213.md` (§3, §4 étapes 1 à 8). Écart de départ :
`docs/z1-audits/konzept-A-1213.md` l. 335-385 (audit A, « écart précis »). Tableau : `z1/c-reste-1213:docs/z1-rapports/TABLEAU-FINAL-CONCEPT-1213.md`.

**Preuve exécutée** : les 30 fichiers de bancs cités par le tableau pour ces lignes (modul-verhalten, schliessen-katalog, ausfall,
katalog-ueberall, alle-sinne, hotfix-kette, leitstand-voll, raccord7, raccord-36, voll-handeln, wissen-*, alt-rueckbau,
profil-regelkreis-fremd, concept-reste-*, stundenkette-*) : **344/344 en UTC, 344/344 en Europe/Berlin**. Un banc vert ne prouve que ce
qu'il affirme : chaque ligne ci-dessous dit QUEL cas de banc porte l'exigence, ou ce qu'aucun banc ne porte (lecture du code, fichier:ligne).

Statuts : **OK** · **PARTIEL** (manque nommé) · **MANQUE** (cause) · **RESTE** (règle de méthode / staging-prod). Bilan : 21 OK, 17 PARTIEL,
**3 MANQUE** (181, 182, 184), 4 RESTE confirmés. Deux lignes du tableau portent la **mauvaise clé** (205, 206).

| # | ligne | preuve | statut |
|---|---|---|---|
| 173 | M2 Lesebestätigung avant tout code | règle de méthode | RESTE (confirmé) |
| 174 | M3 ne pas inventer une fonction | `etape5/gesten.js:19,93` + `verhalten/register.js:41-44` : toute phrase non codée porte « geplant » (`ZwillingModulBand.jsx:136`) ; `modul-band-1213` › « chaque écran à bande : « geplant » sauf si… », `modul-verhalten-1213` › « clé éteinte : « geplant »… » | OK (clé réelle : `zwilling:modul_band_1213`) |
| 175 | M3 destinataires = profils | `etape5/impakt.js:20,23,75` (DROLE_LABEL) | OK |
| 176 | M3 ligne eig = true non modifiable | `20261213110500_zwilling_ausfall.sql:164,167-168` (herkunft inhaberin et appelant ≠ chefin → 42501) ; `ausfall-1213-pglite` › « une ligne « inhaberin » : Administrator 42501… » | OK (à la pose, sans clé) |
| 177 | M3 paie non lue | migrations 1213 : aucune table de paie ; `katalog-ueberall-1213-pglite` › « seuls konto, von, bis sortent… » | OK |
| 178 | M3 pas de « fait » non vérifié | `docs/zwilling/MODULE-ETAPE5-1213.md` tenu par `satzStand` ; `modul-band-1213` › « la liste … ne marque « fait » aucune phrase non codée » | OK |
| 179 | M4 fiche par clé | `docs/schalter/zwilling-alt-rueckbau-1213.md` présente | OK |
| 180 | M4.1 table catalogue, RLS | `20261213030000` ; `katalog-verteilung-1213-pglite` (lecture directe 42501) | OK |
| 181 | M4.1 UNE fonction de distribution serveur, avec Vertretung — **CORRIGÉ** sous `zwilling:eine_verteilung_1213` (voir § suite) | `zwilling_verteilung` (030000:225, 121300:203) n'est appelée par **aucun** écran (seule mention dans src : un commentaire, `ueberall.js:12`) ; fix3 a posé une 2e règle serveur (`zwilling_glocke_ziele`) ; le banc `katalog-ueberall-1213-pglite` compare la même RÈGLE, pas la même FONCTION | **MANQUE** — écart d'audit A inchangé |
| 182 | M4.1 les 4 mécanismes lisent cette fonction — **CORRIGÉ en partie** sous `zwilling:eine_verteilung_1213` : 3/4 (moteur du Netz : limite nommée) | Kompass/bande : profils bruts de `zwilling_katalog_stand`, Vertretung refaite en JS (`stand.js:71-90`) ; Meine Schritte : `zwilling_meine_ablaeufe` (règle à part, 121300:249) ; moteur du Netz : ne lit pas le catalogue | **MANQUE** — règle encore refaite en JS ; aucun lecteur de `zwilling_verteilung` |
| 183 | M4.1 rattachement + rapport de couverture | `KATALOG-ABDECKUNG-1213.md:5-18` (46/46, 53/53, 2 incertains) | PARTIEL — signaux et les 132 ancres Glocke (fix3) non comptés |
| 184 | M4.1 fin du masquage : l'étape d'argent à son titulaire — **OK, prouvé** (mécanisme de 030000, banc neuf ; voir § suite) | `tagesbericht_mein_zwilling_lesen` : dernière définition `20261208021500`, **aucune migration 1213 ne la touche** ; exclut toujours paie/geld (l. 109-110, 272-273) ; 121300:418 « paie et geld : jamais par le catalogue » ; aucun banc | **MANQUE** — écart d'audit A inchangé |
| 185 | M4.1 écran de réglage (Vorschlag, effet immédiat) | marque `VerteilungRegler.jsx:33,306,418` ; `katalog-verteilung-1213-schirm` › « … >Vorschlag< … » ; effet immédiat sur le poste qui règle (`laden.js:33-37`) | PARTIEL — les autres postes relisent en ≤ 5 min (`laden.js:12,47`), aucun abonnement |
| 186 | M4.1 « Alles erledigt » vrai | `NetzCockpit.jsx:388` → `NetzLeerWahr` (`conceptReste/wahrheit.js:8-13`) ; `concept-reste-1213-schirm` › « rien n'attend mais un problème : plus de « Alles erledigt » » | OK sous `zwilling:concept_reste_1213` |
| 187 | M4.1 vérification staging puis prod | local : `concept-reste-1213-rest` R9 | RESTE (confirmé : staging/prod à Z1) |
| 188 | M4.2 une seule file serveur | `entscheidungen.js:1369-1380` : la file locale est encore calculée puis mêlée à la file serveur (`zustandMischen`) ; Mein Zwilling et Netz-Cockpit lisent leurs sources | PARTIEL — le navigateur calcule toujours sa file |
| 189 | M4.2 journal relié aux objets | véhicule, position LV : `conceptReste/objekte.js:15-27` ; ids déterministes (050000:217) ; sonne une fois (PK `zwilling_fakt_klingel`) ; `concept-reste-1213-rest` R7, `ein-zustand-1213-pglite` | PARTIEL — logement jamais rempli (`assistenten.js:214` objekt_art « baustelle », matériel null l. 231) |
| 190 | M4.2 10 assistants publient | 9/10 branchés (LnPruefPanel:75, LnPostfach:235, LeitstandAnfragen:639, FahrgemeinschaftBereich:121, UnterkunftWaechter:256, MaterialWaechter:22, WirtschaftCockpit:82, StellungnahmeBereich:658, SchichtProjektierung:222) ; `alle-sinne-1213` ② | PARTIEL — Lohn-Prüfassistent : `lohnPruefKonstate` (assistenten.js:298) **sans appelant** ; aucun banc ne tient les 9 points de montage |
| 191 | M4.2 chaînes ch. 13 | Planänderung : `planAenderung.js:15-26`, `PlanSendenKnopf.jsx:153` ; `ausfall-1213` ③ | OK (Krank/Unfall hors portée santé) |
| 192 | M4.3 chaîne 7 maillons par projet et semaine | `leitstand/kette.js:99-161` (maillon 1 LV geschätzt, 6 Freigabe, 7 Abrufe, par projet ; une semaine) ; `leitstand-voll-1213` › « maillon 1 = LV anteilig… sans double compte » | OK **sous `zwilling:leitstand_voll_1213`** — sous les clés HF1 citées, 1/6/7 restent du plan et deux semaines s'additionnent |
| 193 | M4.3 8 conditions en heures | 4 semaines à venir : `wahrheit.js:262-292` ; `stundenkette-1213` › « correctif 13.12 (audit A) … » | PARTIEL — « System » sans règle (`stundenKette.js:49`) |
| 194 | M4.3 Ist jamais saisi, geschätzt, fraîcheur | `kette.js:153`, `premium.js:117-138`, `frische.js:41-50` ; `concept-reste-1213-schirm` ④, `stundenkette-1213` « fraîcheur… » | OK |
| 195 | M4.3 Soll des 6 sources, un geste | geste : `Leitstand.jsx:254-261` ; `sollJeGliederVoll` appelé sans `vertrag` ni `fristen` (`Leitstand.jsx:136`, `ProfilZieleVoll.jsx:184`, `ReglerVoll.jsx:126`) | PARTIEL — sources LV et Fristen jamais fournies |
| 196 | M4.3 goulot, somme sans double compte | `stundenkette-1213` › « PREUVE : 600 tirages… » | OK |
| 197 | M4.3 Leitstand : la chaîne en tête | `Lage.jsx:432` | OK |
| 198 | M4.4 boucle par profil | leviers `katalog_id`, heures du plan sinon 8 h marquées, Soll descendu (`kette.js:298`) ; `leitstand-voll-1213` (3 cas) | PARTIEL — objectifs des profils de condition = seuils fixes ch. 11 (`ziele.js:28`) |
| 199 | M4.4 Mein Zwilling + Lage = un accueil | `Lage.jsx:436` ZwillingAccueil ; 3 actions par heures (`ziele.js:290-292`) ; `raccord7-1213` ② | OK sous `zwilling:raccord_7_1213` |
| 200 | M4.4 valeurs de départ tant que rien | Leitung → historique → départ (`sollAbleiten`) ; `zwilling_frist` l'emporte (`ziele.js:115-128`) ; `leitstand-voll-1213` › « historique → parts… », « jours ouvrés et seuils » | OK sous clés |
| 201 | M4.5 six gestes partout | bande, tri, Warum, fil : partout (`etape5/gesten.js:16-70`) ; aperçu d'impact : ~6 formulaires ; « Was wäre wenn? » : 10 écrans sur ~73 | PARTIEL |
| 202 | M4.5 liste module/fait/vérifié | liste honnête (écart d'audit A fermé) ; 3 comportements codés, 57 « geplant » | PARTIEL — le ch. 6 reste à coder |
| 203 | M4.5 raccordements 3, 6, 7 | `r36/klassement.js:1-15` (logement/matériel/LV affichés, « ne change pas le rang ») ; LehrenNebenan dans Ketten et Machbarkeit ; Radar dans la Lage ; `raccord-36-1213` | PARTIEL — le Planungsassistent ne lit pas l'Erfahrung ; logement/matériel/LV hors classement |
| 204 | M4.5 IA à sa place | `assistent/kiFluss.js:5-13` | OK |
| 205 | M4.6 couverture 4 sem., LV, expirations | `etape6/components/Vorausblick.jsx:61-97` ; `alle-sinne-1213` ⑤ | OK — **clé réelle `zwilling:alle_sinne_1213`** (+ `ablauf_kontrolle_1213`), pas celle du tableau |
| 206 | M4.6 inhabituel sinon le dire | `Vorausblick.jsx:81,209-219` ; `alle-sinne-1213` › « … zu wenig Verlauf » | OK (une seule série) — **clé réelle `zwilling:alle_sinne_1213`**, pas `leitstand_voll` |
| 207 | M4.6 Ablauf contre modèle | `20261213120000_zwilling_alle_sinne.sql` (Netz et Ketten) ; `alle-sinne-1213-pglite` ⑤ | OK |
| 208 | M4.6 Warum au premier événement | `warum.js:72-90` dans la bande et le drill premium ; `concept-reste-1213` | PARTIEL — JosanBand, Herkunft, MaterialVorschlaege : texte statique |
| 209 | M4.7 page Regler complète | `ReglerVoll.jsx:36-44,121-154` ; banc : onglets seulement | PARTIEL — effets croisés codés en dur, pas d'effet rejoué sur 4 semaines, contenu Glieder sans banc |
| 210 | M4.7 Fristen : 3 portées, effet | `fristenWirken.js:56-63` ; lecteurs `ablauf.js:361`, `entscheidungen.js:1120` **sans projekt ni profil** | PARTIEL — seule la portée firma agit ; relance/veraltet sans lecteur |
| 211 | M4.7 un simulateur commun, entraînement | `leitstand/simulator.js:14-16` ; training refusé au serveur (090000:635) ; `voll-handeln-1213` | PARTIEL — ErsatzSimulation, Machbarkeit, « Einstellung testen » restent à part |
| 212 | M4.7 échelle d'autonomie | `zwilling_regler.sql:55,229-497` ; `leitstand-voll-1213-pglite` ⑤ | OK |
| 213 | M4.7 paramétrage sur une page | `etape7/ReglerSeite.jsx:177,478` ; `concept-reste-1213-pglite` ⑤ | PARTIEL — titulaire et objectifs en lecture seule ; Vertretung sur un autre écran |
| 214 | M4.8 retrait après une semaine | règle de méthode | RESTE (confirmé) |
| 215 | M4.8 retrait des 4 mécanismes | Kompass, bande, Meine Schritte, Glocke au catalogue seul ; `alt-rueckbau-1213`, `alt-rueckbau-karten-1213` | PARTIEL — moteur des Abläufe additif (`ablaufRepository.js:159-163`) ; cartes Netz restantes |
| 216 | M5 écarts dans le fichier d'état | `coord/bus-1111:travail/Z1/STATUT-LIVE.md` | OK |
| 217 | M6 compte rendu par étape | règle de méthode | RESTE (confirmé) |

## Les MANQUE, codés ensuite sous clé (section suivante, mise à jour au fil des commits)

- **181 + 182** (un seul chantier) : la règle par ligne de `zwilling_verteilung` devient l'aide serveur unique, lue par `zwilling_katalog_stand`
  (Kompass et bande), `zwilling_meine_ablaeufe` (Meine Schritte) et `zwilling_glocke_ziele` ; `stand.js` cesse de refaire la Vertretung en JS ;
  banc PGlite : sortie identique à `zwilling_verteilung` ligne par ligne — clé `zwilling:katalog_ueberall_1213`.
- **184** : migration additive qui redéfinit `tagesbericht_mein_zwilling_lesen` sous clé : une étape `geld` dont le catalogue nomme le profil du
  lecteur (ou qu'il couvre en Vertretung) lui arrive — titre et Frist, jamais un montant ; `paie` reste exclue ; banc PGlite titulaire / non-titulaire.

## Pour C (reprise sans refaire)

Les PARTIEL ci-dessus portent chacun leur manque nommé ; les plus petits correctifs proposés : 185 (abonnement ou relecture sur `geaendert_am`),
189 (`objekt_art:"unterkunft"`), 190 (appelant de `lohnPruefKonstate` hors `src/modules/lohn/**` — sinon accord de la propriétaire), 193 (règles
« System » depuis `client_fehler`), 195 (`vertrag`/`fristen` passés à `sollJeGliederVoll`), 210 (`{projekt, profil}` aux deux lecteurs),
213 (setters titulaire/objectif sur l'Übersicht). Les objectifs de mesure sans source vont à la session MESURE.

## Suite : les MANQUE traités (HF4, 13.12)

- **184 — OK, prouvé (aucun code neuf nécessaire)** : le mécanisme existe depuis `20261213030000` (`zwilling_meine_ablaeufe`, l. 374
  « les étapes paie / geld NE SONT PLUS MASQUÉES à leur titulaire : titre, nom de l'Ablauf, Frist ») ; audit A et le premier passage l'ont
  manqué (ils regardaient `tagesbericht_mein_zwilling_lesen`, le chemin d'hier). Banc neuf
  `src/modules/zwillingRegler/__tests__/katalog-geld-titulaire-1213-pglite.test.js` (clé `zwilling:katalog_verteilung_1213`) :
  Eingangsrechnung et Tankbeleg (classés `geld`) arrivent à la Verwaltung / au Kraftstoff, titre, n°, Frist et rien d'autre ; un profil
  hors ligne : rien ; avec `fix:nur_hauptprofil_1213` : le Träger résolu ; tables lohn* à l'octet avant/après, corps sans paie ; clé AUS
  55000 — **5/5 UTC, 5/5 Berlin**. ⚠ À trancher par Z1 : le même mécanisme livre AUSSI les étapes `paie` (titre seul) à leur titulaire
  (ex. `abwesenheit_ersatz`, déjà dans `katalog-verteilung-1213-pglite` ⑦) — c'est la décision de 030000, pas un changement HF4.
- **181 / 182 — CORRIGÉ sous `zwilling:eine_verteilung_1213`** (migration `20261213690000`, fiche `docs/schalter/zwilling-eine-verteilung-1213.md`) :
  `zwilling_katalog_stand()` livre `meine` = `zwilling_verteil_profile(moi)` (la règle unique, Träger résolu) ; `stand.js` (Kompass et
  bande) la LIT au lieu de refaire les profils de réception avec le seul profil de session. Meine Schritte et les cloches la lisaient
  déjà au serveur. Clé AUS : sortie à l'octet (prouvé contre le corps de 030000) ; garde HF2 respectée (ni droles, ni .drole, ni
  hauptprofil ; appel par EXECUTE pour qu'un monde sans 121300 garde le plan d'hier). Bancs `eine-verteilung-1213-pglite` 5/5 et
  `eine-verteilung-1213` 3/3, UTC et Berlin ; `hotfix-profil-1213-pglite` (HF2) et `katalog-verteilung-1213-pglite` verts ;
  zwillingRegler + zwillingZustand + 45 gardes statiques de migrations : verts UTC = Berlin.
  **Limite nommée (182 reste PARTIEL pour 1 mécanisme sur 4)** : le moteur des Abläufe du Netz distribue par Funktion et ne lit pas
  le catalogue ; seul l'affichage de Meine Schritte le filtre (étape 8). Le brancher touche au moteur du Netz (N1 dessus).

## Suite : les 17 PARTIEL (HF4, 13.12 — un sha par chantier, bancs UTC = Berlin)

| # | état | sha | clé | preuve |
|---|---|---|---|---|
| 181 (suite) | CORRIGÉ jusqu'au bout | `4ecfb922a7` | `zwilling:eine_verteilung_1213` | `laden.js` ne recopiait pas `meine` dans l'état : la règle n'atteignait jamais `stand.js`. Banc `eine-verteilung-1213` ③ (chemin réel `verteilungLesen`). |
| 184 (suite) | OK + condition Z1 | `4ecfb922a7` | `zwilling:katalog_verteilung_1213` | `katalog-geld-titulaire-1213-pglite` ⑥ : étape `paie` → titre seul, ni montant ni personne, tables lohn* à l'octet ; 6/6 UTC, 6/6 Berlin. |
| 183 | FAIT | `690a3192bc` | — (rapport) | `scripts/zwilling/katalog-abdeckung-voll.mjs` ; section « Couverture complète » de `KATALOG-ABDECKUNG-1213.md` : cloches 133/133 (1 non sûre, 18 paie/absence/santé, 31 destinataire de l'acte), événements 7/7, signaux du Netz 5/6 (`plan:baustelle_abgeschlossen` = événement `baustellenende`, nommé), 262 lignes rattachées. Banc `katalog-abdeckung-voll-1213` : le rapport = le calcul. |
| 189 | FAIT sous clé | `480a85dfb8` | `zwilling:objekt_unterkunft_1213` | Leerstand → `objekt_art « unterkunft »`, référence hachée, sans montant ; banc `objekt-unterkunft-1213` 4/4. Limite : le matériel n'est pas un objet du concept (ch. 7) ni du serveur — non inventé. |
| 190 | FAIT (banc) · limite nommée | `f59247c870` | — | `assistenten-montage-1213` tient les 10 points de montage ; Lohn-Prüfassistent prêt mais sans appelant : l'écran est dans `src/modules/lohn/**` (intouchable) → RESTE pour la propriétaire. |
| 210 | FAIT sous clé · limite nommée | `67a8de73ab` | `zwilling:fristen_portee_1213` | `fristOrt` passe chantier et profil aux deux lecteurs ; profil > projet > firma ; banc `fristen-portee-1213` 4/4. Limite : `relance` / `veraltet` sans lecteur. |

Régression de ces pas : tous les bancs qui importent `entscheidungen.js`, `ablauf.js`, `fristenWirken.js`, `laden.js` + `zwillingRegler` + `zwillingZustand` : **220 fichiers, 3040 passés + 1 échec attendu, UTC = Berlin** (13:3x UTC).
Un premier passage plus large (tagesbericht + lib entiers) a dépassé la limite de 30 min sans sortie et a été arrêté : il n'est PAS compté.

Hors de mon périmètre ou à trancher (nommés, non codés) : 195 (sources LV et Fristen du Soll : aucune donnée de l'app ne porte une part par maillon — la créer serait inventer ; à fixer par la propriétaire) ; 193 (« System » : le concept dit « compte ou droit manquant » — aucune règle de la file ne le mesure ; il faut une source « personne planifiée sans compte ») ; 213 (ReglerSeite : autre session) ; 215 (moteur des Abläufe : N1) ; 182 (moteur du Netz : N1, migration 620300 annoncée sous ma clé).

### Suite du lot (13.12, après 13:37 UTC)

| # | état | sha | clé | preuve |
|---|---|---|---|---|
| 185 | FAIT sous clé | `01eb6f4611` | `zwilling:verteilung_sofort_1213` | migration `20261213691000` : tampon (16 hex) lu toutes les 30 s, catalogue relu s'il change ; change après ligne, Vertretung, Träger ; null clé AUS ; hors bureau refusé ; garde HF2 ; inverse. Bancs `verteilung-sofort-1213-pglite` 3/3, `verteilung-sofort-1213` 3/3 ; migrations statiques + zwillingRegler + zwillingZustand 1580/1580 UTC = Berlin. |
| 203 | FAIT sous clé · reste par choix | `8b77a39309` | `zwilling:planung_lehren_1213` | « Aus der Erfahrung » dans le Planungsassistent (une carte par chantier, ≤ 3) ; banc `planung-lehren-1213` 3/3 ; einsatzsteuerung + zwillingRegler 2042/2042 UTC = Berlin (une première version cassait 32 cas — commentaire `//` avalant un import ; corrigé avant le commit). Logement/matériel/LV hors rang : choix de r36, dit à l'écran. |
| 208 | FAIT sous clé | `bf45039d1f` | `zwilling:warum_ueberall_1213` | la bande Josan remonte au premier événement (warum.js) ; banc `warum-ueberall-1213` 3/3 ; smart + lib/smart + zwilling + bandes 2516 passés (2 sautés : conditions chromium/rouge préexistantes) UTC = Berlin. Herkunft (chiffre, déjà vivant) et MaterialVorschlaege (motif à saisir) ne sont pas des Warum d'événement. |

**Restent PARTIEL, non codés — cause nommée :**
- 188 (une seule file serveur) : retirer le calcul local de la file touche Kompass, Lage, bandes et Netz-Cockpit d'un coup ; chantier à part entière, pas un correctif.
- 193 (« System ») : aucune source « personne planifiée sans compte ni droit » — à créer (règle de la file + lecture des comptes) ; décision de Z1.
- 195 (Soll LV et Fristen) : l'app ne porte aucune part par maillon venue du LV ou des Fristen ; l'inventer est interdit ; à fixer par la propriétaire.
- 198 (objectifs des profils de condition) : le concept dit « déduits du Soll général » sans formule pour une condition ; à fixer.
- 201, 202 (six gestes partout ; ch. 6 « geplant ») : ~60 écrans ; lot dédié.
- 209 (rejeu sur 4 semaines des effets croisés du Regler), 211 (un simulateur commun) : refonte de trois simulateurs ; lot dédié.
- 213 (ReglerSeite : autre session), 215 (moteur des Abläufe : N1), 182 (moteur du Netz : N1).
