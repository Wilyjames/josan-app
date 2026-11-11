# RAPPORT — a/rev-einsatzsteuerung-1111 (poste M1.c-einsatz, module einsatzsteuerung)

## Reprise (11.11, compte M1)
- Branche reprise à 496dff4d85 (Revue 15 de l'autre compte, « FINIE », sans rapport dans git ; point d'arrêt = relevé du chef groupe-2.md + dernier commit).
- a/mod-einsatzsteuerung-1111 @9fdcba36f1 : déjà contenue (fusion 13504d96d).
- Fusion de origin/coord/train-ecrans-5 @ac82d59cc (train 29) — merge, sans conflit.

## Déjà fait par la Revue 15 (rien refait)
- mod 1–15 (cloche « Plan senden », Befund Zweitfunktion, homonymes Unterkunft, Schulung, Zwilling, distances, import/adresses double tap, Befund semaine ~0,5 s → dizaines de ms).
- Revue 1–13 : Nachweis du Schicht-Detail, course de la matrice, « Meine Angaben », jour de Berlin (km), noms accessibles, F03 (R1 8301818920, R2 c5d4f91bd6, R3 d126570d99, logic.js 465a5a3790), bancs hotfix-0611 hors calendrier, TRANCHÉ D1 (heure de Berlin), « Plan senden » (compteur, singulier), P061-5.
- P036-F1 (0a1af25558), P036-F3 (496dff4d85).
- Reste hors module : affichage App.jsx:10992 (Lot C) ; F12 = lecture prod reportée (décision n° 16).

## Bancs après fusion du train 30 (7e8b6d789)
- `npx vitest run src/modules/einsatzsteuerung src/__tests__/rev-einsatzsteuerung-1111` : 136 fichiers, 1267 tests, EXIT=0
- 8 bancs hors module qui montent NamensWahl/namenKern : 192 tests, EXIT=0
- `npx eslint src/modules/einsatzsteuerung` : 0 erreur, 2 avertissements, EXIT=0
- Invariants : App.jsx 22520, styles.js 21440, roles.js 1901.

## Migrations
- Aucune.

## Revue en profondeur (compte M1)
### Corrigé (banc rouge avant, vert après)
1. LENTEUR — `namenKern.js#eintragDerZelle` (Wortlaut 552, nom violet) repliait toute la liste à chaque cellule. Grand plan 1 680 cellules × 300 noms : 504 000 pliages → 300 ; ~700 ms → ~5 ms (node, 3 passages). Table « valeur pliée → entrée » rangée contre le tableau (WeakMap), même règle (une seule entrée, sinon silence). Banc : `__tests__/rev-m1-zelle-liest-die-liste-einmal.test.js` (rouge : 504000 > 600).
2. COLLISION (Wortlaut 241 ②) — deux Disponenten sur la même cellule : A a le focus sans rien taper, B enregistre « Bernd », A sort (blur/Tab/Entrée) → l'ancien texte de A passait pour une saisie : il réécrivait son nom ou RETIRAIT l'homme de B (cellule vide). Le champ passe maintenant son repère (`letzteEmission` → `gesehen`) à `wahlSchritt` : un texte resté égal au repère n'écrit rien ; éteint aussi la double pose Entrée + blur avant l'écho. Banc : `__tests__/rev-m1-blur-ueberschreibt-den-kollegen-nicht.test.js` (8 rouges avant).
### Vérifié, sans faute
- Read-modify-write des magasins (`state:distanzmatrix`, `state:steuerfaelle`, `state:bareme`) : `sSeriell` relit et rejoue sur `Kollision` (storage.js) → pas d'écrasement entre navigateurs ; doublons déjà gardés (clientRequestId, contenu, fil relu).
- BaremEditor « Speichern » double clic : même `clientRequestId` → une ligne.
- Écrans local (vite + Playwright, réseau bloqué hors localhost), `?dev=dispo` → Einsatzleitung → Wochenplan, Kasten ouvert, champ « Gemeldet » ouvert : 390×844, 820×1180, 1440×900 → aucun défilement horizontal ; la liste des noms reste dans la fenêtre et contre son champ (écart 4 px), vers le haut quand la place manque (820).
### Lot 3 — double tap du Planungsassistent (reproduit puis corrigé)
6. « ＋ einplanen » (et « ✓ Übernehmen ») : MESURÉ au navigateur (vite local, ?dev=dispo, Kasten ouvert, Kandidaten (2)) — simple clic : 3 lignes (la personne visée) ; DOUBLE clic : 4 lignes, la personne visée ET la suivante (la liste se redessine, le bouton suivant glisse sous le doigt). Garde du panneau `tapSperre` (700 ms, nouveau fichier `tapSperre.js`) dans AssistentPanel.jsx. Après : double clic → 3 lignes, simple clic → 3 lignes. Banc `rev-m1-einplanen-doppeltipp.test.js` (rouge : module absent).

