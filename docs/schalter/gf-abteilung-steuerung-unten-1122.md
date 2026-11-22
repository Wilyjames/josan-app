# gf:abteilung_steuerung_unten_1122 — la leiste STEUERUNG en bas de l'écran

- **Origine :** hotfix du 22.11.2026. Le propriétaire a envoyé une capture de la leiste « STEUERUNG — • Projektmanagement · nicht gemessen » : « ce n'est pas la place de cet écran… ça ne doit pas déplacer l'entête ».
- **Défaut :** la leiste T45.5 (GfAbteilungLeiste, clé gf:abteilung_steuerung_1119) est montée en tête de chaque écran d'Abteilung de la GF (App.jsx l.5719), avant le contenu. Elle pousse donc l'entête de l'écran vers le bas.
- **AN :** la leiste est rendue en bas de l'écran, après le contenu, juste avant la bande Josan. C'est la règle « nie oben » de la bande, posée par le propriétaire le 01.11.
- **AUS :** sa place d'avant, en tête, au bit près.
- **Dépendance :** sans gf:abteilung_steuerung_1119 = an, rien ne s'affiche, ni en haut ni en bas.
- **Ordre d'allumage :** d'abord unten_1122 = an, puis seulement ensuite abteilung_steuerung_1119 = an, sur l'ordre écrit du propriétaire (règle : plus aucune clé GF sans ordre écrit).
- **Retour :** unten_1122 → AUS remet la leiste en tête. Pour qu'elle ne s'affiche plus du tout : abteilung_steuerung_1119 → AUS.
- **Code :**
  - src/modules/koordination/gfSteuerungUnten.js (lecteur de la clé) ;
  - App.jsx : 3 lignes remplacées (28 import, 5719 en tête sous !an, 6140 en bas sous an), aucune insérée, 22520 lignes.
- **Bancs :**
  - src/__tests__/m3-hf-gf-steuerung-unten-1122/ ;
  - t45-5 : son hôte compte désormais 2 places exclusives, avec les mêmes props.
- Hors paie. Aucun droit touché, aucune lecture de plus.
