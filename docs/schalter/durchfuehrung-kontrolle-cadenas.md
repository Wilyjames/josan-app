# Interrupteur `read_from["durchfuehrung.kontrolle_cadenas"]` — FAUTE-A2-partiels-08 (M2.a2-durch, 13.11.2026)

Code : `src/modules/durchfuehrung/repository.js` (`setzen`, ligne du no-op ; aide en fin de fichier).
Bancs : `src/__tests__/m2-a2-durch-1113/cadenas-schalter.test.js` (AUS et EIN) ; `src/__tests__/audit-a2-partiels-1113/durchfuehrung-cadenas.rouge.test.js` (EIN, OUI de M2 demandé pour y poser l'interrupteur).
Aucune migration. Côté client seulement.

## Ce que c'est
La boîte « 🔒 Kontrolle abschließen » (PraesenzKontrolle) dit : « gesperrt … Ohne ausdrückliches Wiederöffnen ist dieser Schritt endgültig ». Seul cet écran tenait le cadenas. `durchfuehrungRepository.setzen` (✓/✗, qui décide la paie) ne lisait pas `state:elkontrolle`.

## AUS (défaut : pas de champ dans `read_from`)
`setzen` mot pour mot comme aujourd'hui.

## EIN
Si la journée (`${tag}|${bi}|${d}`, tirée de `schichtKey` `b<bi>:t<d>:p<pi>`) a une Kontrolle `abgeschlossen`, tout changement de constat est refusé : « Kontrolle abgeschlossen — die Schicht ist gesperrt. Erst die Kontrolle ausdrücklich wieder öffnen, dann ändern. ». Le rejeu du même constat reste un no-op. Après « ↩ wieder öffnen » (status `offen`, tracé au Verlauf), le constat se change comme avant.
Non couvert : le geste de masse `alleDurchgefuehrt` (il ne prend que les lignes « offen » de l'écran).

## Qui perd quoi
| rôle | AUS | EIN |
|---|---|---|
| tout profil qui constate (EL, Dispo…) | change ✓/✗ sous une Kontrolle close | doit d'abord rouvrir la Kontrolle |
Aucune vue n'est retirée.

## Basculer (staging d'abord, puis prod ; M2/A seul)
`update public.app_config set value = value || '{"durchfuehrung.kontrolle_cadenas":"an"}'::jsonb where key='read_from'`.
Retour : `update public.app_config set value = value - 'durchfuehrung.kontrolle_cadenas' where key='read_from'`.
