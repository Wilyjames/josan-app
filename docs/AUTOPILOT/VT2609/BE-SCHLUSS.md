# La séquence finale du bloc BE

État du 24.09.2026, écrit sur la tête `11d74544`. Le conducteur est `scripts/v10/kampagne/be-schluss.mjs`, le plan est `docs/AUTOPILOT/VT2609/BE-SCHLUSS.json` (plus les fragments de `BE-SCHLUSS.d/`), le banc est `src/__tests__/v10.be-schluss.test.js`.

## Pourquoi cette séquence existe

Ordre de Wilfrid du 24.09 à 04 h 30 : « fais tout pour avoir 100 % de Seitenabdeckung », c'est à dire 469 PASS sur 469 à l'écran Diagnose › SEITEN-ABDECKUNG, sans FAIL ni BLOCKED.

Une vingtaine de fonctions ne se prouvent qu'en détruisant le monde de la campagne VT2609 : restaurer une sauvegarde, en annuler la restauration, rouvrir septembre, libérer le stockage des LN, remettre les tableaux à zéro, vider le Verlauf, basculer la Sperrregel de toute la maison, poser le modèle officiel de demande de congé. Le 23.09, Wilfrid a levé l'ordre du 13.09 (« ne pas effacer les données de test ») pour une seule séquence, jouée à la toute fin et sur le staging seulement (josan-app-staging.josan-cockpit.workers.dev), jamais sur la production :

**photo A, puis les gestes irréversibles ou destructeurs, puis la restauration de A.**

Les branches armées des lots existent et sont commitées. Le conducteur est celui qui les joue dans le bon ordre, une par une, relit chaque verdict, et ne quitte jamais la fenêtre sans avoir tenté le retour.

## Ce que fait le conducteur

1. Il lit le squelette `BE-SCHLUSS.json` et les fragments `BE-SCHLUSS.d/*.json`, les fusionne par règle et les valide. La validation est la même fonction (`planPruefen`) que celle du banc : une ancre inconnue, une étape hors de sa place, une variable interdite, un hôte qui n'est pas le staging, et rien ne se joue.
2. `--liste` imprime chaque étape avec ses variables et l'empreinte du plan. Jouer exige `--ja-ich-will <empreinte>` : on ne joue que le plan qu'on a lu. Un fragment arrivé entre la liste et le lancement change l'empreinte, et le conducteur refuse.
3. Il refuse de tourner si un autre jeu d'écran vit sur la machine (`be-treiben.mjs`, `be-lauf.mjs`, `schirm.mjs`, `spielen.mjs`, `kampagne/tag.mjs`, un autre `be-schluss.mjs`), si les processus ne se lisent pas (la liste doit contenir le conducteur lui même, témoin positif), si `JOSAN_V10_URL` nomme un autre hôte que le staging, ou si le build servi n'est pas celui de `BE-BUILD.txt`.
4. Il joue chaque étape par un `be-lauf` séparé : `--profil X --anker Y --register-nur PASS,FAIL --ausgabe docs/AUTOPILOT/local/schluss/<n>-<profil>-<ancre>.json`, avec `--spieler`, `--tag` ou `--uhr` quand l'étape les nomme. L'environnement de l'enfant ne porte que les variables de cette étape : toute variable `JOSAN_BE_*` héritée du shell est retirée (sauf `JOSAN_BE_BACKUP_ORDNER`, qui doit valoir la même chose à chaque étape), ainsi que `JOSAN_V10_SCHLUSSSEQUENZ`, et l'hôte est forcé au staging. Un armement oublié dans la console n'arme donc jamais l'étape d'à côté.
5. Après chaque étape, il relit la ligne entière écrite par `--ausgabe` (le `lu` compris). Une ligne plus vieille que le lancement n'est pas le verdict de ce lancement. Un PASS dépend de la relecture faite par la recette, jamais d'un code de sortie.
6. Il tient un journal `docs/AUTOPILOT/VT2609/BE-BEFUNDE/schluss-<date>.jsonl` (étape, commande, statut, grund, durée), où les variables du pupitre sont masquées, et l'état partagé de la séquence dans `SEQUENZ-STAND.json` de `_master-gemeinsam.mjs`, sous la clé `schluss` (empreinte et chemin de la photo A, fenêtre touchée ou non, maison rendue ou non).

