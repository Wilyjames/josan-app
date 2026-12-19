# ui:zwilling_menue_oben_1206 — « Digitaler Zwilling », « Mein digitaler Zwilling », « Mein Tagesbericht » en haut du menu (hotfix de la propriétaire, 06.12)

Clé client seule (pas dans ETAT-CIBLE). Lue par `src/lib/zwillingMenueOben1206.js` (`zwillingMenueObenAn()`), appelée par
`tagesberichtNav` (`src/modules/tagesbericht/schalter.js`) et `gruppenOrdnen` (`src/lib/menue.js`). Livrée **AUS**.
Demande : propriétaire, 06.12 ~15:50Z (tiroir du menu Büro, « Nach Nutzung ordnen » coché) → M3 → M40-W3.

| | Sous la clé (`"an"`) | AUS (absente, « aus », toute autre valeur, carte illisible) |
|---|---|---|
| Place du groupe TAGESBERICHT | **premier** groupe du menu, barre latérale (1280) et tiroir du téléphone (390) | juste avant « Mein Konto » |
| Ordre dans le groupe | Digitaler Zwilling (vue `tagesberichte_team`) · Mein digitaler Zwilling · Mein Tagesbericht · Tagesbericht · Stand | Mein Tagesbericht · Mein digitaler Zwilling · Team · Stand |
| « Nach Nutzung ordnen » coché | le groupe reste en tête ; les autres groupes suivent le tri d'hier | le tri d'hier |
| Repeinte (`tagesberichtSchalterStand`) | + 64 | la valeur d'hier |
| Barre du bas du téléphone (`mobbarAnsichten`, « Schnellzugriff ») | **inchangée** : elle lit le menu d'hier (propriété non énumérable posée par `gruppenOrdnen`) — décision M3 06.12, option (a) | celle d'hier |

Ce qui ne change pas : chaque entrée n'apparaît que si elle apparaît aujourd'hui (mêmes clés `tagesbericht:*`,
`zwilling:mein_zwilling_1205`, mêmes droits, même `allow`), mêmes vues, mêmes libellés (« Digitaler Zwilling » seulement
sous `ui:ressort_zwilling_1205`, sinon « Tagesberichte Team »), mêmes segments d'URL, la barre du bas du téléphone (même choix d'entrées, clé AN = clé AUS, banc de paires).
Aucun intouchable touché (App.jsx, styles.js, roles.js, AuthGate.jsx, CSS commune, lohn.js : non).

**Allumer** (avec l'accord de la propriétaire).
`update public.app_config set value = value || '{"ui:zwilling_menue_oben_1206":"an"}'::jsonb where key = 'read_from';`
**Contrôle.** Menu Büro : le groupe TAGESBERICHT est le premier, « Digitaler Zwilling » en tête (Leitung) ; cocher/décocher
« Nach Nutzung ordnen » ne le déplace pas ; au téléphone, tiroir ouvert, même chose.
**Zurück.** `update public.app_config set value = value - 'ui:zwilling_menue_oben_1206' where key = 'read_from';`

**Banc.** `src/__tests__/m40w3-menu-zwilling-oben-1206/menu-zwilling-oben.test.js` (paires AUS, ordre AN, avec et sans
« Nach Nutzung ordnen », Leitung et Büro sans Leitung ; paires MOBBAR AN = AUS avec et sans usage mesuré).

**Profil** : Sichtbar für: Büro-Profile (Disposition) — keine Profil-Garde zwischen der Dispo-Hülle und der Lesung, unabhängig von der Ansicht; die Mitarbeiter-App ist nicht betroffen. Beleg: `src/legacy/App.jsx:3284` (`screen==="dispo"`), `src/legacy/App.jsx:4227` (`gruppenOrdnen`).
