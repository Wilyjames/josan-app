# Catalogue des Abläufe tiré du code (ABL, 16.12.2026)

> GÉNÉRÉ par `scripts/ablaeufe-1216/code-scannen.mjs` — ne pas modifier à la main. Règle de la Chefin : les Abläufe ne viennent que du code réel ; le responsable est un profil, jamais une personne.

## Méthode

- **Geste** : une fonction qui écrit (supabase `insert`/`update`/`upsert`/`delete`, une RPC que les migrations ne déclarent pas `stable`/`immutable`, ou `sSet`) et qu'un écran `.jsx` atteint par ses imports (jusqu'à 5 modules intermédiaires). Une fonction qui écrit sans écran = tâche du système, hors Planspiel.
- **Schritt** = exactement un geste. **Ablauf** = les gestes d'un même objet du code (l'objet exporté, sinon le fichier), dans l'ordre de vie de leurs verbes (créer → traiter → décider → clore).
- **Profil** = le droit trouvé dans le code (`darfSchreiben`, `rechte.fehler`, `rechtOderStandard`, `SCHREIB_BEREICHE` de `src/lib/roles.js`), cherché dans cet ordre : le geste ; ses appelants ; la fonction de l'écran qui porte l'appel ; le domaine du module du geste (clé de `SCHREIB_BEREICHE`, ou la table `MODUL_BEREICH` du script) ; le domaine lu dans le chemin (`PFAD_BEREICH`, fichiers partagés de `src/lib`) ; un droit écrit ailleurs dans le fichier ; le domaine du module de l'écran. Les commentaires ne comptent jamais.
- Écran du Mitarbeiter → « mitarbeiter ». Écran réservé à l'Administrator (`DISPO_ALLOW` : « diagnose » exclusif, Rechte, Verhalten) → « master ». Écran de session (AuthGate) → « jedes ».
- **« jedes »** : un droit que tous les profils du bureau portent (Nachrichten, Meldungen, Koordination, Dokumentation). Chacun le fait pour lui-même ; le Schritt n'est distribué à aucun Mein Zwilling (pas de doublon).
- **Le profil choisi** est le profil métier du domaine (`NAH` du script) ; les autres profils qui ont le même droit, hors Leitung (master, chefin), sont notés « peut aussi ». Le responsable est toujours un profil, jamais une personne ni un compte.
- Les primitives d'écriture (`src/lib/storage.js` : `sSet` lui-même, `src/supabase.js`) sont le support, pas un geste : leurs appelants le sont.
- Les fichiers de paie ne sont jamais ouverts ; un geste d'un domaine de paie reste un Schritt en titre seul, gris.

## Totaux

| | nombre |
|---|---|
| fichiers lus | 5858 |
| fonctions qui écrivent | 751 |
| gestes (atteints par un écran) = Schritte | 458 |
| tâches du système (aucun écran) | 293 |
| gestes couverts par un Ablauf | 458 / 458 = 100 % |
| Abläufe | 136 |
| Schritte en titre seul (paie) | 1 |

**Où le droit a été trouvé** : module de l'écran 1, fichier 26, geste 12, chemin du fichier 27, appelant 17, écran Administrator 5, module 367, écran du Mitarbeiter 2, aucun 1.

**Schritte par profil**

| profil | Schritte |
|---|---|
| master | 11 |
| chefin | 2 |
| teamleiter | 2 |
| einsatzleiter | 45 |
| statistiker | 15 |
| kraftstoff | 14 |
| fuhrpark | 22 |
| verwaltung | 96 |
| lohn | 1 |
| material | 24 |
| lnb | 24 |
| projektmanager | 23 |
| unterkunft | 26 |
| fahrgemeinschaft | 21 |
| qm | 5 |
| mitarbeiter | 23 |
| jedes | 103 |
| — | 1 |

## Module abschluss

| Ablauf | Schritt | geste (fichier:ligne) | écran | profil | peut aussi | droit |
|---|---|---|---|---|---|---|
| Kv | 1. Schliessen (Lohn, titre seul) | — | — | lohn | — | paie : jamais lue |

## Module abwesenheit

| Ablauf | Schritt | geste (fichier:ligne) | écran | profil | peut aussi | droit |
|---|---|---|---|---|---|---|
| Abwesenheit | 1. Zeilen Schreiber | `src/modules/abwesenheit/repository.js:304` | `src/modules/abwesenheit/components/MaAntragZurueckziehen.jsx:56` | mitarbeiter | — | abwesenheit (module, `src/lib/roles.js:1543`) |

## Module anschlaege

| Ablauf | Schritt | geste (fichier:ligne) | écran | profil | peut aussi | droit |
|---|---|---|---|---|---|---|
|  anschlaege Repository Roh | 1. Aendern | `src/modules/anschlaege/repository.js:213` | `src/modules/anschlaege/components/SchwarzesBrett.jsx:257` | verwaltung | teamleiter, einsatzleiter, material, unterkunft, projektmanager | anschlaege (module, `src/lib/roles.js:1372`) |
|  anschlaege Repository Roh | 2. Lesung Zuruecknehmen | `src/modules/anschlaege/repository.js:298` | `src/modules/anschlaege/components/SchwarzesBrett.jsx:120` | verwaltung | teamleiter, einsatzleiter, material, unterkunft, projektmanager | anschlaege (module, `src/lib/roles.js:1372`) |
|  anschlaege Repository Roh | 3. Als Gelesen | `src/modules/anschlaege/repository.js:420` | `src/modules/anschlaege/components/SchwarzesBrett.jsx:107` | verwaltung | teamleiter, einsatzleiter, material, unterkunft, projektmanager | anschlaege (module, `src/lib/roles.js:1372`) |
|  anschlaege Repository Roh | 4. Migriere Vom Legacy | `src/modules/anschlaege/repository.js:441` | `src/legacy/App.jsx:1517` | verwaltung | teamleiter, einsatzleiter, material, unterkunft, projektmanager | anschlaege (geste, `src/modules/anschlaege/repository.js:471`) |
|  anschlaege Repository Roh | 5. Loeschen | `src/modules/anschlaege/repository.js:323` | `src/modules/anschlaege/components/SchwarzesBrett.jsx:208` | verwaltung | teamleiter, einsatzleiter, material, unterkunft, projektmanager | anschlaege (module, `src/lib/roles.js:1372`) |

## Module antraege

| Ablauf | Schritt | geste (fichier:ligne) | écran | profil | peut aussi | droit |
|---|---|---|---|---|---|---|
| Kv | 1. Antrag Stellen | `src/modules/antraege/repository.js:302` | `src/modules/antraege/components/MaSonstigeAntraege.jsx:246` | mitarbeiter | — | antraege (module, `src/lib/roles.js:1540`) |
| Kv | 2. Tausch Kollege Antwort | `src/modules/antraege/repository.js:463` | `src/modules/antraege/components/MaSonstigeAntraege.jsx:416` | mitarbeiter | — | antraege (module, `src/lib/roles.js:1540`) |
| Kv | 3. Antrag Bearbeiten | `src/modules/antraege/repository.js:505` | `src/modules/antraege/components/SonstigeAntraegeBereich.jsx:85` | verwaltung | teamleiter, einsatzleiter, lohn | antraege (module, `src/lib/roles.js:1540`) |
| Kv | 4. Tausch Umsetzen | `src/modules/antraege/repository.js:679` | `src/modules/antraege/components/SonstigeAntraegeBereich.jsx:95` | verwaltung | teamleiter, einsatzleiter, lohn | antraege (module, `src/lib/roles.js:1540`) |
| Kv | 5. Genehmigung Zuruecknehmen | `src/modules/antraege/repository.js:971` | `src/modules/antraege/components/SonstigeAntraegeBereich.jsx:123` | verwaltung | teamleiter, einsatzleiter, lohn | antraege (module, `src/lib/roles.js:1540`) |
| Kv | 6. Tausch Zurueckziehen | `src/modules/antraege/repository.js:1058` | `src/modules/antraege/components/MaSonstigeAntraege.jsx:446` | mitarbeiter | — | antraege (module, `src/lib/roles.js:1540`) |
| Kv | 7. Abzug Stornieren | `src/modules/antraege/repository.js:1155` | `src/legacy/App.jsx:9693` | verwaltung | teamleiter, einsatzleiter, lohn | antraege (module, `src/lib/roles.js:1540`) |
| Kv | 8. Antrag Loeschen | `src/modules/antraege/repository.js:1248` | `src/legacy/App.jsx:9693` | verwaltung | teamleiter, einsatzleiter, lohn | antraege (module, `src/lib/roles.js:1540`) |
| Kv | 9. Antrag Wiederherstellen | `src/modules/antraege/repository.js:1306` | `src/modules/antraege/components/SonstigeAntraegeBereich.jsx:330` | verwaltung | teamleiter, einsatzleiter, lohn | antraege (module, `src/lib/roles.js:1540`) |
| Kv | 10. Checkin Buchen | `src/modules/antraege/repository.js:1566` | `src/modules/antraege/components/MaSonstigeAntraege.jsx:77` | mitarbeiter | — | antraege (module, `src/lib/roles.js:1540`) |
| Antraege | 1. Seede Demo Sonstige Antraege | `src/modules/antraege/repository.js:1833` | `src/legacy/App.jsx:1475` | verwaltung | teamleiter, einsatzleiter, lohn | antraege (module, `src/lib/roles.js:1540`) |

## Module audit

| Ablauf | Schritt | geste (fichier:ligne) | écran | profil | peut aussi | droit |
|---|---|---|---|---|---|---|
|  roh | 1. Nachfassen | `src/modules/audit/nachfassenRepository.js:98` | `src/modules/audit/components/QmUebersicht.jsx:143` | qm | — | audit_mappe (module, `src/lib/roles.js:1695`) |

## Module bestaetigung

| Ablauf | Schritt | geste (fichier:ligne) | écran | profil | peut aussi | droit |
|---|---|---|---|---|---|---|
|  bestaetigung Namen Roh | 1. Umhaengen | `src/modules/bestaetigung/namenUmhaengen.js:54` | `src/legacy/App.jsx:3050` | einsatzleiter | — | bestaetigung (module, `src/lib/roles.js:1101`) |
|  bestaetigung Repository Roh | 1. Bloecke Verschieben | `src/modules/bestaetigung/repository.js:515` | `src/legacy/App.jsx:8556` | einsatzleiter | — | bestaetigung (module, `src/lib/roles.js:1101`) |
|  bestaetigung Repository Roh | 2. Zeile Entfernt | `src/modules/bestaetigung/repository.js:601` | `src/legacy/App.jsx:9483` | einsatzleiter | — | bestaetigung (module, `src/lib/roles.js:1101`) |
|  bestaetigung Repository Roh | 3. Zuruecknehmen | `src/modules/bestaetigung/repository.js:459` | `src/legacy/App.jsx:12825` | einsatzleiter | — | bestaetigung (module, `src/lib/roles.js:1101`) |
|  rueck Repository Roh | 1. Erfassen | `src/modules/bestaetigung/repository.js:684` | `src/legacy/App.jsx:13314` | einsatzleiter | — | bestaetigung (module, `src/lib/roles.js:1101`) |
|  rueck Repository Roh | 2. Verwerfen | `src/modules/bestaetigung/repository.js:924` | `src/legacy/App.jsx:3946` | einsatzleiter | — | bestaetigung (module, `src/lib/roles.js:1101`) |
|  rueck Repository Roh | 3. Fall Erledigt | `src/modules/bestaetigung/repository.js:952` | `src/modules/bestaetigung/components/UnbestaetigtBoard.jsx:886` | einsatzleiter | — | bestaetigung (module, `src/lib/roles.js:1101`) |
|  rueck Repository Roh | 4. Zuruecknehmen | `src/modules/bestaetigung/repository.js:803` | `src/legacy/App.jsx:12825` | einsatzleiter | — | bestaetigung (module, `src/lib/roles.js:1101`) |
| Kv | 1. List | `src/modules/bestaetigung/repository.js:159` | `src/legacy/App.jsx:9006` | einsatzleiter | — | bestaetigung (module, `src/lib/roles.js:1101`) |
| Bestaetigung | 1. Vor | `src/modules/bestaetigung/repository.js:1114` | `src/legacy/App.jsx:14614` | einsatzleiter | — | bestaetigung (module, `src/lib/roles.js:1101`) |

## Module chat

| Ablauf | Schritt | geste (fichier:ligne) | écran | profil | peut aussi | droit |
|---|---|---|---|---|---|---|
|  chat Repository Roh | 1. Reaktivieren | `src/modules/chat/repository.js:1344` | `src/modules/chat/components/DispoPosteingang.jsx:124` | jedes | — | nachrichten (module, `src/lib/roles.js:1556`) |
|  chat Repository Roh | 2. Parse | `src/modules/chat/repository.js:1547` | `src/legacy/App.jsx:2679` | jedes | — | nachrichten (module, `src/lib/roles.js:1556`) |
|  chat Repository Roh | 3. Archivieren | `src/modules/chat/repository.js:1330` | `src/modules/chat/components/DispoPosteingang.jsx:117` | jedes | — | nachrichten (module, `src/lib/roles.js:1556`) |
| Alle Profil | 1. Setzen | `src/modules/chat/alleProfil.js:41` | `src/modules/dispoteam/komm/KommTeam.jsx:104` | jedes | — | nachrichten (module, `src/lib/roles.js:1556`) |
| Kv | 1. Senden | `src/modules/chat/repository.js:406` | `src/modules/chat/components/DispoChatFaeden.jsx:455` | jedes | — | nachrichten (module, `src/lib/roles.js:1556`) |
| Kv | 2. Als Gelesen | `src/modules/chat/repository.js:458` | `src/modules/chat/components/DispoChatFaeden.jsx:353` | jedes | — | nachrichten (module, `src/lib/roles.js:1556`) |
| Kv | 3. Nachricht Bearbeiten | `src/modules/chat/repository.js:490` | `src/modules/chat/components/MaChatSchichten.jsx:462` | mitarbeiter | — | nachrichten (module, `src/lib/roles.js:1556`) |
| Kv | 4. Nachricht Zuruecknehmen | `src/modules/chat/repository.js:530` | `src/modules/chat/components/MaChatSchichten.jsx:484` | mitarbeiter | — | nachrichten (module, `src/lib/roles.js:1556`) |
| Kv | 5. Lesung Zuruecknehmen | `src/modules/chat/repository.js:576` | `src/modules/chat/components/MaChatSchichten.jsx:746` | mitarbeiter | — | nachrichten (module, `src/lib/roles.js:1556`) |
| Tables | 1. Senden | `src/modules/chat/repository.js:728` | `src/modules/chat/components/DispoChatFaeden.jsx:455` | jedes | — | nachrichten (module, `src/lib/roles.js:1556`) |
| Tables | 2. Nachricht Bearbeiten | `src/modules/chat/repository.js:806` | `src/modules/chat/components/MaChatSchichten.jsx:462` | mitarbeiter | — | nachrichten (module, `src/lib/roles.js:1556`) |
| Tables | 3. Nachricht Zuruecknehmen | `src/modules/chat/repository.js:826` | `src/modules/chat/components/MaChatSchichten.jsx:484` | mitarbeiter | — | nachrichten (module, `src/lib/roles.js:1556`) |
| Tables | 4. Als Gelesen | `src/modules/chat/repository.js:849` | `src/modules/chat/components/DispoChatFaeden.jsx:353` | jedes | — | nachrichten (module, `src/lib/roles.js:1556`) |
| Tables | 5. Direkt Oeffnen | `src/modules/chat/repository.js:908` | `src/modules/chat/components/MaChatSchichten.jsx:196` | mitarbeiter | — | nachrichten (module, `src/lib/roles.js:1556`) |
| Team Server | 1. Alle Entfernen | `src/modules/chat/teamRechte.js:77` | `src/modules/dispoteam/komm/KommTeam.jsx:909` | jedes | — | nachrichten (module, `src/lib/roles.js:1556`) |

