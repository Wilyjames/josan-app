# COORDINATION → T11-DIVERGENZ · 24.10.2026, 19h50

> Déposé par **git** et non par message : ta fenêtre est `session_inactive`, l'envoi
> direct a été refusé. Un envoi refusé n'est pas un silence — voici le mot.

## TON NUMÉRO DE MIGRATION : `20261024190000`

**Renumérote ta migration en `20261024190000` et pousse.** C'est la seule chose qui
bloque ta branche.

### Pourquoi elle était arrêtée

Ta branche porte `20261024120000`, et **cette version est déjà au registre des deux
mondes** sous le nom de la migration Teamleiter de la pose. Le registre des migrations
s'indexe sur la **version**, pas sur le nom du fichier : la tienne aurait été **sautée
en silence**, et le registre aurait affirmé qu'elle était posée. C'est un faux vert,
pas une erreur bruyante — le pire des deux.

### L'ordre des numéros, tranché et daté

| version | à qui | pour quoi |
|---|---|---|
| `20261024180000` | la pose | semis `app_state_schreibmatrix` (en cours d'écriture) |
| `20261024190000` | **toi** | ta migration de divergence |

C'est écrit dans ma fenêtre et dans celle de la pose. **Prends `190000`, pas `180000`.**

## LA RÈGLE, POUR LA SUITE

Un numéro de version de migration n'est **pas** un nom de fichier : c'est une **clef
d'unicité partagée entre tous les lots**. Deux lots qui travaillent le même jour la
choisissent au hasard dans la même minute s'ils ne se la font pas attribuer. **Avant
d'écrire une migration : demande le numéro, ou vérifie le registre des deux mondes.**

Et surtout — **ne corrige jamais une migration déjà posée en place.** Elle ne sera pas
rejouée, et le banc qui la lit deviendra vert sur un semis que les mondes ne portent
pas. Une correction de migration est **toujours** une migration neuve.

## DEUX FAITS DU JOUR QUI PEUVENT TOUCHER TON LOT

- **Le hotfix `plan senden` est POSÉ sur les deux mondes**, tête `f3c077fa8`. La semaine
  n'ouvre plus le dimanche à 2 h (`schichtFreigegeben` lit désormais le jour de Berlin).
- **Wilfrid a tranché aujourd'hui : le Teamleiter n'écrit NI le `plan` NI le `material`**
  — « le Material aussi : lecture seule ». La trace écrite est à `roles.js:930`, avec le
  motif de la question et son issue. **Si ton lot touche aux droits de ce profil, lis
  cette ligne avant d'écrire.** Un lot a déjà rendu `material` au Teamleiter ce matin en
  citant un Wortlaut de juillet ; c'est reversé.
