# T10 · Relecture de la tête `fbe7554b13` (TB INTÉGRATION) — contre-épreuve de B1 à B4

Base de la relecture : un worktree détaché neuf, `/home/user/tb-wt-fbe`. Diff relu : `c3dcefb808..fbe7554b13` (46 fichiers, +5699/−307).
Banc visuel : copie jetable `/home/user/tb-wt-fbe-jetable` (tar, hors git) avec `A10-APP-PATCH.md` **puis** `A12-APP-PATCH.md`, posés tels quels (9 « avant » vérifiés mot pour mot). Carte de démo : `tagesbericht:modul`, `tagesbericht:erinnerung`, `ui:entete_modell_1123` et `ui:entete_alle_1123` = "an".
Aucune pose, rien sur le bus, rien commité, démo seulement.

## 0. Bancs

- `TZ=Europe/Berlin npx vitest run src/modules/tagesbericht` (worktree fbe) → **18 fichiers, 522 tests verts, EXIT=0** (`scratchpad/t10/vitest-fbe.log`).
- Banc visuel : 70 captures, `css/stufe-a-fbe/VERDICT.md`. Le contraste est désormais calculé par normalisation canvas 1×1 (oklch, color-mix…), avec composition des fonds semi-transparents. Le périmètre des mesures est `.tb-modul` + la bande du Ressort.

## 1. Verdict B1–B4

| # | Verdict | Preuve |
|---|---|---|
| **B1** fonction archivée → 42501 sur tout le jour | **LEVÉ** | Serveur : `…basis.sql` `tagesbericht_lesen` joint `f.archiviert_am is null` (bloc B1, `v_funk` et `zuordnungen` filtrés) ; `tag_schreiben` ignore une entrée VIDE pour une tâche non permise (`continue`), et 42501 seulement avec contenu. Client : `TagEditor.jsx` `pTagAus` n'envoie une entrée que si elle a un contenu ou que le serveur en a déjà une. Bancs : `tagesbericht-basis-pglite.test.js` ⑱a, ⑱b, ⑱c ; `tag-editor.test.jsx` « ④ B1 ». |
| **B2** 40001 : brouillon effacé / éditeur figé | **LEVÉ** | `TagEditor.jsx` : `aufsetzen()` fait foi du serveur et **propose** la frappe sous chaque champ (`restAus`, « Übernehmen / Verwerfen »), sans l'appliquer d'office. Sur 40001, si une version plus neuve est déjà là, on repart d'elle tout de suite (cas b). « Neu laden » sort du conflit même quand la relecture ne change rien. L'effet de relecture appelle `aufsetzen` et n'efface plus la frappe (cas a). Banc : `tag-editor.test.jsx` « ④ B2 · conflit et relecture automatique ». Capture `mein-40001_*` : pas de figement. |
| **B3** Monat : grille A9 ≠ balisage A5 | **LEVÉ** | `styles/tagesbericht.js` (A9b) suit `div.tb-monat > table`. Mesures : cases **44 × 62,8–79,3 px à 390**, **145,7 × 56–63,3 à 1500**, **39,7 × 62,8–79,3 à 360**, exactement comme annoncé par A9. La légende sort de la grille, la colonne KW tient (`mein-monat_*`). Banc : `styles.test.js` « A9b · le balisage réel des vues ». Reste : à 360 px les 42 cases font 39,7 px de large, sous 44 (annoncé, voir §3). |
| **B4** Jahr : même divergence | **LEVÉ** | Douze cartes de mois sur deux colonnes à 390, « Std. » et « % » lisibles, sans puce (`mein-jahr_390_*`). Même banc A9b. |

## 2. Les « à corriger » de la première passe

