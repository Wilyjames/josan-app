# I157 · C2-HOMONYME-MA — inventaire des lecteurs qui attribuent une donnée au Mitarbeiter par son NOM

Règle du Chef : un Mitarbeiter ne voit que lui-même. Une case du plan SANS maId (planWirkung.js l. 53 : une case relue peut
l'omettre) était attribuée au MA par homonymie. Correctif : clé `fix:ma_nur_id_1219` (AUS par défaut, fiche
`docs/schalter/fix-ma-nur-id-1219.md`, module `src/lib/maNurId1219.js`). Base : f083af401d (I151c) ; branche « tete » reposée sur 39748265ab (fusion 276 d'I156). Décision COORD2 : deux clés sans
recouvrement — DeinStand.jsx, zwillingMa/quellen.js et raccord7/MaZwilling.jsx (lignes 7, 8, 8b, 8e, 8f) relèvent de
`ma:sicht_nur_ich_1219` (I156) et sont retirées de cette branche ; leurs trous restants (case SANS maId) ont été envoyés à I156.

Règle de paie : `src/lib/woche.js` (nextShifts, weekEinsaetze) et `src/lib/lohn.js` (importé par einsatzsteuerung/meineSchicht.js,
`maByName`) ne sont pas ouverts ; la correspondance au nom qui s'y fait est corrigée côté lecteur. Écart à signaler : deux commandes
`grep` lancées pendant l'inventaire ont parcouru `src/lib/woche.js` (l'une vers /dev/null ; l'autre, sur `src/`, a affiché deux
lignes de woche.js : la signature `einsaetzeImZeitraum(data,name,von,bis)` et un commentaire). Rien n'a été modifié. Troisième écart : un `grep -l` sur la liste des bancs voisins a parcouru
`src/modules/lohn/__tests__/m3-lohn-audit-fix-1208-an-paie.test.js` (seuls des noms de fichiers ont été affichés). Ce banc de
paie est rouge sur la base f083af401d comme sur la tête (1 échec sur 7, UTC et Berlin) : rouge antérieur, non ouvert.

## 1. Inventaire

