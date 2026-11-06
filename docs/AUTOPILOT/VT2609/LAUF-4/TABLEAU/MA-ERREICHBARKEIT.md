# Lot ma-erreichbarkeit (LAUF 4) — joindre chaque Mitarbeiter, et lui faire confirmer facilement

Base : `d61b5c158` (prod). Branche : `coord/ma-erreichbarkeit` (avance rapide seulement).
Coordination : `session_01UVC4SriU6tuHvoUfahvcHa`.

## Les défauts, chacun banc ROUGE → correction → banc VERT → mutant tué

| | défaut (mesure prod 06.11) | correction | banc (avant → après) | mutant |
|---|---|---|---|---|
| D1 | 6/29 MA avec des Schichten posées après « Plan senden », rien ne le signale | `nichtGesendeteSchichten` (planSenden.js) ; « 📨 nicht gesendet » sur la cellule du Kasten ET la carte de la grille ; bouton « An nicht Gesendete senden (n) » | `d1-nicht-gesendet` 4✗/9 → 9/9 | 1✗ |
| D2 | échec de `state:wa` après la Mitteilung muet | verdict lu ; toast d'erreur « Versand unvollständig » ; marque `versandUnvollstaendig` + puce rouge | `d2-wa-schreiben-fehlt` 2✗/3 → 3/3 | 1✗ |
| D3 | MaPlan filtre par le nom seul | `istMeineSchicht` (lib/meineSchicht.js) : maId d'abord ; garde du magasin reconnaît le maId de la session | `d3-ma-schicht-nach-maid` 4✗/8 → 8/8 | 2✗ |
| D4 | rappel sur `zuweisungen` (0 ligne) | migration `20261106120600` : `bestaetigung_erinnern` (state:wa + conf2 + tables du plan), 5e bloc de `ma_fristen_glocken` (cron 23 6 * * *), paliers 24 h / +12 h, jamais 21–07 h | `d4-…-pglite` 9✗/10 → 11/11 ; tour 2 9✗/13 → 13/13 (après les 6 migrations droits-fuites) | 11✗ |
| D5 | 5/81 comptes MA abonnés ; l'invite (03.11) n'est que sur « Heute », la MA ouvre sur « Plan » ; « Später » = 14 j | invite montée dans MaPlan ; au plus une fois par jour (jour de Berlin) | `d5-push-einladung` 4✗/5 → 5/5 | 2✗ |
| D6 | refus du geste Bestätigen en toast seul | crochet `ablehnung` du moteur de commandes aux étapes rechte, pruefen et schreiben ; Verlauf `bestaetigung_verweigert`, charge utile = code de motif, étape, semaine ; l'acteur reste celui du journal d'audit (décision coordination, tour 2) | `d6-…-journal` 3✗/3 → 3/3 ; tour 2 2✗/5 → 5/5 | 2✗ + 1✗ |

## À poser par la coordination
- La migration `20261106120600_lauf4_bestaetigung_erinnerung.sql` (pas de SQL posé ici).
- Deux bancs E6 mis à jour : la liste des blocs de `ma_fristen_glocken` gagne `bestaetigung`.

## État
- 06.11 · RENDU — chaîne au point fixe (kontrollen 1 passage après ERZEUGEN), portes 0/0, ERZEUGEN gate-sweep 40/40, banc du train + lot 26 fichiers / 315 essais à 0. App.jsx : 22520 lignes, remplacements purs (12+/12−). Artefacts fabriqués NON posés.
- 06.11 · RENDU 2 (demande de la coordination) — migration renumérotée 20261106120600 ; coord/droits-fuites @ db8795799 FUSIONNÉE (et non rebasée : push en avance rapide seulement). D4 joué après les 6 migrations droits-fuites (SECURITY DEFINER, lit toujours wa/conf2/conf) ; quelle_unlesbar journalisé (event_log) et compté (7 jours). Gate-sweep 40/40, kontrollen point fixe (2 passages), portes 0/0, banc train + lot + droits-fuites 31 fichiers / 392 essais à 0, App.jsx 22520. 7 mutants tués.
- 06.11 · RENDU 3 (tour 2, relecture B) — D4 : paliers en jours de Berlin (J+1, J+3), cloche stable par palier (aucun compte), jamais après le début de la Schicht, conf2 absent = quelle_unlesbar, \u0000 nettoyé, règle « offen » unique (bestaetigung_offen, sans EXECUTE client) ; bancs semaine passée, abgelehnt, droits, ancien state:conf. D6 : étape schreiben journalisée ; l'acteur reste celui du journal. 16 mutants tués. Gate-sweep 40/40, kontrollen point fixe, portes 0/0, banc 31 fichiers / 396 essais à 0, App.jsx 22520.
- 06.11 · RENDU 4 (tour 2, relecture A, D1-D3) — B1 setter de state:wa à verdict (lib/verdiktSetter.js, refus → état d'avant) ; B2 `me` par le maId de la session (meineFiche, jamais sous viewAs) ; M1 marque « nicht gesendet » / « Änderung nicht gesendet » (NichtGesendetMarke) ; M2 refus et absence accordée écartés (planAusschluss) ; M3 cellule au nom divergent comptée, marquée, envoyée, semaine ouverte (state:wa sous les deux noms) — faellige / « Ganze Woche » restent indexés par nom : QUESTION à la coordination ; M4 bancs de rendu (grille, ligne Plan senden, marque) ; M6 « Nicht gesendete Schichten senden ». 19 mutants A + 4 anciens tués. Gate-sweep 40/40, kontrollen point fixe, liens rejoué, portes 0/0, banc 223 fichiers / 2318 essais à 0, build 0, App.jsx 22520.