## Les trois règles

**A. Pas de photo A, pas de séquence.** La photo n'ouvre la fenêtre que si trois témoins disent oui : la ligne (PASS, `lu.photo_a.sequenz_bereit === true`, fichier d'état écrit), le fichier d'état (même empreinte, même fichier, `bereit`, staging) et `photoAusStand({ fuerZerstoerung: true })` (empreinte recalculée sur le disque, photo de moins de douze heures). Sinon arrêt, code 4, rien n'a été touché.

**B. Un FAIL arrête la fenêtre, jamais le retour.** Un FAIL, un verdict absent ou une coupure dans la fenêtre arrête la fenêtre (code 4), sauf `--weiter`. Mais dès qu'une étape qui écrit a été lancée après la photo A, le conducteur ne sort jamais sans avoir tenté la restauration : elle se joue après un FAIL, après une coupure, après un autre jeu d'écran apparu en route, et le journal le dit. Un BLOCKED ne coupe pas la fenêtre : le geste n'a pas eu lieu, ou il attend son second temps.

**C. Deux restaurations, puis le retour.** Le premier passage de `master-backup-restaurer` rend A. Le second fait naître un point de retour ↩ qui ramène à une maison déjà rendue à A, de sorte que `master-backup-rueckgaengig` se prouve sans ramener la maison détruite. Si le premier passage n'a pas rendu PASS, le second en est la reprise et le retour n'est pas joué. Si le retour ne rend pas PASS, une restauration de A de plus répare avant toute relecture. Si aucune ne rend PASS : ALARME, code 5, et la marche à suivre à la main. Avant de restaurer, le conducteur vérifie que la photo du fichier d'état est encore la photo A de cette séquence ; sinon ALARME sans cliquer.

## L'ordre complet

Dix sept étapes dans le squelette du 24.09, numérotées comme `--liste` les imprime tant qu'aucun fragment n'est arrivé. Les places des fragments sont dites entre les étapes.

La fenêtre, entre la photo et la restauration :