- **Onglet Lesen** : **levé en partie.** La barre de période de l'équipe disparaît quand une personne est ouverte (`TagesberichteTeam.jsx:179`, `!liestPerson`) : 1 seule barre mesurée. Mais le lecteur garde son propre `tb-kopf` (le nom en h2, « Nur lesen ») sous la ligne `PersonLeser` (nom + « Nur lesen »), plus une rangée d'onglets Jahr/Monat/KW/Tag. Mesuré sur `mein-nurlesen_*` : 1 `tb-kopf`, 1 rangée d'onglets, 2 h2. Le nom et « Nur lesen » s'affichent deux fois. Correction : `PersonLeser.jsx` ou `MeinTagesbericht` en `nurLesen` ne rend pas `tb-kopf` quand le lecteur a déjà sa ligne. Gravité : à corriger.
- **`tb-kw-tag`** : **levé.** 51 × 144 px minimum à 390, 162 × 116 à 1500. `tb-kw-stunden` : 0 coupée.
- **Styles en ligne** : **levé en partie.** `MonatsMatrix.jsx`, `TeamCockpit.jsx` et `StatusSpiegel.jsx:64` sont nettoyés. Reste `StatusSpiegel.jsx:39` (`width:%` calculée : tolérable comme donnée, nit).
- **Import 23505 / type** : **levé.** `20261124220000_tagesbericht_import.sql` : contrôle `jsonb_typeof … in ('string','null')` → 22023 « Text erwartet » ; la course d'insertion `unique_violation` est comptée « schon » (jamais 23505). Bancs `import-pglite.test.js` ⑥ter.
- **Upsert qui réécrit l'histoire** : **levé pour `zuordnung`** (T-7 : jamais d'autre personne ni fonction sur un id, bancs ⑭a–e). **Pas levé pour `thema`** : `stamm_schreiben`, branche `thema`, `on conflict do update set funktion_id = excluded.funktion_id, titel = …` est inchangé. Une tâche peut changer de fonction ou de titre rétroactivement par un appel direct de la GF. À corriger.
- **Plusieurs « haupt »** : tranché par Q6 (deux titulaires permis, décision du propriétaire). `vertretung_aktiv` ne s'allume que si **tous** les titulaires du jour sont absents (bancs ⑲a–d). Conforme.
- **`tagesbericht_an` exécutable par `authenticated`** : **levé** (R1 : révoqué, `service_role` seulement).

## 3. Nouveaux constats sur `c3dcefb808..fbe7554b13`

### Bloquant (droits)
**N1 — Droit neuf `sonder.tagesbericht_stand`, semé en base.** `20261124230000_tagesbericht_erinnerung.sql`, bloc `do $do$` :
- `insert into public.rechte_katalog (… 'sonder.tagesbericht_stand' …)` ;
- `insert into public.role_permissions … ('geschaeftsfuehrung', …), ('qualitaetsmanagement', …)`.

La même clé entre dans `src/lib/rechteKatalog.js` et dans `scripts/w4/rechte-saat.mjs`. Les règles « Déjà décidé » et « Droits » du brief disent **aucun droit neuf**. Le fichier se dit lui-même « SOUMIS À LA RELECTURE M3 ». Tant que M3 n'a pas dit OUI, ce lot ne peut pas partir. Deux points à porter au même OUI :
- l'inverse (`supabase/rollback/20261124230000_tagesbericht_erinnerung_inverse.sql`) **laisse le droit** dans `rechte_katalog` et `role_permissions` : le retour n'est pas complet sur les droits ;
- la vue est un suivi de saisie **par personne** (dates offertes, rappels), ce qui relève du BetrVG/§87. Le fichier le dit, la décision revient à M3.

