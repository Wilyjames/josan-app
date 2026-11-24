# T7 · Carte d'intégration du Tagesbericht dans toute l'app

Agent T7 (TB.2). Lecture seule du worktree `/home/user/tb-wt` @ `20d67e1975`. Aucun fichier du dépôt touché, aucune pose, aucun appel réseau. Les seules exécutions : `node` qui importe `src/lib/entscheidungen.js` en local pour lister ses règles (pur, sans réseau). Aucun nom ni donnée réelle : les personnes sont désignées par leur rôle.

Légende des étapes (concept v6 §7) : **A** Stufe A (en cours) · **B** Team Dispo · **C** réserve de la KW (signaux → tâches) · **D** fonctions vivantes · **E** objectifs et jauges · **F** brouillon / saisie éclair / Josan · **G** chaînes, apprentissage, commandement. « — » = aucun lien. **M3** = soumis au OUI écrit de M3.

---

## 1. Ce qui existe dans le code (preuves)

### 1.1 Le module lui-même (Stufe A, pas encore câblé)
- `src/modules/tagesbericht/schalter.js:24-75` : `tagesberichtAn()`, `istHauptprofil(account, drole)`, `tagesberichtMenue(menu, drole, {istHauptprofil, istLeitung})`, `tagesberichtNav(nav, allow, icon)` ; vues `"tagesbericht"` et `"tagesberichte_team"`, groupe de menu `TAGESBERICHT` placé juste avant « Mein Konto ».
- La clé : `konstanten.js:10` `tagesbericht:modul` ; le serveur la lit aussi (`supabase/migrations/20261124210000_tagesbericht_basis.sql:24, :223, :226` : toute RPC refuse en 42501 sans elle).
- **La table d'accroche des signaux existe déjà, vide** : `tagesbericht_signale (typ, funktion_id, thema_id, aktiv)` (`…basis.sql:162-169`, commentaire `:185` « Stufe C, Arbeitsvorrat der KW. In Lot 1 leer und von keiner RPC gelesen ») ; elle s'écrit déjà par l'op `art:"signal"` de `tagesbericht_stamm_schreiben` (`:754-764`) et se relit dans `tagesbericht_stamm_lesen` (`:658-659`). Le format `typ ~ '^[a-z0-9_]{2,60}$'` accepte tel quel les identifiants de règles de la file unique (`ln_fehlt`, `beleg_fehlt`…).
- **Pas encore câblé** à cette tête : `grep tagesbericht src/legacy/App.jsx` → 0 ligne ; pas de `src/modules/tagesbericht/index.js` ; pas de fiche `docs/schalter/tagesbericht-modul.md` (tous trois au lot A10, `docs/tagesbericht/VERTRAG-STUFE-A.md:111, :134`).

