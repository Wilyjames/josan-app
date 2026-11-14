# Schalter `team:entwurf_je_person` — AUDIT2-1113 (fiche M1.a2-ma, remarque groupée ; OUI M1 13.11 08:10Z)

## Worum es geht
Team › fil Baustelle / privé (TeamFil) : le brouillon non envoyé est gardé dans le stockage de l'appareil sous
`team:entwurf:konv:<id>`, sans la personne. Sur un téléphone PARTAGÉ (deux MA du même fil l'un après l'autre),
la seconde personne retrouvait dans sa saisie le texte de la première.

## Schalter
- `app_config.read_from["team:entwurf_je_person"] = "an"` → EIN.
- fehlt / jeder andere Wert / Karte nicht lesbar → AUS (Standard, Prod) : **wie heute** (clé `konv:<id>`).
- Client : `src/modules/maTeamB1/entwurfPerson.js` (`entwurfPerson(michId)`, via `schalterAn`).
- TeamFil.jsx l.32 (import) et l.75 (la clé) : lignes remplacées, 181 lignes.

## Was EIN ändert
- La clé devient `konv:<id>:<michId>` : chacun son brouillon sur le même appareil.
- Au basculement, un brouillon en cours sous l'ancienne clé n'est plus relu (une fois) ; il reste dans le stockage local.
- Sans `michId` : clé d'avant.

## Was NICHT drin ist (ehrlich)
- Le brouillon de groupe (`gruppe:<id>`, maTeamB2/MaTeamUnterSchirm.jsx) a la même forme ; hors de mon périmètre
  d'audit (maTeamB2), non touché — signalé au RENDU.
- `dispo:<maId>` et `sakra:<meId>` portent déjà la personne.

## Banc
`src/modules/maTeamB1/__tests__/pr-ma-c-06-entwurf-reiterwechsel.test.js` ③ (épingle inversée : la clé + entwurfPerson).

## Basculer (A seul ; staging d'abord, puis prod)
`read_from["team:entwurf_je_person"] = "an"`. Retour : retirer la valeur.
