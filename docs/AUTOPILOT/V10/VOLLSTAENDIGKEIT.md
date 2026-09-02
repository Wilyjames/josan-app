# V10 · ÉTAT DE LA COMPLÉTUDE (généré le 2026-09-03, horloge de la maison)

<!-- 03.09.2026, tick d'ADAPTATION doc-VOLLSTAENDIGKEIT · corps régénéré par
     `node scripts/v10/gardes/vollstaendigkeit.mjs` (sortie 1 = ROUGE),
     chiffres relus un par un. La DATE du titre est corrigée à la main : le
     garde imprime `new Date().toISOString().slice(0,10)`, c'est-à-dire le
     jour UTC. Mesuré à la seconde pendant ce tick : UTC
     `2026-09-02T23:42:27.266Z` pendant que l'horloge de la maison
     (Europe/Berlin) lit `2026-09-03 01:42:27`. Entre minuit et 02h00
     Berlin, le rapport se date DE LA VEILLE — et c'est justement l'heure où
     la campagne de nuit travaille. Correctif durable hors de la propriété
     de ce tick : annexe, point ①. -->

Le garde énumère ce que la fusion doit revendiquer et le compare à la
table de répartition (ZUTEILUNG.json). ROUGE tant qu'un élément est
orphelin : la complétude se conquiert, elle ne s'affirme pas.

| garde | à revendiquer | revendiqués | orphelins | verdict |
|---|---|---|---|---|
| G1 · TESTs du ledger A | 100 | 100 | 0 | VERT |
| G4 · entrées du Wortlaut | 169 | 169 | 0 | VERT |
| G6 · défauts n155..n<NNN> | 189 | 188 | 1 | ROUGE |
| G7 · fins ouvertes (RESERVE) | 30 | 25 | 5 | ROUGE |

G2 et G3 se vérifient dossier par dossier (formulaire) ; G5 par les
balayages, quand la répartition aura commencé.

## G6 · défauts n155..n<NNN> : orphelins

n400

## G7 · fins ouvertes (RESERVE) : orphelins

l.266 · l.267 · l.268 · l.270 · l.271

---

# ANNEXE DU 03.09.2026 — CE QUE LE TABLEAU CI-DESSUS NE VOIT PAS

<!-- 03.09.2026, tick d'ADAPTATION doc-VOLLSTAENDIGKEIT.
     MESURÉ, PAS SUPPOSÉ : cette annexe a été écrite une première fois à
     01:43, et le fichier a été RÉÉCRIT SANS ELLE à 01:44:38 (mtime relu),
     par un autre worker qui a relancé le garde pendant que ce tick
     travaillait — l'arbre porte cette nuit des dizaines de `node` en
     parallèle (leçon Wortlaut 187 : un arbre partagé l'est entre workers
     aussi). Le garde fait `writeFileSync` du fichier ENTIER : tout ce qui
     suit disparaît au prochain lancement, qui peut tomber à la minute.
     Aucun fichier du moteur ne l'appelle (serie.ps1, ronde.mjs, logik.mjs,
     PROMPT-MOTEUR.md : zéro occurrence, vérifié ce tick) — ce sont les
     ticks qui le lancent à la main. CONSÉQUENCE ASSUMÉE : ce document ne
     peut pas être adapté à la main de façon durable ; chaque point ci-
     dessous nomme donc où vit son correctif, dans le GARDE, hors de la
     propriété de ce tick. -->

**Avertissement de durée de vie — mesuré, pas supposé.** Cette annexe a été
écrite à 01:43 et effacée à 01:44:38 par un autre worker qui a relancé le
garde ; elle est réécrite ici. Le garde réécrit ce fichier **en entier** :
le prochain `node scripts/v10/gardes/vollstaendigkeit.mjs` — lancé à la main
par n'importe quel tick — l'efface de nouveau. **Ce document ne se corrige
pas durablement à la main.** Les correctifs vivent dans le garde.

## ① Le rapport se date en UTC, pas à l'horloge de la maison

**Mesuré ce tick**, à la seconde : `new Date().toISOString()` rend
`2026-09-02T23:42:27.266Z` quand `Europe/Berlin` rend `2026-09-03 01:42:27`.
Le garde imprime le premier. Toutes les nuits entre 00h00 et 02h00 Berlin,
le titre annonce **la veille** du jour où le rapport a été produit.

Ce n'est **pas** une date en dur — le garde lit bien une horloge — c'est une
horloge qui n'est pas celle de la maison. Le titre ci-dessus a été corrigé à
la main ; il redeviendra faux au prochain lancement du garde.

