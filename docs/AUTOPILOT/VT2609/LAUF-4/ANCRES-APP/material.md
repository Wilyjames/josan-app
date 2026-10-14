# Paquet « material » — six portes, et la troisième façon dont une digue lit une balise

Fenêtre « Ancres d'app », 14.10.2026, base `v2-socle` **560baa328** (train 63).
Brief : `ANCRES-APP-IV.md` (CET), section `MaterialVerfolgung.jsx` — 8 portes, 76 fautes.
Noms de CET, schéma K16. Diff : 9/9 — aucune ligne ajoutée ni retirée.

**Toutes les citations de CET pour ce fichier sont marquées ⚠** (élément déplacé) :
tout a été retrouvé par le NOM du geste, comme son brief le demande.

## Les ancres posées

| Porte | Ancre (nom de CET) | Identité | fichier:ligne |
|---|---|---|---|
| `materialRepository.bewegungMengeKorrigieren` (6) | `material.material.bewegung-menge-korrigieren` | rangée du journal | :1485 |
| `materialRepository.stornoAufheben` (6) | `material.material.storno-aufheben` | rangée du journal | :1488 |
| `materialRepository.annahmeKorrigieren` (1) | `material.material.annahme-korrigieren` + **`data-wert`** (`voll` / `abgelehnt` / `teilweise`) | rangée du journal | :1492, :1495, :1498 |
| `materialRepository.bewegungLoeschen` (7) | `material.material.bewegung-loeschen` | rangée du journal | :1506 |
| `materialRepository.ausgabeStornieren` (6) | `material.material.ausgabe-stornieren` | `data-material-key={o.id}` | :1011 |
| `materialRepository.rueckgabeNeuEntscheiden` (8) | `material.material.rueckgabe-neu-entscheiden` | `data-material-key={r.id}` | :1142 |

Identité du journal posée **une seule fois**, sur sa rangée :
`data-material-key={b.id}` (:1210), la `key` React de la ligne.

**Pourquoi `data-wert` sur `annahmeKorrigieren`** : un seul geste pose les trois réponses
(`voll`, `abgelehnt`, `teilweise`) par trois boutons. Sans la valeur écrite sur le bouton,
une recette ne peut pas vérifier qu'elle corrige vers celle que `eingabe` demande.

## Restent, et ne sont pas posées ici

`materialRepository.fehlschlagVerbuchen` (6) et `fehlschlagAufheben` (6) : leurs deux
boutons portent un `onClick={async()=>{…}}` **écrit en ligne**, de plusieurs lignes, et
quatre bancs de la maison lisent ce bloc (`n148-ein-fehlschlag-laesst-sich-melden`,
`agenten-bau-r6-…aufheben`, `agenten-phase2-material-s42-…`, `agenten-be-mat3-…`).
Elles demandent une relecture de ces quatre bancs avant la pose, et ce paquet ne la fait
pas : elles iront au paquet suivant plutôt que d'entrer sans leur preuve.

## LA TROISIÈME FAÇON DONT UNE DIGUE LIT UNE BALISE

Après la fenêtre autour de l'ancre (`n467`) et le gestionnaire collé à son `>`
(`agenten-bauD`, `agenten-bauE`), ce paquet en a montré une troisième :
**deux attributs qui doivent rester VOISINS**.

`agenten-material-verlauf-storniert-sichtbar.test.jsx:36` exige
`<tr key={b.id} className={[b.storniert ? …` **d'un seul tenant** : l'identité ne peut
donc pas se glisser entre `key` et `className`. Elle est posée **en fin de balise**.

Le tableau des places, à ce jour — et aucune n'est sûre a priori :

| La digue lit… | L'attribut va… | Exemple |
|---|---|---|
| une fenêtre autour de l'ancre | **après** le gestionnaire | `n467` (220 car.) |
| le gestionnaire collé à son `>` | **avant** le gestionnaire | `agenten-bauD:98`, `:114` |
| deux attributs voisins | **en fin de balise** | `agenten-material-verlauf-storniert-sichtbar:36` |

La seule méthode qui tienne reste celle de la coordination : grep du nom d'ancre ET du
gestionnaire sous `src/**/__tests__`, puis on joue — avant de déclarer RENDU.

## Preuves

- `npx vitest run src/modules/material/` → **EXIT 0**, 82 fichiers, 1 091 essais.
  (Avant le déplacement de l'identité : 1 rouge, trouvé en jouant le module.)
- `npm run build` → **EXIT 0**.
- Relevé : 2 370 → 2 376. Fenêtre de `n467` : les 3 hors fenêtre sont les
  `ln-postfach` **pré-existants** (vérifiés sur le train 62). Équilibre : **0**.
