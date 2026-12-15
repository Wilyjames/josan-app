# hotfix:uhrzeit_lesen_1215

**Clé** : `read_from["hotfix:uhrzeit_lesen_1215"]` = "an" (AUS par défaut), client seulement.
Rückweg : clé absente ou ≠ "an" → l'app d'aujourd'hui, à l'octet (banc ② : `splitUhrzeit` contre celui de la base
68cdb3a561 sur toutes les heures de l'audit et ~10 000 formes, 4 valeurs éteintes ; PlanZwilling rendu à l'octet).
Aucune donnée réécrite, aucun stockage, aucune migration : le texte de l'heure dans le plan ne change pas, seule sa
lecture change. Éteindre la clé rend la lecture d'aujourd'hui.

**Pourquoi** (audit du 15.12, lecture seule ; propriétaire : « corrige toi-même et mets en prod ») : 66 des 1 217
Schichten du plan ont une heure que `splitUhrzeit` (src/lib/format.js:237) ne lit pas (« AB 08:00 », « Ab 09h00 »,
« 00: 00 - 08:00 », « 21:00 », vide…). Elle rend alors [null, null] et `netMinutes` compte 0 min, au jumeau
(weekEinsaetze) comme à la paie — sauf quand un Ist « ok » existe (la paie prend alors l'heure de l'Ist).

**Ce que fait la clé** :
1. **Lire ce qui est sans ambiguïté** — seulement quand le début ET la fin sont écrits, et seulement quand la lecture
   d'aujourd'hui rend [null, null] (une heure déjà lisible ne change JAMAIS de valeur, banc ③) :
   - espaces dans l'heure : « 00: 00 - 08:00 » → 00:00–08:00 ;
   - notation « 09h00 », « 9H30 » ;
   - préfixe « Ab » / « AB » suivi d'un intervalle complet : « Ab 08:50-17:00 », « Ab 09h00 - 17h30 » ;
   - séparateurs « - », « – », « — », « bis ».
   Une heure impossible (> 24, minutes > 59, 24:xx) reste illisible.
2. **Ne rien inventer** : sans fin (« AB 08:00 », « 21:00 »), vide ou autre texte → reste illisible, 0 Std. ; aucune
   durée par défaut.
3. **Le rendre visible à la Leitung** (affichage seul) : au-dessus du Wochenplan, sous « Abdeckung der nächsten
   Wochen » (et les Ausfälle s'il y en a), avant « Ablauf », une ligne « Zwilling · Uhrzeit fehlt » : « n Schichten ohne vollständige Uhrzeit (Ende fehlt) — zählen
   0 Std., auch im Lohn: bitte im Wochenplan ergänzen », le contexte (KW, « ab 01.12. », combien sans heure), le bouton
   « KW nn im Plan öffnen » (crème et or) et « Details » replié : la liste KW / date / Baustelle / texte de l'heure,
   sans aucun nom, avec « Warum? » (0 Std. ; seule une Ist-Zeit « ok » remplace l'heure du plan dans le Lohn ; trag
   Beginn und Ende ein). Fenêtre : du 1er du mois en cours (Berlin) à six semaines devant ; les Schichten
   stornierte / « Ausfall · unbezahlt » ne sont pas listées. Rien à dire → rien rendu.

**Paie** : aucun fichier lohn* ni src/modules/lohn/** modifié. La paie passe par `splitUhrzeit` (weekEinsaetze) : sous
la clé, les 7 Schichten de l'audit qui deviennent lisibles (2 × « Ab 09h00 - 17h30 » et 2 × « Ab 08:50-17:00 » en
octobre, 3 × « 00: 00 - 08:00 » le 14.12) sont lues comme écrites. Novembre 2026 : aucune heure de novembre ne change
de lecture (« Ab 09h30 » sans fin, les autres vides) → la paie de 2026-11 est IDENTIQUE (cmp-paie-nov, monde
production, clé AN simulée côté après : 40 lignes, même md5). Décembre 2026 change, comme voulu : les 3 ×
« 00: 00 - 08:00 » du 14.12 (sans Ist) comptent leurs heures (cmp-paie 2026-12 : DIFFÉRENT, champs en +). Les 59 autres
de l'audit restent à compléter dans le Wochenplan (prod du 15.12 au soir : 64 illisibles, 7 lisibles sous la clé, 57 restent).

**Limite connue** : la lecture du serveur (`plan_uhrzeit_teile`, migration 20261104030900) n'est pas changée (aucune
migration) : pour ces 7 textes, les colonnes von/bis des tables de planning restent celles d'aujourd'hui.

Fichiers : `src/lib/hotfixUhrzeitLesen1215.js` (la clé ; lecture pure `uhrzeitLesen1215`) ;
`src/modules/zwillingRegler/verhalten/uhrzeitOffen1215.js` (liste et Befund purs) et `UhrzeitOffen1215.jsx` (la ligne,
par ZwillingBefund et EinsatzRuhig1215, inchangés) ; lignes complétées, aucune ajoutée : `src/lib/format.js` l.2 et
l.237, `src/modules/zwillingRegler/verhalten/AppZwilling.jsx` (import et PlanZwilling). Aucune ligne dans App.jsx,
AssistentFrage.jsx, styles.js, ZwillingBefund, LeitstandPremium, NetzCockpit, KommTeam, BandPremium, ZwillingModulBand,
ni la paie.
Banc : `src/__tests__/uhrzeit-lesen-1215/uhrzeit-lesen-1215.test.jsx` (UTC et Europe/Berlin) — ① clé, ② AUS à
l'octet, ③ AN : lisible inchangé, audit lu sans rien inventer, ④ la ligne (page AN moins la ligne = page AUS),
⑤ règles. Captures : docs/captures/uhrzeit-lesen-1215/ (données inventées, « (erfunden) »).
