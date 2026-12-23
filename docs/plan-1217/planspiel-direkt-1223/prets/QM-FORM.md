# QM-FORM : la forme des données du Quality Manager (C4-LOTS-VILLE et A2)

Ordre : `CHEF-1859-QM.md`. **Un seul calcul pour les trois écrans** (ville, QM-Übersicht, Mein digitaler Zwilling).

## 1. La fonction, pure
`src/modules/audit/qmLeitwerk.js` : `qmLeitwerk(eintraege, { heute, abweichungen }) → { v, lage, satz, n, ue, teile }`

- `eintraege` = **les entrées de la file unique**, déjà lues : dans l'app `entscheidungenFuer("qm", welt)` ; dans la ville `FILES.qm.faelle`, qui a la même forme (`faktAlsEintrag`). `null` = pas lu. Je prends la liste et non `welt`, parce que la ville n'a pas de `welt`.
- `heute` = « 2026-12-24 ». La fonction ne lit ni heure, ni réseau.
- `abweichungen` = `state:nichtkonformitaeten` (liste), ou `null` = pas lu.

| Champ | Sens |
|---|---|
| `lage` | `rot` (sécurité), `gelb` (en retard ou ouvert), `ok`, `ng` (pas lu) |
| `satz` | la réponse à « Läuft alles so, wie es soll? » |
| `n`, `ue` | cas ouverts, cas en retard |
| `teile[]` | `{ teil, name, gelesen, zahl, ue, faelle, leer }` ; `gelesen:false` donne `zahl:null`, jamais 0 ; `leer` = la phrase quand il n'y a rien |

**Un cas** : `{ id, regel, teil, art, was, wen, wo, tag, seit, bis, ueberfaellig, warum, sonst, wer, tun, ziel:{ view, anker }, stueck, schwere, quelle }`
- `art` = nom court de la règle, pour ranger une liste longue. `wer` = le profil qui doit agir. `stueck` = nombre de choses dans ce cas (`anzahl`), sinon 1.
- **`zahl` = nombre de cas = nombre de lignes de la liste.** `stueck` est écrit sur la ligne, il n'est pas ajouté au total.
- Un champ inconnu est `null`, l'écran dit « nicht eingetragen ». Rien n'est deviné.
- Ordre partout : en retard, puis `bis`, puis `id`.
- Une règle que personne n'a rangée va dans `teil: 0`, « Noch nicht eingeordnet », visible.

## 2. Parties du lot 1
1 Zuerst: Sicherheit · 2 Wo wird vom Ablauf abgewichen? · 3 Abweichungen und Maßnahmen · 5 Nachweise und Dokumente. Lot 2 : 4, 6, 7.

## 3. Gestes depuis la ville
La page envoie le message qui existe : `{ art:'geste-oeffnen', nr, pfad }`. Pour le QM, un champ de plus :
- `qm: { tun:'abweichung', titel, baustelle, tag, objekt, quelle }` : l'app ouvre « Abweichung erfassen » déjà remplie. Rien n'est écrit sans le Ja.
- `qm: { tun:'nachfassen', fall, wer, titel }` : l'app ouvre la feuille « Nachfassen » pour ce cas.

L'app pose la marque `sessionStorage['josan-planspiel-qm-an'] = '1'` quand elle sait lire ce champ. **Sans la marque, la ville ne montre pas ces deux boutons**, seulement celui qui ouvre l'écran du cas.

## 4. Qui fait quoi
| C4-LOTS-VILLE | A2 |
|---|---|
| la fonction et son banc, la pièce `qm` du calcul direct, la page | la QM-Übersicht et Mein digitaler Zwilling lisent la même fonction |
| les boutons et le message | la marque, la feuille « Abweichung » remplie, la feuille « Nachfassen » |
| couleurs de la ville | sources des parties 4, 6 et 7 (Kontrollen, Audit, Wochenbericht) |
