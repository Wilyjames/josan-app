# Schalter `ln:mail_verlauf_1204` — Versand im Verlauf der App UND des LN-Dokuments (D-C3-10 / C1-D6, M10-C5, 04.12.2026)

Antwort der Eigentümerin: « trace de l'envoi dans les DEUX Verlauf (app et document LN) ». Schlüssel SERVER (`read_from`), Standard AUS.
Migration `supabase/migrations/20261204202010_ln_mail_verlauf_1204.sql` (neue Funktion `public.ln_mail_verlauf_eintragen(bigint)`,
SECURITY DEFINER, search_path '', nur service_role) ; Inverse `supabase/rollback/20261204202010_ln_mail_verlauf_1204_inverse.sql`.
**Migration posieren und Edge `ln-mail` neu ausrollen** (M3). Die Funktion liest den Schlüssel selbst (AUS → schreibt nichts).

## AUS
Wie gestern: die Spur steht nur im eigenen Journal `ln_mail_versand` (Reiter Verlauf des LN-Versands).

## AN
Nach jedem erfolgreichen Versand (Termin, Jetzt versenden, Erneut senden, Wiederaufnahme) :
① eine Zeile im Verlauf der App (event_log, Domäne ln, Aktion `ln_mail_versendet`, Ref = Projekt) : « LN per E-Mail versendet · n LN ·
m Empfänger · Message-ID … », Details (Versand-Id, Periode, LN-Ids und Nummern) — NIE eine Adresse ;
② ein Schritt im Verlauf jedes versendeten LN-Dokuments (wer « LN-Versand », gleicher Text), über `dokument_setzen` (gleicher CAS wie die App).
Einmal je Versand (idempotent). Schlägt ② fehl, bleibt ① und der Versand ; die Edge schreibt es ins Log (`ereignis: verlauf`).

## Kontrolle (M3, Staging)
Schlüssel AN → Testversand → Verlauf (Domäne LN) zeigt die Zeile ; das LN-Dokument zeigt den Schritt « LN-Versand ».

## Rückweg
Schlüssel AUS (sofort). Geschriebene Spuren bleiben (Verlauf nur anhängend). Funktion entfernen: Inverse-Datei (M3).