## Module data

| Ablauf | Schritt | geste (fichier:ligne) | écran | profil | peut aussi | droit |
|---|---|---|---|---|---|---|
|  planung Repository Roh | 1. Praesenz Setzen | `src/data/repositories/planung.js:1059` | `src/legacy/App.jsx:7063` | einsatzleiter | — | plan (fichier, `src/data/repositories/planung.js:708`) |
|  planung Repository Roh | 2. Praesenz Verlassen | `src/data/repositories/planung.js:1100` | `src/legacy/App.jsx:7065` | einsatzleiter | — | plan (fichier, `src/data/repositories/planung.js:708`) |
|  roh | 1. Anlegen | `src/data/repositories/auditMappe.js:180` | `src/modules/audit/components/AuditMappe.jsx:296` | qm | — | audit_mappe (module de l'écran, `src/lib/roles.js:1695`) |
| Kv | 1. Read Week | `src/data/repositories/planung.js:193` | `src/legacy/App.jsx:1525` | einsatzleiter | — | plan (fichier, `src/data/repositories/planung.js:708`) |
| Planung | 1. An | `src/data/repositories/planung.js:1685` | `src/legacy/App.jsx:717` | einsatzleiter | — | plan (fichier, `src/data/repositories/planung.js:708`) |

## Module dateien

| Ablauf | Schritt | geste (fichier:ligne) | écran | profil | peut aussi | droit |
|---|---|---|---|---|---|---|
|  dateien Repository Roh | 1. Status Setzen | `src/modules/dateien/repository.js:128` | `src/modules/anschlaege/components/SchwarzesBrett.jsx:208` | verwaltung | teamleiter, einsatzleiter, lnb, kraftstoff, fuhrpark, lohn | dateien (module, `src/lib/roles.js:1338`) |
|  dateien Repository Roh | 2. Status Entfernen | `src/modules/dateien/repository.js:214` | `src/modules/datencenter/components/DatencenterView.jsx:379` | verwaltung | teamleiter, einsatzleiter, lnb, kraftstoff, fuhrpark, lohn | dateien (module, `src/lib/roles.js:1338`) |
|  dateien Repository Roh | 3. Foto Hinzufuegen | `src/modules/dateien/repository.js:374` | `src/modules/dateien/components/BaustellenPostfach.jsx:527` | verwaltung | teamleiter, einsatzleiter, lnb, kraftstoff, fuhrpark, lohn | dateien (module, `src/lib/roles.js:1338`) |
|  dateien Repository Roh | 4. Foto Loeschen | `src/modules/dateien/repository.js:454` | `src/modules/dateien/components/BaustellenPostfach.jsx:989` | verwaltung | teamleiter, einsatzleiter, lnb, kraftstoff, fuhrpark, lohn | dateien (module, `src/lib/roles.js:1338`) |
|  dateien Repository Roh | 5. Foto Wiederherstellen | `src/modules/dateien/repository.js:572` | `src/modules/dateien/components/BaustellenPostfach.jsx:1024` | verwaltung | teamleiter, einsatzleiter, lnb, kraftstoff, fuhrpark, lohn | dateien (module, `src/lib/roles.js:1338`) |
|  dateien Repository Roh | 6. Foto Verschieben | `src/modules/dateien/repository.js:665` | `src/modules/dateien/components/BaustellenPostfach.jsx:1064` | verwaltung | teamleiter, einsatzleiter, lnb, kraftstoff, fuhrpark, lohn | dateien (module, `src/lib/roles.js:1338`) |
| Dateien | 1. Seede Demo Dateien | `src/modules/dateien/repository.js:743` | `src/legacy/App.jsx:1468` | verwaltung | teamleiter, einsatzleiter, lnb, kraftstoff, fuhrpark, lohn | dateien (module, `src/lib/roles.js:1338`) |

## Module datencenter

| Ablauf | Schritt | geste (fichier:ligne) | écran | profil | peut aussi | droit |
|---|---|---|---|---|---|---|
|  katalog Roh | 1. Katalog Beobachten | `src/modules/datencenter/katalogRepository.js:75` | `src/modules/datencenter/components/DatencenterNachweisPaket.jsx:51` | verwaltung | teamleiter, einsatzleiter, lnb, kraftstoff, fuhrpark, lohn | dateien (module, `src/lib/roles.js:1338`) |
|  register Roh | 1. Ablegen | `src/modules/datencenter/registerRepository.js:227` | `src/modules/projektierung/components/ProjektierungBereich.jsx:516` | verwaltung | teamleiter, einsatzleiter, lnb, kraftstoff, fuhrpark, lohn | dateien (module, `src/lib/roles.js:1338`) |
|  register Zeiger Roh | 1. Zeiger Setzen | `src/modules/datencenter/registerRepository.js:354` | `src/modules/datencenter/components/DatencenterSituationen.jsx:98` | verwaltung | teamleiter, einsatzleiter, lnb, kraftstoff, fuhrpark, lohn | dateien (module, `src/lib/roles.js:1338`) |
|  register Zeiger Roh | 2. Zeiger Wieder Oeffnen | `src/modules/datencenter/registerRepository.js:431` | `src/modules/datencenter/components/DatencenterSituationen.jsx:90` | verwaltung | teamleiter, einsatzleiter, lnb, kraftstoff, fuhrpark, lohn | dateien (module, `src/lib/roles.js:1338`) |
|  register Zeiger Roh | 3. Vorschlag Bestaetigen | `src/modules/datencenter/registerRepository.js:477` | `src/modules/datencenter/components/DatencenterSituationen.jsx:69` | verwaltung | teamleiter, einsatzleiter, lnb, kraftstoff, fuhrpark, lohn | dateien (module, `src/lib/roles.js:1338`) |
|  register Zeiger Roh | 4. Zeiger Setzen Viele | `src/modules/datencenter/registerRepository.js:509` | `src/modules/projektierung/components/ProjektierungBereich.jsx:516` | verwaltung | teamleiter, einsatzleiter, lnb, kraftstoff, fuhrpark, lohn | dateien (module, `src/lib/roles.js:1338`) |
| Zurueck | 1. Zurueckstellen | `src/modules/datencenter/zurueckRepository.js:57` | `src/modules/datencenter/components/DatencenterAuffaelligkeiten.jsx:66` | verwaltung | teamleiter, einsatzleiter, lnb, kraftstoff, fuhrpark, lohn | dateien (module, `src/lib/roles.js:1338`) |
| Zurueck | 2. Zurueckholen | `src/modules/datencenter/zurueckRepository.js:78` | `src/modules/datencenter/components/DatencenterAuffaelligkeiten.jsx:74` | verwaltung | teamleiter, einsatzleiter, lnb, kraftstoff, fuhrpark, lohn | dateien (module, `src/lib/roles.js:1338`) |

## Module demo

| Ablauf | Schritt | geste (fichier:ligne) | écran | profil | peut aussi | droit |
|---|---|---|---|---|---|---|
| Global | 1. Global Demo Deaktivieren | `src/modules/demo/global.js:273` | `src/modules/diagnose/components/DiagnoseView.jsx:1024` | master | — | sonder.werksreset (fichier, `src/modules/demo/global.js:58`) |
| Global | 2. Werks Reset | `src/modules/demo/global.js:619` | `src/modules/diagnose/components/DiagnoseView.jsx:1091` | master | — | sonder.werksreset (fichier, `src/modules/demo/global.js:58`) |

## Module dispoteam

| Ablauf | Schritt | geste (fichier:ligne) | écran | profil | peut aussi | droit |
|---|---|---|---|---|---|---|
| Demo | 1. Senden | `src/modules/dispoteam/gruppe.js:192` | `src/modules/dispoteam/components/DispoGruppe.jsx:72` | jedes | — | koordination (module, `src/lib/roles.js:1567`) |
| Demo | 2. Profil Setzen | `src/modules/dispoteam/gruppe.js:174` | `src/modules/dispoteam/komm/KommTeam.jsx:1254` | jedes | — | koordination (module, `src/lib/roles.js:1567`) |
| Demo | 3. Vermerken | `src/modules/dispoteam/gruppe.js:199` | `src/modules/dispoteam/components/DispoGruppe.jsx:57` | jedes | — | koordination (module, `src/lib/roles.js:1567`) |
| Demo | 4. Reagieren | `src/modules/dispoteam/gruppe.js:209` | `src/modules/dispoteam/components/DispoGruppe.jsx:93` | jedes | — | koordination (module, `src/lib/roles.js:1567`) |
| Demo | 5. Setzen | `src/modules/dispoteam/komm/chatArchiv.js:24` | `src/modules/dispoteam/komm/KommTeam.jsx:104` | jedes | — | koordination (module, `src/lib/roles.js:1567`) |

## Module dokumentation

| Ablauf | Schritt | geste (fichier:ligne) | écran | profil | peut aussi | droit |
|---|---|---|---|---|---|---|
|  dokumentation Repository Roh | 1. Regeln Speichern | `src/modules/dokumentation/repository.js:964` | `src/modules/dokumentation/components/DokumentationBereich.jsx:242` | jedes | — | dokumentation (module, `src/lib/roles.js:1504`) |

## Module durchfuehrung

| Ablauf | Schritt | geste (fichier:ligne) | écran | profil | peut aussi | droit |
|---|---|---|---|---|---|---|
|  roh | 1. Setzen | `src/modules/durchfuehrung/kontrolle.js:183` | `src/modules/durchfuehrung/components/PraesenzKontrolle.jsx:292` | einsatzleiter | teamleiter, lohn | durchfuehrung (module, `src/lib/roles.js:1106`) |
| Durchfuehrung | 1. Korrektur Kontext | `src/modules/durchfuehrung/repository.js:152` | `src/modules/durchfuehrung/components/PraesenzKontrolle.jsx:336` | einsatzleiter | teamleiter, lohn | durchfuehrung (module, `src/lib/roles.js:1106`) |

## Module einsatzsteuerung

| Ablauf | Schritt | geste (fichier:ligne) | écran | profil | peut aussi | droit |
|---|---|---|---|---|---|---|
|  bareme | 1. Wechseln | `src/modules/einsatzsteuerung/repository.js:75` | `src/legacy/App.jsx:7709` | einsatzleiter | — | plan (module, `src/lib/roles.js:1096`) |
|  faelle | 1. Entfernen Wo | `src/modules/einsatzsteuerung/repository.js:255` | `src/modules/einsatzsteuerung/components/SaatPanel.jsx:313` | einsatzleiter | — | plan (module, `src/lib/roles.js:1096`) |
|  roh | 1. Setzen | `src/modules/einsatzsteuerung/repository.js:300` | `src/legacy/App.jsx:14702` | einsatzleiter | — | plan (module, `src/lib/roles.js:1096`) |
|  roh | 2. Setzen Viele | `src/modules/einsatzsteuerung/repository.js:333` | `src/modules/einsatzsteuerung/components/GeoLauf.jsx:213` | einsatzleiter | — | plan (module, `src/lib/roles.js:1096`) |
|  roh | 3. Adresse Geaendert | `src/modules/einsatzsteuerung/repository.js:411` | `src/legacy/App.jsx:8779` | einsatzleiter | — | plan (module, `src/lib/roles.js:1096`) |
|  roh | 4. Entfernen Wo | `src/modules/einsatzsteuerung/repository.js:432` | `src/modules/einsatzsteuerung/components/SaatPanel.jsx:313` | einsatzleiter | — | plan (module, `src/lib/roles.js:1096`) |
| Saat | 1. Personalakte Saen | `src/modules/einsatzsteuerung/saat.js:626` | `src/modules/einsatzsteuerung/components/SaatPanel.jsx:195` | einsatzleiter | — | plan (module, `src/lib/roles.js:1096`) |
| Saat | 2. Personalakte Purgieren | `src/modules/einsatzsteuerung/saat.js:644` | `src/modules/einsatzsteuerung/components/SaatPanel.jsx:322` | einsatzleiter | — | plan (module, `src/lib/roles.js:1096`) |

## Module fahrgemeinschaft

| Ablauf | Schritt | geste (fichier:ligne) | écran | profil | peut aussi | droit |
|---|---|---|---|---|---|---|
|  fahrgemeinschaften | 1. Aendern | `src/modules/fahrgemeinschaft/repository.js:874` | `src/modules/fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx:212` | fahrgemeinschaft | einsatzleiter, fuhrpark | fahrgemeinschaft (module, `src/lib/roles.js:1311`) |
|  fahrgemeinschaften | 2. Bestaetigung Aufheben | `src/modules/fahrgemeinschaft/repository.js:932` | `src/modules/fahrgemeinschaft/components/FgVorschlaege.jsx:495` | fahrgemeinschaft | einsatzleiter, fuhrpark | fahrgemeinschaft (appelant, `src/modules/fahrgemeinschaft/components/FgVorschlaege.jsx:234`) |
|  fahrgemeinschaften | 3. Ablehnung Aufheben | `src/modules/fahrgemeinschaft/repository.js:962` | `src/modules/fahrgemeinschaft/components/FgVorschlaege.jsx:503` | fahrgemeinschaft | einsatzleiter, fuhrpark | fahrgemeinschaft (appelant, `src/modules/fahrgemeinschaft/components/FgVorschlaege.jsx:234`) |
|  fahrgemeinschaften | 4. Durchgefuehrt Setzen | `src/modules/fahrgemeinschaft/repository.js:1216` | `src/modules/fahrgemeinschaft/components/FgVorschlaege.jsx:484` | fahrgemeinschaft | einsatzleiter, fuhrpark | fahrgemeinschaft (appelant, `src/modules/fahrgemeinschaft/components/FgVorschlaege.jsx:234`) |
|  fahrgemeinschaften | 5. Empfang Bestaetigen | `src/modules/fahrgemeinschaft/repository.js:1247` | `src/legacy/App.jsx:20280` | fahrgemeinschaft | einsatzleiter, fuhrpark | fahrgemeinschaft (module, `src/lib/roles.js:1311`) |
|  fahrgemeinschaften | 6. Empfang Zurueckziehen | `src/modules/fahrgemeinschaft/repository.js:1292` | `src/legacy/App.jsx:20309` | fahrgemeinschaft | einsatzleiter, fuhrpark | fahrgemeinschaft (module, `src/lib/roles.js:1311`) |
|  fahrgemeinschaften | 7. Mitfahrt Absagen | `src/modules/fahrgemeinschaft/repository.js:1331` | `src/legacy/App.jsx:20324` | fahrgemeinschaft | einsatzleiter, fuhrpark | fahrgemeinschaft (module, `src/lib/roles.js:1311`) |
|  fahrgemeinschaften | 8. Storno Kaskade | `src/modules/fahrgemeinschaft/repository.js:1387` | `src/legacy/App.jsx:9034` | fahrgemeinschaft | einsatzleiter, fuhrpark | fahrgemeinschaft (module, `src/lib/roles.js:1311`) |
|  fahrgemeinschaften | 9. Aktualitaet Pruefen | `src/modules/fahrgemeinschaft/repository.js:1435` | `src/modules/fahrgemeinschaft/components/FgVorschlaege.jsx:65` | fahrgemeinschaft | einsatzleiter, fuhrpark | fahrgemeinschaft (appelant, `src/modules/fahrgemeinschaft/components/FgVorschlaege.jsx:64`) |
|  fg Regeln | 1. Setzen | `src/modules/fahrgemeinschaft/repository.js:1524` | `src/legacy/App.jsx:14702` | fahrgemeinschaft | einsatzleiter, fuhrpark | fahrgemeinschaft (module, `src/lib/roles.js:1311`) |
|  probleme | 1. Melden | `src/modules/fahrgemeinschaft/repository.js:1585` | `src/legacy/App.jsx:20207` | fahrgemeinschaft | einsatzleiter, fuhrpark | fahrgemeinschaft (module, `src/lib/roles.js:1311`) |
|  probleme | 2. Geklaert | `src/modules/fahrgemeinschaft/repository.js:1609` | `src/modules/fahrgemeinschaft/components/FgProbleme.jsx:36` | fahrgemeinschaft | einsatzleiter, fuhrpark | fahrgemeinschaft (module, `src/lib/roles.js:1311`) |
|  probleme | 3. Wieder Oeffnen | `src/modules/fahrgemeinschaft/repository.js:1638` | `src/legacy/App.jsx:4936` | fahrgemeinschaft | einsatzleiter, fuhrpark | fahrgemeinschaft (module, `src/lib/roles.js:1311`) |
|  roh | 1. Anlegen | `src/modules/fahrgemeinschaft/repository.js:116` | `src/legacy/App.jsx:4902` | fahrgemeinschaft | einsatzleiter, fuhrpark | fahrgemeinschaft (module, `src/lib/roles.js:1311`) |
|  roh | 2. Aendern | `src/modules/fahrgemeinschaft/repository.js:153` | `src/modules/fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx:212` | fahrgemeinschaft | einsatzleiter, fuhrpark | fahrgemeinschaft (module, `src/lib/roles.js:1311`) |
|  roh | 3. Einsteigen | `src/modules/fahrgemeinschaft/repository.js:281` | `src/modules/fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx:233` | fahrgemeinschaft | einsatzleiter, fuhrpark | fahrgemeinschaft (module, `src/lib/roles.js:1311`) |
|  roh | 4. Aussteigen | `src/modules/fahrgemeinschaft/repository.js:306` | `src/modules/fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx:438` | fahrgemeinschaft | einsatzleiter, fuhrpark | fahrgemeinschaft (module, `src/lib/roles.js:1311`) |
|  roh | 5. Loeschen | `src/modules/fahrgemeinschaft/repository.js:230` | `src/modules/fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx:474` | fahrgemeinschaft | einsatzleiter, fuhrpark | fahrgemeinschaft (module, `src/lib/roles.js:1311`) |
|  roh | 6. Wiederherstellen | `src/modules/fahrgemeinschaft/repository.js:353` | `src/modules/fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx:113` | fahrgemeinschaft | einsatzleiter, fuhrpark | fahrgemeinschaft (module, `src/lib/roles.js:1311`) |
|  vorschlaege | 1. Speichern | `src/modules/fahrgemeinschaft/repository.js:699` | `src/legacy/App.jsx:898` | fahrgemeinschaft | einsatzleiter, fuhrpark | fahrgemeinschaft (module, `src/lib/roles.js:1311`) |
|  vorschlaege | 2. Entfernen | `src/modules/fahrgemeinschaft/repository.js:743` | `src/legacy/App.jsx:16066` | fahrgemeinschaft | einsatzleiter, fuhrpark | fahrgemeinschaft (module, `src/lib/roles.js:1311`) |

## Module fuhrpark

| Ablauf | Schritt | geste (fichier:ligne) | écran | profil | peut aussi | droit |
|---|---|---|---|---|---|---|
|  roh | 1. Abzug Vorschlagen | `src/modules/fuhrpark/abzugTuer.js:73` | `src/legacy/App.jsx:9693` | fuhrpark | — | fuhrpark (module, `src/lib/roles.js:1098`) |
|  roh | 2. Abzug Zurueckziehen | `src/modules/fuhrpark/abzugTuer.js:108` | `src/legacy/App.jsx:9693` | fuhrpark | — | fuhrpark (module, `src/lib/roles.js:1098`) |
| Kv | 1. Speichern | `src/modules/fuhrpark/repository.js:246` | `src/legacy/App.jsx:898` | fuhrpark | — | fuhrpark (module, `src/lib/roles.js:1098`) |
| Kv | 2. Zuordnung Periode Bearbeiten | `src/modules/fuhrpark/repository.js:473` | `src/legacy/App.jsx:9693` | fuhrpark | — | fuhrpark (module, `src/lib/roles.js:1098`) |
| Kv | 3. Zuordnung Periode Loeschen | `src/modules/fuhrpark/repository.js:539` | `src/legacy/App.jsx:9693` | fuhrpark | — | fuhrpark (module, `src/lib/roles.js:1098`) |
| Kv | 4. Einstellungen Speichern | `src/modules/fuhrpark/repository.js:571` | `src/legacy/App.jsx:9693` | fuhrpark | — | fuhrpark (module, `src/lib/roles.js:1098`) |
| Kv | 5. Ereignis Speichern | `src/modules/fuhrpark/repository.js:605` | `src/legacy/App.jsx:9693` | fuhrpark | — | fuhrpark (module, `src/lib/roles.js:1098`) |
| Kv | 6. Ereignis Loeschen | `src/modules/fuhrpark/repository.js:716` | `src/legacy/App.jsx:9693` | fuhrpark | — | fuhrpark (module, `src/lib/roles.js:1098`) |
| Kv | 7. Kfz Kosten Speichern | `src/modules/fuhrpark/repository.js:745` | `src/legacy/App.jsx:9693` | fuhrpark | — | fuhrpark (module, `src/lib/roles.js:1098`) |
| Kv | 8. Kfz Kosten Loeschen | `src/modules/fuhrpark/repository.js:817` | `src/legacy/App.jsx:9693` | fuhrpark | — | fuhrpark (module, `src/lib/roles.js:1098`) |
| Kv | 9. Versicherung Speichern | `src/modules/fuhrpark/repository.js:844` | `src/legacy/App.jsx:9693` | fuhrpark | — | fuhrpark (module, `src/lib/roles.js:1098`) |
| Kv | 10. Mitarbeiter Entfernt | `src/modules/fuhrpark/repository.js:1053` | `src/modules/stammdaten/StammdatenSchirm.jsx:456` | fuhrpark | — | fuhrpark (module, `src/lib/roles.js:1098`) |
| Kv | 11. Versicherung Loeschen | `src/modules/fuhrpark/repository.js:1078` | `src/legacy/App.jsx:9693` | fuhrpark | — | fuhrpark (module, `src/lib/roles.js:1098`) |
| Kv | 12. Fuehrerschein Setzen | `src/modules/fuhrpark/repository.js:1111` | `src/modules/einsatzsteuerung/components/SaatPanel.jsx:147` | fuhrpark | — | fuhrpark (module, `src/lib/roles.js:1098`) |
| Kv | 13. Fahrzeug Dokument Loeschen | `src/modules/fuhrpark/repository.js:1190` | `src/legacy/App.jsx:9693` | fuhrpark | — | fuhrpark (module, `src/lib/roles.js:1098`) |
| Kv | 14. Fahrzeug Anfrage Stellen | `src/modules/fuhrpark/repository.js:1222` | `src/legacy/App.jsx:20421` | fuhrpark | — | fuhrpark (module, `src/lib/roles.js:1098`) |
| Kv | 15. Fahrzeug Anfrage Erledigen | `src/modules/fuhrpark/repository.js:1259` | `src/legacy/App.jsx:9693` | fuhrpark | — | fuhrpark (module, `src/lib/roles.js:1098`) |
| Kv | 16. Protokoll Anlegen | `src/modules/fuhrpark/repository.js:1310` | `src/modules/fuhrpark/components/FahrzeugProtokollSheet.jsx:109` | fuhrpark | — | fuhrpark (geste, `src/modules/fuhrpark/repository.js:1344`) |
| Kv | 17. Protokoll Widerrufen | `src/modules/fuhrpark/repository.js:1431` | `src/modules/fuhrpark/components/FuhrparkBereich.jsx:1221` | fuhrpark | — | fuhrpark (geste, `src/modules/fuhrpark/repository.js:1432`) |
| Kv | 18. Panne Melden | `src/modules/fuhrpark/repository.js:1492` | `src/legacy/App.jsx:20385` | fuhrpark | — | fuhrpark (module, `src/lib/roles.js:1098`) |
| Kv | 19. Loeschen | `src/modules/fuhrpark/repository.js:961` | `src/modules/einsatzsteuerung/components/SaatPanel.jsx:247` | fuhrpark | — | fuhrpark (module, `src/lib/roles.js:1098`) |
| Fuhrpark | 1. Vor | `src/modules/fuhrpark/repository.js:1945` | `src/legacy/App.jsx:14614` | fuhrpark | — | fuhrpark (module, `src/lib/roles.js:1098`) |

## Module koordination

| Ablauf | Schritt | geste (fichier:ligne) | écran | profil | peut aussi | droit |
|---|---|---|---|---|---|---|
|  roh | 1. Speichern | `src/modules/koordination/gfLeitlinien.js:78` | `src/modules/koordination/components/GfKontrolle.jsx:27` | jedes | — | koordination (module, `src/lib/roles.js:1567`) |
| Koordination | 1. Uebernehmen | `src/modules/koordination/repository.js:299` | `src/legacy/App.jsx:2208` | jedes | — | koordination (module, `src/lib/roles.js:1567`) |
| Koordination | 2. Todo Status | `src/modules/koordination/repository.js:446` | `src/modules/dispoteam/components/DispoTeamPanel.jsx:489` | jedes | — | koordination (module, `src/lib/roles.js:1567`) |
| Koordination | 3. Todo Organisation Zurueckziehen | `src/modules/koordination/repository.js:708` | `src/modules/koordination/components/TeamleiterBereich.jsx:1561` | jedes | — | koordination (module, `src/lib/roles.js:1567`) |
| Koordination | 4. Todo Pruefung Aufheben | `src/modules/koordination/repository.js:757` | `src/modules/koordination/components/TeamleiterBereich.jsx:689` | jedes | — | koordination (module, `src/lib/roles.js:1567`) |
| Koordination | 5. Todo Organisation Akzeptieren | `src/modules/koordination/repository.js:791` | `src/modules/koordination/components/TeamleiterBereich.jsx:1548` | jedes | — | koordination (module, `src/lib/roles.js:1567`) |
| Koordination | 6. Todo Nachricht | `src/modules/koordination/repository.js:835` | `src/modules/koordination/components/TeamleiterBereich.jsx:925` | jedes | — | koordination (module, `src/lib/roles.js:1567`) |
| Koordination | 7. Todo Loeschen | `src/modules/koordination/repository.js:872` | `src/modules/koordination/components/TeamleiterBereich.jsx:901` | jedes | — | koordination (module, `src/lib/roles.js:1567`) |
| Koordination | 8. Uebernehmen | `src/modules/koordination/repository.js:960` | `src/legacy/App.jsx:2208` | jedes | — | koordination (module, `src/lib/roles.js:1567`) |
| Koordination | 9. Ziel Rueckmelden | `src/modules/koordination/repository.js:1078` | `src/modules/koordination/components/MeineZiele.jsx:252` | jedes | — | koordination (module, `src/lib/roles.js:1567`) |
| Koordination | 10. Ziel Status | `src/modules/koordination/repository.js:1126` | `src/modules/koordination/components/TeamleiterBereich.jsx:1351` | jedes | — | koordination (module, `src/lib/roles.js:1567`) |
| Koordination | 11. Bericht Archivieren | `src/modules/koordination/repository.js:1438` | `src/modules/koordination/components/GfCockpit.jsx:873` | jedes | — | koordination (module, `src/lib/roles.js:1567`) |
| Koordination | 12. Bericht Wiederherstellen | `src/modules/koordination/repository.js:1460` | `src/modules/koordination/components/GfCockpit.jsx:888` | jedes | — | koordination (module, `src/lib/roles.js:1567`) |
| Koordination | 13. Bericht Status Setzen | `src/modules/koordination/repository.js:1503` | `src/modules/koordination/components/GfCockpit.jsx:823` | jedes | — | koordination (module, `src/lib/roles.js:1567`) |
| Koordination | 14. Bericht Anlage Nachreichen | `src/modules/koordination/repository.js:1641` | `src/modules/koordination/components/GfCockpit.jsx:913` | jedes | — | koordination (module, `src/lib/roles.js:1567`) |
| Koordination | 15. Bericht Anlage Entfernen | `src/modules/koordination/repository.js:1690` | `src/modules/koordination/components/GfCockpit.jsx:916` | jedes | — | koordination (module, `src/lib/roles.js:1567`) |
| Koordination | 16. Bericht Loeschen | `src/modules/koordination/repository.js:1712` | `src/modules/koordination/components/GfCockpit.jsx:859` | jedes | — | koordination (module, `src/lib/roles.js:1567`) |
| Koordination | 17. Entscheidung Aufschub Zuruecknehmen | `src/modules/koordination/repository.js:1923` | `src/modules/zwillingRegler/verhalten/GedaechtnisZwilling.jsx:45` | jedes | — | koordination (module, `src/lib/roles.js:1567`) |
| Koordination | 18. Entscheidung Zuruecknehmen | `src/modules/koordination/repository.js:1953` | `src/modules/zwillingRegler/verhalten/GedaechtnisZwilling.jsx:46` | jedes | — | koordination (module, `src/lib/roles.js:1567`) |
| Koordination | 19. Vor | `src/modules/koordination/repository.js:2089` | `src/legacy/App.jsx:14614` | jedes | — | koordination (module, `src/lib/roles.js:1567`) |

## Module kraftstoff

| Ablauf | Schritt | geste (fichier:ligne) | écran | profil | peut aussi | droit |
|---|---|---|---|---|---|---|
| Kv | 1. Einreichen | `src/modules/kraftstoff/repository.js:552` | `src/legacy/App.jsx:21432` | kraftstoff | — | kraftstoff (module, `src/lib/roles.js:1255`) |
| Kv | 2. Tankbeleg Direkt Loeschen | `src/modules/kraftstoff/repository.js:952` | `src/modules/dateien/components/BaustellenPostfach.jsx:1211` | kraftstoff | — | kraftstoff (module, `src/lib/roles.js:1255`) |
| Kv | 3. Verbrauch Regeln Speichern | `src/modules/kraftstoff/repository.js:1137` | `src/modules/kraftstoff/components/KraftstoffEinstellungen.jsx:43` | kraftstoff | — | kraftstoff (module, `src/lib/roles.js:1255`) |
| Kv | 4. Weg Toleranz Speichern | `src/modules/kraftstoff/repository.js:1176` | `src/modules/kraftstoff/components/WegToleranzEinstellung.jsx:37` | kraftstoff | — | kraftstoff (module, `src/lib/roles.js:1255`) |
| Kv | 5. Wochen Begruendung Speichern | `src/modules/kraftstoff/repository.js:1218` | `src/modules/kraftstoff/components/Wochenprognose.jsx:87` | kraftstoff | — | kraftstoff (module, `src/lib/roles.js:1255`) |
| Kv | 6. Ausgabe Klassieren | `src/modules/kraftstoff/repository.js:1236` | `src/modules/kraftstoff/components/Wochenprognose.jsx:108` | kraftstoff | — | kraftstoff (module, `src/lib/roles.js:1255`) |
| Kv | 7. Leitstand | `src/modules/kraftstoff/repository.js:1254` | `src/legacy/App.jsx:4438` | kraftstoff | — | kraftstoff (module, `src/lib/roles.js:1255`) |
| Kv | 8. Lohnabzug Bestaetigen | `src/modules/kraftstoff/repository.js:2007` | `src/legacy/App.jsx:17068` | kraftstoff | — | kraftstoff (module, `src/lib/roles.js:1255`) |
| Kv | 9. Lohnabzug Ablehnen | `src/modules/kraftstoff/repository.js:2096` | `src/legacy/App.jsx:6010` | verwaltung | teamleiter, einsatzleiter, material, unterkunft, projektmanager | anschlaege (appelant, `src/legacy/App.jsx:6139`) |
| Kv | 10. Erinnern | `src/modules/kraftstoff/repository.js:2539` | `src/legacy/App.jsx:13074` | kraftstoff | — | kraftstoff (module, `src/lib/roles.js:1255`) |
| Kv | 11. Ablehnen | `src/modules/kraftstoff/repository.js:1625` | `src/legacy/App.jsx:6010` | verwaltung | teamleiter, einsatzleiter, material, unterkunft, projektmanager | anschlaege (appelant, `src/legacy/App.jsx:6139`) |
| Lexoffice Status | 1. Lexoffice Freigeben | `src/modules/kraftstoff/lexofficeStatus.js:186` | `src/modules/kraftstoff/components/LexofficeStatus.jsx:141` | kraftstoff | — | kraftstoff (module, `src/lib/roles.js:1255`) |
| Lexoffice Status | 2. Lexoffice Erneut Freigeben | `src/modules/kraftstoff/lexofficeStatus.js:202` | `src/modules/kraftstoff/components/LexofficeStatus.jsx:142` | kraftstoff | — | kraftstoff (module, `src/lib/roles.js:1255`) |
| Lexoffice Status | 3. Lexoffice Bearbeiten | `src/modules/kraftstoff/lexofficeStatus.js:218` | `src/modules/kraftstoff/components/LexofficeStatus.jsx:143` | kraftstoff | — | kraftstoff (module, `src/lib/roles.js:1255`) |
| Lexoffice Vorschau1214 | 1. Lexoffice Vorschau Senden | `src/modules/kraftstoff/lexofficeVorschau1214.js:145` | `src/modules/kraftstoff/components/LexofficeStatus.jsx:141` | kraftstoff | — | kraftstoff (module, `src/lib/roles.js:1255`) |
| Kraftstoff | 1. Vor | `src/modules/kraftstoff/repository.js:3210` | `src/legacy/App.jsx:14614` | kraftstoff | — | kraftstoff (module, `src/lib/roles.js:1255`) |
| Roh | 1. Anfrage Korrigieren | `src/modules/kraftstoff/maNachtraeglich.js:110` | `src/modules/maB3/TankNachtraeglich.jsx:115` | mitarbeiter | — | kraftstoff (module, `src/lib/roles.js:1255`) |
| Roh | 2. Anfrage Zurueckziehen | `src/modules/kraftstoff/maNachtraeglich.js:141` | `src/modules/maB3/TankNachtraeglich.jsx:122` | mitarbeiter | — | kraftstoff (module, `src/lib/roles.js:1255`) |
| Roh | 3. Beleg Verlust Melden | `src/modules/kraftstoff/maNachtraeglich.js:157` | `src/modules/maB3/TankNachtraeglich.jsx:128` | mitarbeiter | — | kraftstoff (module, `src/lib/roles.js:1255`) |

## Module legacy

| Ablauf | Schritt | geste (fichier:ligne) | écran | profil | peut aussi | droit |
|---|---|---|---|---|---|---|
| App | 1. Choose Eigene Akte | `src/legacy/App.jsx:1238` | `src/legacy/App.jsx:1238` | verwaltung | — | verwaltung (fichier, `src/legacy/App.jsx:2797`) |
| App | 2. Sichtbar | `src/legacy/App.jsx:1825` | `src/legacy/App.jsx:1825` | verwaltung | — | verwaltung (fichier, `src/legacy/App.jsx:2797`) |
| App | 3. Frisch Rejouer | `src/legacy/App.jsx:1964` | `src/legacy/App.jsx:1964` | verwaltung | — | verwaltung (fichier, `src/legacy/App.jsx:2797`) |
| App | 4. Set Msgs | `src/legacy/App.jsx:1965` | `src/legacy/App.jsx:1965` | verwaltung | — | verwaltung (fichier, `src/legacy/App.jsx:2797`) |
| App | 5. Set Anwesen | `src/legacy/App.jsx:2086` | `src/legacy/App.jsx:2086` | verwaltung | — | verwaltung (fichier, `src/legacy/App.jsx:2797`) |
| App | 6. Load File | `src/legacy/App.jsx:2722` | `src/legacy/App.jsx:2722` | verwaltung | — | verwaltung (geste, `src/legacy/App.jsx:2797`) |
| App | 7. Posen | `src/legacy/App.jsx:2888` | `src/legacy/App.jsx:2888` | verwaltung | — | verwaltung (fichier, `src/legacy/App.jsx:2797`) |
| App | 8. Use Demo | `src/legacy/App.jsx:2974` | `src/legacy/App.jsx:2974` | verwaltung | — | verwaltung (fichier, `src/legacy/App.jsx:2797`) |
| App | 9. Mitarbeiter Umbenennen | `src/legacy/App.jsx:3050` | `src/legacy/App.jsx:3050` | verwaltung | — | verwaltung (fichier, `src/legacy/App.jsx:2797`) |
| App | 10. Del Personen Zeile | `src/legacy/App.jsx:9448` | `src/legacy/App.jsx:9448` | verwaltung | — | verwaltung (fichier, `src/legacy/App.jsx:2797`) |
| App | 11. Up Foto | `src/legacy/App.jsx:17777` | `src/legacy/App.jsx:17777` | verwaltung | — | verwaltung (fichier, `src/legacy/App.jsx:2797`) |
| App | 12. Del Foto | `src/legacy/App.jsx:17782` | `src/legacy/App.jsx:17782` | verwaltung | — | verwaltung (fichier, `src/legacy/App.jsx:2797`) |
| App | 13. Up Foto | `src/legacy/App.jsx:21642` | `src/legacy/App.jsx:21642` | verwaltung | — | verwaltung (fichier, `src/legacy/App.jsx:2797`) |
| App | 14. Save Password | `src/legacy/App.jsx:21651` | `src/legacy/App.jsx:21651` | verwaltung | — | verwaltung (fichier, `src/legacy/App.jsx:2797`) |

## Module lib

| Ablauf | Schritt | geste (fichier:ligne) | écran | profil | peut aussi | droit |
|---|---|---|---|---|---|---|
|  ablage Roh | 1. Speichern | `src/lib/dokument/ablage.js:720` | `src/legacy/App.jsx:898` | verwaltung | teamleiter, einsatzleiter, lnb, kraftstoff, fuhrpark, lohn | dateien (chemin du fichier, `src/lib/roles.js:1338`) |
|  ablage Roh | 2. Nachfuehren | `src/lib/dokument/ablage.js:660` | `src/modules/ln/components/LnwTab.jsx:337` | verwaltung | teamleiter, einsatzleiter, lnb, kraftstoff, fuhrpark, lohn | dateien (chemin du fichier, `src/lib/roles.js:1338`) |
|  ablage Roh | 3. Korrigieren | `src/lib/dokument/ablage.js:792` | `src/modules/phasec/PhaseCSchirme.jsx:707` | verwaltung | teamleiter, einsatzleiter, lnb, kraftstoff, fuhrpark, lohn | dateien (chemin du fichier, `src/lib/roles.js:1338`) |
|  ablage Roh | 4. Korrektur Anfordern | `src/lib/dokument/ablage.js:1130` | `src/components/MaDokument.jsx:257` | mitarbeiter | — | dateien (chemin du fichier, `src/lib/roles.js:1338`) |
|  ablage Roh | 5. Geoeffnet | `src/lib/dokument/ablage.js:1246` | `src/components/MaDokument.jsx:175` | mitarbeiter | — | dateien (chemin du fichier, `src/lib/roles.js:1338`) |
|  ablage Roh | 6. Gleich | `src/lib/dokument/ablage.js:1358` | `src/modules/material/components/MaterialVorschlaege.jsx:201` | verwaltung | teamleiter, einsatzleiter, lnb, kraftstoff, fuhrpark, lohn | dateien (chemin du fichier, `src/lib/roles.js:1338`) |
|  ablage Roh | 7. Version Anlegen | `src/lib/dokument/ablage.js:1699` | `src/modules/phasec/PhaseCSchirme.jsx:917` | projektmanager | statistiker | projekte (appelant, `src/modules/phasec/PhaseCSchirme.jsx:977`) |
|  ablage Roh | 8. Zustand | `src/lib/dokument/ablage.js:1729` | `src/modules/ln/components/LnPostfach.jsx:905` | verwaltung | teamleiter, einsatzleiter, lnb, kraftstoff, fuhrpark, lohn | dateien (chemin du fichier, `src/lib/roles.js:1338`) |
|  ablage Roh | 9. Rueckgabe | `src/lib/dokument/ablage.js:1792` | `src/modules/phasec/PhaseCSchirme.jsx:916` | projektmanager | statistiker | projekte (appelant, `src/modules/phasec/PhaseCSchirme.jsx:977`) |
|  ablage Roh | 10. Exportieren | `src/lib/dokument/ablage.js:1842` | `src/modules/phasec/PhaseCSchirme.jsx:755` | verwaltung | teamleiter, einsatzleiter, lnb, kraftstoff, fuhrpark, lohn | dateien (chemin du fichier, `src/lib/roles.js:1338`) |
|  ablage Roh | 11. Versenden | `src/lib/dokument/ablage.js:1912` | `src/modules/phasec/PhaseCSchirme.jsx:695` | verwaltung | teamleiter, einsatzleiter, lnb, kraftstoff, fuhrpark, lohn | dateien (chemin du fichier, `src/lib/roles.js:1338`) |
|  ablage Roh | 12. Geteilt | `src/lib/dokument/ablage.js:2077` | `src/modules/phasec/PhaseCSchirme.jsx:676` | verwaltung | teamleiter, einsatzleiter, lnb, kraftstoff, fuhrpark, lohn | dateien (chemin du fichier, `src/lib/roles.js:1338`) |
|  ablage Roh | 13. Freigeben | `src/lib/dokument/ablage.js:1003` | `src/modules/ln/components/LnPostfach.jsx:676` | verwaltung | teamleiter, einsatzleiter, lnb, kraftstoff, fuhrpark, lohn | dateien (chemin du fichier, `src/lib/roles.js:1338`) |
|  ablage Roh | 14. Akzeptieren | `src/lib/dokument/ablage.js:1625` | `src/modules/ln/components/LnPostfach.jsx:689` | verwaltung | teamleiter, einsatzleiter, lnb, kraftstoff, fuhrpark, lohn | dateien (chemin du fichier, `src/lib/roles.js:1338`) |
|  ablage Roh | 15. Archivieren | `src/lib/dokument/ablage.js:1767` | `src/modules/ln/components/LnPostfach.jsx:501` | verwaltung | teamleiter, einsatzleiter, lnb, kraftstoff, fuhrpark, lohn | dateien (chemin du fichier, `src/lib/roles.js:1338`) |
|  ketten Roh | 1. Starten | `src/lib/ketten/repository.js:835` | `src/modules/ketten/components/ErsatzKetteHost.jsx:258` | einsatzleiter | teamleiter | kette (chemin du fichier, `src/lib/roles.js:1721`) |
|  ketten Roh | 2. Schritt Wiederholen | `src/lib/ketten/repository.js:968` | `src/modules/ketten/components/ErsatzKetteHost.jsx:248` | einsatzleiter | teamleiter | kette (chemin du fichier, `src/lib/roles.js:1721`) |
|  ketten Roh | 3. Abbrechen | `src/lib/ketten/repository.js:1087` | `src/modules/ketten/components/ErsatzKetteHost.jsx:245` | einsatzleiter | teamleiter | kette (chemin du fichier, `src/lib/roles.js:1721`) |
|  ketten Roh | 4. Freigeben | `src/lib/ketten/repository.js:772` | `src/modules/ketten/components/ErsatzKetteHost.jsx:259` | einsatzleiter | teamleiter | kette (chemin du fichier, `src/lib/roles.js:1721`) |
|  lehren Roh | 1. Lehre Schliessen | `src/lib/erfahrung/repository.js:182` | `src/modules/erfahrung/components/ErfahrungAbschnitt.jsx:497` | teamleiter | — | erfahrung (chemin du fichier, `src/lib/roles.js:1740`) |
|  lehren Roh | 2. Lehre Wiederoeffnen | `src/lib/erfahrung/repository.js:212` | `src/modules/erfahrung/components/ErfahrungAbschnitt.jsx:503` | teamleiter | — | erfahrung (chemin du fichier, `src/lib/roles.js:1740`) |
|  nk Roh | 1. Liste | `src/lib/audit/nichtkonformitaeten.js:519` | `src/modules/audit/components/AuditKennzahlen.jsx:56` | qm | teamleiter | nichtkonformitaet (fichier, `src/lib/audit/nichtkonformitaeten.js:391`) |
| Ablage | 1. Setze | `src/lib/dokument/ablage.js:244` | `src/modules/ln/components/LnPostfach.jsx:1282` | verwaltung | teamleiter, einsatzleiter, lnb, kraftstoff, fuhrpark, lohn | dateien (chemin du fichier, `src/lib/roles.js:1338`) |
| Backup | 1. Tabellen Fotografieren | `src/lib/backup.js:966` | `src/modules/diagnose/components/DiagnoseView.jsx:1091` | master | — | sonder.werksreset (fichier, `src/lib/backup.js:1045`) |
| Backup | 2. Sicherung Ablegen | `src/lib/backup.js:1020` | `src/modules/diagnose/components/DiagnoseView.jsx:1091` | master | — | sonder.werksreset (fichier, `src/lib/backup.js:1045`) |
| Backup | 3. Dashboards Zuruecksetzen | `src/lib/backup.js:1048` | `src/modules/diagnose/components/DiagnoseView.jsx:825` | master | — | sonder.werksreset (fichier, `src/lib/backup.js:1045`) |
| Backup | 4. Backup Wiederherstellen | `src/lib/backup.js:1656` | `src/modules/diagnose/components/DiagnoseView.jsx:780` | master | — | sonder.werksreset (fichier, `src/lib/backup.js:1045`) |
| Baustelle Cascade | 1. Verwaiste Baustellendaten Bereinigen | `src/lib/baustelleCascade.js:3033` | `src/modules/diagnose/components/DiagnoseView.jsx:988` | einsatzleiter | — | plan (fichier, `src/lib/baustelleCascade.js:135`) |
| Duplikation Schreiben | 1. Duplikation Schreiben | `src/lib/duplikationSchreiben.js:44` | `src/legacy/App.jsx:8605` | einsatzleiter | — | plan (chemin du fichier, `src/lib/roles.js:1096`) |
| Files | 1. Save File | `src/lib/files.js:40` | `src/legacy/App.jsx:13858` | verwaltung | teamleiter, einsatzleiter, lnb, kraftstoff, fuhrpark, lohn | dateien (chemin du fichier, `src/lib/roles.js:1338`) |
| Files | 2. Datei Entfernen | `src/lib/files.js:195` | `src/legacy/App.jsx:13860` | verwaltung | teamleiter, einsatzleiter, lnb, kraftstoff, fuhrpark, lohn | dateien (chemin du fichier, `src/lib/roles.js:1338`) |
| Files | 3. Lauf | `src/lib/files.js:439` | `src/modules/dispoteam/components/DispoTeamPanel.jsx:463` | verwaltung | teamleiter, einsatzleiter, lnb, kraftstoff, fuhrpark, lohn | dateien (chemin du fichier, `src/lib/roles.js:1338`) |
| Loesch Geste | 1. Ersetzen Mit Loesch Geste | `src/lib/dokument/loeschGeste.js:22` | `src/modules/diagnose/components/DiagnoseView.jsx:825` | verwaltung | teamleiter, einsatzleiter, lnb, kraftstoff, fuhrpark, lohn | dateien (chemin du fichier, `src/lib/roles.js:1338`) |
| Rechte | 1. Rechte Setzen | `src/lib/rechte.js:184` | `src/legacy/App.jsx:18487` | master | — | admin (écran Administrator) |
| Rechte | 2. Je Konto Geben | `src/lib/rechte.js:312` | `src/modules/rechte/RechteJeKonto.jsx:90` | master | — | admin (écran Administrator) |
| Rechte | 3. Je Konto Beenden | `src/lib/rechte.js:317` | `src/modules/rechte/RechteJeKonto.jsx:92` | master | — | admin (écran Administrator) |
| Schreib Zeile | 1. Zeile Schreiben | `src/lib/schreibZeile.js:66` | `src/modules/stammdaten/StammdatenSchirm.jsx:193` | verwaltung | — | verwaltung (appelant, `src/modules/verwaltung/repository.js:3765`) |
| Server Nummer | 1. Nummer Ziehen | `src/lib/serverNummer.js:69` | `src/modules/phasec/PhaseCSchirme.jsx:519` | qm | statistiker, projektmanager, einsatzleiter, material | checkliste_abzeichnen (appelant, `src/modules/projekte/repository.js:210`) |
| Umbenennen Server | 1. Umbenennen Am Server | `src/lib/bugs947/umbenennenServer.js:32` | `src/legacy/App.jsx:3050` | verwaltung | — | verwaltung (chemin du fichier, `src/lib/roles.js:1746`) |
| Zeile Einsatz Nachziehen | 1. Zeile Einsatz Speicher Nachziehen | `src/lib/zeileEinsatzNachziehen.js:46` | `src/legacy/App.jsx:9482` | einsatzleiter | — | plan (chemin du fichier, `src/lib/roles.js:1096`) |

## Module ln

| Ablauf | Schritt | geste (fichier:ligne) | écran | profil | peut aussi | droit |
|---|---|---|---|---|---|---|
|  kanal Repository Roh | 1. Als Gelesen | `src/modules/ln/kanalRepository.js:184` | `src/modules/maTeamB2/MaTeamUnterSchirm.jsx:112` | mitarbeiter | — | ln (module, `src/lib/roles.js:1159`) |
|  kanal Repository Roh | 2. Zuruecknehmen | `src/modules/ln/kanalRepository.js:134` | `src/legacy/App.jsx:12825` | lnb | — | ln (module, `src/lib/roles.js:1159`) |
|  ln Postfach Repository Roh | 1. Kw Schliessen | `src/modules/ln/postfachRepository.js:177` | `src/modules/ln/components/LnPostfach.jsx:445` | lnb | — | ln (module, `src/lib/roles.js:1159`) |
|  ln Postfach Repository Roh | 2. Kw Oeffnen | `src/modules/ln/postfachRepository.js:245` | `src/modules/ln/components/LnPostfach.jsx:490` | lnb | — | ln (module, `src/lib/roles.js:1159`) |
|  ln Postfach Repository Roh | 3. Erwartung Bestaetigen | `src/modules/ln/postfachRepository.js:294` | `src/modules/ln/components/LnPostfach.jsx:478` | lnb | — | ln (module, `src/lib/roles.js:1159`) |
|  ln Postfach Repository Roh | 4. Erwartung Zuruecknehmen | `src/modules/ln/postfachRepository.js:340` | `src/modules/ln/components/LnPostfach.jsx:481` | lnb | — | ln (module, `src/lib/roles.js:1159`) |
|  ln Postfach Repository Roh | 5. Ausnahme Setzen | `src/modules/ln/postfachRepository.js:387` | `src/modules/ln/components/LnPostfach.jsx:484` | lnb | — | ln (module, `src/lib/roles.js:1159`) |
|  ln Postfach Repository Roh | 6. Ausnahme Zuruecknehmen | `src/modules/ln/postfachRepository.js:413` | `src/modules/ln/components/LnPostfach.jsx:487` | lnb | — | ln (module, `src/lib/roles.js:1159`) |
|  ln Postfach Repository Roh | 7. Prioritaet Setzen | `src/modules/ln/postfachRepository.js:451` | `src/modules/ln/components/LnPostfach.jsx:494` | lnb | — | ln (module, `src/lib/roles.js:1159`) |
|  rechnung Repository Roh | 1. Zeitraum Zuordnen | `src/modules/ln/rechnungRepository.js:242` | `src/modules/dateien/components/BaustellenPostfach.jsx:428` | lnb | — | ln (module, `src/lib/roles.js:1159`) |
|  rechnung Repository Roh | 2. Aufheben | `src/modules/ln/rechnungRepository.js:366` | `src/legacy/App.jsx:16895` | einsatzleiter | — | plan (appelant, `src/legacy/App.jsx:16856`) |
|  rechnung Repository Roh | 3. Bestaetigen | `src/modules/ln/rechnungRepository.js:191` | `src/legacy/App.jsx:17068` | lnb | — | ln (module, `src/lib/roles.js:1159`) |
|  rechnung Repository Roh | 4. Ablehnen | `src/modules/ln/rechnungRepository.js:301` | `src/legacy/App.jsx:6010` | verwaltung | teamleiter, einsatzleiter, material, unterkunft, projektmanager | anschlaege (appelant, `src/legacy/App.jsx:6139`) |
|  roh | 1. Phase Zuruecknehmen | `src/modules/ln/dossierRepository.js:221` | `src/legacy/App.jsx:14833` | lnb | — | ln (appelant, `src/legacy/App.jsx:14825`) |
|  roh | 2. Zuordnen | `src/modules/ln/erloesSchichtRepository.js:26` | `src/modules/ln/components/ErloesSchirm.jsx:66` | lnb | — | ln (module, `src/lib/roles.js:1159`) |
|  roh | 3. Fragen | `src/modules/ln/klaerung.js:67` | `src/legacy/App.jsx:17226` | lnb | — | ln (module, `src/lib/roles.js:1159`) |
|  roh | 4. Antworten | `src/modules/ln/klaerung.js:117` | `src/legacy/App.jsx:11705` | lnb | — | ln (module, `src/lib/roles.js:1159`) |
|  roh | 5. Ln Drehen | `src/modules/ln/lnDrehen.js:74` | `src/modules/ln/components/LnDrehAnsicht.jsx:71` | lnb | — | ln (module, `src/lib/roles.js:1159`) |
|  roh | 6. Entfernen | `src/modules/ln/erloesSchichtRepository.js:49` | `src/legacy/App.jsx:16066` | lnb | — | ln (module, `src/lib/roles.js:1159`) |
|  roh | 7. Abschliessen | `src/modules/ln/klaerung.js:146` | `src/modules/ln/components/EintragKarte.jsx:267` | lnb | — | ln (module, `src/lib/roles.js:1159`) |
| Klaerung | 1. Vor | `src/modules/ln/klaerung.js:187` | `src/legacy/App.jsx:14614` | lnb | — | ln (module, `src/lib/roles.js:1159`) |
| Kv | 1. Einreichen | `src/modules/ln/repository.js:71` | `src/legacy/App.jsx:21432` | lnb | — | ln (module, `src/lib/roles.js:1159`) |
| Kv | 2. Entfernen | `src/modules/ln/repository.js:190` | `src/legacy/App.jsx:16066` | lnb | — | ln (module, `src/lib/roles.js:1159`) |
| Management | 1. T | `src/modules/ln/managementRepository.js:1495` | `src/modules/ln/components/LnManagementView.jsx:539` | lnb | — | ln (module, `src/lib/roles.js:1159`) |
| Management | 2. Ln Art Setzen | `src/modules/ln/managementRepository.js:1676` | `src/modules/ln/components/EintragKarte.jsx:159` | lnb | — | ln (module, `src/lib/roles.js:1159`) |
| Ln | 1. Spiegle Ln Rec | `src/modules/ln/repository.js:436` | `src/modules/ln/components/LnDrehAnsicht.jsx:71` | lnb | — | ln (module, `src/lib/roles.js:1159`) |
| Ln | 2. Tag Von | `src/modules/ln/repository.js:500` | `src/legacy/App.jsx:4556` | lnb | — | ln (module, `src/lib/roles.js:1159`) |

## Module ma-profil

| Ablauf | Schritt | geste (fichier:ligne) | écran | profil | peut aussi | droit |
|---|---|---|---|---|---|---|
| Profil Maquette | 1. Up Foto | `src/modules/ma-profil/ProfilMaquette.jsx:325` | `src/modules/ma-profil/ProfilMaquette.jsx:325` | mitarbeiter | — | — |
| Profil Maquette | 2. Foto Weg | `src/modules/ma-profil/ProfilMaquette.jsx:339` | `src/modules/ma-profil/ProfilMaquette.jsx:339` | mitarbeiter | — | — |

## Module material

| Ablauf | Schritt | geste (fichier:ligne) | écran | profil | peut aussi | droit |
|---|---|---|---|---|---|---|
| Kv | 1. Uebersicht | `src/modules/material/repository.js:293` | `src/legacy/App.jsx:4493` | material | einsatzleiter | material (geste, `src/modules/material/repository.js:379`) |
| Kv | 2. Verbrauch Zuruecknehmen | `src/modules/material/repository.js:491` | `src/legacy/App.jsx:15814` | material | einsatzleiter | material (geste, `src/modules/material/repository.js:492`) |
| Kv | 3. Nicht Erhalten Zuruecknehmen | `src/modules/material/repository.js:609` | `src/legacy/App.jsx:9693` | material | einsatzleiter | material (module, `src/lib/roles.js:1097`) |
| Kv | 4. Wort | `src/modules/material/repository.js:710` | `src/legacy/App.jsx:9280` | material | einsatzleiter | material (module, `src/lib/roles.js:1097`) |
| Kv | 5. Inventar Speichern | `src/modules/material/repository.js:776` | `src/legacy/App.jsx:15548` | material | einsatzleiter | material (module, `src/lib/roles.js:1097`) |
| Kv | 6. Inventar Loeschen | `src/modules/material/repository.js:869` | `src/legacy/App.jsx:15579` | material | einsatzleiter | material (module, `src/lib/roles.js:1097`) |
| Kv | 7. Bewegung Buchen | `src/modules/material/repository.js:923` | `src/modules/material/components/MaterialMaBereich.jsx:584` | material | einsatzleiter | material (module, `src/lib/roles.js:1097`) |
| Kv | 8. Bewegung Loeschen | `src/modules/material/repository.js:1177` | `src/modules/material/components/MaterialVerfolgung.jsx:541` | material | einsatzleiter | material (module, `src/lib/roles.js:1097`) |
| Kv | 9. Bewegungen Leeren | `src/modules/material/repository.js:1210` | `src/modules/material/components/MaterialVerfolgung.jsx:563` | material | einsatzleiter | material (module, `src/lib/roles.js:1097`) |
| Kv | 10. Uebergabe Bestaetigen | `src/modules/material/repository.js:1256` | `src/modules/material/components/MaterialMaBereich.jsx:348` | material | einsatzleiter | material (module, `src/lib/roles.js:1097`) |
| Kv | 11. Fehlschlag Verbuchen | `src/modules/material/repository.js:1412` | `src/modules/material/components/MaterialVerfolgung.jsx:177` | material | einsatzleiter | material (module, `src/lib/roles.js:1097`) |
| Kv | 12. Fehlschlag Aufheben | `src/modules/material/repository.js:1534` | `src/modules/material/components/MaterialVerfolgung.jsx:1496` | material | einsatzleiter | material (module, `src/lib/roles.js:1097`) |
| Kv | 13. Ausgabe Stornieren | `src/modules/material/repository.js:1758` | `src/modules/material/components/MaterialVerfolgung.jsx:505` | material | einsatzleiter | material (module, `src/lib/roles.js:1097`) |
| Kv | 14. Qr Einzel Kategorie Setzen | `src/modules/material/repository.js:1823` | `src/modules/material/components/MaterialVerfolgung.jsx:1743` | material | einsatzleiter | material (module, `src/lib/roles.js:1097`) |
| Kv | 15. Rueckgabe Einreichen | `src/modules/material/repository.js:1876` | `src/modules/material/components/MaterialMaBereich.jsx:595` | material | einsatzleiter | material (module, `src/lib/roles.js:1097`) |
| Kv | 16. Rueckgabe Entscheiden | `src/modules/material/repository.js:1928` | `src/modules/material/components/MaterialVerfolgung.jsx:661` | material | einsatzleiter | material (module, `src/lib/roles.js:1097`) |
| Kv | 17. Rueckgabe Neu Entscheiden | `src/modules/material/repository.js:2058` | `src/modules/material/components/MaterialVerfolgung.jsx:684` | material | einsatzleiter | material (module, `src/lib/roles.js:1097`) |
| Kv | 18. Bewegung Menge Korrigieren | `src/modules/material/repository.js:2185` | `src/modules/material/components/MaterialVerfolgung.jsx:726` | material | einsatzleiter | material (module, `src/lib/roles.js:1097`) |
| Kv | 19. Storno Aufheben | `src/modules/material/repository.js:2470` | `src/modules/material/components/MaterialVerfolgung.jsx:765` | material | einsatzleiter | material (module, `src/lib/roles.js:1097`) |
| Kv | 20. Verlust Feststellen | `src/modules/material/repository.js:2655` | `src/modules/material/components/VerlustMelden.jsx:71` | material | einsatzleiter | material (module, `src/lib/roles.js:1097`) |
| Kv | 21. Verlust Nachtraeglich Stornieren | `src/modules/material/repository.js:2708` | `src/modules/material/components/VerlustMelden.jsx:90` | material | einsatzleiter | material (module, `src/lib/roles.js:1097`) |
| Material | 1. S Set | `src/modules/material/repository.js:3231` | `src/legacy/App.jsx:1509` | material | einsatzleiter | material (module, `src/lib/roles.js:1097`) |
| Material | 2. Lesen | `src/modules/material/repository.js:3762` | `src/legacy/App.jsx:4434` | material | einsatzleiter | material (module, `src/lib/roles.js:1097`) |
| Verlust Ma Kv | 1. Verlust Ma Entscheiden | `src/modules/material/repository.js:3672` | `src/modules/material/components/VerlustMelden.jsx:141` | material | einsatzleiter | material (module, `src/lib/roles.js:1097`) |

## Module notation

| Ablauf | Schritt | geste (fichier:ligne) | écran | profil | peut aussi | droit |
|---|---|---|---|---|---|---|
| Kv | 1. Regeln Speichern | `src/modules/notation/repository.js:222` | `src/modules/notation/components/StellungnahmeBereich.jsx:795` | einsatzleiter | — | notation (module, `src/lib/roles.js:1571`) |
| Kv | 2. Regeln Zuruecksetzen | `src/modules/notation/repository.js:243` | `src/modules/notation/components/StellungnahmeBereich.jsx:796` | einsatzleiter | — | notation (module, `src/lib/roles.js:1571`) |
| Kv | 3. Bewertung Hinzufuegen | `src/modules/notation/repository.js:264` | `src/modules/notation/components/StellungnahmeBereich.jsx:764` | einsatzleiter | — | notation (module, `src/lib/roles.js:1571`) |
| Kv | 4. Puenktlichkeit Stornieren | `src/modules/notation/repository.js:397` | `src/legacy/App.jsx:9693` | einsatzleiter | — | notation (module, `src/lib/roles.js:1571`) |
| Kv | 5. Puenktlichkeit Buchen | `src/modules/notation/repository.js:463` | `src/modules/antraege/components/MaSonstigeAntraege.jsx:77` | mitarbeiter | — | notation (module, `src/lib/roles.js:1571`) |
| Kv | 6. Fakt Vorschlagen | `src/modules/notation/repository.js:519` | `src/modules/zwillingRegler/q2/NotationFakten.jsx:43` | einsatzleiter | — | notation (module, `src/lib/roles.js:1571`) |
| Kv | 7. Ereignis Entscheiden | `src/modules/notation/repository.js:555` | `src/modules/notation/components/StellungnahmeBereich.jsx:729` | einsatzleiter | — | notation (module, `src/lib/roles.js:1571`) |
| Kv | 8. Stellungnahme Speichern | `src/modules/notation/repository.js:615` | `src/modules/notation/components/StellungnahmeBereich.jsx:690` | einsatzleiter | — | notation (module, `src/lib/roles.js:1571`) |
| Kv | 9. Stellungnahme Antworten | `src/modules/notation/repository.js:763` | `src/modules/notation/components/StellungnahmeBereich.jsx:710` | einsatzleiter | — | notation (module, `src/lib/roles.js:1571`) |
| Kv | 10. Schuld Entscheiden | `src/modules/notation/repository.js:910` | `src/modules/notation/components/StellungnahmeBereich.jsx:699` | einsatzleiter | — | notation (module, `src/lib/roles.js:1571`) |
| Kv | 11. Bewertung Loeschen | `src/modules/notation/repository.js:1041` | `src/modules/notation/components/StellungnahmeBereich.jsx:740` | einsatzleiter | — | notation (module, `src/lib/roles.js:1571`) |
| Kv | 12. Stellungnahme Loeschen | `src/modules/notation/repository.js:1071` | `src/modules/notation/components/StellungnahmeBereich.jsx:827` | einsatzleiter | — | notation (module, `src/lib/roles.js:1571`) |

## Module notifications

| Ablauf | Schritt | geste (fichier:ligne) | écran | profil | peut aussi | droit |
|---|---|---|---|---|---|---|
| Kv | 1. Letzte Lesemarkierung Zuruecknehmen | `src/modules/notifications/repository.js:577` | `src/modules/notifications/components/NotificationBell.jsx:265` | jedes | — | meldungen (module, `src/lib/roles.js:1748`) |
| Kv | 2. Schreiben | `src/modules/notifications/repository.js:899` | `src/modules/stammdaten/StammdatenSchirm.jsx:312` | jedes | — | meldungen (module, `src/lib/roles.js:1748`) |
| Kv | 3. Schreiben | `src/modules/notifications/repository.js:977` | `src/modules/stammdaten/StammdatenSchirm.jsx:312` | jedes | — | meldungen (module, `src/lib/roles.js:1748`) |
| Kv | 4. Schreiben | `src/modules/notifications/repository.js:1038` | `src/modules/stammdaten/StammdatenSchirm.jsx:312` | jedes | — | meldungen (module, `src/lib/roles.js:1748`) |
| Kv | 5. Entfernen | `src/modules/notifications/repository.js:853` | `src/legacy/App.jsx:16066` | jedes | — | meldungen (module, `src/lib/roles.js:1748`) |
| Nicht Stoeren | 1. Nicht Stoeren Setzen | `src/modules/notifications/nichtStoeren.js:27` | `src/modules/ma-profil/ProfilMaquette.jsx:375` | mitarbeiter | — | meldungen (module, `src/lib/roles.js:1748`) |
| Notifications | 1. Senden | `src/modules/notifications/repository.js:2525` | `src/modules/dispoteam/komm/MaFaden.jsx:77` | mitarbeiter | — | meldungen (module, `src/lib/roles.js:1748`) |
| Notifications | 2. Glocken Nachholen | `src/modules/notifications/repository.js:43` | `src/legacy/App.jsx:1797` | jedes | — | meldungen (module, `src/lib/roles.js:1748`) |
| Notifications | 3. Seede Demo Notifications | `src/modules/notifications/repository.js:205` | `src/legacy/App.jsx:1481` | jedes | — | meldungen (module, `src/lib/roles.js:1748`) |
| Notifications | 4. Zurueckziehen | `src/modules/notifications/repository.js:2526` | `src/modules/abwesenheit/components/MaAntragZurueckziehen.jsx:56` | mitarbeiter | — | meldungen (module, `src/lib/roles.js:1748`) |
| Tables | 1. Letzte Lesemarkierung Zuruecknehmen | `src/modules/notifications/repository.js:1491` | `src/modules/notifications/components/NotificationBell.jsx:265` | jedes | — | meldungen (module, `src/lib/roles.js:1748`) |
| Tables | 2. Push Geraet Abgleichen | `src/modules/notifications/repository.js:1639` | `src/AuthGate.jsx:692` | jedes | — | meldungen (module, `src/lib/roles.js:1748`) |
| Tables | 3. Push Probe Anfordern | `src/modules/notifications/repository.js:1685` | `src/modules/dispoteam/components/TeamPushHinweis.jsx:29` | jedes | — | meldungen (module, `src/lib/roles.js:1748`) |

## Module papierkorb

| Ablauf | Schritt | geste (fichier:ligne) | écran | profil | peut aussi | droit |
|---|---|---|---|---|---|---|
| Papierkorb | 1. Papierkorb Wiederherstellen | `src/modules/papierkorb/repository.js:23` | `src/modules/zwillingRegler/verhalten/GedaechtnisZwilling.jsx:35` | master | — | admin (écran Administrator) |

## Module projekte

| Ablauf | Schritt | geste (fichier:ligne) | écran | profil | peut aussi | droit |
|---|---|---|---|---|---|---|
|  projekte Repository Roh | 1. Anlegen | `src/modules/projekte/repository.js:328` | `src/modules/audit/components/AuditMappe.jsx:296` | projektmanager | statistiker | projekte (module, `src/lib/roles.js:1574`) |
|  projekte Repository Roh | 2. Aendern | `src/modules/projekte/repository.js:381` | `src/modules/projekte/components/LvDbPanel.jsx:44` | projektmanager | statistiker | projekte (module, `src/lib/roles.js:1574`) |
|  projekte Repository Roh | 3. Variante Speichern | `src/modules/projekte/repository.js:511` | `src/modules/projekte/components/MachbarkeitPanel.jsx:222` | projektmanager | statistiker | projekte (module, `src/lib/roles.js:1574`) |
|  projekte Repository Roh | 4. Variante Annehmen | `src/modules/projekte/repository.js:545` | `src/modules/projekte/components/MachbarkeitPanel.jsx:393` | chefin | — | nachtrag_entscheiden (geste, `src/modules/projekte/repository.js:547`) |
|  projekte Repository Roh | 5. Variante Verwerfen | `src/modules/projekte/repository.js:582` | `src/modules/projekte/components/MachbarkeitPanel.jsx:402` | chefin | — | nachtrag_entscheiden (geste, `src/modules/projekte/repository.js:595`) |
|  projekte Repository Roh | 6. Katalog Setzen | `src/modules/projekte/repository.js:618` | `src/modules/projekte/components/ProjekteBereich.jsx:655` | projektmanager | statistiker | projekte (module, `src/lib/roles.js:1574`) |
|  projekte Repository Roh | 7. Nachtrag Status | `src/modules/projekte/repository.js:690` | `src/modules/projekte/components/NachtragModellPanel.jsx:209` | projektmanager | statistiker | projekte (module, `src/lib/roles.js:1574`) |
|  projekte Repository Roh | 8. Loeschen | `src/modules/projekte/repository.js:430` | `src/modules/projekte/components/ProjekteBereich.jsx:339` | projektmanager | statistiker | projekte (module, `src/lib/roles.js:1574`) |
|  qm Freigabe Roh | 1. Freigabe Erteilen | `src/modules/projekte/qmFreigabe.js:143` | `src/modules/phasec/PhaseCSchirme.jsx:828` | projektmanager | statistiker | projekte (module, `src/lib/roles.js:1574`) |
|  qm Freigabe Roh | 2. Freigabe Zurueckziehen | `src/modules/projekte/qmFreigabe.js:174` | `src/modules/phasec/PhaseCSchirme.jsx:831` | projektmanager | statistiker | projekte (module, `src/lib/roles.js:1574`) |
| Akten | 1. Punkt Geprueft | `src/modules/projekte/repository.js:208` | `src/modules/phasec/PhaseCSchirme.jsx:519` | qm | statistiker, projektmanager, einsatzleiter, material | checkliste_abzeichnen (geste, `src/modules/projekte/repository.js:210`) |
| Ln Versand Daten | 1. Absender Anlegen | `src/modules/projekte/lnVersand/lnVersandDaten.js:64` | `src/modules/projekte/lnVersand/LnVersandSchirm.jsx:179` | projektmanager | statistiker | projekte (module, `src/lib/roles.js:1574`) |
| Ln Versand Daten | 2. Absender Aendern | `src/modules/projekte/lnVersand/lnVersandDaten.js:67` | `src/modules/projekte/lnVersand/LnVersandSchirm.jsx:170` | projektmanager | statistiker | projekte (module, `src/lib/roles.js:1574`) |
| Ln Versand Daten | 3. Eingang Erledigen | `src/modules/projekte/lnVersand/lnVersandDaten.js:105` | `src/modules/projekte/lnVersand/LnVersandSchirm.jsx:347` | projektmanager | statistiker | projekte (module, `src/lib/roles.js:1574`) |
| Nachtrag Terrain | 1. Mehrleistung Melden | `src/modules/projekte/nachtragTerrainRepository.js:46` | `src/modules/projekte/components/MehrleistungMelden.jsx:73` | projektmanager | statistiker | projekte (module, `src/lib/roles.js:1574`) |
| Nachtrag Terrain | 2. Mehrleistung Uebernehmen | `src/modules/projekte/nachtragTerrainRepository.js:67` | `src/modules/projekte/components/MehrleistungenListe.jsx:31` | projektmanager | statistiker | projekte (module, `src/lib/roles.js:1574`) |
| Nachtrag Terrain | 3. Nachtrag Nachweis Ergaenzen | `src/modules/projekte/nachtragTerrainRepository.js:109` | `src/modules/projekte/components/NachtragTerrainKarte.jsx:53` | projektmanager | statistiker | projekte (module, `src/lib/roles.js:1574`) |
| Nachtrag Terrain | 4. Mehrleistung Bestaetigen | `src/modules/projekte/nachtragTerrainRepository.js:134` | `src/modules/projekte/components/NachtragTerrainKarte.jsx:41` | projektmanager | statistiker | projekte (module, `src/lib/roles.js:1574`) |
| Vertragsdaten | 1. Vertragsdaten Speichern | `src/modules/projekte/vertragsdaten.js:91` | `src/modules/projekte/components/ProjektAuftrag.jsx:34` | projektmanager | statistiker | projekte (module, `src/lib/roles.js:1574`) |

## Module projektierung

| Ablauf | Schritt | geste (fichier:ligne) | écran | profil | peut aussi | droit |
|---|---|---|---|---|---|---|
| Roh | 1. Speichern | `src/modules/projektierung/repository.js:311` | `src/modules/projektierung/components/ProjektierungBereich.jsx:290` | projektmanager | statistiker | projekte (module, `src/lib/roles.js:1574`) |
| Roh | 2. Index Neu Aufbauen | `src/modules/projektierung/repository.js:402` | `src/modules/projektierung/components/ProjektierungBereich.jsx:730` | projektmanager | statistiker | projekte (module, `src/lib/roles.js:1574`) |
| Roh | 3. Regelwerk Speichern | `src/modules/projektierung/repository.js:432` | `src/modules/projektierung/components/ProjektierungBereich.jsx:739` | projektmanager | statistiker | projekte (module, `src/lib/roles.js:1574`) |
| Roh | 4. Regelwerk Zuruecksetzen | `src/modules/projektierung/repository.js:459` | `src/modules/projektierung/components/ProjektierungBereich.jsx:744` | projektmanager | statistiker | projekte (module, `src/lib/roles.js:1574`) |
| Roh | 5. Loeschen | `src/modules/projektierung/repository.js:367` | `src/modules/projektierung/components/ProjektierungBereich.jsx:726` | projektmanager | statistiker | projekte (module, `src/lib/roles.js:1574`) |

## Module smart

| Ablauf | Schritt | geste (fichier:ligne) | écran | profil | peut aussi | droit |
|---|---|---|---|---|---|---|
| Roh | 1. Anlegen | `src/modules/smart/dossierRepository.js:108` | `src/legacy/App.jsx:4334` | jedes | — | koordination (module, `src/lib/roles.js:1567`) |
| Roh | 2. Wochenbild Vormerken | `src/modules/smart/bilanzRepository.js:51` | `src/legacy/App.jsx:4616` | jedes | — | koordination (module, `src/lib/roles.js:1567`) |
| Roh | 3. Abgleichen | `src/modules/smart/dossierRepository.js:125` | `src/legacy/App.jsx:4334` | jedes | — | koordination (module, `src/lib/roles.js:1567`) |
| Roh | 4. Aufschieben | `src/modules/smart/dossierRepository.js:148` | `src/legacy/App.jsx:4334` | jedes | — | koordination (module, `src/lib/roles.js:1567`) |
| Roh | 5. Loesung Bestaetigen | `src/modules/smart/dossierRepository.js:201` | `src/legacy/App.jsx:4334` | jedes | — | koordination (module, `src/lib/roles.js:1567`) |
| Roh | 6. Weitergeben | `src/modules/smart/dossierRepository.js:259` | `src/legacy/App.jsx:4334` | jedes | — | koordination (module, `src/lib/roles.js:1567`) |
| Roh | 7. Kette Vermerken | `src/modules/smart/dossierRepository.js:280` | `src/legacy/App.jsx:4334` | jedes | — | koordination (module, `src/lib/roles.js:1567`) |
| Roh | 8. Vorschlagen | `src/modules/smart/woerterbuchRepository.js:82` | `src/legacy/App.jsx:4334` | jedes | — | koordination (module, `src/lib/roles.js:1567`) |
| Roh | 9. Entscheiden | `src/modules/smart/dossierRepository.js:175` | `src/legacy/App.jsx:4334` | jedes | — | koordination (module, `src/lib/roles.js:1567`) |
| Roh | 10. Annehmen | `src/modules/smart/woerterbuchRepository.js:96` | `src/legacy/App.jsx:4334` | jedes | — | koordination (module, `src/lib/roles.js:1567`) |
| Roh | 11. Ablehnen | `src/modules/smart/woerterbuchRepository.js:116` | `src/legacy/App.jsx:4334` | jedes | — | koordination (module, `src/lib/roles.js:1567`) |

## Module stammdaten

| Ablauf | Schritt | geste (fichier:ligne) | écran | profil | peut aussi | droit |
|---|---|---|---|---|---|---|
| Stammdaten Schirm | 1. Konto Hierher | `src/modules/stammdaten/StammdatenSchirm.jsx:631` | `src/modules/stammdaten/StammdatenSchirm.jsx:631` | verwaltung | — | verwaltung (fichier, `src/modules/stammdaten/StammdatenSchirm.jsx:214`) |

## Module statistik

| Ablauf | Schritt | geste (fichier:ligne) | écran | profil | peut aussi | droit |
|---|---|---|---|---|---|---|
|  befunde | 1. Befund Anlegen | `src/modules/statistik/befunde.js:127` | `src/modules/statistik/components/Wirtschaft.jsx:344` | statistiker | — | kosten (module, `src/lib/roles.js:1374`) |
|  befunde | 2. Befund Abschliessen | `src/modules/statistik/befunde.js:217` | `src/modules/statistik/components/Wirtschaft.jsx:734` | statistiker | — | kosten (module, `src/lib/roles.js:1374`) |
|  befunde | 3. Aufgabe Verknuepfen | `src/modules/statistik/befunde.js:284` | `src/modules/statistik/components/Wirtschaft.jsx:707` | statistiker | — | kosten (module, `src/lib/roles.js:1374`) |
|  entscheidungen | 1. Vorschlagen | `src/modules/statistik/entscheidungen.js:75` | `src/modules/statistik/components/WirtschaftCockpit.jsx:561` | statistiker | — | kosten (module, `src/lib/roles.js:1374`) |
|  entscheidungen | 2. Korrigieren | `src/modules/statistik/entscheidungen.js:191` | `src/modules/statistik/components/WirtschaftCockpit.jsx:644` | statistiker | — | kosten (module, `src/lib/roles.js:1374`) |
|  entscheidungen | 3. Wirkung Erfassen | `src/modules/statistik/entscheidungen.js:276` | `src/modules/statistik/components/WirtschaftCockpit.jsx:970` | statistiker | — | kosten (module, `src/lib/roles.js:1374`) |
|  regeln | 1. Setzen | `src/modules/statistik/entscheidungen.js:374` | `src/modules/statistik/components/WirtschaftCockpit.jsx:281` | statistiker | — | kosten (appelant, `src/modules/statistik/components/WirtschaftCockpit.jsx:293`) |
|  regeln | 2. Zuruecksetzen | `src/modules/statistik/entscheidungen.js:411` | `src/modules/statistik/components/WirtschaftCockpit.jsx:311` | statistiker | — | kosten (module, `src/lib/roles.js:1374`) |
| Kv | 1. Kostenmodell Setzen | `src/modules/statistik/repository.js:192` | `src/legacy/App.jsx:9693` | statistiker | — | kosten (module, `src/lib/roles.js:1374`) |
| Kv | 2. Kostenmodell Zuruecksetzen | `src/modules/statistik/repository.js:238` | `src/legacy/App.jsx:9693` | statistiker | — | kosten (module, `src/lib/roles.js:1374`) |
| Kv | 3. Zuordnung Setzen | `src/modules/statistik/repository.js:264` | `src/legacy/App.jsx:9693` | statistiker | — | kosten (module, `src/lib/roles.js:1374`) |
| Kv | 4. Eigene Kosten Speichern | `src/modules/statistik/repository.js:584` | `src/modules/statistik/components/StatistikBereich.jsx:1539` | statistiker | — | kosten (module, `src/lib/roles.js:1374`) |
| Kv | 5. Eigene Kosten Loeschen | `src/modules/statistik/repository.js:683` | `src/modules/statistik/components/StatistikBereich.jsx:1575` | statistiker | — | kosten (module, `src/lib/roles.js:1374`) |
| Kv | 6. Eigene Kosten Wiederherstellen | `src/modules/statistik/repository.js:738` | `src/modules/statistik/components/StatistikBereich.jsx:1588` | statistiker | — | kosten (module, `src/lib/roles.js:1374`) |
| Statistik | 1. Datev Einstellungen Setzen | `src/modules/statistik/repository.js:996` | `src/modules/statistik/components/DatevEinstellungen.jsx:37` | statistiker | — | kosten (module, `src/lib/roles.js:1374`) |

## Module tagesbericht

| Ablauf | Schritt | geste (fichier:ligne) | écran | profil | peut aussi | droit |
|---|---|---|---|---|---|---|
| Ablauf | 1. Schreiben | `src/modules/tagesbericht/ablaufRepository.js:81` | `src/modules/tagesbericht/components/AblaufVerwaltung.jsx:151` | jedes | — | koordination (module, `src/lib/roles.js:1567`) |
| Anhang | 1. Archivieren | `src/modules/tagesbericht/anhangRepository.js:138` | `src/modules/tagesbericht/components/AnhaengeBlock.jsx:92` | jedes | — | koordination (module, `src/lib/roles.js:1567`) |
| Dialog | 1. Lesen | `src/modules/tagesbericht/dialogRepository.js:49` | `src/modules/tagesbericht/components/MeinTagesbericht.jsx:283` | jedes | — | koordination (module, `src/lib/roles.js:1567`) |
| Dialog | 2. Punkte Offen | `src/modules/tagesbericht/dialogRepository.js:93` | `src/modules/tagesbericht/components/NurLesen.jsx:19` | jedes | — | koordination (module, `src/lib/roles.js:1567`) |
| Einstufung | 1. Einstufen | `src/modules/tagesbericht/netzVorschlaege.js:491` | `src/modules/tagesbericht/components/NetzSchutzEinstufung.jsx:83` | jedes | — | koordination (module, `src/lib/roles.js:1567`) |
| Fristen | 1. Schreiben | `src/modules/tagesbericht/fristenRepository.js:145` | `src/modules/tagesbericht/components/Fristen.jsx:123` | jedes | — | koordination (module, `src/lib/roles.js:1567`) |
| Fristen | 2. Erledigen | `src/modules/tagesbericht/fristenRepository.js:134` | `src/modules/tagesbericht/components/Fristen.jsx:40` | jedes | — | koordination (module, `src/lib/roles.js:1567`) |
| Funktion Last | 1. Anwenden | `src/modules/tagesbericht/zwillingFunktionRegler.js:53` | `src/modules/tagesbericht/components/FunktionReglerKarte.jsx:113` | jedes | — | koordination (module, `src/lib/roles.js:1567`) |
| Funktion Last | 2. Zurueck | `src/modules/tagesbericht/zwillingFunktionRegler.js:58` | `src/modules/tagesbericht/components/FunktionReglerKarte.jsx:125` | jedes | — | koordination (module, `src/lib/roles.js:1567`) |
| Kanal | 1. Anwenden | `src/modules/tagesbericht/zwillingSignalKanal.js:52` | `src/modules/tagesbericht/components/SignalKanalKarte.jsx:117` | jedes | — | koordination (module, `src/lib/roles.js:1567`) |
| Kanal | 2. Zurueck | `src/modules/tagesbericht/zwillingSignalKanal.js:57` | `src/modules/tagesbericht/components/NetzCockpit.jsx:267` | jedes | — | koordination (module, `src/lib/roles.js:1567`) |
| Kette | 1. Anwenden | `src/modules/tagesbericht/zwillingEskalation.js:50` | `src/modules/tagesbericht/components/EskalationKetteTeil.jsx:141` | jedes | — | koordination (module, `src/lib/roles.js:1567`) |
| Kette | 2. Zurueck | `src/modules/tagesbericht/zwillingEskalation.js:55` | `src/modules/tagesbericht/components/EskalationKetteTeil.jsx:155` | jedes | — | koordination (module, `src/lib/roles.js:1567`) |
| Leitung | 1. Entscheiden | `src/modules/tagesbericht/netzVorschlaege.js:522` | `src/modules/tagesbericht/components/EntlastungKarte.jsx:118` | jedes | — | koordination (module, `src/lib/roles.js:1567`) |
| Lernen | 1. Annehmen | `src/modules/tagesbericht/repository.js:453` | `src/modules/tagesbericht/components/NetzCockpit.jsx:226` | jedes | — | koordination (module, `src/lib/roles.js:1567`) |
| Lernen | 2. Ablehnen | `src/modules/tagesbericht/repository.js:477` | `src/modules/tagesbericht/components/PersonLeser.jsx:77` | jedes | — | koordination (module, `src/lib/roles.js:1567`) |
| Netz | 1. Entscheiden | `src/modules/tagesbericht/netzVorschlaege.js:62` | `src/modules/tagesbericht/components/EntlastungKarte.jsx:118` | jedes | — | koordination (module, `src/lib/roles.js:1567`) |
| Quittung | 1. Quittieren | `src/modules/tagesbericht/uebergabeQuittung.js:79` | `src/modules/tagesbericht/components/UebergabeNotiz.jsx:47` | jedes | — | koordination (module, `src/lib/roles.js:1567`) |
| Reglage | 1. Anwenden | `src/modules/tagesbericht/rejeuReglageDienst.js:53` | `src/modules/tagesbericht/components/NetzRegelTest.jsx:247` | jedes | — | koordination (module, `src/lib/roles.js:1567`) |
| Reglage | 2. Zurueck | `src/modules/tagesbericht/rejeuReglageDienst.js:58` | `src/modules/tagesbericht/components/NetzCockpit.jsx:267` | jedes | — | koordination (module, `src/lib/roles.js:1567`) |
| Regler | 1. Anwenden | `src/modules/tagesbericht/zwillingSignalRegler.js:52` | `src/modules/tagesbericht/components/SignalReglerTeil.jsx:91` | jedes | — | koordination (module, `src/lib/roles.js:1567`) |
| Regler | 2. Zurueck | `src/modules/tagesbericht/zwillingSignalRegler.js:57` | `src/modules/tagesbericht/components/SignalReglerTeil.jsx:103` | jedes | — | koordination (module, `src/lib/roles.js:1567`) |
| Rueckgabe | 1. Schreiben | `src/modules/tagesbericht/uebergabeQuittung.js:103` | `src/modules/tagesbericht/components/UebergabeNotiz.jsx:84` | jedes | — | koordination (module, `src/lib/roles.js:1567`) |
| Schritt | 1. Anwenden | `src/modules/tagesbericht/schrittSteuerung.js:115` | `src/modules/tagesbericht/components/NetzSteuerung.jsx:151` | jedes | — | koordination (module, `src/lib/roles.js:1567`) |
| Schritt | 2. Ende | `src/modules/tagesbericht/schrittSteuerung.js:120` | `src/modules/tagesbericht/components/SchrittSteuerung.jsx:158` | jedes | — | koordination (module, `src/lib/roles.js:1567`) |
| Schritt | 3. Zurueck | `src/modules/tagesbericht/schrittSteuerung.js:124` | `src/modules/tagesbericht/components/NetzSteuerung.jsx:164` | jedes | — | koordination (module, `src/lib/roles.js:1567`) |
| Schwelle | 1. Anwenden | `src/modules/tagesbericht/zwillingSignalSchwelle.js:51` | `src/modules/tagesbericht/components/NetzRegelTest.jsx:247` | jedes | — | koordination (module, `src/lib/roles.js:1567`) |
| Schwelle | 2. Zurueck | `src/modules/tagesbericht/zwillingSignalSchwelle.js:56` | `src/modules/tagesbericht/components/NetzRegelTest.jsx:275` | jedes | — | koordination (module, `src/lib/roles.js:1567`) |
| Steuerung | 1. Verlauf | `src/modules/tagesbericht/netzVorschlaege.js:437` | `src/modules/tagesbericht/components/AutopilotTeile1215.jsx:19` | jedes | — | koordination (module, `src/lib/roles.js:1567`) |
| Steuerung | 2. Simulation Melden | `src/modules/tagesbericht/netzVorschlaege.js:446` | `src/modules/tagesbericht/components/NetzRegelTest.jsx:251` | jedes | — | koordination (module, `src/lib/roles.js:1567`) |
| Steuerung | 3. Anwenden | `src/modules/tagesbericht/netzVorschlaege.js:451` | `src/modules/tagesbericht/components/EskalationVerantwortungKarte.jsx:131` | jedes | — | koordination (module, `src/lib/roles.js:1567`) |
| Steuerung | 4. Zurueck | `src/modules/tagesbericht/netzVorschlaege.js:457` | `src/modules/planspiel1215/host/pupitre/MotorPult.jsx:25` | jedes | — | koordination (module, `src/lib/roles.js:1567`) |
| Stufe3 | 1. Uebernehmen | `src/modules/tagesbericht/stufe3Vorschlag.js:105` | `src/modules/tagesbericht/components/Stufe3VorschlagKarte.jsx:110` | jedes | — | koordination (module, `src/lib/roles.js:1567`) |
| Stufe3 | 2. Zuruecksetzen | `src/modules/tagesbericht/stufe3Vorschlag.js:111` | `src/modules/tagesbericht/components/Stufe3VorschlagKarte.jsx:122` | jedes | — | koordination (module, `src/lib/roles.js:1567`) |
| Tagesbericht | 1. Stamm Schreiben | `src/modules/tagesbericht/repository.js:236` | `src/modules/tagesbericht/components/StammEditor.jsx:165` | jedes | — | koordination (module, `src/lib/roles.js:1567`) |
| Tagesbericht | 2. Erinnern | `src/modules/tagesbericht/repository.js:248` | `src/modules/tagesbericht/components/ErfassungsStand.jsx:63` | jedes | — | koordination (module, `src/lib/roles.js:1567`) |
| Tagesbericht | 3. Zahl | `src/modules/tagesbericht/repository.js:296` | `src/modules/tagesbericht/components/NetzCockpit.jsx:370` | jedes | — | koordination (module, `src/lib/roles.js:1567`) |
| Tagesbericht | 4. Auftrag Abteilung Setzen | `src/modules/tagesbericht/repository.js:334` | `src/modules/tagesbericht/components/AuftraegeLeitung.jsx:98` | jedes | — | koordination (module, `src/lib/roles.js:1567`) |
| Tagesbericht | 5. Auftrag Anlegen | `src/modules/tagesbericht/repository.js:340` | `src/modules/tagesbericht/components/AuftraegeLeitung.jsx:114` | jedes | — | koordination (module, `src/lib/roles.js:1567`) |
| Tagesbericht | 6. Mein Zwilling Profil Lesen | `src/modules/tagesbericht/repository.js:359` | `src/modules/tagesbericht/components/MeinZwilling.jsx:74` | jedes | — | koordination (module, `src/lib/roles.js:1567`) |
| Tagesbericht | 7. Auftrag Uebernehmen | `src/modules/tagesbericht/repository.js:369` | `src/modules/tagesbericht/components/MeinZwilling.jsx:123` | jedes | — | koordination (module, `src/lib/roles.js:1567`) |
| Uebergabe | 1. Schreiben | `src/modules/tagesbericht/uebergabe.js:80` | `src/modules/tagesbericht/components/UebergabeNotiz.jsx:84` | jedes | — | koordination (module, `src/lib/roles.js:1567`) |
| Verantwortung | 1. Anwenden | `src/modules/tagesbericht/zwillingEskalationVerantwortung.js:51` | `src/modules/tagesbericht/components/EskalationVerantwortungKarte.jsx:131` | jedes | — | koordination (module, `src/lib/roles.js:1567`) |
| Verantwortung | 2. Zurueck | `src/modules/tagesbericht/zwillingEskalationVerantwortung.js:56` | `src/modules/tagesbericht/components/EskalationVerantwortungKarte.jsx:142` | jedes | — | koordination (module, `src/lib/roles.js:1567`) |
| Verbindungen | 1. Entscheiden | `src/modules/tagesbericht/netzVorschlaege.js:406` | `src/modules/tagesbericht/components/EntlastungKarte.jsx:118` | jedes | — | koordination (module, `src/lib/roles.js:1567`) |
| Vertretung Rpc | 1. Kann Nicht | `src/modules/tagesbericht/repository.js:531` | `src/modules/tagesbericht/components/MeineVertretung.jsx:292` | jedes | — | koordination (module, `src/lib/roles.js:1567`) |
| Zielgespraech Termin | 1. Termin Vorschlagen | `src/modules/tagesbericht/zielgespraechTermin.js:82` | `src/modules/tagesbericht/components/ZielgespraechTermin.jsx:41` | jedes | — | koordination (module, `src/lib/roles.js:1567`) |

## Module unterkunft

| Ablauf | Schritt | geste (fichier:ligne) | écran | profil | peut aussi | droit |
|---|---|---|---|---|---|---|
|  marken | 1. Setzen | `src/modules/unterkunft/elMarke.js:77` | `src/legacy/App.jsx:14702` | unterkunft | einsatzleiter, verwaltung | unterkunft (module, `src/lib/roles.js:1310`) |
|  regeln | 1. Setzen | `src/modules/unterkunft/repository.js:1993` | `src/legacy/App.jsx:14702` | unterkunft | einsatzleiter, verwaltung | unterkunft (module, `src/lib/roles.js:1310`) |
|  roh | 1. Anlegen | `src/modules/unterkunft/repository.js:147` | `src/legacy/App.jsx:4902` | unterkunft | einsatzleiter, verwaltung | unterkunft (module, `src/lib/roles.js:1310`) |
|  roh | 2. Aendern | `src/modules/unterkunft/repository.js:183` | `src/modules/fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx:212` | unterkunft | einsatzleiter, verwaltung | unterkunft (module, `src/lib/roles.js:1310`) |
|  roh | 3. Belegung Aendern | `src/modules/unterkunft/repository.js:510` | `src/modules/unterkunft/components/UnterkunftHaeuser.jsx:335` | unterkunft | einsatzleiter, verwaltung | unterkunft (module, `src/lib/roles.js:1310`) |
|  roh | 4. Wer | `src/modules/unterkunft/repository.js:599` | `src/legacy/App.jsx:3902` | unterkunft | einsatzleiter, verwaltung | unterkunft (module, `src/lib/roles.js:1310`) |
|  roh | 5. Zahlung Loeschen | `src/modules/unterkunft/repository.js:718` | `src/modules/unterkunft/components/UnterkunftHaeuser.jsx:658` | unterkunft | einsatzleiter, verwaltung | unterkunft (module, `src/lib/roles.js:1310`) |
|  roh | 6. Belegung Wieder Oeffnen | `src/modules/unterkunft/repository.js:806` | `src/modules/unterkunft/components/UnterkunftHaeuser.jsx:615` | unterkunft | einsatzleiter, verwaltung | unterkunft (module, `src/lib/roles.js:1310`) |
|  roh | 7. Nachfass Bestaetigen | `src/modules/unterkunft/repository.js:863` | `src/modules/unterkunft/components/UnterkunftUebersicht.jsx:283` | unterkunft | einsatzleiter, verwaltung | unterkunft (geste, `src/modules/unterkunft/repository.js:865`) |
|  roh | 8. Freigeben | `src/modules/unterkunft/repository.js:740` | `src/modules/unterkunft/components/UnterkunftHaeuser.jsx:591` | unterkunft | einsatzleiter, verwaltung | unterkunft (module, `src/lib/roles.js:1310`) |
|  roh | 9. Loeschen | `src/modules/unterkunft/repository.js:228` | `src/modules/einsatzsteuerung/components/SaatPanel.jsx:247` | unterkunft | einsatzleiter, verwaltung | unterkunft (module, `src/lib/roles.js:1310`) |
|  vertraege | 1. Anlegen | `src/modules/unterkunft/repository.js:1512` | `src/legacy/App.jsx:4902` | unterkunft | einsatzleiter, verwaltung | unterkunft (module, `src/lib/roles.js:1310`) |
|  vertraege | 2. Aendern | `src/modules/unterkunft/repository.js:1553` | `src/modules/fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx:212` | unterkunft | einsatzleiter, verwaltung | unterkunft (module, `src/lib/roles.js:1310`) |
|  vertraege | 3. Wieder Oeffnen | `src/modules/unterkunft/repository.js:1589` | `src/legacy/App.jsx:4936` | unterkunft | einsatzleiter, verwaltung | unterkunft (module, `src/lib/roles.js:1310`) |
|  vertraege | 4. Beenden | `src/modules/unterkunft/repository.js:1621` | `src/modules/unterkunft/components/UnterkunftVertraege.jsx:90` | unterkunft | einsatzleiter, verwaltung | unterkunft (module, `src/lib/roles.js:1310`) |
|  vertraege | 5. Stornieren | `src/modules/unterkunft/repository.js:1684` | `src/modules/unterkunft/components/UnterkunftVertraege.jsx:106` | unterkunft | einsatzleiter, verwaltung | unterkunft (module, `src/lib/roles.js:1310`) |
|  zahlungen Neu | 1. Erfassen | `src/modules/unterkunft/repository.js:1809` | `src/legacy/App.jsx:13314` | unterkunft | einsatzleiter, verwaltung | unterkunft (module, `src/lib/roles.js:1310`) |
|  zahlungen Neu | 2. Klaerung | `src/modules/unterkunft/repository.js:1876` | `src/modules/unterkunft/components/UnterkunftVertraege.jsx:185` | unterkunft | einsatzleiter, verwaltung | unterkunft (module, `src/lib/roles.js:1310`) |
|  zahlungen Neu | 3. Korrigieren | `src/modules/unterkunft/repository.js:1906` | `src/modules/unterkunft/components/UnterkunftVertraege.jsx:226` | unterkunft | einsatzleiter, verwaltung | unterkunft (module, `src/lib/roles.js:1310`) |
|  zahlungen Neu | 4. Loeschen | `src/modules/unterkunft/repository.js:1959` | `src/modules/einsatzsteuerung/components/SaatPanel.jsx:247` | unterkunft | einsatzleiter, verwaltung | unterkunft (module, `src/lib/roles.js:1310`) |
|  zuordnungen | 1. Anlegen | `src/modules/unterkunft/repository.js:1289` | `src/legacy/App.jsx:4902` | unterkunft | einsatzleiter, verwaltung | unterkunft (module, `src/lib/roles.js:1310`) |
|  zuordnungen | 2. Aendern | `src/modules/unterkunft/repository.js:1343` | `src/modules/fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx:212` | unterkunft | einsatzleiter, verwaltung | unterkunft (module, `src/lib/roles.js:1310`) |
|  zuordnungen | 3. Wieder Oeffnen | `src/modules/unterkunft/repository.js:1460` | `src/legacy/App.jsx:4936` | unterkunft | einsatzleiter, verwaltung | unterkunft (module, `src/lib/roles.js:1310`) |
|  zuordnungen | 4. Beenden | `src/modules/unterkunft/repository.js:1372` | `src/modules/unterkunft/components/UnterkunftVertraege.jsx:90` | unterkunft | einsatzleiter, verwaltung | unterkunft (module, `src/lib/roles.js:1310`) |
| Unterkunft | 1. Unterkunft Problem Uebernehmen | `src/modules/unterkunft/repository.js:2654` | `src/modules/unterkunft/components/UkProbleme.jsx:40` | unterkunft | einsatzleiter, verwaltung | unterkunft (geste, `src/modules/unterkunft/repository.js:2655`) |
| Unterkunft | 2. Unterkunft Problem Erledigen | `src/modules/unterkunft/repository.js:2673` | `src/modules/unterkunft/components/UkProbleme.jsx:30` | unterkunft | einsatzleiter, verwaltung | unterkunft (geste, `src/modules/unterkunft/repository.js:2674`) |

## Module v2

| Ablauf | Schritt | geste (fichier:ligne) | écran | profil | peut aussi | droit |
|---|---|---|---|---|---|---|
| Lernen Karte | 1. Entscheiden | `src/modules/v2/anschluss/LernenKarte.jsx:41` | `src/modules/v2/anschluss/LernenKarte.jsx:41` | — | — | — |

## Module verwaltung

| Ablauf | Schritt | geste (fichier:ligne) | écran | profil | peut aussi | droit |
|---|---|---|---|---|---|---|
|  funktionen Repository Roh | 1. Funktionen Bestaetigen | `src/modules/verwaltung/funktionenRepository.js:103` | `src/modules/stammdaten/StammdatenSchirm.jsx:1273` | verwaltung | — | verwaltung (appelant, `src/modules/stammdaten/StammdatenSchirm.jsx:1272`) |
|  funktionen Repository Roh | 2. Funktionen Zuruecknehmen | `src/modules/verwaltung/funktionenRepository.js:178` | `src/modules/stammdaten/StammdatenSchirm.jsx:1275` | verwaltung | — | verwaltung (appelant, `src/modules/stammdaten/StammdatenSchirm.jsx:1272`) |
| Kv | 1. Personalakte Trennen | `src/modules/verwaltung/repository.js:539` | `src/modules/verwaltung/components/VerwaltungBereich.jsx:252` | verwaltung | — | verwaltung (module, `src/lib/roles.js:1746`) |
| Kv | 2. Dokument Typ Speichern | `src/modules/verwaltung/repository.js:563` | `src/modules/verwaltung/components/PlansperreJeFunktion.jsx:84` | verwaltung | — | verwaltung (module, `src/lib/roles.js:1746`) |
| Kv | 3. Dokument Typ Loeschen | `src/modules/verwaltung/repository.js:676` | `src/modules/verwaltung/components/VerwaltungBereich.jsx:740` | verwaltung | — | verwaltung (module, `src/lib/roles.js:1746`) |
| Kv | 4. Dokument Typ Wiederherstellen | `src/modules/verwaltung/repository.js:718` | `src/modules/verwaltung/components/VerwaltungBereich.jsx:936` | verwaltung | — | verwaltung (module, `src/lib/roles.js:1746`) |
| Kv | 5. Dokument Typ Endgueltig Loeschen | `src/modules/verwaltung/repository.js:751` | `src/modules/verwaltung/components/VerwaltungBereich.jsx:945` | verwaltung | — | verwaltung (module, `src/lib/roles.js:1746`) |
| Kv | 6. Dokument Speichern | `src/modules/verwaltung/repository.js:774` | `src/modules/verwaltung/components/VerwaltungBereich.jsx:1145` | verwaltung | — | verwaltung (module, `src/lib/roles.js:1746`) |
| Kv | 7. Dokument Loeschen | `src/modules/verwaltung/repository.js:902` | `src/modules/verwaltung/components/VerwaltungBereich.jsx:1174` | verwaltung | — | verwaltung (module, `src/lib/roles.js:1746`) |
| Kv | 8. Dokument Wiederherstellen | `src/modules/verwaltung/repository.js:1047` | `src/modules/verwaltung/components/VerwaltungBereich.jsx:1442` | verwaltung | — | verwaltung (module, `src/lib/roles.js:1746`) |
| Kv | 9. Mitarbeiter Entfernt | `src/modules/verwaltung/repository.js:1089` | `src/modules/stammdaten/StammdatenSchirm.jsx:456` | verwaltung | — | verwaltung (module, `src/lib/roles.js:1746`) |
| Kv | 10. Standard Typen Sicherstellen | `src/modules/verwaltung/repository.js:1401` | `src/legacy/App.jsx:4492` | verwaltung | — | verwaltung (module, `src/lib/roles.js:1746`) |
| Kv | 11. Medizinisch Oeffnen | `src/modules/verwaltung/repository.js:1755` | `src/modules/verwaltung/components/VerwaltungBereich.jsx:2499` | verwaltung | — | verwaltung (module, `src/lib/roles.js:1746`) |
| Kv | 12. Schulung Speichern | `src/modules/verwaltung/repository.js:1790` | `src/modules/verwaltung/components/VerwaltungBereich.jsx:1522` | verwaltung | — | verwaltung (module, `src/lib/roles.js:1746`) |
| Kv | 13. Schulung Loeschen | `src/modules/verwaltung/repository.js:1934` | `src/modules/verwaltung/components/VerwaltungBereich.jsx:1553` | verwaltung | — | verwaltung (module, `src/lib/roles.js:1746`) |
| Kv | 14. Schulung Wiederherstellen | `src/modules/verwaltung/repository.js:1967` | `src/modules/verwaltung/components/VerwaltungBereich.jsx:1721` | verwaltung | — | verwaltung (module, `src/lib/roles.js:1746`) |
| Kv | 15. Urlaub Vorlage Setzen | `src/modules/verwaltung/repository.js:2451` | `src/modules/verwaltung/components/VerwaltungBereich.jsx:1788` | verwaltung | — | verwaltung (module, `src/lib/roles.js:1746`) |
| Kv | 16. Urlaub Vorlage Entfernen | `src/modules/verwaltung/repository.js:2485` | `src/modules/verwaltung/components/VerwaltungBereich.jsx:1932` | verwaltung | — | verwaltung (module, `src/lib/roles.js:1746`) |
| Kv | 17. Uebertrag Verfall Buchen | `src/modules/verwaltung/repository.js:2510` | `src/modules/verwaltung/components/VerwaltungBereich.jsx:1830` | verwaltung | — | verwaltung (module, `src/lib/roles.js:1746`) |
| Kv | 18. Uebertrag Verfall Aufheben | `src/modules/verwaltung/repository.js:2536` | `src/modules/verwaltung/components/VerwaltungBereich.jsx:2165` | verwaltung | — | verwaltung (module, `src/lib/roles.js:1746`) |
| Kv | 19. Kosten Speichern | `src/modules/verwaltung/repository.js:2874` | `src/modules/verwaltung/components/VerwaltungBereich.jsx:2207` | verwaltung | — | verwaltung (module, `src/lib/roles.js:1746`) |
| Kv | 20. Kosten Loeschen | `src/modules/verwaltung/repository.js:2938` | `src/modules/verwaltung/components/VerwaltungBereich.jsx:2249` | verwaltung | — | verwaltung (module, `src/lib/roles.js:1746`) |
| Kv | 21. Kosten Wiederherstellen | `src/modules/verwaltung/repository.js:2987` | `src/modules/verwaltung/components/VerwaltungBereich.jsx:2454` | verwaltung | — | verwaltung (module, `src/lib/roles.js:1746`) |
| Kv | 22. Funktionen Setzen | `src/modules/verwaltung/repository.js:3027` | `src/modules/verwaltung/components/VerwaltungBereich.jsx:1099` | verwaltung | — | verwaltung (module, `src/lib/roles.js:1746`) |
| Kv | 23. Psa Artikel Speichern | `src/modules/verwaltung/repository.js:3069` | `src/modules/verwaltung/components/VerwaltungBereich.jsx:2713` | verwaltung | — | verwaltung (module, `src/lib/roles.js:1746`) |
| Kv | 24. Psa Artikel Loeschen | `src/modules/verwaltung/repository.js:3125` | `src/modules/verwaltung/components/VerwaltungBereich.jsx:2731` | verwaltung | — | verwaltung (module, `src/lib/roles.js:1746`) |
| Kv | 25. Psa Artikel Wiederherstellen | `src/modules/verwaltung/repository.js:3149` | `src/modules/verwaltung/components/VerwaltungBereich.jsx:2961` | verwaltung | — | verwaltung (module, `src/lib/roles.js:1746`) |
| Kv | 26. Psa Bestellung Speichern | `src/modules/verwaltung/repository.js:3180` | `src/modules/verwaltung/components/VerwaltungBereich.jsx:2736` | verwaltung | — | verwaltung (module, `src/lib/roles.js:1746`) |
| Kv | 27. Psa Bestellung Liefern | `src/modules/verwaltung/repository.js:3221` | `src/modules/verwaltung/components/VerwaltungBereich.jsx:2743` | verwaltung | — | verwaltung (module, `src/lib/roles.js:1746`) |
| Kv | 28. Psa Lieferung Stornieren | `src/modules/verwaltung/repository.js:3263` | `src/modules/verwaltung/components/VerwaltungBereich.jsx:2933` | verwaltung | — | verwaltung (module, `src/lib/roles.js:1746`) |
| Kv | 29. Psa Bestellung Loeschen | `src/modules/verwaltung/repository.js:3299` | `src/modules/verwaltung/components/VerwaltungBereich.jsx:2760` | verwaltung | — | verwaltung (module, `src/lib/roles.js:1746`) |
| Kv | 30. Psa Bestellung Wiederherstellen | `src/modules/verwaltung/repository.js:3361` | `src/modules/verwaltung/components/VerwaltungBereich.jsx:2985` | verwaltung | — | verwaltung (module, `src/lib/roles.js:1746`) |
| Psa Ausgabe Bestand | 1. Psa Artikel Ausgabe Buchen Kv | `src/modules/verwaltung/psaAusgabeBestand.js:175` | `src/modules/verwaltung/components/VerwaltungBereich.jsx:2743` | verwaltung | — | verwaltung (module, `src/lib/roles.js:1746`) |

## Module zeitbefund

| Ablauf | Schritt | geste (fichier:ligne) | écran | profil | peut aussi | droit |
|---|---|---|---|---|---|---|
|  roh | 1. Umhaengen | `src/modules/zeitbefund/namenUmhaengen.js:52` | `src/legacy/App.jsx:3050` | einsatzleiter | teamleiter, lohn, lnb | zeitbefund (module, `src/lib/roles.js:1137`) |
|  roh | 2. Abwesenheit Zuruecknehmen | `src/modules/zeitbefund/repository.js:1292` | `src/modules/zeitbefund/components/Zeiterfassung.jsx:698` | einsatzleiter | teamleiter, lohn, lnb | zeitbefund (module, `src/lib/roles.js:1137`) |

## Module zwillingRegler

| Ablauf | Schritt | geste (fichier:ligne) | écran | profil | peut aussi | droit |
|---|---|---|---|---|---|---|
| Roh | 1. Festhalten | `src/modules/zwillingRegler/verhalten/vorhersageRepository.js:36` | `src/modules/zwillingRegler/verhalten/DiagnoseZwilling.jsx:32` | master | — | admin (écran Administrator) |