### 1.2 Le catalogue des signaux de la maison : la file unique
`src/lib/entscheidungen.js:246` `ENTSCHEIDUNG_REGELN` : 33 règles, chacune avec `regel` (id), `quellen`, `schwere`, `impakt`, **`ziel` (la vue où l'on agit) et `besitzer` (le profil propriétaire)**. C'est exactement le « un propriétaire par signal » de l'étape C, déjà tranché. Répartition par propriétaire (lue en local) :

| besitzer | règles (ziel) |
|---|---|
| lnb | ln_fehlt, ln_abgelehnt, ln_scan_ohne_zuordnung, ln_freigabe_ohne_empfaenger, ln_unterschrift_fehlt, ln_ruecklauf_zu_pruefen, ln_zuordnung_abweichung, ln_korrektur_angefordert (`ln`) |
| verwaltung | ma_nicht_planbar, kontrolle_offen, pflicht_vor_einsatz, nachweis_laeuft_ab (`dokumente`), abwesenheit_offen (`abwesenheiten`) |
| teamleiter | schicht_problem (`plan`), aufgabe_ueberfaellig, aufgabe_blockiert (`todosall`), dokument_auffaelligkeit (`datencenter`) |
| einsatzleiter | schicht_unbestaetigt (`unbest`), einweisung_fehlt (`plan`) |
| kraftstoff | kraftstoff_offen, beleg_fehlt (`fuel`) |
| material | material_nicht_bereit (`material`), material_rueckgabe_ueberfaellig (`matverfolgung`) |
| fuhrpark | fahrzeug_tuev_laeuft_ab (`fzwartung`), fuehrerschein_laeuft_ab (`fzfuehrerschein`) |
| qm | nk_wirksamkeit_offen, nk_frist_ueberschritten (`abweichungen`) |
| unterkunft / fahrgemeinschaft | unterkunft_fehlt / fahrt_nach_planaenderung |
| chefin | bericht_kritisch (`berichte`), lohn_abrechnung_ungesehen (`durchfuehrung`) **M3** |
| lohn | lohn_ist_abweichung, monat_nicht_abschliessbar (`lohnmonat`) **M3** |

### 1.3 Les comptes déjà mesurés par fonction (sans saisie)
- `src/modules/koordination/kachelKennzahlen.js:34` `KACHEL_KENNZAHLEN` (clés de la tuile par Abteilung) et `:76` `berichtKachelWelt(...)` : chiffres lus par les hooks de la maison (`useLeitstand`, `useVerwaltung`, `useFuhrpark`, `useMaterial`, `useUnbestaetigt`), « ce qui n'est pas mesuré n'entre pas, jamais un zéro ». Déjà joints au Bericht sous `koordination:bericht_kennzahlen` (`:25`), monté par `todo/components/BerichtKennzahlenBand.jsx:32`.
- `src/modules/cockpitMetier/logik.js:29` `METIER_KENNZAHLEN` : comptes de faits par règle pour lohn, verwaltung, lnb, material (clé `cockpit:metier`).
- `src/modules/dokumentation/logic.js:224` `ABTEILUNGEN` : Abteilung → domaines du Verlauf → profils ; `repository.js:533` `faktenFuer(abteilungId, spanne)`, `:554` `verlaufFuer(domaenen, spanne)`, périodes `tag|woche|monat|jahr` (`logic.js:85`). C'est la matière toute prête du brouillon (F).
- `src/lib/verlauf.js:427` `logEreignis({aktion, akteur, rolle, domaene, …})` ; journal du jour `state:eventlog_tag_<jour>` (`:368-377`).

### 1.4 Ce qui ressemble déjà à un « Tagesbericht » (doubles saisies)
- **Le Bericht de la Koordination s'appelle déjà « Tagesbericht »** : `koordination/logic.js:671-700` `berichtPeriode` → `label: periode === "tag" ? "Tagesbericht" : "Wochenbericht"` (`:694`). Il s'écrit dans « Meine Aufgaben », section **« BERICHT AN DIE LEITUNG »**, bouton « ＋ Bericht » qui ouvre un formulaire **réglé sur `periode:"tag"` par défaut** (`todo/components/TodoEcke.jsx:153-158`) ; la GF le lit dans « Berichte » (`App.jsx:3441`, `:6101` → `GfCockpit`), le Teamleiter aussi (`koordination/index.js:14-17`, `BerichtLeser`).
- **Les Ziele** : Tages-/Wochenziele « erreicht ? » du Teamleiter (`TeamleiterBereich.jsx:1154` `LEER_ZIEL = { periode: "tag", … }`), reçus par chaque Abteilung (`MeineZiele.jsx:75` `zieleMeinerAbteilung`) et montrés sur la Lage (`smart/components/LageZiele.jsx`, `smart/lageZiele.js:6`).
- **Meine Aufgaben** (`todo/logic.js:326` `autoTodos`, trois sources auto/zugewiesen/selbst, calendrier des deadlines) : c'est déjà le « Geplant » de chaque profil.
- **Smart Morgen/Abend** (`smart/morgenAbend.js:49, :85`) : « lire le matin… rendre compte le soir » dans la Lage de chaque profil de bureau (clé `smart.morgen_abend`).

---

## 2. La carte : chaque dossier de `src/modules/` (72)

Colonnes : **Donne** = ce que le module peut fournir au Tagesbericht (signal, compte, lien) ; **Reçoit** = ce que le TB peut lui renvoyer ; **Accroche** = fichier:ligne (chemins relatifs à `src/modules/` sauf mention) ; **Double saisie** = ce que la personne écrit déjà ailleurs.

| # | Module | Ce qu'il fait | Donne au TB | Reçoit du TB | Accroche | Ét. | Double saisie |
|---|---|---|---|---|---|---|---|
| 1 | abschluss | Clôture du mois, porte DATEV | signal `monat_nicht_abschliessbar` (compte) | — | `abschluss/index.js:4` ; `lib/entscheidungen.js` (règle) | C | non · **M3** (mois de paie) |
| 2 | abwesenheit | Übersicht Urlaub/Krank/nicht verfügbar, AU | absences validées → préremplir Urlaub/Krank (lien a) ; signal `abwesenheit_offen` | jamais | `abwesenheit/useAbwesenheitsPruefer.js:14`, `useUrlaubVorschau.js:15` (lit `state:buero`) | B/C | **oui** : statut Urlaub/Krank retapé · **soumis au OUI M3** |
| 3 | anforderungen | Anforderungen Dispo→MA (7 types, Frist), Tausch | compte des Fristen tombant ce jour (Geplant) | — | `anforderungen/anforderungen.js:1-14` (serveur 20261108203000) | C | faible |
| 4 | anschlaege | Schwarzes Brett + accusés | lien « Aushang veröffentlicht » du jour | — | `anschlaege/hooks.js:84` | F | faible |
| 5 | antraege | Tausch/Vorschuss + Check-in MA | compte Anträge traités/ouverts (Tausch → Einsatzleitung) | — | `antraege/hooks.js:13` | C/F | faible · part Vorschuss **M3** |
| 6 | arbeitsunfall | Unfall melden + Verbandbuch | signal « 1 Meldung » (lien seul, jamais le détail : santé = art. 9 DSGVO) | — | `arbeitsunfall/logic.js:60` `unfallGlocken` | C | non |
| 7 | assistent | Josan : Faktenraum, dictée, KI, befehle | dictée (`stimme.js:27` `dikatVerfuegbar`), formulation du brouillon | rien (le rapport est privé) | `assistent/stimme.js:22-40`, `josanSchalter.js:16` | F/G | risque : texte de Josan non relu |
| 8 | audit | Registre des écarts QM, Nachfassen, Mappe | signaux `nk_*` (qm) | — | `audit/hooks.js:33` `useAbweichungenWelt` | C | non |
| 9 | bautagebuch | Bautagebuch du chantier (Sakra écrit, Einsatzleitung complète, Behinderungen) | Behinderungen du jour → lien dans « Zielbezug & Hindernisse » | — | `bautagebuch/logic.js:15` (clé `doku:bautagebuch`), `:18` `BEHINDERUNG_ARTEN` | C/F | **oui** (Einsatzleitung) : lier, ne pas recopier |
| 10 | bestaetigung | Confirmation des Schichten par le MA, rappels | compte `schicht_unbestaetigt` (einsatzleiter) | — | `bestaetigung/hooks.js:188` `useUnbestaetigt` | C/F | non |
| 11 | chat | Chat par Schicht, Termine, réactions | Termin (« Zielgespräch als Termin ») | un Termin créé depuis le fil B | `chat/useTermine.js:20` | B | faible |
| 12 | cockpitMetier | Cockpit métier par profil (comptes par règle) | comptes par fonction (tuiles / brouillon) | — | `cockpitMetier/logik.js:29, :70` | C/F | non · ligne lohn **M3** |
| 13 | dateien | Baustellen-Postfach, sidecars, lohnexport | compte des pièces reçues par domaine | — | `dateien/hooks.js:32` | F | non · `lohnexport.js` **M3** |
| 14 | datencenter | Lecture de documents, Vorschläge, Auffälligkeiten | signal `dokument_auffaelligkeit` ; Vorschlag-Läufe du jour | — | `datencenter/veilleQuelle.js:61`, `meldungen.js:17` | C/F | non |
| 15 | demo | Démo, sortie d'usine | — | la démo du TB vit dans `tagesbericht/demo.js` | `demo/global.js:379, :494` (liste des `state:` emportés : le TB n'y est pas, ses tables passent par RPC) | A | non |
| 16 | diagnose | System-Health (Admin seul) | erreurs du module TB | — | `diagnose/index.js` | A | non |
| 17 | dispoteam | Team Dispo : présence, messages (nachricht/frage/aufgabe/empfehlung/verweis/erinnerung/audio), noms | noms (`kontenLeser.js`, déjà prévu A10) ; fil « Rückmeldung GF » | un **Verweis** vers un jour du rapport (absent de `VERWEIS_TYPEN`, `logic.js:58`) | `dispoteam/logic.js:48, :58, :66, :367` | B | **oui** : Rückmeldung écrite au fil ET dans un champ ; la présence n'est pas un temps de travail |
| 18 | dokumentation | Bücher par Abteilung (tag/woche/monat/jahr) tirés des faits et du Verlauf | faits du jour par Abteilung → brouillon | — | `dokumentation/repository.js:533, :554` ; `logic.js:224` | F | **oui** : second journal du jour par Abteilung |
| 19 | durchfuehrung | Constat après coup (Schicht faite ou non) | compte des Schichten constatées | — | `durchfuehrung/hooks.js:12` | C/F | non · `krankZurueck.js` **M3** |
| 20 | einsatzsteuerung | Einsatzsteuerung 360°, Plan senden, WA | « Plan gesendet » (compte), signaux `schicht_problem`, `einweisung_fehlt` | — | `einsatzsteuerung/planSenden.js`, `logic.js` (pur) | C/F | **oui** : « Plan verschickt » retapé en Erledigt |
| 21 | erfahrung | Lehren (apprentissage) | Lehre du jour (lien) | un Hindernis récurrent → proposer une Lehre | `erfahrung/festhalten.js:26`, `hooks.js:20` | G | non |
| 22 | fahrgemeinschaft | Covoiturage | signal `fahrt_nach_planaenderung` | — | `fahrgemeinschaft/glocken.js:67` | C/F | non |
| 23 | fuhrpark | Profil Fuhrpark | comptes `fahrzeuge`, `tuevFaellig` ; signaux TÜV/Führerschein (jamais `kfzKosten` : montant) | — | `fuhrpark/hooks.js:16` | C/F | non |
| 24 | gemeinsam | Coque commune : bande du Ressort, Zentralen, ModulKopf | infrastructure | les 2 vues TB dans la bande | `gemeinsam/enteteModell.js:24-25, :49` ; `zentralen.js:22, :215, :274` | A | non |
| 25 | geraet | Autorisations de l'appareil (micro, photo) | micro pour la dictée | — | `geraet/berechtigungen.js` | F | non |
| 26 | kennzahlenSchirm | Page Kennzahlen sous Audit-Mappe (Admin) | — | taux de saisie du TB (jauge E) | `kennzahlenSchirm/logik.js:59` | E | non |
| 27 | ketten | « Ersatz vorbereiten » (chaînes de remplacement de MA) | état d'une chaîne | — | `ketten/steuerung.js:23` | G | non · **collision de mots** Ersatz ≠ Vertretung de fonction |
| 28 | konto | Mein Konto | profil principal (`account.drole`) et nom | — | `konto/nameLeerHinweis.js` | A | non |
| 29 | koordination | Teamleiter (todosall, Ziele, Überwachung) + GF (Zahlen-Cockpit, Berichte, Entscheidungen) | `KACHEL_KENNZAHLEN` ; Ziele (E) ; file unique (C) | Zielbezug lié à un Ziel (E) ; « braucht GF » vers la file (B) | `koordination/logic.js:671-694`, `kachelKennzahlen.js:34, :76`, `TeamleiterBereich.jsx:1154`, `MeineZiele.jsx:75` | B/C/E | **MAJEUR** : un « Tagesbericht » existe déjà (Bericht an die Leitung) ; Ziele du jour |
| 30 | kraftstoff | Kraftstoff-Leitstand | comptes `offen`, `belegeFehlen` (jamais `betrag`) | — | `kraftstoff/hooks.js:166` `useLeitstand` | C/F | non |
| 31 | ln | Leistungsnachweise | 8 signaux `ln_*` ; `offen/gesamt/abgelehnt` | — | `ln/postfachLage.js:93` ; `ln/management.js` (`mgmtBilanz`) | C/F | **oui** : « LN geprüft » retapé alors que le Verlauf le sait |
| 32 | lohn | Profil Lohn : calcul, Stundenzettel, Büro | (lien b) **nombre** d'actions du profil Lohn du jour, jamais un montant ni une heure | jamais | `lohn/index.js` ; `lohn/stundenzettelRegel.js:30` `BUERO_CODE = "999"` | F | **oui** : heures Büro (code 999) vs von–bis · **soumis au OUI M3** |
| 33 | ma-design | App MA « Heute » | — (Mitarbeiter = rien) | — | `ma-design/MaHeute.jsx` | — | non |
| 34 | ma-einreichen | Dépôt MA (Antrag, Krank) | — | — | `ma-einreichen/MaC2Einreichen.jsx` | — | non |
| 35 | ma-profil | Profil du MA | — | — | `ma-profil/ProfilMaquette.jsx` | — | non |
| 36 | ma-suche | Recherche du MA | — | — | `ma-suche/MaC2Suche.jsx` | — | non |
| 37 | ma | MaPlan (onglet Plan du MA) | — | — | `ma/MaPlan.jsx` | — | non |
| 38 | maB3 | Tank / Material côté MA | — | — | `maB3/MaterialMa.jsx` | — | non |
| 39 | maDesign2 | Écrans MA d'après maquette | — | — | `maDesign2/index.js` | — | non |
| 40 | maHeute | Logique MA Heute | — | — | `maHeute/logic.js` | — | non |
| 41 | maTabbar | Barre du bas MA | — | — | `maTabbar/MaNav.jsx` | — | non |
| 42 | maTabbarB2 | Données démo barre MA | — | — | `maTabbarB2/demoDaten.js` | — | non |
| 43 | maTeamB1 | Onglet Team du MA | — | — | `maTeamB1/TeamMaB1.jsx` | — | non |
| 44 | maTeamB2 | Sous-écrans Team MA | — | — | `maTeamB2/MaTeamUnterSchirm.jsx` | — | non |
| 45 | material | Materialwirtschaft + QR | `positionen`, `radar`, `nachbestellen` ; 2 signaux material | — | `material/hooks.js:17` ; bande `MaterialModulKopf.jsx:9` | C/F | non |
| 46 | mitteilungen | Mitteilungen-Zentrale, file des Anfragen | Anfragen ouvertes par profil (compte) | — | `mitteilungen/useAnfragen.js:91` | C | **oui** : même chose dans Anfragen et réserve KW |
| 47 | navigation | Fil d'Ariane, Tastenblatt | — | nommer « Mein Tagesbericht » dans le fil | `navigation/NavFaden.jsx` | A | non |
| 48 | notation | Notation & Stellungnahme (fiabilité MA) | compte des Stellungnahmen ouvertes | jamais | `notation/hooks.js:19` | C | non · **ne jamais croiser** une note de MA et un rapport bureau |
| 49 | notifications | Cloche, push, Postfach | — | rappel « Tagesbericht offen » ; moins de cloches (C) | `notifications/repository.js:43` ; `postfach.js:300` | B/C | **oui** : rappel en double cloche + Lage |
| 50 | papierkorb | Corbeille | — | — (le TB ne supprime jamais, il archive) | `papierkorb/logic.js` | — | non |
| 51 | pflichten | Couverture des Pflichten (lecture) | signal `pflicht_vor_einsatz` (verwaltung) | — | `pflichten/index.js:9` | C | non |
| 52 | phasec | Hôte des écrans Phase C | — | — | `phasec/PhaseCSchirme.jsx` | — | non |
| 53 | postfachDomaenen | Boîte commune par domaine (zu erledigen, Zeitraum, Abdeckung) | « zu erledigen » par domaine = candidats de la réserve KW | — | `postfachDomaenen/quellen.js:103` (`lohnEintraege` `:87` **M3**) | C | **oui** : seconde liste « à faire » |
| 54 | projekte | Projekte & Nachträge, LV | Nachträge ouverts (projektmanager) | — | `projekte/logic.js` ; `sucheQuellen.js:21` | C/F | non |
| 55 | projektierung | Sicherungsplanung | modèle du schalter ; « heute zu tun » | — | `projektierung/schalter.js:39, :159, :184-229` | A (modèle)/C | non |
| 56 | pwa | Mise à jour, registre des saisies en cours | — | (le TB enregistre seul : rien à ajouter) | `pwa/neue-version.js:19` | A | non |
| 57 | rechte | Rechte-Matrix, ModuleJeProfil | `sonder.vollzugriff` (via `lib/roles.js:832-833`) | — | `rechte/RechteMatrix.jsx`, `ModuleJeProfil.jsx` | A | non · vues TB absentes de la matrice (voulu) |
| 58 | rueckgaengig | Rückgängig d'une suppression | — | — | `rueckgaengig/RueckgaengigLeiste.jsx:22` | — | non |
| 59 | schale | Coque mobile (non montée), semaine visée | — | — | `schale/wochenziel.js` | — | non |
| 60 | smart | Lage, Josan-Band, Morgen/Abend, Bilanz, LageZiele | « Heute zuerst » (Geplant) ; Abend | une tuile « Tagesbericht heute » dans la Lage (B/C) | `smart/morgenAbend.js:49, :85` ; `components/LageZiele.jsx` | B/C/F | **oui** : « rendre compte le soir » = Erledigt |
| 61 | stammdaten | Stammdaten (MA, Verträge, ArbZG) | — | — | `stammdaten/StammdatenSchirm.jsx` ; `lib/roles.js:966` `FUNKTIONEN_WRITE_SERVER` | D | non · **collision** : « Funktionen » du MA ≠ fonctions du bureau |
| 62 | statistik | Statistiker : Kosten, Rentabilität | compte `ohneErloes` (jamais un montant) | — | `statistik/useFirmenErgebnisse.js:22` | C/F | non · coûts Lohn **M3** |
| 63 | suche | Recherche par module | — | — (le TB n'est pas cherchable : privé) | `suche/ziel.js` | — | non |
| 64 | **tagesbericht** | Le rapport du jour (Stufe A) | — | — | `tagesbericht/schalter.js`, `…basis.sql:162` | A | — |
| 65 | todo | Meine Aufgaben (3 sources, auto-recensement) + « BERICHT AN DIE LEITUNG » | tâches dues ce jour → Geplant ; faites ce jour → Erledigt | « passer une tâche à un collègue » (B) ; signal → tâche (C) | `todo/logic.js:326` ; `components/TodoEcke.jsx:153-158` ; App.jsx:6122-6127 | B/C/F | **MAJEUR** (voir §2.2) |
| 66 | tutorial | Lecteur de chapitres | — | chapitre TB / information DSGVO à la 1re ouverture | `tutorial/TutorialSpieler.jsx` | A | non |
| 67 | tutorial-integriert | Visite sur place d'un écran | — | visite des 2 vues TB | `tutorial-integriert/SeitenFuehrung.jsx` | A | non |
| 68 | unterkunft | Unterkunft | signal `unterkunft_fehlt` ; Bedarf | — | `unterkunft/glocken.js:88` | C/F | non |
| 69 | verlauf | Journal (qui a fait quoi) | actions du jour de **la personne elle-même** par domaine → brouillon | — (aucun texte du TB au journal) | `lib/verlauf.js:368-377, :427` ; `verlauf/lohnMaske.js` | F | **oui** : l'Erledigt redit le journal |
| 70 | verwaltung | RH : Dokumente, Schulungen, Urlaub, Kosten, Plansperre | `nichtPlanbar`, `dokLaeuftAb`, 4 signaux verwaltung | — | `verwaltung/hooks.js:23` ; `urlaubFreigabenLesen.js` | C/F | non · part Urlaub **M3** |
| 71 | zeitMeldung | Heures : jour non planifié, réclamation (MA) | — | jamais | `zeitMeldung/logic.js:31` | — | **soumis au OUI M3** |
| 72 | zeitbefund | Saisie des heures centralisée (Ist) | — | jamais | `zeitbefund/leser.js:55` | — | **oui** si un compte bureau y a des heures · **soumis au OUI M3** |

Note : « Stundenzettel » n'est pas un dossier ; sa règle vit dans `lohn/stundenzettelRegel.js` (ligne 32, **M3**).

### 2.1 Les modules de paie (tous **soumis au OUI M3**)
lohn, abwesenheit, zeitbefund, zeitMeldung, Stundenzettel (`lohn/stundenzettelRegel.js`), et les parts paie de : abschluss, antraege (Vorschuss), durchfuehrung (`krankZurueck`), dateien (`lohnexport`), postfachDomaenen (`lohnEintraege`), statistik (coûts Lohn), verwaltung (Urlaub), cockpitMetier (ligne lohn), file unique (`lohn_ist_abweichung`, `monat_nicht_abschliessbar`, `lohn_abrechnung_ungesehen`). Seuls deux liens sont prévus, lecture seule : (a) absences validées → préremplir Urlaub/Krank ; (b) **nombre** d'actions du profil Lohn → brouillon. Jamais de montant, jamais d'heure de paie, jamais d'écriture.

### 2.2 Les doubles saisies à éviter (ce que la personne écrit déjà ailleurs)
1. **« Bericht an die Leitung » (période Tag = « Tagesbericht »)** dans Meine Aufgaben (`TodoEcke.jsx:153-158`, `koordination/logic.js:694`) : même lecteur (GF, Teamleiter), même rythme, même nom. Sans décision, un compte bureau écrit deux rapports du jour.
2. **Ziele du jour/semaine** (`TeamleiterBereich.jsx:1154`, `MeineZiele.jsx:75`, `LageZiele.jsx`) vs « Zielbezug » et l'étape E.
3. **Meine Aufgaben** (deadlines, organisation proposée) vs « Geplant ».
4. **Morgen/Abend de la Lage** (`smart/morgenAbend.js`) vs « Erledigt ».
5. **Bücher de la Dokumentation** (`dokumentation/repository.js:533`) et **Verlauf** vs « Erledigt » : ce que l'app sait déjà doit être proposé, pas retapé (F).
6. **Bautagebuch / Behinderungen** (Einsatzleitung) vs « Hindernisse ».
7. **Fil Dispo-Team / Empfehlung** vs Rückmeldung GF (B) : une seule place pour le dialogue.
8. **Trois listes « à faire »** : Postfach par domaine, file des Anfragen, réserve KW (C) ; plus la cloche.
9. **Urlaub/Krank** déjà dans abwesenheit / Urlaub Verwaltung / Bürotage (**M3**).
10. **Heures** : Stundenzettel code Büro 999, zeitbefund, vs von–bis du rapport (**M3** ; les heures du TB n'entrent dans aucun calcul).
11. **Deux lecteurs GF** : « Berichte » (BerichtEingang) et « Tagesberichte Team ».
12. Collisions de mots, pas de données : « Funktionen » (Stammdaten du MA) vs fonctions du bureau ; « Ersatz » (ketten) vs « Vertretung ».

---

## 3. Ce qui est déjà en place pour le branchement

### 3.1 `src/legacy/App.jsx` (22 520 lignes ; loi : remplacer, jamais insérer ; jeton)
| Ligne | Quoi | Usage pour le TB |
|---|---|---|
| 716 | imports de la Projektierung (`faul(import())` + `projektierungMenue`, `projektierungNav`) sur UNE ligne | modèle de la ligne d'import A10 |
| 3426-3500 | `NAVG` : SMART `:3440`, GESCHÄFTSFÜHRUNG `:3441` (Zahlen-Cockpit, **Berichte**), KOORDINATION `:3444` (koord, todosall, **Ziele**, Überwachung), MEINE AUFGABEN `:3464`, TEAM/Mein Konto `:3500` | le groupe TAGESBERICHT n'y entre pas : `tagesberichtNav` l'insère avant « Mein Konto » |
| 3790-3800 | calcul du menu : `ansichtenVon(wirksam)` puis `projektierungMenue(menu,wirksam)` | point d'appel de `tagesberichtMenue(…, {istHauptprofil, istLeitung})` ; A10 doit vérifier que `account` y est à portée pour `istHauptprofil` |
| 4040 | `const NAV=projektierungNav((…NAVG…)(),allow, …)` | point d'appel de `tagesberichtNav` (composer les deux) |
| 5683 | `<ZentraleBand view={view} nav={NAV} go={go}/>` | la bande lit `useModulBand(view)` |
| 6016-6018 | `view==="projektierung"&&<ProjektierungBereich …/>` | modèle de la ligne de vue |
| 6075 / 6101 / 6122-6127 / 6132 | Teamleiter / GfCockpit (berichte) / todos (AufgabeSchirm + TodoEcke) / konto | voisins à ne pas toucher en Stufe A |

### 3.2 La bande du Ressort
- `gemeinsam/enteteModell.js:49` `useModulBandMelden(view, daten)` ; `:43` `useModulBand(view)` lit **seulement si `enteteVueAn(view)`**.
- `:24-25` `ENTETE_ALLE_SCHALTER = "ui:entete_alle_1123"`, `ENTETE_ALLE_VIEWS = ["material","matverfolgung","fahrgemeinschaft","msgs","ln","projektierung","lage"]` : **`tagesbericht` et `tagesberichte_team` n'y sont pas** → `enteteVueAn` rend toujours `false` pour elles ; les écrans TB annoncent (`MeinTagesbericht.jsx:164`, `TagesberichteTeam.jsx:139`) mais la bande ne les porte jamais ; le repli (onglets dans l'écran, `MeinTagesbericht.jsx:52`, `TagesberichteTeam.jsx:138`) s'affiche. Fonctionne, mais la bande « modèle Personal » ne viendra qu'en remplaçant la ligne 25 (fichier commun hors du périmètre des lots A) ou par une sous-clé.
- `TagesberichteTeam.jsx:139` annonce même sous AUS de la bande (pas de `null`) : sans effet visible (`useModulBand` filtre), à noter pour la relecture T10.
- `gemeinsam/zentralen.js:22` `ZENTRALEN` : aucune Zentrale ne contient les vues TB ; la bande accepte un Ressort de repli `zentrale:{id,linie,titel,satz}` (`enteteModell.js:38`, utilisé par la Projektierung).

### 3.3 Les schalter
- Modèle `projektierung/schalter.js` : clé principale `:35-41` + **sous-clés subordonnées** (`kastenSiplaAn` `:48` = principale ET sous-clé) + hook `useProjektierungSchalter` `:229` (`useSyncExternalStore(kartenAnkunft, …)`) qui re-rend à l'arrivée d'une nouvelle carte.
- `tagesbericht/schalter.js` suit le modèle mais lit par `lib/schalterKarte.js:29` (lecteur pur posé par `data/backendFlag.js:20`, même carte) et **n'a pas de hook d'abonnement** : la clé posée, le menu n'apparaît qu'au rendu suivant. Pour les étapes B–G, reprendre le patron « sous-clé ⇒ principale ET sienne ».
- Autres schalter de modules utiles : `koordination/kachelKennzahlen.js:25` (`koordination:bericht_kennzahlen`), `cockpitMetier/schalter.js` (`cockpit:metier`), `kennzahlenSchirm/schalter.js`, `mitteilungen/schalter.js`, `assistent/josanSchalter.js:16` (`josan.*`, valeur « ein »), `bautagebuch/logic.js:15`.

### 3.4 `src/lib/roles.js`
`DISPO_ALLOW` `:198` (inchangé, voulu) ; `istProfil` `:564` ; `ansichtenVon` `:570` ; `istAdmin` = `sonder.vollzugriff` `:832-833` (défaut master, chefin) ; `KEIN_PROFIL` `:900` ; `droleListe` `:904` ; `DROLE_ORDER` `:13` (14 profils de bureau). Aucun droit neuf nécessaire pour B–G.

### 3.5 Le registre des clés `read_from`
- Fiches : `docs/schalter/*.md` (771 fichiers) — **`tagesbericht-modul.md` absente** à cette tête (A10).
- Gardes serveur : `docs/schalter/ETAT-CIBLE.json` + `sonde-etat-cible.sql/.mjs` (sonde de dérive, `src/data/schalterEtatCible.js`). La RPC du TB lit `read_from["tagesbericht:modul"]` (`…basis.sql:223`) : **il faut une entrée dans ETAT-CIBLE.json** (prod `null`, staging `null`, `valeur_ein: "an"`), sinon la sonde ne connaît pas cette garde. Pas encore faite.

---

## 4. Le concept de l'axe : règles d'intégration

1. **Lire, jamais écrire ailleurs.** Le TB lit les modules par leurs hooks/fonctions existants ; il n'écrit que dans ses tables. Un module ne lit jamais le texte d'un rapport (privé : personne et leitung).
2. **Un fait = une place.** Ce que l'app sait (Verlauf, file unique, tuiles) est **proposé** dans le brouillon, jamais exigé ; la personne valide. Ce qu'elle écrit déjà ailleurs (Bericht an die Leitung, Ziele, Aufgaben) n'est pas redemandé : on lie.
3. **Le propriétaire du signal est déjà décidé** (`besitzer` de `ENTSCHEIDUNG_REGELN`). L'étape C ne crée pas de second propriétaire ; `tagesbericht_signale` ne fait que dire *dans quelle fonction et quelle tâche* le fait tombe. Si la fonction a un remplaçant daté ce jour-là, le fait suit l'affectation en vigueur (T3).
4. **« Non mesuré » ≠ zéro** (règle de `kachelKennzahlen.js`) : une source non lue s'affiche « nicht gelesen », jamais 0.
5. **Aucun montant, aucune heure de paie** : liste blanche de clés (pas de `betrag`, `kfzKosten`, `kosten`, `summe`, `stunden` de lohn, `gewinn`). Le filtre `GELD_SCHLUESSEL` (`koordination/logic.js`) sert de garde.
6. **Mitarbeiter = rien** : aucun module `ma*` n'est branché ; un compte Mitarbeiter n'atteint aucune vue ni RPC.
7. **Chaque branchement a sa sous-clé**, subordonnée à `tagesbericht:modul`. Clé absente : l'écran d'hier, mêmes objets.
8. **Refus** : un signal dont le `besitzer` n'a aucune fonction mappée ne devient pas une tâche (il reste dans la file unique) ; un module en lecture tombée ne bloque pas l'enregistrement du jour.

---

## 5. Ce que voit chaque rôle

| Rôle | Ce qu'il voit de l'intégration |
|---|---|
| Personne de bureau (profil principal) | Dans « Mein Tagesbericht » : sous chaque tâche, les comptes et signaux de SA fonction (lecture seule, lien « Öffnen » vers la vue `ziel`) ; plus tard la proposition de brouillon tirée de SES actions du jour. Rien des autres. |
| Remplaçant (vertretung datée) | Les signaux de la fonction remplacée **ce jour-là** seulement, et « Funktion zu besetzen » ; jamais le statut privé ni le texte du titulaire. |
| GF (chefin) / Admin (master) = `sonder.vollzugriff` | Team-Cockpit, Kalender, lecteur, référentiel, et la table de correspondance signal → fonction → tâche (onglet Stamm). Les deux lecteurs (« Berichte » et « Tagesberichte Team ») existent côte à côte tant que la question 1 n'est pas tranchée. |
| Autres profils de bureau sans principal | Rien de neuf (un compte multi-profils écrit une fois, depuis son principal). |
| Mitarbeiter | Rien. |

---

## 6. Les données et le serveur

- **Aucune table neuve pour C** : `tagesbericht_signale` existe (vide). Il manque seulement une RPC de lecture « signaux du jour pour mes fonctions » **ou** (préférable, moins de serveur) un calcul client : la file unique est déjà calculée côté client (`lib/entscheidungen.js`), le client croise `besitzer`/`regel` avec `stamm.signale`.
- **Proposition à trancher** (question 5) : une colonne `profil` (drole) sur `tagesbericht_funktionen` éviterait de mapper 33 signaux à la main ; c'est une migration (lot à part, M3).
- **Comptes** : calculés au client par les hooks existants, jamais stockés dans le jour (sinon une donnée d'un autre module vivrait dans le rapport). Exception possible pour F : la personne *accepte* une phrase proposée, qui devient son texte.
- **Brouillon (F)** : lire `state:eventlog_tag_<jour>` filtré sur l'acteur courant seulement (`lib/verlauf.js:368, :427`) ; masque Lohn existant (`verlauf/lohnMaske.js`). Lien (b) **M3**.
- **Absences (a)** : lecture de l'Abwesenheit validée — seulement si la personne de bureau a une fiche Personal ; sinon aucun lien possible (question 3). **M3**.
- Le TB n'écrit rien au Verlauf (texte privé) ; la trace serveur reste celle des RPC (`korrekturen`).
- Registre : fiche `docs/schalter/tagesbericht-modul.md` + entrée `ETAT-CIBLE.json` pour chaque clé lue par le serveur.

---

## 7. Clés et ordre de branchement recommandé (le moins risqué d'abord)

| Ordre | Lot | Sous-clé proposée (subordonnée à `tagesbericht:modul`) | Contenu | Risque |
|---|---|---|---|---|
| 0 | A10 | `tagesbericht:modul` | App.jsx `:716`, `:3800`, `:4040`, ligne de vue près de `:6016` (remplacements) ; fiche ; entrée ETAT-CIBLE | faible (déjà conçu) |
| 1 | A+ | `ui:entete_alle_1123` (existante) | ajouter les 2 vues à `enteteModell.js:25` (remplacement d'une ligne) + Ressort de repli | très faible, visuel |
| 2 | C1 | `tagesbericht:sprung` | lien « Öffnen » par tâche vers la vue `ziel` du module (aucune donnée lue) | très faible |
| 3 | C2 | `tagesbericht:kennzahlen` | comptes en lecture seule (KACHEL_KENNZAHLEN, METIER_KENNZAHLEN hors lohn) dans le Tag et le Team-Cockpit | faible, lectures en plus |
| 4 | C3 | `tagesbericht:vorrat_kw` | signaux → tâches proposées via `tagesbericht_signale` (GF mappe dans Stamm) ; moins de cloches | moyen (3 listes « à faire ») |
| 5 | B | `tagesbericht:team_dispo` | Verweis « tagesbericht » dans Dispo-Team (`VERWEIS_TYPEN`), « braucht GF », Termin Zielgespräch (`useTermine`) | moyen (fil vs champ) |
| 6 | D | `tagesbericht:funktionen_leben` | remplaçants, Übergabe, échéances (T3) | moyen |
| 7 | E | `tagesbericht:ziele` | lien Zielbezug ↔ Ziele de la Koordination (même magasin) | élevé si objectifs neufs |
| 8 | F | `tagesbericht:entwurf` (+ `josan.*`) | brouillon Verlauf/Dokumentation/Morgen-Abend, dictée | élevé (qualité, DSGVO) |
| 9 | G | `tagesbericht:ketten` | chaînes, Lehren | élevé |
| 10 | M3 | `tagesbericht:abwesenheit_lesen` (a), `tagesbericht:lohn_zaehlen` (b) | lecture seule | **soumis au OUI M3** |

Et, **avant l'ordre 4 au plus tard**, la décision sur le « Bericht an die Leitung » (question 1) : sinon chaque étape ajoute une saisie au lieu d'en retirer.

---

## 8. Risques et ce qui est soumis au OUI de M3

- **Deux « Tagesbericht » dans l'app** (Koordination et module) : confusion de nom pour les comptes bureau et la GF dès que la clé est AN. Risque d'adoption n°1.
- **Leistungskontrolle (DSGVO / BetrVG §87)** : croiser présence Dispo-Team, Verlauf et rapport permet de surveiller une personne. Règle : le brouillon F ne lit que les actions de la personne, pour elle ; la GF ne voit jamais le brouillon non validé ni les comptes Verlauf d'une personne.
- **Charge** : chaque lecture de comptes monte des hooks lourds (Leitstand, Verwaltung, Fuhrpark, Material) ; à monter seulement dans la vue Tag ouverte, comme `BerichtKennzahlenBand`.
- **Pas de hook d'abonnement** dans `tagesbericht/schalter.js` (vs `useProjektierungSchalter`) : affichage retardé après pose de clé.
- **Garde serveur hors du registre** (`ETAT-CIBLE.json`) : dérive non détectée.
- **Soumis au OUI M3** : tout ce qui est en §2.1 ; en particulier les liens (a) et (b), la lecture de `state:buero`/Bürotage, le code Büro 999, et toute sous-clé qui lirait abwesenheit, lohn, zeitbefund, zeitMeldung ou Stundenzettel.

---

## 9. Liens avec les autres axes

- **T1 Team Dispo** : Verweis neuf `tagesbericht` dans `dispoteam/logic.js:58` ; un seul fil pour la Rückmeldung (doublon n°7).
- **T2 réserve KW** : catalogue = `ENTSCHEIDUNG_REGELN` (33 règles, `besitzer`, `ziel`) ; table = `tagesbericht_signale` ; doublons n°3 et n°8.
- **T3 fonctions vivantes** : le signal suit l'affectation datée ; collision « Funktionen »/« Ersatz ».
- **T4 objectifs** : Ziele de la Koordination existent déjà (doublon n°2) ; jauge dans `kennzahlenSchirm`.
- **T5 saisie éclair / Josan** : sources du brouillon = Verlauf, Dokumentation, Morgen/Abend ; dictée `assistent/stimme.js`.
- **T6 chaînes / apprentissage** : `ketten`, `erfahrung` ; Hindernis récurrent → Lehre.
- **T8 serveur / DSGVO** : ETAT-CIBLE, Leistungskontrolle, lecture des seules actions propres.
- **T9 expérience par rôle** : deux lecteurs GF, deux « Tagesbericht » ; place dans la Lage.
- **T10 relecture Stufe A** : `ENTETE_ALLE_VIEWS` sans les vues TB ; `TagesberichteTeam.jsx:139` annonce sans garde ; pas de hook d'abonnement ; fiche et ETAT-CIBLE manquants.

---

## 10. Questions pour le propriétaire (5)

1. Le « **Bericht an die Leitung** » (période Tag, nommé « Tagesbericht ») de Meine Aufgaben : pour un compte bureau dont la clé est AN, on le **garde**, on le **renomme** (« Meldung an die Leitung »), ou « Mein Tagesbericht » le **remplace** ?
2. Les objectifs de l'étape E sont-ils **les Ziele existants** de la Koordination (même magasin) ou des objectifs neufs ?
3. Une personne de bureau a-t-elle aussi une **fiche Personal** (Bürotage, Stundenzettel code 999, Urlaub) ? Sans fiche, le lien (a) n'a pas d'objet. (**M3**)
4. La **bande du Ressort** pour les deux vues TB : dès la Stufe A (une ligne de `enteteModell.js`) ou plus tard ?
5. Les signaux arrivent-ils **seuls par profil** (une colonne `profil` sur les fonctions, migration) ou la **GF mappe** chaque signal dans le référentiel ?
