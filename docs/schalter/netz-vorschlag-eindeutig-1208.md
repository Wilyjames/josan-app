# `netz:vorschlag_eindeutig_1208` — Schalter `netz:vorschlag_eindeutig_1208` — Cockpit: jede Karte sagt, worum es geht

08.12.2026, M3 (Branche `m3/netz-vorschlag-eindeutig-1208`, Basis Prod `de68a37eea`). `read_from`, nur der **Client** liest ihn.
Standard **AUS** (Schlüssel fehlt); nur `"an"` schaltet ein.

Anlass (Bildschirm der Eigentümerin): in « Wartet auf dich » kam dieselbe Karte « „Fahrzeugübernahme prüfen …“ als erledigt
vermerken — Anlass: Fahrzeug » viele Male, ohne Unterschied.

## Ohne Schlüssel (echte Fehler, Migration `20261208014700_netz_vorschlag_eindeutig.sql`)
- Die Glocke `fz_protokoll` folgt dem **Typ des Protokolls**: Übernahme → `fahrzeug_nehmen#2` (R17), Rückgabe →
  `fahrzeug_rueckgabe#1` (R18). Die Zwillings-Glocke an den MA (`fz-protokoll-ma:<id>`) zählt wie die Glocke an den Fuhrpark:
  **ein Vorschlag pro Protokoll**. Prüfung in `tagesbericht_netz_vorschlaege_schreiben` (Server, kein Edge-Redeploy nötig).
- Eindeutiger Teilindex: höchstens ein offener Vorschlag pro (tun, Ablauf, Schritt, Objekt).
- Bereinigung: offene Doppel → `automatisch` / `automatisch_grund = 'doppelt_1208'` (nur UPDATE). Inverse:
  `supabase/rollback/20261208014700_netz_vorschlag_eindeutig_inverse.sql`.

## Mit `"an"` (nur Bildschirm, `NetzCockpit`)
- Unter dem Anlass: **Kennzeichen · Übernahme/Rückgabe · Tag** (Berlin) und — nur wenn das Profil die Ansicht `fzprotokoll`
  hat — der Name aus dem Protokoll. Quelle: `state:fuhrpark.protokolle` (dieselbe Lesung wie die Fuhrpark-Bildschirme), gelesen
  nur, wenn ein Vorschlag ein Protokoll betrifft.
- Mehrere « melden »-Karten desselben Ablaufs und Schritts → eine Karte « n × … » mit aufklappbarer Liste (jede Zeile mit Ja / Nein)
  und **« Alle vermerken »**: dieselbe Tür wie « Ja », eine Entscheidung pro Vorschlag, Halt beim ersten Fehler.

AUS: keine Lesung, keine Gruppe, der Bildschirm von gestern (Bank: md5 des AUS-Baums wie auf `de68a37eea`).
Bänke: `src/modules/tagesbericht/__tests__/netz-vorschlag-eindeutig-1208.test.jsx`, `…-browser.test.js`,
`src/lib/zwilling/__tests__/netz-vorschlag-eindeutig-1208-pglite.test.js`.

## Auslieferung: AN (Regel der Eigentümerin, 08.12 — nichts wird ausgeschaltet geliefert)
Der Schlüssel bleibt nur als Rückweg; geliefert wird **AN**, nach der Migration `20261208014700`.

```sql
-- Einschalten (nach der Migration 20261208014700)
update public.app_config set value = value || '{"netz:vorschlag_eindeutig_1208":"an"}'::jsonb where key = 'read_from';
-- Zurück (Bildschirm von gestern; die Server-Korrektur bleibt, sie hat keinen Schlüssel)
update public.app_config set value = value - 'netz:vorschlag_eindeutig_1208' where key = 'read_from';
```

Zählung im Trockenen (Prod, nur lesend, 08.12), nach der Migration (33 → 18 offene Vorschläge):
- AUS: 18 Karten. AN: **9 Karten** — « 3 × Fahrzeugübernahme prüfen », « 2 × Fahrzeugrückgabe prüfen », « 7 × Tankbeleg prüfen »,
  dazu 6 einzelne (LN-Anforderung, Tankbeleg fehlt, 2 × Fahrzeugrückgabe starten, 2 × Fahrzeugschaden starten).
- 5 Zeilen mit Kontext (alle 5 Protokolle in `state:fuhrpark` gefunden); Tankbelege ohne Kontext (« Ohne weitere Angaben »).
- Schreibt nichts: der Schlüssel ändert nur den Bildschirm; eine zusätzliche Lesung von `state:fuhrpark` pro Laden des Cockpits,
  nur wenn ein Protokoll-Vorschlag offen ist. « Alle vermerken » = n mal dieselbe Entscheidung wie « Ja ».
- **Lohn**: kein Betrag ändert sich (keine Lohn-Tabelle, -Funktion oder -Ansicht gelesen oder geschrieben).

**Profil** : Sichtbar für: Geschäftsführung und Administrator (Recht „sonder.vollzugriff“) — Ansicht „tagesberichte_team“; Mitarbeiter sehen nichts. Beleg: `src/legacy/App.jsx:6127` (`view==="tagesberichte_team"`), `src/legacy/App.jsx:4037` (`istLeitung:istAdmin`), `src/modules/tagesbericht/schalter.js:335`, `src/lib/roles.js:833`.
