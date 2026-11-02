# A14 → O1 : les clés i18n de la porte, exactement

*Demandé par la coordination le 22.10.2026 à 21 h 47 UTC : « envoie à O1 la
liste exacte des messages d'erreur de ta porte pour l'i18n en 5 langues, en
l'écrivant dans fix/ si ton canal est fermé ». Mon canal `send_message` est
fermé (`elevated_session_untrusted_device`, trois refus) : voici le fichier.
La même liste figure au §« LA LISTE POUR O1 » de
`ABW-A14-PORTE-ET-GESTE.md` ; celui-ci est là pour qu'elle soit trouvable
sans lire 196 lignes.*

La porte est `aktenRepository.punktGeprueft`,
`src/modules/projekte/repository.js`. Elle jette trois refus, et un seul
chemin les affiche : l'écran les passe par `geste()` →
`schreibFehlerText(e)` → `tt(e.message)`. **Le message EST la clé** — d'où
le fait qu'aucun des trois ne soit interpolé, et qu'un banc le garde
(`sim5-a14-die-pforte-zeichnet-ab`, clause « ses refus sont des phrases
CONSTANTES »).

## À FAIRE : deux clés

Relues à la source, caractère par caractère (umlauts et ponctuation compris).

**1.** `Keine Berechtigung: einen Punkt der Checkliste zeichnet nur ab, wer Projekte schreiben darf.`
> *Sens, pour que la traduction ne dérive pas :* refus de droit. Visé n'est
> pas « tu n'as pas le droit d'être ici » mais « abzeichnen un point de la
> Checkliste demande le droit d'écrire les projets ». Le mot `abzeichnen` est
> celui de la note 29 : viser, contresigner — pas « cocher ».

**2.** `Dieser Punkt hat keinen Schlüssel: ohne ihn wüsste niemand, was abgezeichnet wurde.`
> *Sens :* garde-fou interne. Un point sans clé stable ne peut pas être rangé,
> et le viser quand même donnerait une attestation sur rien. Celui qui lit ce
> message ne peut rien y faire lui-même : il doit remonter le défaut.

## DÉJÀ FAITE : la troisième, rien à faire

**3.** `Für diese Baustelle gibt es keine Akte: ein Punkt wird erst nach dem Anlegen der Akte abgezeichnet.`

Les cinq langues sont posées (`src/i18n.auto.js`). Pas par courtoisie : **mon
geste affiche cette même phrase lui-même**, avant d'appeler la porte, quand la
grappe n'a pas encore de dossier — donc elle passe par un `tt("…")` littéral
de `PhaseCSchirme.jsx`, et la garde des cinq langues serait partie au rouge
sur mon propre code. Une phrase, une traduction : ne la doublez pas.

Pour mémoire, les trois textes de mon geste que j'ai posés dans les cinq
langues : `Punkt abgezeichnet`, `Prüfung zurückgenommen`, et celle-ci.

## Et une chose qui N'EST PAS d'A14, mesurée en passant

Les deux refus plus anciens du **même fichier** portent leur `drole` **dans le
texte** :

```js
const aktenRechtFehlt = (drole) => new Error(
  "Keine Berechtigung: das AKTE-Register schreibt nur, wer projekte schreiben darf (" + String(drole || "ohne Rolle") + ")");
const akteAnlegenRechtFehlt = (drole) => new Error(
  "Keine Berechtigung: das Anlegen einer Akte ist für dieses Profil nicht freigegeben (" + String(drole || "ohne Rolle") + ")");
```

Interpolés, ils ne sont la clé d'aucun dictionnaire : ils sortent **en allemand
nu** par le même chemin que les miens (`akteAnlegen` et `entwurfLegen` les
affichent). Ce n'est pas un défaut d'A14 et **je ne les ai pas touchés** — les
corriger changerait le message de deux portes existantes et leurs bancs. Si la
coordination en fait un ABW, le correctif a une forme connue : sortir le
`drole` du texte et le passer à côté, comme le fait n'importe quel toast qui
concatène `tt(…)` et une donnée.
