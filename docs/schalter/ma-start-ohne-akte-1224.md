# `ma:start_ohne_akte_1224` — ohne Akte nach der Anmeldung : lesen, was zu tun ist, und das Passwort ändern

**Clé** : `read_from["ma:start_ohne_akte_1224"]` = `"an"`. Livrée AUS. Client seul : aucune migration, aucun droit, aucune donnée de plus.
Lue par `src/legacy/App.jsx` (`maStartHilfe`) ; écran : `src/modules/ma-profil/StartOhneAkte.jsx`.

**Profil** : nur Mitarbeiter, deren Konto beim Anmelden keine Akte hat. Alle anderen sehen nichts Neues.

| AUS (défaut) | AN |
|---|---|
| « Kein Mitarbeiter-Datensatz », « Dieses Konto ist mit keinem Mitarbeiter verknüpft … », l'adresse du compte, « Abmelden » | « Deine Akte fehlt noch. », « Bitte melde dich im Büro. », le changement du mot de passe (10 caractères au moins), l'adresse du compte, « Abmelden » |

Une lecture tombée garde son propre texte (« Deine Daten konnten nicht geladen werden », « Erneut laden »). Un compte Disposition sans fiche et la démonstration gardent le texte d'avant.
Complète `ma:profil_ohne_akte_1223`, qui n'agit que sur la page Profil : sans fiche à la connexion, aucune page ne s'ouvre.
La règle du mot de passe est commune aux deux écrans : `src/modules/ma-profil/passwortNeu.js`.

**Rückweg** : `update public.app_config set value = value - 'ma:start_ohne_akte_1224' where key = 'read_from';` → le texte d'avant.

**Banc** : `src/modules/ma-profil/__tests__/start-ohne-akte-1224.test.jsx`.

## Valeurs par défaut
Aucune valeur à régler.

**Empfehlung: an**
