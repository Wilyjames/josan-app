# K3 · les 28 soirs du Drehbuch : l'oracle a reçu son instrument, et le monde du soir est détruit en cours de route

Écrit le 14.10.2026, sur `l4c-k3`, tête du socle `4f70dd84c`. Tout nombre ci-dessous
est MESURÉ par une commande nommée, sur les sources du dépôt. Aucun n'est posé à la main.

## 1. Le rouge, remesuré aujourd'hui avec l'outil de référence

Le §2 du lancement dit « Oracle : 3 soirs fermés sur 28 ». Le compte vient de
`bilan.mjs` (§9, `soirs()` l. 1057) et il tient encore sur la tête du jour. Je l'ai
refait de zéro : j'ai rejoué le comparateur de K2 sur les 28 jours dans un dossier à
part (`vergleich.mjs --tag <jour> --aus <hors dépôt>`, 28 sorties à 1), puis appliqué
`orakelAusVergleich` à ses entrées.

| état | nombre | les jours |
|---|---|---|
| fermé | 3 | 04.12, 05.12, 07.12 |
| ouvert | 4 | 03.12 (17 égaux sur 21 jugés), 06.12 (7/8), 08.12 (2/3), 09.12 (5/10) |
| sans AUCUN jugement | 21 | 26.11 au 02.12, 10.12 au 16.12, et les 7 jours d'hiver |

## 2. Pourquoi vingt et un soirs ne sont pas jugés — et ce n'est PAS un chiffre faux

Le bilan ne sait juger un soir que par les gestes du Drehbuch qui CITENT l'oracle
(`orakelAusVergleich` : une entrée compte si l'une de ses `orakel.werte` porte un champ
`orakel`). Mesuré sur les 86 fichiers du Drehbuch : **7 283 gestes, 3 309 portant un
attendu, 5 131 valeurs attendues — et 65 citations d'oracle en tout**, dont 64 vers
`orakel.json` et une vers `gate-sweep.json`. Ces 65 citations vivent sur SEPT jours
(03.12 au 09.12) et nulle part ailleurs. Les vingt et un autres soirs portent des
centaines d'attendus écrits à la main qui ne citent rien : personne ne les confronte à
l'oracle, donc personne ne les juge. Un soir sans citation n'est pas un soir juste.

ET CE QUI EST RASSURANT, parce que je l'ai vérifié plutôt que supposé : **aucun nombre
de l'oracle n'est contredit aujourd'hui**. Les onze gestes de classe A qui citent
l'oracle (4 le 03.12, 1 le 06.12, 1 le 08.12, 5 le 09.12) ont tous leur chemin d'oracle
TROUVÉ et leur valeur ÉGALE (`orakelGefunden: true`, `wert === orakelWert`) ; leur A
vient du résultat du geste, pas du nombre — « l'oracle attend "ok", le banc obtient
"refus" » (Antrag nicht gefunden, Bestellung nicht gefunden, Lohnabzug nicht gefunden,
Lohn-Freigabe wartet auf Klärung, Büro-Monat bereits geschlossen, Mitarbeiter ist
Pflicht). Le problème de l'oracle n'est pas ce qu'il dit : c'est que presque personne
ne le lui demande.

## 3. L'objet manquant était dans l'OUTIL, et il y est maintenant

L'oracle PORTE déjà ce qu'il faut pour juger chaque soir : les **vingt-trois compteurs
du monde à chacun des 28 soirs** — `orakel.json#tagesJalon.tage.<jour>` pour les 21
jours de la fenêtre, `#winterJalon.tage.<jour>` pour les 7 jours d'hiver —, dérivés par
les moteurs de l'app (`messung.js#weltZaehlerMessen`). Le banc de K2 ÉCRIT déjà le monde
de chaque soir (`SCHNAPPSCHUSS-BANC-<jour>.json`, `zustand.mem`, 521 clefs au 06.12).
Rien ne comparait les deux. Livré :

1. **`src/__tests__/vt2609/welt/messung.js` — une coupe.** `mondeJusqua` faisait deux
   choses : BÂTIR le monde du sol (`weltBauen` + `kalenderSpielen`), puis le LIRE chez
   les moteurs. La seconde moitié sort sous le nom `mondeAusSpeicher()` et vaut pour
   n'importe quel magasin. `mondeJusqua` l'appelle : **une définition, deux appelants**,
   jamais un second jeu de lecteurs. Le banc maître du monde reste vert (43 essais,
   `vt2609-welt.test.js`, sortie 0).
