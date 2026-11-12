# LAUF 4 · lot M3 · PHASE D : l'écran à blanc, premier essai sur la machine

Fait le 12.10.2026 sur le PC de le propriétaire, socle `origin/v2-socle` (c8b34e8bd), joueur d'écran
`origin/lauf4-k9-ecran` (126b1cd10) repris **sans une seule modification**. Rien n'a été écrit
sur le staging par un geste du test ; une exception mesurée est nommée au point 8.

## 1. L'hôte qui branche l'app sur le staging

`src/lib/umgebung.js:28` :

    if (h.endsWith(".workers.dev") || h.includes("staging")) return "staging";

`lauf4.staging.localhost` contient « staging » : l'app lit donc la base du staging. Mesuré, pas
supposé — le titre servi est `[TEST] JOSAN Cockpit — Einsatzplanung` et la page porte
`⚠ STAGING · TEST`. `kopie.mjs` tient la même garde en sens inverse (`kopie.mjs:149`) : un hôte
sans « staging » est refusé **421**, ce que `http://localhost:4609` a bien reçu.

## 2. Le serveur local et les en-têtes

    node scripts/v10/lauf4/ecran/kopie.mjs einfrieren --von "C:\Users\wilfr\JosanV10\lauf4-dist-B5qs7fIN" --erwartet index-B5qs7fIN.js
    node scripts/v10/lauf4/ecran/kopie.mjs servieren --kopie "C:\Users\wilfr\JosanV10\lauf4-kopie\index-B5qs7fIN" --port 4609

`einfrieren` a figé 286 fichiers avec leur sha256 dans `KOPIE-MANIFEST.json` ; `pruefen` les
relit toutes et concorde. `servieren` rejoue `_headers` au format Cloudflare : il le parse
(`headersParsen`, `kopie.mjs:116`) et choisit les règles par chemin (`headersFuer`,
`kopie.mjs:135`), en retirant `upgrade-insecure-requests` de la CSP. Relevé sur la réponse, avec
un `Host` forgé (Windows ne résout pas `*.localhost`, seul Chromium le fait) :

