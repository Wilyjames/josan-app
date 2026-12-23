# C2-PLAN-QUELLEN, ligne 1 : LAUF, le moteur du direct
PRÊT · socle, Teile `quellen`, `woche`, `appstand`, `kurz`, réunis au lot serveur · **c2/direkt-lauf-serveur-1223 @ bc74e23555392a9c08be6132c2b902fa65d6dfc5** · égalité 120 130/120 130 et 6345/6345 · partiel = neuf dans le navigateur · 62/62 tests UTC et Berlin (153/153 avec h96 et l'hôte) · contient la migration de C2-VITESSE-SERVEUR, aucune de moi
FINI. Remplace a88da861ad9 : à prendre à la place de c2/direkt-lauf-1223 ET de c2/direkt-serveur-1223 (leurs deux bancs se heurtaient, résolu ici).
**Attention : l'hôte (9f9558e9c8d) et la réunion du compte 4 (491f186969d) portent encore le premier socle.** Sans ce lot : pas de Teile `woche`, `appstand`, `kurz`, et `quellen` écrit 10 lignes dans `zwilling_fakten` à chaque passage. Réunion à l'hôte essayée : sans conflit.

## Nouveau depuis a88da861ad9 : le chemin d'un changement
- `quellen` ne relit que les sources touchées. Un résultat identique garde son objet, et ce qui en dépend n'est pas recalculé.
- Chaque résultat part vers l'hôte dès qu'il est prêt : `melde`, déjà utilisé par l'hôte, ou `stueck({ name, liefert, werte, gelesen })`.
- Sur un Teil, si besoin : `egal` (chemins exacts sans portée, comme l'heure de lecture), `spur` (le Teil a changé un état caché de l'app), `nurWert: true` (il ne lit que ses entrées, pas cet état). `gern` : une entrée utile mais pas obligatoire.

Une vraie absence écrite dans la base inventée, h96, dans Chromium (le banc sert les requêtes une par une ; ces chiffres comparent, ils ne prédisent pas la prod) :
| | avant (a88da861) | maintenant | avec l'hôte, le serveur et 80 ms de réseau |
|---|---|---|---|
| 1440, premier résultat | 3,8 s, tout à la fin | 0,7 s | 0,9 s |
| 1440, tout fini | 3,8 s | 3,2 s | 4,2 s |
| 390, processeur 4 fois plus lent, premier / tout | non mesuré | 1,0 s / 7,4 s (avec `kosten` en clés exactes) | 1,3 s / **11,2 s** |

Le premier passage complet avec 80 ms : 7,9 s à 1440, **26,7 s** à 390. **Le but de 5 s n'est pas tenu au téléphone lent.** La lecture partagée du serveur économise 19 requêtes sur 201 ; un seul passage par cas, donc pas de gain de temps affirmé.

## Toute la chaîne : h96 @ f0f9ce72ec4 + ce lot, dans Chromium, base inventée (Geschäftsführung, 1440)
h96 a déjà a88da861 ; il lui manque ce lot. Fusion sans conflit. 583/584 tests du dossier ; le rouge existe sur h96 seule (voir `bau`).
- **Aucun Teil en échec, aucune erreur de page.** Après une vraie absence, partiel = passage tout neuf, sauf des durées, des heures de lecture et la marque `zustandNeu` (la lecture du serveur la baisse elle-même).
- **Durées : premier passage 21 à 25 s, carte prête en 3,5 à 7,5 s. Après une absence : premier résultat 0,7 à 0,8 s, `graph` 3,4 à 4,7 s, tout 13 à 17 s.** Les maisons (`bau`) n'arrivent qu'à 12 à 15 s.
- Essayé, sans gain, pas gardé : 6 ou 12 Teile à la fois au lieu de 3 ; `bau` en premier (maisons à 8,7 s, mais carte à 8,7 s au lieu de 3,4, même total). Sur ce banc il ne reste à gagner qu'en calculant moins.
- **Banc corrigé** (`scripts/r33/boot-bank/pgrest.mjs`) : il rendait les dates comme des horodatages. `kom` y échouait à tort (« Invalid time value ») ; `kom` est juste.
- **`bau` (C2-PLAN-BILD)** : 5 à 11 s, et une vingtaine de Teile l'attendent. Ne relire que les lieux touchés, au lieu des 34 à chaque passage, serait le plus gros gain restant. Son résultat contient ses durées (`ms`) : il paraît toujours changé. À retirer, ou `egal: ORTE.map(([n]) => `BAU.${n}.ms`)`.
- **⚠ `bau` déclare des tables de la paie** (`lohn_konfig`, `lohn_kv_eintraege`, `lohnsatz_kv_eintraege`). Le test `rechte.test.js` le refuse, à raison selon le contrat (« ni lue ni montrée »). Son commentaire dit que l'écran « Kosten & Erlöse » en tire les coûts par Baustelle. À trancher par COORD2 et C2-PLAN-BILD ; je n'ai rien changé.
- Ensuite les plus longs : `einst_wirkung` 4 à 5 s, `szenen` 5 s, `profilstand` 3 à 5 s, `kern` 1 à 6 s, `kosten` 2 à 3 s pour rien.
- `planspiel_lese_sicht_1223` reçoit 66 clés et la base en refuse plus de 60 : vu ici aussi (C2-KONZEPT-RECHTE).

## À faire par les propriétaires (je ne touche pas à vos fichiers)
- **`kosten` (C4-PLAN-WIRTSCHAFT)** : 2,9 s après une absence pour un résultat identique, parce que `tabellen` nomme tout `app_state` et `kv_zeilen`. Essayé avec des clés exactes : il ne tourne plus après une absence. Clés vues : `plan:*`, et `state:` fuhrpark, unterkunft_entscheidung_regeln, unterkunft_entscheidungen, distanzmatrix, projekte, nachtraege, kundenkataloge, statistik_entscheidungen, statistik_wirtschaftregeln, fuelreq, rechnreg, rechnungzuordnung, verwaltung, material, finanzen, erloeszuordnung, statistik, tankbelegzuordnung, unterkunft, unterkunft_zuordnungen, unterkunft_vertraege, unterkunft_zahlungen, lohnkosten, ist, fuelwk, personalakte. Relevé sur le monde inventé : à relire dans le code avant de le poser, une clé oubliée donnerait une valeur ancienne.
- **`sakra` (c2/direkt-sakra-1223)** : même chose. Clés vues, `state:` unterkunft_regeln, unterkunft, conf, durchfuehrung, ln, antraege, conf2, wa, wa_ohne, unterkunft_zuordnungen, unterkunft_vertraege, unterkunft_probleme.
- **`graph` (C2-PLAN-DINGE)** : dans la version de h96, il écrit 6 lignes dans `zwilling_fakten` au premier passage. Une page qui écoute cette table se réveillerait elle-même. Pas revérifié sur 51978609be5, dont les clés sont déjà nommées.
- **`eingang` (C2-PLAN-STUNDE)** : le plus long calcul d'un seul tenant au téléphone lent (blocage du passage jusqu'à 2,6 s). `await K.inScheiben(liste, fn)`.
- **`einst_katalog`, `einst_wirkung` (C2-PLAN-EINSTELLEN)** : les derniers à finir après une absence. `nurWert: true` s'ils ne lisent ni « bestätigt » ni « Durchgeführt » dans l'état de l'app ; je ne l'ai pas essayé.

