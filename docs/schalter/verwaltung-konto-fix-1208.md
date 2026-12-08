# Runbook · Schalter `verwaltung:konto_fix_1208` — Konto ↔ Personalakte in den Stammdaten

08.12.2026, M3 (Branche `m3/verwaltung-konto-fix-1208`). **Geliefert AN** (Regel der Eigentümerin vom 08.12 : nichts wird ausgeschaltet geliefert). Der Schalter bleibt der Rückweg.

## Ohne Schalter (Fehlerbehebungen, immer an)
- **B1** (admin-accounts) : bei einer Einladung an eine korrigierte Adresse wird das alte Konto (`ersetzt`) VOR dem neuen Profil entfernt → `trg_06` verknüpft das neue Konto. 23505 beim Profil → 409 `akte_hat_konto`, das neue Auth-Konto wird zurückgenommen. Reparatur der Altfälle : Migration `20261208026000`.
- **B2 Wiedereintritt** : ein Mitarbeiter-Konto, dessen `mitarbeiter_id` auf keine lebende Personalakte mehr zeigt, erscheint bei der Akte mit derselben E-Mail (⛔), mit « Umhängen » (an diese Akte) und danach « Aktivieren » (nur Administrator/Geschäftsführung).
- **B4** : das MA-Portal (Plan, Mappe/Dokumente, Stunden) wählt die Zellen nach der maId der Sitzung ; die Zelle eines Namensvetters (andere maId) ist nicht seine. Geliehene Ansicht : nach Namen wie bisher.
- **G1/G2** : maId und Name aus der Akte der Sitzung (App.jsx 1246, 1288, 3292).
- **G3** : eine deaktivierte oder ausgetretene Akte ohne Konto bietet « Einladen » nicht an (Server : 409 `akte_ausgetreten`).
- **G4** : « Aktivieren » bei ⛔ ; der Server lehnt ab, wenn die Akte ausgetreten ist.
- **G6** : 409 `konto_besteht` liest die Kontenliste neu und nennt « Umhängen » / « Aktivieren ».
- **G10** : `kontoUmhaengen` lehnt eine ausgetretene Zielakte ab (409 `akte_ausgetreten`).

## Mit Schalter (`"an"`, Lieferzustand)
- **G11** : « ⚠ nicht verknüpft », wenn ein Mitarbeiter-Konto serverseitig kein `mitarbeiter_uuid` trägt.
- **G7 / C7** : Rückfrage beim Ändern der E-Mail, wenn das Konto nur über die E-Mail an der Akte hängt, oder die neue E-Mail schon bei einer anderen Akte steht.
- **C6** : richtiger Hilfetext unter der Tabelle (das Konto hängt an der Akte, nicht am Namen).
- **C5** (Server, Migration `20261208026100`) : eine Glocke `ma:<id>` an einen Mann, dessen Mitarbeiter-Konto deaktiviert ist, geht weiter an die Verwaltung, aber mit « App-Konto deaktiviert » statt « ohne App-Konto » (`daten.konto_inaktiv = true`). AUS : Text wie bisher, aufs Byte.

## NICHT geliefert
- **B3/G5 « Verknüpfen » für ein Dispositions-Konto** : entschieden von M3 (08.12) — die Regel L16 A.2 (« ein Dispo-Konto hängt sich nicht an eine Personalakte ») gilt. Kein Knopf, kein Zustand « Dispo-Konto », `kontoUmhaengen` lehnt `role = disposition` weiter ab (409 `kein_ma_konto`), keine Glocke `ma:` per uuid (die frühere Migration `glocke_ma_auch_uuid` und die notify-Änderung sind aus der Branche entfernt).

Code : `src/modules/stammdaten/kontoFix1208.js`, `src/modules/stammdaten/StammdatenSchirm.jsx`.
Bank : `src/__tests__/m3-konto-fix-1208/`.

