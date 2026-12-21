# zwilling:mein_zwilling_ma_1205 — « Mein digitaler Zwilling » dans l'app Mitarbeiter (K2, option A de M3, 05.12)

Clé client seule (pas dans ETAT-CIBLE, règle t12), livrée AUS. Lue par `src/modules/maHeute/components/MeinZwillingPlatz.jsx`
(`meinZwillingMaAn()`), effective seulement avec `tagesbericht:modul` ET `zwilling:mein_zwilling_1205` (lot de R17, en prod
depuis le train24). Demande : M10 → M40 05.12 09:37Z/09:38Z (« pour chaque profil »), mission K2 (M3 12:27Z, 13:06Z),
option A et texte validés par M3 (14:35Z), feu vert M3 (16:50Z).

## Pourquoi une carte sans lecture
Aujourd'hui un Mitarbeiter n'a **jamais** de fonction : `tagesbericht_stamm_schreiben` refuse toute Zuordnung d'un profil qui
n'est pas un compte Büro (« Zuordnung: nur ein Büro-Konto », 22023), et toute RPC `tagesbericht_*` refuse un Mitarbeiter par
42501 (`tagesbericht_konto`, Audit H — `tagesbericht_mein_zwilling_lesen` comprise). La carte dit donc la vérité **sans
appeler la RPC**, sans geste, sans aucun droit neuf. Le Zwilling MA « étendu » (demandes, échéances, à faire) est reporté
par la propriétaire (DECISIONS-M40, 05.12 14:50Z) : hors de ce lot.

| Où | Sous la clé (`"an"`) | AUS |
|---|---|---|
| Heute de l'app MA (`ma-design/MaHeute.jsx`, case `zu`, après « Zur Unterschrift », téléphone et bureau) | carte « Mein digitaler Zwilling » · « keine Funktion » · « Funktionen, Abläufe und Vertretungen werden im Büro geführt. » / « Dir ist keine Funktion zugeordnet. » | rien (Heute de la prod au caractère près) |
| Repli « ma.heute=alt » (`smart/components/LageMitarbeiter.jsx`, après « Für dich ») | la même carte | rien |
| Vue empruntée (viewAs d'un Dispo, `nurLesen`) | rien | rien |

Ce qui ne change pas : le serveur (aucune migration), les droits, l'écran Büro de R17, App.jsx et les fichiers communs
(styles.js, roles.js, AuthGate.jsx, CSS commun : non touchés). Aucun morceau neuf au build (import statique).

**Allumer** (après la pose, GO M3 et accord de la propriétaire).
`update public.app_config set value = value || '{"zwilling:mein_zwilling_ma_1205":"an"}'::jsonb where key = 'read_from';`
**Zurück.** `update public.app_config set value = value - 'zwilling:mein_zwilling_ma_1205' where key = 'read_from';`

**Bancs.** `src/__tests__/k2-mein-zwilling-ma-1205/mein-zwilling-ma.test.jsx` (AUS au caractère près sous la carte prod 1377
e4dcc23de24f, AN, aucune lecture, montage) ; `…/rechte-ma-pglite.test.js` (droits : ce que le serveur rend à chaque rôle) ;
`…/mein-zwilling-ma-browser.test.js` (Chromium : 390/1280, clair/sombre, 3 moments de Heute, AUS/AN, repli).

**Profil** : Sichtbar für: nur Mitarbeiter — in der Mitarbeiter-App; Büro-Profile sehen es nur in der geliehenen Ansicht „als Mitarbeiter“ (Nur-Ansicht). Beleg: `src/legacy/App.jsx:3292` (`screen==="ma"`), `src/legacy/App.jsx:3275` (`viewAsMa`), `src/legacy/App.jsx:19961` (`LageMitarbeiter`).