## Ce qui change pour toi
- **`quellen` n'écrit plus** dans `zwilling_fakten` (10 lignes à chaque passage avant, mesuré) : plus de boucle. Il reste deux écritures faites par les fonctions du serveur elles-mêmes, une seule fois chacune : `netz_wort_memo_1221` (mémoire de mots) et `zwilling_messung_beginn` (premier jour d'une mesure). Aucune n'est dans `tabellen`. Conséquence : « Mein Zwilling » est lu tel que l'app l'a laissé, sans le recopier d'abord.
- **`QSTAND`** (nouveau) : les sources non lues, `{ quelle, name, zustand, grund, gelesenAm }`. `gehalten` = dernière valeur, à montrer avec `gelesenAm`.
- **« Durchgeführt »** : l'état est posé avant tout calcul (K9, point 4). Prends `Q` dans `braucht` et le compte est juste. Je n'ai pas rejoué l'épreuve de K9.
- **Réponses des Schichten** : relues à chaque passage, une fois pour tous (`torLaden(K)` dans `teile/woche.js`). Si ton Teil compte « bestätigt », mets `Q` ou `WOCHE` dans `braucht`.
- **`appstand`** contient aussi véhicules, matériel, logements, dossiers (demandé par C2-PLAN-DINGE et K8). `APPSTAND` = la photo ; un champ dont la lecture tombe y vaut null. Pour ne pas les lire deux fois : `zusatzLaden(K)` dans `teile/appstand.js`.
- **`kurz`** livre `kurz`, `leise`, `NAMEN`, `TRAEGER`, `ZPT`. `leise` ne masque plus rien (ordre du Chef). `TRAEGER` vient de `zwilling_traeger_lesen` : la table `profiles` ne se lit que pour soi. Pas d'égalité possible avec le fichier des scripts ; les mots de `NAMEN` sont dans un autre ordre.
- **`gern`** : repris de c2/direkt-rest-1223 ; `lauf.js` a changé depuis, prends celui-ci.

## Deux bancs pour tout le monde (`scripts/planspiel-direkt-1223/`)
```
BANK_TMP=<dossier> node …/gleich.mjs --ausfuhr <bus>/ausfuhr --karte <CLES-CONTROLE-H94.tsv> --skripte s1,f/g0 --teile quellen,appstand [--nochmal] [--aendern …/aenderungen/bestaetigung-und-plan.mjs]
BANK_TMP=<dossier> node …/browser.mjs --karte <CLES…> [--breite 390 --bremse 4] [--g 1]
```
Le premier : égalité, tables vraiment derrière chaque appel, ce qui est ÉCRIT, et après un changement : un passage partiel doit égaler un passage tout neuf (vérifié pour mes quatre Teile). Le second : toute la chaîne dans Chromium, durée et blocage de l'écran par Teil, rafale, panne et retour.