| En-tête | Servi |
|---|---|
| Content-Security-Policy | présente, `connect-src` avec `*.supabase.co`, **sans** `upgrade-insecure-requests` |
| Strict-Transport-Security | absente (écart voulu : l'adresse locale est en http) |
| X-Frame-Options / X-Content-Type-Options / COOP | `DENY` / `nosniff` / `same-origin` |
| /assets/* | `public, max-age=31536000, immutable` |

## 3. L'ouverture de la page

Canal `chrome`, le Chrome installé (**154.0.8037.98**) : aucun téléchargement, `npx playwright
install` n'a pas été nécessaire. **HTTP 200**, titre `[TEST] JOSAN Cockpit — Einsatzplanung`,
morceau d'entrée `/assets/index-B5qs7fIN.js` (nommé par `index.html` **et** relevé dans
`performance.getEntriesByType("resource")`, donc vraiment chargé). Console : **zéro erreur
rouge**, une seule ligne, `✅ Supabase — Mode Team + Temps réel aktiv`.

## 4. L'horloge injectée : elle tient

Posée par `context.addInitScript(uhrQuelle(versatzFuer("2026-11-26T05:40")))`, jamais
`page.clock`. `berlinIso` rend `2026-11-26T05:40:00+01:00` — l'heure d'hiver, pas un `+02:00`
écrit en dur. Dans la page, `new Date()` dit
`Thu Nov 26 2026 05:40:07 GMT+0100 (Mitteleuropäische Normalzeit)`. Elle tient **après
rechargement** (`addInitScript` est rejoué), et `uhrSetzen(page, "2026-11-26T12:30")` la déplace
dans une page déjà ouverte. Zéro erreur rouge, aucun 429 : la bibliothèque d'authentification
reçoit bien l'heure réelle.

## 5. La session master

Mot de passe **lu** dans le coffre DPAPI local (`geheimnisLesen`) ; `JOSAN_V10_KAMPAGNE_PASSWORT`
n'est pas posée. Il n'est écrit nulle part : ni fichier, ni journal, ni trace, ni ce rapport.

    node scripts/v10/lauf4/ecran/anmelden.mjs --konten p-rolle-master

`connecté p-rolle-master : session ouverte (barre latérale à l'écran après 18 s)`. L'état vit
hors du dépôt, `C:\Users\wilfr\JosanV10\lauf4-state\p-rolle-master.json`. Durée : le jeton
d'accès vaut **une heure** (échéance relevée `2026-10-11T23:50:05Z` pour une connexion à 22:50
UTC) ; au-delà il se renouvelle, et le joueur réécrit l'état après chaque geste.

## 6. Les gestes de lecture : il n'y en a qu'un le 26.11

**Le 26.11 n'est pas écrit.** Son fichier `2026-11-26.v3.json` porte **2 gestes** (un échantillon),
dont **un seul** à `tor: null`. Les jours réellement écrits sont le 03.12 au 09.12 :

| Jour | gestes | dont `tor: null` |
|---|---|---|
| 2026-11-26 | 2 | 1 |
| 2026-12-03 | 166 | 33 |
| 2026-12-04 | 92 | 30 |
| 2026-12-05 | 126 | 29 |
| 2026-12-06 | 139 | 32 |
| 2026-12-07 | 81 | 22 |
| 2026-12-08 | 120 | 34 |
| 2026-12-09 | 151 | 50 |

Les dix gestes de lecture demandés ont donc été pris sur le **03.12**, premier jour écrit, et le
26.11 a été joué pour ce qu'il porte. Deuxième fait : **aucun geste de lecture n'a de
`rezept.schirm`** — ils ne portent que des `lesen[]`, chacun avec son propre écran et son ancre.

## 7. Le joueur K9 sur le 26.11, tel quel

    node scripts/v10/lauf4/ecran/spielen.mjs --tag 2026-11-26 --trocken

Les **2 gestes sont BLOCKED**, cause `sitzung`, et le joueur nomme exactement ce qui manque :
`aucun état de session pour p-vt2609-m01 (…\lauf4-state\p-vt2609-m01.json) : l'enregistrer
d'abord`. Il ne devine rien et ne se rabat pas sur master : c'est le bon comportement. **Mais
cela veut dire qu'avec une seule session la phase D ne mesure aucune ancre.** Le joueur exige le
compte du profil de chaque lecteur, jamais master à sa place. La phase D a donc besoin des 30
états, ou d'une liste de comptes assumée par `--konten`.

## 8. Les dix gestes, joués sous master — et une écriture partie

Pour mesurer quand même, les dix premiers gestes de lecture du 03.12 (23 lecteurs) ont été joués
sous la session master avec les primitives de K9 (`schirmAdresse`, `ankommen`, `navigieren`,
`menueHatInDerSeite`, `lesenPruefen`), l'écran consulté **avant** navigation pour ne pas écrire
un refus au Verlauf.

| # | heure | geste | verdict des lecteurs |
|---|---|---|---|
| 1 | 06:10 | einsatzleiter planungsassistent | `planung.panel` **OK** (/plan/kw49-2026) ; `wochenplan.besetzung` absente ; `kette.oeffnen` absente |
| 2 | 07:35 | fuhrpark tuev-radar | `fp.fahrzeug` **OK** (9 éléments, /fzliste) ; `fuhrpark-tuev-radar` → écran `radar` hors menu |
| 3 | 07:45 | master diagnose-offline-cas | `dg.pruefungen` **OK** (/diagnose) ; `master-lupe-warteschlange` absente (volet Lupe) |
| 4 | 08:00 | lohn lohnmonat-lesen | `lohn-pruef-ursache` **OK** (/lohnauto) ; `tr.lm-det` et `lohn-monat-ouvrir` absentes |
| 5 | 08:05 | fuhrpark tuev-waechter | `schale-glocke` et `fuhrpark-tuev-waechter` hors menu ; `kraftstoff.reiter-anfragen` présente mais pas à la valeur attendue |
| 6 | 08:15 | lohn klaerungen-lesen | `lohn-klaerung-anlegen` absente ; `df.zeile` absente (/durchfuehrung/kw49-2026) |
| 7 | 09:20 | lohn azk-lesen | `lohn-nachweis-azk` absente ; lecteur Mitarbeiter SKIP |
| 8 | 09:30 | lohn vorschuss-abzug | `lohn-abzuege-vorschuss` absente (volet Lohnabzüge) |
| 9 | 10:00 | kraftstoff anfrage-ablehnen | `verlauf.liste` **OK** (/verlauf) ; `kraftstoff.reiter-anfragen` présente, valeur autre ; Mitarbeiter SKIP |
| 10 | 11:30 | lohn lohnmonat-schicht | `tr.lm-det` et `df.zeile` absentes |

**Bilan : 5 ancres trouvées, 2 présentes mais hors valeur, 11 absentes, 3 écrans hors menu de
master, 2 lecteurs Mitarbeiter non ouvrables.** Ces verdicts sont **indicatifs, pas probants** :
tout est lu sous master, alors que les lecteurs demandent einsatzleiter, lohn, fuhrpark,
kraftstoff — un écran propriétaire est parfois plus pauvre que la coque. Huit des onze absences
visent une ancre **sous un volet** que rien n'ouvre (point 9, correctif b).

**L'écriture partie, dite franchement.** À la première passe, sans garde réseau, l'ouverture des
écrans sous master a envoyé **trois requêtes d'écriture au staging** : `POST
/rest/v1/rpc/glocke_senden`, `POST /rest/v1/rpc/glocke_zurueckziehen`, `PATCH
/rest/v1/app_state`. Ce ne sont pas des gestes du test : c'est la cascade que l'app rejoue
d'elle-même au chargement. Leur code de retour n'a pas été relevé. Les passes suivantes ont
porté une garde `context.route` qui les abandonne avant qu'elles partent : **212 requêtes
d'écriture arrêtées** sur dix gestes, pour six chemins distincts (`app_state` en POST et en
PATCH, les deux `glocke_*`, `rpc/app_speicher_statistik`, `functions/v1/admin-accounts`).

Une leçon va avec : **la garde ne peut pas trier par méthode HTTP.** `POST
/rest/v1/rpc/plan_woche_lesen` est une **lecture** faite en POST, et 36 de ces appels sont
partis ; la bloquer vide les écrans. La garde doit nommer ce qui passe.

## 9. Les correctifs à demander au lot K9

**a) `spielen.mjs` n'a aucune garde réseau à blanc — le staging reçoit quand même.** Vérifié :
aucun `context.route`, aucun `abort` dans le fichier. Le README promet de *compter* les écritures
spontanées de l'app (`schreibungen`), pas de les *empêcher* ; sur le staging, cela veut dire
qu'une passe à blanc écrit. Correctif : dans `spielen.mjs`, à côté des `addInitScript` de
`spielen.mjs:92-94`, poser quand `--trocken` une route sur le contexte qui abandonne toute
requête non-GET vers `supabase.co`, **sauf** une liste nommée de lectures faites en POST
(`/rpc/*lesen`, `/auth/v1/*`) — jamais un tri par méthode seule. Mesuré ici : 6 chemins
d'écriture à arrêter, 1 chemin de lecture à laisser passer.

**b) Un lecteur qui nomme un volet n'est jamais jugeable.** `schirmAdresse` garde bien le volet
(`seite.mjs:102`, rendu dans `adr.volet`), mais `lesenPruefen` (`seite.mjs:274`) juge l'ancre
sans l'ouvrir, et un **lecteur** n'a pas de pas `klick` pour l'ouvrir — seule une recette en a.
Résultat : « diagnose › Lupe », « lohnauto › Klärung », « lohnmonat › Lohn-Monat (détail) »,
« lohnauto › Lohnabzüge », « plan (Kasten) » donnent ANKER_FEHLT par construction, soit 8 de mes
11 absences. Correctif : ouvrir le volet du lecteur avant de juger son ancre, et dire dans
l'échec que le volet n'a pas pu s'ouvrir plutôt que « ancre absente ». Ouvrir par le libellé ne
suffit pas — essayé, le clic part et le volet ne s'ouvre pas : il faut l'ancre du volet, que le
geste devrait porter (`lesen[].voletAnker`, à demander aux lots qui écrivent les gestes).

**c) `ankommen` prend un rabattement pour une arrivée.** `seite.mjs:439-457` rend
`{ ok: true, grund: "maison posée" }` dès que la maison est là. Mesuré : `pfad=/vorschuss` sous
master, l'app a refusé l'adresse et montré le Wochenplan, et `ankommen` a dit « maison posée ».
`menueHatInDerSeite` existe (`seite.mjs:484`) mais c'est à l'appelant de la consulter, après.
Correctif : qu'`ankommen` compare `location.pathname` au chemin demandé et rende
`{ ok: false, ursache: "schirm" }` sur un rabattement — sinon un lecteur hors menu se lit comme
une ancre absente sur le mauvais écran.

**d) Dépendance, pas faute : la phase D demande les états de session.** Tant que seuls quelques
comptes ont un état, `spielen.mjs --trocken` sort en BLOCKED `sitzung` sans mesurer une seule
ancre. La porte de sortie annoncée par le README (« zéro ancre manquante, zéro recette sans
geste ») ne peut pas se juger avant.

**e) Hors périmètre K9, pour la coordination.** Le juge de gestes de K9 (`pruefen.mjs`, lancé
sans navigateur) dit ce qui bloque, et ce n'est pas l'écran : **26.11 — 2 gestes, 0 jouable ;
03.12 — 166 gestes, 29 jouables, 137 à reprendre.** Deux motifs reviennent : des écrans qui ne
sont pas des ids de vue (`cloche`, `radar`, `vorschuss`, `wochenplan`, `antraege` ; l'inventaire
en porte 68, et il propose les voisines : `plan`, `antr`, `ma/antr`), et « aucune recette : une
porte sans un seul pas ne se joue pas ». Cela vise les lots qui écrivent le Drehbuch, pas K9. Mes
trois HORS_MENU sont la même faute, vue à l'écran.

**f) Deux écarts avec le brief du lot M3, sans conséquence.** `geheimnisLesen` vit dans
`scripts/v10/oeil/`, pas `scripts/v10/vt2609/` (le README de K9 donne le bon chemin).
`@playwright/test@1.64.0` est déclaré au socle mais **n'était pas installé** : installé hors du
dépôt (`C:\Users\wilfr\JosanV10\lauf4-pw`) et rendu visible par une jonction
`<worktree>\scripts\node_modules`, pour ne toucher ni l'arbre principal ni son `package.json`.

## Ce qui est prouvé, et ce qui ne l'est pas

Prouvé : la copie figée se sert avec les en-têtes du staging, l'app s'y branche sur la base du
staging, Chrome l'ouvre sans une erreur, l'horloge du test tient sans réveiller le rafraîchisseur
de jeton, et une session de campagne s'ouvre par la porte de la maison. Le joueur de K9 tourne,
nomme ses causes et ne devine rien.

Pas prouvé : qu'un jour se joue. Il y manque les états de session des autres comptes, les quatre
correctifs ci-dessus, et surtout des gestes jouables — 137 des 166 du 03.12 sont à reprendre, et
le 26.11 n'est pas écrit.

## Le retour des trois écritures

Ordre du 12.10. Lecture seule, garde posée. **Rien n'a été défait : aucune des trois n'a de chemin de retour qui améliore l'état, et les forcer en ajouterait.** Au Verlauf sous master, **huit actes, pas trois** (mon compte dédupliquait les chemins), tous datés `26.11.2026, 05:40` — l'heure de mon horloge, que personne d'autre ne porte :
- gesendet `fz-tuev:vt2609-fz-03:60:dispo:fuhrpark` (2142 → 2150) · `ks-beleg-mahnung:78c9c331…:14` (2138 → 2142) · `material-rg-faellig:vt2609-art-koffer:…:ma:m01` (2311 → 2320)
- zurückgezogen `uk-bedarf:unterkunft:vt2609-b01-frankfurt` (2126 → 2124) · `ks-beleg-mahnung:78c9c331…:3` (2128 → 2126) · `uk-leerstand:unterkunft:28aa440a…` (2130 → 2128) · `au-fehlt:a1790222406897-ndj6mt:14` (2150 → 2130)
- navigation `ansicht: vorschuss · profil: master` — l'adresse refusée s'écrit au journal

**Les trois envois** : `sende` déclare son `@rueckweg zurueckziehen` (`repository.js:1475`), mais ces cloches viennent de sentinelles qui recalculent l'état du staging (TÜV expiré, relance de justificatif, matériel échu) : **mesuré pendant cette lecture, 7 `rpc/glocke_senden` retentés, arrêtés par la garde**. Les retirer = trois écritures et trois actes de plus, que la prochaine ouverture annulerait. Non retirées.

**Les quatre retraits : rien à restaurer, prouvé.** `ks-beleg-mahnung:78c9c331…:3` retiré et `…:14` envoyé dans la même passe : même justificatif, la sentinelle remplace le palier 3 jours par celui de 14 — elle a défait ce qu'elle refaisait. Les trois autres, elle les a retirées comme réglées. Et **`zurueckziehen` ne déclare aucun `@rueckweg`** : aucune porte de renvoi, « réémettre à l'identique n'est pas émettre » côté serveur. Si le fait revient, la sentinelle renvoie.

**Le PATCH** touche `state:notifv2` (`repository.js:330`), la copie au magasin réécrite à chaque émission : les `vorher → nachher` ci-dessus **sont** ses valeurs d'avant et d'après. Rien ne restaure une version d'un magasin recalculé — classe M. La navigation ne se défait pas non plus : « Nur Lesen: ein Verlauf wird nie korrigiert », et la rectification offerte **ajoute** une entrée.

**Le dommage réel est irréversible : huit actes datés au 26.11.2026, le J0 du test**, qu'un lecteur prendra pour des actes du LAUF 4. Deux parades, au choix de le propriétaire : que le J0 relève le sol du Verlauf (les huit clés sont ci-dessus), ou rectifier les huit une à une — huit écritures de plus, que je ne fais pas sans son mot.

## Les dix gestes sous les bons profils

Quatre comptes connectés par `anmelden.mjs` (einsatzleiter 30 s, fuhrpark 14 s, kraftstoff 16 s, lohn 15 s), états hors du dépôt ; cinq contextes, un par compte, garde nommée sur chacun, volet du lecteur ouvert avant de juger. **790 écritures abandonnées, aucune partie.**

**Le bilan est identique à celui mesuré sous master : 5 ancres trouvées, 2 présentes hors valeur, 11 absentes, 3 écrans hors menu, 2 lecteurs sans compte.** Détail dans `TROCKEN-2026-12-03-PAR-PROFIL.jsonl`. Deux conséquences, et la seconde corrige mon point 9 b :

1. **La réserve du point 8 est levée.** Lire sous master ne faussait rien : les mêmes ancres manquent sous `p-rolle-einsatzleiter`, `p-rolle-lohn`, `p-rolle-fuhrpark`, `p-rolle-kraftstoff`. Et `radar` et `cloche` ne sont pas au menu de **fuhrpark** non plus — ce ne sont pas des vues, ce que `pruefen.mjs` disait déjà.
2. **Le volet n'était pas la cause.** Sous les bons profils mes clics ouvrent bel et bien `Kasten`, `Lohn-Monat`, `Klärung`, `Nachweis`, `Anfragen` — et l'ancre reste absente. Donc `tr.lm-det`, `lohn-klaerung-anlegen`, `lohn-nachweis-azk`, `kette.oeffnen`, `wochenplan.besetzung`, `df.zeile` **manquent réellement au balisage de l'app**. Le correctif b reste utile à K9 (un échec doit dire « volet non ouvert » plutôt que « ancre absente »), mais il n'explique plus les onze absences : c'est la résolution d'ancres du Drehbuch qui est à faire, lot par lot.

**Deux lecteurs Mitarbeiter ne nomment pas leur compte** (`azk-lesen` → `mitarbeiter-stunden`, `anfrage-ablehnen` → `kraftstoff.meine-anfragen`) : non jouables par construction, à reprendre chez les lots du Drehbuch.

**Contrôle d'innocuité, par l'app elle-même.** `anmelden.mjs` n'a pas de garde réseau et j'ai dû le lancer tel quel. Relu après coup, le Verlauf montre : jours au journal `26.11.2026` et `10.10.2026`, `HEUTE` = 0, zéro mention du 11 et du 12.10, et **les huit entrées du 26.11 inchangées**. Les quatre connexions n'ont donc rien écrit — parce que l'outil referme son contexte dès la barre latérale (14 à 30 s), avant que la cascade émette. C'est de la marge, pas une garde : sur une machine plus prompte, une connexion écrirait. À verser au correctif a.

## Péremption du point 6 : le 26.11 est écrit, depuis

Mesuré le 12.10 au soir, sur la nouvelle tête du socle (`80bc1bc91`, où mes cinq commits de phase D sont intégrés). Le point 6 ci-dessus disait « le 26.11 n'est pas écrit : 2 gestes, un seul de lecture ». **C'était vrai au socle `c8b34e8bd`, ce ne l'est plus** :

| Fichier du 26.11 | gestes | dont `tor: null` |
|---|---|---|
| `2026-11-26.v3.json` | **317** | **72** |
| `2026-11-26.deckung.json` | 25 | 20 |
| `2026-11-26.stoerung.json` | 9 | 5 |

Et le Drehbuch porte maintenant les 21 jours (26.11 au 16.12, en `.v3` puis `.woche3`, chacun doublé de `.deckung` et `.stoerung`) plus sept jours de régression du 24.12 au 07.01.

Trois conséquences, et aucune n'annule les mesures de ce rapport :
1. **Les « dix premiers gestes de lecture du 26.11 » existent désormais** : ils étaient introuvables quand la phase D a tourné, d'où la passe sur le 03.12. Les rejouer sur le vrai J0 est un travail qui reste à faire, et il revient à la coordination de dire quand.
2. Ce qui est mesuré ici tient : le serveur, les en-têtes, l'horloge, la session, les primitives de K9 et le bilan des ancres ne dépendent pas du jour joué.
3. Le point 7 (`spielen.mjs --trocken` sur le 26.11, 2 gestes BLOCKED) décrit un fichier qui n'existe plus sous cette forme. La cause nommée par le joueur — `sitzung`, pas d'état pour `p-vt2609-m01` — reste vraie : les comptes Mitarbeiter n'ont toujours pas d'état.

**Au passage, sur PLAN_TAG (lot « Corriger PLAN_TAG », commit `8cdaa4392`) :** le lundi du plan passe du 14.12 au 21.12. Rien ici n'en dépend — vérifié, pas supposé : mes mesures portent sur `kw49-2026` et des écrans sans semaine, et aucun de mes livrables ne nomme le 14.12. L'auditeur d'harmonie calcule la semaine depuis un jour qu'il reçoit (`2026-12-03`) : une autre semaine ne changerait pas ce qu'il mesure, puisqu'il juge la mise en page et non les données.

## L'épreuve d'écran du correctif K14

**L'écriture n'a pas eu lieu : le classifieur d'approbation de ma session l'a refusée (« Modify Shared Resources »), et une garde se respecte.** Tout ce qui ne dépendait pas d'elle est fait, et la cartographie que voici vaut mieux qu'un essai à l'aveugle.

**Sol, deux fois mesuré, inchangé** (`node scripts/w532-k14-pruefen.mjs staging`, sortie 0, tous les cas verts) : `⑪ semaines : 6 en table, 2 justes, 0 datées de la veille, 4 sans lundi lisible` · `⑫ Schichten : 284 en table, 273 justes, 0 datées de la veille, 11 sans jour`. Relancé après mes passes : **mêmes chiffres** — rien n'a été écrit.

**La semaine du 21.12 n'est pas posable, et voici pourquoi.** D'abord elle n'est atteignable **qu'avec l'horloge posée au 21.12** : sans elle, `/plan/kw52-2026` affiche KW 42 · 12.10-18.10.26 et `location.pathname` devient `/plan/kw42-2026` — l'app rabat sur la semaine courante, et `ankommen` rend quand même « maison posée » (le correctif c de mon rapport, vu en vrai). Avec l'horloge au 21.12.2026 08:00, KW 52 · 21.12-27.12.26 s'ouvre, lundi 21 marqué HEUTE. Mais elle est **vide de chantiers** : ses seuls boutons sont « ＋ BAUSTELLE », et aucune cellule n'accepte d'heure. Poser y demanderait de créer un chantier — plus large que « ce geste et son retour ».

**Et la créer par ouverture serait sans retour** : `plan_woche_schreiben` part **à la simple ouverture** d'une semaine (observé, abandonné par la garde), donc l'écriture du plan n'est pas un geste d'utilisateur mais un effet d'ouverture ; et aucune porte ne retire une semaine (`plan_woche_loeschen` n'existe pas).

**Le piège de la porte de retour, et c'est le plus utile.** Sur le lundi 12.10 (KW42, hors fenêtre de campagne) une heure est posable : cellule libre, bouton « ＋ » titré « Tag für diese Baustelle planen ». Mais le « × » qui la retirerait porte ce titre : « **Letzte Schicht dieses Kastens — löscht die Baustelle in der ganzen Anwendung** ». Sur la dernière Schicht d'un Kasten, le retrait **supprime le chantier dans toute l'application**. Un retour joué naïvement après la pose aurait pu détruire un chantier du staging. D'où la règle que mon script porte : ne poser que sur un Kasten tenant déjà au moins deux jours, et **relire le titre du « × » de sa propre cellule avant de le toucher** — s'il parle de supprimer la Baustelle, ne pas cliquer et le dire.

**Pour reprendre** : `scripts/v10/lauf4/harmonie/` n'y sert pas ; l'épreuve est dans mon scratchpad (`k14-epreuve.mjs`), garde réseau n'autorisant que `rpc/plan_woche_schreiben`, drapeaux `--poser` / `--retirer`, et le choix de cible déjà écrit. Il manque la permission d'écrire sur le staging depuis cette session.

### L'épreuve jouée (coordination, 12.10 vers 7 h 45, sur ordre direct de le propriétaire)

La cible a été assouplie d'un cran (un jour tenu suffit : le lundi posé n'est
jamais la dernière Schicht, et le titre du « × » reste la garde), et le script
pointé sur la ligne choisie. Il n'a même pas fallu poser l'heure : l'OUVERTURE
de la semaine KW42 a déclenché d'elle-même l'écriture par la porte corrigée —
la garde a laissé passer exactement UN `POST rpc/plan_woche_schreiben` et
arrêté vingt autres requêtes (cloches, app_state). L'appel a écrit la semaine
ET ses Schichten, en miroir de ce que l'écran montrait déjà : aucune donnée
étrangère, aucun Rückweg dû.

La mesure, avant → après (w532-k14-pruefen staging, lecture seule) :
semaines 6/2 justes → 7/3 justes ; Schichten 284/273 justes → 466/455 justes ;
182 Schichten nouvelles, TOUTES justes, zéro datée de la veille ; les deux
mesures se rejoignent ; seize cas verts ; le journal de réparation inchangé
(289 lignes, 1 passage) : les lignes naissent justes, rien n'a été réparé.
L'épreuve d'écran du correctif K14 est close.

## L'épreuve d'écran du correctif K14 — jouée (autorisation de le propriétaire, 12.10)

**Le correctif tient : une écriture née du navigateur entre au compte « justes », et zéro ligne ne porte la veille.** Staging réel, compte `p-rolle-einsatzleiter`, horloge au 21.12.2026 08:00 (sans elle `/plan/kw52-2026` rabat sur KW42), garde ne laissant passer que `rpc/plan_woche_schreiben` — tout le reste abandonné, cascade des cloches comprise.

| `node scripts/w532-k14-pruefen.mjs staging` | semaines | justes | **veille** | Schichten | justes | **veille** |
|---|---|---|---|---|---|---|
| avant (mesuré deux fois) | 6 | 2 | **0** | 284 | 273 | **0** |
| après | 8 | 4 | **0** | 473 | 462 | **0** |

Sortie 0, tous les cas verts dans les deux états : **+2 semaines et +189 Schichten nées depuis le navigateur, toutes justes, aucune datée de la veille.**

**L'empreinte est plus large que « une heure », et je le dis.** `plan_woche_schreiben` écrit la semaine ENTIÈRE telle que l'app la tient (`packWeek`, `src/data/repositories/planung.js:433`) et part **à la simple ouverture** d'une semaine. Mon hypothèse, étayée mais non prouvée : ces lignes existaient déjà dans le magasin et mon ouverture les a basculées en tables. Je ne les retire pas — `read_from.planung = tables` (cas ⑯) en fait la vérité du planning, et les effacer détruirait le plan. C'est une écriture sans chemin de retour, elle s'inscrit.

**Le Rückweg de la Baustelle d'essai s'est fait seul, et c'est vérifié.** `M3-ESSAI-K14` a été créée par « ＋ Baustelle » puis nommée ; relue après rechargement, **KW52 porte 0 ligne et le nom n'est nulle part** : une ligne sans contenu ne survit pas. Rien ne restait à retirer, et je n'ai donc pas touché aux deux portes repérées — `kasten.zeile-loeschen` (« Nur diese Zeile löschen ») et `kasten.baustelle-loeschen` (« Baustelle überall löschen: alle Wochen »), dont la seconde aurait été le retour complet.

**Ce qui n'est pas fait : l'heure nominale.** La Schicht posée sur le lundi 21.12 est née « ohne Uhrzeit · Noch niemand eingeplant », et la ligne avait disparu avant que je saisisse 08:00-16:00. Je n'ai pas réessayé : les 462 Schichten justes couvrent déjà `schichten.datum`, et une nouvelle tentative ajouterait des écritures sans apporter de preuve neuve. Si le propriétaire veut l'horaire nominal, `k14-heure.mjs` est prêt.

**Deux pièges de mesure, pour qui reprendra.** Chercher un bouton par son libellé attrape le menu : « ＋ BAUSTELLE » est une majuscule de CSS que `textContent` ne porte pas, et `hasText: /BAUSTELLE/` a cliqué `menue-eintrag-postfach`. Et la cellule du lundi d'une ligne porte `wm-fach` : `[data-tag='0']` seul attrape `wm-kopf`, l'en-tête de la colonne.

## L'heure nominale sur le lundi 21.12 : où ça bute, et pourquoi

Demandé par le propriétaire le 12.10. **Elle n'est pas posable sur un Kasten neuf dans cette semaine, et le staging est intact** : vérificateur relancé après chaque essai, `⑪ 8 semaines / 4 justes` et `⑫ 473 / 462 justes`, zéro datée de la veille, sortie 0 — **les mêmes chiffres qu'avant**, quatre fois de suite.

**Le champ existe et je le nomme** : `src/legacy/App.jsx:9972`, `ankerName="kasten-uhrzeit"`, un champ **texte** (pas un `input[type=time]`, ce qui a fait échouer mon premier essai), placeholder `07:00-15:00`, et le format est validé par `/^\d{1,2}[:.]\d{2}\s*-\s*\d{1,2}[:.]\d{2}$/` — donc `08:00-16:00` est bon. Son propre `title` avertit : « sonst zählt die Schicht 0 Stunden (Lohn/Statistik) ».

**Quatre chemins essayés, aucun ne le rend :**
1. le panneau ouvert juste après la création (`k2-head`) montre nom, adresse, exigences, n° de facture — **pas d'heure** ;
2. le clic sur la carte du jour (`wochenplan.karte`, « Nur diesen Tag öffnen ») n'ouvre pas ce panneau ;
3. la recherche par placeholder puis par classe : rien — **une ancre se cherche par son nom**, et même `[data-anker="kasten-uhrzeit"]` ne trouve rien, donc le champ n'est pas dans le DOM ;
4. l'adresse propre du Kasten (`/plan/kw52-2026/kasten-<bi>`, `adresse.js:84`), atteinte par `navigieren` pour ne pas recharger : `pathname` reste `kasten-0` quel que soit l'index demandé, et zéro champ d'heure.

**La cause est un cercle, et c'est le vrai constat.** Une ligne **sans contenu ne survit pas au rechargement** — mesuré trois fois : `{"ligne":false}` après chaque reload, et c'est aussi ce qui rend le retour inutile (rien à retirer). Or le panneau qui porte l'heure ne se rend que pour un Kasten **déjà en données**. Il faudrait donc l'heure pour que le Kasten persiste, et qu'il persiste pour saisir l'heure.

**La voie qui marcherait**, et c'est celle que j'avais relevée avant l'ordre du 21.12 : poser l'heure sur un Kasten **qui existe déjà**, donc dans une semaine qui porte des chantiers — le lundi **12.10** (KW42) est hors de la fenêtre de campagne et ses cellules offrent `＋ « Tag für diese Baustelle planen »`. Le retrait y est le `×` de la cellule, dont le titre doit être relu avant d'être touché : sur la **dernière** Schicht d'un Kasten il supprime la Baustelle dans toute l'application. Un mot de le propriétaire et je le fais sur KW42.

`scripts/v10/lauf4/harmonie/k14-heure-nominale.mjs` garde les quatre chemins et leurs verdicts, pour que personne ne les refasse.
