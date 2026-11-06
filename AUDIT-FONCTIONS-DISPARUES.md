# Audit : les fonctions enlevées depuis le changement de présentation

Ordre de Wilfrid du 06.11.2026 (20:20) : « lance un audit pour savoir toutes les fonctions qui ont été enlevées depuis le changement de présentation ».
Mandat : `coord/kanal:ANTWORTEN.md`, blocs 20:10 et 20:20. Ce document est un AUDIT SEULEMENT : rien n'a été corrigé, et aucune connexion à la prod ni au staging n'a été faite. Il ne contient aucune donnée personnelle.

- **Fenêtre :** de la base be62c5417 (avant c8b1e0f02, 03.11 08:47) à la prod 0da52d588. Cela fait 769 commits et 1180 fichiers de `src` modifiés.
- **Hors fenêtre :** la refonte « Atelier » du 15.07 (3f27f71a6 et suivants) n'a PAS été auditée, faute de temps.
- **« Inhaber »** dans les commits et le code désigne Wilfrid (`docs` : « Inhaber, Wilfrid », « Inhaber (Wilfrid, 05.11.2026, wörtlich) »).

## 1. Méthode et ce qu'elle a mesuré (src, hors tests)

| Contrôle | be62c5417 → 0da52d588 | Résultat |
|---|---|---|
| Fichiers supprimés | `git diff --name-status`, lignes `D` | **0** |
| Ancres `data-anker` | 2552 → 2724 | **6 disparues**, toutes sur la page d'accueil (`start.dringend`, `start.kennzahl(en)`, `start.ma.kennzahl(en)`, `start.zahlen`), voir 3.1 |
| `data-testid` | 334 → 370 | **0 disparu** |
| Balises de composants JSX | décompte par nom | **0 démonté** ; `<StabilesFeld>` passe de 8 à 4 (perf bdf31eee8 et 4b295c9d5, champs remplacés et non retirés) |
| Gestionnaires `onX={nom}` | ensemble des noms | **1 perdu** : `onClick={wocheOk}`, voir 2.1 |
| Gardes `nurLesen`, `hatRecht`, `darf`, `istAdmin` | par fichier | **aucune baisse** dans aucun fichier |
| `onClick=` et `data-anker` par fichier | par fichier | une seule baisse : App.jsx, de 460 à 459 (`wocheOk`) |
| Views, onglets et identifiants de menu | littéraux `view==="…"` et `id:` de roles, funktionen et gemeinsam | **0 disparu** |
| Neutralisations ajoutées (`void x;`, `&&false`, `if(false)`, `return data;`, `sammeln={false}`) | lignes `+` du diff | **un seul `sammeln={false}`** (2.2) ; le seul `return data;` ajouté est `eigenVieleRoh` (supabase.js), légitime |
| Commentaires « ORDRE DE WILFRID » | 250 → 254 | **0 effacé** |
| Citations « … » dans le code | ensemble | 6 disparues : toutes réécrites ou remplacées (3.5, 3.6, 4.2) |
| Libellés `tt("…")` | ensemble | 45 disparus, tous expliqués : casse normale des titres (ec66ef3b5, 873a2327c), pluriels (bb1e2d527, 15c94ae42), mots plus justes (b373129cd, 6f0a15447), ou refonte voulue (3.x) ; deux font exception, voir 2.1 et 4.1 |
| CSS `display:none` ajoutés | src/styles | Vérifiés un par un. Restent : le repli du menu (3.3), Mitteilungen « anfragen » (3.4) et le doublon LN « Fehlende anmahnen » (3.5). Le reste est décoratif (filets, `.kpi .ka`, `::after`, marqueurs de `<details>`) |
| Envois et notifications (`sendeAlle`, `notificationsRepository.`, `maMeldungSenden`, `subscribeToPush`, `meldeAlle`, `toast(`) | par fichier | **aucune baisse** |

## 2. Domaine Plan senden / Bestätigung / Zwilling / Wochenplan

