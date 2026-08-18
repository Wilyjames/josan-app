PROTOCOL=v6
PHASE=P1 → **mode RETEST** (5 lignes `OPEN` : 2×`P2`, 3×`P3` — la `P1` est fermée)
CURSOR=**RETEST `P2` — le bundle `index-BMIaj4gX.js` : relire Lohn-Monat, Kraftstoff, Projekte**
STATUS=✅ **TICK_CLOSED — le refus était prouvé, l'ÉCRITURE ne l'était pas. Elle l'est.**
  ① **LE SOL, aux valeurs de champs** : `Postfach ▸ 15.02-21.02.27|1 · T12-B · 16.02.27` = `OHNE LN: 1 ·
  OHNE RE: 1`, ligne `Di 16.02.27 | — | — | — | — | — | —`, panneau `select[3]=T12-B` + dates
  `2027-02-16/2027-02-16` + `🎯 1 BAUSTELLE` ; `Wochenplan KW 07` = **7 cartes, 21 pastilles, 0 en classe
  `wm-tick on`** (jamais le texte : `styles.js` l. 1723-4) ; en-tête `15:00 h · 281,02 € · 0/1 bestätigt`.
  ② **LES DEUX BOUTS** après `📎 LN hochladen` (`P-N262R-leistungsnachweis.pdf`) : le dossier passe à
  **`OHNE LN: 0`** avec `Di 16.02.27 · LN ✓ · 📎 öffnen · Administrator · 19.08.26`, **et** la pastille du
  Wochenplan passe `off → ON` sur **la seule** carte `Di 16.02 · T12-B · 08:00-16:00 · 100 SI` — les six
  autres, dont `T12-A`/`T12-C` stornierts, restent `off`. **Rechargement complet** : les deux bouts tiennent,
  en-tête inchangé (un LN ne déplace ni heure ni euro). **TROISIÈME bout** : `📎 öffnen` ROUVRE le document
  (visionneuse + `iframe src="blob:…"`) — le blob est écrit ET relu.
  ③ **LA CONTRE-ÉPREUVE, réellement jouée** : le bouton d'upload **n'est pas `disabled`** quand la cible est
  vide (garde dans `addLn` l. 172, AVANT `prepFile`/`saveFile`) — lire `🎯 0 BAUSTELLE` ne prouvait que
  l'intention. Dépôt **tenté deux fois** sur `T12-C`/`17.02.27` : sonde `MutationObserver` armée dans un
  appel SÉPARÉ du geste → **un seul nœud**, `toast warn :: Baustelle im Zeitraum ist storniert — keine
  Zuordnung möglich` ; réseau **939 requêtes `/rest/v1`, 939× `GET 200`, ZÉRO `POST`/`PATCH`/`PUT`/`DELETE`**
  (les écritures KV passent par `app_state.update()/upsert()`, `supabase.js` l. 86-104) : ni rattachement,
  ni blob ; `T12-C` toujours `LN=off` après rechargement. **NO-REENTRY** tenu, sonde retirée dans le tick.
  ④ **SOL RENDU par le chemin de l'app** (`🗑 LN entfernen` → `OK, löschen`) : `OHNE LN: 1`, `LN —`,
  `DATEI —`, `KW 07` = 7 cartes / 0 pastille `on`. **Une seule trace demeure et elle est VOULUE** :
  `ZUGEORDNET VON` garde `Administrator · 19.08.26` — `dateiLoeschen` conserve le `rec` et n'annule que
  `fileId` (Wortlaut 24.07 « dans tout les zuordnung il doit avoir le nom et la date ») : `UNEXPECTED_CHANGES`
  **expliqué**, pas défaut. **DÉCISION** : rendre le sol plutôt que laisser le LN — il sert de référence à la
  preuve du n°262. **Aucun code touché** (ni lint, ni banc, ni déploiement). Console **0** · réseau **0 4xx/5xx**.
LAST_CLOSED=**RETEST `P1` Zuordnung réelle du Postfach** · `PASS-JOUE` · `FRESH` (aucun défaut à nommer)
NEXT_DEFECT=**n263** · LAST_COMMIT=voir `git log` · LAST_BUILD=**`index-BMIaj4gX.js`** · Version ID
  `c65eb804-3aa1-48d9-94f4-15ec46a4a278` · AUTH_STATE=**authentifié** (session disque, Administrator)
OPEN_RESERVES=inchangées (`materialOffen` l. 3238 · `P0` paie sous compte non-Lohn · `RESERVE (donnée)`
  `state:lohnabschluss` · `RESERVE(compte)` écriture d'un rôle · TEST 8·10·11·12·15·16·23·24·46·56③·57·58 ·
  n°240·242·245·247·249·250 · `datencenterBadge` · `heuteMonat` · limite Kraftstoff · `schichtTor` · colonne 🏠) · REOPENED_CHAINS/AXES=aucun
OPEN_RETESTS=**5** : `P2` bundle `index-BMIaj4gX.js` (**restent Lohn-Monat, Kraftstoff, Projekte, volet
  MATERIAL** — Postfach et Wochenplan viennent d'y être relus, écriture comprise) · `P2` bundle
  `index-Cn_507Rb.js` (absorbé) · `P3` `DEFEKT` · `P3` « par Mitarbeiter » · `P3` `planNachricht`. STALE_PASSES=**aucune** · FLAKY_BLOCKERS=**aucun**
NEXT_ACTION=Relire sur `index-BMIaj4gX.js` ce qui n'y a pas été mesuré : **Lohn-Monat** (sol `Summe 3 · 19:00
  · 88,00 € · −6,98 € · 81,02 €`), **Kraftstoff**, **Projekte**, et le **volet MATERIAL d'un dossier rempli**
  (`T12-C` porte `P-TEST40-Kegel: 6` depuis le 14.08). ⚠ À nettoyer en fin de campagne : `P-N260-PROJEKT` +
  son `N-001` ; rien du tick 19.08 (LN de test retiré par l'app, blob rendu). ⚠ Arbre : `package.json`,
  `package-lock.json`, `capacitor.config.json` = Capacitor/iOS de Wilfrid — jamais touchés.
