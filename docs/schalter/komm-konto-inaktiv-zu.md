# Schalter `komm:konto_inaktiv_zu` (M2.s-komm, S-KOMM-10, 11.11.2026)

## Worum es geht
Ein deaktiviertes Konto (`profiles.aktiv = false`) wird von `authorize()` überall abgewiesen. Zwei Türen der Kommunikation prüfen `aktiv` aber nicht:
- `eigene_meldungs_kanaele()` — das Konto liest weiter Glocken-Meldungen, die an sein früheres Büro-Profil gehen (z. B. `dispo:verwaltung`), auch solche NACH der Deaktivierung, und schreibt Quittungen;
- `sieht_anschlag()` — es liest weiter das Schwarze Brett.

Mit dem Schalter AN: für ein deaktiviertes Konto liefert `eigene_meldungs_kanaele()` `{}` und `sieht_anschlag()` `false`. Aktive Konten: unverändert.

## Schalter
- `app_config.read_from["komm:konto_inaktiv_zu"] = "an"` → AN. Fehlt → AUS (Standard): wie bisher.
- Migration: `20261111423120_s_komm_konto_inaktiv_und_dm_glocke.sql`.

## Vor dem Einschalten (Zählung, nur A)
```sql
select count(*) from public.profiles where not aktiv;                         -- betroffene Konten
select count(*) from public.push_subscriptions s join public.profiles p on p.id = s.profile_id where not p.aktiv;  -- Geräte deaktivierter Konten
```

## Offen (nicht in diesem Schalter)
- Meldungen mit `empfaenger_id` = das Konto bleiben lesbar (Policy `notifications_select`), ebenso `glocke_meldungen` (`ma:*`) — der Bank `glocke-meldungen-paritaet-pglite` erwartet heute, dass ein deaktiviertes Konto „die seinen“ liest.
- Push: ein deaktiviertes Konto mit Geräte-Abo bekommt weiter Push (`push_faellige_beanspruchen`). → RAPPORT, S-KOMM-10 Rest.

Bank: `src/__tests__/m2-s-komm/lot2-glocke-pglite.test.js` (S-KOMM-10).


## Pour A — contrôle avant d'allumer (12.11.2026, M2.t-urgent)
Clé `app_config.read_from["komm:konto_inaktiv_zu"]`, valeur lue par le code : **`"an"`** (toute autre valeur = AUS).

Comptage (lecture seule) :
```sql
select count(*) filter (where aktiv is false) as deaktivierte_konten from public.profiles;
```
EIN :
```sql
update public.app_config set value = value || '{"komm:konto_inaktiv_zu": "an"}'::jsonb where key = 'read_from';
```
RETOUR :
```sql
update public.app_config set value = value - 'komm:konto_inaktiv_zu' where key = 'read_from';
```
Contrôle staging : après EIN, un compte désactivé de test ne voit plus de cloche ni l'Anschlagbrett ; un compte actif : inchangé.

Droit retiré : un compte désactivé perd la lecture de ses canaux de cloches et de l'Anschlagbrett.