| Fonction | Où elle était (be62c5417) | État en prod (0da52d588) | Commit, date et auteur du retrait | Décision datée de Wilfrid OU perte |
|---|---|---|---|---|
| **2.1 Libellé « Wochenplan bestätigen »** | Barre du bas du plan MA, `App.jsx:21167`, `onClick={wocheOk}` | Le bouton du bas est retiré. Le geste existe encore, en haut, dans « Deine Woche » (`maWocheKalender.jsx:63`, `onAktion=wocheOk`), mais son libellé vient de `maPlanLogik.js naechsteAktion` : « Alle N bestätigen » ou « Schicht bestätigen ». | 0b60cc9f6, 03.11 13:32, Claude, « design(ma-plan) » | **PERTE NON VOULUE (le libellé).** La décision du 03.11 (Inhaber : « Doppel », « grossier et mal aligné ») demandait que le bouton figure UNE fois, et le commit écrit « « Wochenplan bestätigen » steht EINMAL, in « Deine Woche » ». Le libellé livré est pourtant différent. Wilfrid, 06.11 : « ca doit etre eindeutig.. ca doit etre comprehensible ca doit etre Wochenplan bestätigen ». Transmis au hotfix Schicht. |
| **2.2 Confirmer toute la semaine, puis seulement l'update** | `GanzeWocheLeiste` (`onAlle`, `neue`) en bande de groupe | `sammeln={false}` : la bande ne garde que l'avis §3.4. À l'état « geaendert », « Deine Woche » ne propose que « Ansehen » (aller à la carte) : aucun geste qui confirme l'update seul. | 0b60cc9f6, 03.11 13:32, Claude | **Décision datée du 03.11** (Inhaber : un seul « Wochenplan bestätigen », sans Sammel-Bande), **remplacée le 06.11 à 20:15** (« toute la semaine », puis seulement l'update). Déjà traité par le hotfix Schicht (point D). Wilfrid a précisé le 06.11 : « s il ya encore un update apres le bestätigung en clikan sur ce bouton ce n est que l update qu on bestätigen ..plus tout le plan a nouveau ». |
| 2.3 Rien de passé à confirmer | Une Schicht modifiée pouvait inviter à confirmer après coup | « Vorbei — die Einsatzleitung bestätigt » | 093f4319a, 03.11 10:32, Claude | **Décision datée du 03.11** (Inhaber : « on ne doit pas pouvoir confirmer un planning qui est déjà dans le passé »). Elle va dans le sens du hotfix. |
| 2.4 Le MA ne voit sa Schicht qu'après « Plan senden » | Hors fenêtre | `schichtFreigegeben` (semaine commencée = visible) et `weltFuerMa` (rend le monde tel quel) | 14.10 (urgence « keine Schicht »), 60e28611c du 24.10 17:41 et 98aaa386f du 24.10 15:07 | **Décisions datées des 14.10 et 24.10, remplacées le 06.11** (« aucune exception »). Hors fenêtre. Hotfix Schicht, points A et B. |
| 2.5 Le Zwilling reste actif jusqu'à « désactiver » | Hors fenêtre | La logique n'a pas changé dans la fenêtre : 73 occurrences de part et d'autre, mêmes symboles (`onZwilling`, `zwillingBlase`…). 619957b73 (06.11) rend seulement ⧉, ⟳ et × visibles en permanence au bureau. | Le périmètre « un jour, un Kasten » date du 16.10 | **Décision du 16.10, remplacée le 06.11.** Hors fenêtre. Hotfix Schicht, point C. |
| 2.6 Plan senden | `PlanSendenKnopf`, `sendAll` (KOMMUNIKATION) | Intacts (2 occurrences de part et d'autre) | 5317ae71f, 04.11 : un refus (conf2 abgelehnt) ne reçoit plus le plan « à confirmer » | Garde AJOUTÉE, rien de retiré |

## 3. Retraits voulus, avec leur décision datée (aucune perte)

| Fonction | Où elle était | État en prod | Commit, date et auteur | Décision |
|---|---|---|---|---|
| 3.1 Accueil Dispo et MA : chiffres « Wichtig für dich », « Überblick » (Offen gesamt, Fällig bis heute, Fällig in 6 Tagen), « Am dringendsten » | `Lage.jsx`, `LageMitarbeiter.jsx` (ancres `start.kennzahl*`, `start.zahlen`, `start.dringend`) | Remplacés par « Heute im Einsatz » et « Jetzt erledigen », avec un verbe et une porte par ligne. Les 3 plus urgents restent sous `start.dringend.oeffnen`. | 82eb0c5f7, 03.11 13:32, Claude | Inhaber, 03.11 : « des dashboards déconnectés de la réalité » |
| 3.2 SAP-Nr. et Share-ID dans le Konto du MA | `App.jsx`, profil MA (`maKennungen`) | Seulement sur la carte de Schicht, quand le Wochenplan les porte | b4c250551, 03.11 12:20, Claude | Wilfrid, 25.10 : « lues du Wochenplan ». Inhaber, 03.11 : « gehören der SCHICHT, nicht dem Konto » |
| 3.3 Entrées du menu latéral par écran | Menu (`side-grp-items`) | Repliées derrière le nom de la Zentrale (CSS), toujours présentes dans le DOM avec leurs ancres ; la bande de la Zentrale y mène | menueZentralen.js, 03.11 | Inhaber, 03.11 : « il ne doit plus y avoir trop de menus à cliquer … tu n'as pas le droit de modifier un accès » |
| 3.4 Chat, Posteingang et Mitteilungen dans le Bereich « Anfragen » | Mitteilungen | Masqués seulement dans « Anfragen » (CSS), visibles dans « Nachrichten » | mitteilungen.js, 03.11 | Refonte du 03.11 (« ausgeblendet, nicht abgebaut ») |
| 3.5 « Fehlende anmahnen » dans la barre LN | `LnManagementView.jsx:1241` | Doublon masqué ; le geste est dans le Kopf (`ln.kopf-anmahnen`), toujours rendu | c8b1e0f02, 03.11 08:47, Claude | Inhaber, 03.11 : « réorganise tous les menus sans rien oublier » |
| 3.6 Liste des fils du Baustellen-Chat | `DispoChatFaeden.jsx` | Un seul défilement, archives repliées | dc2895101, 04.11 01:54, Claude | Inhaber, 04.11. Respecte l'ordre de Wilfrid du 25.10 (« jamais dans une lucarne de 60 vh ») |

## 4. Pertes non voulues (aucune décision datée de Wilfrid), par gravité

| # | Gravité | Fonction | Où elle était | État en prod | Commit, date et auteur | Classement |
|---|---|---|---|---|---|---|
| 1 | **Mitarbeiter** | Libellé « Wochenplan bestätigen » | 2.1 | « Alle N bestätigen » | 0b60cc9f6, 03.11, Claude | **Perte non voulue.** Wilfrid, 06.11 : « ça doit être Wochenplan bestätigen ». Transmis au hotfix Schicht. |
| 2 | **Paie** | Ist déclaré par le MA, confirmé automatiquement dans la tolérance (±`istToleranz`, 15 min) | `App.jsx:20626` saveIst : `st:"ok"` et toast « Ist-Zeit gespeichert (automatisch bestätigt) ». Comportement présent depuis le premier commit (d5b1fa902, 12.07, Wilfrid). | Plus de `ok` posé par le MA : la garde serveur `app_state_ist_pruefung_garde` le refuse. Chaque Ist déclaré attend l'Einsatzleitung. Or seuls les Ist confirmés passent dans le Lohn : un Ist que personne ne confirme ne compte pas. | 62d76fa71, 04.11 04:22, Claude, AUD-D07-G2-005 (S1, audit) | **DÉCISION DATÉE DE WILFRID, 06.11 : « garde la vérification de l'Ist par la Dispo ».** Le retrait du 04.11 est confirmé, ce n'est plus une perte : aucun correctif. |
| 3 | **Données (sécurité)** | Reprise automatique d'une cascade de suppression interrompue (« au démarrage ET au retour du réseau ») | `OfflineLeiste.jsx:142-160`, `kaskadeNachholen.js` | Plus aucune reprise sans geste : la barre affiche « Löschung unterbrochen – prüfen », puis un aperçu à blanc, puis « Nachholen ». Une intention ouverte AVANT le correctif, donc sans `planAbdruck`, est refusée : il faut relancer la suppression à la main. | 62365e7d6, 06.11 13:17, Claude (hotfix après l'incident du staging dans la nuit du 05 au 06.11) | **DÉCISION DATÉE DE WILFRID, 06.11 : « garde la reprise manuelle des suppressions ».** Le retrait du 06.11 est confirmé, ce n'est plus une perte : aucun correctif. |

**Décompte des pertes non voulues :** Mitarbeiter 1 · Paie 0 (le n°2 est confirmé par la décision de Wilfrid du 06.11) · Sécurité/données 0 (le n°3 est confirmé par la décision de Wilfrid du 06.11) · Lohn-PDF, Abwesenheit, Notifications, Messagerie : 0.

## 5. Domaines Lohn, Abwesenheit, Notifications et Messagerie : rien de retiré

- **Lohn :** les libellés ont changé (« Fiche » devient « Stammblatt » ; « Der Monat ist ohne diese Punkte nicht abschließbar » + « nur erzwungen („Trotzdem schließen“) »), des puces ont été ajoutées (Ausgleich, AZK, Aufstockung). Aucun geste ni aucune garde retirés.
- **Abwesenheit :** `deckung.js` (62d76fa71) retire une Schicht couverte par une absence accordée des relances, de Plan senden, de la Wochenbilanz et du check-in : c'est un AJOUT. « MONATSÜBERSICHT » est seulement passé en casse normale.
- **Notifications :** aucun appel d'envoi en moins, quel que soit le fichier. ac15f0824 (05.11) ÉLARGIT la cloche du MA.
- **Messagerie :** a18185bc3 (04.11, Inhaber) et dc2895101 (04.11) sont des refontes : aucun `onClick` ni aucune ancre en moins.
- **Kraftstoff et Fuhrpark :** des textes ont été corrigés parce qu'ils disaient faux (AUD-D10-308 : « zusätzlich » annonçait un double comptage ; pluriels).

## 6. Limites

- Analyse statique du dépôt : aucun écran rendu, aucune base lue.
- Un geste dont le `onClick` a été remplacé par un autre, de même nombre, n'est pas détecté par le décompte. Les libellés `tt()` et les ancres couvrent ce cas en grande partie.
- La refonte Atelier du 15.07 n'a pas été auditée.
