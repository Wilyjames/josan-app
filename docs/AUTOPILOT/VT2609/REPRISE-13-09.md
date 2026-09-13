# VT2609 — point de reprise du 13.09.2026, 11 h 30

## Ce qui est EN LIGNE et prouvé

- Commit déployé : `a2653328`, build **D0g6b5vb**, servi par les DEUX mondes
  (vérifié par le CONTENU du module, pas par son nom).
- Suite complète : **20 624 verts, 0 rouge** dans l'arbre propre
  (`C:\Users\wilfr\AppData\Local\Temp\vt2609-deploy`).
- Migration `20260913110000` appliquée en staging ET en production, vérifiée par
  l'effet : `node scripts/v10/balayage/anzeige-verrou-lesen.mjs [--staging]`.
- Sonde d'écran `rz-kein-wortbruch` : **62 écrans × 2 largeurs, 0 mot coupé**.

## Les quatre correctifs du jour

1. **Un mot ne se coupe plus** — 50 règles `overflow-wrap:anywhere` → `break-word` ;
   12 gardent `anywhere` (noms de fichiers, route, identifiant QR). Banc :
   `src/__tests__/v10.ein-wort-bricht-nicht-in-der-mitte.test.js`.
2. **Le standard d'affichage atteint enfin les gens** — `normUi` interposé aux deux
   lectures détruisait `standard`. Banc :
   `src/__tests__/v10.der-hausstandard-erreicht-jeden.test.js`.
3. **Plus personne ne l'efface** — `setUi` n'écrit plus le magasin partagé.
4. **Le Mitarbeiter règle police et taille** — contrôles ajoutés à son en-tête.

## LE 07.10 — ce qui reste, avec les chemins TROUVÉS

Bilan : `node scripts/v10/kampagne/bilan.mjs --tag 2026-10-07`
Au dernier compte : **77 pas joués, 75 PASS, 2 BLOCKED**, plus les gestes libres.

### ① Covoiturage de M06 — RÉPARABLE (et j'avais dit le contraire)

L'équipage B02 Mannheim du 07.10 porte 2 hommes pour 3 attendus. **Correction de
ce que j'avais écrit** : rien n'exclut un CHANTIER de l'analyse
(`baustellenMitBedarf`, logic.js:475-505, ne reçoit ni covoiturages ni trajets).
Ce sont les PERSONNES d'un équipage `Bestätigt` qui sont exclues
(`unterwegsFahrten`, FahrgemeinschaftBereich.jsx:124-131).

Chemin : ① `✏ ändern` sur la vieille carte pour **neutraliser son Treffpunkt**
(sinon la recette relira la mauvaise — aucune porte ne SUPPRIME un covoiturage) ;
② `⏹ beenden` avec motif obligatoire ; ③ analyse du jour sur B02 (doit offrir
« 3 👷 ») ; ④ confirmer avec le Treffpunkt `Sammelplatz VT2609 Mannheim` ;
⑤ rejouer `rz-fg-team` puis `rz-ma-fahrgemeinschaft` pour m09, m06, m10.

`⏹ beenden` est préférable à `↩ Bestätigung zurücknehmen` : `statusSetzen`
n'appelle pas `monatSperrePruefen`, contrairement à `bestaetigungAufheben`.

⚠ **À CORRIGER dans `BEFUNDE.jsonl`** : j'y ai consigné en classe C « aucune
porte ne permet d'ajouter un homme ». C'est FAUX, et cette ligne doit être
amendée.

### ② Anfrage nr 12 de M11 — RÉPARABLE (et mon verdict était un mauvais diagnostic)

Les deux cartes ouvertes ne sont **pas** indiscernables. Elles diffèrent par
`.kf-item-d`, rendu par `tsLabel(createdAt)` (LeitstandAnfragen.jsx:218) :
`format.js:13-18` affiche **jour + heure** quand le jour diffère du jour courant
de la page, et **l'heure SEULE** quand c'est le même jour.

- carte ① « 24.09.2026 06:00 » = résidu d'un rejeu de la nr 9
- carte ② « 06:00 » seule = déposée le jour même sous l'horloge de test → **nr 12**

`rz-ks-freigabe` cherche « 05.10.2026 » dans un en-tête que l'app OMET
volontairement. Même forme que le défaut déjà consigné « un format qui ne colle
pas se lit comme une absence ».

⚠ Risque nommé par le diagnostic : libérer 500 € sur la carte ② paierait une
SECONDE fois la Schicht du 24.09 — l'app le dit déjà par sa puce
« diese Strecke wurde für den Tag bereits vergütet ». La cause amont est que
`rz-ma-kraftstoff-anfrage` a rattaché l'Anfrage à la Schicht du 24.09 au lieu du
05.10 (repli « première carte du DOM », corrigé depuis mais la donnée reste).

### ③ Gestes libres du 07.10

Les fichiers de gestes PRÉPARÉS existent — s'en servir, ne pas les réinventer :

| profil | fichier | recette | état |
|---|---|---|---|
| verwaltung | `scripts/v10/tmp/f1-verwaltung-2.json` | `rz-frei-verwaltung` | **PASS** (rejoué le 13.09) |
| lnb | `scripts/v10/tmp/f3-lnb-c.json` | `rz-frei-lnb` | BLOCKED (Klärung FAIL) |
| statistiker | `scripts/v10/tmp/f1-statistiker-erloes.json` | `rz-frei-statistiker-erloes` | à rejouer |
| lohn | `scripts/v10/tmp/f1-lohn-okt.json` | `rz-frei-lohn` | à rejouer |
| master | aucun | — | Gate Sweep = opération de BANC, pas un geste d'écran |

Lanceur : `/c/Users/wilfr/JosanV10/frei-fichier.sh <profil> <recette> <fichier>`
Il pose `--uhr <tag>T09:00:00+02:00` : **sans l'horloge de test, tout est faux.**

## PIÈGES PAYÉS AUJOURD'HUI — à ne pas repayer

- **Rejouer une recette sans ses `params` écrase un vert.** Le geste
  `verwaltung|0` porte `{was:"au",stufe:14,vorlauf:...}` ; sans eux la recette
  retombe sur une autre branche et inscrit un BLOCKED par-dessus un PASS.
- **Après un déploiement, la PREMIÈRE sonde ne mesure rien** : le service worker
  neuf recharge la page (« Execution context was destroyed »). La relancer.
- **Le bord met plus de 4 minutes** à servir un build neuf. Ne pas conclure trop
  tôt qu'un déploiement n'a pas pris.
- **Un bouton qui appelle `mitGrund` OUVRE UNE QUESTION** : le geste ne se
  termine qu'en remplissant la boîte. Lire l'`onClick` AVANT d'automatiser.
- **Mesurer l'effet, jamais le clic** — et vérifier que la vérification peut
  seulement devenir vraie.
