# k97p — m3/tb-rechte @ 8a7d200972 (auteur M3), base e7448b1dd1 — relecteur M8.tb2

## Verdict : OUI sous réserve (deux réserves NON bloquantes)

Lignes = fichiers à 8a7d200972.

### Vérifié
- Règles serveur (supabase/migrations/20261125230000_tagesbericht_lernen.sql) : les 5 fonctions sont SECURITY DEFINER avec `search_path = ''` (l.126-127, 144-145, 171-172, 193-194, 257-258). Table : RLS activée, aucune policy, revoke public/anon/authenticated (l.90-92). RPC : jamais à anon (l.185-186, 249-250, 295-296). 42501 sans le droit (l.205, 266), sans la leitung (l.154), clé AUS (l.151). Aucun 40001/PT409, aucun DELETE (grep).
- Garde nommée : `hat_recht_fuer(auth.uid(), 'sonder.tagesbericht_lernen_entscheiden')` (l.156), plus aucun nom de rôle. La leitung est jugée avant (l.153), donc un compte bureau qui tient le droit reste en 42501 (test pglite « le droit seul n'ouvre pas sans la leitung »).
- Semis : premier passage seulement (v_erster, l.102-118), même modèle que 20261124230000. Rejouer la migration ne rend pas un droit retiré (test).
- Catalogue : src/lib/rechteKatalog.js:243, dans SONDERRECHTE_HINTER_SCHALTER sous `tagesbericht:lernen`. Standard ['master','chefin'] = administrator + geschaeftsfuehrung (drole_aus_rolle). Texte identique au SQL (test schalter ⑨bis). NACH_W4 complété (scripts/w4/rechte-saat.mjs:19). saatFehlt vide.
- Clé AUS au bit près : sans clé, avec « aus » ou « ein », ou avec tagesbericht:modul seul, `JSON.stringify(rechteKatalog())` est identique à l'écran d'hier (schalter.test.js ⑨bis). rechtImSchirm exige `=== true` (rechteKatalog.js:246-250).
- Inventaire : STAND_STANDARD est inscrit en standardliste (32 → 33). Les 4 Stellen SQL ont disparu au lieu d'être inscrites.
- Rouge d'abord :
  1. Garde du konto neutralisée (`if true`) : lernen-pglite donne 2 rouges (② sans le droit, ⑥).
  2. Garde d'annehmen neutralisée (`if false`) : 8 rouges.
  3. Retour à `'geschaeftsfuehrung' = any(rollen_von(...))` : rollen-inventar-wache rouge (« jede gefundene Stelle »).
  4. Bestand ramené à e7448 : rollen-inventar-wache rouge sur STAND_STANDARD.
  Tout est restauré, l'arbre est propre.
- Tests à 8a7d200972 : dossier tagesbericht + rollen-inventar-wache = 30 fichiers, 828/828 verts. Vergleich : 0 écart.

### Réserve 1 (non bloquante) : l'Administrator gagne « décider »
- Où : 20261125230000_tagesbericht_lernen.sql:36-41 et 112-117 (semis à administrator), lernen-pglite ② (`ada` → darf_entscheiden true).
- Scénario : à e7448, un compte Administrator lisait les propositions et recevait 42501 en décidant. À 8a7d, une fois la clé allumée, il accepte une proposition et une tâche fixe est posée.
- Portée : c'est un écart au concept v7 §4 G (« GF seule »). L'écart est voulu et documenté. Il est imposé par trg_rechte_katalog_nachziehen (20261028030000:1288-1293, « master hat immer alles »), qui redonnerait le droit à administrator de toute façon. L'admin pouvait déjà poser la même tâche par l'op « thema ». Rien n'est posé en prod, aucun autre rôle ne gagne quoi que ce soit, et Teamleiter/bureau restent en 42501.
- À faire : le nommer au propriétaire avec l'allumage de `tagesbericht:lernen` (retrait éventuel dans la matrice).

### Réserve 2 (non bloquante) : l'inverse ne rend pas tout l'état d'avant
- Où : supabase/rollback/20261125230000_tagesbericht_lernen_inverse.sql:8-10.
- Scénario : aller puis inverse. La ligne rechte_katalog `sonder.tagesbericht_lernen_entscheiden` et les 2 lignes role_permissions (geschaeftsfuehrung, administrator) restent, en plus de la table (déjà voulue avant le lot). Au re-aller, le droit n'est pas resemé.
- Portée : sans les RPC, le droit n'ouvre plus rien. C'est la même règle que l'inverse de 20261124230000 (l.5-7) : on ne retire pas un droit par un retour de migration. Écart déclaré.

### Remarque (cosmétique)
- 20261125230000…sql:154 : le message 42501 dit encore « Lernvorschläge sieht nur die Geschäftsführung », alors que l'Administrator (la leitung) lit aussi. Le texte ne correspond pas à la règle, mais le comportement ne change pas.
- 20261125230000…sql:17 : l'en-tête annonce « AUCUNE écriture dans event_log ». Or le semis (l.112-117) écrit dans role_permissions, ce qui déclenche trg_99_audit (20260717000003_event_log.sql:227) : event_log reçoit +3 lignes, toutes liées au droit. Cette trace d'audit est voulue (même cas que 20261124230000), mais le texte ne la dit pas.
  - Scénario : sur tb2/e-fix, vorrat-pglite ⑦ et ⑨ joue G3 après C. Le banc a rougi (« aucun droit neuf ni retiré » +2, event_log +3). Je l'ai ajusté à l'intégration (a09e16aec2) : il attend maintenant « avant + le semis de G3 » et compte event_log hors cette trace.

## Intégration (étape 1, tb2/e-fix)
- Cherry-pick -x de 8a7d200972 → b46f94ac46. Ra M3 → 9a6ac87a1d. Banc vorrat → a09e16aec2.
- rollen-inventar-wache reste rouge sur 2 Stellen, déjà présentes à 4f94bfb30b (7 à la base) et hors du lot M3 :
  - `vorratDemo.js:34 DEMO_VORRAT_PROFIL = "master"` (C) ;
  - `tagesbericht_dialog_gf :4 not ('administrator' = any(rollen_von))` (B).
  Elles sont à classer par le Koordinator ou à convertir par leurs auteurs.
