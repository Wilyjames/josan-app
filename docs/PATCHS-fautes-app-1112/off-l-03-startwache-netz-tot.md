# PATCH off-l-03 (part 2) — réseau mort, `navigator.onLine` vrai : la garde de démarrage efface la session

12.11.2026, M2.fautes-app. **PATCH à leur propriétaire, non appliqué par moi.** Fichiers : `src/AuthGate.jsx`,
`src/components/StartWache.jsx`. `src/lib/startWache.js` ne change PAS.
Base : 33b @ed6b4c7ad0. Chaque fragment AVANT est unique dans son fichier ; aucune ligne n'est insérée.

## Cause (lue dans le code de la 33b, sans exécution)
Sonde : m2/p-off-l-1111, scripts/profils-1111/off-l-03-reseau-mort.rouge.mjs. Écran final relevé par chef-profils-2 :
le formulaire « Willkommen zurück. ».
1. La sonde coupe le serveur par `req.socket.destroy()` (off-l-lib.mjs:56, :85). La lecture du profil échoue sans statut HTTP.
2. Le correctif PR-off-l-03 d'A.l-storage (AuthGate.jsx:633 et :669) entre alors par la mémoire de l'appareil,
   via `ausDemGedaechtnis()` : `notausgangRef.current = true`, `setZustand("ok")`.
3. 8 s plus tard (`START_WACHE_MS`), `useStartWache` (StartWache.jsx) voit l'écran de démarrage encore là.
   Il calcule `offline = navigator.onLine === false` = **false**, puisque le réseau est mort mais onLine vrai.
4. `startWacheEntscheid` (src/lib/startWache.js:42-43) reçoit `durchNotausgang = true` et `offline = false`, et rend « anmelden ».
5. `onZurAnmeldung` (AuthGate.jsx:347) appelle `sitzungOertlichSchliessen()` : la session locale est effacée et l'écran
   revient au formulaire. Or l'appareil avait tout pour ouvrir l'app. Le témoin « mode avion » passe, lui, parce que
   onLine faux donne `offline` vrai et la garde rend « ok ».
La règle de la lib est juste. C'est l'appelant qui ne lui dit pas que le réseau est MORT quand onLine ment.

## Correctif (derrière l'interrupteur `start_wache_netz_tot`, AUS) — 4 lignes remplacées, 0 insérée
Diff prêt à appliquer : `docs/PATCHS-fautes-app-1112/off-l-03-startwache-netz-tot.patch`, avec son banc
(`git apply --check` passe sur la 33b + mon wagon).
- AuthGate.jsx l.633 et l.669 : à l'entrée par la mémoire due au RÉSEAU (statut 0 / rejet), on pose
  `notausgangRef.netzTot = true`. AUCUN identifiant neuf : le banc l-storage-1111/pr-off-l-03-netz-tot-gedaechtnis
  exécute ces branches avec une portée fixe, qui contient déjà `notausgangRef` ; un `netzTotRef` neuf l'avait cassé
  (2 rouges, mesurés puis retirés).
- StartWache.jsx : `import { schalterAnGemerkt } from "../data/backendFlag.js"` sur la ligne d'import existante, et
  `const offline = (navigator.onLine === false) || (r.notausgang.netzTot && schalterAnGemerkt("start_wache_netz_tot"))`.
  **`schalterAnGemerkt`, pas `schalterAn`** : voir ③ ci-dessous.
- src/lib/startWache.js : inchangé. La règle « hors ligne et jeton valable → ok » existe déjà.
- Nom sans « : » (scripts/echtzeit-karte.mjs).
Limite : sous EIN, la garde attend l'événement `online`, qui ne vient pas (onLine déjà vrai) ; elle ne re-tranche pas.
Le jeton reste valable ; une session morte sera dite par le premier 401 (sitzung-tot.js).

## ③ Mise à jour 12.11 08:55Z — pourquoi la première version restait rouge EIN
Passage de M2.chef-preuves (08:42–08:45Z, sous piège, N = 0) : rouge AUS, et ROUGE EIN aussi, sur « Willkommen zurück ».
CAUSE : la carte des interrupteurs ne vit qu'en mémoire (src/data/backendFlag.js, `ladeKonfig` → `konfigSetzen(null)`
quand la lecture tombe). La page rouverte SANS réseau ne relit pas app_config : `schalterAn("start_wache_netz_tot")`
y vaut false, et le patch ne s'allumait jamais au moment où il sert. Il n'y a ni flag d'accueil manquant, ni garde
lue avant le flag : c'est la LECTURE de l'interrupteur hors ligne qui manquait.
CORRECTION dans MON fichier (src/data/backendFlag.js, commit sur m2/fautes-app-1112) : `schalterMerken` /
`schalterAnGemerkt`. Pour les seuls interrupteurs de `GEMERKTE_SCHALTER` (= ["start_wache_netz_tot"]), la dernière
valeur lue au serveur est gardée sur l'appareil (localStorage `v2:schalter_gemerkt`), réécrite ou effacée à chaque
lecture réussie. Banc off-l-03-schalter-gemerkt 6/6.
Le patch StartWache lit désormais `schalterAnGemerkt`. Pour un passage EIN, l'interrupteur doit avoir été LU une fois
EN LIGNE sur l'appareil : semer read_from AVANT le premier login (en ligne), comme la prod l'aura.

## Preuves (12.11, M2.fautes-app, sans navigateur)
- Banc du patch `src/__tests__/preuves-1111/off-l-03-startwache-netz-tot.test.js` (dans le .patch) : 6/6 sur l'arbre
  patché (mise à jour ③) ; sur la 33b, 2 rouges (marque AuthGate, EIN → « ok ») et 3 verts (AUS, serveur lent, mode avion). Il exécute
  l'expression `offline` RÉELLE de StartWache.
- Voisins sans navigateur, harnais compris (75 fichiers citant AuthGate/StartWache, 1 banc navigateur retiré) :
  689 verts avant = 689 après.
- eslint : 0 erreur sur les deux fichiers.
- Navigateur : à demander à M2.chef-preuves, sous piège. Attendu : sonde rouge AUS, verte EIN, avec `read_from`
  {"start_wache_netz_tot":"an"} semé avant le login. Si elle reste rouge EIN, relever l'écran final (« wird geladen » ?).

## Fiche d'interrupteur (à poser avec le patch) : docs/schalter/start-wache-netz-tot.md
Compter avant, en LECTURE SEULE : aucune donnée serveur concernée ; le comportement est local à l'appareil. Rien à compter.
Allumer : `update public.app_config set value = value || '{"start_wache_netz_tot": "an"}'::jsonb where key = 'read_from';`
Retour : `update public.app_config set value = value - 'start_wache_netz_tot' where key = 'read_from';`