## Pose (Reihenfolge)
1. Vor der Pose : `select md5(prosrc) from pg_proc where oid = to_regprocedure('public.glocke_senden(jsonb)');` muss `c53f12819869f52a0026266c3c9c0782` sein, sonst `20261208026100` NICHT posieren.
2. Migrationen : `20261208026000_konto_verknuepfung_reparieren.sql`, dann `20261208026100_glocke_umleitung_konto_inaktiv.sql`.
3. Edge Function `admin-accounts` ausrollen (B1, G3, G4, G6, G10). `notify` bleibt unverändert.
4. Front ausrollen, dann einschalten.

Umnummeriert am 08.12 (Arbitrage M3) : zuerst `20261208005100` / `005200`, kleiner als das schon in Produktion gesetzte `20261208010200`. `026000` und `026100` sind in keiner Branche `m3/*` belegt.

## Einschalten
```sql
update public.app_config set value = value || '{"verwaltung:konto_fix_1208": "an"}'::jsonb where key = 'read_from';
```
Lokal zuerst, dann Staging, dann Produktion.

## Rücksprung
```sql
update public.app_config set value = value - 'verwaltung:konto_fix_1208' where key = 'read_from';
```
Die Anzeige (G11, G7/C7, C6) und der Text von C5 sind sofort wie bisher (Cache des Clients : 5 Minuten). Die Reparatur `20261208026000` ist ein Datenschritt ohne Schalter : Rückweg `supabase/rollback/20261208026000_konto_verknuepfung_reparieren_inverse.sql` (nur die protokollierten Paare, nur wenn unverändert). `glocke_senden` im Notfall : `supabase/rollback/20261208026100_glocke_umleitung_konto_inaktiv_inverse.sql`.

## Lohn
Kein Lohnbetrag hängt an diesem Lot : weder Lohn-Module noch Lohn-RPC werden berührt ; die Änderungen betreffen Konten, Anzeige in den Stammdaten, die Zellwahl der MA-Ansicht und den Text einer umgeleiteten Glocke.

## Arbitrages M3 (08.12)
- C1 (Filter `dispo:` in notify an glocke_empfaenger angleichen) : abgelehnt, die Sicherheitsbänke c15 und q21 gelten. C4 : bleibt so, glocke und notify filtern schon nach `aktiv`.
- B4 : App.jsx:19537 freigegeben. App.jsx:1349 gehört dem Lot der Tranche 1, nicht hier.

## Audit-Befunde, die nicht korrigiert werden
- **G9** (Erinnerung an einen Namensvetter) : nicht reproduziert. Nur bei `glocke:erinnerung_homonym_refus` AUS ; in der Produktionskarte vom 05.12 steht sie auf `"an"`.
- **C2** (MA-Konto mit `droles` erhält `dispo:<profil>`) : nicht reproduziert. Keine Geste legt so ein Konto an (`setDroles` → 409 `kein_dispo_konto`, `setRole` macht nur Dispositions-Konten) ; das Verhalten selbst ist die Entscheidung der Koordination vom 22.10 (Migration r35, Kopfkommentar).
- **C8** (`ma:ma:` in `eigene_meldungs_kanaele`) : nicht reproduziert. Die Akte wird von `sd_fiche_ablegen` mit `source_key = sd_id(f)` geschrieben, der rohen Id ohne « ma: ». Beobachtung am Rand : Akten aus der Migration vom September tragen einen Namens-`source_key` ; deren Kanal `ma:<source_key>` weicht von `glocke_profile_des_kontos` (`mitarbeiter_id` zuerst) ab — nicht Gegenstand dieses Lots.

## Notiz zur Historie
Die Nachricht des ersten Commits (`53845afdf6`) nennt « dispo: aligné (C1) ». Diese Änderung wurde im folgenden Commit zurückgenommen und ist NICHT in der Branche ; C1 ist abgelehnt. Spätere Commits nennen B3 (Dispo umhängen, Glocke per uuid) : am 08.12 wieder entfernt (siehe « NICHT geliefert »). Die Historie wird nicht umgeschrieben.
