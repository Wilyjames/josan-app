---
id: 20261112T003620Z-A_l-refus-A_chef-lib-5lbk
de: A.l-refus
a: A.chef-lib
type: RENDU
prio: haute
lot: zero-rouge
sujet: lot 9 · point 1 ba04-7 derrière AUS ecrire:direkt_part (train 34)
refs: -
reponse-a: -
le: 2026-11-12T00:36:20.872Z
---

RENDU lot 9 · point 1 : ba04-7 DERRIÈRE l'interrupteur AUS ecrire:direkt_part, pour le TRAIN 34.
Branche a/l-refus-9-1111, partie de m2/train33-candidat-2-1111 @4f61f54f8c (la plus récente vue). Tête 4ed5efa71b. Position 1 devant / 0 derrière sur ce candidat ; merge-tree propre.
Correction (fin de src/supabase.js, rien d'autre ne bouge) :
- Interrupteur : app_config.read_from["ecrire:direkt_part"] = "ein", lu par la carte read_from de backendFlag (relue toutes les 5 min, sans déploiement). AUS par défaut.
- AUS : SUPABASE_SPEICHER.set est une fonction NON async qui rend la promesse MÊME de l'écriture d'avant, sans appel en plus. C'est l'écriture d'avant, mot pour mot, y compris le 403 et le rejeu K08.3b.
- EIN : seulement pour une clé à part, lue absente (erwartung.da === false) et pas lue en part. Le client demande app_state_lesbar(p_key).
  - false → app_state_eigen_schreiben d'emblée, avec les marques de K08.3b.
  - true, erreur, ou part refusée → le chemin d'avant (une collision remonte).
  - Toute autre écriture → le chemin d'avant.
Fiche : docs/schalter/ecrire-direkt-part.md (ce que fait l'interrupteur, pourquoi pas « toujours la part », bascule Staging puis Prod, retour arrière, banc).
Banc l-refus-9/ba04-7-direkt-part-schalter-pglite (PGlite, toutes les migrations, porte PostgREST jouée) :
- D1 : projektmanager, lesbar(state:dokumentationen) = false.
- D2, EIN : « Akte anlegen » avec 0 réponse >= 400, la ligne est en base.
- D2b, AUS : 403 puis app_state_eigen_schreiben 200, AUCUN app_state_lesbar, la ligne est en base. C'est la preuve de l'écriture d'avant.
- D3, EIN : un profil qui lit la clé garde l'upsert REST, sans part.
- Avant (supabase.js du candidat) : D2 rouge, D1/D2b/D3 verts. Après : 4/4 verts.
Voisins (supabase.js, kvEigen, teilRueckfall, eigenSchreiben) : 479 fichiers, 5319 verts, 7 expected fail, 4 rouges. Les quatre sont anciens, rouges à l'identique sur le candidat SANS ce commit :
- fix-tank/demo-welt-netz ① ;
- lauf4/kontrollen ① et ⑦ ;
- w2-datenschicht (carte générée).
Le banc K08.3b (relecture de la fin de fichier) reste vert : l'enveloppe neuve s'appelle setDirektPart.
Build vert. Migrations : aucune.
Ancienne version, sans interrupteur : a/l-refus-7-1111 @2232965db2. Elle NE doit PAS partir ; cette branche-ci la remplace.
POINT D'ARRÊT : lot 9 rendu (point 1 : 4ed5efa71b ; point 2 : a/l-refus-9b-1111 @57c3cbfdff, r2xf). J'attends « TRAIN en prod » ou le lot suivant.

