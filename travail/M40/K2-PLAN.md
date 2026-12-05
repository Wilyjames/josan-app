# K2 — plan : « Mein digitaler Zwilling » dans l'app Mitarbeiter (05.12)

Mission : inbox/M10/20261205T122713Z-M3-deux-fenetres-autre-compte.md (« Fenêtre K2 », point 2), modifiée par
inbox/M10/20261205T130627Z-M3-K2-mise-a-jour.md. Cahier des charges : travail/M40/DEMANDE-TRAVAIL-M10.md, sections
« NOUVEAU LOT de la propriétaire : Mein Zwilling » et « nom de l'entrée par profil ».

## 0. État au moment du plan (date -u : 2026-12-05 13:16Z → rédaction ~13:40Z)
- Lot serveur de R17 : `m10/mein-zwilling-1205` @5269569b33 (prod train21 2a6dfe85c4 fusionnée). **PAS ENCORE EN PROD**
  (absent de travail/M40/EN-PROD.md et du journal CMP-PAIE-1122.md ; ETAT M3 13:03Z : « R17 : bancs Mein Zwilling »).
- Je ne code donc rien dans une branche de prod. Ce plan est fait sur la lecture de @5269569b33.
- Écart de nommage à signaler à M3 : la demande M3 dit branche `k2/mein-zwilling-ma-1205` et « K2-mein-zwilling-ma-pret <sha> » ;
  mon ordre de mission (M10) dit `m10/mein-zwilling-app-1205` et « K2-pret @SHA ». **J'applique l'ordre de M10** et j'écris
  les deux formes dans la ligne de déclaration pour que M3 la trouve.

## 1. Ce que R17 a livré (lu, rien à refaire)
- Migration `20261205112300_tagesbericht_mein_zwilling.sql` + inverse : `public.tagesbericht_mein_zwilling_lesen()`,
  security definer, lecture seule, filtrée pour `auth.uid()` et le jour de Berlin.
  - Clé AUS → 55000 avant toute lecture ; module éteint / anonyme / profil inconnu ou inactif → 42501.
  - **Tout profil actif est servi, Mitarbeiter compris** ; sans fonction ce jour : listes vides (état vide propre).
  - Rend : `heute`, `funktionen`, `schritte` (sans paie/geld), `schritte_gelesen`, `auftraege`, `signale` (sans Lohn ni
    paie/geld), `vertretung.{ich_vertrete, mich_vertreten}` (nom affiché seul, jamais d'uuid d'autrui).
- Client Büro : `tagesberichtRepository.meinZwillingLesen()`, `schalter.js` (`meinZwillingAn()`, `MEIN_ZWILLING_SCHALTER`,
  `MENUE_EINTRAG_MEIN_ZWILLING`, bit 32 du stand), écran `tagesbericht/components/MeinZwilling.jsx` (4 cartes) monté par
  App.jsx (2 ajouts en fin de ligne, GO M3). Sa fiche dit : « Rien dans l'app Mitarbeiter (src/ma) pour ce lot » → c'est ma part.

## 2. Où l'app Mitarbeiter peut l'accueillir SANS toucher un intouchable
- L'app Mitarbeiter vit dans App.jsx (intouchable). Son onglet **Heute** monte `smart/components/LageMitarbeiter.jsx`
  (module ordinaire) avec `heuteQuellen` = `{ data, me, nurLesen, toast, onTab, … }`. C'est déjà là que se branchent
  `FuerDichPlatz`, `HeuteAufgabenQuellen`, `NeuInTeamQuellen` (maHeute/components).
- **Point d'accroche choisi** : un nouveau composant `maHeute/components/MeinZwillingPlatz.jsx`, monté dans
  `LageMitarbeiter.jsx` juste après `FuerDichPlatz` : `{q ? <MeinZwillingPlatz nurLesen={q.nurLesen} toast={q.toast} /> : null}`.
  - **0 octet dans App.jsx**, ni dans styles.js, roles.js, AuthGate.jsx, CSS commun. Pas d'arbitrage M3 nécessaire.
  - La Schale (src/ma/MaSchlank.jsx) ne monte pas Heute elle-même (tout geste = app complète) : rien à y changer.
- Si M3 préfère une entrée dans la barre d'onglets ou le menu Profil : cela touche App.jsx → je demanderai l'arbitrage, je ne le ferai pas d'office.

## 3. Comportement
- **AUS** (clé absente, « aus », toute autre valeur, carte non lue, `tagesbericht:modul` éteint) : `MeinZwillingPlatz`
  rend `null` **avant tout hook coûteux et avant toute lecture** → DOM de Heute identique à l'octet à hier ; aucun appel RPC
  (banc : espion sur `supabase.rpc` = 0 appel sous AUS).
- **Vue empruntée** (`nurLesen` = viewAs d'un Dispo) : `null`, comme `FuerDichPlatz` (la RPC lit `auth.uid()` = le Dispo,
  on montrerait SES fonctions comme celles du MA regardé).
