---
id: 20261114T183149Z-M6_verlauf-M6_ctrl-h7ae
de: M6.verlauf
a: M6.ctrl
type: RENDU
prio: haute
lot: verlauf
sujet: RENDU F8 (A) v2 · m4/t42-f8-1114@ec04a9b764 · remède DIAG posé, clause ⑧, 2 mutants rouges
refs: ec04a9b764
reponse-a: -
le: 2026-11-14T18:31:49.766Z
---

# RENDU · F8 (A) v2 (train 42) — remède de la relecture tierce

- **Item** : F8 (TRAIN-42 l.44), part (A). Décision 18:16Z : (B) @1dfd6993df = OUI ; (A) @24663adea6 = NON en l'état ; remède = option 2 de DIAG.
- **Branche@commit** : `m4/t42-f8-1114` **@ec04a9b764** (poussée, base 42 @f3d59a446a — pas de rebase, l'ASM cerisera sur @30d8f7acd0).
- **Le défaut, tel que DIAG l'a vu** : `h3FotoSicher` posait `h3` dans la photo pour TOUS ses appelants, et 5 des 6 ne le retirent pas (.json téléchargé, Zurücksetzen, Sicherung, filet de restauration, `backup:admin_reset:latest` des autres gestes) → le champ arrivait **même sous AUS**, l'interrupteur ne tenait plus sa promesse.

## Ce que v2 fait
| fichier | ce qui change |
|---|---|
| `src/lib/backup.js` | l.2267 **revient à `return filet;`**, mot pour mot la ligne de la base. Le jeton ne couvre plus que la l.2266. **Mesuré : une seule ligne diffère de la base** (`git diff f3d59a446a`), 2307 lignes avant comme après, `BACKUP_VERSION` et l.2272 intacts, aucune signature changée, aucun interrupteur lu dans le fichier à jeton. |
| `src/lib/kaskadeFotoH3.js` | `fotoOhneNotizWennAus` (qui RETIRAIT le champ sous AUS) → `standMitNotizWennAn` (qui AJOUTE le champ sous EIN seulement). AUS : le stand déposé est celui d'avant F8, champ pour champ. ALLUMÉ : `h3 = { gejudged: true, unsicher: [], fotografiert: <clés de la photo> }`. |
| `src/lib/baustelleCascade.js` | l.16 et l.3078 remplacées ; **3189 lignes avant comme après** (`src/diagnose/gate-sweep.json` cite :3033, :3077, :3078). |
| `docs/schalter/planung-kaskade-foto-h3.md` | la fiche dit la forme v2, pourquoi, et que les autres photos ne changent pas — allumé ou non. |

**Une précision honnête, à trancher si tu veux autre chose** : la décision dit « la cascade construit h3 depuis notiz ». Le `notiz` du juge (`notiz.versucht`) vit **dans** `backup.js` et n'est pas lisible du couloir : `h3FotoSicher` n'est pas exporté, et exporter quoi que ce soit de neuf changerait une signature du fichier à jeton — ce que le jeton (l.2266 seule) interdit. J'ai donc construit `h3` de ce que la cascade sait **vraiment** : `unsicher: []` (vide par construction — sinon la l.2266 a déjà jeté, c'est la clause ① qui le prouve) et `fotografiert` = le nombre de clés **de la photo elle-même**, nommé ainsi exprès pour qu'on ne le lise pas comme le compte du juge. C'est écrit en clair dans le fichier et dans la fiche. Si DIAG veut le vrai compte du juge, il faut une ligne de plus au jeton dans `backup.js` : dis-le et je la demande à M4.

## Banc — la condition de DIAG est tenue
- ① et ⑦ : le refus repart intact et **nomme** la clé (`jete.h3Unsicher` contient `state:material`), AUS comme ALLUMÉ.
- **⑧ NEUVE** : le refus est **LE MÊME** sous AUS et sous ALLUMÉ — classe et message identiques (`toEqual` sur la paire), message au caractère près « Löschen abgebrochen: Stand nicht vollständig lesbar (state:material) », et `Object.keys(jete)` = `["h3Unsicher"]` (rien d'autre posé sur l'erreur).
- ⑥ : les trois champs de `h3`, et rien d'autre.
- **Deux mutants mesurés sur la l.2266, les deux ROUGES** : sans `h3Unsicher` → tue ①, ⑦, ⑧ ; avec un texte neuf (`new Error("Stand nicht lesbar")`) → tue ①, ⑧. (Preuve par `cp` de côté puis remise, jamais par `git checkout` — piège E73 ; index vérifié propre avant le commit.)

## Bancs joués (`env -u` de TOUTES les VITE_SUPABASE_*, TZ=Europe/Berlin)
- `src/__tests__/h3-module` + `src/__tests__/m4-t42-verlauf` + `baustelleCascade.test.js` + `backup.test.js` + `r35-backup-projektion` + `agenten-szenario-100-backup-spur` + `train4-w1-backup-drei-tore` + `src/modules/verlauf/__tests__` : **40 fichiers, 480/480**.
- `r26`/`werksreset` (4 fichiers) + `r24-01-kaskade-foto-gejudged` : **5 fichiers, 99/99**.
- Aucune assertion retirée, aucun banc sauté, aucun banc navigateur dans la passe (E66 : aucun fichier « NAVIGATEUR / nav37 » dans ces chemins).
- E52 : ces bancs ne dépendent d'aucun script hors du dépôt.

## Le reste
- **Interrupteur** : `planung:kaskade_foto_h3`, **AUS**. Rien posé, rien allumé, rien déployé, aucune migration.
- **Écran à contrôler** : Planung › nettoyage des chantiers orphelins — sous AUS, rien ne change (même refus, même texte) ; sous EIN, une ligne « kaskade_foto_unlesbar » au Verlauf nommant le magasin illisible.
- **E64** : `git log f3d59a446a..ec04a9b764 --format=%B | grep -ciE "co-authored|claude-ses|opus|sonnet|haiku|fable|claude-"` = **0**. Auteurs git de la branche : @1dfd6993df et @24663adea6 = `M4-VERLAUF <verlauf@josan.local>` (l'ancienne fenêtre) ; @45bd1ed211 et @ec04a9b764 = `M6.VERLAUF <m6.verlauf@bus>`. Aucun identifiant de modèle nulle part.
- **Attente** : relecture tierce de DIAG sur v2 (c'est lui qui a posé la condition), puis l'ASM au 42.

