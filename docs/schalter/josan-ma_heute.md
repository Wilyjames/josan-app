# Schalter `josan.ma_heute` (SMART-JA09, M2, 12.11.2026)

## Worum es geht
Plan `docs/PLAN-SMART-1112.md` §5 JA9 : « der Mitarbeiter hat seinen vollständigen Josan ». Bisher : im Reiter Heute des
Mitarbeiters ein Fragefeld mit EINEM Beispiel (`was_fehlt`, nur als Platzhalter), Josan schweigt bis zur ersten Frage,
und der Vers des Tages (`src/modules/ma/maVers.js`, `src/modules/smart/tagesvers.js`) war geschrieben, getestet und nirgends eingebunden.

## Schalter
- `app_config.read_from["josan.ma_heute"] = "ein"` → EIN.
- fehlt / jeder andere Wert / Karte nicht lesbar → **AUS (Standard, Prod)** : der Reiter Heute ist Byte für Byte der von gestern.
- Client : `src/modules/assistent/maHeute.js` (`MA_HEUTE_SCHALTER`, `maHeuteAn`, gelesen über `readFromKarte`,
  `src/data/backendFlag.js`) ; `AssistentFrage.jsx` (nur wenn kein Büro-Profil : `drole` leer, kleines Feld, nicht der Schirm « Josan-Assistent »).
- Kein Server-Teil, keine Migration, keine Zeile in `src/lib`.

## Was EIN ändert (nur im Reiter Heute des Mitarbeiters)
1. Josan spricht zuerst : « Das Wichtigste für heute » mit der Antwort auf « Was fehlt für meine Schicht? » — dieselbe
   Tür wie eine Frage (Faktenraum, Recht des Mitarbeiters).
2. Vier Beispiele zum Antippen : « Was fehlt für meine Schicht? », « Wann ist meine nächste Schicht? »,
   « Urlaub beantragen » (der vorhandene Auftrag, der das Antragsformular öffnet — abgeschickt wird erst dort, mit Ja),
   « Was kommt diese Woche? ».
3. « nächste Schicht » und « was kommt » lesen den Wochenplan, den die App schon hält (`maWochen`), nur für DIESE Person,
   nur lesend. Ohne übergebenen Plan : « Der Wochenplan ist hier nicht gelesen » — nie « keine Schicht ».
4. Der Vers des Tages (maVers, Lutherbibel 1912), klein über dem Feld ; ab 17 Uhr dazu das Feierabend-Wort (tagesvers).
- Unverändert : alle Büro-Profile (Schirm Josan-Assistent, Schublade, Dispo-Frage), die Mappe, der Josan-Knopf.

## Patch für A.chef-uniques (nicht auf dem Zweig angewandt)
- `docs/patches/smart-ja9/App.jsx.diff` : App.jsx Zeile 19984, ein Ersatz in derselben Zeile (kein Zeilenversatz) :
  `<AssistentFrage … beispiele={["was_fehlt"]} maWochen={data.weeks}`. Ohne Patch funktionieren 1, 2 und 4 ;
  3 sagt « nicht gelesen ». Bank des Patches : `docs/patches/smart-ja9/ma-heute-josan-app-patch.test.js.txt` (mit dem Patch nach `src/modules/assistent/__tests__/ma-heute-josan-app-patch.test.js` legen).
- Der Zähler am Josan-Knopf (App.jsx Z. 20076, `zahl={null}`) gehört zu SMART-CH02 (`smart.ma_pastille`) und ist hier NICHT gesetzt.

## Bank
- `src/modules/assistent/__tests__/ma-heute-josan.test.jsx` : EIN = 4 Beispiele, Vers, Feierabend-Wort am Abend, Josan
  spricht zuerst, nächste Schicht und Woche nur der eigenen Person, « nicht gelesen » ohne Plan ; AUS = gestern ; Büro unverändert ;
  `maVers.js` und `tagesvers.js` haben einen Importeur außerhalb der Bänke.
- `src/__tests__/josan-mass/josan-16.test.js` (SMART-JA01) : Zahl « vorwarnen » des Mitarbeiters in EIN.

## Einschalten / Zurück
- Ein : `setzeReadFrom("josan.ma_heute", "ein")` (System-Health) oder Eintrag in `app_config.read_from`.
- Zurück : Wert entfernen. Der Cache liest alle 5 Minuten neu, kein Redeploy. Keine Daten werden geändert.

## Entscheidung
Zeigt mehr, schreibt nichts → Geste von A (Bascule), nach Bank grün ; den Patch legt A.chef-uniques.
