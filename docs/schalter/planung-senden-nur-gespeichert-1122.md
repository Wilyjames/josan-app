# Interrupteur `planung:senden_nur_gespeichert_1122` — « Plan senden » n'envoie que ce qui est enregistré (HOTFIX 22.11.2026)

Ordre du propriétaire (22.11) : « Beaucoup de personnes ont eu des problèmes pour confirmer leur Schicht. Corrige tout, même Plan senden. »

- Où : `app_config.read_from["planung:senden_nur_gespeichert_1122"]`. `"an"` = allumé ; absente ou toute autre valeur : AUS.
- Lecture : `sendenNurGespeichertAn()` (`src/modules/einsatzsteuerung/planSendenGespeichert.js`, `=== true`, try/catch). Client seul, aucune migration, aucune écriture, rien sur la paie.

## Constat
`planAnAlleSenden` envoie la semaine DE L'ÉCRAN. Quand une écriture a été refusée (blocage, autre appareil, droit) ou n'est pas encore partie (400 ms après le geste), l'écran porte des Schichten que le serveur n'a pas : l'homme reçoit « bitte bestätigen » pour une Schicht qui n'existe pas dans son compte, et ne peut pas la confirmer.

## AUS (défaut)
L'envoi d'hier, au caractère près : rien n'est lu (banc : la base n'est pas consultée).

## AN
Avant la question « Einsatzplan an alle Eingeplanten senden? », l'écran est comparé à la semaine que cette page tient du serveur (`planBasis` : lue du serveur ou écrite avec succès). Une Schicht de l'écran (case + personne) absente de cette base, encore après environ 3 s d'attente :
- rien ne part (ni message, ni cloche, ni copie d'envoi) ;
- message : « Der Plan ist noch nicht gespeichert — es wurde nichts gesendet. N Schichten sind auf dem Server noch nicht gespeichert: Name (Tag), … Bitte die Seite neu laden und die Planung prüfen. »
Base inconnue (semaine pas encore lue du serveur, démo) ou lecture tombée : on envoie comme hier — jamais un blocage inventé. Une Schicht du serveur absente de l'écran ne bloque pas.

## Le serveur est relu (22.11, 8)
Quand la base de la page dit « pareil » (ou n'existe pas), la semaine est relue UNE fois au serveur juste avant la question (`readWeek`, sans toucher la base de fusion) : une Schicht qu'un autre appareil a retirée ne part pas non plus. Relecture tombée ou vide : la base de la page décide. Aucune Bestätigung n'est lue ni écrite ici.

## Allumer / revenir
```sql
update public.app_config set value = value || '{"planung:senden_nur_gespeichert_1122": "an"}'::jsonb where key = 'read_from';
update public.app_config set value = value - 'planung:senden_nur_gespeichert_1122' where key = 'read_from';
```

Banc : `src/modules/einsatzsteuerung/__tests__/plan-senden-nur-gespeichert-1122.test.js`.
