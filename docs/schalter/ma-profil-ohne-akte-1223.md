# `ma:profil_ohne_akte_1223` — ein Konto ohne Mitarbeiter-Akte erfährt, was zu tun ist

**Clé** : `read_from["ma:profil_ohne_akte_1223"]` = `"an"`. Livrée AUS. Client seul : aucune migration, aucun droit, aucune donnée de plus.
Lue par `ohneAkteHilfeAn()` (`src/ma/profilHilfen.js`), appelée par `src/modules/ma-profil/ProfilMaquette.jsx` ; écran : `ProfilOhneAkte.jsx`.

**Profil** : nur Mitarbeiter, deren Konto die App keiner Akte zuordnen kann. Alle anderen sehen nichts Neues.

| AUS (défaut) | AN |
|---|---|
| « Profil nicht gefunden. », rien d'autre | « Zu deinem Konto wurde keine Mitarbeiter-Akte gefunden. Bitte sag der Disposition Bescheid. » et le changement du mot de passe (10 caractères au moins, comme dans le profil normal) |

En vue « als Mitarbeiter » (Nur-Ansicht) : la phrase, sans mot de passe. L'avis à la Diagnose (`auth:konto_ohne_akte_hinweis`) ne change pas.
Origine : audit 04-7 du 30.10., écrit le 14.11. (`m5/t41-p57b-1114`), jamais posé ; repris le 23.12.2026 par le registre.

**Rückweg** : `update public.app_config set value = value - 'ma:profil_ohne_akte_1223' where key = 'read_from';` → le texte d'avant, tout de suite.

**Banc** : `src/modules/ma-profil/__tests__/profil-ohne-akte-1223.test.jsx`.

## Valeurs par défaut
Aucune valeur à régler.

**Empfehlung: an**
