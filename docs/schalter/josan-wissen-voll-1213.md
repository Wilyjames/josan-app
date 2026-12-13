# josan:wissen_voll_1213 — Josan voll (Z1, 13.12.2026)

**Ordre de la propriétaire (13.12.2026)** : « le Josan assistant n'est pas complet… il doit être voll… il ne lit pas tout ».
Concept Zwilling 1213, chapitre 7 (Josan-Assistent : « répond sur toute la boucle ») et raccordement 7 (« une seule voix »).

- **AN** : une phrase que les neuf familles d'hier ne reconnaissent pas passe par `lib/assistent/wissen/stellen.js`.
  Josan reconnaît le domaine de l'app nommé (six langues) et l'intention : combien, ouvert, quand, où, qui, risque, heures perdues, aperçu.
  Il vérifie le droit par la vue du menu (`ansichtenVon`), puis lit ce que l'app a déjà chargé :
  - le monde de la file : `fileWelt` ;
  - les données du plan : `welt.data` ;
  - les sources que `useWissenQuellen` lit une fois en lecture seule : `welt.wissen`.

  Sans domaine nommé, « Was ist offen? / Überblick » rassemble tous les domaines du profil. « Was kannst du? » nomme les domaines lisibles.
- **AUS** : le refus « nicht erkannt » d'hier, mot pour mot. Aucun appel de source.
- **Interdits** :
  - aucun montant ni taux de paie, aucune donnée de paie individuelle ; du Lohn, seuls le type d'anomalie et le rôle ;
  - aucune donnée de santé ;
  - aucune écriture : Josan écrit par les Aufträge, après « Ja ».
- **Retour** : `read_from["josan:wissen_voll_1213"]` ≠ « an ».

## Groupe betrieb

Fichiers : `src/lib/assistent/wissen/gruppe-betrieb.js` (domaines, lecteurs purs), `src/modules/assistent/wissen/quellen-betrieb.js` (sources en lecture seule), banc `src/lib/assistent/wissen/__tests__/gruppe-betrieb-1213.test.js`.

| id | vue (droit) | source | ce que Josan dit |
|---|---|---|---|
| `meine_schicht` | — (soi-même) | `welt.data` (ou `welt.maWochen`), `nextShifts` | prochaine Schicht, Schicht d'un jour, lieu, Treffpunkt sur « wo » |
| `meine_antraege` | — (soi-même) | `welt.antraege` + `betriebSonstigeAntraege` | statut de ses Anträge ; Krankmeldung en nombre seul |
| `schichten_unbesetzt` | `plan` | `welt.data`, `offenePosten`, `sollLueckenDerWoche` | postes sans personne, manques de Sollbesetzung (dès aujourd'hui ou au jour nommé) |
| `schichten_problem` | `plan` | `welt.data`, `problemSchichten` | Schichten en Problem |
| `wochenplan` | `plan` | `welt.data`, `weekEinsaetze` | qui est planifié un jour, par Kasten et Spur F/T/S/N ; semaine en chiffres (hors aperçu) |
| `abwesenheit` | `abwesenheiten`, `urlaubverw` | `welt.antraege` | Urlaub ouverts/décidés, absents du jour ; Krankmeldung en nombre seul, sans nom ni motif |
| `antraege_sonstige` | `antr` | `betriebSonstigeAntraege` (`sonstigeAntraegeRepository.uebersicht`) | Tausch et Vorschuss en attente ; aucun montant |
| `zeitmeldung` | `antr` | `welt.antraege` (`nachmeldung`, `reklamation`) | Zeitmeldungen à examiner, sans motif |
| `bestaetigung` | `unbest`, `bestaetigungen` | `welt.file` (`schichtUnbestaetigt` / `bestaetigungOffen`) | Schichten non confirmées |
| `zeitbefund` | `durchfuehrung` | `betriebZeitbefunde` (`zeitbefundRepository.list`), `wasFehlt` | Ist-Zeit manquante sur le Stundenzettel, Ist non tranchée, présence ouverte (mois courant) |
| `durchfuehrung` | `durchfuehrung` | `betriebDurchfuehrung` (`durchfuehrungRepository.list`), `arbeitsliste`, `bilanz` | Schichten terminées sans Konstat |
| `bautagebuch` | `dokumentation`, `durchfuehrung` | `betriebBautagebuch` (`bautagebuchRepository.liste`, sous `doku:bautagebuch`) | jours de chantier passés sans Bautagebuch, Behinderungen |
| `mein_tagesbericht` | — (soi-même) | `betriebTagesbericht` (`tagesberichtRepository.lesen`, sous `tagesbericht:modul`), `monatsKennzahlen` | jours du mois non saisis |
| `abteilungsberichte` | `berichte`, `koord` | `betriebKoordination` (`koordinationRepository.uebersicht`) | Berichte neu / in Bearbeitung |
| `aufgaben` | `todos`, `todosall` | `betriebKoordination`, `meineTodos`, `istUeberfaellig` | Aufgaben ouvertes, en retard, bloquées (toutes avec `todosall`, sinon les siennes) |
| `entscheidungsliste` | `entscheidungen`, `koord` | `welt.file`, `entscheidungenFuer` | la file des décisions du profil (hors aperçu) |
| `einsatzsteuerung` | `cockpit`, `koord` | `welt.data` + `welt.file` | le « zu tun » de la semaine (hors aperçu) |
| `nachrichten` | `msgs` | `betriebMitteilungen` (`state:msgs`), `betriebPostfach` (`chatRepository.abteilungPosteingang`) | nombre de non lus seulement |
| `benachrichtigungen` | — (soi-même) | `betriebGlocke` (`notificationsRepository.list`) | nombre de non lues, dont kritisch / wichtig |

Limites connues :
- La porte des domaines ne passe qu'après les familles d'hier : « Wer arbeitet morgen? » reste à `tageslage`, et toute phrase en « fehlt / manque » reste à `was_fehlt`. Les exemples du groupe évitent ces mots.
- L'écran Heute du Mitarbeiter passe `kontext.drole = null` et ni `data` ni sources : la porte refuse un domaine `ansicht: null` sans `drole`, et `useWissenQuellen` ne lit rien. `meine_schicht` lit `welt.maWochen` si l'hôte le passe un jour. Aujourd'hui, le Mitarbeiter garde la réponse d'hier (`maAntwort`).
- `betriebMitteilungen` lit `state:msgs` par `sGet` : aucun repository n'existe pour ce magasin.
