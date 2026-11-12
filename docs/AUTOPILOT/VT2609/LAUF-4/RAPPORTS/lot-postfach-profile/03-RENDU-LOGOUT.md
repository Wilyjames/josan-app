# LOGOUT : qui appelle `POST /auth/v1/logout` — mesuré, et réparable

Mission d2 du 25.10. Tête : `fonte-train13` (9092c96f), branche
`lot-postfach-profile`. Rien n'a été écrit au staging ; aucun compte nouveau.

## LE VERDICT, EN UNE LIGNE

**Ce n'est pas l'app qui déconnecte : c'est notre PORTE qui se connecte au
mauvais monde.** Le formulaire a deux onglets, « Mitarbeiter » est allumé
d'avance (AuthGate.jsx:337), et depuis le 14.10 cet onglet n'est plus
cosmétique — il LIE la session à son monde (Wortlaut 550). Un compte de
Disposition qui entre sous l'onglet « Mitarbeiter » se fait refuser son monde,
et le refus SORT la session. `vt2609-anmeldung.mjs` (écrit le 14.09) ne choisit
jamais d'onglet : il a un mois de retard sur la règle.

**Et c'est réparé d'un clic** : la même porte, le même compte, la même
machine, le même paquet, avec `[data-welt="disposition"]` cliqué avant la
frappe → `session ouverte pour p-rolle-lohn (barre latérale à l'écran après
26 s)`, **zéro logout, zéro 401, zéro `josan:sitzung-tot`**.

## ① LES CHEMINS QUI MÈNENT À `signOut` / `logout`, DANS LES SOURCES DE MA TÊTE

Recensement complet (hors bancs). Il n'y a **aucun** `fetch` direct vers
`/auth/v1/logout`, **aucun** intercepteur, **aucun** service worker qui
déconnecte : tout passe par `supabase.auth.signOut`.

| # | lieu | scope | déclencheur |
|---|---|---|---|
| A | `supabase.js:404` | `local` | la session est déclarée MORTE : un 401 d'une lecture, puis un `refreshSession()` **refusé** (4xx, ou motif portant « refresh token »/« session »). Un refus temporaire (5xx, réseau) ne ferme rien. Émet ensuite `josan:sitzung-tot`. |
| B | `AuthGate.jsx:939` (fonction `signOut`, l.857) | `local` | le départ VOULU : les boutons « Abmelden » (l.1120, l.1135), « Abbrechen » (l.1095) — **et le refus de monde** (`weltVerweigern`, l.528-531). |
| C | `AuthGate.jsx:1024` | `global` | fin d'un changement de mot de passe (lien d'invitation / réinitialisation). Décision de le propriétaire du 24.09 : cette sortie-là reste globale. |

**LE PIÈGE DE CETTE ENQUÊTE, et il faut le dire avant le reste :** un POST
`/auth/v1/logout` observé ne prouve PAS un départ global. `_signOut` de auth-js
appelle `admin.signOut(accessToken, scope)` **pour tout scope**, `local`
compris (`GoTrueClient.js:3373`, `GoTrueAdminApi.js:72` → `POST /logout?scope=…`).
Le scope se lit donc dans l'URL, et c'est lui qui départage A/B de C.

## ② CE QUE LA MESURE DIT — et elle renverse l'ordre que l'on supposait

Instrument : `oeil-logout-diagnose.mjs` (ici même, rejouable). Copie figée du
paquet EN LIGNE servie en local, garde réseau de M3 posée (aucune écriture ne
peut partir : 0 requête abandonnée, donc l'app n'en a tenté aucune), sonde
`fetch` qui ne lit **aucun corps** — la requête de jeton est même notée sans sa
query. Relevé complet : `LOGOUT-MESURE.json` (67 requêtes).

Passe 1, onglet laissé par défaut, compte `p-rolle-lohn` :

```
18,1 s  POST /auth/v1/token                  → 200     la connexion RÉUSSIT
18,6 s  GET  /rest/v1/profiles               → 200     le profil se lit
20-25 s 61 lectures app_state / app_config   → 200     l'app démarre, tout va bien
25,1 s  POST /auth/v1/logout?scope=local     → 204  ←  LE DÉPART
25,9 s  GET  app_state?key=state:brett       → 401  ┐
…       4 autres lectures en vol             → 401  ┘  CONSÉQUENCES, pas causes
```

Trois faits qui ferment la porte à l'hypothèse « 401 → session morte » (A) :

1. **le logout arrive AVANT le premier 401** (25,1 s contre 25,9 s) : les cinq
   401 sont les lectures déjà en vol qui retombent sans jeton ;
