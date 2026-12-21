# Runbook · Schalter `todo:frist_erinnerung` — die Fristerinnerung der Aufgaben geht einmal am Tag raus (L4 / K4 G27)

14.11.2026, Couloir RAPPELS. Client : `src/modules/todo/erinnerungsWaechter.js#fristErinnerungAn`,
gerufen von `src/modules/koordination/components/KoordinationWaechter.jsx`.
Bank : `src/__tests__/rappels-1114/l4-g27-fristerinnerung-genau-einmal.test.js`.
KEINE Migration : der Schalter ist eine Client-Lesung von `read_from` (wie `ui:toast_rueckgaengig`),
kein Server-Wächter. Er steht deshalb NICHT in `docs/schalter/ETAT-CIBLE.json` — diese Datei führt die
Server-Wächter, die eine Migration liest.

## Was der Schalter tut

AUS (Standard, und so fährt der Zug los) : `fristErinnerungAn()` rendet `false`, der Tour verlässt die Porte
bevor er irgendetwas liest. Keine Glocke, kein `state:aufgabenerinnerung`, keine Verlauf-Zeile — die App von
heute, Byte für Byte.

EIN : `todoRepository.aufgabeErinnerungenSenden` wird EINMAL je Tag und je Stand der fälligen Aufgaben
gerufen. « Heute fällig » und « überfällig » gehen an den Träger der Aufgabe. Die Porte existierte seit dem
29.09.2026, nur rief sie niemand (Audit 26 F1, Lücke G27).

## Genau einmal — drei Riegel, jeder mit seiner Klausel

1. die Wächter-Tür (`waechterTor`) : ein Tour zur Zeit je Wächter, und ein Tour mit derselben Signatur
   (Tag + fällige Aufgaben) läuft nicht noch einmal ;
2. die File des Registers (`sSeriell(ERINNERUNG_KEY)` im Repository) : zwei Touren nebeneinander lesen
   nacheinander ;
3. das Register selbst (`{ <aufgabeId>: <Tag> }`) : ein zweites Mounten am selben Tag findet die Erinnerung
   und sendet nichts.

Dazu FEHLER 14 : ohne die erste echte Geste im Inhalt (`main.main`, pointerdown/keydown, isTrusted) schreibt
der Start nichts.

## Anzünden

```sql
update public.app_config set value = value || '{"todo:frist_erinnerung": "an"}'::jsonb where key = 'read_from';
```

## Löschen

```sql
update public.app_config set value = value - 'todo:frist_erinnerung' where key = 'read_from';
```

Der Schlüssel fehlt = AUS. Ein Profil ohne Schreibrecht auf Aufgaben wird von der Tür VOR jeder Schreibung
abgewiesen ; das zählt als erledigter Tour (kein Rejeu, keine Fehlermeldung).

## Bildschirm

Dispo-Hülle (der `KoordinationWaechter` ist dort gemountet) → Glocken « Heute fällig » / « überfällig » beim
Träger der Aufgabe.

**Profil** : Sichtbar für: Büro-Profile (Disposition) — keine Profil-Garde zwischen der Dispo-Hülle und der Lesung, unabhängig von der Ansicht; die Mitarbeiter-App ist nicht betroffen. Beleg: `src/legacy/App.jsx:3284` (`screen==="dispo"`), `src/legacy/App.jsx:5577` (`KoordinationWaechter`).
