# C7 / P100-11 — erreur de mot de passe en allemand (M2.nav37, 14.11 11:10Z)
**Verdict : C7 COUVERT AU 39, SANS CODE.** L'item sort du train 40. Défauts vus : 0.
Base : gel 39 @e0744362ca (branche m4/t40-auth-1114). Capture LOCALE seulement (build vite, monde PGlite, refus d'Auth SIMULÉ : la réponse de PUT /auth/v1/user est remplacée par un 422 ; rien vers staging ni prod). Piège v2, **tentatives sortantes : 0**.

## Ce qui a été rejoué (390 et 1440, clair et sombre : 16 captures dans captures/)
| écran | refus simulé | texte affiché |
|---|---|---|
| Disposition (master), dialogue « Passwort ändern » | weak_password (composition) | « Das Passwort muss Kleinbuchstaben, Großbuchstaben und Ziffern enthalten. » |
| idem | same_password | « Das neue Passwort muss sich vom alten unterscheiden. » |
| Mitarbeiter, Profil › Passwort ändern (toast) | weak_password | même texte allemand |
| idem | same_password | même texte allemand |
Mesures : 0 débordement horizontal, 0 appel REST en erreur ; 1 « erreur console » par écran = le 422 simulé lui-même (attendu).

## Preuves dans le code (gel e0744362ca)
- Dialogue Disposition : src/legacy/App.jsx:3606 `setErr(tt(fehlerKlartext(error)))`.
- Table unique : src/lib/fehlerKlartext.js:142 (phrase « at least one character of each »), :160-190 (le code d'abord : weak_password → passwortSchwach, same_password).
- Profil du MA : src/modules/ma-profil/ProfilMaquette.jsx:255 `toast(error.message …)`, mais tout toast passe par src/legacy/App.jsx:3688 `toastText` = `tt(fehlerKlartext(msg))` : la capture le prouve (texte allemand).
- Bancs du 39 : l-refus-3/p100-11-fehlercode-zuerst, u-app1-e-1111/passwort-429-sagt-warten, rechte/ba08-neues-passwort.
- kontenFehler.js, les 2 bancs qui appellent passwortFehlerText et fehlerKlartext.js : NON touchés (ordre M4).

## Correction d'un message précédent
J'avais écrit à CTRL (11:04Z) que le Profil du MA affichait le texte anglais brut. C'est FAUX : le toast est traduit par toastText. Retiré. App.jsx:21653 (`toast(error.message,"warn")`) est du code mort (MQ_PROFIL=true, App.jsx:654), à ignorer.

## Limites
Seuls weak_password et same_password sont rejoués. Les autres refus (429, session expirée, réseau) sont couverts par les bancs du 39 (liste ci-dessus), pas par ces captures. Ce que la moitié « 04-6 » (train 42) voulait de plus dans ProfilMaquette n'est pas prouvé par ces captures : à relire au moment du 42.