### Lot 2 — fautes routées vers le module
3. P026-1 part ① (porte, MAJEUR sécurité) — `logic.js#darfEingeplantWerden` lit `schicht.bis` et juge les papiers aussi au jour où la Nacht finit. Derrière l'interrupteur AUS `read_from["tuer_nachtschicht_ende"] = "an"` (PROTOCOLE §5 : change qui est planifiable ; analogie décision n° 22). Épingle `agenten-plan-tag-loeschen-kaskade.test.js:184` élargie aux deux formes pour la part App d'A.u-app2. Banc `p026-1-nachtschicht-papiere-am-endtag.test.js` (2 rouges avant). Fiche docs/schalter : à poser par A.
4. F22b — `src/__tests__/sim5-kasten-01…test.js:40` no-regex-spaces (` {2}`). `ps03…pglite.test.js:7` : après la fonte de a/q-f22b-1111 seulement.
5. F12d (strecke-holen.js, 429 ≠ « nicht gefunden ») — correction prête, NON POSÉE : le mock de geo.js dans `unterkunft/__tests__/k341…:66,81,96` ne fournit pas `geocodeMitGrund` (3 rouges) → FAUTE à M1.r28 (bus …092149Z…). Banc `f12d-429-ist-kein-nicht-gefunden.test.js.rouge` (2 rouges : 429, 503). Avec la pose : mettre à jour l'épingle S128-6 (bugs947/l10).

## Bancs (dernier passage, base fddbebab1, contient le train 30 b8f4157fed)
- `npx vitest run src/modules/einsatzsteuerung src/__tests__/rev-einsatzsteuerung-1111 src/__tests__/sim5-kasten-01…` : 139 fichiers, 1282 tests, EXIT=0
- 6 bancs hors module montant AssistentPanel : 58 tests EXIT=0
- 29 bancs hors module appelant `darfEingeplantWerden` : 465 tests EXIT=0 ; 76 autres lisant `einsatzsteuerung/logic` : 826 tests EXIT=0
- `npx eslint src/modules/einsatzsteuerung --quiet` : EXIT=0

## Commits
- Les commits c517120a0 et antérieurs (poussés) portent une ligne « Co-Authored-By » : laissés tels quels (pas de force-push, consigne du chef). Les commits suivants n'en portent plus.

