# Z5-SERVER : une lecture du serveur par écran du Zwilling

**PRÊT, lot 1** · c4/zwilling-neu-server-1223 @ d9e0bf87425 · base reprise/c2-h96-tete-1223 @ c8df5beecde · clé `zwilling:nach_planspiel_1223` (AUS : 55000, l'app d'hier) · **rien n'est posé, COORD2 seul pose** · mesuré seulement sur la base inventée, pas sur la vraie.

**PRÊT, lots 2 à 6** · @ 79e65420632, base 3ad4ba9ac80 (réservation d'un ordre, Stopp du Netz, « für dich », FAELLE et DRAN par compte, `pult`, le signal en direct) : tout est dans `prets/Z5-SERVER.md`, avec l'appel exact pour COORD2.

## Pour Z1 à Z4 : comment lire
```js
import { schirmLesen, spiegelnDanach, STEUERUNG_SPAETER, WEIL_TEXT } from 'src/modules/zwillingNeu/server/schirm.js'
const r = await schirmLesen('mein')   // 'steuerung' · 'entscheidungen' · 'ablaeufe'
// { teile, nichtGelesen: [{ teil, weil }], ich: { profile, leitung }, tag, gelesenAm }   ou   { fehler: true, code, weil }
```
Une partie qui manque vaut `null` et son motif est dans `nichtGelesen` : `kein_recht`, `aus` ou `fehler` (textes dans `WEIL_TEXT`). Jamais un faux 0. La paie est retirée des ordres. Les listes métier (« Was jetzt bei dir liegt ») restent celles de Z0 et des Teile : le serveur ne compte pas une deuxième fois.

| Écran | `teile` |
|---|---|
| **mein** (Z1) | `heute` : la réponse de « Mein Zwilling » d'aujourd'hui, inchangée · `auftraege` : { offen, gruppen: [{ geste, status, anzahl, aeltester, juengster, einspruch_bis, ablaeufe: [{ ablauf, anzahl, profile }], ids, ids_ganz, muster (3 lignes) }] } · `getan` : { anzahl, rueckgaengig, zeilen (50, avec profile) } du jour · `ablaeufe` · `netz` · `entscheidungen` : { offen, zeilen } chez moi |
| **steuerung** (Z2), tout de suite | `selbst`, `stopp`, `stufen` : les réponses d'aujourd'hui · `regler` : matrix, fristen, verlauf, darf_regeln, darf_autonomie · `zahlen` : planspiel_regler_zahlen, donc les nombres du pupitre · `heute` · `woche` : l'effet AVANT d'enregistrer |
| **steuerung**, deuxième niveau | `schirmLesen('steuerung', { p_teile: ['ziele'] })` ; aussi `kette`, `netz_heute`, `schutz`, `eskalation` |
| **entscheidungen** (Z3) | `dossiers` : 30, les ouverts d'abord, chaque ligne d'aujourd'hui + `rolle` (erster, zweiter, null) et `zweiter` · `zahlen` : { gesamt, offen, entschieden, verworfen, offen_bei_mir } · `messungen` : l'issue observée · `stopp`. Suite : `{ p_vor: erstellt_am du dernier dossier décidé }` ; un seul : `{ p_id }` |
| **ablaeufe** (Z4) | `laufend` : { gesamt, offen, gezeigt, ketten, todos } tels que rangés, à donner au juge de l'app (`folgeLage`, `dossiersLesen`) : même étape « jetzt » que le Planspiel · `auftraege` par Ablauf { offen, heute, fehler, letzte_am } · `stufen` · `netz` par étape { offen, ueberfaellig, ohne_traeger, seit, frist }, direction seule · `meine`. Détail : `{ p_id }` = une chaîne ou un Ablauf (`auftraege` = ses 50 dernières lignes) |

**`woche`** : `bereiche: [{ bereich, jetzt, eigen, faelle, allein_jetzt, stufen: [{ stufe 1 à 4, anders, allein, nach_ja, vorschlag }] }]`, plus `global`. `anders` = combien de cas des 7 derniers jours auraient été traités à un autre niveau. Un cas = un fait rattaché à une action du catalogue, sans la paie. Essayé : le réglage vraiment posé donne le nombre annoncé. Les ordres de la semaine sont à côté (`auftraege`), leurs plafonds étant dans le code du client.

**Z1, à savoir** : le miroir (`zwilling_mein_zwilling_spiegeln`) n'est plus attendu. Afficher d'abord, puis `spiegelnDanach()` ; ce qu'il change sonne sur le canal « zwilling ». Une étape née à l'instant peut donc arriver un moment après l'affichage.

## Ce que je remplace (C2-VITESSE-SERVEUR : ne pas les travailler pour ces écrans)
| Aujourd'hui | ms au grand volume (direction) | Maintenant | ms |
|---|---|---|---|
| spiegeln, puis tagesbericht_mein_zwilling_lesen, puis profil_lesen | 514 + 325 + 335 | `mein` entier | 120 |
| zwilling_regler_lesen | 282 | `steuerung` entier, sans `ziele` | 150 |
| ses `ziele` (les tâches relues une fois PAR Ablauf) | compris dans les 282 | `ziele` | 56 |
| zwilling_kette_woche_lesen (l'auteur recalculé PAR ligne) | 316 | `kette` | 45 |
| zwilling_entscheidungen_lesen et _meine | 21 + 22, 890 kB | `entscheidungen` | 9, 73 kB |
| netz_zwilling_verlauf | 3 872, 1,5 MB | plus demandé par la page Abläufe : `ablaeufe` entier | 157, 559 kB (20 kB compressés) |

Meilleur de 2 ou 3 passages, base PGlite du banc. Premier passage : 178 à 240 ms pour `mein`, `steuerung` et `ablaeufe` ; le plus lent vu est `mein` chez Material, 327 ms.
- **Pas accélérées, elles restent à C2-VITESSE-SERVEUR** : netz_eskalation_lesen (604 à 678 ms ; netz_reglage_schutz jugé pour chaque étape), netz_automatik_heute (246 à 279 ms), netz_zwilling_verlauf, zwilling_netz_spiegeln, zwilling_fakten_lesen.
- **Une fonction existante touchée** : `tagesbericht_mein_zwilling_profil_schritte` reçoit une ligne en tête. Clé AN : même liste, jugée une fois par étape. Elle portait 300 des 325 ms.

## À poser par COORD2, dans cet ordre
20261223200000 (socle, 3 index), 201000 (mein), 202000 (steuerung), 203000 (entscheidungen, 1 index), 204000 (ablaeufe, 1 index). Retours dans `supabase/rollback`, dans l'ordre inverse. 200000 s'arrête sans rien écrire si la fonction ci-dessus n'a pas le corps connu (md5 6ec1ff70…).

## Essais
- Banc neuf `src/__tests__/zwilling-schirm-1223/` : 7/7 en UTC et 7/7 à Berlin, les 15 profils du bureau, grand volume à moitié : chaque partie = la fonction d'aujourd'hui, les refus restent des refus, Mitarbeiter et visiteur refusés, rien n'est écrit, retour au caractère puis pose rejouée. Porte du client : 1/1.
- Bancs voisins : zwilling-meine-schritte-profil-aktiv, netz-profil-teile, r34-lese-aufrufe (22/22) ; jumeau-nr-filter, l144, a16c, autopilot-mz (18/18, avant le dernier petit changement de 200000).
- **Une faute à moi, trouvée par un banc voisin et corrigée** : je repartais d'un corps trop ancien et la règle « profil actif seul » se perdait. Mon banc essaie maintenant un compte à quatre profils, clé AUS contre AN. Le banc voisin a deux lignes changées (il retire mon lot avant le sien).
- Les bancs PGlite sont hors de la suite du dépôt (`pglite-ausschluss-1219.json`). Je les lance un par un avec une configuration hors du dépôt, selon mon mandat ; celle du dépôt n'est pas changée.
- **Pas essayé** : la vraie base, staging, les écrans montés sur ces lectures (Z1 à Z4 ne les appellent pas encore), `db-manifest`.

## Ce que les écrans lisent aujourd'hui (app montée, base inventée, petit volume, après la connexion)
| Écran | Requêtes | Lesquelles |
|---|---|---|
| Mein Zwilling, direction | 6 | profil_lesen, spiegeln, mein_zwilling_lesen, fakten_lesen, meine_ablaeufe, schritt_ende_meine |
| Mein Zwilling, Einsatzleitung | 25 | les mêmes, app_state (5 lues, 2 écrites), kv_tabellen, verlauf_anhaengen, prognose, messung ; un refus 403 (vertretungsplan) |
| Zwilling-Steuerung, direction | 34 | regler_ziel 7 fois, app_state 7 fois, kette_woche, regler_lesen, plan_wochen, soll 2 fois, messung, vorausblick… |

Refaire : `scripts/zwilling-neu-1223/lese-spur.mjs` (requêtes), `messen.mjs` (durées, `--gross 1` = 331 ordres ouverts, 160 chaînes, 3 000 faits, 250 décisions).

## Lot 2, essais et mesures
- La course, avec de vraies connexions (`zwei-sitzungen.mjs`, Postgres jetable) : 12 sessions, 60 ordres ; sans réservation 118 à 664 écritures selon le passage, avec, 60. PGlite n'a qu'une connexion, elle ne pouvait pas le montrer.
- `zwilling-einmal-1223` 8/8 et `zwilling-direkt-1223` 7/7, chacun en UTC et à Berlin : droits des 15 profils, Mitarbeiter et visiteur refusés, expiration, Stopp, inverses au caractère, pose rejouée.
- Au grand volume (direction) : `stopp`, `stufen` et `pult` ensemble 15 ms, 19 kB ; `mein` entier 116 à 128 ms, inchangé ; lire le rangement 1 ms.
- **Deux fautes à moi, trouvées en mesurant et en essayant :** la première version relisait les rôles à chaque ligne de la matrice (480 ms, réglé) ; la paie du Netz passait quand sa colonne `schutz` était vide (réglé, le moteur la juge en direct).
- **Bancs voisins, 53 fichiers** (tous ceux qui touchent les ordres ou `netz_motor_stufe`) : au premier passage 15 fichiers rouges ; rejoués sur la base sans mon lot, 9 l'étaient déjà. Les rouges dus à mon lot, dans 7 fichiers, sont réglés, dont un vrai coût : ma ligne du Stopp relisait la carte des clés pour chaque élément du Netz. L'un des sept, `netz-echt-alles`, garde un rouge ancien, l'essai ⑩.
- Deux bancs voisins complétés : `ausfuehrer-v5` (mon inverse passe avant le sien) et `netz-steuerung-1201` (la ligne du Stopp est connue, le reste du corps reste comparé).
- Rouges aussi sur la base, pas à moi : garde-ausfuehrung-ma, reseau-n1-eine-hand ③, ja-veraltet-1220, wirkung-paie, netz-echt-schutz (C), netz-motor-2 ⓪, netz-motor-3 ⓪, mehrere-auftraege-1220, netz-echt-alles ⑩.
- Lot 3, 46 bancs des tables qui sonnent maintenant : aucun rouge dû à mon lot ; 13 essais y sont rouges, les mêmes que sur 3ad4ba9ac80 sans lui.
- Lot 4 (210000, pour Z4) : `ablaeufe` passe de 157 à 309 ms au grand volume, dont 110 pour `netz_dossier_profil_lesen`, que l'écran demandait à part ; le banc des écrans est à 8/8, UTC et Berlin.
- Lots 5 et 6 : ordre « unklar » (211000) et la Lage (212000). `zwilling-einmal-1223` 9/9, banc des écrans 9/9, joués à l'heure de la machine.
- **Pas essayé** : la vraie base, staging, le vrai canal en direct, le diff d'`ausfuehren.js` dans l'app montée.

## Reste
- **Mitarbeiter** : ces quatre lectures sont au bureau (42501, comme aujourd'hui). Sa page garde ses lectures ; Z1, dis-moi ce qu'il lui faut en une fois.
- Une forme qui ne va pas, un champ qui manque : un mot, je le change.
