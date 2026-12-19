# concept:v2_audit54_1219

**Profil** : kein Bildschirm — reiner Motor für die Büro-Profile (Geschäftsführung, Disposition, Einsatzleitung); sichtbar nur über die V2-Bildschirme, die ihn später rufen. Ein Mitarbeiter-Konto sieht nichts davon.

**Empfehlung: an** (nach der Pose durch die COORDINATION 1).

**Clé** : `read_from["concept:v2_audit54_1219"]` = "an" (AUS par défaut), client seulement.
**Rückweg** : Schlüssel fehlt oder ≠ "an" → die 6 Eingänge von `src/modules/v2/szenario/audit54Tor.js` geben `null` zurück ;
keine Datei der App importiert dieses Modul (Banc `audit54.test.js`), die App ist byte-identisch. Die aktivierten Motoren
`zeit/zahlen.js`, `zeit/vertraege.js`, `dossier/beziehung.js` und `kern/vertrag.js` sind NICHT verändert (Banc « gleiche
Ausgabe »). Keine Daten geschrieben, kein Speicher, keine Migration, keine Berechtigung angelegt.

**Ce que fait la clé** (lot A54, fermeture de l'audit §00-§11, `docs/plan-1217/audit/AUDIT-FINAL-V2.md` l. 156, 169, 170, 185) :
- **5.3** — ein einziges Vokabular der Beziehung : `pflicht / alternativ / fakultativ / provisorisch` (das des Dossiers) ;
  die Wörter aus `zeit/vertraege.js` werden eins zu eins zugeordnet (`alternative → alternativ`, `optional → fakultativ`,
  `vorlaeufig → provisorisch`) ; unbekanntes Wort → « Bindung unbekannt ».
- **A06-5** — Rot nur mit Datum UND Zuständigem : « überfällig seit 14.12.2026 · zuständig: … » (Tag in Berlin) ; ohne
  Zuständigen → Warnung mit Datum, ohne Datum → nie rot.
- **A06-6** — « Gleicher Umfang » : gemeinsame Daten, gleiche Baustellen, gleicher Stornierungsstand, gleiche Planversion,
  letztes gemeinsames messbares Glied ; die beiden Ausgangszahlen bleiben ; fehlt eine Quelle, wird sie genannt (nie 0).
- **7.5 Nr. 2** — vertragliche Priorität je Posten (`prioritaet`, ganze Zahl ≥ 1, 1 = zuerst) ; fehlt sie → genannt und
  in der Reihenfolge ans Ende mit « vertragliche Priorität nicht gelesen ».

**Valeurs par défaut (eingestellt)** : Datum im Format TT.MM.JJJJ, Zeitzone Europe/Berlin ; Reihenfolge der Glieder =
`GLIEDER` aus `zeit/zahlen.js` (6.1) ; Priorität 1 = höchste. Kein Signal angelegt : nichts in `signalPlan.js`.

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Kein Lohnwert wird gelesen ; « Freigegeben » bleibt ohne Lohndaten.
Nie ein Betrag, nie ein Abwesenheitsgrund, nie ein Wohnort : `ort` ist der Ort der Baustelle.

**Bancs** : `src/modules/v2/szenario/__tests__/audit54.test.js`.
