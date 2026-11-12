# Runbook · Schalter `arbeitsunfall:foto_nur_verbandbuch` (FAUTE-ARBEITSUNFALL-01, 12.11.2026)

Server: Migration `20261112418640_fix_arbeitsunfall_01_foto_nur_verbandbuch.sql`.
- Funktion `public.arbeitsunfall_foto_urteil(text)`.
- Eine Zeile wird in `public.app_state_datei_gesundheit(text)` gepfropft.
Bank: `src/modules/arbeitsunfall/__tests__/fix-au01-foto-nur-verbandbuch-pglite.test.js` (AUS-Zeuge, EIN, anderer Dateischlüssel unverändert).
Roter Ursprungsbank: Zweig `m1/audit-ba04-1112`, `src/__tests__/audit-ba04-1112/faute-arbeitsunfall-01-foto.rouge.test.js`.

**Gelesener Wert:** genau `read_from["arbeitsunfall:foto_nur_verbandbuch"] = "an"`. Jeder andere Wert und kein Eintrag = AUS.

- **AUS** (Standard): wie heute. Ein `file:*`, das das Foto einer Unfallmeldung ist (`arbeitsunfaelle.foto_datei`), lesen alle 15 Dispo-Profile und der Autor.
- **EIN**: dieses Foto lesen nur `lesen.verbandbuch` (Verwaltung, Lohn, Geschäftsführung, Administrator) und der meldende Mitarbeiter. Die anderen 11 Dispo-Profile lesen es nicht mehr. Jede andere Datei bleibt unverändert.
- Kein Recht wird hinzugefügt.

**Hinweis:**
- Solange der Rückfall (a) gilt, sendet die Meldung kein Foto: `m1/fix-arbeitsunfall-01-1112`, Feld entfernt.
- Bevor das Feld zurückkommt, muss dieser Schalter EIN sein.
- Danach fehlt noch der Eintrag in `state:fileindex` (src/lib, A.chef-lib): die ID « unfall-… » bleibt für alle Dispo sichtbar, der Inhalt nicht mehr.

```sql
-- EIN (Geste von A, erst Staging, dann Prod; nach dem OUI von A.mig und dem Legen von 418640)
update public.app_config set value = value || '{"arbeitsunfall:foto_nur_verbandbuch": "an"}'::jsonb where key = 'read_from';
-- AUS (Rückweg)
update public.app_config set value = value - 'arbeitsunfall:foto_nur_verbandbuch' where key = 'read_from';
```
