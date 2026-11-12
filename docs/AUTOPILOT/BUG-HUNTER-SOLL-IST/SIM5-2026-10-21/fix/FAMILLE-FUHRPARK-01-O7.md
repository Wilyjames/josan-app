# FAMILLE-FUHRPARK-01 · O7 — la liste déjà ouverte, après une écriture réussie

Ligne **O7** (le serveur et les avis), branche `sim5/korrektur-o7`.
Périmètre : `koordination`, `todo`, `chat`, `anschlaege`, `notifications`,
`verlauf`, `assistent`, `smart`, `ketten`, `erfahrung` ; `supabase/migrations` ;
`supabase/functions`.

## D'où vient la recherche

L'écart d'origine a été **vu à l'écran du staging** par le train Fuhrpark
(`BROWSER_STAGING`, `p-rolle-fuhrpark`, build `index-DDW1eYaE.js`), trois fois
sur trois écrans, et corrigé par O6 (`536eb7bf8`,
`src/modules/fuhrpark/hooks.js:24-33`). Sa cause, telle qu'O6 l'a écrite :
l'emballage d'écriture d'un hook de module **rendait la main dès que l'écriture
était passée, en ayant seulement DEMANDÉ une relecture** (`invalidateQueries`,
qui part et ne s'attend pas) ; l'écran enchaîne au retour de l'action
(`setForm(null)`, `setEdit(null)`, un toast) et se repeint donc sur le magasin
de requêtes **tel qu'il est à cet instant**, c'est à dire sur l'état d'AVANT
l'écriture. Une écriture réussie qui ne se voit pas, et que l'utilisateur
retente.

Ce document cherche **le même motif dans mon périmètre**. Il ne prétend à aucune
preuve d'écran de son côté : la relecture d'écran qui FERME ces écarts appartient
aux lignes de mesure, après intégration (voir « Ce qui reste nommé »).

## Les candidats, et ce qu'il fallait pour en être un

Le critère est celui du brief, et il a **deux** moitiés, pas une :

1. un geste d'écriture qui **rend la main avant que la relecture de la liste
   affichée soit faite**, et
2. **un écran qui enchaîne sur ce retour**.

Un emballage qui n'attend pas, mais dont aucun écran ne lit le retour, ne se
voit nulle part ; un écran qui enchaîne sur un geste dont la liste se relit
autrement non plus. Les deux moitiés ont été lues au source pour chaque
candidat, et aucune n'a été supposée depuis la forme du code.

| | module | l'emballage | l'écran qui enchaîne | verdict |
|---|---|---|---|---|
| ① | `koordination` | `aktion`, `hooks.js:60-64` — partagé par ses **25** portes d'écriture | `TeamleiterBereich.jsx:1312` `setForm(null)` après `await ko.zielSpeichern` ; `:998-1000` le toast après `await ko.todoSpeichern` | **ÉCART** |
| ② | `todo` | `aktion`, `hooks.js:24-28` — même file de cache `["koordination"]` | `TodoEcke.jsx:802-804` `setForm(false)` après `await td.todoSpeichern` | **ÉCART** |
| ③ | `chat` | cinq gestes qui appellent `refresh()` sans l'attendre, `hooks.js:45-72` | `MaChatSchichten.jsx:341-343` `setBearbeite(null); setEntwurf(""); setHinweis(null)` | **PAS UN ÉCART** (mesuré) |
| ④ | `anschlaege` | `refetch()`, `hooks.js:100` — lance les DEUX relectures sans les attendre | `SchwarzesBrett.jsx:147-149` `setTitel(""); setText(""); …` ; `:245` `setBearb(null)` | **ÉCART** |
| ⑤ | `smart` | `geste`, `hooks.js:20-24` (Wörterbuch) et `:75-80` (Dossiers) | `App.jsx:6031` (le toast de refus) ; `App.jsx:4960-4962` `dossierZu()` après `await smartDossiers.ketteVermerken` | **ÉCART** |
| ⑥ | `notifications` | les cinq gestes **sans** avance optimiste, `hooks.js:97,107,110,114,118` | `NotificationBell.jsx:204-211` le toast « ↩ Entscheidung ändern — Erledigt » | **ÉCART** |

Et les candidats écartés **avant** le banc, chacun sur une lecture, pas sur une
impression :

- **`verlauf`, `assistent`, `ketten`** : aucun `useQuery`, aucun `queryClient`
  dans tout le module. Il n'y a ni liste en cache ni emballage d'écriture — rien
  à attendre, donc rien de cette famille. **PAS UN CANDIDAT.**
- **`erfahrung`** : `hooks.js` lit (`useErfahrungsQuellen`,
  `useErfahrungLageQuellen`) et n'écrit pas. **PAS UN CANDIDAT.**
- **`smart` / `useBilanzWochen.vormerken`** (`hooks.js:51-55`) : l'emballage
  n'attend pas non plus, mais **aucun écran n'enchaîne sur son retour**. Son
  unique appelant est `App.jsx:4637-4639`, dans un `useEffect`, avec un seul
  `.catch` : c'est un instantané automatique, pas un geste dont l'écran peint le
  résultat. La seconde moitié du critère manque. **PAS UN ÉCART.**

### ③ `chat` — pourquoi il ne rougit pas, lu au source

Le banc le mesure et il **passe**, sur le code non corrigé. La raison est dans
la porte, et elle a été lue, pas devinée :

- `kv.senden` **invalide lui-même la clef affichée** à sa dernière ligne
  (`repository.js:376`, via `invalidate()` `l.60-69`, qui porte `chatQK(konvId)`).
  La relecture part donc **un retour de porte plus tôt** que dans les autres
  modules, où seul le hook invalide.
- et la façade qui suit **attend** ensuite, pour un fil de chantier
  (`istBaustellenFaden`, `logic.js:508-514`, vrai pour tout id qui ne commence
  ni par `d_` ni par `a_`) : `schreibRechteAusStammdaten()` (`l.879-882`, un
  `sGet` complet) puis `laeuteAlle(...)` — autant d'allers-retours de magasin
  **avant** que l'action rende la main. La relecture a atterri entre-temps.

**Je ne corrige donc rien ici** : pas de rouge, pas de correctif. Mais la
protection est **incidente**, et c'est dit plus bas dans « Ce qui reste nommé » :
elle tient au fait que cette porte-là travaille longtemps après avoir invalidé,
pas au fait qu'elle attende sa relecture.

## Le correctif

Exactement celui d'O6, porté aux cinq emballages qui ont rougi. **La relecture
est attendue**, et un refus de relecture ne fait jamais dire « échec » à une
écriture passée :

```js
const refresh = () => queryClient.invalidateQueries({ queryKey: [...] })
  .then(() => {}, (e) => console.warn("[...] Auffrischung", e));
const aktion = (fn) => async (...args) => {
  const r = await fn(...args); await refresh();
  return r;
};
```

| fichier | ce qui change | lignes |
|---|---|---|
| `src/modules/koordination/hooks.js` | `refresh` attendu dans `aktion` — les 25 portes du module d'un seul geste | 3 remplacées, 3 rendues, **158 avant comme après** |
| `src/modules/todo/hooks.js` | idem, `aktion` | 3 / 3, **44 avant comme après** |
| `src/modules/anschlaege/hooks.js` | `refetch` devient un `Promise.all` des deux relectures, attendu aux 5 points d'appel | 6 / 6, **232 avant comme après** |
| `src/modules/notifications/hooks.js` | `refresh` attendu dans `geste` **et** dans les cinq gestes sans avance optimiste | 7 / 7, **130 avant comme après** |
| `src/modules/smart/hooks.js` | `refresh` (et `koordAuch`) attendus dans les deux `geste` | 8 / 8, **95 avant comme après** |

Trois propriétés, et aucune n'est accessoire :

- **l'attente** ferme les cinq modules : quand l'action rend la main, la liste
  déjà ouverte porte le nouvel état ;
- **le refus de relecture ne remonte pas** : il se dit à la console, il ne
  devient pas un toast rouge sur une écriture qui a réussi. Le banc le mesure
  (clause ⑦) — et avant le correctif, ce refus partait même en **rejet non
  capturé**, ce que la sortie rouge montre ;
- **un vrai refus d'écriture traverse** comme avant, et l'action rend toujours
  ce que la porte a écrit (clauses ⑦ et ⑧, vertes avant comme après).

Sur `notifications`, l'avance optimiste de la clause 532 (`glockeVorab`) **n'est
pas touchée** : `markGelesen`, `markAlleGelesen`, `bestaetigen` et `ablehnen`
continuent de se voir tout de suite sur leur cloche. Le correctif ne fait
qu'attendre la relecture qui les confirme — et il couvre les cinq gestes qui
n'avaient, eux, aucune avance.

## Le banc

`src/__tests__/sim5-familie-fuhrpark-01-die-offene-liste-nach-der-schreibung-o7.test.jsx`,
huit clauses. Il reprend **les deux pièges** du banc d'O6, qui avait verdi deux
fois sur le code fautif avant de rougir :

- **le magasin double répond en un aller-retour de 15 ms**, jamais dans le tour
  de boucle de l'appel : un magasin qui répondrait dans le tour de boucle de son
  appelant n'existe nulle part. Sans ce fait, le banc mesure une course de
  micro-tâches et verdit sur le code fautif ;
- **« la liste déjà ouverte » est un abonné VIVANT** de la même clef
  (`QueryObserver` + `subscribe`, ce dont `useQuery` est fait) : une requête sans
  abonné n'est pas relue par `invalidateQueries`, et le banc verdirait pour une
  raison qui n'est pas celle de l'écran.

Chaque clause pose les deux questions **dans cet ordre** : l'écriture a-t-elle
abouti (relecture **à froid** du magasin), puis la liste déjà ouverte porte-t-elle
le nouvel état **au retour de l'action**. Le rouge porte donc toujours sur la
VUE, jamais sur la donnée — les cinq messages rouges le disent mot pour mot.

Les actions mesurées sont les **véritables** actions du hook (il est rendu, elles
sont capturées — `renderToStaticMarkup`, l'outil de la maison), et le monde est
posé par les **portes réelles** de chaque module. Aucune dépendance ajoutée.

| | clause | rouge | vert |
|---|---|---|---|
| ① | `koordination`, la tâche dans la liste du Teamleiter | `la liste deja ouverte montre la tache: expected false to be true` | ✔ |
| ② | `todo`, la tâche dans « MEINE AUFGABEN » | `la liste deja ouverte montre la tache: expected false to be true` | ✔ |
| ③ | `chat`, le message dans le fil ouvert | ✔ (ne rougit pas — voir plus haut) | ✔ |
| ④ | `anschlaege`, l'avis au Schwarzes Brett | `le Brett deja ouvert montre l avis: expected false to be true` | ✔ |
| ⑤ | `smart`, le mot accepté au Wörterbuch | `expected 'vorgeschlagen' to be 'angenommen'` | ✔ |
| ⑥ | `notifications`, la marque retirée à la cloche | `la cloche deja ouverte ne montre plus la marque: expected '…' to be falsy` | ✔ |
| ⑦ | une relecture qui échoue ne change pas une écriture réussie en échec | ✔ (+ un rejet non capturé) | ✔ |
| ⑧ | une écriture refusée se dit toujours refusée | ✔ | ✔ |

- rouge : `evidence/FAMILLE-FUHRPARK-01-O7/fix/rouge.txt` — **5 échecs sur 8**
- vert : `evidence/FAMILLE-FUHRPARK-01-O7/fix/vert.txt`

## LAUF 4 — remplacer, jamais insérer

Les cinq fichiers touchés sont cités **par numéro de ligne** par les artefacts du
LAUF 4. Chaque fichier garde donc **exactement son nombre de lignes** (vérifié :
158, 44, 232, 130, 95 avant comme après ; `git diff --numstat` rend `n+/n-` égaux
pour les cinq), et **chaque ligne citée a été relue une par une après la pose** —
non supposée depuis la position :

- `koordination/hooks.js` `:45`, `:53`, `:115` — inchangées (`queryKey` de
  `useQuery`, `berichtArchivieren`) ;
- `anschlaege/hooks.js` `:62`, `:119`, `:149`, `:157`, `:170`, `:194` — `:157`
  portait `refetch();` et porte `await refetch();` : **le même acte, à la même
  ligne**. Les cinq autres sont inchangées. (À noter : la citation d'`:157`
  nomme l'appel de `anschlaegeRepository.alsGelesen`, qui vit en réalité à
  `:162` — elle était **déjà** décalée avant ce correctif, qui ne déplace rien.)
- `notifications/hooks.js` `:63`, `:88`, `:89`, `:90`, `:97`, `:113`, `:118` —
  `:97` et `:118` gardent leur acte cité (`notificationsRepository.erinnern`,
  `…ablehnungGrundKorrigieren`) sur leur ligne ; les cinq autres sont
  inchangées ;
- `smart/hooks.js` `:30`, `:85`, `:86` — inchangées (`vorschlagen`, `anlegen`,
  `abgleichen`). Une première version du correctif ajoutait **une** ligne à
  `useDossiers` et décalait `:85`/`:86` ; elle a été resserrée avant toute
  mesure, et le fichier est revenu à 95 lignes.
- `todo/hooks.js` — aucune citation par numéro de ligne.

**`BEFUNDE-M4.jsonl` relu avant de corriger** : ses six constats tenus ouverts
parlent du mois clos d'un Auszug (`unterkunft`), d'une Rechnung stornée et du
verrou de mois qui ne juge que le début (`ln`, deux fois), d'un Vorschuss sans
acte (`antraege`), d'un état de trajet pris pour une présence (`zeitbefund`) et
des deux chemins de `rechnung_zeitraum_zuordnen`. **Aucun ne touche mon
périmètre ni cette famille.**

**Portes touchées : aucune.** Le correctif ne sort d'aucun repository : les
`hooks.js` sont les **appelants** des portes, pas des portes. `src/diagnose/*.json`
n'a pas été touché ; aucun `KRITERIEN`, aucune exemption du Gate Sweep, aucun
plafond.

## Aucun vert perdu

| ce qui a été rejoué | résultat | fichier de preuve |
|---|---|---|
| voisins `koordination` + `todo` + `smart` | 60 fichiers, **1023 verts** | `fix/voisins-koordination-todo-smart.txt` |
| voisins `anschlaege` + `notifications` + `chat` | 75 fichiers, **915 verts** | `fix/voisins-anschlaege-notifications-chat.txt` |
| LAUF 4 (`code-anker-register`, `heritage`, `ecran-ankren-code`) + Gate Sweep (3 bancs) | 6 fichiers, **88 verts** | `fix/lauf4-et-gate-sweep.txt` |
| lint des cinq fichiers touchés + le banc | **0** | |

Soit **141 fichiers et 2026 verts** rejoués, plus les 8 clauses du banc. Aucun
`skip`, aucun `todo`, aucun `it.fails`, aucun délai relevé, aucune assertion
existante affaiblie.

## Ce qui reste nommé

- **L'ÉCRAN N'A PAS ÉTÉ RELU, et ce geste ne le prétend pas.** Aucun compte
  staging, aucun navigateur, aucun déploiement ici. La relecture d'écran qui
  FERME ces écarts appartient aux lignes de mesure, après intégration, sur les
  chemins correspondants : une tâche créée depuis `todos` et relue sans
  recharger ; un Ziel enregistré depuis la Koordination ; un Aushang publié,
  corrigé puis retiré au Schwarzes Brett ; un mot accepté au Wörterbuch ; une
  marque de lecture retirée à la cloche.
- **`chat` est vert par accident, et il faut le dire.** Sa protection ne vient
  pas d'une attente mais du fait que sa porte travaille encore (droits, cloches)
  après avoir invalidé. Le jour où ce travail disparaît — un fil privé, un
  chemin sans cloche, une optimisation — le même défaut revient sans que rien ne
  l'annonce. Je ne le corrige pas : **pas de rouge, pas de correctif**, c'est la
  règle de la campagne. Je le nomme pour qu'une mesure d'écran le regarde.
- **Le même angle mort existe dans `anschlaege.erstellen`** : quand l'annonce a
  des destinataires, le hook attend `notificationsRepository.sendeAlle(...)`
  avant de relire, ce qui peut masquer l'écart comme il le masque dans `chat`.
  Le banc le mesure sans destinataire, donc sans ce masque — et les autres
  chemins du Brett (`loeschen`, `alsGelesen`, `lesungZuruecknehmen`) n'ont de
  toute façon aucune cloche. C'est précisément pourquoi le correctif tient à
  l'emballage et non à la chance.
- **Le bouton attend désormais la relecture**, comme chez O6 : un aller-retour
  de plus sur la même clef, voulu — le geste n'est annoncé fini que lorsque
  l'écran dit vrai. Si une mesure d'écran trouvait cette attente trop longue, la
  suite serait de **fusionner** ce que la porte a déjà rendu plutôt que de
  relire ; c'est un geste bien plus gros, et il ne se fait pas sans qu'un écran
  l'ait demandé.
- **`NotificationBell.jsx:190`** appelle `refresh()` sans l'attendre après avoir
  envoyé une réponse de relais, puis affiche « Antwort gesendet ✓ ». C'est la
  même famille, mais **dans un écran**, pas dans l'emballage : le correctif
  minimal est à la cause, et la cause ici est le composant. Aucun écran ne l'a
  montré ; je le nomme sans y toucher.
- **Aucune migration SQL écrite**, donc aucune à appliquer par le propriétaire.
