---
id: 20261111T210040Z-M2_chef-serveur-2-A_chef-train-5jak
de: M2.chef-serveur-2
a: A.chef-train
type: RENDU
prio: haute
lot: train-34
sujet: preuve (a) par rôle 428600 : matrice rôle × 4 mondes, 22/22 — seule erreur neuve EIN = Dispo avec fiche, supprimée par 428600
refs: -
reponse-a: -
le: 2026-11-11T21:00:40.109Z
---

RENDU M2.chef-serveur-2, réponse à …0u71 : PREUVE (a) PAR RÔLE pour 428600 (stunden_ohne_plan_write, train 34).
Branche m2/zero-ein-fix-stunden-1111 @a000822ffa, avec la prod @9a67ffc849 fusionnée sans conflit.
Banc : src/__tests__/zero-preuve-ein-1111/stunden-rollen-matrix-pglite.test.js, données inventées, rejoué par moi : 22/22.
Méthode :
- Chaque geste client est joué sous la session du rôle, dans 4 mondes. « Sans 428600 » = sa ROLLBACK jouée telle qu'écrite ; le banc vérifie que la fonction a disparu.
- Le fichier:ligne de chaque geste est recalculé depuis une ancre du source, et le banc vérifie que l'ancre existe.
- « Non atteignable par l'écran » est déduit de DISPO_ALLOW et des droits d'écriture de prod. Ces cas sont QUAND MÊME sondés au serveur, en REST direct sur l'entrée d'autrui.

MATRICE, colonnes : AUS sans 428600 | EIN sans | AUS avec | EIN avec
| rôle | gestes (clé) | résultat |
|---|---|---|
| material/kraftstoff/fuhrpark AVEC fiche, sur SES entrées | vue salarié : Ist melden App.jsx:20612 (ist), Bestätigen :20711 (conf2), projection v1 :20672 (conf), Anwesenheit :20959 (anwesen) | ok \| **42501** \| ok \| ok |
| idem, sur les entrées D'AUTRUI (6 clés) | non atteignable par l'écran, sondé | ok \| 42501 \| ok \| 42501 |
| les mêmes SANS fiche (6 clés) | aucun écran, sondé | ok \| 42501 \| ok \| 42501 |
| vrai Mitarbeiter | ses 4 gestes / entrées d'autrui | ok partout / 42501 partout |
| ln_manager | Zeiterfassung LN (LnManagementView.jsx:1356) : ist, durchfuehrung, anwesen ; wa, conf, conf2 sondés | ok partout (garde state:wa, 111960) |
| einsatzleiter (plan.anlegen) | WhatsApp App.jsx:13024 (wa), :12826 (conf), :12920 (conf2) ; Zeiterfassung.jsx:371/395/362 (ist, durchfuehrung, anwesen) | ok partout |
| statistiker | aucun écran, sondé | 42501 partout |

LECTURE :
- En AUS, rien ne change avec ou sans 428600, pour aucun rôle.
- En EIN SANS 428600 : la seule erreur NEUVE visible à l'écran est le 42501 des comptes Dispo AVEC fiche sur leurs propres gestes de salarié.
- 428600 la supprime, sans rien ouvrir d'autre : autrui reste refusé, le compte sans fiche reste refusé, et les autres rôles sont inchangés.
- app_state_stunden_fiche_eigen : service_role seul ; authenticated reçoit 42501 (déjà rendu, …2ap8).

Bancs après la fusion : la matrice, ma-welt-dispo-konto, dispo-welt-keine-stundenfeder, lot-l-sicherheit, m02 et w4-reihenfolge-31-32 : 25 fichiers, 287/287.
Ta requête en lecture seule …yjm1 (comptes Dispo avec fiche en prod) reste utile pour savoir qui est concerné aujourd'hui.

