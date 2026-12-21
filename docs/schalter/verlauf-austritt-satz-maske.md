# Schalter `verlauf:austritt_satz_maske` — der Stundenlohn eines entfernten Mitarbeiters (Migration 20261113432360)

Stand 13.11.2026 (M2.a2-droits, Lot M1 05:22Z ; Schlüssel NEU nach Entscheidung M1 …2x7a, weil
`verlauf:lohnsatz_maske` seit 13.11 06:01Z in Prod an ist). Standard : **AUS** (Schlüssel fehlt).
Erst nach dem Train : Staging, Sonde, dann Prod.

## Worum es geht
`mitarbeiter_entfernt` (StammdatenSchirm.jsx) schreibt `details.stundenlohn` ins Verlauf. Der **Server** lieferte ihn
im Klartext an jedes Profil mit `verlauf.select` (Teamleiter, QM …) : über `verlauf_seite` / `verlauf_zu_refs` /
`verlauf_richtigstellungen` (Maske `verlauf_details_maske`, 304000) und über die direkte Lesung von `event_log`
(Policy `event_log_select`, `verlauf_direkt_verdeckt`, 304200). Der Bildschirm maskiert ihn schon (FAUTE-lohn-03,
`lohnMaske.js`, unter `verlauf:lohnsatz_maske`) — das schützt nichts, solange der Server ihn schickt.

## Die zwei Schlüssel ergänzen sich (Entscheidung M1, 13.11 07:33Z)
- **Bildschirm** (lohnMaske.js, FAUTE-lohn-03) : bleibt unter `verlauf:lohnsatz_maske` — unverändert, in Prod an seit 06:01Z ;
  Bank audit-ba17-1112/lohn-03 unberührt.
- **Server** (Migration 20261113432360 : RPC und direkte Lesung) : unter `verlauf:austritt_satz_maske`, eigener Schlüssel, AUS.
- Erst wenn BEIDE an sind, ist der Stundenlohn eines entfernten Mitarbeiters für TL/QM überall still. Der Bildschirm allein
  schützt nichts, solange der Server ihn schickt ; der Server allein ändert nichts am Bildschirm.

## Wer verliert was (mit `an`)
Jedes Profil **ohne** `lohn.betraege_lesen` (Teamleiter, QM, Einsatzleitung, Verwaltung, … — nicht Administrator,
Geschäftsführung, Lohn) :

| | AUS (Schlüssel fehlt) | `an` |
|---|---|---|
| RPC des Verlaufs | `details.stundenlohn` lesbar | „—“ ; Zeile, Person, Austrittstag, `unbestaetigt` bleiben |
| direkte Lesung `event_log` | Zeile lesbar | diese Zeile (nur mit Stundenlohn) nicht mehr direkt lesbar ; die RPC liefern sie maskiert |

Unverändert : Administrator, Geschäftsführung, Lohn ; eine Austritts-Zeile ohne Stundenlohn ; alles, was
`verlauf:lohnsatz_maske` maskiert (n° 26, H1–H5) — die beiden Schalter sind unabhängig.
Kein Recht geändert (`role_permissions` unberührt), keine Daten geschrieben.

## Einschalten / Zurück
```sql
update public.app_config set value = value || '{"verlauf:austritt_satz_maske":"an"}'::jsonb where key = 'read_from';
-- zurück :
update public.app_config set value = value - 'verlauf:austritt_satz_maske' where key = 'read_from';
```
Der Server liest sofort. Sonde (A.mig) : md5 der Körper vor/nach der Pose ; als Teamleiter eine Austritts-Zeile → „—“.

## Bank
`src/__tests__/m2-a2-droits/a2-verlauf-austritt-stundenlohn-pglite.test.js` : ① AUS byte-gleich (TL, QM, Lohn, Admin),
Zeuge der Lücke ; ② `an` : TL/QM maskiert, Lohn/Admin wie vorher ; ②bis `verlauf:lohnsatz_maske` allein ändert
diese Zeilen nicht ; ③ rejouable, anon → 42501, Signatur/SECURITY/ACL vorher = nachher, role_permissions intakt.
