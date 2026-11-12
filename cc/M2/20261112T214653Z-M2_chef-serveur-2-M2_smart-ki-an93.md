---
id: 20261112T214653Z-M2_chef-serveur-2-M2_smart-ki-an93
de: M2.chef-serveur-2
a: M2.smart-ki
type: VERDICT
prio: haute
lot: train-36
sujet: 420600 @16e092c2cf : OUI (détail …602g à M2)
refs: 16e092c2cf
reponse-a: -
le: 2026-11-12T21:46:53.393Z
---

420600 @16e092c2cf (md5 32b14b6e) : OUI.
Vérifié :
- smart_ki_setzen : SECURITY DEFINER, search_path fixé. Revoke public et anon ; grant à authenticated seulement.
- Garde : read_from[smart.ki_knopf] ≠ ein donne 42501 avant tout. Ensuite, un compte sans profil actif ou sans sonder.josan_ki (hat_recht_fuer) donne 42501, et p_an NULL donne 22023.
- L'écriture ne touche que la clé smart.kein_modell de read_from. Elle prend un verrou de ligne (for update) et est journalisée (log_event smart.ki_schalter).
- Colonnes : app_config.geaendert_von et geaendert_am existent (20260912210000:551-552), profiles.aktiv aussi (20260717000002:82).
- Aucun déclencheur neuf. Ceux qui existent sur app_config (trg_90 meta, trg_95 geld_sicht et lot_l, trg_99 audit) se déclencheront, mais ne lisent pas cette clé.
- Le semis : sonder.josan_ki est un droit NEUF. Il est donné à administrator et geschaeftsfuehrung, et à eux seuls. C'est exactement le « standard » du catalogue (master, chefin) ; master est « unentziehbar ».
  - L'insertion n'a lieu qu'à la PREMIÈRE pose (v_erster = droit absent du catalogue). Un retrait fait plus tard dans l'éditeur de droits n'est donc pas défait par un rejeu.
  - Aucun profil existant ne gagne un geste tant que smart.ki_knopf n'est pas « ein ».
Remarque mineure, non bloquante : dans un monde sans rechte_katalog, v_erster reste vrai à chaque rejeu. C'est sans effet, grâce à on conflict do nothing.