2. **`scripts/v10/lauf4/orakel-soir.mjs` — la commande du soir.** Elle charge
   `zustand.mem` dans le magasin, construit le monde par `mondeAusSpeicher()` et
   DÉLÈGUE le jugement à `messung.js#abendUrteilMessen` — la définition écrite par
   l'autre fenêtre K3, à côté de `weltZaehlerMessen` qui a dérivé l'oracle. **Une
   définition, deux appelants** : le joueur du banc passera son monde, cette commande
   passe celui de l'instantané committé. Ce qui lui est propre : le chargement de
   l'instantané, la cause nommée quand les moteurs refusent de lire ce monde, le chemin
   d'oracle de chaque écart, et les 28 soirs en une commande. Elle rend, par soir :
   `{ tag, geprueft: 23, gleich, geschlossen, ecarts: [{ compteur, orakel, banc, chemin }] }`.
   Un soir n'est fermé qu'à 23 sur 23. Une source absente rend `null` et son motif,
   jamais un zéro ni un « fermé ».
3. **`src/__tests__/lauf4/orakel-soir.test.js` — son banc,** 10 essais, sortie 0 ; il MORD
   (verdict forcé à « fermé » : 2 essais rouges). Il vérifie sur les sources réelles que
   les 28 soirs ont un jalon, que les chemins rendus existent dans `orakel.json`, que
   `gleich + ecarts = 23`, et que la ligne de preuve est celle que `bilan.mjs` lit déjà.

**UNE SEULE AUTORITÉ, et il reste un geste à K2.** (L'essai ⑩ de mon banc mesure la
délégation : mêmes `geprueft`, `gleich`, `geschlossen` et mêmes écarts que
`abendUrteilMessen` sur le même monde, sans quoi deux définitions du même soir
finiraient par se contredire.) Le verdict sort dans la forme que
`bilan.mjs` lit EN PREMIER (`istOrakelZeile` l. 301 : `art: "orakel"` ; `orakelNorm`
l. 307 : `geprueft` et `gleich`). Il suffit que le joueur du banc écrive cette ligne
dans `BEWEIS-BANC-<jour>.jsonl` au soir de chaque journée
(`orakel-soir.mjs --tag <jour> --zeilen` la sort telle quelle) : le §9 du bilan comptera
alors ce verdict-ci, et il n'y aura jamais deux comptes des « soirs fermés ».

## 4. Ce que l'instrument mesure : 28 soirs jugés, zéro à 23 sur 23

`node scripts/v10/lauf4/orakel-soir.mjs` → sortie 1 ·
**0 soir sur 28 à 23 compteurs sur 23, 24 avec écart, 4 illisibles.**

| soirs | écart du soir |
|---|---|
| 26.11 au 29.11 | ILLISIBLE : les moteurs de l'app refusent de lire ce monde (§6) |
| 30.11, 01.12 | 7 compteurs justes sur 23 |
| 02.12 | 6 sur 23 |
| 03.12 | 4 sur 23 |
| 04.12 au 08.12 | 3 sur 23 |
| 09.12 au 16.12, et les 7 jours d'hiver | 2 sur 23 |

**UNE SEULE AUTORITÉ SUR « SOIRS FERMÉS », et ce n'est pas celle-ci.** Le compte de
référence reste celui de `bilan.mjs` §9, mesuré par `_orakel-28-abende.mjs` (l'autre
fenêtre K3 du 14.10) : fermé 3, ouvert 4, muet 21. Ce que je mesure ici est AUTRE CHOSE
et doit garder son nom : l'ÉCART DU SOIR, c'est-à-dire si le monde que le banc a écrit ce
soir-là porte les 23 compteurs que l'oracle dérive pour ce soir-là. Les deux ne se
remplacent pas : le premier dit si quelqu'un a posé la question à l'oracle, le second dit
si le monde pourrait y répondre.

**ET LES DEUX FENÊTRES SE CONFIRMENT L'UNE L'AUTRE, par le côté opposé.** Avant la
correction de `kalender.js` par l'autre fenêtre (la garde unique du bloc des avances,
`vorschuesse.beantragt` faux sur treize soirs), ma mesure donnait 4 sur 23 du 03.12 au
08.12 ; après, 3 sur 23 du 04.12 au 08.12. La différence est exactement
`vorschuesse.beantragt` : l'oracle disait 0 et le monde détruit du banc disait 0, donc
mon instrument comptait un ACCORD là où deux erreurs s'annulaient. Sa correction a
retiré un faux vert de ma propre mesure — c'est la meilleure preuve que sa correction
était réelle, et la démonstration de ce qu'un accord à zéro vaut.

Ce que cette mesure compare, dit sans l'adoucir : l'oracle du soir est le SOL rejoué
jusqu'à ce jour-là ; le soir du banc est le J0 (25.11) PLUS ce que les gestes du
Drehbuch ont réellement produit. Les deux ne sont pas construits de la même façon, et
leur égalité est exactement ce que la campagne appelle « juste » (bilan §4 : oracle,
banc et écran égaux). L'écart n'est donc pas un défaut de l'oracle : c'est le travail
de la campagne, et il a désormais un nombre et un nom par compteur et par soir.

