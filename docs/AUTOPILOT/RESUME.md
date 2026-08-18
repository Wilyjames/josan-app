PROTOCOL=v6
PHASE=P1 → **mode RETEST** (6 lignes `OPEN` : 1×`P1`, 2×`P2`, 3×`P3`)
CURSOR=**RETEST `P1` — une Zuordnung RÉELLE du Postfach (LN/Rechnung/Tankbeleg) après le n°262**
STATUS=✅ **TICK_CLOSED — la question posée avait une TROISIÈME réponse, et elle a découvert une porte.**
  ① **CE QUI ÉTAIT DEMANDÉ** : les jours de `T12-A`/`T12-C` (`KW 07 · 15.02-21.02.27`) sont-ils vides
  (absence de dossier correcte) ou planifiés (matériel invisible) ? **Ni l'un ni l'autre : PLANIFIÉS PUIS
  ANNULÉS.** Valeurs de champs, jamais le texte de page : `T12-A` n'a qu'un jour (Mo 15.02) — `08:00-16:00`,
  Kunde/A-Nr/PNr/Adresse **vides**, `status = Storniert` ; `T12-C` = Mi 17.02 même chose, plus un lundi qui
  ne porte QUE son titre. ② **DONC L'ABSENCE EST CORRECTE** : le n°116 est appliqué (`postfachBaustellen`
  saute les jours stornierts), la liste `|1` (T12-B) + `|3` (T12-D-APRES) est ce qu'elle doit être, et le
  matériel n'est pas perdu — l'en-tête du Kasten dit `📦 Material draußen (QR): P-TEST40-Kegel: 6` (seit
  14.08.26). **Trois définitions du « jour du chantier »** (`dayActive` · `dayLabels` · `postfachBaustellen`) :
  deux affichent, une seule classe — documenté, pas défectueux. ③ **DÉFAUT n°262, famille (ii)** : le panneau
  `DOKUMENT HINZUFÜGEN` acceptait `T12-C` comme cible (`🎯 1 BAUSTELLE`) alors qu'AUCUN dossier ne peut
  l'ouvrir — un LN/une Rechnung y était écrit pour de bon (`lnHochladen`, `zeitraumZuordnen`, coches `ln`/`re`
  **posées sur le jour annulé**) sans qu'aucun écran ne le montre. Deux fonctions du MÊME module, deux règles.
  **Correctif** : un prédicat unique (`tagStorniert`) partagé par le ciblage ET le dossier — la divergence ne
  peut plus renaître ; le refus **nomme sa cause** (6 langues). **DÉCISION** : pas étendu aux `Ausfallschicht`
  — leur dossier reste ouvert, les exclure creuserait le trou symétrique. **BALAYAGE DE FAMILLE** :
  `ln/rechnung.js` et `ln/management.js` lisent déjà `statusWirkung` — indemnes ; les autres lecteurs affichent.
  ④ **APRÈS DÉPLOIEMENT** (`index-BMIaj4gX.js`, `script[src]` relu AVANT tout geste) : `T12-C` → `🎯 0
  BAUSTELLE` + `⚠ Baustelle im Zeitraum ist storniert — keine Zuordnung möglich` ; `T12-A` idem.
  **CONTRE-ÉPREUVES** : `T12-B` même période → `🎯 1`, sans motif ; `T12-B` hors période → `🎯 0` **sans**
  motif (le message discrimine) ; `T11-BAU-NACHTRAG 05.08→05.08` (cas n°251) → `🎯 1` inchangé. ⑤ **SOL
  RENDU** : la puce `Mo` de l'éditeur est une COMMANDE, pas un onglet — elle a activé un jour pendant la
  mesure ; rendu à l'identique par le chemin de l'app (7 cartes, valeurs égales), re-vérifié sur le chunk
  neuf. Banc `n262` **12/12** (rouge-avant **7/12 rouges**) · `eslint` 0 · suite **520 fichiers / 8 027 tests verts** · console **0** · réseau **463× `200`, 0 4xx/5xx**.
LAST_CLOSED=**RETEST `P2` Kasten sans dossier** + **`n262`** · `PASS-JOUE` · `FRESH`
NEXT_DEFECT=**n263** · LAST_COMMIT=voir `git log` (n262) · LAST_BUILD=**`index-BMIaj4gX.js`** · Version ID
  `c65eb804-3aa1-48d9-94f4-15ec46a4a278` · AUTH_STATE=**authentifié** (session disque, Administrator)
OPEN_RESERVES=inchangées (`materialOffen` l. 3238 · `P0` paie sous compte non-Lohn · `RESERVE (donnée)`
  `state:lohnabschluss` · `RESERVE(compte)` écriture d'un rôle · TEST 8·10·11·12·15·16·23·24·46·56③·57·58 ·
  n°240·242·245·247·249·250 · `datencenterBadge` · `heuteMonat` · limite Kraftstoff · `schichtTor` · colonne 🏠) · REOPENED_CHAINS/AXES=aucun
OPEN_RETESTS=**6** : **`P1` Zuordnung réelle après n°262** (le refus est prouvé, l'ÉCRITURE non) · `P2`
  bundle `index-BMIaj4gX.js` (restent Lohn-Monat, Kraftstoff, Projekte) · `P2` bundle `index-Cn_507Rb.js`
  (absorbé par le précédent) · `P3` `DEFEKT` · `P3` « par Mitarbeiter » · `P3` `planNachricht`. STALE_PASSES=**aucune** · FLAKY_BLOCKERS=**aucun**
NEXT_ACTION=Jouer une Zuordnung RÉELLE : `Postfach ▸ T12-B · 16.02.27 ▸ DOKUMENT HINZUFÜGEN`, LN téléversé, prouver les DEUX bouts (volet `LEISTUNGSNACHWEISE & RECHNUNG` du dossier **et** coche `LN` sur le jour du
  Wochenplan), puis le même dépôt visant `T12-C` doit être refusé avec son motif SANS rien écrire.
  ⚠ À nettoyer en fin de campagne : `P-N260-PROJEKT` + son `N-001`. ⚠ Arbre : `package.json`,
  `package-lock.json`, `capacitor.config.json` = travaux Capacitor/iOS de Wilfrid — jamais touchés.
