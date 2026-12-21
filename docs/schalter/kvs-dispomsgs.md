# Runbook · Schalter `kvs:dispomsgs` — der Umzug der internen Post in ihre Tabelle (QCM PK.2)

14.11.2026, Couloir RAPPELS, Zug 41. Diese Karte war die einzige, die fehlte : der Schlüssel liegt seit dem
27.10.2026 im Code und in der Migration, hatte aber keine Karte in `docs/schalter`. Gefunden von der Pforte
von ASM-41-42 (⑦). Hier ist sie, und sie baut NICHTS : sie benennt, was schon liegt.

Entscheidung des Inhabers : QCM vom 30.10.2026, Zeile PK.2
(`docs/INHABER-ENTSCHEIDE/QCM-2026-10-30.md:145`) — « Messages de la Dispo : durée de conservation —
a) Passer à une table d'abord, sans effacer ». Die Antwort ist eine REIHENFOLGE, und sie nennt KEINE Frist.
Regel in Code : `src/modules/chat/postAufbewahrung.js` (`DISPO_POST_KEY`, `DISPO_POST_TABELLE`,
`DISPO_POST_DOMAENE`, `AUFBEWAHRUNG_TAGE = null`, `POST_MODI`).
Server : `supabase/migrations/20261027010100_kvs_chat.sql:144-171` (`kvs_dispomsgs`,
`kvs_dispomsgs_paritaet`). Spiegel : `src/data/kvSpiegelKv4.js:9`. Lesequelle :
`src/data/kvLeseQuellen.js:59` (`sperre: null` — die Tabellen-Lesung ist angeboten).
Gelesen von : `backendFlag.modusFuer` und der Tür `kv_tabellen_lesen` (`src/data/kvTabellenLesen.js:24`).
Banken : `src/modules/chat/__tests__/qcm-pk-2-interne-post-aufbewahrung.test.jsx` und
`src/__tests__/rappels-1114/parts-p47-p50-p62.test.js` (Teil P47).

## DREI Stände, kein An/Aus

Dieser Schlüssel ist KEIN Schalter mit zwei Lagen. Sein Wert ist einer von drei Wörtern, und `schalterAn`
(das nur « an » kennt) ist hier NICHT zuständig — `modusFuer` liest ihn :

| Wert | Was gelesen wird | Was der Schirm sagt (`postAufbewahrungSatz`) |
|---|---|---|
| **fehlt / `kv`** | der alte Speicher, `state:dispomsgs` | « Stand: noch im alten Speicher. » |
| `dual` | beide, und sie werden VERGLICHEN | « Stand: Tabelle und alter Speicher werden verglichen. » |
| `tables` | die Tabelle `chat_kv_nachrichten`, eine Zeile je Nachricht | « Stand: die Tabelle trägt die Nachrichten. » |

AUS (der Schlüssel fehlt heute in `read_from`) = `kv` : der Schirm von heute, Zeichen für Zeichen. Die
interne Post liegt im alten Speicher und wird von dort gelesen.

## Was in JEDEM Stand gilt — und das ist der Kern von PK.2

**Es wird nichts nach Frist gelöscht.** `AUFBEWAHRUNG_TAGE` ist `null` (unbegrenzt) und
`darfPostVerfallen()` sagt IMMER nein, mit seinem Grund (« PK.2 … nichts gelöscht »). Wer morgen eine
Aufräum-Frist baut, liest dort, dass der Inhaber sie nicht gewollt hat, und die Bank wird rot.
`loeschenErlaubt` ist in allen drei Ständen `false`.
Ein unbekanntes Wort wird KEIN Stand : `postAufbewahrung("TABLES")` oder `("tabelle")` rendet
`modus: null`, `aufTabelle: false`, `loeschenErlaubt: false` und nur die Regel ohne Stand. Ein Tippfehler
im Schlüssel schaltet also nichts ein.

## Anzünden — Staging voran, und `dual` zuerst

Der Sprung von `kv` nach `tables` wird NICHT in einem Schritt gemacht : `dual` vergleicht erst beide
Seiten (`kvs_dispomsgs_paritaet`), und erst wenn die Parität still ist, trägt die Tabelle.

```sql
-- 1) vergleichen
update public.app_config set value = value || '{"kvs:dispomsgs": "dual"}'::jsonb where key = 'read_from';
-- 2) erst wenn die Parität still ist :
update public.app_config set value = value || '{"kvs:dispomsgs": "tables"}'::jsonb where key = 'read_from';
```

## Löschen

```sql
update public.app_config set value = value - 'kvs:dispomsgs' where key = 'read_from';
```

Sofort, und ohne Datenverlust : die Zeilen der Tabelle bleiben, der alte Speicher wird wieder gelesen.
Der Schlüssel wird von der Deploy-Sitzung gestellt, nie von einem Baulos.

## Schirm zu prüfen

Kommunikation › Interne Post (Dispo-Team, Label « Interne Post », `lib/kollisionsText.js:91`) : die
Nachrichtenliste, und der Satz des Standes. Unter AUS/`kv` : der Schirm von heute. In `dual` und `tables`
muss die LISTE dieselbe sein — gleiche Nachrichten, gleiche Reihenfolge ; nur der Satz des Standes ändert
sich.