## 5. TROUVAILLE PRINCIPALE — le 04.12 à 19 h 31, un contrôle du Gate Sweep DÉTRUIT le monde de la campagne

Le monde du soir du 03.12 portait 12 Anträge, 14 demandes de carburant, 2 865 € libérés,
2 800 € de justificatifs, 11 sorties de matériel, 22 Kfz-Kosten, 2 Vorschüsse. **Le soir
du 04.12, les huit compteurs correspondants valent ZÉRO**, et ils ne remontent jamais.
La chaîne des instantanés est pourtant continue (chaque jour nomme la veille dans son
`herkunft`).

La cause est dans la preuve du banc, et elle est nommée par le contrôle lui-même.
`BEWEIS-BANC-2026-12-04.jsonl`, geste
`2026-12-04|master|ohne-m2|backup.dashboardsZuruecksetzen#kontrolle`, `uhr`
**2026-12-04T19:31**, `verdict` **PASS**, et la mesure de son contrôle CLOSED MONTH
porte `geschrieben` : **23 clefs réécrites** —

`backup:admin_reset:latest`, `state:admin_reset_audit`, `state:anschlaege`,
`state:anschlag_lesungen`, `state:antraege`, `state:chatindex`, `state:conf2`,
`state:dossiers`, `state:elkontrolle`, `state:fileindex`, `state:fuelreq`,
`state:fuhrpark`, `state:ketten`, `state:koordination`, `state:ln`, `state:material`,
`state:nichtkonformitaeten`, `state:notation`, `state:sonstige_antraege`,
`state:statistik`, `state:tankbelegzuordnung`, `state:verwaltung`, `state:warueck`.

**Ce n'est PAS un défaut de l'app.** `src/lib/backup.js` (l. 182-199) dit que la portée
de ce reset est décidée par `STATE_KEYS` et que « ce qu'un reset détruit reste décidé
par `STATE_KEYS` » : la porte a fait son travail, à savoir une remise à zéro d'usine.
**Le défaut est dans l'INSTRUMENT** : le Gate Sweep joue une porte destructive sur le
monde DE RÉFÉRENCE de la campagne, au milieu du Drehbuch, et ne le restaure pas. Les
vingt soirs du 04.12 au 07.01 sont donc mesurés sur un monde détruit — et aucun d'eux
ne peut fermer tant que cela dure.

