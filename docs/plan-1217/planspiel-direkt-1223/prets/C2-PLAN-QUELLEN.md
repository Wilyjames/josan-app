# C2-PLAN-QUELLEN, ligne 1 : LAUF, le moteur du direct
PRÊT · socle durci (`lauf.js`, `kontext.js`, `dauerlauf.js`), Teile `quellen`, `woche`, `appstand`, `kurz` · c2/direkt-lauf-1223 @ a88da861ad939f9ddc21fc267e47e72fafa41c95 · égalité 120 130/120 130 (Q, ST, I, IQ) et 6345/6345 (état de l'app) · ≈ 1,4 s + 0,1 s + 0,7 s + 0,1 s sur le banc · 40/40 tests UTC et Berlin · aucune migration
FINI pour la ligne 1. Sans conflit avec h96 @ 1re réunion, rest, dinge et la réunion du compte 4 ; réuni à h96 : 109/109.

## Ce qui change pour toi
- **`quellen` n'écrit plus** dans `zwilling_fakten` (10 lignes à chaque passage avant, mesuré) : plus de boucle. Il reste deux écritures faites par les fonctions du serveur elles-mêmes, une seule fois chacune : `netz_wort_memo_1221` (mémoire de mots) et `zwilling_messung_beginn` (premier jour d'une mesure). Aucune n'est dans `tabellen`. Conséquence : « Mein Zwilling » est lu tel que l'app l'a laissé, sans le recopier d'abord.
- **`QSTAND`** (nouveau) : les sources non lues, `{ quelle, name, zustand, grund, gelesenAm }`. `gehalten` = dernière valeur, à montrer avec `gelesenAm`.
- **« Durchgeführt »** : l'état est posé avant tout calcul (K9, point 4). Prends `Q` dans `braucht` et le compte est juste. Je n'ai pas rejoué l'épreuve de K9.
- **Réponses des Schichten** : relues à chaque passage, une fois pour tous (`torLaden(K)` dans `teile/woche.js`). Si ton Teil compte « bestätigt », mets `Q` ou `WOCHE` dans `braucht`.
- **`appstand`** contient aussi véhicules, matériel, logements, dossiers (demandé par C2-PLAN-DINGE et K8). `APPSTAND` = la photo ; un champ dont la lecture tombe y vaut null. Pour ne pas les lire deux fois : `zusatzLaden(K)` dans `teile/appstand.js`.
- **`kurz`** livre `kurz`, `leise`, `NAMEN`, `TRAEGER`, `ZPT`. `leise` ne masque plus rien (ordre du Chef). `TRAEGER` vient de `zwilling_traeger_lesen` : la table `profiles` ne se lit que pour soi. Pas d'égalité possible avec le fichier des scripts ; les mots de `NAMEN` sont dans un autre ordre.
- **`gern`** : `lauf.js` et son test sont ceux de c2/direkt-rest-1223, à l'octet.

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
