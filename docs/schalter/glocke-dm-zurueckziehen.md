# Schalter `glocke:dm_zurueckziehen` (M2.s-komm, S-KOMM-11, 11.11.2026)

## Worum es geht
`glocke_zurueckziehen` erlaubt jedem Büro-Konto, eine Glocken-Meldung zurückzuziehen. Für Faden-Meldungen (`chat:…`) gilt schon: nur Absender oder Empfänger. Für Direktnachrichten im Dispo-Team (`dm:…`) und die Dispo-Gruppe (`dg:…`) galt das nicht: ein drittes Büro-Konto konnte die Meldung einer privaten Nachricht zwischen zwei anderen zurückziehen.

Mit dem Schalter AN gilt für `dm:` und `dg:` dieselbe Regel wie für `chat:`.

## Schalter
- `app_config.read_from["glocke:dm_zurueckziehen"] = "an"` → AN. Fehlt → AUS (Standard): wie bisher.
- Migration: `20261111423120_s_komm_konto_inaktiv_und_dm_glocke.sql`.

## Einschalten / Zurück
Ein: Wert setzen, sofort wirksam. Aus: Wert entfernen. Keine Daten werden geändert.

## Vor dem Einschalten prüfen
Ob ein Bildschirm das Zurückziehen fremder `dm:`/`dg:`-Meldungen braucht (z. B. Sammel-„Alle erledigt“ im Büro): M1.t-notif fragen. Wenn ja, bleibt der Schalter AUS.

Bank: `src/__tests__/m2-s-komm/lot2-glocke-pglite.test.js` (S-KOMM-11).


## Pour A — contrôle avant d'allumer (12.11.2026, M2.t-urgent)
Clé `app_config.read_from["glocke:dm_zurueckziehen"]`, valeur lue par le code : **`"an"`** (toute autre valeur = AUS).

Comptage (lecture seule) :
```sql
select coalesce((select value ->> 'glocke:dm_zurueckziehen' from public.app_config where key = 'read_from'), '(absent = AUS)') as schalter;
select count(*) filter (where an like 'dm:%' or an like 'dg:%') as dm_meldungen,
       count(*) filter (where (an like 'dm:%' or an like 'dg:%') and zurueckgezogen_am is not null) as dm_zurueckgezogen
  from public.notifications;
```
EIN :
```sql
update public.app_config set value = value || '{"glocke:dm_zurueckziehen": "an"}'::jsonb where key = 'read_from';
```
RETOUR :
```sql
update public.app_config set value = value - 'glocke:dm_zurueckziehen' where key = 'read_from';
```
Contrôle staging : après EIN, l'expéditeur ou le destinataire retire une cloche `dm:` → passe ; un troisième compte du bureau → refusé ; les cloches `chat:` inchangées.

Droit retiré : un compte du bureau qui n'est ni expéditeur ni destinataire perd le retrait des cloches `dm:` / `dg:` (même règle que `chat:`).
