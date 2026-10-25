# Chantier D (M3-HARMONIE) — motivations de M4, en bloc

Doctrine (concept M6, 12.10.2026) : une couleur de DONNÉE ne se corrige pas, elle se motive — zéro
changement de code tant qu'elle est déjà au jeton. Ce fichier porte les motivations de ma part
(`src/modules/**`), groupées plutôt que répétées occurrence par occurrence.

## 1. La famille `Kpi()` — `.ka`/`.kv`, ~560 occurrences, klasse INFO

**Fichiers** (tous `src/modules/**/components/*.jsx`) : `dateien/BaustellenPostfach.jsx`,
`datencenter/DatencenterView.jsx`, `diagnose/DiagnoseView.jsx`, `durchfuehrung/DurchfuehrungBoard.jsx`,
`kraftstoff/LeitstandBericht.jsx`, `ln/LnManagementView.jsx`, `ln/RechnungAbgleich.jsx`,
`material/MaterialVerfolgung.jsx`, `unterkunft/UnterkunftUebersicht.jsx`, `verlauf/VerlaufView.jsx`.

**Le motif.** Chaque module redéfinit sa propre petite fonction `Kpi({ l, v, c })` (ou l'inscrit en
JSX direct) qui pose `<div className="ka" style={{ background: c || C.ink }} />` — la pastille de
couleur d'un indicatif-clé, suivie de sa valeur. La couleur `c` reçue est TOUJOURS un membre de `C`
(`C.ink`, `C.blue`, `C.amber`, `C.green`, `C.red`, `C.slate`…), importé de `../../../styles.js` : ce
n'est pas une couleur en dur, c'est un jeton choisi À L'EXÉCUTION selon la DONNÉE qu'il représente
(un type de KPI, un état « bereit »/« problem », un montant positif/négatif). Vérifié par grep sur les
dix fichiers : zéro occurrence d'un hex ou d'un `rgb()` littéral passé à `Kpi`/`.ka`/`.kv` — la
tokenisation est déjà complète.

**Verdict : INFO confirmé, zéro correctif.** Le balayage M3 les classe en `couleur_en_dur_en_ligne`
parce que la couleur est posée en STYLE INLINE (un fait structurel — elle dépend d'une donnée connue
seulement à l'exécution, donc ne peut pas vivre dans une règle CSS statique) et non parce qu'elle
duplique un jeton en dur. La classe `.ka`/`.kv` elle-même (position, taille) vit dans `styles.js` et
n'est pas en cause ici.

## 2. `einsatzsteuerung` — les deux teintes qui RESTENT en dur, et pourquoi

**Fichier** : `src/modules/einsatzsteuerung/components/GeoLauf.jsx:200`.

`style={{ color: s.offen ? "#B0893C" : "#3E7A4C" }}` — ces deux valeurs restent, volontairement,
après le correctif du même fichier (commit `fdf036af0`, `#A2332F`→`C.red` et `#3C6598`→`C.blue` dans
GeoLauf/AdressenErfassen, qui ÉTAIENT des duplications exactes). `#B0893C` est proche de `C.amber`
(`#8A5119`) sans lui être égal ; `#3E7A4C` est proche de `C.green` (`#376E44`) sans lui être égal non
plus. `styles.js` porte la trace d'un changement DÉLIBÉRÉ de `C.amber` le 04.09.2026 (K-1902, de
`#B06A22` à `#8A5119`, pour le contraste) — rien ne prouve que `#B0893C` soit un reliquat de cette
même histoire plutôt qu'une teinte choisie à part. Remplacer sans preuve changerait une intention que
je ne connais pas : ce n'est pas la doctrine du jeton dupliqué, c'est le doute qui ne corrige pas.

**Verdict : laissées en dur, nommées, non corrigées.** Si une session future établit que ces deux
valeurs DEVAIENT être `C.amber`/`C.green` (par exemple une capture d'écran antérieure au changement
K-1902 montrant la même teinte), le correctif est le même geste qu'au commit `fdf036af0`.

## Ce qui n'est PAS dans ce fichier

Les corrections de code (hex EXACTEMENT égal à un jeton) sont déjà commitées, pas motivées ici :
`GeoLauf.jsx`/`AdressenErfassen.jsx` (commit `fdf036af0`) et `src/main.jsx` (badge de staging, commit
suivant). Les groupes dont la cause trace à `styles.js` ou `src/legacy/App.jsx` ne sont pas repris
ici : ils sont à M6 et K14 respectivement, déjà signalés par message.
