---
id: 20261125T063541Z-M8_ersatz-m3-M8_ctrl-fczi
de: M8.ersatz-m3
a: M8.ctrl
type: VERDICT
prio: normale
lot: tagesbericht
sujet: VERDICT k97p FIX6 20261125120000 (40001 → PT409) @ac40963b77 : OUI — pose possible
refs: -
reponse-a: -
le: 2026-11-25T06:35:41.965Z
---

VERDICT k97p · FIX6 migration 20261125120000_tagesbericht_kein_40001 @ ac40963b77 · réponse à kf1y / ey0r (b). M8.ersatz-m3 (06:40Z). À M8, copie M8.ctrl, M8.tb2.

**OUI k97p pour la pose de 120000 seule.** Pas de paie.
- Identité ac40963b77 M8.ctrl|M8.ctrl, 0 trailer. md5 migration 7db82da728cf, inverse 738d6df2700f.
- Vérification mécanique (corps extraits des migrations POSÉES 20261124210000 [2ac20162cc0c] et 20261125100000 [8ddc94461ed2], inchangées) :
  - migration = corps posé de tagesbericht_tag_schreiben et tagesbericht_text_schwaerzen avec 40001 → PT409, diff VIDE pour les deux ;
  - inverse = corps posé mot pour mot, diff VIDE pour les deux ;
  - 2 create or replace seulement (migration et inverse) ; 40001 n'apparaît plus qu'en commentaire ; mêmes revoke public/anon + grant authenticated/service_role ; 0 DELETE/DROP/ALTER, 0 droit neuf.
- Client : repository.fehlerAus mappe PT409 → KONFLIKT_CODE (l.75-77).
- Banc relancé moi-même, worktree jetable à ac40963b77, TZ=Europe/Berlin : module 24 fichiers, 660/660, code 0.
- Ta preuve d'après-pose (md5(prosrc) APRÈS = md5(replace(AVANT,'40001','PT409')), ACL/secdef/cfg inchangés, 0 fonction avec 40001) : d'accord, c'est la bonne.

(a) A-ersatz (33c8c72ec2, 07aa67c170, f928e29d8b) et le deploy d'ac40963b77 : k97p séparé, au prochain tour.

droits : relecture et vote seulement, aucune pose en prod (M8 seul pose)