*Correctif durable, hors propriété de ce tick :*
`scripts/v10/gardes/vollstaendigkeit.mjs`, la ligne
`const jour = new Date().toISOString().slice(0, 10);` doit lire le jour de
`Europe/Berlin` (`toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" })`
rend déjà `AAAA-MM-JJ`).

## ② Le garde ne voit qu'un côté : 9 revendications pointent dans le vide

Le rapport n'énumère que les **orphelins** (énumérés sans revendiqueur). Il
est **aveugle au sens inverse** : une entrée de `ZUTEILUNG.json` qui
revendique quelque chose qui n'existe plus ne rend rien — ni ROUGE, ni
ligne, ni mention.

**Mesuré ce tick sur G7** : la table porte **34** clés `reserven`, le garde
en énumère **30**, **25** se rencontrent. Les **9** clés restantes
revendiquent des lignes qui ne portent plus de `RESERVE` :

`l.21` · `l.34` · `l.35` · `l.89` · `l.180` · `l.221` · `l.222` · `l.235` · `l.236`

**La cause est le nom lui-même** : une fin ouverte est identifiée par son
**numéro de ligne du jour** dans `docs/TEST-ULTIME/RETEST-QUEUE.md`. Toute
insertion dans ce fichier décale silencieusement l'identité de toutes les
lignes en dessous. Le « 25 revendiqués » du tableau est donc un compte de
**rencontres**, pas une preuve que 25 réserves sont réparties.

*Correctif durable, hors propriété de ce tick :* dans
`scripts/v10/gardes/vollstaendigkeit.mjs` — (a) énumérer et rendre ROUGE les
revendications fantômes au même titre que les orphelins (le garde tient déjà
les deux ensembles : `g.total` et `Object.keys(g.table)`) ; (b) à terme,
donner aux réserves une identité qui ne bouge pas avec les lignes (clef
`K-…` ou `n<NNN>` déjà présent dans la ligne) plutôt qu'un `l.<n>`.

## ③ Les deux orphelins réels, relus à la source (ce ne sont pas des artefacts)

**G6 · `n400` est un vrai défaut, pas une capture parasite de la regex.**
`docs/TEST-ULTIME/SZENARIEN.md` l.38135 : « 28.08 · défaut `n°400` nommé,
corrigé, banc rouge-avant puis vert » ; l.38194 : « ③ LE DÉFAUT `n°400`, ET
CE QU'IL N'EST PAS ». Il est **absent** de `ZUTEILUNG.defekte` (vérifié clé
par clé ce tick). Trou de répartition réel : `n400` (carte Montag fantôme du
Wochenplan, `legacy/App.jsx#setTitle` / `#toggleDay`) n'a pas de Revier.

**G7 · les cinq lignes 266..271 portent bien une `RESERVE`**, relues dans
`RETEST-QUEUE.md` : la carte fantôme R08 (`n°400`), le volet CLASSEMENT du
TEST 14 (R08), l'Einzel-QR du TEST 60 (R11), « le porteur supprimé et ses
positions » (R11 A10), et la divergence `RÜCKGABE-RADAR` (0) / `RÜCKGABEN
OFFEN` (1) du `n°419` (R11). Aucune n'est un faux positif du filtre.

## ④ Ce que les quatre gardes ne couvrent PAS : la nuit du 02–03.09

Les quatre gardes énumèrent le ledger A, le Wortlaut, les défauts `n<NNN>`
de `SZENARIEN.md` et les lignes `RESERVE`. **Aucun ne connaît la campagne
d'agents de cette nuit**, dont le registre parle en clefs `K-…`, jamais en
`n<NNN>` :

| fait de la nuit | chiffre | où il vit |
|---|---:|---|
| territoires mesurés | 32 | `AGENTEN-BILAN-2026-09-02.md` |
| agents (chasseurs + réfutateurs) | 144 | idem |
| défauts rapportés | 245 | idem |
| dont graves | 112 | idem |
| graves **CONFIRMÉS** par le réfutateur | 73 | registre `K-1452`..`K-1524` |
| graves réfutés | 39 | idem |
| moyens et bas, à juger par les ticks | 133 | idem |
| questions de RÈGLE posées à Wilfrid | 59 | dossier `K-1525`, **clos par `K-1542`** |
| fichiers de test écrits par les agents | 85 | `src/**/__tests__/agenten-*.test.js` |
| entrées des listes de réparation | 183 + 40 | `INSTRUIT/AGENTEN/FIX-ARBEITSLISTE.json` et `-2.json` |
| fichiers `agenten-*.test.js` présents ce tick | 97 | comptés sous `src/` ce tick |

