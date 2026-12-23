# Inventaire S7-EINS : Smart, Josan et le jumeau (code de b5d402101da)

FAIT = vu à l'écran, clé `josan:zwilling_eins_1223` allumée, dans l'app montée avec des données inventées, profil Geschäftsführung. Fichiers sous `src/modules/planspielFassung/josan/`. Images : `compte4/captures/zwilling-1223/s7-eins-*`.

| Point | Où | Profil | Écran | État et preuve |
|---|---|---|---|---|
| « Was brennt heute? » nomme les cas et les Wege | `antwort.js:66`, `kopf.js:21` | Leitung | Josan | FAIT : `360-1-brennt` |
| « Wer kann einspringen? » : heures, véhicule, trajet, lit, Nachweis | `antwort.js:77`, `antwort.js:32` | Leitung | Josan | FAIT : `360-2-einspringen` |
| « Was passiert, wenn … ausfällt? » joué par le moteur | `antwort.js:97`, `rechenwerk.js:17` | Leitung | Josan | FAIT : `360-4-wenn` |
| Un doigt ouvre CE cas, CET Ausfall | `oeffnen.js:11`, `anschluss.js:41`, patch de page | Leitung | Planspiel | FAIT avec le patch : `360-5-stadt-wenn`, `360-6-stadt-fall` ; MANQUE sans lui |
| « Frage an Josan » porte le cas ouvert | `anschluss.js:24`, `post.js`, patch de page | Leitung | Planspiel, Josan | FAIT avec le patch : `360-8-offener-fall` |
| Même chiffre à l'écran et chez Josan | `zahlen.js:43` | Leitung | Josan | 31 questions testées contre l'écran lu ; 2 vues dans l'app (`360-3-zahl`, `360-8-offener-fall`) |
| Une seule mémoire des décisions | `gedaechtnis.js:32` | Leitung | Josan | FAIT pour la lecture ; à l'écran, le banc n'a aucune décision (`360-9-entschieden`), le reste est vu par test |
| « Was liegt bei mir? » = la liste de Z0 | `liegt.js:15` | bureau | Josan | FAIT pour la Geschäftsführung (`360-10-liegt`) ; autres profils par test seulement |
| Un ordre exécuté par Josan entre dans la mémoire de la ville | `src/lib/smart/`, S2 | bureau | Planspiel | PAS VÉRIFIÉ hors Abläufe |
| Onglet « Heute » de Josan et sa bande sur la liste de Z0 | `modules/assistent/` | bureau | Josan | MANQUE (autres fenêtres) |
| Questions sur la ville pour les profils hors Leitung | `kopf.js:21` | bureau | Josan | MANQUE voulu : ils n'ont pas le droit d'ouvrir la ville |
| Contenu utile en 2 s à la première question | `lesung.js:41` | Leitung | Josan | MANQUE : 6 à 11 s quand rien n'est gardé |
| Autre semaine, autre jour dans « wenn » | `antwort.js:98` | Leitung | Josan | MANQUE : le moteur joue d'aujourd'hui à dimanche ; Josan d'hier répond |
