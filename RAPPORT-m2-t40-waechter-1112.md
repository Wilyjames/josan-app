# RAPPORT M2.t-serveur — T40 #6 « edge ks-schaetz-waechter » (branche m2/t40-waechter-1112, partie de a/t40-1112 @57e4800829)

## État : EN PAUSE (décision M2, 12.11.2026 14:57Z) — la sauvegarde (T18 par table) passe avant l'alarme
`kraftstoff:alarm_server` reste AUS (et le reste tant que la FAUTE VerbrauchWoche.jsx:236, chez fautes-serveur, n'est pas corrigée). Rien n'est déployé.

## Fait (gardé)
- **Étape 1 @636cf0d06f** — `src/modules/kraftstoff/schaetzLauf.js` : la colle de VerbrauchAlarm / useVerbrauchsWochen jouable hors React
  (alarmWochenWahl, verbrauchsWochen, schaetzLauf → { lot, jeWoche, ohneId } = l'entrée de ks_schaetz_glocken_fuehren, 402140).
  N'importe que verbrauchSchaetzung.js et wegToleranz.js : aucune règle recopiée.
  Banc `src/__tests__/t40/ks-schaetz-lauf-gleich.test.js` : le VRAI composant VerbrauchAlarm et le vrai hook (React réduit à ses effets,
  useQuery servi par le monde inventé) contre schaetzLauf sur le même monde : même lot, mêmes semaines, mêmes soll (9 cas) ; source
  illisible → rien des deux côtés. 5/5 ; mutants : 3 tués, 1 équivalent (Unterkunft illisible null/[]).
- **Étape 2 @bcb862beca** — `src/modules/kraftstoff/schaetzQuellen.js` : chaque source par la porte de l'écran / de l'app
  (planungRepository.listWeeks → wochenLesen(werfen), stammdatenLesen + normSd, kraftstoffRepository.leitstand / verbrauchRegeln /
  fahrzeuge, distanzRepository.lesen, unterkunftRepository.liste). Banc `ks-schaetz-quellen.test.js` 4/4.

## Décision pour la reprise (M2, 14:57Z) : voie (B), PAS (A)
- (A) — un lot Vite de la couche de données du navigateur (191 fichiers, window.storage, src/supabase.js, import.meta.env) avec des
  cales, jamais testé dans le vrai Deno — est ÉCARTÉE : trop de risque pour la prod.
- (B) à écrire à la reprise :
  - l'edge `supabase/functions/ks-schaetz-waechter` lit **app_state OU les tables selon le MÊME interrupteur que l'app**, lu au moment
    de l'exécution ;
  - elle n'importe que les **normaliseurs PURS** et la **règle** (verbrauchSchaetzung.js, schaetzLauf.js) ;
  - **banc d'égalité avec l'écran sur le même monde PGlite**, chaque différence avec la lecture du navigateur **DÉCLARÉE** ;
  - porte HMAC et horloge sur le modèle de push-dispatch (pg_cron + pg_net), toutes les 30 min, derrière `kraftstoff:alarm_server`
    (migration neuve, numéro à A.mig) ;
  - schaetzQuellen.js (étape 2) reste la référence « navigateur » de ce banc d'égalité.

## POINT D'ARRÊT
pause (reprise en voie B après T18 par table)
