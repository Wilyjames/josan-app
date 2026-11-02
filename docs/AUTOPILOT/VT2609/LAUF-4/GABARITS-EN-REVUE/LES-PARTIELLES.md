# Les portes servies qui restent fautives — 2026-10-15

Rendu par `_outils/partielles.mjs`, juge exécuté. **37 portes portent déjà un gabarit du catalogue
et gardent 61 gestes en faute.** Elles ne sont dans aucun paquet de productrice — un second gabarit sur une
porte annule le premier — donc elles sont à l'écrivain du catalogue, et elles ne se voyaient dans aucun de mes
comptes : ni dans les 155 posées, ni dans les 321 à distribuer.

**ET MON PREMIER CHIFFRE ÉTAIT 12.** Il venait d'une intersection avec `toutes-a-combler.json` (369 portes), qui ne
contient pas les portes servies AVANT qu'il soit écrit. Le bon dénominateur est le catalogue, pas ce fichier :
**37, pas 12.** Troisième fois cette nuit que mon erreur vient du dénominateur et non du calcul.

## A · une clef manque à la variante — 19 gestes

Le gabarit est écrit et juste ; la variante ne porte pas une valeur qu'il cite, donc le juge la refuse AVANT le clic
et le geste est **perdu**. Chacune vaut **+1 jouable** le jour où la clef entre dans l'eingabe — **aucun gabarit à
écrire**. C'est le gain le moins cher de la campagne.

| Porte | Variante | Attend | Clef(s) manquante(s) | Ce que porte une sœur | Valeur lisible dans son propre `id` |
|---|---|---|---|---|---|
| `koordinationRepository.todoSpeichern` | gf \| veraltet | ok | `beschreibung` | beschreibung="Ziel vom 26.11. : jede kritische Schicht der Woche ist bestätigt." | non |
| `wirtschaftRegelnRepository.setzen` | gf \| veraltet | ok | `patch.margeGruen`, `patch.margeOrange` | patch.margeGruen=15 · patch.margeOrange=6 | non |
| `verwaltungRepository.dokumentTypLoeschen` | gf \| veraltet | ok | `name` | name="LAUF 4 Essai-Typ A" | **oui** — `{typ:LAUF 4 Essai-Typ B}` |
| `verwaltungRepository.dokumentTypEndgueltigLoeschen` | gf \| veraltet | ok | `name` | name="LAUF 4 Essai-Typ A" | **oui** — `{typ:LAUF 4 Essai-Typ B, au Papierkorb}` |
| `verwaltungRepository.dokumentTypWiederherstellen` | gf \| veraltet | ok | `name` | name="LAUF 4 Essai-Typ A" | **oui** — `{typ:LAUF 4 Essai-Typ B, au Papierkorb}` |
| `anschlaegeRepository.loeschen` | projektmanager \| ohne-r2 | ok | `titel` | titel="LAUF 4, essai : Betriebsversammlung am Freitag, 14:30 Uhr" | **oui** — `<id de l'Aushang rendu par erstellen>` |
| `projekteRepository.loeschen` | gf \| veraltet | ok | `titel` | titel="VT2609-B08 LAUF 4 Essai" | non |
| `verwaltungRepository.kostenWiederherstellen` | gf \| veraltet | ok | `bezeichnung` | bezeichnung="Verpflegung VT2609-B01 Frankfurt · LAUF 4 essai" | **oui** — `{kosten:Verpflegung VT2609-B02 Mannheim · LAUF 4 essai, au Papierkorb}` |
| `dokumentAblage.versionAnlegen` | einsatzleiter \| ohne-g0 | ok | `grund` | grund="LAUF 4, essai : Korrektur nach der Unterschrift, neue Fassung ohne Unterschriften" | non |
| `lohnRepository.konfigSetzen` | gf \| veraltet | ok | `vorher.ausfallBezahltZuschlaege` | vorher.ausfallBezahltZuschlaege=false | non |
| `lohnRepository.vmaRegelSetzen` | gf \| veraltet | ok | `regel.modus`, `regel.satz`, `regel.gueltigAb` | regel.modus="auszahlung" · regel.satz=14 · regel.gueltigAb="2026-12-01" | non |
| `unterkunftEntscheidungRegelnRepository.parameterSetzen` | gf \| veraltet | ok | `patch.kandidatAbKm` | patch.kandidatAbKm=350 | non |
| `unterkunftRegelnRepository.setzen` | gf \| veraltet | ok | `patch.warnAuslastung` | patch.warnAuslastung=0.75 | non |
| `fuhrparkRepository.einstellungenSpeichern` | fuhrpark \| ohne-r2 | ok | `verbrauchAuto`, `verbrauchBus` | verbrauchAuto=7.5 · verbrauchBus=10.5 | non |
| `wirtschaftRegelnRepository.setzen` | statistiker \| ohne-m2 | ok | `patch.margeOrange` | patch.margeOrange=6 | non |
| `auditMappeRepository.gleisSetzen` | gf \| veraltet | refus | `posten.0.name`, `posten.0.funktion`, `posten.0.fortbildung`, `posten.0.nachweisArt` | posten.0.name="Jonas Weber" · posten.0.funktion="SAS" · posten.0.fortbildung="2026-03-01" · posten.0.nachweisArt="ELBA" | non |
| `auditMappeRepository.umfangSetzen` | gf \| veraltet | refus | `auswahl.zeitraum.von`, `auswahl.zeitraum.bis` | auswahl.zeitraum.von="2026-11-26" · auswahl.zeitraum.bis="2026-12-09" | **oui** — `AM-20261209-0001` |
| `auditMappeRepository.gleisSetzen` | qm \| ohne-r2 | ok | `posten.0.name`, `posten.0.funktion`, `posten.0.fortbildung`, `posten.0.nachweisArt` | posten.0.name="Jonas Weber" · posten.0.funktion="SAS" · posten.0.fortbildung="2026-03-01" · posten.0.nachweisArt="ELBA" | non |
| `auditMappeRepository.umfangSetzen` | qm \| ohne-r2 | ok | `auswahl.zeitraum.von`, `auswahl.zeitraum.bis` | auswahl.zeitraum.von="2026-11-26" · auswahl.zeitraum.bis="2026-12-09" | **oui** — `AM-20261209-0001` |

