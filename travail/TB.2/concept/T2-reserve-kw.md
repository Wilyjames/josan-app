# T2 · Étape C — la réserve de la KW (« Wochenvorrat »)

Agent T2 · base lue : worktree `/home/user/tb-wt`, tête `20d67e1975` (lecture seule, rien modifié).
Aucune donnée réelle : rôles et noms de démo seulement. Les identifiants de fonction (`ln`, `tank`, `verwaltung`…) sont des **propositions** ; les vrais `id` sont ceux que la GF pose dans le référentiel.
Une seule exécution locale, pure, sans réseau : `node` a importé `src/lib/roles.js` et `src/lib/entscheidungen.js` pour mesurer qui atteint chaque règle (colonne « voit aujourd'hui » de la §1.3). Le script jetable est `scratchpad/ziele.mjs`.

---

## 1. Ce qui existe dans le code

### 1.1 Le crochet de la Stufe A, prêt mais encore muet

| Élément | Preuve | Ce que ça veut dire pour C |
|---|---|---|
| Table `tagesbericht_signale (typ PK, funktion_id NOT NULL → funktionen, thema_id NULL → themen, aktiv, geaendert_am, geaendert_von)` | `supabase/migrations/20261124210000_tagesbericht_basis.sql:162-169` | **`typ` est la clé primaire** : un type de signal a une seule fonction. « Un propriétaire par signal » est donc déjà garanti par le schéma. |
| Commentaire « VIDE ici, lue par AUCUNE RPC de ce lot : elle sert l'étape C » | même fichier `:22-23`, `:185-186` | C est le premier lecteur. |
| RLS, aucune policy, tout révoqué, `tabellen_klassen` = betrieb | `:191-210` | Rien à rouvrir côté droits. |
| `tagesbericht_stamm_lesen()` rend `signale:[{typ,funktion_id,thema_id,aktiv}]`, **leitung seulement** | `:633-661` (signale `:658-659`) | **Manque pour C** : un compte bureau ne peut pas lire la table. `tagesbericht_lesen` (`:334-401`) ne rend pas les signaux. |
| op `signal` de `tagesbericht_stamm_schreiben` : regex `^[a-z0-9_]{2,60}$`, la fonction doit exister, la tâche doit appartenir à la fonction, upsert sur `typ` | `:754-764` ; contrat `docs/tagesbericht/VERTRAG-STUFE-A.md:47,53` | Tous les codes de règle de la file unique (`ln_fehlt`, `material_rueckgabe_ueberfaellig`…) passent la regex **tels quels**. **Aucun filtre paie** : on peut déjà poser `lohn_ist_abweichung` (sans effet, puisque personne ne lit la table). |
| Pas de `gueltig_ab`, pas de `korrekturen`, pas d'`archiviert_am` sur les signaux (seulement `aktiv`) | `:162-169` | Une réaffectation écrase la précédente. Acceptable : la passation est datée par les **affectations** de la fonction, pas par le signal. |
| Démo : un signal `baustelle_rueckfrage → disposition / „Rückfragen von Baustellen“` | `src/modules/tagesbericht/demo.js:121`, op `:402-408` | Ce `typ` n'est **pas** une règle réelle de la file. À remplacer en C par un code réel (par exemple `schicht_problem`). |
| Aucun écran pour les signaux : `StammEditor.jsx` et `stammOps.js` n'ont pas l'op `signal` | grep vide | Le référentiel GF devra gagner une section « Signale ». |
| Le banc PGlite vérifie seulement `signale = []` ; aucun cas « op signal » (ni refus 22023, ni upsert) | `__tests__/tagesbericht-basis-pglite.test.js:274` | À signaler à T10 : l'op est posée sans banc. |
| `vertretung_aktiv` = jours où le titulaire a saisi urlaub/krank/frei **dans le Tagesbericht** | migration `:380-390` | Pour le remplaçant, la réserve ne connaît que le passé et aujourd'hui (date future refusée) : voir §2.6. |

### 1.2 La source unique qui existe déjà : la file des décisions (F5/D1)

Toute la maison produit ses « points ouverts » par **une seule fonction pure** : `src/lib/entscheidungen.js` (1590 lignes).
- `ENTSCHEIDUNG_REGELN` (`:246`) compte **33 règles**. `SCHALTER_REGELN` (`:1540`) en ajoute 2 derrière des clés (`smart.kette_kompass`, `qm:nk_bewertung_offen`). Chaque règle déclare `quellen`, `schwere` (rot/orange/info), `impakt` (sicherheit/geld/termin), `ziel` (écran), **`besitzer` (rôle propriétaire)**, `text` et `ursache`.
- **Identité déterministe** `<regel>:<clé>` (`entscheidungId`, `:1007`). La clé est la `sid` de la Schicht, sinon l'id de l'objet, sinon le chantier, sinon `gesamt` pour une source qui ne rend qu'un compte (`:1000-1008`).
- **Un inconnu n'est pas un zéro** : une source absente produit une entrée « nicht gemessen » (`quelleLesen`, `:143`).
- **La fermeture** : quand le fait disparaît ET que sa source a répondu, ou par une décision nommée (`akten`). Un fait `gesamt` ou rattaché à un chantier revient **chaque semaine**, son akte ne le ferme que la semaine de la décision (`akteSchliesst`, `:1331` ; `entscheidungAbgleich`, `:1492-1513`).
- **Les droits ne sont pas recopiés** : `entscheidungenFuer(profil, welt)` (`:1359`) ne garde que les faits dont le `ziel` est dans `ansichtenVon(profil)`.
- **Une entrée donne une tâche, jamais deux** : `uebernahmeAufgabe` (`:1438-1463`) écrit `refTabelle:"entscheidungen"`, `refId` et `clientRequestId` égaux à l'id du fait ; `aufgabeZurEntscheidung` (`:1468`) retrouve la tâche existante.
- **Fréquence** : le monde est bâti dans la coque, `menueWeltBau` (`src/legacy/App.jsx:4524-4575`), à chaque changement de données ET au tic de la minute (`useMinutenTakt`, `App.jsx:3998` ; signature `:4578`). Le calcul se fait **dans le navigateur de chaque session**, pour le profil courant, et les sources sont tirées seulement si le profil en a besoin (`brauchtQuelle`, `:1377` ; `App.jsx:4424`). **Aucune table serveur des faits.**
- **Semaine** : les sources liées au plan lisent la semaine **ouverte** dans le plan (`const week=data.weeks[wi]`, `App.jsx:4273`), pas forcément la semaine en cours.
- **Pastilles** : `zaehlerFuerMenue(..., {abStichtag:true})` (`:1395`, `App.jsx:4578`). Les cas antérieurs au 01.11.2026 n'entrent plus dans le compte (`notifications/stichtag.js:14`).

Deux lecteurs déjà construits sur cette file servent de modèle direct :
- `cockpitMetier/logik.js:30-61` (`METIER_KENNZAHLEN`) et `:71-94` (`metierKennzahlen`) : les indicateurs **par métier**, lus dans la file du profil, avec la porte des droits rejouée sur un monde vide (`entscheidungenFuer(p, {})`). Clé `cockpit:metier`, AUS (`cockpitMetier/schalter.js`). **La réserve KW fait la même chose, par fonction du Tagesbericht au lieu de par rôle.**
- `koordination/components/Entscheidungsfeld.jsx:58,565` : übernehmen / delegieren / schließen sur la file.

### 1.3 Inventaire des signaux, module par module

Colonnes : **source** (fonction et fichier:ligne) · **forme** (L = liste nommée, Z = compte → fait `gesamt`) · **fréquence** · **qui le voit aujourd'hui** (profils dont `ansichtenVon` atteint le `ziel`, mesuré).

**A. Dans la file unique (`lib/entscheidungen.js`, ligne de la règle)**

| Module | Règle (ligne) | Source alimentée par | Forme | Fréquence | Voit aujourd'hui | Rôle propriétaire |
|---|---|---|---|---|---|---|
| plan | `schicht_problem` (249) | `problemSchichten(week)` `lib/woche.js:983` ; `App.jsx:4528` | L (sid) | minute, semaine ouverte | tous les profils Dispo | teamleiter |
| plan / bestaetigung | `schicht_unbestaetigt` (285) | `ub.badge` `App.jsx:4530` | Z | minute, semaine ouverte | master, chefin, teamleiter, einsatzleiter, lohn, qm | einsatzleiter |
| plan / einweisung | `einweisung_fehlt` (329) | `useQmQuellen` `src/hooks/useQmQuellen.js:13` | L | requête, semaine ouverte | tous | einsatzleiter |
| ln | `ln_fehlt` (266) | `lnOffen` `App.jsx:4339,4533` | Z | minute, semaine ouverte | master, chefin, teamleiter, lnb, qm | lnb |
| ln | `ln_abgelehnt` (274), `ln_scan_ohne_zuordnung` (536), `ln_freigabe_ohne_empfaenger` (544), `ln_unterschrift_fehlt` (557), `ln_ruecklauf_zu_pruefen` (565), `ln_zuordnung_abweichung` (573), `ln_korrektur_angefordert` (646) | `useLnMenueQuellen` `ln/postfachLage.js:131` → `lnMenueQuellen` `ln/menueQuellen.js:159` | L | requête (cache partagé), semaine ouverte | master, chefin, teamleiter, lnb, qm | lnb |
| kraftstoff | `kraftstoff_offen` (293) | `kraftstoffOffenZahl` `kraftstoff/logic.js:387` (status `eingereicht`) | Z | requête Leitstand | master, chefin, teamleiter, kraftstoff, lohn, qm | kraftstoff |
| kraftstoff | `beleg_fehlt` (301) | `belegeFehlenZahl` `kraftstoff/logic.js:394` | Z | idem | idem | kraftstoff |
| verwaltung / pflichten | `ma_nicht_planbar` (309), `pflicht_vor_einsatz` (609) | `radarQuellenFuerSchale` `verwaltung/radarSchale.js:19` ; `pflichtVorEinsatzFuerSchale` `datencenter/deckungLage.js:311` | L | requête Verwaltung + plan | master, chefin, teamleiter, einsatzleiter, verwaltung, qm | verwaltung |
| verwaltung | `nachweis_laeuft_ab` (696) | `ablaufVorschau` `lib/vorschauAblauf.js:506` | L | idem, **toutes les semaines** planifiées | idem | verwaltung |
| verwaltung / qm | `kontrolle_offen` (337) | `useQmQuellen` | L | requête | master, chefin, verwaltung, qm | verwaltung |
| material | `material_nicht_bereit` (389) | `useMaterialMenueQuellen` `material/hooks.js:121` → `materialNichtBereitQuelle` `material/nichterhalten.js:430` | L | minute (`useBerlinJetzt`) + inventaire | master, chefin, teamleiter, einsatzleiter, material, qm | material |
| material | `material_rueckgabe_ueberfaellig` (750) | `useMaterialVorschauQuellen` `material/hooks.js:146` → `lib/vorschau/material.js:33` | L | minute | idem | material |
| fuhrpark | `fahrzeug_tuev_laeuft_ab` (722), `fuehrerschein_laeuft_ab` (736) | `useFuhrparkVorschauQuellen` `fuhrpark/hooks.js:134` → `lib/vorschau/fuhrpark.js:36,64` | L | requête Fuhrpark | master, chefin, einsatzleiter, kraftstoff, fuhrpark, qm | fuhrpark |
| unterkunft | `unterkunft_fehlt` (411) | `unterkunftFehltListe` `unterkunft/menue.js:77` | L | semaine ouverte | master, chefin, teamleiter, einsatzleiter, unterkunft, fahrgemeinschaft, verwaltung, qm | unterkunft |
| fahrgemeinschaft | `fahrt_nach_planaenderung` (455) | `fahrgemeinschaft/menue.js:70` | L | semaine ouverte | 8 profils | fahrgemeinschaft |
| todo | `aufgabe_ueberfaellig` (317), `aufgabe_blockiert` (483) | Koordination `ko.todos` (`GfCockpit.jsx:1199`, `TeamleiterBereich.jsx:134`) | Z | à la lecture des tâches | master, chefin, teamleiter, einsatzleiter, qm | teamleiter |
| koordination | `bericht_kritisch` (473) | rapports d'Abteilung | L | lecture | master, chefin, teamleiter, qm | chefin |
| datencenter | `dokument_auffaelligkeit` (853) | `useDokumentAuffaelligkeiten` `datencenter/veilleQuelle.js:61` | L | requête | tous | teamleiter |
| audit / qm | `nk_wirksamkeit_offen` (816), `nk_frist_ueberschritten` (824), `nk_bewertung_offen` (1567, clé) | `useNkQuellen` `lib/audit/nkLage.js:29` | L | requête | tous | qm |
| ketten | `kette_schritt_wartet` (1546, clé, `nurWennGefragt`) | `kettenSchritteWartend` `lib/ketten/ketteKompass.js:117` | L, adressé `fuer` | seulement quand la Lage le demande | celui à qui c'est le tour | einsatzleiter |
| **paie** | `abwesenheit_offen` (352) | `App.jsx:4549-4556` (antraege urlaub/krank non décidés sur une Schicht) | Z | minute | 9 profils | verwaltung |
| **paie** | `lohn_ist_abweichung` (428), `monat_nicht_abschliessbar` (758) | `props.lohnIstAbweichung`, `lohnVorschau` | L | lecture Lohn | master, chefin, lohn, qm | lohn |
| **paie** | `lohn_abrechnung_ungesehen` (505, `nurRecht sonder.korrektur_gesehen`) | `props.lohnAbrechnungUngesehen` | L | lecture | master, chefin, teamleiter, einsatzleiter, lohn, qm | chefin |

**B. Hors de la file : signaux déjà produits, mais ailleurs**

| Module | Source | Forme | Fréquence | Voit aujourd'hui | Recouvre |
|---|---|---|---|---|---|
| anforderungen | `team_anforderungen_lesen` `supabase/migrations/20261108203000_team_anforderungen.sql:384-417` (`ueberfaellig` par destinataire) ; pastille `anforderungenPastille` `anforderungen/dispoAnsicht.js:70` | L (id serveur), avec `typ` et `fluss` (`anforderungen.js:14-22`) | à la lecture ; le serveur relance tout seul **toutes les 15 min** (`…203050_…_auto_erinnern_takt.sql`, `team_anforderung_auto_erinnern` `:493`) | tout compte Dispo (`team_dispo_konto`) ; `meine` = l'auteur | rien (aucune règle de la file) |
| antraege (Tausch) | `sonstigeOffen` `App.jsx:4334` ; `antragOffen` `antraege/logic.js:117`, `kannBearbeiten` `:332` | L | lecture `state:sonstige_antraege` | entscheider du type | rien |
| antraege (**Vorschuss**, paie) | idem, type `vorschuss` | L | idem | lohn / GF | — |
| todo (Vorschläge) | `autoTodos` `todo/logic.js:326-445` (7 familles : ln, beleg, dok, rechnung, anfrage, kosten, unbest), dédoublonnage `neueVorschlaege` `:448`, rôle `VORSCHLAG_ROLLE` `:188` ; monté par `TodoEcke.jsx:373-382` | L, `vorschlagKey` | rendu de la TodoEcke | le rôle propriétaire ; `sonder.vorschlaege_alle` voit tout (`:476`) | **5 familles sur 7 doublent la file** : ln→`ln_fehlt`, beleg→`beleg_fehlt`, dok→`nachweis_laeuft_ab`/`ma_nicht_planbar`, anfrage→`kraftstoff_offen`, unbest→`schicht_unbestaetigt`. Hors file : `rechnungOffen`, `kostenAnomalie` (lit des montants de Beleg) |
| todo (Fristen) | `aufgabenErinnerungen` `todo/aufgabe.js:405` via `erinnerungsWaechter.js` ; escalade `eskalationsFaelligeAufgaben` `koordination/logic.js:2134` → cloche `aufgabeEskalationNotifikationen` `notifications/ereignisse.js:1583` (`KoordinationWaechter.jsx`) | cloches, id stable | à chaque rendu de la coque | porteur / poseur / Leitung | `aufgabe_ueberfaellig` |
| projekte | `lvAlarme` `projekte/lvLose.js:247` (budget ou position à 25 % de son total) → cloche `LvWaechter.jsx` ; lecture `alarmZentrale` `projekte/alarmZentrale.js:98,113` | L, id `lv…:<rôle>` | à la lecture de `lvCockpitLesen` | projektmanager + GF | rien |
| material | `bestandNiedrigNotifikationen` `notifications/ereignisse.js:902`, `rueckgabeFaelligNotifikationen` `:972` (`MaterialWaechter.jsx`) ; `LagerWarnung.jsx` (puce dans le plan, pas de cloche) | cloches | rendu | material + dernier porteur | Rückgabe → `material_rueckgabe_ueberfaellig` ; Bestand niedrig : hors file |
| fuhrpark | `tuevMeldungStufen` `fuhrpark/logic.js:1168` (60/30/7 jours, `FuhrparkWaechter.jsx`) ; `fuehrerscheinMeldungen` `fuhrpark/fuehrerscheinWaechter.js:30` ; besoin de véhicule `planBedarf.js` + `bedarfGlocke.js` (clé `fuhrpark:bedarf_glocke`) | cloches | jour de Berlin (`useBerlinTag`) | fuhrpark + Leitung | TÜV/permis → règles de la file ; besoin de véhicule : hors file |
| kraftstoff | `tankbelegMahnungen` (`KraftstoffWaechter.jsx`) à 3, 7 et 14 jours ; le dernier palier prévient aussi le gestionnaire | cloches `ks-beleg-mahnung:<beleg>:<stufe>` | rendu | Mitarbeiter, puis gestionnaire | `beleg_fehlt` |
| unterkunft | `UnterkunftWaechter.jsx` | cloches | rendu | unterkunft | `unterkunft_fehlt` |
| statistik | `alarmGlocken.js` (rentabilité) | cloches, en lot | à la lecture de « rentab » | GF, statistiker, qm, projektmanager | rien (argent, pas paie) |
| **paie** | `AbwesenheitWaechter.jsx` (AU manquante), `UebertragVerfallWaechter.jsx` (report d'Urlaub qui expire), `fuhrpark/abzugTuer.js` + `lohn/fuhrparkAbzug.js`, `zeitbefund/`, `zeitMeldung/` | cloches / écrans | — | — | — |
| kennzahlenSchirm | `auditKennzahlen` + `zustaendigkeitLesen` (`kennzahlenSchirm/logik.js:1-25`) | lecture GF | — | `sonder.vollzugriff` | **Pas un signal**. La matrice des responsabilités peut **proposer** la fonction propriétaire dans le référentiel. |
| notifications | `notifications/repository.js` (canal) ; `erledigtRaeumt.js` (clé `glocke:erledigt_raeumt_1123`, AUS) | — | — | — | **Pas une source** : une cloche est un envoi par destinataire, avec des familles d'id hétérogènes. On n'en dérive jamais un signal. |

**Constat.** Les points ouverts arrivent aujourd'hui par **quatre canaux** : la pastille de menu, la file (Entscheidungsfeld, Kompass, cockpit métier), les Vorschläge de la TodoEcke et les cloches des Wächter. Un même fait (le Tankbeleg manquant, par exemple) peut sortir dans les quatre. Aucun canal ne connaît la **fonction** du bureau, et aucun ne vit dans la **semaine** de la personne.

---

## 2. Le concept

### 2.1 Une phrase
La réserve de la KW est une **vue de lecture** de la file unique qui existe déjà, **découpée par fonction du Tagesbericht** grâce à `tagesbericht_signale`. Elle est posée dans la vue KW de « Mein Tagesbericht », et chaque fait y devient une ligne proposée sous la tâche fixe de sa fonction. Elle **n'envoie aucune cloche**, **n'ajoute aucune pastille** et **ne crée aucune tâche de son propre chef**.

### 2.2 Les règles
1. **Une seule source** : `entscheidungenFuer(hauptprofil, menueWelt)`. Aucun second calcul, aucune requête de plus : la réserve lit le `menueWelt` que la coque bâtit déjà. Un signal hors de la file (Anforderung, Tausch, LV-Alarm, Bestand niedrig, besoin de véhicule) n'entre dans la réserve **qu'une fois devenu une règle de la file** (lot C2). La réserve ne lit jamais de cloche.
2. **`typ` = code de règle** (`regel`). La table de correspondance ne connaît que des codes réels. Le `typ` de démo `baustelle_rueckfrage` est remplacé.
3. **Un propriétaire par signal** : c'est la clé primaire `typ`. Le propriétaire est une **fonction**. La personne est le titulaire (`haupt`) de cette fonction ce jour-là ; le remplaçant ne l'est que les jours de `vertretung_aktiv`. La passation suit les affectations datées, rien d'autre.
4. **Aucun droit neuf** : une ligne n'apparaît que si le fait figure dans la file **du profil principal** de la personne (porte `ansichtenVon`). Une fonction mappée vers un écran que son titulaire n'atteint pas ne montre rien à la personne. C'est la GF qui reçoit l'avertissement de cohérence, dans le référentiel (§3).
5. **Un inconnu reste un inconnu** : une règle mappée dont la source n'a pas répondu donne la ligne « nicht gemessen », jamais « 0 offen ». Toute la fonction muette → « Vorrat nicht gemessen ».
6. **Granularité de la proposition** : une ligne par **(fonction, tâche, KW)**. Plusieurs règles mappées sur la même tâche (par exemple les 8 règles LN sur « LN-Postfach abarbeiten ») se fondent en **une** proposition qui liste ses faits (texte de la règle + `anzahl` + objets). Une règle sans `thema_id`, ou dont la tâche est archivée ou close à cette date, tombe dans la rubrique « Ohne feste Aufgabe » de sa fonction.
7. **Fermeture = celle de la file** : une ligne disparaît quand `entscheidungAbgleich` dit `erledigt` ou `entschieden`. `unklar` la garde, grisée, avec le mot « Quelle stumm ». La réserve ne ferme jamais rien elle-même.
8. **Rien ne s'écrit tout seul** : le geste « In Geplant übernehmen » préremplit le champ *Geplant* de la tâche, pour le jour choisi, avec une ligne éditable (« LN fehlt · 3 · KW 48 »). Il s'enregistre seulement par l'enregistrement normal du jour (version, 40001). *Erledigt* n'est **jamais** prérempli : un fait clos ne dit pas qui l'a clos. Le geste « Als Aufgabe » passe par `uebernahmeAufgabe` existant : même `refId`, donc jamais deux tâches.
9. **KW en cours seulement** (C1). Les sources liées au plan décrivent la semaine **ouverte** (`App.jsx:4273`). La réserve s'affiche donc seulement quand KW affichée = KW d'aujourd'hui = semaine ouverte du plan. Sinon : « Vorrat nur für die laufende KW — Wochenplan auf KW nn öffnen ». Les règles « Vorschau » (`nachweis_laeuft_ab`, TÜV, permis), qui lisent toutes les semaines, restent vraies. Une KW passée n'est **pas reconstruite** (aucune mémoire). C'est l'objet de C3.
10. **Stichtag** : la même coupure que la pastille (`vorStichtag`) pour le chiffre. Le fait ancien reste visible dans la liste, comme dans le module.

### 2.3 Dédoublonnage (ordre d'application)
1. **Identité de fait** : `e.id` (`<regel>:<clé>`). Le même fait vu dans deux modules = une ligne.
2. **Fusion par tâche** : faits → (funktion_id, thema_id) → une proposition.
3. **Contre les Aufgaben** : `aufgabeZurEntscheidung(todos, e.id)`. Si une tâche existe (quelqu'un a fait « übernehmen »), la ligne porte « Aufgabe läuft · <Status> · <rôle> » et n'offre plus « Als Aufgabe ».
4. **Contre les Vorschläge de la TodoEcke** : table d'équivalence fixe, `auto:ln`↔`ln_fehlt`, `auto:beleg`↔`beleg_fehlt`, `auto:dok`↔`nachweis_laeuft_ab`|`ma_nicht_planbar`, `auto:anfrage`↔`kraftstoff_offen`, `auto:unbest`↔`schicht_unbestaetigt`. La réserve ne crée aucun Vorschlag. Si un Vorschlag a été repris en Aufgabe (`vorschlagKey`), la ligne le dit, comme au point 3. Proposé : les deux surfaces ne se taisent pas l'une l'autre en C1. Le retrait éventuel des Vorschläge doublons relève de C4 (question 3).
5. **Contre ses propres jours** : aucun dédoublonnage par le texte. Aucune marque cachée n'est posée dans un champ libre, et rien ne se déduit d'un *Geplant* déjà écrit. La proposition reste jusqu'à la fermeture du fait. Elle affiche seulement « übernommen am Di », un état du client, tant que l'onglet est ouvert.
6. **Une personne, deux fonctions qui mappent la même règle** : impossible (PK). **Deux personnes titulaires de la même fonction** le même jour : elles voient toutes les deux la ligne, avec l'avertissement « geteilt mit 1 Person ». Le serveur l'autorise-t-il ? Le schéma des affectations le permet ; c'est à T3 de dire si `haupt` est exclusif.

### 2.4 Moins de cloches, et pas plus
- **C1 : 0 cloche, 0 pastille, 0 push** de plus. La réserve est une liste dans une vue qu'on ouvre. Le compteur de menu reste le seul chiffre (« un seul chiffre, une seule source », `lib/entscheidungen.js:1387`).
- **C4 (option, sa clé, à décider)** : quand un fait est **dans la réserve d'un titulaire actif cette KW**, les cloches **au gestionnaire** du même fait se taisent : le palier 14 jours de `KraftstoffWaechter` vers le gestionnaire, la Rückgabe vers la Materialwirtschaft (`MaterialWaechter`), le TÜV vers la Leitung quand la fonction Fuhrpark a un titulaire. Les cloches **aux Mitarbeiter** ne changent jamais. Il faut une table d'équivalence id-cloche ↔ id-fait (familles `ks-beleg-mahnung:`, `fz-tuev:`, `rueckgabe-faellig:`). Les faits `gesamt` (beleg_fehlt est un compte) ne permettent pas d'apparier objet par objet, d'où une **réduction prudente** : seulement les familles dont la source de la file est une liste nommée.
- Interdit : une cloche « Dein Wochenvorrat » le lundi, un récapitulatif e-mail, une pastille sur « Mein Tagesbericht ».

### 2.5 Refus (ce que la réserve ne fait pas)
- Ne lit aucune donnée de paie, ne mappe aucune règle de paie (§6).
- Ne note pas la personne : aucun « Vorrat abgebaut %» par personne en C1 (c'est l'axe T4, objectifs).
- Ne déduit pas *Erledigt* ; ne crée pas de tâche sans clic ; n'écrit pas dans un autre module.
- N'ouvre aucun écran : « Öffnen » va au `ziel` que le profil atteint déjà (`zielFuer`, `:1345`).
- Ne montre pas un fait d'une fonction que la personne ne tient pas ce jour-là.

### 2.6 Cas limites
- **Remplaçant le lundi pour mercredi** : `vertretung_aktiv` n'existe que si le titulaire a déjà saisi Urlaub ou Frei pour ce jour, et une date future est refusée. Le remplaçant ne voit donc la fonction que le jour même. Pour l'anticiper, il faudrait lire les absences validées : **soumis au OUI M3** (garde-fou (a) du concept v6 §2). Alternative sans paie : la passation datée de T3 (une vertretung avec `gueltig_ab` futur est déjà prévue par les affectations).
- **Personne à plusieurs profils** : la réserve suit le profil principal seulement (`schalter.js` `istHauptprofil`). Un fait atteint seulement par un profil secondaire n'y est pas, et c'est voulu.
- **Fonction sans titulaire cette KW** : les faits ne vont chez personne. Le Team-Cockpit GF affiche « Funktion unbesetzt — n Signale ».
- **Règle à clé AUS** (`kette_schritt_wartet`, `nk_bewertung_offen`) : rien n'est produit, la ligne n'existe pas. Pas de « nicht gemessen ».
- **`kette_schritt_wartet`** est adressé `fuer` un profil et `nurWennGefragt` : la source n'est livrée que par la Lage. Elle est exclue de C1 (elle dirait « nicht gemessen » en permanence).
- **Thema archivé après la pose du mapping** : repli sur « Ohne feste Aufgabe », avec un avertissement au référentiel.
- **Démo** (`?demo=`) : la démo du Tagesbericht reçoit un `menueWelt` de démo, avec 3 règles mappées sur ses fonctions (`disposition`, `abrechnung`, `verwaltung`).

---

## 3. Ce que voit chaque rôle

| Rôle | Où | Quoi |
|---|---|---|
| **Personne de bureau (titulaire)** | « Mein Tagesbericht » → onglet **KW**, sous la `KwLeiste` : bloc **« Wochenvorrat »** ; onglet **Tag** : puce « n offen » sur la `ThemaKarte` concernée | Par fonction tenue cette KW, par tâche : texte de la règle (tt), `anzahl`, chip rot/orange, Frist, objets (chantier, Schicht), état d'Aufgabe éventuelle. Gestes « Öffnen », « In Geplant übernehmen (Tag wählen) », « Als Aufgabe » (si le profil peut écrire des tâches). Pied de bloc : « Quelle: Entscheidungen · Stand hh:mm ». |
| **Remplaçant** | idem, rubrique « Vertretung » | Seulement les fonctions des jours `vertretung_aktiv`, avec la mention « Vertretung am Mi ». Jamais le statut du titulaire, jamais ses textes. |
| **GF / Administrator** (`sonder.vollzugriff`) | Team-Cockpit : tuile **« Wochenvorrat je Funktion »** ; référentiel : section **« Signale »** | Tuile : par fonction, le nombre de faits ouverts (calculé dans **la file de la GF**, qui atteint presque tout), le titulaire de la KW, « unbesetzt » s'il n'y en a pas, « nicht gemessen ». Pas de classement des personnes. Référentiel : liste des règles connues (`ENTSCHEIDUNG_REGELN` + `SCHALTER_REGELN` moins les règles de paie) → select Fonction, select Tâche, interrupteur aktiv. Avertissements : « Inhaber erreicht das Ziel nicht », « Aufgabe archiviert », « Regel ohne Funktion ». Proposition par défaut tirée de `besitzer` (§4.3), et de `zustaendigkeitLesen` si elle existe. |
| **Mitarbeiter** | rien | rien (aucun compte Mitarbeiter n'entre dans le Tagesbericht). |

Libellés d'écran (de) : « Wochenvorrat », « Vorschläge aus dem Cockpit », « In Geplant übernehmen », « Als Aufgabe », « Aufgabe läuft », « Ohne feste Aufgabe », « nicht gemessen », « Quelle stumm », « Funktion unbesetzt », « Vorrat nur für die laufende KW ».

---

## 4. Données et serveur

### 4.1 Ce qui manque côté serveur (lot C1, une migration)
1. **`tagesbericht_lesen` rend `signale`** limités aux fonctions de la personne dans `[p_von, p_bis]` (haupt ou vertretung) : `[{typ, funktion_id, thema_id}]` où `aktiv`. Lecture seule, même porte (`tagesbericht_konto`), aucun droit neuf. Sans cela, un compte bureau ne peut pas savoir à quelle tâche rattacher un fait : `stamm_lesen` est réservé à la leitung (`:633`).
2. **Garde paie dans l'op `signal`** (`:754`) : refus 22023 « Signal der Lohnabrechnung — nur nach Freigabe » pour une liste fermée de `typ` (`abwesenheit_offen`, `lohn_ist_abweichung`, `monat_nicht_abschliessbar`, `lohn_abrechnung_ungesehen`, et préfixes `lohn_`, `urlaub_`, `abwesenheit_`, `zeit_`, `vorschuss_`). La garde est posée en C1, **avant** tout lecteur.
3. **Pour l'avertissement « Inhaber erreicht das Ziel nicht »** : `stamm_lesen` rend aussi `drole` du profil de chaque affectation (leitung seulement, comme l'e-mail aujourd'hui, concept v6 §8). Le client juge avec `ansichtenVon` : aucune matrice recopiée au serveur.
4. Rien d'autre : aucune table des faits, aucun cron, aucune écriture de signal par la personne.

### 4.2 Côté client
- Fonction pure neuve `tagesbericht/vorrat.js` : `wochenvorrat({ bericht, file, todos, heute, kw })` → `{ funktionen:[{ funktion_id, art:"haupt"|"vertretung", tage?, themen:[{ thema_id|null, titel, faelle:[{id, regel, text, anzahl, schwere, frist, objekte, nichtGemessen, aufgabe}] }] }], stumm:bool }`. Pure, entièrement couverte par le banc (doublons, `unklar`, archivé, vertretung, paie exclue, KW ≠ semaine ouverte).
- La coque passe `entscheidungenFuer(drole, menueWelt)` et `todos` à la vue (une prop sur une ligne existante, A10). Aucune requête de plus.
- Signature mémo : la même que `menueTaktFrage` (`App.jsx:4578`), donc pas de rendu en plus.

### 4.3 Table de correspondance proposée (valeurs de départ du référentiel, à poser **par la GF**)

Fonctions proposées (ids à confirmer) : `disposition`, `ln`, `tank`, `verwaltung`, `material`, `fuhrpark`, `unterkunft`, `qm`, `projekte`. « Tâche proposée » = titre de tâche fixe suggéré (s'il n'existe pas, la GF le crée ou laisse `thema_id` vide).

| Signal (`typ`) | Rôle propriétaire actuel | **Fonction** | **Tâche proposée** (Geplant) | Lot | Note |
|---|---|---|---|---|---|
| `schicht_problem` | teamleiter | disposition | Schichten mit Problem klären | C1 | rot, liste par sid |
| `schicht_unbestaetigt` | einsatzleiter | disposition | Bestätigungen nachfassen | C1 | Z (`gesamt`), revient chaque KW. Planification, **pas** de la paie. |
| `einweisung_fehlt` | einsatzleiter | disposition | Einweisungen vor Einsatz sichern | C1 | rot |
| `fahrt_nach_planaenderung` | fahrgemeinschaft | disposition | Fahrgemeinschaften nach Planänderung | C1 | |
| `unterkunft_fehlt` | unterkunft | unterkunft (à défaut disposition) | Unterkünfte buchen | C1 | |
| `ln_fehlt` | lnb | ln | LN der Woche einsammeln | C1 | Z |
| `ln_abgelehnt` | lnb | ln | Abgelehnte LN nachfassen | C1 | rot |
| `ln_korrektur_angefordert` | lnb | ln | Abgelehnte LN nachfassen | C1 | fusion avec la ligne au-dessus |
| `ln_scan_ohne_zuordnung`, `ln_freigabe_ohne_empfaenger`, `ln_unterschrift_fehlt`, `ln_ruecklauf_zu_pruefen`, `ln_zuordnung_abweichung` | lnb | ln | LN-Postfach abarbeiten | C1 | 5 règles → 1 proposition |
| `kraftstoff_offen` | kraftstoff | tank | Kraftstoff-Anfragen entscheiden | C1 | Z. Ne compte que des demandes, ne lit aucun montant. |
| `beleg_fehlt` | kraftstoff | tank | Tankbelege nachfassen | C1 | Z ; doublé par la cloche de 14 j (C4) |
| `ma_nicht_planbar` | verwaltung | verwaltung | Sperren wegen Nachweisen lösen | C1 | rot, sécurité |
| `pflicht_vor_einsatz` | verwaltung | verwaltung | Sperren wegen Nachweisen lösen | C1 | fusion |
| `nachweis_laeuft_ab` | verwaltung | verwaltung | Ablaufende Nachweise erneuern | C1 | Vorschau, toutes les semaines |
| `kontrolle_offen` | verwaltung | verwaltung (ou qm) | Kontrollen vervollständigen | C1 | |
| `material_nicht_bereit` | material | material | Material bereitstellen | C1 | rot |
| `material_rueckgabe_ueberfaellig` | material | material | Rückgaben einfordern | C1 | doublé par la cloche MaterialWaechter (C4) |
| `fahrzeug_tuev_laeuft_ab` | fuhrpark | fuhrpark | TÜV-Termine vereinbaren | C1 | doublé par FuhrparkWaechter (C4) |
| `fuehrerschein_laeuft_ab` | fuhrpark | fuhrpark | Führerscheine prüfen | C1 | rot |
| `nk_wirksamkeit_offen`, `nk_frist_ueberschritten`, `nk_bewertung_offen`* | qm | qm | Abweichungen bearbeiten | C1 (*clé) | seulement si une fonction QM existe au bureau |
| `dokument_auffaelligkeit` | teamleiter | verwaltung | Datencenter-Auffälligkeiten sichten | C1 | info |
| `aufgabe_ueberfaellig`, `aufgabe_blockiert` | teamleiter | — | **non mappé** | — | Ce sont les tâches des autres : la réserve montre à la place **mes** Aufgaben dues dans la KW (`meineTodos` `todo/logic.js:49` + `aufgabenZonen` `:544`, comme `faelligeAufgaben` `cockpitMetier/logik.js:97`), dans une rubrique « Meine Aufgaben », hors fonction. |
| `bericht_kritisch` | chefin | — | **non mappé** | — | à la GF, pas au bureau |
| `kette_schritt_wartet` | einsatzleiter (`fuer`) | — | exclu de C1 | C2 | `nurWennGefragt` |
| `anforderung_ueberfaellig_<fluss>` (neuf, à créer dans la file) | auteur | selon `fluss` : ln→ln, kraftstoff→tank, bestaetigung→disposition, checkliste/anschlaege/verfuegbarkeit→disposition | Anforderungen nachfassen | C2 | Source serveur avec id. Le serveur relance déjà toutes les 15 min : **aucune** cloche de plus. |
| `tausch_offen` (neuf) | einsatzleiter | disposition | Tauschanträge entscheiden | C2 | Tausch seulement |
| `lv_alarm` (neuf) | projektmanager | projekte | Nachträge / LV-Budget nachfassen | C2 | des comptes, jamais un montant à l'écran du Tagesbericht |
| `bestand_niedrig` (neuf) | material | material | Nachbestellen | C2 | |
| `fahrzeug_bedarf` (neuf) | fuhrpark | fuhrpark | Fahrzeuge zuteilen | C2 | sous `fuhrpark:bedarf_glocke` |
| `rechnung_fehlt` (neuf, depuis `autoTodos.rechnungOffen`) | lnb | ln (ou abrechnung) | Rechnungen zuordnen | C2 | |
| `abwesenheit_offen` | verwaltung | — | **soumis au OUI M3** | — | Urlaub/Krank |
| `lohn_ist_abweichung`, `monat_nicht_abschliessbar`, `lohn_abrechnung_ungesehen` | lohn / chefin | — | **soumis au OUI M3** | — | refusés par la garde §4.1-2 |
| Vorschuss (antraege), AU manquante, report d'Urlaub, Fuhrpark-Abzug, Zeitbefund/Zeitmeldung | lohn / verwaltung | — | **soumis au OUI M3** | — | hors file, et ne doivent pas y entrer pour C |
| `kostenAnomalie` (autoTodos) | statistiker | — | non | — | lit des montants de Beleg |

---

## 5. Clé et découpage en lots

Clé **`tagesbericht:vorrat`** (absente = AUS : la vue KW d'hier, octet pour octet ; elle dépend de `tagesbericht:modul`). Retour par `"aus"`.

| Lot | Contenu | Pose |
|---|---|---|
| **C1-a serveur** | migration : `signale` dans `tagesbericht_lesen` (§4.1-1), garde paie dans l'op `signal` (§4.1-2), `drole` dans `stamm_lesen` (§4.1-3) ; banc PGlite : op signal (posée, upsert, refus 22023 fonction/tâche étrangère, refus paie), lecture limitée aux fonctions de la personne, Mitarbeiter refusé ; inverse | migration staging → sonde → prod |
| **C1-b logique** | `vorrat.js` pur + banc (dédoublonnage §2.3, `unklar`, Stichtag, KW ≠ semaine ouverte, vertretung, archivé, paie exclue) | — |
| **C1-c écrans** | bloc Wochenvorrat (KW), puce sur la ThemaKarte (Tag), geste « In Geplant übernehmen », « Als Aufgabe » par `uebernahmeAufgabe` ; démo | deploy |
| **C1-d GF** | référentiel « Signale » (op existante) avec avertissements ; tuile Team-Cockpit ; câblage A10 (une prop sur une ligne existante) | deploy ; la GF pose la correspondance au staging d'abord |
| **C2** | nouvelles règles de la file (`anforderung_ueberfaellig_*`, `tausch_offen`, `lv_alarm`, `bestand_niedrig`, `fahrzeug_bedarf`, `rechnung_fehlt`), chacune derrière **sa propre** clé, comme `SCHALTER_REGELN` (`:1540`) | par règle |
| **C3** (option) | mémoire de la semaine : photo du lundi (faits par fonction), pour que la GF lise « Montag n · Freitag m » et pour reconstruire une KW passée. Table `tagesbericht_vorrat_woche` (KW, funktion_id, regel, fakt_id, erstmals, zuletzt). Ce qui écrit la photo est à décider (question 4). | migration |
| **C4** (option) | moins de cloches : silence des cloches **au gestionnaire** doublées par la réserve d'un titulaire actif (§2.4) ; retrait des Vorschläge doublons de la TodoEcke | clé propre, relecture M3 |

---

## 6. Risques, et ce qui est soumis au OUI de M3

**Soumis au OUI M3 (lecture seule, rien avant la réponse écrite)**
- Toute règle Lohn / Urlaub / Abwesenheit / Zeiterfassung dans la réserve : `abwesenheit_offen`, `lohn_ist_abweichung`, `monat_nicht_abschliessbar`, `lohn_abrechnung_ungesehen`, Vorschuss, AU manquante, report d'Urlaub, Fuhrpark-Abzug, Zeitbefund. **soumis au OUI M3**.
- Lire les absences validées pour annoncer une vertretung à l'avance (§2.6). **soumis au OUI M3** (garde-fou (a) du concept v6).
- La garde paie de l'op `signal` (§4.1-2) : la liste fermée des `typ` est à valider par M3.
- C4 (taire des cloches existantes) : relecture M3, puisqu'on change un comportement vivant.

**Risques**
1. **Faux vide** : la file ne tire une source que si le profil en a besoin (`brauchtQuelle`). Une fonction mappée hors de la portée du profil principal paraîtrait vide. Parade : règle 4 et avertissement au référentiel. La ligne « nicht gemessen » n'est jamais un zéro.
2. **Semaine décalée** : les sources du plan suivent la semaine ouverte (`App.jsx:4273`). Parade : règle 9 (réserve seulement si KW = semaine ouverte = semaine en cours).
3. **Faits `gesamt`** (`ln_fehlt`, `kraftstoff_offen`, `beleg_fehlt`, `schicht_unbestaetigt`) : un compte sans objets. La proposition dit « 5 offen » sans liste, et le geste « Öffnen » montre le détail.
4. **Op `signal` déjà ouverte sans garde paie ni banc** (`:754-764`, aucun test) : il faut fermer avant qu'un lecteur existe (C1-a) et le signaler à T10.
5. **Charge** : aucune requête neuve. Le calcul est un filtre sur une liste déjà en mémoire, à chaque tic de minute, avec une signature mémo.
6. **Lecture comme note** : le compte par personne n'est pas affiché à la GF en C1 (seulement par fonction). DSGVO : aucune nouvelle donnée personnelle stockée en C1 ; C3 en stockerait (finalité, durée), à traiter avec T8.
7. **Démo** : son `typ` actuel n'est pas une règle. À aligner, sinon la démo montrera une ligne qui n'existe pas en vrai.

---

## 7. Liens avec les autres axes
- **T1 Team Dispo** : « passer une tâche à un collègue » = passer **une proposition** du Vorrat. Le même `refId` de fait sert, donc pas de doublon.
- **T3 fonctions vivantes** : le propriétaire d'un signal est la fonction. Passation datée, vertretung, exclusivité de `haupt` (§2.3-6) et `vertretung_aktiv` futur (§2.6) relèvent de T3.
- **T4 objectifs** : C3 (photo lundi/vendredi) alimente une jauge « Vorrat abgebaut » par **fonction**. Jamais par personne sans décision.
- **T5 saisie éclair / Josan** : « In Geplant übernehmen » est la première ligne de brouillon. Josan peut proposer le texte, *Erledigt* reste humain.
- **T6 chaînes** : `kette_schritt_wartet` entre en C2 quand la source est livrée hors de la Lage.
- **T7 carte d'intégration** : lignes touchées = `App.jsx` (une prop vers la vue Tagesbericht), `lib/entscheidungen.js` (C2 seulement, nouvelles règles en fin de fichier), migration C1-a.
- **T8 serveur/DSGVO** : extension de `tagesbericht_lesen` ; `drole` dans `stamm_lesen` ; C3 = nouvelle donnée datée.
- **T9 expérience par rôle** : §3 ; remplaçant sans statut privé.
- **T10 relecture Stufe A** : op `signal` sans banc ni garde paie ; `typ` de démo fictif ; `stamm_lesen` seul lecteur.

---

## 8. Questions pour le propriétaire (5 au plus)
1. Les **fonctions réelles du bureau** et la correspondance par défaut du §4.3 : la GF valide-t-elle cette table (en particulier `schicht_unbestaetigt` → disposition, `dokument_auffaelligkeit` → verwaltung, et une fonction QM au bureau) ?
2. La réserve doit-elle rester **limitée à la KW en cours** (C1) ? Ou faut-il la mémoire du lundi (C3, une table de plus, une donnée datée) pour relire une KW passée ?
3. **Moins de cloches (C4)** : quand un titulaire actif a le fait dans son Wochenvorrat, peut-on taire la cloche **au gestionnaire** du même fait (pas celle des Mitarbeiter) ? Et peut-on retirer les Vorschläge doublons de la TodoEcke ?
4. Pour C3, qui « prend la photo » du lundi : la première ouverture de la semaine par la GF (client, aucune tâche planifiée) ou un job serveur planifié (cron) ?
5. Les Anforderungen en retard (C2) vont-elles à la **fonction** de leur `fluss` (proposé) ou à leur **auteur** ?
