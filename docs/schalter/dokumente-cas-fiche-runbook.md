# Schalter `read_from["dokumente:cas"] = "fiche"` (EXT-28 D2) — Runbook

Stand: **an seit 30.10.2026 11:45Z auf Staging und Prod** (Inhaber-OK, Deploy #43 6522018209).
Migration: `20261031022000_ext28_d2_cas_je_fiche.sql`. Client-Gegenstück: r363.1 (`fix/signatur-speichern`, K4-NACHSPIELEN).

## Was der Schalter ändert
- `dokument_setzen` / `dokumente_entfernen` mit veralteter Listen-Version: Der Server schreibt auf die
  **aktuelle** Version, wenn die Fiche **und ihre Kette** (gleiche `wurzel || id`) seit `p_version`
  unverändert sind (`ausgangsdokumente.kv_version <= p_version`), die Fiche schon existiert und keine
  Strukturfelder ändert. Antwort `{ok, version, cas:"fiche"}`; der Client liest die Liste danach neu.
- Sonst `kollision` wie bisher. Kein Recht ändert sich.
- **Gilt nur für Konten, die die ganze Liste lesen** (`app_state_lesbar`). Mitarbeiter-Konten (Sakra, auch
  Kundenmodus auf ihrem Gerät) lesen eine Projektion und behalten das CAS der ganzen Liste. Für sie löst
  erst der Client-Fix r363.1 das Hängen (Basis der Fiche im Warteschlangen-Eintrag, Vergleich je Fiche).
- Voraussetzung: Spiegel `kv_spiegel.dokumente = an` und gesund (`ext28_dokumente_spiegel_grund` leer),
  sonst fällt der Server still auf `schluessel` zurück.

## Ist (A) nach (B) noch nötig?
Ja, für Dispo-Konten (LN-Manager, Freigaben). Deren Liste ist groß (Prod ≈ 3,7 MB). Der Client-Fix kann dort
oft keinen Ausgangsstand der Fiche merken (Spiegel fehlt bei Speicherknappheit) und schickt die wartende Fiche
mit der **Einreih-Version**. Nur mit (A) entscheidet dann der Server je Fiche. Ohne (A) bleibt sie sichtbar
als „Eingabe konnte nicht gesendet werden“ stehen, nichts wird überschrieben. Für MA-Konten ist (A) wirkungslos.
Auch Direktschreibungen (nicht nur der Rejeu) kollidieren mit (A) seltener.

## Beobachten (nur lesend)
- `kv_kollision_zaehler` Tag/Schlüssel `state:dokumente` (vor dem Schalter am 30.10.: 20 bis 11:20Z).
- event_log: `ausstand_nachsenden_abgebrochen` mit `grund = kollision` und `ref = state:dokumente`.
- `kv_spiegel_fehler` muss leer bleiben, sonst wirkt der Schalter nicht.

## Rollback
```sql
update public.app_config set value = value - 'dokumente:cas' where key = 'read_from';
select public.ext28_dokumente_cas_modus();   -- erwartet: schluessel
```
Wirkt sofort, ohne Deploy. Der Client r363.1 bleibt im Modus `schluessel` sicher: Er überschreibt nichts.
Eine wartende Dispo-Fiche ohne gemerkte Basis bleibt dann sichtbar wartend, statt zu landen.

## Risiko
- Eine Fiche, deren Kettenglied **entfernt** wurde, gilt als unverändert (in der Migration genannt).
- Fällt der Spiegel aus, fällt der Server auf `schluessel` zurück. Das ist sicher, dann kommt es aber wieder zu mehr Kollisionen.