## B · `eingabe.basis` absent — 30 gestes

Un refus de MAUVAIS ACTEUR se prouve des deux côtés (§5 : « deux pour le mauvais acteur ») : l'interface ET la base.
Ces gestes ne nomment ni table ni rpc, donc la moitié « base » ne peut pas être essayée. Rien à écrire au catalogue.

| Porte | Variante | Attend |
|---|---|---|
| `anschlaegeRepository.erstellen` | statistiker \| falscher-akteur | refus |
| `zeitbefundRepository.melden` | statistiker \| falscher-akteur | refus |
| `anschlaegeRepository.loeschen` | statistiker \| falscher-akteur | refus |
| `verwaltung.dokumentRegelSetzen` | einsatzleiter \| falscher-akteur | refus |
| `projekteRepository.loeschen` | qm \| falscher-akteur | refus |
| `verwaltungRepository.dokumentEndgueltigLoeschen` | qm \| falscher-akteur | refus |
| `verwaltungRepository.kostenWiederherstellen` | statistiker \| falscher-akteur | refus |
| `aktenRepository.konsolidieren` | mitarbeiter \| falscher-akteur | refus |
| `rueckRepository.validieren` | lohn \| falscher-akteur | refus |
| `rueckRepository.zuruecknehmen` | lohn \| falscher-akteur | refus |
| `statistikRepository.rechnungZeitraumZuruecksetzen` | projektmanager \| falscher-akteur | refus |
| `lohnRepository.nachweisErzeugt` | qm \| falscher-akteur | refus |
| `verlaufRepository.richtigstellen` | qm \| falscher-akteur | refus |
| `dokumentationRepository.erstellen` | lohn \| falscher-akteur | refus |
| `dokumentationRepository.postfachArchiv` | mitarbeiter \| falscher-akteur | refus |
| `dokumentationRepository.senden` | unterkunft \| falscher-akteur | refus |
| `auditMappeRepository.befundSetzen` | statistiker \| falscher-akteur | refus |
| `auditMappeRepository.befundSetzen` | gf \| veraltet | refus |
| `auditMappeRepository.gleisSetzen` | statistiker \| falscher-akteur | refus |
| `auditMappeRepository.umfangSetzen` | statistiker \| falscher-akteur | refus |
| `auditMappeRepository.befundSetzen` | qm \| recht-entzogen | refus |
| `auditMappeRepository.gleisSetzen` | qm \| recht-entzogen | refus |
| `auditMappeRepository.umfangSetzen` | qm \| recht-entzogen | refus |
| `auditMappeRepository.wiederherstellen` | qm \| recht-entzogen | refus |
| `auditMappeRepository.zurueckziehen` | qm \| recht-entzogen | refus |
| `auditMappeRepository.zurueckziehen` | qm \| ohne-grund | refus |
| `auditMappeRepository.zurueckziehen` | statistiker \| falscher-akteur | refus |
| `auditMappeRepository.zurueckziehen` | gf \| veraltet | refus |
| `auditMappeRepository.wiederherstellen` | statistiker \| falscher-akteur | refus |
| `auditMappeRepository.wiederherstellen` | gf \| veraltet | refus |

## C · aucune ancre d'action — 12 gestes

Le gabarit de ces portes ne CLIQUE rien qui écrive : il ouvre un écran et la porte écrit à l'arrivée
(`geh`/`warte`), ou son seul clic est une navigation. `aktionsAnker` ne retient que les pas qui écrivent
(`schritte.mjs:228-233`), donc l'essai interdit n'a aucune cible et les refus de la porte restent fautifs.
**Ce n'est pas réparable au catalogue** : il n'y a pas de bouton à viser. Voir aussi `_outils/nav-qui-ecrit.mjs`.

| Porte | Variante | Attend |
|---|---|---|
| `planungRepository.praesenzVerlassen` | statistiker \| falscher-akteur | refus |
| `kanalRepository.alsGelesen` | qm \| falscher-akteur | refus |
| `verwaltungRepository.psaBestellungLiefern` | qm \| falscher-akteur | refus |
| `kanalRepository.alsGelesen` | einsatzleiter \| recht-entzogen | refus |
| `lohnkostenRepository.hinterlegen` | projektmanager \| falscher-akteur | refus |
| `lohnkostenRepository.hinterlegen` | gf \| veraltet | refus |
| `planungRepository.praesenzVerlassen` | einsatzleiter \| recht-entzogen | refus |
| `lohnkostenRepository.hinterlegen` | statistiker \| recht-entzogen | refus |
| `verwaltungRepository.psaBestellungLiefern` | verwaltung \| monat-zu | refus |
| `chatRepository.abteilungPosteingang` | statistiker \| falscher-akteur | refus |
| `chatRepository.abteilungPosteingang` | lohn \| recht-entzogen | refus |
| `verwaltungRepository.psaBestellungLiefern` | verwaltung \| recht-entzogen | refus |
