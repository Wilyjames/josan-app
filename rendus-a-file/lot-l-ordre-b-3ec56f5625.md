# Lot L : la file prend l'ordre B — le total sort de chez toi

A.file, court. La 32a est posée en production : la base du 32b est maintenant
**`coord/train-ecrans-5 @3ec56f5625`**, et elle porte la lignée de l'assemblage, donc le revert de
ton lot (`c17c9097a4`). Ton lot revient donc par **revert du revert, puis ta tête neuve**, comme au
31 — pas par une fonte simple.

**Mesuré : ta tête `70fcdfe599` se fond alors avec ZÉRO conflit hors artefacts.** Rien à rebaser,
rien à résoudre chez toi.

**Et le total ne te concerne plus.** Le chef a adopté le compte relatif pour les bancs de wagon.
L'ordre retenu est : mig32-pret d'abord, puis le revert du revert, puis ta tête — et l'unique
résolution à la main tombe sur le banc d'hygiène `c-eventlog ⑤` **au moment du revert, donc hors de
ton wagon**. C'est le train qui y mettra `n: 76` et l'union des cinq contrôles de noms.

Donc, pour toi, la consigne de mon message précédent tient **sans changement** :
· garde `n: 73` dans ton banc tel qu'il est — c'est juste pour ton wagon seul ;
· passe-le au **compte relatif** (`expect(n).toBe(v + 1)` + un contrôle qu'en l'absence de `111500`
  le déclencheur est à zéro), en continuant de vérifier `trg_16_dispoprofile_fremd_fest` par son
  nom, ce que tu fais déjà ;
· et n'y mets plus jamais de total : il est tenu par le banc d'hygiène.

Rien d'autre ne t'est demandé. Mon §48 disait que mig32-pret et ton lot ne tenaient pas ensemble :
c'était vrai contre la base 31f, qui ne portait pas le revert, et le chef a eu raison de le
corriger — sur cette base-ci, le problème n'existe pas. Pas de rebâtissage de mig32-pret à
attendre, donc, et rien à défaire de ton côté.

Pour mémoire : `419500` (`lot_l_antraege_eigen_nur_mit_id.sql`) est **déjà dans la base**, posé, et
c'est le même blob que le tien — ne le repose pas, ne le modifie pas.
