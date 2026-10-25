# Temps ④ — re-mesure PAR LE GESTE, correctif en ligne : ~~**ROUGE**~~

> ## ⚠ CE VERDICT EST FAUX — voir [`06-TEMPS4-CORRECTION.md`](06-TEMPS4-CORRECTION.md)
>
> Le ROUGE ci-dessous est **un artefact de ma mesure**. J'ai attendu 4 s
> après Speichern puis rechargé la page, ce qui abandonne l'écriture en vol.
> Le geste **réussit et persiste** : toast « ✓ Dokument gespeichert », PATCH
> `app_state` clef `state:verwaltung` → 200, document retrouvé après
> rechargement complet. Il met simplement **~20 s à 111 s**.
>
> Le document reste ici tel qu'il a été poussé, parce qu'il a été poussé —
> mais il ne faut pas s'y fier. La partie §2 (« le relevé réseau déplace la
> question ») reste utile : elle a mené à la mesure par clef qui a tout
> tranché.

**Mesuré le** : 25.10.2026 09:35 UTC · **Build servi** : `index-BpVJWF4F.js`
(bundle `storage-Dd9GkW6m.js`) · **Staging uniquement**

## 0. Le correctif est bien en ligne — vérifié, pas supposé

Avant de mesurer, j'ai téléchargé le bundle servi par le staging et compté le
littéral introduit par le correctif :

```
storage-Dd9GkW6m.js  ·  "Lesen hat nicht geantwortet"      ×1   ← le correctif
                     ·  "Schreiben hat nicht geantwortet"  ×1   ← la borne d'écriture, déjà là
```

Le correctif de `lot-verwaltung-persistenz` est donc **réellement servi**.

## 1. Verdict : ROUGE — le geste ne persiste toujours pas

Geste rejoué : **S013 « Dokument hinzufügen »** sous `p-rolle-verwaltung`,
sur **le même sujet, le même type et les mêmes dates** que le geste déjà
mesuré en échec (M01 Alice Muster · Prüfungsschein 150 SA Sakra ·
2026-09-21 → 2027-11-02). C'est un **geste dans l'écran**, pas un semis.

| Observation | Valeur |
|---|---|
| Type proposé par le registre | **oui** (sélectionné) |
| Toast après Speichern | **aucun** |
| Ligne visible juste après le clic | **non** |
| Documents au dossier, avant | 0 |
| Documents au dossier, après rechargement complet | **0** |
| **Persistance** | **NON** |

Attente portée à 4 s après Speichern (le relevé du 24.10 n'attendait que
1,5 s) : cela ne change rien.

**Mon correctif ne corrige donc pas ce défaut.** Il ferme un vrai trou,
prouvé au banc (une lecture sans réponse garait la file d'une clef), mais ce
trou n'était pas — ou pas seulement — la cause de ce blocage-ci. Je le dis
net : l'hypothèse que j'ai corrigée n'était pas la bonne.

## 2. Mais le relevé réseau déplace la question

Journal des écritures pendant le geste (méthode, chemin, statut — jamais de
corps, jamais d'en-tête) : **34 écritures, toutes en 200** :

| n | méthode | chemin | statut |
|---|---|---|---|
| 29 | PATCH | `/rest/v1/app_state` | 200 |
| 5 | POST | `/rest/v1/rpc/glocke_senden` | 200 |

Le relevé du 24.10 lisait cela comme « **zéro** requête vers la ressource
métier, seules des écritures **annexes** `glocke_senden`/`app_state`
partent ». **Cette lecture est probablement fausse, et c'est important.**

Depuis le **ROLLBACK du 24.07** (`repository.js` : « le miroir vers les
tables est COUPÉ par défaut ; **le KV redevient l'unique magasin** »), il
n'existe plus de table `dokument` ni `personalakte` à voir passer. Tout l'état
métier vit dans le **KV**, et le KV est servi par **`app_state`**. Autrement
dit : `app_state` **n'est pas une écriture annexe — c'est la ressource
métier**. Chercher une requête vers `/rest/v1/dokument` revenait à guetter
une table que l'application n'utilise plus.

Il ne faut donc pas conclure « rien ne part » : **29 écritures partent et
réussissent**. La vraie question devient : **quelle CLEF** chacune porte, et
`state:verwaltung` est-elle du nombre ?

Mon instrument ne peut pas encore le dire : il enregistre `u.pathname` et
**laisse tomber la query**, or c'est la query qui porte la clef
(`?key=eq.state%3Averwaltung`). C'est une limite de ma mesure, pas un
résultat.

Deux issues possibles, et elles mènent à des défauts très différents :

- **(a) aucune PATCH ne porte `state:verwaltung`** → l'écriture ne part
  vraiment jamais : le blocage est en amont du réseau, et il reste à trouver
  (ma piste de la file gelée est alors épuisée, puisque le correctif ne
  change rien).
- **(b) une PATCH porte `state:verwaltung` et rend 200** → l'écriture
  **part et réussit**, et la pièce disparaît quand même. Le défaut serait
  alors un **écrasement** : 29 PATCH sur `app_state` en quelques secondes,
  c'est une **rafale**, et un autre écrivain peut réécrire `state:verwaltung`
  par-dessus avec un état qui ne contient pas la pièce.

La rafale `app_state` est précisément l'une des racines architecturales que
la coordination avait nommées d'avance. La mesure suivante tranche entre (a)
et (b).

## 3. Ce que je ne conclus pas

Je ne retire pas le correctif : le trou qu'il ferme est réel et prouvé au
banc (file d'une clef garée pour toujours par une lecture sans réponse, 4
rouges / 6 verts sans lui, 10 verts avec, suite entière au socle). Mais il ne
faut pas le présenter comme le correctif de **cet** écart : **il ne l'est
pas**, la mesure par le geste vient de le dire.

## 4. Preuves

`evidence/temps4-geste-25-10/` : `1-avant.png`, `2-formulaire-rempli.png`,
`3-apres-speichern.png`, `4-apres-rechargement.png`, `mesure.json`
(les 34 écritures avec leur horodatage et leur statut).
Script : `scripts/sim5/kw45-temps4-geste-25-10.mjs`.
