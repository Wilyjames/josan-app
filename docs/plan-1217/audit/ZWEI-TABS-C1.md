# ZWEI-TABS-C1 — la méthode « deux onglets » sur les écrans du compte 1 qui écrivent (pose m)

Fenêtre C2-ZWEI-TABS-C1 (compte 2, lot F48) · 19.12.2026 · branche `reprise/c2-zwei-tabs-c1-1219`, créée depuis
`origin/reprise/pose-1218-m` @ cea0b203ea. Lecture + bancs seulement : aucun fichier existant modifié, aucune migration,
aucune clé. La paie n'a pas été ouverte.

## Méthode

La méthode R7 (B) de `scripts/recette-r7-1218/zwei-tabs.mjs` (et sa suite AUDIT-16 `zwei-tabs-schirme.mjs`, branche
RACCORD `reprise/v2-raccord-audit16-1218`) : un serveur PARTAGÉ, deux onglets qui ont chacun l'écran d'avant (pas de
temps réel), A écrit, puis B écrit sans relire. On regarde si la première écriture disparaît sans message.

Portée dans des bancs vitest (nouveaux fichiers, `src/__tests__/zwei-tabs-c1/`) :
- **Serveur** : le monde PGlite `m2-s-droits/_welt.js` (toutes les migrations de l'arbre de la pose m, droits de production).
  Aucun hôte réel, aucun réseau.
- **Onglets** : deux contextes Chromium (`mod-gemeinsam-1111/_chromium.js`), chacun avec le VRAI composant assemblé ;
  `window.__rpc` relié au serveur PGlite (`page.exposeFunction`). Hors ligne : l'appel lève `TypeError("Failed to fetch")`.
- Pour Dossier R6 (aucun écran de la pose m n'appelle `entscheiden`) et TERRAIN (magasin `storage.js`), les deux onglets
  sont rejoués au niveau du moteur / du dépôt, chacun avec ce qu'il a lu.
- Chaque perte prouvée est un `it.fails(...)` ; `ZWEI_TABS_ROT=1` lance le même test en `it(...)` : rouge pour la bonne raison.

Outil commun : `src/__tests__/zwei-tabs-c1/_zwei-tabs.js`.

## Résultat par écran

| Écran | A écrit, B écrit sans relire | Double clic | Hors ligne → en ligne | Verdict |
|---|---|---|---|---|
| **Selbst Stopp** (`v2/ansicht/selbst/SelbstFaelle.jsx`) | **PERTE MUETTE** : le vieux « Rückgängig » de B défait le Stopp que A vient d'écrire | 1 écriture | refus dit, rien écrit ; puis OK | **CONFIRMÉE** |
| **Ausführung** (`v2/ansicht/ausfuehrung/V2Ausfuehrung.jsx`) | Ja (A) puis Nein (B) : refusé ET dit, A tient | 1 geste | refus dit ; puis OK | Ja/Nein **écarté** |
| Ausführung — « Ja, zurücknehmen » des deux onglets presque ensemble | **DOUBLE EFFET MUET** : le retour métier s'écrit 2 fois ; B lit « Nicht ausgeführt » alors que son retour a écrit | — | — | **CONFIRMÉE** |
| Ausführung — « zurücknehmen » de B APRÈS A | refusé et dit, aucun second retour | — | — | écarté |
| **Dossier R6** (`v2/dossier/speicher.js`, moteur) | **ORDRE ORPHELIN MUET** : le 2e choix est refusé, mais son ordre Vernetzung « wartet_ja » reste vivant | 1 ordre | rien créé ; puis OK | **CONFIRMÉE** (pas encore d'écran) |
| **TERRAIN Fuhrpark** Verbrauch (`fuhrpark/repository.js`) | **PERTE MUETTE** : B change « Bus », son envoi remet l'ancien « Auto » → la valeur de A disparaît | (AUDIT-16) | — | **CONFIRMÉE** dans la pose m |
| TERRAIN Fuhrpark — même Fahrzeug renommé | déjà prouvé ROUGE par AUDIT-16 (Chromium, app entière) — non refait | — | — | confirmée par AUDIT-16 |
| **TERRAIN Material / Lagerort** (`lager`, `standort`) | refus nommé « Der Artikel wurde inzwischen geändert — bitte neu öffnen » (garde `_fp`) | fiche telle quelle | — | perte **écartée** (refus non montré à l'écran : AUDIT-16 JAUNE) |

## Pertes muettes confirmées

### 1. Selbst Stopp — un vieux « Rückgängig » défait un Stopp plus récent
- Code : `src/modules/v2/ansicht/selbst/SelbstFaelle.jsx:82` (`rueckgaengig` → `setzen` avec la valeur d'avant, absolue) ;
  `src/modules/zwillingRegler/selbst/selbst.js:69` (`setzen` n'envoie que `p_stufe`) ;
  `supabase/migrations/20261214120200_autopilot_autonomie.sql:308` (`zwilling_selbststaendigkeit_setzen` insère une nouvelle
  version sans comparer la version lue).
- Banc : `src/__tests__/zwei-tabs-c1/selbst-stopp-zwei-tabs.test.js` ①. Version rouge : `{"server":3,"bWarnt":false,"aSiehtGestoppt":true}` —
  Planung tourne à 3 alors que la dernière décision (A) était « Stopp » ; B lit « zurückgenommen, wieder wie vorher » ; A affiche encore « gestoppt ».
- Correctif proposé (compte 1) : la lecture rend déjà la version par Bereich (`zwilling_selbststaendigkeit` a `version`). Garder dans
  `meldung.rueck` la version écrite par le Stopp ; « Rückgängig » envoie `p_version_erwartet` (paramètre neuf, défaut null = comportement
  d'aujourd'hui) ; le serveur refuse `40001` si la dernière version du Bereich n'est plus celle-là ; l'écran dit
  « Inzwischen geändert — bitte neu laden » et relit. Variante sans migration : relire (`P.lesen()`) avant « Rückgängig » et refuser si
  `eigene` ≠ la valeur que le Stopp a posée.

### 2. Ausführung — deux « Ja, zurücknehmen » presque ensemble : retour métier écrit deux fois
- Code : `src/modules/v2/ansicht/ausfuehrung/V2Ausfuehrung.jsx:84` (`zurueck` relit l'ordre « ausgefuehrt ») puis
  `src/lib/vernetzung/ausfuehren.js:99` (le geste de retour s'exécute AVANT `zwilling_auftrag_rueckgaengig`, qui seul est verrouillé).
- Banc : `src/__tests__/zwei-tabs-c1/ausfuehrung-zwei-tabs.test.js` ②. Version rouge :
  `{"retours":2,"status":"rueckgaengig","a":"Rückgängig gemacht","b":"Nicht ausgeführt — bitte erneut versuchen."}`.
- Correctif proposé (compte 1, zone Vernetzung) : réserver d'abord, défaire ensuite — un pas serveur `ausgefuehrt → rueckgaengig_laeuft`
  (verrouillé `for update`, comme `vernetzung_auftrag_schritt`) AVANT `g.rueckgaengig`, puis `rueckgaengig` (ou retour à `ausgefuehrt`
  si le geste échoue). Le second onglet est refusé avant toute écriture et lit « Inzwischen geändert — bitte neu laden ».

### 3. Dossier R6 — le second choix laisse un ordre vivant hors du dossier
- Code : `src/modules/v2/dossier/speicher.js:103` (`handeln` crée l'ordre Vernetzung) puis `:110` (le serveur refuse
  « Schon entschieden », `supabase/migrations/20261218490000_v2_entscheidungsdossier.sql:178`) : l'ordre reste `wartet_ja`.
- Banc : `src/modules/v2/dossier/__tests__/dossier-r6-zwei-tabs-pglite.test.js` (déplacé par C2-ZUGANG-ROUGES I49 : hors de la V2 il faisait tomber `v2/dossier/__tests__/reinheit.test.js`) ①. Version rouge : ordre
  `v2dossier:…:var-b` en `wartet_ja` alors que le dossier dit `gewaehlt: var-a` ; B ne lit que `grund: "server"`.
- Aujourd'hui aucun écran n'appelle `entscheiden` : à corriger AVANT de brancher un écran de décision.
- Correctif proposé (compte 1) : relire le dossier (`dossierLesen(id)`) juste avant `handeln` et refuser si `phase ≠ gespeichert`
  (« Inzwischen entschieden — neu laden ») ; et, si le serveur refuse après coup, `neinSagen` sur l'ordre que l'on vient de créer
  (statut `verworfen`). Mieux : une réservation serveur (`zwilling_entscheidung_reservieren`, `for update`) avant l'ordre.

### 4. TERRAIN Fuhrpark Verbrauch — le panneau renvoie les deux nombres lus
- Code : `src/modules/fuhrpark/components/FuhrparkBereich.jsx:133` (envoie Auto ET Bus du formulaire lu) ;
  `src/modules/fuhrpark/repository.js:571-586` (`einstellungenSpeichern` écrit sans comparer à la lecture).
- Banc : `src/__tests__/zwei-tabs-c1/terrain-fuhrpark-material-zwei-tabs.test.js` ①. Version rouge : `{"auto":8,"bus":13,"bFehler":null}` —
  le 7,3 de A est perdu, B lit « ✓ Einstellungen gespeichert ».
- Déjà là (non refait) : AUDIT-16 (« même réglage » et « même Fahrzeug » ROUGES, Chromium) ; le correctif TERRAIN existe sur
  `reprise/fuhrpark-gleichzeitig-1218` (clé `fix:fuhrpark_gleichzeitig_1218`, `fuhrpark/gleichzeitig.js` + `GleichzeitigFrage.jsx`)
  mais **n'est pas dans la pose m**. À vérifier par le compte 1 : que ce correctif couvre aussi le cas « champs DIFFÉRENTS » (ici :
  Auto/Bus), pas seulement « même champ ».

## Écartées (avec banc vert)
- Ausführung Ja/Nein croisés (porte à états `vernetzung_auftrag_schritt`, `for update`) ; « zurücknehmen » séquentiel ; double clic
  (bouton désactivé) ; hors ligne (message « Nicht ausgeführt — bitte erneut versuchen. »).
- Selbst : double clic (un seul réglage), hors ligne (« Nicht gespeichert — bitte erneut versuchen. »).
- Dossier R6 : double choix identique (un ordre, idempotent), hors ligne.
- Material / Lagerort : fiche périmée refusée et nommée au dépôt (`material/repository.js` `ARTIKEL_VERALTET`, garde `_fp`),
  double clic = la fiche telle quelle. Reste (constat AUDIT-16, non refait) : l'écran ne montre pas ce refus.
- Dossier R6 « Messung » : ajout seulement (deux onglets = deux mesures, rien n'est écrasé).

## Bancs (UTC et Europe/Berlin, chaque fichier seul, --maxWorkers=1 ; contrôle `grep -E 'failed|skipped|:: *$'` vide)

| Fichier | Résultat (normal) | Version rouge (`ZWEI_TABS_ROT=1`) |
|---|---|---|
| `selbst-stopp-zwei-tabs.test.js` | 3 passed · 1 expected fail | ① rouge : server 3 au lieu de 1 |
| `ausfuehrung-zwei-tabs.test.js` | 4 passed · 1 expected fail | ② rouge : 2 retours au lieu de 1 |
| `dossier-r6-zwei-tabs-pglite.test.js` | 2 passed · 1 expected fail | ① rouge : ordre var-b « wartet_ja » |
| `terrain-fuhrpark-material-zwei-tabs.test.js` | 2 passed · 1 expected fail | ① rouge : Auto 8 au lieu de 7,3 |

Quand le compte 1 corrige : passer le `it.fails` correspondant en `it` (le banc devient la garde).

## BESOIN COMPTE 1
- `src/modules/v2/ansicht/selbst/SelbstFaelle.jsx` + porte `zwilling_selbststaendigkeit_setzen` : Rückgängig avec version attendue (§1).
- `src/lib/vernetzung/ausfuehren.js` `rueckgaengigMachen` + migration Vernetzung : réserver avant de défaire (§2).
- `src/modules/v2/dossier/speicher.js` `entscheiden` : relire / réserver avant `handeln`, retirer l'ordre en cas de refus (§3).
- Poser `reprise/fuhrpark-gleichzeitig-1218` (fix:fuhrpark_gleichzeitig_1218) et vérifier le cas champs différents (§4).
- Material : montrer à l'écran le refus « inzwischen geändert — bitte neu öffnen » (constat AUDIT-16).