PROPRIÉTAIRE : **K2** (classe I, bruit d'instrument). Correction : un contrôle qui
appelle une porte destructive se joue sur une COPIE jetable du monde, ou le monde est
restauré juste après ; dans les deux cas le reste de la journée doit retrouver le monde
du 03.12 au soir. Trois autres portes de la même famille sont APPELÉES dans la fenêtre sans avoir rien
détruit, parce qu'elles ont été refusées ou déclarées non jouables
(`backup.backupWiederherstellen` et `backup.adminProtokolleLoeschen` le 27.11, tous deux
FAIL ; `rechte.schreibrechtZuruecksetzen`, NICHT_SPIELBAR) : elles tomberont sur le monde
de référence le jour où elles passeront, et demandent donc la même garde.
Vérification après correction, en une commande :
`node scripts/v10/lauf4/orakel-soir.mjs --tag 2026-12-04` doit rendre les huit compteurs
du 03.12 au soir au lieu de huit zéros.

## 6. DEUXIÈME TROUVAILLE — les quatre premiers soirs ne sont pas lisibles, et l'app JETTE

Du 26.11 au 29.11, `plan:index` nomme la semaine « 30.11-06.12.26 » alors que la clef
`plan:week:30.11-06.12.26` n'existe pas encore (elle n'est écrite qu'au 30.11).
`planungRepository.readWeek` rend donc `null`, et le moteur d'argent de l'app
**jette un TypeError** au lieu de lire une semaine vide :

`src/lib/geld.js:183` — `data.weeks.forEach((w) => w.blocks.forEach(…))`,
« Cannot read properties of null (reading 'blocks') ».

Conséquence hors du banc : tout écran qui chiffre de l'argent dans cet état plante. Le
J0 produit cet état tout seul (`weltBauen` + `kalenderSpielen(25.11)` posent l'index des
deux semaines et le contenu d'une seule), donc la condition est atteignable sans aucun
geste d'utilisateur. PROPRIÉTAIRE : triage **M4** → défaut d'app (porte :
`src/lib/geld.js:183`, `buildGeld`). L'oracle ne le corrige pas — ce n'est pas son
fichier — et refuse de deviner à la place des moteurs : le soir reste INCONNU motivé
(`weltBruch()`, nommé et gardé par l'essai ⑥ de mon banc).

## 7. TROISIÈME TROUVAILLE — une Krankmeldung que personne ne compte, et que personne ne paie

Le soir du 07.12, `state:antraege` porte 12 entrées **sans champ `typ`**, écrites par le
geste `2026-12-07|mitarbeiter|antrag-krank|M04#v3` :

`{"id":"banc-2026-12-07|mitarbeiter|antrag-krank|M04#v3","name":"Oliver Grant","mitarbeiterId":"m04","von":"2026-12-07","bis":"2026-12-07","status":"beantragt","grund":null,"createdAt":"2026-12-07T04:30:00.000Z"}`

Les Anträge écrits le 30.11 par `abwesenheit-krank` portent, eux, `"typ":"krank"`. Or
TOUT lecteur qui filtre par `typ` est aveugle aux premiers. Deux lecteurs, vérifiés dans
le code et non supposés :

* `messung.js#weltZaehlerMessen` → `nachTyp("krank")` : d'où `abwesenheiten.krank` à 0 le
  07.12 alors que douze demandes sont là ;
* `modules/lohn/nachweis.js:1177` et `:1271` → le calcul des absences PAYÉES exige
  `a.typ === "krank" || a.typ === "urlaub"` (en plus de `status === "genehmigt"`) et
  passe à la ligne suivante sinon.

Les douze entrées du 07.12 sont encore `"status":"beantragt"`, donc la paie ne les
regarderait pas de toute façon AUJOURD'HUI ; mais le jour où elles sont approuvées, le
filtre sur `typ` les écarte quand même. Une Krankmeldung sans `typ` est donc une absence
que le compteur ne voit pas et que la paie n'honorera pas : c'est de l'argent.
PROPRIÉTAIRE : triage **M4** → défaut d'app ou du Drehbuch selon que la porte ou le geste
omet le champ ; à ranger dans `FILE-DES-DEFAUTS.md`.

## 8. Ce qui reste pour 28 sur 28, et à qui

1. **K2** : restaurer le monde après une porte destructive (§5). Sans cela, vingt soirs
   sont indécidables. **C'est le premier verrou, et il n'est pas à moi.**
2. **K2** : écrire la ligne de verdict du soir dans `BEWEIS-BANC-<jour>.jsonl`
   (`orakel-soir.mjs --tag <jour> --zeilen`), pour que le §9 du bilan compte ce
   verdict-ci et non plus les seules citations du Drehbuch (§3).
3. **M4 / D\*** : les deux défauts d'app des §6 et §7.
4. **K3 (moi)** : à chaque soir devenu lisible, l'écart compteur par compteur, et la
   distinction entre « le monde n'a pas l'objet » (à mettre dans le monde) et « le geste
   a été refusé » (défaut d'app). Puis, quand un soir atteint 23 sur 23, sa ligne dans
   `TABLEAU/K3.md`.
5. **Pour la coordination, une seule question** : les attendus du Drehbuch qui ne citent
   rien (5 066 des 5 131) doivent-ils recevoir leur chemin d'oracle, et par quel lot ?
   Le Drehbuch n'est pas mon fichier ; je peux dériver la table des chemins
   (compteur → `orakel.json#tagesJalon.tage.<jour>.<compteur>`) et la livrer prête à
   poser, mais je ne l'écris pas sans jeton.

## 9. Les commandes, pour tout refaire

```
node src/__tests__/vt2609/welt/_orakel-28-abende.mjs          # le compte DE REFERENCE : 3/28
node scripts/v10/lauf4/orakel-soir.mjs                       # l ecart du soir, 28 soirs, sortie 1
node scripts/v10/lauf4/orakel-soir.mjs --tag 2026-12-04       # un soir
node scripts/v10/lauf4/orakel-soir.mjs --zeilen               # les lignes de preuve pour K2
TZ=Europe/Berlin npx vitest run src/__tests__/lauf4/orakel-soir.test.js       # 9 essais, 0
TZ=Europe/Berlin npx vitest run src/__tests__/vt2609/            # 223 essais, 0 (2 sautes)
```

## 10. Les deux fenêtres K3 du 14.10

Ce rapport est celui de la fenêtre qui a mesuré le MONDE DU SOIR. L'autre fenêtre du même
lot, poussée pendant que je mesurais, a corrigé l'ORACLE lui-même et posé le compte de
référence : `RAPPORTS/K3-ORACLE-28-SOIRS.md` et `_orakel-28-abende.mjs`. Rien n'a été
jeté, rien n'a été refait : les deux travaux portent sur les deux côtés de la même
question, et les deux recommandent indépendamment la MÊME suite — la route ②, la ligne
`art: "orakel"` écrite par le joueur du banc. `orakel-soir.mjs --zeilen` la sort.