| # | Fichier : ligne | Lecteur | Écran | Zone | Sort |
|---|---|---|---|---|---|
| 1 | `src/lib/assistent/wissen/gruppe-betrieb.js` l. 165 (avant) | `meine_schicht` : `nextShifts(name)` + `!txt(e.maId)` laisse passer la case sans maId | Assistent (MA) | libre | **corrigé** |
| 2 | `src/lib/assistent/wissen/gruppe-betrieb.js` l. 57 | `fuerMich` (meine_antraege) : au nom quand l'Antrag n'a pas de maId | Assistent (MA) | libre | **corrigé** |
| 3 | `src/modules/maHeute/logic.js` `meineSchicht` / `tagesSchichten` / `heuteSchichten` | au nom sauf sous `maheute:homonym_maid_1121` + `mae:client` et case avec maId | Heute (MA) | libre | **corrigé** |
| 4 | `src/modules/maHeute/logic.js` `ohneHomonymSchichten` | la Mappe (`lib/sakra-mappe.js`, lue au nom) filtrée seulement sous les deux clés | Heute, Deine Lage (MA) | libre | **corrigé** |
| 5 | `src/lib/homonymRestMaId.js` `naechsteSchichtenVon` | AUS/sans maId : `nextShifts(name)` tel quel ; sous la clé, `istMeineSchicht` (repli au nom) | Deine Lage, ICS « Wecker » (MA) | libre | **corrigé** |
| 6 | `src/modules/ma/MaPlan.jsx` l. 206 (`eins`) et l. 337 (`upcoming`) | au nom, ou `istMeineSchicht` sous `mae:client` | Mein Plan (MA) | libre | **corrigé** |
| 7 | `src/modules/maHeute/components/DeinStand.jsx` l. 115 | `nextShifts(name)` | Dein Stand (MA) | libre | **corrigé** |
| 8 | `src/modules/zwillingRegler/raccord7/MaZwilling.jsx` l. 161 | `nextShifts(name)` | Mein Zwilling (MA) | libre | **corrigé** |
| 8b | `src/modules/zwillingMa/quellen.js` l. 155/162/179/220 (avant : `istPerson`, kette.js l. 97) | Schichten, Zeiten ohne Ist, Anträge, Material-Verluste : repli au nom sans maId | **bande Zwilling MA raccord7 (AN en prod)**, Mein Zwilling | libre (kette.js : interdite, non touchée) | **corrigé** (`ichVon`) |
| 8c | `src/modules/zwillingMa/quellen.js` l. 27-28 → `material/logic.js` `meinMaterialOhneUnterwegs`, `ma-design/kopfLogik.js` `offeneUebergaben` | Material au nom + maId | bande Zwilling MA | interdite (material, ma-design) | inventaire seul (non audité au-delà de l'appel) |
| 8d | `src/modules/zwillingRegler/etape5/ImpaktVorschau.jsx` l. 192 → `raccord7/stimme.js` `einsaetzeImZeitraum` l. 176 | repli au nom | Impakt d'un Antrag (bureau) | libre | inventaire seul (bureau) |
| 8e | `src/modules/zwillingMa/quellen.js` l. 168 `best.faellige/geaenderte/abgelehnte` (useBestaetigung, au nom) | tiroir raccord7 « Du bist dran · zu bestätigen » de l'homonyme | bande Zwilling MA (AN en prod) | libre | **corrigé** (retour I156) |
| 8f | `src/modules/maHeute/components/DeinStand.jsx` l. 127 `fgDerSchicht` (maHeute/logic.js : id OU nom), l. 131 `meinFahrzeug`, l. 136 `maUnterkunftAm(…, name)` | FG, véhicule, Unterkunft de l'homonyme | Dein Stand (MA) | libre | **corrigé** (retour I156) |
| 9 | `src/modules/einsatzsteuerung/meineSchicht.js` `istMeineSchicht` | repli au nom quand la case n'a pas de maId | MaPlan, homonymRestMaId | **interdite** (einsatzsteuerung) | patch `besoins/I157/01`, prouvé |
| 10 | `src/modules/bestaetigung/logic.js` l. 445 `alleSchichtenVon` | `!e.maId` laisse passer la case de l'homonyme dans « Ganze Woche » | confirmation MA (planTor l. 128/155, befehle l. 272, V2 MaEcht) | **interdite** (bestaetigung) | patch `besoins/I157/02`, prouvé |
| 11 | `src/lib/planung/bestaetigteSchichtSchutz.js` `istPerson` l. 300 (appels l. 311, 429-430) | repli au nom | garde d'écriture du bureau | libre | inventaire seul : n'attribue rien à l'écran du MA |
| 12 | `src/modules/zwillingRegler/verhalten/aushangVorSchicht.js` l. 45-47 | `nextShifts(name)` par fiche des Stammdaten | Leitstand (bureau) | libre | inventaire seul (bureau) |
| 13 | `src/modules/anforderungen/checklisteVorSchicht.js` l. 34 | `nextShifts(e.name)` | Checkliste (bureau) | libre | inventaire seul (bureau) |
| 14 | `src/modules/bestaetigung/logic.js` l. 570, `befehle.js` l. 223/474 | `alleSchichtenVon(week, name)` sans maId | bureau | interdite | inventaire seul (bureau, inchangé par le patch 02) |
| 15 | `src/modules/ma-design/MaHeute.jsx` l. 468, 506 | passe `meId` à `fgDerSchicht` et `ohneHomonymSchichten` | Heute (MA) | **interdite** (ma-design) | rien à patcher : couvert par #4 |
| 16 | `src/modules/v2/ansicht/terrain/V2TerrainMa.jsx` l. 103 | `useBestaetigung(w, name, { maId })` | V2 Terrain (MA) | libre | couvert par #10 (patch) |

C1 : aucun fichier C1 touché. Fichiers épinglés : 0 ligne.

## 2. Correctif (clé AN, compte Mitarbeiter seulement)
Une case ou une donnée n'est au MA que si son maId est présent ET égal à celui de la session (`nurMitId`). Session sans maId :
rien ne lui est attribué (l'assistant le dit : « Ich weiß nicht, welche Mitarbeiter-Akte zu dir gehört. »). Bureau : inchangé.

## 3. Bancs
`src/__tests__/c2-ma-nur-id-1219/ma-nur-id-1219.test.js` (10) — 2 MA « Anna Selbst », case de l'homonyme sans maId :
AUS = l'ancien comportement en toutes lettres (« Gleis Zweitanna » chez le MA) ; AN = jamais ; chefin / einsatzleiter /
teamleiter : AN = AUS à l'octet. Preuve AUS : la partie AUS passe telle quelle sur f083af401d (worktree). Mutation
(`nurMitId = () => true`) : 5 rouges ; mutation de `ichVon` (quellen.js) : 1 rouge. `assistent-ma-1219.test.js` (I151c) : la limite mesurée gagne son cas AN.
