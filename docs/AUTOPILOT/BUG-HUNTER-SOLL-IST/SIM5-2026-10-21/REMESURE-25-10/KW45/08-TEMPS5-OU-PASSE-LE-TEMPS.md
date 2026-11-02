# Temps ⑤ — **où passe le temps** : 131,7 s dans la file locale, 0,6 s sur le fil

Geste instrumenté : **S022, retrait motivé** du doublon que mes propres
passes avaient laissé sur M01 (décision de la coordination — §3). C'est une
écriture Verwaltung comme une autre : elle sert donc aussi de sujet de
mesure. `p-rolle-verwaltung`, staging, build `index-BpVJWF4F.js`.

Horodatages pris **par rapport au clic** (t = 0). Jamais un corps, jamais un
en-tête : méthode, chemin, clef, statut, instants.

---

## 1. Le découpage — la réponse tient en trois nombres

| Phase | Durée | Part |
|---|---|---|
| **Avant que la requête `state:verwaltung` parte** (file locale) | **131,7 s** | **97,4 %** |
| La requête elle-même (réseau) | **0,6 s** | 0,4 % |
| Après la réponse (rendu à l'écran) | 2,9 s | 2,2 % |
| **Total mesuré** | **135,2 s** | |

**Le réseau n'est pas en cause.** L'écriture métier, quand elle part enfin,
est servie en **six dixièmes de seconde**. Tout le temps est consommé
**avant son départ**, côté client.

## 2. Ce qui occupe la file — 284 écritures pour UN geste

Trafic d'écriture pendant ce seul retrait :

| n | clef / route | durée réseau cumulée |
|---:|---|---:|
| 81 | `rpc/glocke_senden` | 16,4 s |
| 45 | `state:eventlog_archiv_tag_2026-10-25` | 39,7 s |
| 33 | `state:eventlog` | 8,0 s |
| 32 | `state:eventlog_stand` | 6,2 s |
| 26 | `state:eventlog_archiv_stand` | 4,0 s |
| 13 | `rpc/plan_woche_lesen` | 2,7 s |
| 5 | `state:notifv2` | 2,3 s |
| **1** | **`state:verwaltung`** ← *le geste* | **0,6 s** |
| **284** | **total** | **100,4 s** cumulées, étalées sur 159,7 s |

**Un geste métier = 1 écriture utile sur 284.** Les 283 autres sont du
journal (`eventlog`, son archive du jour, son `stand`) et des cloches
(`glocke_senden`). À elle seule, l'archive du jour prend **45 écritures et
39,7 s**.

Console pendant ce temps : **38 avertissements**, dont **37 fois**
« `[storage] Abbruch-Spur bleibt lokal — sie geht NICHT in die
Warteschlange: state:eventlog` » — la trace est abandonnée localement, encore
et encore — et une collision sur l'archive du jour.

## 3. Lecture — ce que je mesure, et ce que je ne conclus pas

**Mesuré, solide** : le geste métier attend 131,7 s derrière un trafic
annexe qu'il déclenche lui-même, puis s'exécute en 0,6 s. Ce n'est ni le
serveur, ni la base, ni la connexion.

**Hypothèse, pas conclusion** : `sSeriell` et `seriellSchreiben` sérialisent
**par clef**, donc `state:verwaltung` ne devrait pas, en théorie, attendre
derrière `state:eventlog`. Que ce soit pourtant le cas désigne un goulot
**partagé** en amont des files par clef — le plus probable étant la
saturation du client (boucle d'événements et pool de connexions du
navigateur) par 283 écritures concurrentes, chacune avec ses reprises.
Je ne tranche pas : il faudrait instrumenter `sSeriell` lui-même
(mise en file / reprise / aboutissement par clef), ce qui demande une
modification de code hors de mon mandat ici.

**Ce que cela dit de l'écart, en revanche, est net** : le défaut n'est pas
« l'écriture ne part pas », et il n'est pas non plus un problème de réseau
ni de persistance. C'est que **le journal et les cloches noient l'écriture
utile**, et que pendant deux minutes l'application **ne dit rien** — pas de
toast, pas de ligne, pas d'indicateur de travail ; seul le bouton Speichern
passe à désactivé. Pour la personne à l'écran, c'est indiscernable d'une
saisie perdue. C'est exactement ce que tout le monde a conclu depuis le
21.10, et c'était une conclusion raisonnable.

Fourchette des latences mesurées à ce jour, **n = 3** : **~20 s**, **111 s**,
**135 s**. Je donne les points, pas une loi.

## 4. Ma trace est retirée

Décision de la coordination, exécutée **par le geste prévu** (S022, retrait
motivé → Papierkorb), avec motif écrit :

> « SIM5 temps ⑤ — retrait du doublon créé par mes propres passes de mesure
> (une seule pièce prescrite). »

| | |
|---|---|
| Exemplaires avant | **2** |
| Exemplaires après le geste | 1 |
| **Après rechargement complet** | **1** |
| Verdict | **RETRAIT FAIT — un seul exemplaire reste, comme la source le prescrit** |

Le retrait a lui-même mis 135,2 s — d'où son intérêt comme sujet de mesure.
M01 porte donc à nouveau **une** pièce « Prüfungsschein 150 SA Sakra »
(ausgestellt 21.09.26, bis 02.11.27, `NOCH NICHT KONTROLLIERT`), celle que
la source prescrit. **Aucune autre trace de mes passes ne subsiste.**

## 5. Preuves

`evidence/temps5-latence/mesure.json` — le trafic complet (284 lignes :
clef, méthode, t_départ, t_arrivée, durée, statut), les 38 avertissements
horodatés, la chronique et le découpage — et les captures
`1-avant-retrait.png`, `2-dialogue-motif.png`, `3-apres-retrait.png`,
`4-apres-rechargement.png`.
Script : `scripts/sim5/kw45-temps5-latence-et-retrait.mjs`.