Puis **45 agents de réparation** ont réparé la quasi-totalité de ces
défauts. **Décision de Wilfrid (`K-1542`) : toutes les recommandations de
règle ont été retenues.**

**Conséquence pour la lecture de ce rapport :** le VERT de G1 et de G4 ne dit
rien de cette moisson. « Complétude VERTE » ne pourra jamais vouloir dire
« tout est revendiqué » tant qu'un cinquième garde n'énumérera pas les
défauts d'agents contre la table de répartition.

*Correctif durable, hors propriété de ce tick :* un `G8 · défauts d'agents`
dans `scripts/v10/gardes/vollstaendigkeit.mjs`, énumérant les clefs des deux
`FIX-ARBEITSLISTE*.json` contre une entrée `agenten` de `ZUTEILUNG.json`.

## ⑤ Comment se lit un bilan vitest sur ces tests — le piège du « expected fail »

Les tests d'agents s'écrivent en **`it.fails(...)`** : le test **PASSE tant
que le défaut existe**, et se **retourne en `it(...)`** le jour de la
réparation. La suite compte donc des « **expected fail** » qui **NE SONT PAS
DES ROUGES**. Quiconque juge la complétude sur un bilan vitest doit compter
les `failed`, jamais les lignes contenant « fail ».

Ordres de grandeur de la suite complète, à ne pas tarer plus court : environ
**770 fichiers / 10 700 tests, 6 à 10 minutes**. Un timeout réglé pour une
suite de 2 minutes coupe la mesure au milieu et rend un faux ROUGE.

## ⑥ Faits de la maison auxquels ce rapport doit rester aligné

Notés pour que la prochaine lecture de complétude ne reparte pas d'un état
disparu — aucun n'est mesuré par les quatre gardes :

- **Q25** : « + Mitarbeiter » ne pré-choisit plus 100 SI ; la carte affiche
  « (offen) ».
- **Q27** : les `<select>` de Kfz-Kosten / Versicherung / Ereignisse portent
  « — ⚠ TÜV abgelaufen ».
- **K-1417** : la barre des mois porte TOUJOURS le mois courant ; une sonde
  choisit son mois **avant** de lire, par l'outil partagé
  `scripts/v10/schirm/lohn-monat-suchen.mjs` (`monatMitZeileSuchen`,
  `monatSuchenNachLabel`). Aucune sonde ne compare le mois courant à une
  date en dur — banc `v10.keine-sonde-friert-ein-datum-ein`.
- **Q22** : la loi du pouce se mesure sur le **label qui active**.
- **Q06 / Q41** : un profil inconnu ouvre « konto » avec `KEIN_PROFIL_TEXT`,
  jamais le menu master. L'écran de connexion passe ses chaînes par `tt`
  (six langues).
- **Garde n158 élargie** : les écritures sans `Verlauf` sont couvertes sur
  **TOUS** les repositories, avec une liste `BEKANNT`.
- **Porte** : la garde d'arbre empreinte `HEAD`.
- **Migrations** : deux posées le 02.09 (`20260902180000` droit d'écrire
  `state:verwaltung`, `20260902190000` Einsatzleitung lit la paie) ; **garde
  des migrations à 53** ; `scripts/v10/balayage/migration-anwenden.mjs`
  applique une migration nommée.
- **K-0997** : un profil Chrome se donne TOUJOURS en chemin **ABSOLU** sous
  `~/JosanV10/couloirs` — les chemins relatifs ont fabriqué `R08/` et
  `UserswilfrJosanV10profil/` à la racine.
- **K-0087** : un fichier de `proben/` ne contient qu'une sonde
  `*.schirm.mjs`.

## ⑦ Ce qui n'est PAS jugeable depuis ce tick

- Le tableau ci-dessus est un **compte de documents**, jamais une preuve
  d'écran : aucune ligne ne dit qu'un défaut réparti est réellement réparé.
  Il faut un navigateur, interdit à ce tick.
- Les **9 revendications fantômes** du point ② : savoir laquelle visait
  quelle réserve avant le décalage demande de relire l'historique de
  `RETEST-QUEUE.md` — donc `git`, interdit à ce tick.
- Que les **45 agents de réparation** aient bien retourné leurs `it.fails` en
  `it` ne se lit pas ici : il faut lancer la suite complète (6 à 10 minutes),
  hors du budget de ce tick.
