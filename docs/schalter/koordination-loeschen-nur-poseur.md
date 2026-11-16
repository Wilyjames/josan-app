# Runbook · Schalter `koordination:loeschen_nur_poseur` — „Nur wer die Aufgabe gegeben hat, kann sie löschen“

11.11.2026 (rev-koordination 1111, TRANCHÉ nach der allgemeinen Regel des Koordinators). Client:
`src/modules/koordination/hooks.js` (`useKoordination().todoLoeschen`). Keine Migration. Bank:
`src/__tests__/rev-koordination-1111/tranche-loeschen-nur-poseur.test.jsx`.

## Was der Schalter tut
Die Pforte `todoLoeschen` hat seit BUGS-947 S144-4 die Garde „nur der Auftraggeber — oder höher — löscht“
(`darfAufgabePruefen`), aber nur wenn der Aufrufer sein Profil nennt. Der Hook nannte es nie: jedes Profil, das den
Papierkorb sieht, konnte die Aufgabe eines anderen löschen.

- AUS (Standard, kein Eintrag): wie bisher. Nichts ändert sich.
- EIN: der Hook gibt das Profil der Sitzung mit. Der Träger (z. B. `lohn`) kann eine ihm GEGEBENE Aufgabe nicht mehr
  löschen („Nur wer die Aufgabe gegeben hat, kann sie löschen“); Auftraggeber, GF und Administrator können es. Eigene
  Aufgaben (`selbst`, ohne Auftraggeber) kann nur noch die Leitung löschen — prüfen, ob das gewollt ist, BEVOR man
  einschaltet. Dies NIMMT Profilen eine Möglichkeit: Entscheidung des Inhabers.

## Einschalten
```sql
update public.app_config set value = value || '{"koordination:loeschen_nur_poseur": "an"}'::jsonb where key = 'read_from';
```
Wirkt ohne Deploy (der Client liest `read_from` alle 5 Minuten neu).

## Rücksprung
```sql
update public.app_config set value = value - 'koordination:loeschen_nur_poseur' where key = 'read_from';
```
Keine Daten nachzuspielen: der Schalter löscht nichts und schreibt nichts.