2. **aucun `POST /auth/v1/token?grant_type=refresh_token` n'est parti** — or le
   chemin A refuse de fermer sans avoir tenté le renouvellement UNE fois ;
3. le journal de la page est **muet** : aucune des trois phrases que A écrit.

`josan:sitzung-tot` est bien émis **une** fois, mais APRÈS : les 401 réveillent
A sur une session déjà partie, `refreshSession()` rend « Auth session missing »
sans toucher le réseau, et A va jusqu'au bout sans rien écrire au journal (la
branche 4xx ne journalise pas). C'est une conséquence, et elle a failli passer
pour la cause.

Reste donc **B**, et dans B le seul chemin que personne n'a cliqué : le refus
de monde. Ce que l'écran disait le confirmait déjà sans qu'on le lise —
« 👁 Dies… » en allemand, « 👁 This account is … » en anglais : le début de
`weltVerweigertText` (AuthGate.jsx:524-526), « Dieses Konto ist mit keiner
Mitarbeiter-Akte verknüpft. Bitte „Disposition“ wählen und erneut anmelden. »

Passe 2, **seule différence : un clic sur `[data-welt="disposition"]`** avant la
frappe (`LOGOUT-MESURE-disposition.json`) :

```
porte   : session ouverte pour p-rolle-lohn (barre latérale après 26 s)
logout  : aucun        401 : aucun        josan:sitzung-tot : 0
```

**Déclencheur mesuré : `weltVerweigern("keine_akte")` → `signOut` d'AuthGate
(B), parce que l'onglet « Mitarbeiter » était celui laissé en place.**

## ③ POURQUOI LA PORTE N'A RIEN VU — un second défaut d'instrument

`vt2609-anmeldung.mjs` lit le motif d'un refus dans `.jg-err, [role=alert]`.
Le texte du refus de monde est rendu par un `<div style={errStyle}>` nu
(AuthGate.jsx:1093 et 1203) : **ni classe `jg-err`, ni `role="alert"`**. La
porte voyait donc « le formulaire tient, sans message d'erreur » alors que
l'écran portait le motif en toutes lettres. Deux instruments en retard sur
l'app, pas un défaut d'application.

## ④ ENVIRONNEMENT OU PAQUET ? — le paquet seul

**Le paquet seul.** Trois raisons, dans l'ordre de ce qui est mesuré :

1. la décision ne lit rien de l'environnement : `weltDerSitzung`
   (AuthGate.jsx:535) ne prend que l'e-mail de la session, le monde mémorisé /
   choisi dans la page et le `role` du profil — aucune IP, aucun cookie,
   aucun en-tête ;
2. **même machine, même réseau, même compte, même paquet figé : un seul clic
   dans la page renverse le résultat.** Si l'environnement était en cause, le
   clic n'y changerait rien ;
3. la règle est datée dans le bundle (14.10, « URGENCE », Wortlaut 550) et la
   porte date du 14.09 : l'écart est un écart de versions, pas de lieu.

Corollaire pour la poseuse : **cela se reproduira à l'identique sur la machine
de le propriétaire**, en cloud comme hors cloud, tant que la porte ne choisit pas
d'onglet. Si elle mesure le contraire hors cloud, c'est que son profil Chrome
porte un monde MÉMORISÉ d'avant (`weltErinnert`, par e-mail) — la session y
naît déjà du bon côté, et c'est la seule divergence que le code autorise.

## CE QUE JE PROPOSE — et que je n'ai PAS posé (ce sont des fichiers d'autres lots)

1. `scripts/v10/oeil/vt2609-anmeldung.mjs` : choisir l'onglet avant de taper.
   Le monde se déduit du compte sans rien ajouter au coffre — `p-rolle-*` et
   `p-vt2609-*` (`konten.mjs`) disent déjà lequel. Un paramètre `welt`, et
   `MITARBEITER_KONTEN` pour trancher par défaut.
2. La même porte : lire aussi le motif HORS `.jg-err` (le `div` de l.1093/1203),
   pour qu'un refus ne se rende plus jamais comme « sans message d'erreur ».
3. Côté app, si le propriétaire le veut un jour : donner `role="alert"` à ce `div`.
   C'est une phrase qui annonce un échec à l'écran, et un lecteur d'écran ne
   l'annonce pas aujourd'hui. **Aucune urgence pour la mesure** : les deux
   premiers points suffisent, et ils ne touchent qu'un instrument.

Les quatre lignes de mesure bloquées repartent dès le point 1 posé ; d'ici là,
un lot peut déjà jouer son écran en cliquant l'onglet lui-même, comme ici.