## POINT D'ARRÊT
- Lots 1, 2 et 3 poussés. Session continuée sur ordre de M1 (09:23Z) ; chef = M1.chef-modules session …LHN5rozDH8MhEVjt4J ; RENDU au chef par send_message (pas de send_later).
- En attente : M1.r28 (mock k341) → poser F12d (patch prêt dans le scratchpad, à refaire depuis le message F12d s'il est perdu) + épingle S128-6 ; fonte de a/q-f22b-1111 → ps03:7 ; VERDICT lot C → SchichtDetail.jsx.

### À poser quand les tiers auront livré
1. **F12d** — dès que M1.r28 a ajouté `geocodeMitGrund` aux mocks de `src/modules/unterkunft/__tests__/k341-der-gemessene-weg-bleibt.test.js` (l.66, 81, 96 ; faute bus 20261111T092149Z-M1_c-einsatz-M1_r28-zett) :
   - appliquer ce diff à `src/modules/einsatzsteuerung/strecke-holen.js` (`git apply`) :

```diff
diff --git a/src/modules/einsatzsteuerung/strecke-holen.js b/src/modules/einsatzsteuerung/strecke-holen.js
index e1f176be6..a24023644 100644
--- a/src/modules/einsatzsteuerung/strecke-holen.js
+++ b/src/modules/einsatzsteuerung/strecke-holen.js
@@ -27,7 +27,7 @@
 //  d'homme n'a rien à cadencer.
 // ============================================================
 import { DISTANZ_QUELLE, DISTANZ_LAGE } from "./logic.js";
-import { geocode, hav } from "../../lib/geo.js";
+import { geocodeMitGrund, hav } from "../../lib/geo.js";
 
 // ============================================================
 //  16.10.2026 · BUGS-947 S128-6 — « PAS TROUVE » ET « PAS JOIGNABLE » NE
@@ -68,10 +68,11 @@ const ohneNetz = () => typeof navigator !== "undefined" && navigator.onLine ===
  *  réponse et ne doit donc rien écrire (BUGS-947 S128-6, ci-dessus). */
 export async function holenMitQuelle(strecke) {
   if (ohneNetz()) return { fehler: "netz" };
-  const A = await geocode((strecke || {}).von);
-  if (!A) return ohneNetz() ? { fehler: "netz" } : { km: null, grund: "Startadresse nicht gefunden" };
-  const B = await geocode((strecke || {}).nach);
-  if (!B) return ohneNetz() ? { fehler: "netz" } : { km: null, grund: "Zieladresse nicht gefunden" };
+  // F12d (11.11.2026) : sans RÉPONSE d'une source (429, 5xx, panne), ce n'est pas « nicht gefunden » — c'est « netz », qui n'écrit rien.
+  const a = await geocodeMitGrund((strecke || {}).von), A = a.punkt, keineAntwort = (x) => ohneNetz() || (!x.beantwortet && x.grund !== "leer");
+  if (!A) return keineAntwort(a) ? { fehler: "netz" } : { km: null, grund: "Startadresse nicht gefunden" };
+  const b = await geocodeMitGrund((strecke || {}).nach), B = b.punkt;
+  if (!B) return keineAntwort(b) ? { fehler: "netz" } : { km: null, grund: "Zieladresse nicht gefunden" };
   try {
     const r = await fetch("https://router.project-osrm.org/route/v1/driving/"
       + `${A.lon},${A.lat};${B.lon},${B.lat}?overview=false`);
```
   - renommer `src/modules/einsatzsteuerung/__tests__/f12d-429-ist-kein-nicht-gefunden.test.js.rouge` en `.test.js` (2 rouges avant : 429, 503 → attendu { fehler: "netz" }) ;
   - épingle S128-6 (`src/__tests__/bugs947/l10/S128-6.test.js`, test « holenMitQuelle nomme le reseau… », l.72-75) : remplacer les deux `toContain('if (!A) return ohneNetz() ? …')` / `toContain('if (!B) return ohneNetz() ? …')` par :
     `expect(HOLEN_SRC).toContain('if (!A) return keineAntwort(a) ? { fehler: "netz" } : { km: null, grund: "Startadresse nicht gefunden" };');`
     `expect(HOLEN_SRC).toContain('if (!B) return keineAntwort(b) ? { fehler: "netz" } : { km: null, grund: "Zieladresse nicht gefunden" };');`
     (les deux autres `toContain` — `ohneNetz` et `if (ohneNetz()) return { fehler: "netz" };` — restent vrais) ;
   - bancs : `npx vitest run src/modules/einsatzsteuerung src/modules/unterkunft/__tests__/k341-der-gemessene-weg-bleibt.test.js src/__tests__/bugs947/l10/S128-6.test.js`, puis RENDU.
2. **F22b ps03** — après la fonte de a/q-f22b-1111 : `src/__tests__/ps03/ps03-einsatzplanung-erinnerung-pglite.test.js:7` remplacer `/* global process */` par `// process : globale Node, eslint.config.js bloc des bancs` ; preuve `npx eslint <fichier> --quiet` = 0.
3. **SchichtDetail.jsx** — revue en profondeur après le VERDICT du lot C (gel).
4. **P026-1** — A : poser la fiche docs/schalter/tuer-nachtschicht-ende.md et basculer `read_from["tuer_nachtschicht_ende"]="an"` après preuve ; A.u-app2 pose la part App (épingle déjà élargie).