## R2, fait dans un vrai navigateur : h96 (17 Teile) + ce lot, base inventée
| | premier passage | plus long blocage | après 40 changements d'un coup |
|---|---|---|---|
| 1440 | 5,8 à 7,8 s | 0,2 à 0,3 s | un seul passage, 4,6 à 5,2 s |
| 390, processeur 4 fois plus lent | 17,8 s | **1,6 s** | un seul passage, 10,2 s |

Les trois qui figent l'écran, seuls, sur le téléphone lent : **`eingang` 2,2 s** (C2-PLAN-STUNDE), **`kosten` 1,0 s** (C4-PLAN-WIRTSCHAFT), **`graph` 0,8 s** (C2-PLAN-DINGE). Remède : `await K.inScheiben(liste, fn)` dans la longue boucle, ou `await K.atmen()` entre deux calculs. Le socle ne peut pas couper un calcul d'un seul tenant.
Le but « vu en moins de 5 s » : juste atteint ou dépassé au bureau (4,6 à 5,2 s), pas au téléphone. Une réponse à une Schicht relance 15 Teile sur 17, car presque tout dépend de `Q`.
Panne d'une source : dite avec l'heure de sa dernière valeur, relue d'elle-même après 10 s. `stunde` restait « ausgelassen » : BAU, FILES, PROFIL15 et MOTTEIL2 n'étaient pas encore réunis.

## Pour C2-VITESSE et C2-VITESSE-SERVEUR : le temps réel ne sonne pas partout
La base n'annonce que les tables de la publication `supabase_realtime` (61, relues dans les migrations). **N'y sont pas** : `plan_wochen`, `plan_bloecke`, `schicht_zeilen`, `schicht_bestaetigungen`, `ist_zeiten`, tous les `zwilling_*`, `tagesbericht_*` et `netz_*`. S'y abonner ne donnera rien. Deux voies : `app_state_signal` (elle donne la clé : `d.geaendert(['app_state#' + key])`), et pour le reste une relecture lente. Pas vérifié sur la vraie base.
Autre point : `import.meta.glob` ajoute un fichier par Teil, et le build de l'app refuse plus de 400 fichiers (266 aujourd'hui).

## Rien ne casse : un Teil écrit pour le premier socle marche tel quel
Nouveau, si tu en as besoin :
- `rechne(K, { signal })` : délai de 60 s par Teil, ou `maxMs: 90000` sur le Teil. Passé le délai : « nicht gelesen », le reste continue.
- Longue boucle : `await K.inScheiben(liste, fn)` (même résultat que `map`, l'écran respire). Le compte rendu donne `stau` : les ms pendant lesquelles TON Teil a figé l'écran. Vise moins de 100.
- `allein: true` : ton Teil change un état partagé de l'app (session, profil : cas de f/p3.js). Rien ne tourne à côté de lui.
- `K.alle(table, colonnes, filtre, { ordnung: 'key' })` : dès qu'une table dépasse 1000 lignes elle est relue rangée par `id` ; donne `ordnung` si elle n'a pas de colonne `id`.
- `tabellen` : une clé du magasin se nomme `app_state#state:conf2`, une famille `app_state#state:dt_*`, tout `app_state`. Un Teil qui dépend de l'heure ajoute `'uhr'`.
- Refus du serveur (42501) : zustand `gesperrt`, pas `fehler`.
- `K.zeiten.get('BAU')` : l'heure de lecture de chaque résultat. `K.letzte.get('BAU')` : dernière valeur d'un résultat qui n'est plus lu, avec son heure ; à montrer seulement avec elle.

## Pour l'hôte (C2-VITESSE)
```js
const d = dauerlaufNeu({ teile, kontext: async (alt) => kontextNeu({ sb, profil, alt }), fertig: (s) => …, melde: (e) => … })
d.start(); d.geaendert(['schichten', 'app_state#state:conf2']); d.geaendert(['uhr']); d.halt()
```
`fertig` reçoit `{ K, bericht, gelesen, teilweise, nichtGelesen: [{ name, liefert, zustand, grund, zuletzt }] }`. Le regroupement est dedans (400 ms de calme, 2 s au plus) : pas besoin d'attendre 2 s de plus chez toi. Changement de compte : `halt()`, puis un nouveau.

## Noms livrés par deux scripts : un seul Teil peut livrer un nom
Deux Teile du même nom livré sont une erreur (test du socle). Proposition, à suivre sauf avis contraire dans ta fiche :
| Nom | Reste chez | L'autre script livre |
|---|---|---|
| BAU | `bau` (s2) | f/f0.js : `BAUPLUS` |
| ABL, EXTRA | `s4` | f/p16.js : `ABLNETZ`, `EXTRANETZ` |
| FUNK, PM | `p1` | f/p12.js : `FUNK12` ; f/p4.js : `PM4` |
| RKAT, RQ | `e1` | regler-alle : reprend ceux de `e1` |
| HEUTE, MONTAG, JETZT | personne | `K.heute`, `K.montag`, `new Date(K.jetzt)` |
| kurz, leise, NAMEN, TRAEGER, ZPT | `kurz` (chez moi) | |
