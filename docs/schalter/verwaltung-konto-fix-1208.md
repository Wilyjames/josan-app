# Runbook · Schalter `verwaltung:konto_fix_1208` — Konto ↔ Personalakte in den Stammdaten

08.12.2026, M3 (Branche `m3/verwaltung-konto-fix-1208`). Client-Schlüssel, Standard AUS.

## Ohne Schalter (Fehlerbehebungen, immer an)
- **B2 Wiedereintritt** : ein Mitarbeiter-Konto, dessen `mitarbeiter_id` auf keine lebende Personalakte mehr zeigt, erscheint bei der Akte mit derselben E-Mail (⛔, Titel « hängt noch an einer gelöschten Personalakte »), mit « Umhängen » (an diese Akte) und danach « Aktivieren » (nur Administrator/Geschäftsführung).
- **G3** : eine deaktivierte oder ausgetretene Akte ohne Konto bietet « Einladen » nicht an (Server : 409 `akte_ausgetreten`).
- **G4** : « Aktivieren » bei ⛔ ; der Server lehnt ab, wenn die Akte ausgetreten ist.
- **G6** : 409 `konto_besteht` liest die Kontenliste neu und nennt « Umhängen » / « Aktivieren ».

## Mit Schalter (`"an"`)
- **B3/G5** : ein Dispositions-Konto ohne Akte mit derselben E-Mail erscheint als « Dispo-Konto », mit « Verknüpfen » (admin-accounts `kontoUmhaengen`, jetzt auch für `role = disposition`). Kehrt die Regel L16 A.2 um (« ein Dispo-Konto hängt sich nicht an einen Mitarbeiter ») — deshalb hinter dem Schalter.
- **G11** : « ⚠ nicht verknüpft », wenn das Konto serverseitig kein `mitarbeiter_uuid` trägt.
- **G7 / C7** : Rückfrage beim Ändern der E-Mail, wenn das Konto nur über die E-Mail an der Akte hängt, oder die neue E-Mail schon bei einer anderen Akte steht.
- **C6** : richtiger Hilfetext unter der Tabelle (das Konto hängt an der Akte, nicht am Namen).

Code : `src/modules/stammdaten/kontoFix1208.js`, `src/modules/stammdaten/StammdatenSchirm.jsx`.
Bank : `src/__tests__/m3-konto-fix-1208/`.

## Einschalten
```sql
update public.app_config set value = value || '{"verwaltung:konto_fix_1208": "an"}'::jsonb where key = 'read_from';
```
Lokal zuerst, dann Staging, dann Produktion. Voraussetzung für « Verknüpfen » : die Edge Function `admin-accounts` dieser Branche ist ausgerollt.

## Rücksprung
Eintrag entfernen (oder ein anderer Wert als `"an"`). Ein schon verknüpftes Dispo-Konto bleibt verknüpft (Rückweg : « Umhängen » oder `update public.profiles set mitarbeiter_id = null, mitarbeiter_uuid = null where id = …`).
