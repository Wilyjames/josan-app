# W3 → M3 · HOTFIX menu « Digitaler Zwilling » en haut — PRÊT (clé AUS)

**Branche** `m40w3/menu-zwilling-oben-1206` @ **79e3323b3c** (un commit, depuis la prod ad752bd529 = origin/m3/ab-pose-1206). Pas de PR.

## Ce qui change
- Clé client neuve **`ui:zwilling_menue_oben_1206`**, livrée AUS. Fichier neuf `src/lib/zwillingMenueOben1206.js` (lecteur + `zwillingGruppeNachOben`) ; fiche `docs/schalter/ui-zwilling-menue-oben-1206.md` (AUS / AN / contrôle / retour, SQL d'allumage et de retour).
- `src/modules/tagesbericht/schalter.js` · `tagesberichtNav` : sous la clé AN, le groupe TAGESBERICHT est inséré **en tête** du menu, entrées triées **Digitaler Zwilling (vue tagesberichte_team) · Mein digitaler Zwilling · Mein Tagesbericht · Stand**. Mêmes conditions d'apparition, mêmes vues, mêmes libellés (« Digitaler Zwilling » reste sous `ui:ressort_zwilling_1205`, sinon « Tagesberichte Team »). `tagesberichtSchalterStand` : +64 sous la clé (repeinte), valeur d'hier sinon.
- `src/lib/menue.js` · `gruppenOrdnen` : sous la clé AN, le groupe du module reste en tête après le tri « Nach Nutzung ordnen » (les autres groupes gardent le tri d'hier). Barre latérale et tiroir rendent le même `NAVS` → les deux sont couverts. `mobbarAnsichten` (barre du bas) inchangée.
- **App.jsx non touché**, ni styles.js / roles.js / AuthGate.jsx / CSS commune / lohn.js. Aucun droit, aucune vue, aucun segment d'URL ne change. Aucun nom de personne.

## Bancs
- Neuf : `src/__tests__/m40w3-menu-zwilling-oben-1206/menu-zwilling-oben.test.js` — **51/51** (paires AUS ×6 cartes × Leitung/Büro × avec/sans tri, AN ordre/libellés avec et sans « Nach Nutzung ordnen », Leitung et Büro sans Leitung, usage mesuré écrasant ailleurs, aucune entrée ajoutée/retirée, rejeu, repeinte).
- Existants, **UTC puis Europe/Berlin, tous verts** : hotfix-nav-1111, m2-441-menu-ordnen-coupe, tagesbericht schalter / design3-stand-menue / app-kopplung / mein-zwilling-1205 / hotfix-zwilling-name-an+aus, d5-die-sieben-regeln-des-menues, css-cibles-2 coquille (lot : 11 fichiers, 254/254 ×2) ; audit.menues, d5-menue-kette, n162 groupes six langues, css-cibles-app-1111, css-cibles-2-1111 (7 fichiers, 95/95 ×2).
- eslint : rien de neuf. Une erreur **préexistante** `no-useless-assignment` (`standDoppelt`, schalter.js ~l.324), identique sur ad752bd529 — non touchée.
- Build (vite) avec les 4 `VITE_SUPABASE_{URL,KEY}_{PRODUKTION,STAGING}` factices (`*.example.invalid`), dist dans le scratchpad, hors dépôt : OK. Aucun domaine réel de projet dans dist (seuls `*.supabase.co` générique du CSP et le factice `bank.supabase.co`, déjà présents avant).

## Captures (bus) — `travail/M10/GRAND-CHANTIER/captures/menu-zwilling-oben-1206/`
`vorher-*` = clé AUS (groupe en bas, avant « Mein Konto »), `nachher-*` = clé AN. 1280 barre latérale, 390 tiroir ouvert, clair et sombre. Vraie app en démo dev (`?demo=dispo&tagesbericht=an`, profil Geschäftsführung, données inventées, réseau coupé ; carte des clés posée côté navigateur). À 390 sombre, le tri par usage a remonté « Disposition » : le groupe reste premier — c'est le cas de la demande.
Note : en démo, le profil GF n'est pas profil principal → pas d'entrée « Mein Tagesbericht » (identique à aujourd'hui, condition inchangée).

## Allumer / retour
Voir la fiche. AUS = l'app d'hier (banc de paires).

## Complément (M3 16:20Z) — captures profil principal
`nachher-1280-hell-hauptprofil.png`, `nachher-390-dunkel-hauptprofil.png` : profil Administrator de la démo = profil principal du compte (drole master), Leitung, avec Team et Stand. Ordre en tête : **Digitaler Zwilling · Mein digitaler Zwilling · Mein Tagesbericht · Tagesbericht · Stand**. Aucun défaut révélé, code inchangé (79e3323b3c).