1. `master-backup-herunterladen`, la photo A (aucune variable).
2. `master-sperrregel`, `JOSAN_BE_SPERRREGEL=1` : aller et retour de la Sperrregel, écrit dans le magasin.
3. `verwaltung-sperrregel`, `JOSAN_V10_SCHLUSSSEQUENZ=spielen` : la même bascule sous le compte verwaltung, verdict en un temps.
4. `verwaltung-urlaub-vorlage`, `JOSAN_V10_SCHLUSSSEQUENZ=spielen` : premier temps, verdict attendu BLOCKED « en attente de la restauration » (PASS d'emblée si la porte `urlaubVorlageEntfernen` de `11d74544` est en ligne).

*Place des gestes des fragments qui n'écrivent que dans le magasin, lot par lot.*

5. `master-einladen`, `JOSAN_BE_EINLADEN=1`, plus `JOSAN_BE_EINLADEN_EMAIL` (obligatoire) et `JOSAN_BE_EINLADEN_ROLLE` (au choix) posés par le pupitre dans son propre environnement : il écrit au dehors (un compte dans l'Auth, un e-mail). Sans adresse, l'étape est sautée et le journal le dit.

*Place des gestes des fragments qui écrivent au dehors.*

6. `master-journal-leeren`, `JOSAN_BE_JOURNAL_LEEREN=1` (rang 10, dernier des gestes) : le journal technique du navigateur, recopié dans `lu` avant d'être vidé ; sauté s'il est déjà PASS.
7. `master-mois-reouvrir`, `JOSAN_BE_MONAT_OEFFNEN_SEPT=1` : rouvre 2026-09 et lui seul.
8. `master-backup-mois-reouvert`, `JOSAN_BE_MONAT_RUECKGAENGIG=1` : rend septembre clos par son point de retour ↶ (restauration complète, sans cap de durée).
9. `master-speicher-freigeben`, `JOSAN_BE_SPEICHER_FREIGEBEN=1`.
10. `master-baustellen-waisen`, `JOSAN_BE_BAUSTELLEN_WAISEN=1` : sauté s'il est déjà PASS ; avant la remise à zéro, qui viderait ce qu'il balaie.
11. `master-dashboards-zuruecksetzen`, `JOSAN_BE_DASHBOARDS_RESET=1`.
12. `master-protokolle-leeren`, `JOSAN_BE_PROTOKOLLE_LEEREN=1` : le Verlauf, en dernier des destructeurs parce qu'il porte la preuve des autres.

La restauration, toujours jouée dès que la fenêtre a écrit :

13. `master-backup-restaurer`, `JOSAN_BE_BACKUP_WIEDERHERSTELLEN=1`, premier passage.
14. `master-backup-restaurer`, second passage (ou reprise du premier).
15. `master-backup-rueckgaengig`, `JOSAN_BE_WIEDERHERSTELLUNG_RUECKGAENGIG=1`.

Les relectures, seulement si la maison est rendue :

16. `verwaltung-urlaub-vorlage`, `JOSAN_V10_SCHLUSSSEQUENZ=nachlesen` : second temps ; ne se joue que si le premier temps a été joué dans le même lauf.

*Place des seconds temps des fragments, dans l'ordre de leur premier temps.*

17. `master-lupe-datei`, contrôle final en lecture seule : la Datei-Integrität après la restauration.

Jamais dans cette fenêtre : `master-werksreset` (la sortie d'usine vide aussi ce que la photo ne rend pas, et rouvrirait septembre) et `master-backfill-tables` (il supprime des lignes serveur que la photo du magasin ne porte pas). Ni `JOSAN_BE_V2ROLLEN`, qui change les droits serveur des comptes.

Pourquoi cet ordre. Les gestes des autres profils ont besoin du monde entier : ils passent avant les destructeurs. Parmi eux, ceux qui n'écrivent que dans le magasin passent d'abord, parce qu'une fenêtre arrêtée sur un FAIL n'aura pas encore produit l'irréversible. La réouverture de septembre exige que le panneau rende les chiffres de la photo A : elle passe avant la remise à zéro des tableaux. Le Verlauf passe en dernier, juste avant la restauration qui le rend.

## Lancer

```
node scripts/v10/kampagne/be-schluss.mjs --liste
node scripts/v10/kampagne/be-schluss.mjs --ja-ich-will <empreinte>
```

Options : `--weiter` (un FAIL ne coupe pas la fenêtre), `--nur-restauration` (rejoue seulement la restauration, quand `SEQUENZ-STAND.json` dit une fenêtre touchée et une maison non rendue, par exemple après un conducteur tué), `--nur-nachlesen` (rejoue seulement les relectures, quand la maison est dite rendue). Une séquence complète refuse de partir tant qu'une séquence précédente a écrit sans être rendue : elle prendrait une nouvelle photo, celle de la maison détruite, et elle deviendrait le filet.

Avant de lancer : le poste doit être libre (aucun tour `be-treiben`, aucun autre `be-lauf`), `BE-BUILD.txt` doit nommer le build que le staging sert, la session du profil master doit être vivante (le test `be-lauf --profil master --anker master-lupe-datei` seul l'établit). Lancer depuis l'arbre principal `C:\Users\wilfr\josan-app` : `spielen.mjs` y lit les recettes. Si Chrome et le lanceur ne voient pas le même `%TEMP%` (paquet MSIX), poser `JOSAN_BE_BACKUP_ORDNER=C:\Users\wilfr\JosanV10\be-backup` dans le shell : le conducteur la transmet à chaque étape.

Codes de sortie : 0 séquence complète et tout PASS (un premier temps rendu BLOCKED compte quand son second temps est PASS) ; 1 séquence complète et maison rendue, mais tout n'est pas PASS ; 2 plan invalide ou empreinte absente ou périmée ; 3 refus avant d'agir ; 4 arrêt sur un FAIL (maison rendue si la fenêtre avait écrit) ; 5 ALARME, la maison n'est peut-être pas rendue.

En cas d'ALARME, à la main sur le staging, sous le compte master : Diagnose › DATENSICHERUNG & WIEDERHERSTELLUNG › « ♻ Aus Datei wiederherstellen », le fichier de la photo A que nomme `SEQUENZ-STAND.json` (clé `schluss.photo_datei`, empreinte `schluss.photo_sha`), mot WIEDERHERSTELLEN. Ne jamais fermer un navigateur qui restaure encore : une page tuée en chemin laisse une maison à moitié rendue, sans bandeau.

## Les fragments des autres agents

Les agents qui ajoutent des ancres armées par `JOSAN_V10_SCHLUSSSEQUENZ=spielen` (gf, lohn, statistiker, kraftstoff, lnb, teamleiter, einsatzleiter, mitarbeiter, material) n'écrivent pas `BE-SCHLUSS.json`. Chacun dépose un fichier `docs/AUTOPILOT/VT2609/BE-SCHLUSS.d/<profil>.json`, de la forme `{ "schritte": [ ... ] }` (un tableau nu est accepté). Le conducteur les lit dans l'ordre des noms de fichier et les range par règle ; aucun conflit d'écriture entre agents.

Une étape de fragment porte :

`profil` et `anker`, ceux de `BE-PLAN.json`. `env`, les variables de cette étape seulement, au motif `JOSAN_BE_*` ou `JOSAN_V10_*` ; un geste de la fenêtre arme quelque chose (`JOSAN_V10_SCHLUSSSEQUENZ=spielen` ou une `JOSAN_BE_*` à `"1"`), et le banc vérifie que le lot de l'ancre lit bien chaque variable nommée. `warum`, une phrase au moins. `schreibt`, une liste dont chaque élément commence par `magasin`, `hors-magasin`, `rien`, ou une clé `state:`, `file:`, `plan:`, `app:` ; c'est elle qui range le geste avant ou après ceux qui écrivent au dehors. `vor` vaut `restauration` pour un geste de la fenêtre et `nachlesen` pour un second temps d'après la restauration.

Facultatifs : `pupitre` et `pupitre_optional` (noms de variables que le pupitre pose dans son propre environnement, jamais écrites dans le dépôt ; sans elles, l'étape est sautée), `spieler`, `tag`, `uhr`, `cap_min` (en minutes, 0 pour aucun cap), `rang` (dans la fenêtre, un rang plus grand passe plus tard, pour un geste qui doit venir après les autres), `nur_offen` (sautée si le dernier verdict du registre est déjà PASS). Le champ `rolle` est réservé au squelette : un fragment ne peut apporter ni photo, ni destructeur, ni restauration, ni contrôle.

Un geste en deux temps se déclare par deux étapes : la même ancre avec `JOSAN_V10_SCHLUSSSEQUENZ=spielen` et `vor: "restauration"`, puis avec `JOSAN_V10_SCHLUSSSEQUENZ=nachlesen` et `vor: "nachlesen"`. Le second temps est sauté si le premier n'a pas été joué dans le même lauf, et le conducteur retire en début de séquence les carnets `scripts/v10/tmp/schluss-<ancre>.json` d'une séquence précédente.

Exemple :

```json
{
 "schritte": [
  { "profil": "lohn", "anker": "lohn-…", "env": { "JOSAN_V10_SCHLUSSSEQUENZ": "spielen" }, "vor": "restauration",
    "warum": "…", "schreibt": ["magasin: state:lohn (…)"] },
  { "profil": "lohn", "anker": "lohn-…", "env": { "JOSAN_V10_SCHLUSSSEQUENZ": "nachlesen" }, "vor": "nachlesen",
    "warum": "…", "schreibt": ["rien"] }
 ]
}
```

Refusés par la validation : `master-werksreset`, `master-backfill-tables`, les variables `JOSAN_V10_URL`, `JOSAN_BE_WERKSRESET`, `JOSAN_BE_BACKFILL`, `JOSAN_BE_V2ROLLEN`, `JOSAN_BE_MONAT_SCHLIESSEN`, `JOSAN_BE_DEMO_AUS` et celles qui relâcheraient une garde des lots master (`JOSAN_BE_BACKUP_DATEI`, `JOSAN_BE_BACKUP_ORDNER`, `JOSAN_BE_SICHERUNG_MAX_STUNDEN`, `JOSAN_BE_SEPT_GESCHLOSSEN_AM`), toute variable `*_EMAIL` écrite dans le plan, toute adresse qui n'est pas le staging, un `schreibt` qui ne se classe pas, un second temps sans premier temps, un doublon.

## Ce que le banc tient

`src/__tests__/v10.be-schluss.test.js` : le plan se lit, fragments compris, et chaque ancre existe dans `BE-PLAN.json` sous son profil ; le squelette est déjà dans l'ordre de jeu ; les étapes du master viennent dans l'ordre imposé, dans l'ordre joué comme dans l'ordre écrit ; tout ce qui arme ou détruit est entre la photo et la restauration ; rien ne cite la production, et le conducteur, `be-treiben.mjs` et `_master-gemeinsam.mjs` nomment le même staging ; jamais la sortie d'usine ni le backfill ; chaque variable posée est lue par le lot de l'ancre ; la fusion range un fragment et refuse ce qui sort de la règle ; et le déroulé, effets simulés : pas de photo A pas de séquence, un FAIL arrête la fenêtre mais la restauration se joue, les trois issues de la restauration, l'alarme, un autre jeu d'écran avant et après le premier geste, le build qui change, une variable du pupitre absente.

## Ce qui reste après la séquence

La restauration rend le magasin de la photo A. Elle ne rend pas ce qui vit ailleurs, et ces restes sont attendus :

1. **L'audit des remises à zéro.** `state:admin_reset_audit` n'est pas dans la photo (`BACKUP_KEYS`) : les entrées de `master-dashboards-zuruecksetzen` et de `master-protokolle-leeren` restent au « Protokoll der Zurücksetzungen ». C'est voulu par l'application : cet audit n'est jamais effacé.
2. **Le journal du navigateur.** Le journal technique du profil master est vidé par `master-journal-leeren` (recopié dans `lu` avant) et aucune restauration ne le rend ; ce que le navigateur capte pendant la séquence y reste.
3. **Les cloches.** Celles que la fenêtre pose partent avec la restauration (`state:notifv2` est dans la photo). Celles que les restaurations et le retour sonnent à la chefin après avoir écrit restent.
4. **La marque de divergence.** La photo téléchargée ne porte pas de référence de tables (`tabellenSicherungId` n'est posé que par la remise à zéro) : chaque restauration depuis le fichier pose une marque « wiederherstellung » ouverte (`divergenz_setzen`, le magasin revenu à l'instant de la photo, les tables restées à l'instant d'après), et aucun écran ne la montre (`divergenz_offen()` n'est appelée par personne).
5. Les lignes des restaurations et du retour au Verlauf, les points de retour automatiques (↩, ↶, remise à zéro) sur la carte de la Datensicherung, et, si l'étape a été jouée, le compte invité dans l'Auth et l'e-mail parti.
6. **La photo A elle-même**, dans le dossier de dépôt : elle porte la paie et les dossiers du personnel. Le conducteur ne l'efface pas (elle est le seul filet en cas d'alarme) : la détruire à la main une fois la séquence relue.
