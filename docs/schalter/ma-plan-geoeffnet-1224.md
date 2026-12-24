# `ma:plan_geoeffnet_1224` — l'app retient quand une personne a ouvert son plan

**État livré : AUS** (JUMEAU-1, 24.12.2026, ordre du Chef de 16:19 : le système doit avoir accès aux données et pouvoir lire). Migration `20261224009600_ma_plan_geoeffnet_1224.sql` (table neuve `ma_plan_geoeffnet`, deux fonctions) ; aucun droit existant changé.

- **AUS** : comme aujourd'hui. Rien n'est écrit, rien n'est lu ; la ville ne dit rien sur l'ouverture du plan.
- **AN** : quand une personne ouvre « Heute » ou « Woche » sur son téléphone et que son plan est vraiment lu, l'app retient l'heure (celle du serveur), une ligne par personne et par semaine : première ouverture, dernière ouverture. Jamais quand le bureau regarde l'écran d'une personne, jamais en démo. Au plus un envoi par heure.
- La personne le sait : sous sa semaine (écran « Woche »), une phrase dit « Das Büro sieht, wann du deinen Plan geöffnet hast. »
- Dans la ville, la fiche de chaque personne dit alors « Plan geöffnet · Diese Woche: zuerst am …, zuletzt am … » ou « noch nicht geöffnet ». Seulement pour qui voit déjà les Zusagen (droit `ansicht.unbest`, l'écran « Bestätigungen ») ; les autres profils ne lisent rien et la ville ne leur en dit rien. La personne ne lit que ses propres lignes.
- Une lecture tombée est nommée (« Wann der Plan geöffnet wurde »), jamais remplacée par « noch nicht geöffnet ».

**Retour** : `aus` (les lignes déjà écrites restent, sans effet) ; base : `supabase/rollback/20261224009600_ma_plan_geoeffnet_1224_inverse.sql`. **Code** : `src/modules/ma-design/planGeoeffnet1224.js` (écriture, par `useLetzterPlan`), `src/modules/planspielFassung/direkt/teile/anschluss.js` et `anschluss/dinge.js` (lecture). **Bancs** : `src/modules/ma-design/__tests__/plan-geoeffnet-1224.test.js`, `plan-geoeffnet-pglite-1224.test.js`.
