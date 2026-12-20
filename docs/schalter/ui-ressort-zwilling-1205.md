# ui:ressort_zwilling_1205 — le ressort « Tagesberichte · Team » s'appelle « Digitaler Zwilling » (hotfix de la propriétaire, 05.12)

Clé client seule (pas dans ETAT-CIBLE, règle t12). Lue par `src/modules/tagesbericht/schalter.js` (`ressortZwillingAn()`).
AUS (absente, « aus », toute autre valeur, carte illisible) = l'écran d'hier à l'octet (banc `hotfix-zwilling-name-aus-1205`,
empreintes prises sur 9e6fed5808). Demande : M10 → M40, 05.12 09:31Z et 09:36Z point 1.

| Où | Sous la clé (`"an"`) | AUS |
|---|---|---|
| Bande du Ressort (zentrale de la vue `tagesberichte_team`) | titre « Digitaler Zwilling », phrase « Der Betrieb als lebendes Modell: Abläufe, Ziele, Vertretung, Lernen. » | « Tagesberichte · Team », phrase d'hier |
| Ligne de titre de l'écran (repli sans la bande) | « Digitaler Zwilling » | « Tagesberichte · Team » |
| Menu latéral (groupe TAGESBERICHT) | entrée « Digitaler Zwilling » (même vue, même place) | « Tagesberichte Team » |
| Onglets et Bereiche (une rangée) | Übersicht · Kalender · Berichte · Offene Berichte · Abläufe · Aufträge · Vertretung · Ziele · Lernen · Einstellungen | l'ordre et les noms d'hier |
| Sous-titre du Bereich Einstellungen | « Funktionen, Aufgaben und Zuordnungen. » | celui d'hier |
| GF-Cockpit, onglet Berichte (renvoi) | « … stehen unter „Digitaler Zwilling“ » / « Zu „Digitaler Zwilling“ » | « Tagesberichte Team » |

Ce qui ne change pas : la vue `tagesberichte_team`, les keys des onglets (cockpit, kalender, lesen, stand, ablauf, auftraege,
vertretung, ziele, vorschlaege, stamm), les segments d'URL (`segs`), les icônes, la condition de chaque onglet sous clé
(Stand, Abläufe, Aufträge, Vertretung, Ziele, Lernen), les droits, le serveur. « Mein Tagesbericht » garde son nom.
Aucun intouchable touché (App.jsx, styles.js, roles.js, AuthGate.jsx, CSS commun : non).

**Allumer** (après la pose, avec l'accord de la propriétaire).
`update public.app_config set value = value || '{"ui:ressort_zwilling_1205":"an"}'::jsonb where key = 'read_from';`
**Zurück.** `update public.app_config set value = value - 'ui:ressort_zwilling_1205' where key = 'read_from';`

**Bancs.** `src/modules/tagesbericht/__tests__/hotfix-zwilling-name-aus-1205.test.jsx` (AUS, 18) ;
`src/modules/tagesbericht/__tests__/hotfix-zwilling-name-an-1205.test.jsx` (AN, 9) ;
`src/__tests__/m10-hotfix-zwilling-1205/zwilling-name-browser.test.js` (Chromium, 10 : 390/1280, clair/sombre, AUS/AN, repli).
