# Schulung côté Verwaltung — mesure en lecture seule

> Ordre de le propriétaire, §0 bis (`780b40e76`, 23.10 à 05 h 29) : « quand un schulung
> est pris pour un mitarbeiter il doit etre benacherichtigt.. et le jour du
> schulung il ne doit paspouvoir etre planifier ».
>
> **Lecture seule. Rien corrigé.** Mesuré sur `origin/sim5/kampagne`, la
> référence que les consignes désignent pour « le code que l'écran sert
> vraiment ».

**5 trous.** Et beaucoup d'acquis : l'avis au Mitarbeiter **existe déjà** pour la
création **et** la modification, le push **existe**, et la Gruppenschulung « * »
est couverte dans **quatre** lecteurs. Les trous sont tous sur les bords.

---

## Réponse directe aux trois questions posées

### ① `schulungSpeichern` traite-t-il la modification et l'annulation ?

**La modification : OUI.** `repository.js:1833` `const alt = s.id && S.schulungen.find(…)`,
puis fusion `{ ...alt, ...felder }` et remplacement par `map` (l.1850-1853). Et
l'avis part aussi sur une modification : `melde(schulungAngekuendigtNotif(neu))`
(l.1884) est appelé **sans condition sur `alt`**, avec un commentaire qui dit
pourquoi — la garde de répétition de `sende` fait qu'un simple passage à
« bezahlt » ne refait sonner personne, tandis qu'une **période déplacée**
prévient à nouveau. C'est exactement ce que l'ordre demande.

