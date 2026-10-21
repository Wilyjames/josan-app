# L'instrument des 80 contrôles — mode d'emploi pour S1, S2, S4, S5

Écrit par **S3**, la ligne des droits, parce que l'arbitrage du 21.10 (~13 h)
le lui demande : « les quatre autres lignes jouent leurs contrôles **avec son
Soll et son instrument**, chacune sous ses propres comptes ».

- **Le Soll** — ce que chaque profil doit pouvoir et ne pas pouvoir, avec
  `fichier:ligne` : `RUN/DROITS-ATTENDUS.md` (§ 3 pour les seize profils, § 6
  pour ce qui a déjà été relu sur le staging).
- **L'instrument** : `RUN/scripts/s3/mesure-droits.mjs`.
- **La consolidation** : `RUN/ist/profils-80.json`, tenue par S3. Elle ramasse
  automatiquement ce que vous poussez — vous n'avez rien à y écrire.

## En une ligne

```
node docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/scripts/s3/mesure-droits.mjs <role> --ligne <Sx>
```

Exemples : `… lohn --ligne S2`, `… fuhrpark --ligne S4`,
`… unterkunft --ligne S5`, `… verwaltung --ligne S1`.

Le relevé part dans `RUN/evidence/<Sx>-profils/<role>.json`, écrit **au fil de
la mesure** : une session coupée ne perd pas ce qu'elle a déjà vu. Il ne porte
`etat_du_releve: "COMPLET"` qu'à la fin — et **tant qu'il ne le porte pas,
aucun verdict n'en est tiré**, ni PASS ni écart.

Deux options utiles :

- `--plan-seulement` : affiche ce que la mesure VA jouer (écrans propres,
  adresses interdites) et sort, sans ouvrir de navigateur. À lancer d'abord.
- `--sortie <fichier>` : pour écrire ailleurs que le chemin par défaut.

## Ce que `--ligne` est, et ce qu'il n'est pas

`--ligne` est une **déclaration**, pas une permission : l'outil ne peut pas
savoir dans quelle session il tourne. Il s'en sert pour **refuser** un compte
qui n'est pas celui de la ligne déclarée, et il nomme alors la ligne qui le
tient. Son défaut est `S3`, de sorte qu'une invocation nue depuis la session
de S3 ne peut toucher que ses trois comptes.

**La règle des comptes reste la vôtre** : ne déclarez jamais une ligne qui
n'est pas la vôtre, même pour « juste voir ». Le refresh token Supabase tourne
à chaque chargement, et deux sessions sur un même compte se déconnectent
mutuellement.

`mitarbeiter` est refusé par l'outil : ce n'est pas un profil de Disposition,
il n'a pas de compte `p-rolle-*`, et ses cinq contrôles se jouent dans le
monde Mitarbeiter sous `p-sim5-m01..m05` (S1).

## Ce que la mesure fait, dans l'ordre

1. **Arrivée** — la maison se pose, le menu réellement servi est relevé et
   comparé à `DISPO_ALLOW[<role>]` (`src/lib/roles.js:198`). Une vue en trop
   ou en moins est un écart.
2. **Vos écrans** — chacun est ouvert, et l'on relève ce que le réseau a lu
   pour lui, **clé par clé, avec le nombre de lignes rendues**. C'est le
   nombre de lignes, pas le statut HTTP, qui sépare un refus d'une lecture :
   la RLS d'`app_state` rend `200` + zéro ligne à qui n'a pas le droit.
3. **Les adresses interdites** — chaque vue sensible absente de votre menu est
   demandée **par son URL**, jamais par un clic : un clic n'éprouve que
   l'affichage. L'app doit RABATTRE sur l'écran courant et le dire.
   Pour chaque tentative, on note aussi toute écriture réseau : « refusé » ne
   vaut que « refusé **sans mutation** ».

Les listes des étapes 2 et 3 sont **calculées** depuis `DISPO_ALLOW`, pas
recopiées : écrans de métier (hors socle commun aux quinze), au plus trois par
famille d'écrans, douze au maximum ; adresses sensibles absentes du menu,
vingt-quatre au maximum, les plus graves d'abord. `--plan-seulement` vous
montre le résultat pour votre profil.

## Trois pièges déjà payés — ne les repayez pas

1. **« Wird geladen » n'est pas un écran, et une barre d'adresse n'en est pas
   un non plus.** Deux adresses interdites ont paru « servies » parce que le
   `location.pathname` était resté : l'app n'avait pas fini de démarrer. Le
   verdict `INDECIS_MAISON_NON_POSEE` existe pour ça, et l'outil attend
   jusqu'à trois fois vingt secondes de plus avant de conclure. Si vous voyez
   ce verdict, rejouez l'adresse avec `scripts/s3/ecran-interdit.mjs <compte>
   <chemin> --ligne <Sx> --secondes 50` avant d'écrire quoi que ce soit.
2. **La trace d'un refus n'est pas une mutation.** `go()` écrit
   `zugriff_verweigert` au Verlauf à chaque navigation refusée (S83,
   04.09.2026). Les clés `state:eventlog*`, plus `state:sentinelle`,
   `state:notifv2`, `state:dokumente` et les RPC `glocke_*` /
   `plan_woche_lesen` sont le ménage de l'app : l'outil les écarte déjà.
   Tout ce qui n'est PAS dans cette liste est à nommer.
3. **La porte conclut trop tôt.** `scripts/sim5/porte.mjs#connecter` tient le
   premier écran lu pour définitif. Mesuré : `p-rolle-projektmanager` refusé
   deux fois sur deux à 12,4 s (`anmeldeformular`) alors que
   `POST /auth/v1/token` rendait 200 ; `p-rolle-einsatzleiter` refusé à 22-26 s
   (`kein_netz`) et ouvert à 56,8 s. `scripts/s3/porte-s3.mjs` redemande au
   juge patient (`sitzungAmSchirm`, 75 s) sur ces deux états et réessaie une
   fois. **Un vrai refus reste un refus** : le formulaire tient alors vraiment.

## Les preuves

Elles partent masquées : le staging porte 120 fiches réelles, et un
`innerText` d'écran en sort des noms. `scripts/s3/masquer.mjs` remplace toute
suite de mots en Capitale sauf les cinq du jeu, **à l'écriture** de chaque
fichier (consigne § 7). Le masque est volontairement large — il masque aussi
des groupes nominaux allemands, ce qui coûte un peu de lisibilité et ne coûte
aucun nom.

Ne mettez jamais dans une preuve : un en-tête, un jeton, le mot de passe de
campagne (sa longueur seule, à la rigueur).

## Ce que S3 attend de vous, et rien de plus

Poussez `RUN/ist/profile-<role>.json` sur **votre** branche, au format de ceux
de S3 (`ist/profile-kraftstoff.json` sert de modèle : deux colonnes `ecarts`
et `blancs`, et les cinq `employee_checks` du contrat avec leur `expected`
repris mot pour mot). S3 les ramasse dans `ist/profils-80.json` au prochain
passage de son générateur.

Si un contrôle ne peut pas se jouer, **nommez la cause exacte** et laissez-le
en `BLOCKED_ENV` : un blanc qu'on laisse derrière soi se lit plus tard comme
un vert.