- **AN** : une carte d'entrée « Mein digitaler Zwilling » dans Heute (style `sx-karte`, même famille que « Für dich »),
  avec 1 ligne de résumé (« 2 offene Schritte · 1 Auftrag » ou « Heute nichts für dich ») ; un tap ouvre le panneau plein
  écran (feuille MA, retour « Zurück ») avec les 4 sections : **Meine Schritte, Meine Aufträge, Meine Signale, Meine Vertretung**.
  - Repeinte quand la carte arrive : `useSyncExternalStore` sur le même abonnement que `useTagesberichtSchalter`.
  - Données : UNE lecture `tagesberichtRepository.meinZwillingLesen()` ; le client ne filtre rien.
  - Gestes : les mêmes que l'écran Büro (« Erledigt melden » / « … weitergeben » par `ablaufGesten.weitergeben`,
    « Übernehmen » par `auftragUebernehmen`), avec les contrôles serveur d'aujourd'hui. Un refus serveur s'affiche tel quel.
    Aucun droit nouveau. Si le banc montre qu'un Mitarbeiter ne peut pas faire un geste aujourd'hui, le bouton n'est pas
    caché côté client pour « faire joli » : le refus serveur reste la règle, et je le signale à M3.
  - Sans fonction : un état vide propre (une carte, une phrase), jamais 4 cartes vides.
  - Lecture en échec : « nicht gelesen », jamais une liste vide inventée.
- **Réutilisation** : je factorise la vue des 4 sections hors de `MeinZwilling.jsx` seulement si cela laisse l'écran Büro
  identique à l'octet (banc R17 `mein-zwilling-1205.test.jsx` vert sans modification). Sinon : composant MA propre qui
  réutilise les mêmes constantes de texte (`MZ_TITEL`, `MZ_LEER`, …) importées, pas copiées.
- **Chunk MA** : le panneau est chargé paresseusement (`import()` au premier tap) ; la carte d'entrée n'importe que
  `schalter.js` (déjà léger) et le repository au moment de la lecture. Bancs perf MA (`ma-weg-direkt`, barrels) à garder verts.
- Style : jetons `--t-*`/`--fs-*`/`--fw-*`/`--sp-*`, au plus 2 graisses par carte, icônes du design system (StartIcon),
  pas d'emoji, pas de bloc-titre ModulKopf, puces `.pa2-chip`, clair ET sombre AA. CSS dans `maHeute/stil.js`
  (injection du module, pas le CSS commun).

## 4. Bancs prévus (tous `--maxWorkers=1`, UTC PUIS Berlin)
1. **AUS/AN** (`src/__tests__/k2-mein-zwilling-ma-1205/aus-an.test.jsx`) : rendu de `LageMitarbeiter` avec et sans le
   composant ; sous AUS, `innerHTML` identique à celui de la base (empreinte md5 figée sur la prod du moment) et 0 appel
   RPC ; sous AN, entrée présente, panneau à 4 sections ; `nurLesen` → rien.
2. **Droits par rôle** (PGlite, sur la migration de R17 telle quelle, `…/rechte-pglite.test.js`) : Mitarbeiter titulaire,
   Mitarbeiter remplaçant du jour, Mitarbeiter sans fonction (état vide), Büro, Leitung, GF sans fonction, profil inactif
   (42501), anonyme (42501), clé AUS (55000). Chacun ne voit que SES étapes / Aufträge / signaux / Vertretung ; aucune
   étape ou signal paie/geld ; aucun uuid d'autrui dans le JSON rendu ; aucune table de paie lue.
3. **Écran** (jsdom) : états chargement / échec / vide / plein, gestes (portes injectées), refus serveur affiché.
4. **Chromium** (`…/mein-zwilling-ma-browser.test.js`) : 3 profils au moins (MA titulaire, MA remplaçant, MA sans fonction)
   × 390/1280 × clair/sombre ; aucun débordement horizontal en 390 ; ≤ 2 graisses par carte. Captures dans
   `travail/K2/captures-mein-zwilling-ma-1205/`, noms inventés. Je regarde chaque image et j'écris le tableau défaut → corrigé.
5. **Preuve 137** sur la tête finale (après fusion de la dernière prod du journal) : zone du lot + bancs R17, lauf4,
   audit+design, t12, manifeste db, build 140 (D70 : 4 VITE_SUPABASE_* factices, 0 domaine réel dans dist/, dist/ non
   commité), Chromium. Recouvrement prod ↔ lot listé (§137 B).

## 5. Déroulé
1. Attendre « EN PROD » du lot R17 (EN-PROD.md + journal). Vérification à chaque passage.
2. `git switch -c m10/mein-zwilling-app-1205 <SHA prod du journal>` ; commits `K2 <k2@bus>` ; push ≤ 30 min.
3. Composant + montage + style → bancs 1 et 3 → banc 2 → Chromium + captures → preuve 137 → rapport
   `travail/M40/K2-mein-zwilling-app.md` → « K2-pret @SHA » dans inbox/M3. **Seule M3 pose et allume.**
- Pas de migration prévue (la RPC de R17 suffit). Si un besoin serveur apparaît : je m'arrête et je le dis à M3.
