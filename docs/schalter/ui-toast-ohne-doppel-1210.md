# ui:toast_ohne_doppel_1210 (client) — un même message ne s'empile plus
Capture du 10.12 : « Der Plan ist noch nicht gespeichert … » ×14 couvrait l'écran (chaque clic « Plan senden » = un toast de 9 s).
AN : un toast de même texte et même type déjà affiché n'est pas ajouté (`src/lib/toastOhneDoppel.js`, App.jsx l.1198). AUS : la pile d'avant.
Allumage : `value || jsonb_build_object('ui:toast_ohne_doppel_1210','an')`. Retour : `'aus'`. Paie : aucun calcul touché.
Banc : `src/lib/__tests__/toast-ohne-doppel-1210.test.js`.
