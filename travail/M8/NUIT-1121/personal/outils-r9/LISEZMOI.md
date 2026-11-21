# Harnais navigateur local de M8.personal (R9) — build + PGlite boot-bank + Chromium, rien hors 127.0.0.1
Depuis /home/user/josan-app :
1. build : `env -u VITEST NODE_ENV=production VITE_SUPABASE_URL_STAGING=https://bank.supabase.co VITE_SUPABASE_KEY_STAGING=sb_publishable_bank npx vite build --outDir <dist> --emptyOutDir`
2. `TZ=Europe/Berlin node <ce dossier>/r9.mjs <dist> <dossier de sortie> <scénario sans .mjs> "<valeur de verwaltung:lesefehler_nicht_planbar ou vide>" <drole : master | mitarbeiter | …>`
   - `R9_RF='{"clé":"an"}'` fusionne des clés dans read_from du monde de banc (PGlite local, jamais staging/prod).
   - le scénario reçoit `{ lauf, warten, OUT, db, konto }` ; `lauf({ breite, hoehe, dunkel, faellt, haken })` ouvre une session connectée ; `haken` peut répondre à la place du serveur (`{status, body}`) ou réécrire sa réponse (`{umschreiben}`).
Scénarios : `captures` (Personal › WER IST NICHT PLANBAR, lecture de state:verwaltung tombée), `spiegel` (R9_FALL=ohne-spiegel|mit-spiegel), `zf` (MA › Anträge › zurückziehen ; R9_SZEN=weg|rueckfrage|entschieden|server ; l'onglet « antr » s'atteint par une cloche de banc), `erkunden-*` (exploration).
Pièges : thème sombre = localStorage `josan:anzeige` {theme:"dunkel"} ; cliquer le menu par `page.evaluate(...click())` (un `page.click` sur un élément caché attend 30 s) ; le serveur de banc refuse qu'une ligne sorte de state:antraege (schrumpfen_verboten).
