# R-APP — compte rendu de l'agent APP (LOT 1 : la porte et le cadre de la plateforme) — tenu à jour

État : 24.12., 20:05. Dépôt `/home/user/josan-app`, branche `c4/maquette-smart-wily-1224` (= zug32, 3d04ddcbe28). Aucune commande git qui écrit.

## 1. Fichiers créés (tous dans `src/modules/wilyPlattform1224/`)

| Fichier | Rôle |
|---|---|
| `schalter.js` | clé `josan:wily_plattform_1224` (éteinte) ; `wilyPlattformAn()`, `wilyPlattformSetzen()` (banc) — forme de `zwillingNacht/schalter.js` |
| `index.js` | `export function WilyTor({ Feld, ...props })` : clé éteinte → `<Feld {...props} />` ; allumée → `Plattform.jsx` chargé à la demande (`faul`, le filet de la maison : `lazy` + `Suspense` + barrière d'erreur de morceau périmé) |
| `Plattform.jsx` | le cadre : `<div class="wpl" data-wpl={reiter}>` · `Kopf` · `Feld` (AssistentFrage `gross ohneKopf ohneReiter ohneKi reiter onReiter startFrage onAntwort` + props de l'hôte) · `Inhalt` (sur `smart` : `Inhalt` avant le champ) ; clés stables `kopf` / `wily` / `inhalt` ; `export function ctxBauen()` = le contrat |
| `zustand.js` | l'état du cadre, pur (`anfang`, `schritt`) : `reiter`, `frage` { text, t }, `antwort` |
| `reiter.js` | les huit onglets dans l'ordre (`REITER`, `ANKER(id)`, `START`, `GESPRAECH`) |
| `stadtTuer.js` | la porte « Stadt » : sans but = le geste de la pilule « Digitaler Zwilling » (`teilSetzen(STADT)` + `tueren.gehZu({ view: "mein_zwilling" })`) ; avec un but = `stadtOeffnen` (si `stadtZeigen`) |
| `__tests__/tor-1224.test.jsx` | 22 essais (voir §4) |
| `Kopf.jsx`, `Inhalt.jsx` | **PLATZHALTER provisoires** (marqués en tête) pour que tout se construise : à remplacer EN ENTIER par ENTWURF et ANFORDERUNGEN |

`ctx` (Plattform.jsx#ctxBauen), 16 clés : `reiter, setReiter, stellen, name, gruss, beruf, kontext, welt, fileWelt, aufschuebe, meldungen, jetzt, tueren, sprache, tt, letzteAntwort`.
- `setReiter(id)` : tous les onglets ; **`stadt` est pris par le cadre** (porte, pas un état) — le Kopf appelle `setReiter(id)` pour tous, sans cas à part.
- `stellen(satz)` : la question part chez Wily (`startFrage` { text, t+1 }) et l'onglet passe sur `gespraech` ; phrase vide : rien.
- `welt()` / `fileWelt()` : les sources de l'hôte lues à l'instant (fonction ou valeur) ; l'heure du banc (`jetzt`) entre dans `welt()` comme chez AssistentFrage.

## 2. Lignes complétées dans `src/legacy/App.jsx` (22 520 lignes avant, 22 520 après)

- **l.225** (ligne d'import qui existe) — ajouté après le premier import de la ligne : `import { WilyTor } from "../modules/wilyPlattform1224/index.js";` + un commentaire.
- **l.5969** — avant : `…<div data-anker="assistent.tor"><AssistentFrage gross ki={kiUmschreiben} …` ; après : `…<div data-anker="assistent.tor"><WilyTor Feld={AssistentFrage} gross ki={kiUmschreiben} …` (mêmes props, même `key`).
  Pourquoi `Feld={AssistentFrage}` : `AssistentFrage` est, dans App.jsx l.700, le composant chargé à la demande (`faul`) partagé avec le tiroir et « Heute ». Clé éteinte, `WilyTor` rend CE composant-là : même chargement, même gabarit d'attente qu'hier. Un second `faul` dans `index.js` aurait fait un deuxième chargement (un gabarit d'attente de plus à la première ouverture).
- Les trois autres montages (l.6164 tiroir, l.11214 Wochenplan, l.19984 « Heute » du Mitarbeiter) : non touchés.

## 3. `AssistentFrage.jsx` : la DOUBLURE LOCALE des props de S5 (jamais commitée ; 7 lignes complétées, 1 032 lignes avant et après)

Props : `ohneKopf`, `ohneReiter`, `ohneBriefing`, `ohneKi`, `startFrage` { text, t }, `onAntwort(x)`, `reiter`, `onReiter(id)`. Sans elles : HTML identique à zug32 (prouvé, §4).
Ce que la doublure fait, pour que S5 voie ce qu'on attend :
- `ohneKopf` : `header.ja-buehne` non rendu (écran entier seulement ; le libellé « Frage an Wily » du petit champ reste).
- `ohneReiter` : `nav.ja-reiter` non rendu. `ohneKi` : `<KiSchalter>` non rendu. `ohneBriefing` : le fil commence vide.
- `reiter` (tenu de dehors) : s'il est donné, c'est lui qui vaut ; chaque changement d'onglet fait par AssistentFrage (`setReiter`) appelle `onReiter(id)`. Une valeur inconnue (`start`, `smart`) : aucun contenu d'onglet, pas de fil, pas d'exemples — il reste le champ, ses avis de voix et son pied (rien à écrire : les blocs testent déjà `reiter === "<id>"`).
- `startFrage` : `stellen(text)` part quand `t` change (aussi au montage) ; un même `t` ne repart pas.
- `onAntwort` : pour la DERNIÈRE entrée du fil, dès qu'elle a une réponse ou un ordre : `{ id, frage: x.text, art: x.f ? x.f.art : "befehl", text: les phrases de x.f.saetze jointes par une espace, befehl: x.befehl || null }` ; rappelé seulement quand id, art, text ou l'état de l'ordre changent. **Choix de la doublure à confirmer par S5** : le briefing d'ouverture n'appelle PAS `onAntwort` ; un ordre qui attend son « Ja » a `art: "befehl"`.

Le diff exact (`git diff -U0`), à envoyer à S5 :

```diff
diff --git a/src/modules/assistent/components/AssistentFrage.jsx b/src/modules/assistent/components/AssistentFrage.jsx
index e6bfe3144ef..6dd8fff0811 100644
--- a/src/modules/assistent/components/AssistentFrage.jsx
+++ b/src/modules/assistent/components/AssistentFrage.jsx
@@ -375 +375 @@ export default function AssistentFrage({
-  lehren = undefined,
+  lehren = undefined, ohneKopf = false, ohneReiter = false, ohneBriefing = false, ohneKi = false, startFrage = null, onAntwort = null, reiter: reiterAussen = undefined, onReiter = null,   // DOUBLURE LOCALE (MAQUETTE, 24.12., jamais commitée) des props que la fenêtre S5 ajoute : remplacée par son fichier
@@ -396 +396 @@ export default function AssistentFrage({
-    if (!gross && !maModus) return [];
+    if (ohneBriefing || (!gross && !maModus)) return [];
@@ -416 +416 @@ export default function AssistentFrage({
-  const [reiter, setReiter] = useState("gespraech");
+  const [reiterInnen, setReiterInnen] = useState("gespraech"); const reiter = reiterAussen === undefined ? reiterInnen : reiterAussen, setReiter = (id) => { setReiterInnen(id); if (onReiter) onReiter(id); };   // DOUBLURE : `reiter` tenu de dehors ; chaque changement fait ici est dit par `onReiter`
@@ -533 +533 @@ export default function AssistentFrage({
-  const auftragNimm = useAuftragPost({ an: gross, wissen: wissenQ, text, setText, stellen });   /** JOSAN UNTERWEGS (24.12, unterwegs.js) : la phrase dite devient une réponse courte, une phrase que Josan prépare déjà, ou la réponse à SA question. */
+  const auftragNimm = useAuftragPost({ an: gross, wissen: wissenQ, text, setText, stellen }); const startT = useRef(undefined), gemeldetA = useRef(""); useEffect(() => { if (startFrage && startFrage.t !== startT.current && String(startFrage.text || "").trim()) { startT.current = startFrage.t; stellen(startFrage.text); } }, [startFrage ? startFrage.t : null]); useEffect(() => { const z = onAntwort && faden.length ? faden[faden.length - 1] : null; if (!z || z.briefing || (!z.f && !z.befehl)) return; const x = { id: z.id, frage: z.text, art: z.f ? z.f.art || null : "befehl", text: z.f && Array.isArray(z.f.saetze) ? z.f.saetze.map((s) => (s && s.text) || "").filter(Boolean).join(" ") : "", befehl: z.befehl || null }, sig = `${x.id}|${x.art}|${x.text}|${z.stand || ""}`; if (sig !== gemeldetA.current) { gemeldetA.current = sig; onAntwort(x); } }, [faden, onAntwort]);   /* DOUBLURE : `startFrage` { text, t } part seule (un autre `t` = une nouvelle) ; `onAntwort` { id, frage, art, text, befehl } dès que la réponse se montre, puis quand elle se précise */   /** JOSAN UNTERWEGS (24.12, unterwegs.js) : la phrase dite devient une réponse courte, une phrase que Josan prépare déjà, ou la réponse à SA question. */
@@ -782 +782 @@ export default function AssistentFrage({
-      {gross ? (
+      {gross && ohneKopf ? null : gross ? (
@@ -793 +793 @@ export default function AssistentFrage({
-      {maModus ? <MaVers jetzt={jetzt} /> : null}{gross ? <KiSchalter drole={kontext && kontext.drole} /> : null}{/* train 37 : même ligne (liens ⑦, lignes citées par numéro) */}
+      {maModus ? <MaVers jetzt={jetzt} /> : null}{gross && !ohneKi ? <KiSchalter drole={kontext && kontext.drole} /> : null}{/* train 37 : même ligne (liens ⑦, lignes citées par numéro) */}
@@ -795 +795 @@ export default function AssistentFrage({
-      {gross ? (
+      {gross && !ohneReiter ? (
```

## 4. Essais lancés (résultat exact)

- `npx vitest run src/modules/wilyPlattform1224/__tests__/tor-1224.test.jsx` → **1 fichier, 22 essais, 22 verts** (20:03).
  ① clé (AUS : absente, autre valeur, carte illisible ; AN ; forcée) · ② onglets · ③ AUS : `<WilyTor Feld={AssistentFrage} …>` = `<AssistentFrage …>` à l'octet, 5 montages · ④ AN : `.wpl[data-wpl="start"]`, huit onglets avec leurs `data-anker`, `gespraech` avec `startText`, l'écran de Wily sans tête / barre / KI, onglet inconnu = champ seul · ⑤ état : `stellen()` envoie et change d'onglet, `onReiter` suit, « Stadt » n'est pas un état, la même réponse ne redessine rien · ⑥ contrat `ctx` · ⑦ montage dans App.jsx.
- Preuve unique « doublure sans props = zug32 » : `AssistentFrage.jsx` de HEAD (`git show`, copie jetable) contre la doublure, 8 montages × 2 cartes de clés (vide ; `josan.ma_heute`, `josan:assistent_premium_1213`, `josan.dimensionen`, `smart.ki_knopf` allumées) → **16 / 16 identiques à l'octet** (20:03). Fichiers jetables supprimés.

## 5. Ce qui manque, ce qui n'est pas vérifié

- Le banc commun (vraie app montée, 1440 / 768 / 390 / 360, clair et sombre, clé allumée et éteinte) : EN COURS.
- Les essais existants qui rendent `AssistentFrage` : À RELANCER (liste au §4 quand c'est fait).
- La fiche de la clé (`docs/schalter/josan-wily-plattform-1224.md`) et les générés (`fichenIndex.json`, `schalterManifest`) : pas encore écrits ; les générés se refont par leurs scripts (`node scripts/zwilling-fichen-index.mjs`) — à MAQUETTE.
- `Kopf.jsx` et `Inhalt.jsx` sont des Platzhalter : la barre provisoire reprend les classes `ja-reiter` / `ja-reit` d'aujourd'hui et pose `KiSchalter`.
- Sous le cadre, la vue « assistent » montre toujours ses blocs d'aujourd'hui (Katalog, Wörterbuch : App.jsx l.6006 et suivantes) : non touchés.
