# josan:voll_handeln_1213 — Josan voll fait les Aufträge (Z1, 13.12.2026)

**Ordre de la propriétaire (13.12.2026)** : le Josan-Assistent doit être « voll » et pouvoir faire les AUFTRÄGE.
Concept Zwilling 1213, chapitre 7 :
- Josan-Assistent : « Peut lancer un scénario. Ses Aufträge sont les actions du catalogue » ;
- raccordement 5 : « Aufträge de Josan, Ketten, Daueraufträge et Netz exécutent les mêmes actions du catalogue, avec une seule échelle d'autonomie » ;
- raccordement 7 : « Frage an Josan répond avec la chaîne de l'heure, les prévisions et les scénarios ».

Demande `josan:wissen_voll_1213` (les réponses de domaine). Lit `zwilling:regler_1213` (niveaux, simulateur).

## AN

1. **Un ordre n'est pas une question.** Sous `josan:wissen_voll_1213`, les domaines avalaient les phrases d'ordre (« Ich bin krank », « Erinnere … an den Tankbeleg », « Ordne das Fahrzeug zu », « Bereite die Unterkunft … vor » : 11 des 18 Aufträge n'étaient plus reconnus). Sous cette clé, une réponse de domaine cède à l'Auftrag que la grammaire lit ; « Zeig / Erklär » restent des questions.
2. **Les gestes d'une réponse de domaine.** Une réponse qui montre quelque chose d'ouvert propose, au plus, trois Aufträge en gestes :

   | Domaine | Geste | Auftrag | Porte au « Ja » |
   |---|---|---|---|
   | `kf_ln`, `kf_ln_postfach` | LN vorbereiten | `ln-vorbereiten` | `gehZu` LN-Management (KW de la semaine) |
   | `schichten_unbesetzt`, `schichten_problem` | Ersatz suchen | `ersatz-suchen` | `ketteStarten` |
   | `kraftstoff_belege` | Erinnern: <Name> (2 au plus) | `erinnern` | `sende` (cloche, `empfaengerFuer`) |
   | `unterkunft_fehlt` | Unterkunft entscheiden | `unterkunft-buchen` | `unterkunftEntscheiden` |
   | `kf_monatsabschluss`, `kf_lohn_pruefung` | Monat prüfen | `monat-pruefen` | `gehZu` Lohn-Monat |
   | `kf_projekte`, `kf_nachtraege` | Projekt oder Nachtrag anlegen | `nachtrag-anlegen` | `gehZu` Projekte |
   | `fuhrpark_zuordnung`, `fuhrpark_anfragen` | Fahrzeug zuweisen | `fahrzeug-zuweisen` | `gehZu` Fahrzeugliste |
   | `fahrgemeinschaft` | Fahrgemeinschaft zusammenstellen | `fahrgemeinschaft-zusammenstellen` | `gehZu` |
   | `zwilling_mein_offen` | Aufgabe zuweisen | `aufgabe-zuweisen` | `gehZu` Aufgaben |
   | `zwilling_vorausblick` | Bescheid geben, wenn sich das ändert | `veille-setzen` | `veilleSetzen` |

   Les quatre ordres « buero » ne sont proposés que sous `josan:buero_auftraege_1121`.
   Un geste ne fait RIEN : il pose l'Auftrag dans le fil (`AuftragKarte`), avec son aperçu. Seul « Ja, ausführen » appelle le livre des ordres (`auftragAusfuehren`) et les portes EXISTANTES de l'hôte, avec compte rendu, trace (`assistent_anfrage_gesendet`) et retour (`rueckgaengigPlan`). Aucune porte d'écriture neuve.
   **Droit** : la vue de l'Auftrag et celle du domaine dans le menu vivant (`ansichtenVon`) ; sans elles le geste n'est pas proposé, et cliqué quand même il se refuse (`kein_recht`).
3. **Les 18 Aufträge sont les actions du catalogue** (`lib/assistent/wissen/vollHandeln.js`, `AUFTRAG_ZEILEN`) :

   | Auftrag | Ligne du catalogue | Niveau demandé |
   |---|---|---|
   | tankbeleg-hochladen | 9c0a071882 Tankbeleg einreichen | 1 |
   | urlaub-beantragen, krank-melden, material-anfragen | 9b376beb9c Antrag vorbereiten | 1 |
   | ersatz-suchen | 599fa6d9fc Ersatz suchen | 2 |
   | veille-setzen | 756b7f7980 Wache notieren | 2 |
   | erinnern, nachricht-senden | 8636d4653c Erinnern / Nachricht senden | 3 |
   | verfuegbarkeit-fragen | 5cea2bb215 Nach der Verfügbarkeit fragen | 3 |
   | ln-vorbereiten | eeff4c629a LN · Vorbereitung anlegen | 2 |
   | monat-pruefen | 0b90588354 Prüfassistent | 1 |
   | plan-schreiben | 7b889101aa Im Plan schreiben | 3 |
   | unterkunft-buchen | b1feaac1e1 Unterkunft entscheiden | 3 |
   | oeffnen | 95d0a1f080 Auftrag „Ja, ausführen“ / „Nein“ | 1 |
   | nachtrag-anlegen | e73f5c47b3 Neues Projekt anlegen | 1 |
   | aufgabe-zuweisen | 9963932999 Aufgabe zuweisen (eig, lue seulement) | 1 |
   | fahrzeug-zuweisen | 0cbe5a38d1 Fahrzeug zuordnen | 1 |
   | fahrgemeinschaft-zusammenstellen | bdca9bbecc Fahrt anlegen aus Vorschlag | 1 |

   Niveau demandé (ch. 14) : ouvrir 1, préparer 2, exécuter après « Ja » 3. Le niveau de la ligne vient de `zwilling_autonomie_lesen` (source `zwillingAutonomie`) ; non lu : le niveau de départ du serveur (`aktion` 2, sinon 1 ; paie 1). **Au-dessus du niveau permis, Josan prépare seulement** : l'Auftrag devient « ouvrir l'écran où tu l'exécutes toi-même », et la carte dit pourquoi (« Diese Aktion steht auf Stufe 2 · Vorschlagen … »). S'applique aussi aux ordres tapés.
4. **« Was wäre wenn <Profil> ausfällt / <Baustelle> stoppt »** (`lib/assistent/wissen/szenario.js`) :
   - Profil : les heures de la chaîne de l'heure (cette semaine et la précédente) qui passent par ses maillons, sa Vertretung, ses conditions ; puis la LECTURE `zwilling_szenario_vorschau("vertretung", {abwesend:[profil], vertretung:{}})` complète la réponse (lignes du catalogue sans destinataire, charge des autres profils), avec le geste « Als Szenario speichern » (au « Ja » : `zwilling_szenario_speichern`, « entwurf » pour Geschäftsführung et Administrator, « training » sinon ; retour : `zwilling_szenario_verwerfen`).
   - Baustelle : les heures du Wochenplan qui tombent sur quatre semaines. Le simulateur commun ne connaît pas encore les Baustellen : Josan le dit et ne propose pas d'enregistrer.
   - Une personne nommée reste à la famille d'hier (`FACH.SIMULATION`).
5. **Vorausblick** : la prévision des quatre semaines reçoit documents, types et Schulungen (source `zVorausblickVoll`, lecture `verwaltungRepository.uebersicht`, sans pièce « medizinisch », sans fichier ni note) ; les pièces qui expirent avant une Schicht planifiée sont comptées ; ce qui manque encore est nommé.

## AUS

Josan voll d'aujourd'hui, au caractère près (banc : 4 profils × 20 questions comparés à la base). Aucun appel de plus.

## Interdits

- Rien n'est écrit sans un « Ja » humain.
- Aucun montant ni taux de paie, aucune donnée de santé.
- Destinataires : des personnes de la maison (cloche) et des profils, jamais les Funktionen du Tagesbericht.

## Fichiers

- `src/lib/assistent/wissen/vollHandeln.js`, `szenario.js`, `vorausblickVoll.js` (purs) ;
- `src/modules/assistent/vollHandelnTueren.js` (portes du simulateur, déjà écrites à l'étape 7) ;
- crochets d'une ligne, sans ligne ajoutée : `AssistentFrage.jsx`, `formulierung.js`, `faktenraum.js`, `auftragLauf.js` (retour du scénario), `gruppe-zwilling.js`, `quellen-zwilling.js` (une source de plus, `null` AUS).
- Banc : `src/lib/assistent/wissen/__tests__/voll-handeln-1213.test.js` (la base d'aujourd'hui s'extrait par `git archive <base> src` dans `$Z1_BASE`, défaut `/dev/shm/z1tmp/base/src`).
- Scène : `src/modules/assistent/__tests__/browser/josan-voll.html?voll=1` (portes du Regler inventées : `josan-voll-regler.js`).

## J3 (13.12.2026) — les trois manques levés

1. **Chaque « Ja » est mesuré.** Après chaque « Ja » exécuté, le livre des ordres (`auftragAusfuehren`, crochet d'une ligne) appelle la porte `jaMessen` (`vollHandelnTueren.js`, offerte seulement sous la clé) → RPC `zwilling_josan_ja_messen(auftrag, lauf, ausgang, vorbereitet)` (migration `20261213153000_josan_voll_messung_baustelle.sql`). Issues : `ausgefuehrt` (réussi), `abgebrochen` (une étape a refusé ou échoué : compte en erreur), `korrigiert` (l'humain demande « Rückgängig » : crochet d'une ligne dans `rueckgaengigAusfuehren`). Le serveur déduit la ligne du catalogue de l'Auftrag, juge le droit (bureau ; compte actif pour Tankbeleg/Antrag), compte un fait une fois (journal `zwilling_josan_ja`, RLS, nie löschen) et écrit `zwilling_autonomie_messung`. Le « Ja » d'une préparation (niveau 2) se mesure aussi, marqué `vorbereitet`.
   **La montée n'est jamais automatique** : la mesure ne touche pas `zwilling_autonomie`. Après 10 « Ja » réussis (≤ 10 % corrigés ou annulés) en 28 jours, la ligne PEUT passer au niveau 3 ; c'est la Geschäftsführung qui le pose dans le Regler (`zwilling_autonomie_setzen`, inchangé). Banc PGlite : `src/modules/assistent/__tests__/j3-ja-messung-baustelle-pglite.test.js`.
2. **Le simulateur connaît les Baustellen.** Sorte `baustelle_stopp` dans `zwilling_szenario_vorschau` / `zwilling_szenario_speichern` : l'appareil apporte des nombres (heures beauftragt/geplant et Schichten sur 4 semaines, personnes libérées, LV = numéros de commande du plan, Unterkunft liée, Fahrzeuge libérés ; aucun nom de personne), le serveur les borne et calcule les profils touchés sur le catalogue. « Als Szenario speichern » après « Ja » : toujours en **Übung** (le serveur refuse l'Entwurf, 0A000) — un stopp se décide dans le plan.
3. **Une personne nommée qui fait défaut** (« Was wäre, wenn <Name> ausfällt? ») : ses heures du plan sur 4 semaines, les Schichten à couvrir (jour, Baustelle, Funktion), la proposition de la semaine (`wasWaereWenn`) en une ligne, le geste « Ersatz suchen ». Aucun motif, aucune donnée de santé. Sans la vue « plan » (Mitarbeiter), la question reste à FACH.SIMULATION.

Inverse : `supabase/rollback/20261213153000_josan_voll_messung_baustelle_inverse.sql` (portes fermées, textes d'hier, contrainte resserrée NOT VALID ; rien n'est effacé).

## Retour

`read_from["josan:voll_handeln_1213"]` ≠ « an ».
