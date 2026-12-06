# RK — re-relecture kunde_stufe3 (W2), delta 72fa5a97c8..8fead6f693 : **GO**

Objet : `m40w2/kunde-stufe3-1206` @8fead6f693 (tête vérifiée au fetch), un commit au-dessus de 72fa5a97c8. Lecture et bancs seulement. Rien n'a été commité sur la branche relue. Aucun accès prod.

## Verdict
**GO.** Les décisions de M3 du 16:11Z sont appliquées, et mes deux mesures indépendantes redonnent exactement les listes de W2.

## Remarques

1. **R2 est réglé.** La migration est renumérotée 20261206110300 (minute 03), ainsi que l'inverse, le manifeste et les listes des 7 bancs. Le seul « 110000 » restant est l'historique dans l'en-tête de la migration.

2. **R1 est réglé : les signaux sont résolus, uniquement sous la clé.**
   - `schritt:<id>#<n>`, `ende:<id>` et `kette:<id>` sont ramenés à leur Ablauf et à leur étape.
   - Les règles ② et ③ (Ablauf « paie » ou « geld » au niveau de l'Ablauf) s'appliquent avant le cache.
   - La règle ① s'applique ensuite au texte de l'Ablauf résolu.
   - `v_sab` n'est renseigné que sous `netz_kunde_stufe3_tx()`. Clé AUS, aucune ligne neuve n'est atteinte, et le banc ① le confirme par md5.
   - Les racines passent à `abrech` et gagnent `angebot`.

3. **Mesure des signaux, rejouée** (40 signaux « kunde » × 4 actions). Les listes sont identiques pour les 4 actions, et aucun geste n'est à ≤ 1 avec darf_3 vrai.
   - **Monde du banc** : 33 → **16** signaux qui montent. C'est la liste de W2 à l'identique :
     - ende:audit_probe, ende:nichtkonformitaet ;
     - ereignis:projektierung:geprueft ;
     - glocke:bautagebuch_behinderung, glocke:ln_{abgelehnt,akzeptiert,angefordert,eingereicht,klaerung}, glocke:machbarkeit_angenommen, glocke:nachtrag_{eingereicht,entschieden}, glocke:projektierung_erinnerung ;
     - kette:audit_probe ;
     - regel:ln_fehlt, regel:lv_alarm.
   - schritt:nachtrag#5, schritt:projekt_controlling#4, glocke:nachtrag_abrechenbar, ende:nachtrag et ende:baustellenende ne montent plus.
   - Gestes : 47 → **12**, la liste de W2.

4. **Monde SAISIE, rejoué avec mon propre montage** (titres de 20261202000100 pour les 5 Abläufe et les 3 étapes ajoutées).
   - Gestes : 64 → **19**, la liste de W2.
   - Tout ausschreibung_angebot est désormais retenu, #6 compris, ainsi que neue_baustelle#7.
   - Signaux : 33 → 16, la même liste.
   - Ce qui monte encore n'a ni racine ni Ablauf « paie » ou « geld ». Cela correspond à la décision de M3 (glocke ln_*, nichtkonformitaet, audit, projektierung, bautagebuch, projekt_wochenstatus#1/#3, qm_jahresbewertung).
   - À ton jugement, comme W2 le signale : glocke:nachtrag_eingereicht et glocke:nachtrag_entschieden, ainsi que projekt_wochenstatus#3 (« mögliche Nachträge »). Ce sont des Nachträge, mais sans racine de facturation.

5. **La question de W2 sur `kette:` sans Ablauf.** Le cas « Ablauf illisible » renvoie ≤ 1 : dans le doute, c'est de l'argent. C'est la règle déjà en vigueur pour un geste, et elle n'est que plus stricte. **Accord de RK.** Seul kette:neuer_auftrag est concerné.

6. **Effet de `angebot` sur le nom d'Ablauf.** neue_baustelle#2, #3, #5 et #6 (plans, véhicules, QM, démarrage) sont désormais retenus ≤ 1, parce que le nom de l'Ablauf contient « vom Angebot bis zum Baustellenstart ». C'est plus strict que nécessaire, mais cela suit la règle « texte entier » décidée par M3. Je le signale seulement.

7. **Jumeau et inverse.**
   - Le jumeau : `kunde_geld` passe par la même fonction. reglerSimulation ne change que dans les commentaires (numéro). Le §④ est vert.
   - L'inverse : seuls l'en-tête et le message 55000 sont renumérotés, les corps de 200310 sont inchangés. L'aller-retour est vert.

8. **Bancs.** Le delta ne fait qu'ajouter, renuméroter et mettre à jour les listes attendues. Le seul changement d'attente est `angebot: true` dans rechnungswort, ce qui est voulu. Le banc SAISIE est neuf.
   - Aucune assertion n'est retirée ni affaiblie, et aucun it.fails n'est touché.
   - Il n'y a aucun intouchable dans le diff.

## Bancs (rejoués par RK)

| quoi | UTC | Berlin |
|---|---|---|
| zwilling + tous les `netz-*` + SAISIE + vertretung (129 fichiers) | 1407 verts, 1 expected fail, 2 skipped, **0 rouge** | idem |
| mesures jetables (signaux, monde SAISIE) | conformes | — |

- **kontrollen --pruefen** : rc 0.
- **db-manifest vergleich** : 0 écart (3251 acceptés).
- **eslint** sur les fichiers du diff : 0.
- **Build D70** : les 4 VITE_SUPABASE_* sont factices, 140 assets, dist hors du dépôt. Seuls `*.supabase.co` (CSP) et `bank.supabase.co` sont présents.

Remarque sur l'exécution : ma première passe de Berlin a été coupée par la limite de temps de mon shell. Je l'ai rejouée en entier, et c'est son résultat qui figure ci-dessus.

**Avant d'allumer la clé, comme prévu par M3** : recontrôle sur la prod en lecture seule des gestes et des signaux « kunde » qui montent.

Garde-fous : aucun refus rencontré. Les bancs jetables ont été supprimés. Quant au `git add -A` signalé par W2 : la commande, restreinte à deux chemins, a échoué sans effet. Je n'ai pas d'autre trace à vérifier.
