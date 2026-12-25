# ZWILLING-AGIT · 25.12.2026 · JUMEAU-2

Question du Chef : « Est-ce que le Zwilling fait vraiment ce qu'il doit faire ? » Une ligne par point, avec sa preuve. Rien n'est posé en production par moi : COORD met en ligne.

| N° | Constat | Cause | Réparé | Preuve | État |
|---|---|---|---|---|---|
| 1 | 69 ordres « Dokument anfordern » restent « faellig » depuis le 21.12 | le rangement du serveur ne regardait que ce qui attend un Ja ; ceux-ci attendaient une app de bureau ouverte, deux fois à 24 h | migration 20261224020900 : fermés « Überholt », sans message ; un ordre déjà commencé par un appareil reste à une personne | `ueberholt-pglite` : 69 anciens paliers rejoués, 69 fermés, aucune cloche de plus | prêt, à compter en production après la pose |
| 2 | 3 ordres « Organisation vorschlagen » en erreur | lancés à la suite d'une autre étape, sans tâche ni date : personne ne pouvait les exécuter | les trois sont retirés avec leur raison (020900) ; la clé `vernetzung:angaben_1225` de SMART-3 empêche d'en créer d'autres | même essai ; une erreur qui a sa date reste à une personne | prêt ; état de la clé en production à dire par COORD |
| 3 | Hors de la Verwaltung, rien sans app de bureau ouverte | seuls cinq gestes avaient un passage au serveur | migration 20261224021500, clé `vernetzung:server_rappel_1225` (éteinte) : « Dokument anfordern » et « Überfällige Anforderung erinnern » | `ablage-pglite` 6 verts (022300 : stock d'une remise annulée, lien vers un objet disparu) ; `rappel-pglite` 7 verts : mêmes faits, mêmes ordres, mêmes mots que l'app ; une cloche par personne ; médical jamais nommé | prêt ; suite dans la liste ci-dessous |
| 4 | 336 constats ouverts en production | quatre sortes n'avaient pas de fin au serveur : Sperrpause, LN refusé, problème du chat, panne signalée à la main | migration 20261224021600 | `ereignis-ende-pglite` 5 verts ; `jede-art-geht-zu-pglite` 5 verts : chaque règle ouverte puis fermée une par une, chaque événement nomme ce qui le ferme ; 16 autres fichiers sur les fins, verts | prêt |

« Sicherheitsrisiko » ne se ferme jamais seul : une personne dit que le danger est écarté.
Limite du point 4 : l'essai prouve les sortes, au banc. Il ne dit pas lesquels des 336 sont encore vrais ; pour cela il faut le compte par sorte et par âge en production.

## Les gestes qui peuvent aller jusqu'au niveau 4 et qui ont un déclencheur (35)

Le niveau vraiment réglé en production se lit là-bas ; ici : ce que le code permet.

| Geste | Nom | Au serveur, sans fenêtre ouverte ? |
|---|---|---|
| Überfällige Anforderung erinnern | `pl.anforderungen.anforderungStellen.anforderungErinnern` | **oui, nouveau (021500)** |
| Ablaufendes Dokument beim Mitarbeiter anfordern | `vw.nachweisAblauf.dokumentAnfordern` | **oui, nouveau (021500)** |
| Zuordnungsvorschlag bestätigen (zwei Hinweise stimmen überein) | `dc.vorschlagBestaetigen` | oui, depuis le 23.12 (147100) |
| Zurückgestellte Auffälligkeit zurückholen (Datum erreicht) | `dc.zurueckholen` | oui, depuis le 23.12 (147100) |
| Abweichung schließen (Wirksamkeit bestätigt) | `nk.schliessen` | oui, depuis le 23.12 (147100) |
| PSA unter Mindestbestand nachbestellen (Bestellung „offen“) | `vw.psaBestand.psaBestellungSpeichern` | oui, depuis le 23.12 (147100) |
| Angeforderte Unterlage auf „In Bearbeitung“ setzen | `dc.pruefungSpeichern` | possible, à faire ensuite : papier |
| Leistungsnachweis beim Sakra anfordern | `ln.ln.anfordern.lnAnfordern` | possible, à faire ensuite : rappel ; lit le plan et la responsabilité LN |
| Kette für einen Führerschein öffnen | `ne.ketten.erneuerungFuehrerschein` | non : la date de fin est calculée par l’app de bureau ouverte |
| Kette für überfälliges Material öffnen | `ne.ketten.erneuerungMaterial` | non : la date de fin est calculée par l’app de bureau ouverte |
| Kette für einen ablaufenden Nachweis öffnen | `ne.ketten.erneuerungNachweis` | non : la date de fin est calculée par l’app de bureau ouverte |
| Kette für den TÜV öffnen | `ne.ketten.erneuerungTuev` | non : la date de fin est calculée par l’app de bureau ouverte |
| Neues Dokument ohne Auffälligkeit als geprüft markieren | `vw.nachweisAblauf.dokumentPruefen` | non, exprès : « geprüft » débloque une personne pour le plan ; l’app ouverte le fait avec ses cloches |
| Zeiger auf ein Objekt schließen, das es nicht mehr gibt | `dc.zeigerSchliessen` | **oui, nouveau (022300)** |
| Bei einer überfälligen Tankanfrage nachfassen | `qm.nachfassen` | oui, depuis le 23.12 (158400, clé `zwilling:fenster_server_1223`) ; la première version de cette liste disait le contraire, à tort |
| Bestand einer stornierten PSA-Ausgabe zurückbuchen | `vw.psaAusgabe.psaBestandZurueckbuchen` | **oui, nouveau (022300)** |
| Korrektur als erledigt melden (Nachweis in der Kette vorhanden) | `audit.korrekturErledigt` | non : dans l’app de bureau |
| Ersetzte Fassung archivieren | `dok.archivieren` | non : dans l’app de bureau |
| Neue Fassung eines abgelehnten Dokuments anlegen | `dok.neueVersion` | non : dans l’app de bureau |
| Zurückerhaltenes Dokument als unterschrieben markieren | `dok.unterschrieben` | non : dans l’app de bureau |
| Abweichung bewerten | `nk.bewerten` | non : dans l’app de bureau |
| Maßnahme wie beim früheren Fall anlegen | `nk.massnahme` | non : dans l’app de bureau |
| Erfassten Fakt als Notenpunkt vorschlagen, zur Entscheidung | `nt.notation.faktVorschlag` | non : dans l’app de bureau |
| Mehrleistung als Nachtrag erfassen | `pj.projekte.ablauf.nachtragKreislauf.mehrleistungAlsNachtrag` | non : dans l’app de bureau |
| Nachtrag ohne Nachweis: als Aufgabe an das LN-Management geben | `pj.projekte.ablauf.nachtragKreislauf.nachweisFehlt` | non : dans l’app de bureau |
| Fertiges Projekt archivieren, wenn nichts mehr offen ist | `pj.projekte.ablauf.projektAbschluss.projektArchivieren` | non : dans l’app de bureau |
| Abweichung zum Arbeitsunfall eröffnen (Ursache klären) | `unfall.nkErfassen` | non : dans l’app de bureau |
| Doppeltes Foto in den Papierkorb legen (gleiche Datei im selben Kasten) | `dateien.fotoLoeschen` | non : dans l’app de bureau |
| Ersetztes Dokument aus der Akte nehmen (Archiv) | `vw.nachweisAblauf.dokumentLoeschen` | non : dans l’app de bureau |
| Doppelten Tankbeleg in den Papierkorb legen (gleiche Datei) | `dateien.tankbelegEntfernen` | non : planification ou paie, sur commande |
| Kette « Ersatz für die Schichten » öffnen | `ne.ketten.ersatzSchichten` | non : planification ou paie, sur commande |
| Planungsfall erledigen | `pl.bestaetigung.abwesenheitKonflikt.planungsfallErledigen` | non : planification ou paie, sur commande |
| Offene Anfrage einer Person als Aufgabe an ihrer Schicht anlegen | `pl.koordination.anfrageAlsAufgabe` | non : planification ou paie, sur commande |
| Fahrgemeinschaft dem Plan anpassen: Fahrer, Mitfahrer oder beenden | `rs.fahrgemeinschaft.neuZusammensetzen` | non : planification ou paie, sur commande |
| Freies Fahrzeug für die geplanten Tage zuteilen | `rs.fuhrpark.fahrzeugVorschlagUebernehmen` | non : planification ou paie, sur commande |
| Ersatz einsetzen | `pl.app.ersatzKette.ersatzSchichtUebernehmen` | oui, sous sa propre clé `zwilling:ersatz_server_schreibt_1225` (017200) ; planification, sur commande |

## À lire en production après la pose (compteurs seulement)

```sql
select status, count(*) from public.zwilling_auftraege where geste = 'vw.nachweisAblauf.dokumentAnfordern' group by 1;
select quelle, regel, count(*), min(letzte_am)::date from public.zwilling_fakten where offen group by 1, 2 order by 3 desc;
```