### À corriger
- **N2 — Brouillons de rapport en clair dans `localStorage`, jamais purgés à la déconnexion.** `TagEditor.jsx:67-73` utilise la clé `tagesbericht:entwurf:<profil>:<datum>` (texte entier des champs). Le brouillon est effacé seulement après un envoi réussi. Aucun nettoyage à la sortie de session : grep sur le préfixe, aucune autre occurrence dans `src`. Scénario : poste de bureau partagé ; la personne tape hors ligne puis se déconnecte ; son texte reste lisible sur l'appareil. DSGVO, à porter au même OUI que le reste, ou purge au logout.
- **N3 — Contraste en sombre : la case « TEAM GESAMT » de la matrice des heures.** Elle est à **1,26:1** : chiffre clair sur fond or (`team-cockpit_390_dunkel`, `_1500_dunkel`, mesuré et vu à l'image). Cause probable, non vérifiée au DOM : dans la ligne de somme (`components/MonatsMatrix.jsx`), la couleur claire de `.tb-matrix-summe` (`styles/tagesbericht.js:291`, `color: var(--tinte)`) s'applique sur le fond `.tb-heat-4` (`:296`, `background: var(--akzent)`) au lieu de `--akzent-tinte`. En clair : OK.
- **N4 — `tagesbericht_stand` compte « dûs » les jours d'une personne dont la fonction est archivée.** `tagesbericht_soll_tage` n'exige qu'une affectation non archivée, sans joindre `tagesbericht_funktionen.archiviert_am`. C'est l'incohérence que B1 a corrigée dans `lesen`. Scénario : la GF archive « Abrechnung » sans clore l'affectation, et le QM voit la personne « nicht auf dem Laufenden » et la rappelle pour des jours sans tâches.
- **N5 — Migration de base éditée sur place.** `20261124210000_tagesbericht_basis.sql` (check 4000 → 20000 sur `tagesbericht_eintraege`, corps des RPC). Selon `docs/schalter/tagesbericht-modul.md:45`, la migration n'est posée nulle part : c'est donc sans effet aujourd'hui. Si elle avait été jouée quelque part, `create table if not exists` garderait le check 4000, tandis que `tag_schreiben` accepte 20000. Un texte de 4001 à 20000 caractères y tomberait en 23514 brut, ni 22023 ni allemand. À vérifier au moment de la pose ; sinon, une migration `alter … drop/add constraint`.

### Nits
- `tagesbericht_erinnern` : une ligne restée `kanal='ausstehend'` (le client tombe entre l'écriture et l'envoi Team) bloque tout nouveau rappel ce jour-là (« Heute schon erinnert »), sans voie de reprise autre que le lendemain.
- `tagesbericht_stand` liste aussi les comptes de la leitung elle-même dès qu'ils ont une affectation.
- La bande du Ressort (coque, pas le module) a des pastilles hautes de 34 px à 1500 et larges de 42 à 43 px (« KW », « Tag ») à 390. Ce sont les seuls écarts de cibles hors du mois à 360 (voir §4).
- A11 (saisie riche, `textFormat.js`, `TextAnzeige.jsx`) : aucun `dangerouslySetInnerHTML`, `innerHTML`, `href` ni `javascript:`. Le serveur range le texte tel quel (20000 caractères, ⑰). Sain. `korrekturen` ne garde plus le contenu d'un texte changé (`art:'text_geaendert'`), ce qui est conforme à DSGVO Art. 17.
- A12 côté serveur : `search_path ''` sur les 9 fonctions nouvelles. `tagesbericht_stand` et `erinnern` refusent sans les deux clés, sans profil actif, pour un Mitarbeiter, et pour un bureau sans le droit. Rien du contenu ne sort : dates seulement, jamais statut, texte ou heure. L'envoi Team passe par la RPC existante `dispo_nachricht_senden`, avec un message de dates seulement. Pas de lien paie.

## 4. Banc visuel — résumé (`css/stufe-a-fbe/VERDICT.md`, 70 captures, 62 écarts)

| critère | ÉCARTS | lecture |
|---|---|---|
| débord 360/390 | 0 | — |
| contraste ≥ 4,5:1 | 2 | N3, la case TEAM GESAMT en sombre (390 et 1500). Les faux 1:1 / 1,08:1 de la passe c3 ont disparu avec la normalisation canvas. |
| cibles ≥ 44 px | 56 | 54 viennent des pastilles de la **bande de la coque** (34 px de haut à 1500, 42–43 px de large à 390), hors module. 2 viennent du mois à 360 (`tb-monat-tag` 39,7 px de large, annoncé par A9). Dans `.tb-modul` à 390 et 1500 : 0. |
| en-tête (bande) | 0 | Bande du Ressort sur les 70 captures, aussi pour Stand. |
| libellés + mesures propres | 4 | `mein-nurlesen_*` : `tb-kopf` + rangée d'onglets + 2 h2 dans le lecteur (§2). Mois A9, KW, `<dialog>` « Groß schreiben » (ouvert, 390 × 900 = plein écran) et `tb-werkzeugleiste` (défile dans son cadre) : OK. |
| console | 0 | — |