**L'annulation : NON.** Elle a sa propre porte, `schulungLoeschen(id, { grund,
akteur })` (l.1907). Et il y en a une **troisième** :
`schulungWiederherstellen({ id, grund, akteur, drole })` (l.1940).

> **Conséquence pratique pour le preneur (O4) : il y a TROIS portes à brancher,
> pas une.** Brancher l'avis sur `schulungSpeichern` seul laisse l'annulation et
> le retour muets.

### ② Chaque Schulung inscrite à un MA pose-t-elle sa clé dans `schulungsSperren` ?

**Oui pour toute Schulung DATÉE**, et proprement :

- `schulungsSperren` (`logic.js:741-753`) parcourt la période **jour par jour**
  de `von` à `bis` et pose `` `${wer}|${jour}` `` ;
- les deux graphies sont ramenées à une seule vérité : `schulungSpeichern` écrit
  `von`/`bis` **et** `datum`/`bisDatum` aux mêmes valeurs (l.1776-1788), et le
  commentaire raconte le défaut déjà corrigé (« l'écran annonçait *vorbei*
  pendant que `schulungsSperren` refusait encore l'homme deux jours de plus ») ;
- une période **à l'envers** est refusée à la porte (`schulungFehler`, l.711-713),
  leçon déjà apprise : elle faisait sauter la Schulung entière
  (`if (… bis < von) continue`), « elle coûtait, elle s'affichait, et elle ne
  bloquait personne » ;
- la suppression **déménage** la pièce dans `schulungenPapierkorb` au lieu de
  poser un drapeau — et le commentaire l.1899-1906 nomme la raison exacte :
  un `geloescht:true` laissé dans la liste « aurait fait mentir CINQ lecteurs ».
  Le verrou tombe donc juste, et le retour le repose.

**Non pour une Schulung SANS DATE** → trou ⑤ ci-dessous.

### ③ La Gruppenschulung « * » est-elle couverte ?

**Oui, et dans quatre lecteurs** — mesuré, pas supposé :

| lecteur | où | comment |
|---|---|---|
| `schulungsSperren` | `logic.js:745` | `const wer = s.mitarbeiterId \|\| ALLE` → pose `*\|<jour>` |
| `inSchulung` | `logic.js:801` | lit la clé **nominative d'abord**, puis `*` — l'ordre du n°425, pour que le motif affiché soit le bon |
| `kommendeSchulungen` | `logic.js:825` | `s.mitarbeiterId ? s.mitarbeiterId === maId : !!maId` — décision 19 de le propriétaire, « par tête » |
| l'avis | `ereignisse.js:1925,1927` | `an: "ma:*"` et un morceau `{ t: "alle" }` dans `textTeile` |

`ALLE = "*"` (`logic.js:740`). Et `einsatzsteuerung/logic.js:402-411` consomme
déjà la même paire, en disant explicitement qu'elle respecte l'ordre de
`inSchulung` « pour que le motif affiché soit le même des deux côtés ».

---

## Les cinq trous

### ① `schulungLoeschen` ne prévient PERSONNE

L'ordre est explicite : « une modification **ou une annulation** de la Schulung
le prévient de la même façon ». Mesuré : `schulungLoeschen` (l.1907-1932) écrit
le Verlauf (`spure`, aktion `schulung_geloescht`) et **rien d'autre**. Aucun
`melde`, aucun `sende`. Une formation annulée libère les journées de l'homme et
il ne l'apprend **jamais** — ni lui, ni le bureau.

### ② `schulungWiederherstellen` prévient le BUREAU, pas l'homme

l.1968-1973 : `sende({ an: "dispo:verwaltung", typ: "schulung_wiederhergestellt" … })`.
Le destinataire est la Verwaltung. Or le commentaire de la fonction elle-même
(l.1935-1938) écrit : « ④ cloche à la Verwaltung (le coût revient au
récapitulatif, **et l'homme redevient « in Schulung » sur la période**) ». Ses
journées se referment, et la cloche part ailleurs.

### ③ Ni LIEU ni HEURE dans le modèle d'une Schulung

L'ordre demande l'avis « avec **la date, le lieu et l'intitulé** ». Les champs
écrits par `schulungSpeichern` (l.1770-1804) sont : `mitarbeiterId`, `thema`,
`von`, `bis`, `datum`, `bisDatum`, `ablaufAm`, `baustelle`, `stundenProTag`,
`kosten`, `bezahlt`, `notiz`. **Aucun `ort`, aucun `uhrzeit`.**

Et le texte de l'avis le reflète : `` `${thema} · ${von}–${bis}` ``
(`ereignisse.js:1935`). Le lieu ne peut pas être annoncé — il n'existe pas.
`baustelle` ne le remplace pas : c'est l'**imputation du coût** (S23, « vide =
coût général »), pas un lieu de rendez-vous.

### ④ L'émetteur ne voit JAMAIS si l'avis est parti

L'ordre demande : « l'émetteur voit que l'avis est parti (**ou pourquoi pas**) ».
Mesuré, `repository.js:55-59` :

```js
async function melde(n) {
  if (!n) return;
  try { await notificationsRepository.sende(n); }
  catch (e) { console.warn("[verwaltung] notification", e); }
}
```

L'échec est avalé dans un `console.warn`, la fonction ne rend **rien**, et
`schulungSpeichern` ne lit pas son retour (l.1884 `await melde(...)` sans
affectation). À l'écran, `speichern` ne dit que « ✓ Schulung gespeichert »
(`VerwaltungBereich.jsx:1529`). Un avis qui n'est pas parti est donc
indistinguable d'un avis parti.

*À noter, parce que c'est la même famille que ma trouvaille ⑦ sur la tolérance
Kraftstoff, mais en sens inverse* : ici le `try/catch` est **juste** — un avis
muet ne doit pas faire échouer l'inscription. Ce qui manque n'est pas la garde,
c'est **le retour**.

### ⑤ Une Schulung SANS DATE s'enregistre, et elle est doublement muette

`schulungFehler` (`logic.js:694-714`) n'exige **que** `thema`. À l'écran, le
champ `von` est un `DatumFeld` sans contrainte (`VerwaltungBereich.jsx:1596`) et
rien ne conditionne l'enregistrement. Donc une Schulung sans date **passe**, et
alors :

- `schulungsSperren` l.744 — `if (!s || !s.datum) continue;` → **aucune clé de
  verrou** ;
- `kommendeSchulungen` l.825 exige `s.datum` → **absente de la liste à venir** ;
- `schulungAngekuendigtNotif` l.1920 — `if (!id || !thema || !von) return null;`
  → `melde(null)` sort aussitôt → **aucun avis, aucun push** ;
- mais elle **s'affiche** dans la liste et son `kosten` **entre dans le
  récapitulatif**.

Une formation qui coûte, qui se voit, qui ne verrouille rien et dont personne
n'est prévenu. Les trois lecteurs sont cohérents entre eux — c'est la **porte**
qui laisse entrer la pièce incomplète.

---

## Ce qui est DÉJÀ LÀ, et que je ne compte pas comme trou

- **L'avis au Mitarbeiter existe**, pour création et modification, avec garde de
  répétition, priorité `wichtig`, `textTeile` traduisibles et un `ziel` vers le
  profil (jamais vers le Wochenplan — n°33, « on ne réclame pas une lecture à
  quelqu'un qui n'a nulle part où la faire »).
- **Le push existe** : `sende` miroite vers le push (`pushSpiegeln`,
  `notifications/repository.js:1615` et `:1640`), et seuls les avis **écrits**
  partent au miroir (l.933) — donc un avis inchangé ne repousse pas. Les gardes
  de lecture `hatPushSubscription` / `istPushKetteBereit` existent aussi.
- **L'écran annonce déjà la règle** de non-planifiabilité :
  « Während der Schulung (von–bis) ist der Mitarbeiter NICHT planbar — die
  Planung verweigert die Zuweisung mit Grund und Daten. Die Tage zählen als UP
  im Nachweis. »

## Trois hypothèses à MOI, réfutées par la mesure

Je les écris parce que chacune aurait fait un faux trou.

1. **« Une Schulung sans Mitarbeiter verrouille toute la maison par
   accident »** — `schulungSpeichern` écrit `mitarbeiterId: s.mitarbeiterId || null`
   et `schulungsSperren` lit `s.mitarbeiterId || ALLE`, donc un champ vide pose
   bien `*|<jour>`. **Mais l'écran NOMME le cas** : le libellé est
   « Mitarbeiter (leer = alle) » et l'option vide lit
   « — alle / Gruppenschulung — » (`VerwaltungBereich.jsx:1590-1592`). C'est un
   choix étiqueté, pas un oubli possible.
2. **« Le push manque »** — réfuté : `pushSpiegeln`, ci-dessus.
3. **« La demi-journée est mal gérée »** — l'ordre dit : « une Schulung sur une
   demi-journée ne bloque que son créneau **si la maison porte l'heure, sinon la
   journée** ». Mesuré : la maison porte une **durée** (`stundenProTag`, n°469,
   0 à 24 h) et **aucune heure de début**. Le repli de l'ordre s'applique donc,
   et verrouiller la journée entière est **exactement** ce que le code fait.

## Note de contexte, PAS un trou

La porte n'a aucune garde sur `mitarbeiterId` : un appelant **programmatique**
(un import, un autre module, une reprise de données) qui omet le champ poserait
un verrou maison-entière sans un mot. L'écran est clair ; la porte ne l'est pas.
Je ne le compte pas comme trou parce qu'aucun appelant de ce genre n'existe
aujourd'hui — mais c'est une ligne de garde à trois mots si quelqu'un en ajoute.

## La limite de cette mesure, dite explicitement

On m'a demandé `modules/verwaltung` (repository.js, VerwaltungBereich.jsx), et je
m'y suis tenu. **L'exigence (2) de l'ordre — la serrure du plan elle-même — ne
vit pas ici** : elle vit dans `darfEingeplantWerden` / la chaîne `abwesenheit`,
dans `App.jsx` pour le motif, et dans `einsatzsteuerung`. Ce que j'ai mesuré de
ce côté-là, et c'est tout ce que ma mesure permet d'affirmer : la Verwaltung
**fournit** la bonne paire (`schulungsSperren` / `inSchulung`), et
`einsatzsteuerung/logic.js:402-411` la **consomme** déjà en respectant l'ordre
nominative-puis-groupe. Savoir si **toutes** les portes d'écriture du plan
passent par là n'est pas dans mon périmètre et je ne l'affirme pas.
