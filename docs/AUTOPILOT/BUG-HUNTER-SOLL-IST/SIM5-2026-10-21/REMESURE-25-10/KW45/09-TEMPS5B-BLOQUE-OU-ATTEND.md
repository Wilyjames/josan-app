# Temps ⑤ bis — **le fil n'est pas bloqué : il attend 133 Mo de journal**

Question laissée ouverte au temps ⑤ : les 131,7 s passées « dans la file
locale » sont-elles du **calcul** (sérialiser ~230 kB encore et encore) ou de
l'**attente** ? La donnée de la coordination (la base sert `state:verwaltung`
en ~108 ms au staging) ayant écarté le serveur, il restait ces deux-là.

Mesure : battement réglé à 100 ms dans la page (sa **dérive** dit si le fil
calcule), plus la **taille en octets** de chaque corps de requête — la
taille, jamais le contenu.

---

## 1. Le fil est LIBRE — ce n'est pas du calcul

| Battement pendant le geste | |
|---|---|
| Battements observés | **1 190** |
| Dérive médiane | **0 ms** |
| Dérive p95 | 65 ms |
| Dérive maximale | 417 ms |
| Battements au-delà de 500 ms | **0** |

Un fil occupé à sérialiser ne peut pas servir un intervalle de 100 ms à
l'heure. Ici il le sert : **médiane 0 ms, aucun battement au-delà d'une
demi-seconde** sur deux minutes. **La sérialisation n'est pas le coût.**
La réponse est donc : **il ATTEND.**

## 2. Ce qu'il attend : 133 Mo poussés pour UN geste

Octets de corps de requête émis pendant un seul retrait :

| Clef | Octets |
|---|---:|
| **`state:eventlog_archiv_tag_2026-10-25`** | **129,2 Mo** |
| `state:notifv2` | 3,5 Mo |
| **`state:verwaltung`** ← *le geste* | **0,22 Mo** |
| `state:eventlog` | 0,1 Mo |
| le reste (`glocke_senden`, `_stand`, `plan_woche_lesen`) | ≈ 0 |
| **total, 278 écritures** | **133,0 Mo** |

**L'écriture utile pèse 0,16 % des octets émis.** L'archive du jour du
journal, à elle seule, en pèse **97 %** : la clef a grossi au fil de la
journée et elle est **réécrite entière** à chaque trace — 45 fois pendant ce
seul geste, soit ~2,9 Mo par réécriture.

La PATCH `state:verwaltung` mesurée : **219 610 octets**, partie à
**t = 126,2 s**, servie en **0,6 s**, statut 200. Elle confirme le chiffre de
la coordination (~190 kB + l'enveloppe).

## 3. La cause, telle que les nombres la donnent

Trois mesures indépendantes se rejoignent :

- le **serveur** est rapide (~108 ms, mesure POSE de la coordination) ;
- la **requête** métier est rapide (0,6 s pour 220 kB) ;
- le **fil** n'est pas bloqué (dérive médiane 0 ms).

Ce qui reste, et qui est mesuré : **le volume**. Pousser ~133 Mo par le
navigateur prend les deux minutes observées, et l'écriture métier — 0,22 Mo
sur 133 — part **après**. Le journal ne ralentit pas le geste par ses
reprises : il le noie sous ses octets.

**Le défaut à instruire n'est donc pas dans `storage.js` ni dans la file par
clef : il est dans le JOURNAL** — une clef d'archive journalière qui enfle
et qu'on réécrit **intégralement** à chaque ligne ajoutée. Le coût croît
avec l'heure de la journée, ce qui expliquerait aussi la dispersion des
latences (~20 s tôt, 118-135 s plus tard).

Latences mesurées à ce jour, **n = 5** : ~20 s · 111 s · 118 s · 127 s ·
135 s.

## 4. Un défaut candidat trouvé en chemin : `Wiederherstellen` sans effet

L'aller-retour prévu (retrait **puis** restauration) **n'est pas revenu**.
La restauration a été tentée **deux fois**, la seconde en attendant **480 s** :

| | |
|---|---|
| Bloc « Archivierte Dokumente » trouvé | oui |
| Pièce présente dans l'archive | oui |
| Dialogue de restauration ouvert, motif saisi, bouton cliqué | oui |
| Pièce revenue dans la liste active | **non**, après 8 minutes |

À mesurer pour elle-même : **le geste de restauration (S022, retour) ne
produit pas son effet**, là où le retrait (aller) le produit en ~2 minutes.
Je le signale comme **candidat**, pas comme écart établi : je ne l'ai pas
instrumenté au niveau des clefs comme le reste, et des latences de cet ordre
invitent à la prudence.

## 5. Ma trace, déclarée exactement

L'aller-retour ne revenant pas, M01 s'est retrouvé **sans aucune pièce
active**. J'ai rétabli l'état prescrit **par le geste qui fonctionne**
(S013) :

| État de M01 | |
|---|---|
| Pièces **actives** | **1** × « Prüfungsschein 150 SA Sakra » (118 s, persistée après rechargement) — *ce que la source prescrit* |
| Pièces au **Papierkorb** | **2**, chacune avec son motif écrit de ma main |

Les deux pièces archivées sont les retraits de mes passes de mesure. Rien
n'est perdu — l'écran le dit lui-même : « Entfernte Dokumente werden nicht
gelöscht — sie liegen hier und können mit Grund zurückgeholt werden ». Elles
restent visibles, motivées, et récupérables **dès que `Wiederherstellen`
fonctionnera**. Je ne les ai pas supprimées définitivement : ce serait une
destruction, et elle n'est demandée par personne.

## 6. Limite de mon instrument, à ne pas lire comme un résultat

Mon compteur d'écritures « en vol » est **faux** (moyennes négatives) : il
incrémentait sur toutes les requêtes du contexte et ne décrémentait que
pour l'hôte du staging. Je ne publie donc aucun chiffre de concurrence.
La dérive du battement et les octets, eux, sont mesurés proprement.

## 7. Preuves

`evidence/temps5b-bloque-ou-attend/mesure.json` (battement, octets par clef,
trafic horodaté, aller et retour) · `evidence/restauration-m01/mesure.json`
(la restauration qui n'aboutit pas, 480 s) ·
`evidence/temps4-geste-25-10/mesure.json` (le rétablissement par S013) et
leurs captures.
Scripts : `kw45-temps5b-bloque-ou-attend.mjs`, `_restaurer-piece-m01.mjs`,
`_etat-m01.mjs`.
