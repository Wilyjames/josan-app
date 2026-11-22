# R9 · josan:plan_bestaetigt_1122 + josan:plan_updater_warten_1122 (n°1021 / n°1021b) — staging seul, 22.11.2026 (18:38–18:50Z)

**Verdict global : OUI avec réserve** pour allumer les deux clés ensemble en prod.
- Cas 1 gesperrt : **OUI** (AUS montre le défaut, AN le corrige).
- Cas 2 planbar : **IMPOSSIBLE** au staging (aucune fiche R9 n'est planbar, voir Limites).
- Cas 3 hors ligne : **OUI** (« nicht bestätigt », pas de remise, la saisie reste, 0 écriture au retour en ligne).
- Cas 4 série sans recharger : **OUI** (chaque réponse = son ordre, aucun « nichts geschrieben » faux).
- Réserve : le « Ausgeführt » JUSTE après une vraie écriture (cas 2) et la course de l'updater (n°1021b) ne sont pas vus à l'écran ; seulement pas de régression.

- Valeur avant : les deux clés **absentes** (AUS). Pendant AN : `"an"` / `"an"` (relu en base). **Après : remises absentes** (relu : `?` = false pour les deux). `josan:plan_vorab_1121` = `"an"` avant et après (non touchée).
- Build servi : `index-yqskQKpH.js` (relevé à chaque essai). Compte : r9-m6 (profil Administrator), 1280 px, écran « Josan-Assistent ».
- Garde réseau : toute cloche `glocke_*` et toute écriture qui parle de notif/glocke/push/mitteilung ne passe que si elle vise seulement une fiche R9 ; sinon coupée. Résultat : 0 cloche, 0 requête coupée, 0 notification créée par r9-m6.

## Ce qui a été joué (fiches et Kästen R9 / TEST seulement)
| Ordre | Pourquoi |
|---|---|
| « Plane <fiche R9 1> am 30.11. bei TEST-COCKPIT K29 ein » | la porte du client laisse passer (Ja présent), ligne libre 200 HELFER ; le serveur refuse (Plansperre, `nicht_planbar`) |
| « Plane <fiche R9 2> am 30.11. bei TEST-COCKPIT K29 ein » | même ligne, autre fiche, juste après (sans recharger) |
| « Plane <fiche R9 1> am 23.11. bei R9-C3 Minijob ein » | refus du client avant le Ja (Pflichtnachweis) |
| hors ligne : ordre 1, `context.setOffline(true)` juste avant le clic Ja, 15 s, puis en ligne 40 s, puis ordre 2 sans Ja (pour voir si la ligne est encore occupée à l'écran) | |

Les 6 autres fiches R9 sont refusées par la porte du client avant le Ja (Aufenthaltstitel/Arbeitserlaubnis) : inutilisables pour aller jusqu'au serveur.

## AUS vs AN
| Cas | AUS | AN |
|---|---|---|
| 1 gesperrt (ordre 1, Ja) | **« Ausgeführt. … durchgeführt »** + bouton **« Ja, rückgängig machen »**, alors que `plan_woche_schreiben_zeile` a rendu `ok:false, code:nicht_planbar` (toast Plansperre). Défaut reproduit. | **« Nicht vollständig ausgeführt … nicht durchgeführt — Mitarbeiter nicht planbar (Plansperre …) … nichts wurde gespeichert. »** **Pas de Rückgängig.** Remise faite : l'ordre suivant sur la même ligne retrouve la ligne libre. |
| 2 planbar | IMPOSSIBLE | IMPOSSIBLE |
| 3 hors ligne au Ja | « **Ausgeführt … durchgeführt** » + Rückgängig, alors que l'écriture a échoué (`ERR_INTERNET_DISCONNECTED`). Après retour en ligne : idem, Rückgängig toujours là. | « Nicht vollständig ausgeführt … nicht durchgeführt — **Der Server hat das Speichern nicht bestätigt. Bitte den Plan neu laden und prüfen.** » **Pas de Rückgängig**, en ligne comme hors ligne. **Pas de remise** : l'ordre 2 qui suit dit « Keine freie Zeile … » (la saisie reste à l'écran). Retour en ligne 40 s : 0 `plan_woche_schreiben*` reparti → pas de double écriture. |
| 4 série sans recharger (4 ordres) | #0 « Ausgeführt » faux ; #1 et #3 « Keine freie Zeile » (l'écran garde la fiche refusée par le serveur) ; #2 refus client Pflichtnachweis. | #0 refus Plansperre ; #1 (autre fiche, même ligne) **Ja présent**, refus Plansperre pour CET ordre ; #2 refus client Pflichtnachweis ; #3 Ja présent, refus Plansperre. Chaque carte = son ordre ; aucun « nichts geschrieben » de la porte de l'updater ; 1 seul `plan_woche_schreiben_zeile` par Ja. |

## Écritures relues en base (après chaque cas)
- `plan:week:30.11-06.12.26` (K29) : version **10** avant, **10** après chaque cas, AUS et AN (dernière mise à jour 30.10). La ligne 200 HELFER du lundi reste libre.
- `plan:week:23.11-29.11.26` (Minijob) : **353** avant, **353** après tout (aucune requête d'écriture vers cette semaine).
- Par Ja (en ligne) : 1 `plan_woche_lesen` + 1 `plan_woche_schreiben_zeile` → 200 `ok:false nicht_planbar`. Hors ligne : 1 `plan_woche_schreiben_zeile` échoué réseau, aucun rejeu après le retour en ligne.
- Aussi vu (AUS et AN, pas cette clé) : des `POST smart_konto_schreiben` à chaque ordre (journal de l'assistant, pas le plan).
- Notifications créées depuis 18:38Z : 72, **aucune** envoyée par r9-m6 (autres agents). Aucun DELETE, 0 erreur HTTP ≥ 400, 0 exception de page.

## Limites
- **Cas 2 IMPOSSIBLE** : les 8 fiches R9 ont `200 HELFER` dans `ma_gesperrte_funktionen` (refus serveur) ; pour `100 SI` (Minijob) la porte du client demande un Pflichtnachweis / une psychologische Untersuchung. Le serveur ne juge pas les jours passés, mais aucun Kasten R9 d'un jour passé n'a de ligne libre avec une fonction, et en créer (ligne de plan + Schicht passée pour une fiche) aurait été une donnée nouvelle : non fait. Aucune preuve médicale créée. Pour le refaire : une fiche R9 avec un Pflichtnachweis valide et une ligne libre de sa fonction (alors vérifier « Ausgeführt » + Rückgängig + version +1 une seule fois).
- **n°1021b non provoqué** : sous AUS la série n'a pas montré le faux « nichts geschrieben » (sous AUS, après le premier Ja la ligne reste occupée à l'écran, donc les Ja suivants ne sont pas atteints). Sous AN, les Ja n°1 et n°3 suivent juste un rendu (la remise) et posent bien la cellule : pas de régression, mais la course elle-même n'est pas démontrée à l'écran.
- **Mot à revoir (petit)** : hors ligne, la carte AN dit « nicht durchgeführt » en titre de la ligne, puis « nicht bestätigt » ; le résultat réel est inconnu, « nicht durchgeführt » est un peu trop sûr. Le toast « Kein Netz … später gesendet » promet un envoi plus tard, mais rien n'est reparti en 40 s : l'écran garde la saisie que la base n'a pas tant qu'on ne recharge pas (c'est ce que dit la carte : « Bitte den Plan neu laden »).
- Le toast « Löschung unterbrochen – prüfen 7 Baustellen » est déjà là à l'ouverture (autre sujet).

## Fichiers (scratchpad, dossier r9-1122/n1021/)
`run.cjs` (ordres en série, Ja, hors ligne), `mk.cjs`, `zeig.cjs`, `woche.cjs` (lecture semaine), `out-AUS-serie.json`, `out-AUS-offline.json`, `out-AN-serie.json`, `out-AN-offline.json`, `out-AN-offline2.json`, `out-probe.json`, captures `shots/*-vor.png`, `*-nach.png`, `*-online.png`. `namen.json` (noms des fiches R9, local seulement).
