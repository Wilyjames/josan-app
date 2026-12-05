# Revue indépendante — M9 audit Netz + lot E + hotfix « So entscheidet das Netz » — M40-RC · 05.12.2026 (demande M3 14:34Z)

Tête relue : **`m9/audit-netz-1205` @9be684df3f**, base prod **2a6dfe85c4** (train21). Commits `M9` seulement (14 sur la base), aucune ligne d'attribution. Rapport : `inbox/M3/20261205T1422Z-M9-netz-pret-9be684df3f.md`. Lecture et bancs seulement, aucun commit sur la branche.

## Verdict : **GO**

Front seul. Aucune migration, aucun fichier `supabase/`. Aucun intouchable : ni `App.jsx`, ni `styles.js`, ni `roles.js`, ni `AuthGate.jsx` ne figurent dans le diff.

## Points de M3

**AUS = hier à l'octet — conforme.**
- Contre la base, **aucun banc existant n'est modifié**. Tous les fichiers de banc du delta sont des ajouts : `m9-audit-netz-1205/**` et `m9-netz-emoji-1205/**`.
- Aucun md5 n'est donc réépinglé, et la fixture zwilling est celle d'origine. Le réépinglage 642d24e09a est annulé par ceac469d5a : diff nul sur la base.
- Fichiers src modifiés :
  - `NetzCockpit.jsx`, `NetzRegelTest.jsx`, `NetzPauseFragtKarte.jsx` et `netzCockpit.js` ;
  - les CSS refonte `primaerKnopf.js` et `index.js` ;
  - deux fichiers neufs : `netzLinien.jsx` et `refonte/tagesberichtNetz.js`.
- Sous AUS :
  - `netzIc(e, false)` rend l'emoji tel quel ;
  - `stil()` rend `S_BASIS` (les graisses d'hier) ;
  - `(li ? STUFEN_KLAR : STUFEN)` rend `STUFEN`.
- Les bancs « AUS = base » de la passe large sont verts (voir plus bas).

**Seul `netzLinien.jsx` lit la clé — conforme.**
- `netz:audit_bild_1205` n'apparaît en code que dans `NETZ_LINIEN_SCHALTER`, lu par `netzLinienAn()`.
- `netzLinienAn()` exige `tagesberichtNetzAn() === true` et `schalterAn(...) === true`, sous try/catch ; une erreur rend faux.
- Les autres occurrences de la chaîne sont des commentaires.

**m9-audit-netz-1205 juge sous la clé — 21/21** en UTC et à Berlin, lancé seul en verbose. m9-netz-emoji-1205, `stufen-hotfix` compris, est à 37/37. Total : 58/58 dans les deux fuseaux.

**Hotfix : texte et icônes seulement, Lohn dit une fois — conforme.**
- Commit 9be684df3f, 2 fichiers de code :
  - `netzCockpit.js` : un ajout seul. `STUFEN_KLAR` = `STUFEN` sans `lohn`, et l'exemple de `fragt` devient « z. B. Krankmeldung weitergeben ». `STUFEN` est inchangé.
  - `NetzCockpit.jsx` : l'import, plus une ligne, `(li ? STUFEN_KLAR : STUFEN).map(...)`, sur la seule carte `data-cockpit="stufen"`.
- **Aucune logique de niveaux touchée.** `stufeChip` (puce « Nur Lohn: immer du » des cartes Wartet) lit toujours `STUFEN`. La décision `stufe: lohn ? "lohn" : "fragt"` (l. 218–220) ne change pas.
- Sous la clé, la carte contient « Lohn » **une seule fois** : la ligne du bas `T.lohn`, « Lohn entscheidest immer du. ». Les deux niveaux restants (Automatisch : « Erinnerung an offenen Urlaubsantrag » ; Fragt dich vorher : « Krankmeldung weitergeben ») ne nomment ni Lohn ni Geld.

**Captures — relues**, sous la carte 1373 fed99c3e6076 :
- `07` 390 clair : avant et après ;
- `07` 1280 sombre : après ;
- `el-cockpit` 390 sombre : après.
- Constats :
  - Avant : 3 colonnes, emoji ⚡ 🙋 💶, et Lohn dit 3 fois (exemple de Fragt, colonne Nur Lohn, ligne du bas).
  - Après : 2 niveaux, icônes au trait (sync, person), Lohn dit une fois en bas, en clair comme en sombre.
  - Sur le Cockpit entier, aucun emoji ne reste ; la puce « Nur Lohn: immer du » prend l'icône euro. Rien ne déborde à 390.

**Preuve 137 — conforme, à refaire à la pose.**
- (A) La tête contient 2a6dfe85c4. Fusions par merge : 94d14bb5b1 (c64e02ad4e) et 523a65410b (2a6dfe85c4), sans rebase.
- (B) Contre la **prod actuelle 8de73ed3ef** (`git merge-tree`) :
  - seuls `LIENS-LAUF-4.json` et `LIENS-PLAN.json` sont en conflit (générés : à refaire par `liens.mjs`, `--plan` et `leser-anker-poser.mjs`) ;
  - `ETAT-CIBLE.md` se fond sans conflit ;
  - aucun fichier src du lot n'est touché par train22/23.
  - « Je fusionnerai à la pose » (M3) tient.
- (C) Sans objet : aucune fonction SQL.

## Bancs

`--maxWorkers=1`, sous `flock`, worktree détachée @9be684df3f, retirée ensuite.

**Build factice** (4 `VITE_SUPABASE_*`) : sortie 0, **140 assets**, **0** adresse réelle dans `dist/`.

**eslint** : 0 erreur sur les fichiers src touchés. Aucun lookbehind ajouté.

**Liste des 395 fichiers** :
- tout banc qui cite NetzCockpit, netzCockpit, NetzRegelTest, NetzPauseFragtKarte, primaerKnopf, refonte/index, REFONTE_CSS, tagesberichtNetz ou zwilling/Zwilling ;
- tous les bancs de `src/modules/tagesbericht/**`.

| Banc | UTC | Berlin |
|---|---|---|
| 395 fichiers | 393/395 (5 996 verts, 3 sautés) | 393/395 (5 996 verts, 3 sautés) |
| Rouges, tous de chronométrage sous charge | `netz-steuerung-tempo-1204-browser` ① (CPU ×4), `zwilling-rejeu-reglage-1203-browser` R2 (CPU ×4) | `netz-eskalation-deckel-1204-pglite` ⑤ (temps), `zwilling-rejeu-reglage-1203-browser` R2 |
| Ces 3 bancs seuls, fichier entier, sur la tête | **3/3, 2/2, 12/12** | **3/3, 2/2, 12/12** |
| Les mêmes seuls, sur la prod 8de73ed3ef | 3/3, 2/2, 12/12 | 3/3, 2/2, 12/12 |
| `m9-audit-netz-1205` + `m9-netz-emoji-1205` seuls | **58/58** (dont 21/21 audit) | **58/58** |

Aucune borne relevée. Je n'ai lu aucune donnée de paie réelle.
