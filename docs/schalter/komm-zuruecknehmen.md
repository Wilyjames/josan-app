# Schalter `komm:zuruecknehmen` — eine gesendete Nachricht im Sakra-Kanal zurücknehmen

M1.ba-14 · 12.11.2026 · T49 (Konzept `coord/bus-1111:travail/concepts/T49.md`, Entscheidung von A §5, 12.11 08:20Z) · Migration `20261112418500_komm_zuruecknehmen_nur_autor.sql`.

## Worum es geht

`kanalRepository.senden` (Sakra-Kanal, `state:sakrakanal`, Modul ln) fügt immer eine Nachricht an — es gab keine Gegenbewegung. Neu : `kanalRepository.zuruecknehmen` — die **Autorin / der Autor** nimmt die eigene Nachricht zurück, innerhalb derselben Frist wie Bearbeiten/Zurückziehen im Chat der Maison (`chat/logic.js#BEARBEITEN_FENSTER_MIN`, 30 Minuten), mit **Grund (Pflicht)** wie dort (`chat/repository.js#zuruecknehmenEntscheid`).

## Zwei Stellungen

`app_config.read_from["komm:zuruecknehmen"] = "an"`

| Zustand | Bildschirm | Tor (Client) | Server |
|---|---|---|---|
| fehlt / anderer Wert (**Standard, AUS**) | kein Knopf ↩ | refusé « noch nicht eingeschaltet » | Auslöser inaktiv : wie heute |
| `"an"` | ↩ an der eigenen Nachricht (30 Min.), Rückfrage mit Grund | Autor + Frist + Grund ; die Nachricht **bleibt** im Speicher, markiert `zurueckgenommen` {am, von, grund} ; Verlauf `sakra_nachricht_zurueckgenommen` (Anfang des Textes, Grund) | `trg_17_sakrakanal_zurueck_nur_autor` : wer die Marke setzt/ändert/entfernt, muss der Autor der Nachricht (vonId VOR dem Schreiben) sein — `mitarbeiter.source_key` des Kontos oder `drole:<Rolle>` einer seiner Rollen ; sonst 42501 |

Anzeige (ohne Schalter, immer) : eine zurückgenommene Nachricht zeigt allen nur „Nachricht zurückgenommen“ — kein Text, keine Datei, nicht angepinnt (`ln/kanal.js#nachrichtAnzeige`). Ausschalten bringt einen zurückgenommenen Text nicht zurück auf den Bildschirm. Gelöscht wird nichts.

Kein Recht wird entzogen : die Marke gibt es vor T49 nicht ; alle anderen Schreibungen des Kanals (senden, lesen, anpinnen) beurteilt der Auslöser nicht.

## Reihenfolge / Einschalten / Zurück

1. Code in Produktion (AUS : nichts ändert sich). 2. Migration Staging (Prüfung A.mig) → Produktion. 3. Schalter : `update public.app_config set value = value || '{"komm:zuruecknehmen": "an"}'::jsonb where key = 'read_from';`
Zurück : `update public.app_config set value = value - 'komm:zuruecknehmen' where key = 'read_from';` — sofort ; keine Daten nachzuspielen.

## Bänke

- `src/__tests__/t49-1112/t49-zuruecknehmen.test.jsx` (vitest/jsdom, 9) : Autor nimmt zurück ; anderes Profil refusé ; 30 Minuten ; Verlauf ; Grund Pflicht ; AUS = Tor zu ; AUS = kein Knopf ; EIN = ein Knopf nur an der eigenen Nachricht ; zurückgenommener Text unsichtbar (EIN wie AUS).
- `src/__tests__/t49-1112/t49-zuruecknehmen-nur-autor-pglite.test.js` (PGlite, 6) : AUS wie heute ; EIN anderes Profil refusé (auch Marke entfernen, auch vonId umschreiben) ; Autor Büro ; Autor Mitarbeiter (source_key) ; andere Schreibungen frei ; Rücksprung. `T49_OHNE=1` (ohne Migration) : ② und ③bis rot.

## Grenzen (offen)

- Büro-Profile schreiben im Kanal als `drole:<Rolle>` (ln/hooks.js) : zwei Konten derselben Rolle sind für Client und Server derselbe Autor.
- In der Bank-Welt schreibt ein Mitarbeiterkonto `state:sakrakanal` gar nicht (`app_state_ma_eigene_garde`, keine Schreibregel) — vor T49 schon. Die Bank prüft den T49-Auslöser für den Mitarbeiter daher bei ausgeschalteter MA-Garde. Ob MA-Sakras in Produktion über einen anderen Weg senden, ist außerhalb von T49 zu klären.
- gate-sweep : `senden` → RÜCKWEG „Symmetrisches Tor: zuruecknehmen“ (Marke `@rueckweg`), `zuruecknehmen` ohne Rot ; Gesamtzahl Rot 61 → 60. Der Siegel (sceaux-morts ②) wird von der Siegel-Fenster von M2 nachgespielt.
