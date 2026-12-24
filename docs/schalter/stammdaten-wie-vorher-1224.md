# `stammdaten:wie_vorher_1224` — Stammdaten : chaque chose de nouveau à sa place du 22.12.

**Clé** : `read_from["stammdaten:wie_vorher_1224"]` = `"an"`. Livrée AUS. Client seul : aucune migration, aucun droit, aucune donnée de plus.

**Pourquoi** : ordre du Chef, 24.12. : retrouver les écrans cassés et les remettre. Comparé dans l'app montée, a638160e5ba (22.12.) et e693a0bb127 (24.12.), mêmes données inventées.

| Constat du 24.12. | AN |
|---|---|
| « Planung nach Vertrag » était repoussée d'environ 3 000 px par les deux cartes neuves | à sa place du 22.12., en bas (`css:neu_unten_1221`) ; la liste des Mitarbeiter reste la première chose vue |
| « Was fehlt » et « Ausgefüllte Liste einlesen » s'étaient posées au milieu : Parameter, Pausenregel, Funktionen, Kunden, Adressen … trois écrans plus bas | ces deux cartes tout en bas, fermées sur une ligne, entières ; le reste remonte à sa place |
| La colonne « Name » prenait 24rem pour tous : « Eintritt » coupé, « E-Mail » hors du cadre à 1440 | 28 signes comme avant ; seul un nom plus long élargit la colonne |

Un lien qui mène à une des deux cartes l'ouvre. AUS : l'écran d'aujourd'hui, au nœud près.
« Arbeitszeitregelung an / aus » est remise à part, sans clé (3f80f62895e).

**Rückweg** : `update public.app_config set value = value - 'stammdaten:wie_vorher_1224' where key = 'read_from';`

**Banc** : `src/modules/stammdaten/__tests__/stamm-wie-vorher-1224.test.jsx`.

## Valeurs par défaut
Aucune valeur à régler.

**Empfehlung: an**
