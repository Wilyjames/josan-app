# Schalter `storage:mem_version_geparkt_1121` — memVersion auf die geparkte Version

M8 · NUIT 21.11.2026 · n°233 (FILE M6, Befund cmhw 6 / ukqc). `src/lib/storage.js` = Kern : verstärkte CTRL-Prüfung.

## Worum es geht

Ein Konto liest `state:conf2` **online** (die Version wird gemerkt, MEM bleibt leer), geht in einen Tunnel und antwortet zweimal (`bestaetigungRepository.antwort`, MaPlan).
1. Antwort : das Lesen fällt, die gelesene Version wird **geparkt** (`zuletztBekannt`), der Spiegel wird serviert ; das Schreiben nimmt die geparkte Version als CAS-Basis (storage.js Z. 862), MEM wird die Eingabe — `memVersion` wird aber nur bei einem **gelungenen** Schreiben gesetzt (Z. 869).
2. Antwort : das Lesen fällt wieder, MEM wird serviert, `memVersion` (leer) ≠ geparkte Version → MEM « unsicher » (Z. 500) → die Tür wirft am Bildschirm « Kollision (veraltet): state:conf2 ». Verloren geht nichts (Schlange « kollision », beim Netz-Rückkehr gesendet). Nach einem Neuladen der App ist MEM leer : keine Kollision.

**Grund der Korrektur** : nimmt das Schreiben die geparkte Version als Basis, dann STAMMT der Wert von MEM, den es sendet, aus dieser Version (er wurde auf dem gebaut, was sGet unter ihr servierte). Das in `memVersion` zu vermerken sagt die Wahrheit ; ein zweites Schreiben desselben Tabs geht unter derselben geparkten Version weiter, wie nach einem Neuladen.

## Diff (minimal)

- `src/lib/storage.js` Z. 862 : `versionen.set(key, zuletztBekannt.get(key))` → zusätzlich, **nur AN**, `memVersion.set(key, versionen.get(key).v)` (in derselben Zeile, keine neue Zeile — storage.js wird vom LAUF 4 nach Zeilennummer zitiert). Z. 3087 : Import auf derselben Zeile.
- `src/lib/memVersionGeparkt.js` (neu) : `memVersionGeparktAn()` = `schalterAn(K) === true` in try/catch.

## Zwei Stellungen

`app_config.read_from["storage:mem_version_geparkt_1121"] = "an"` — **nur `"an"`**. Fehlt, `""`, `"aus"`, `"ein"`, `true`, `"AN"` → AUS.

| Zustand | 2. Antwort offline im selben Tab |
|---|---|
| **AUS (Standard)** | wie heute : « Kollision (veraltet) », Schlange « kollision », beim Rückkehr gesendet |
| `"an"` | « ok », Schlange « netz », beim Rückkehr EIN Schreiben (200), Server hat beide Antworten |

## Einschalten / Zurück

Einschalten : `update public.app_config set value = value || '{"storage:mem_version_geparkt_1121": "an"}'::jsonb where key = 'read_from';`
Zurück : `update public.app_config set value = value - 'storage:mem_version_geparkt_1121' where key = 'read_from';` — sofort (die Karte wird beim nächsten Lesen übernommen).

## Bank

`src/__tests__/m8-nuit-1121/mem-version-geparkt-conf2-pglite.test.js` (4, Welt der MESSUNG n°66) : AUS = festgeschriebener Befund n°66 Byte für Byte ; AN selber Tab ok/ok/ok, Schlange netz, ein Schreiben, Server beide ; AN neu geladen = Befund n°66 ; Karte (7 Werte) am Gestus geprüft. Ohne die Korrektur : rot (2/4). Die Matrizen `storage-miroir-mesure-*` bleiben grün (AUS).
