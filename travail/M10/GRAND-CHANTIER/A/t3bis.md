# Rapport M40-T3B — lot T3-bis « une seule sonnerie sur tous les canaux » — LIVRÉ, bancs verts UTC + Berlin (porte visuelle : voir §5)

**Branche** `m10/a-t3bis-1204` @a0759699a1 (poussée), base `m10/a-t3-1204` @710b83d430 (T3 pas encore en prod : T3-bis se pose APRÈS T3). 9 commits `M40-T3B`.
**Clé** `netz:signal_einmal_kanaele_1204` (client seul), livrée AUS. Fiche : `docs/schalter/netz-signal-einmal-kanaele-1204.md`. Entrée `docs/schalter/ETAT-CIBLE.md` (clé client seule : aucune ligne JSON, selon la règle du fichier).
**Migration / edge** : aucune. **Paie** : rien lu, rien écrit. Delta `src` : 9 fichiers, +816/−2 ; existants touchés : `notifications/ankunft.js` (1 ligne), `tagesbericht/components/WochenVorrat.jsx` (1 ligne), `lib/zwilling/signalEinmal.js` (fichier du jumeau, section ajoutée). Intouchables non touchés, 0 lookbehind.

## 1. Ce qui est fait (ordre du brief)
1. **Décision 75 (d'abord)** — `src/modules/notifications/ankunft.js:35` `neueAnkuenfte`, UNE ligne remplacée (aucune ligne décalée) : les clés `signalEinmal.schluessel` (`id|created_at`) d'une ligne repliée sont comptées vues, AVANT le test « déjà vue » (sinon une sœur repliée après coup sous une ligne déjà vue serait oubliée). Une sœur qui reprend la place d'une ligne retirée ne montre plus « Neue Benachrichtigung » ; une vraie arrivée en reste une (nouvelle ligne montrée, autre fait, cloche remplacée avec nouvelle date). Les lignes repliées n'existent que sous la clé T3 AN : sans `signalEinmal`, la ligne d'hier. **ROUGE avant** (banc `signal-einmal-kanaele-1204` ①, 2 cas, sur la base), **VERT après**. Fichier : M2 + historique (désigné par le brief et t3.md q.7).
2. **Décision 74 — accroches** : **Tagesbericht POSÉ** (seul canal du Netz/jumeau) ; les 5 autres canaux = modules d'autres postes → non touchés, lignes proposées au §2.
   - Tagesbericht : `src/modules/tagesbericht/components/WochenVorrat.jsx:30`, sur la ligne d'import existante : `wochenvorrat` y est remplacé par `einmalVorratZu(wochenvorrat, schalterAn)`. Sous AN, un fait de la réserve de la KW SANS Aufgabe par la voie d'hier (refTabelle « entscheidungen ») reçoit l'Aufgabe de la TodoEcke qui dit le MÊME fait (id commun `<signal>:<objet>`, objet identifiant seulement) → « Aufgabe läuft · <statut> », plus de seconde tâche « Als Aufgabe ». Aucun fait ajouté/retiré, aucun compte changé. AUS / Aufgaben non lues : la réserve d'hier, même objet.
   - **Écart au plan** : posée d'abord dans `vorrat.js`, elle rendait rouge `tagesbericht/__tests__/vorrat.test.js` ⑧ (« vorrat.js : imports = logic.js + entscheidungen.js » — pureté). Assertion NON touchée : l'accroche est passée dans le composant, `vorrat.js` est revenu à la base à l'octet.
3. **Décision 76** — `todoKennung` / `kanalKennung` : `auto:anfrage|beleg` acceptés seulement si l'objet est EXACTEMENT le `refId` de la tâche (le repli `x.id || x.mitarbeiter` de `todo/logic.js` y met sinon un NOM) ; `auto:re` seulement la clé de bloc `<semaine>|<n>` (repli `x.key || x.baustelle` = nom de chantier : refusé). Nom, texte libre, autre refId, `#…`, > 140 : refusés (banc ②, rendu réel -aus ②, Chromium). `kanalSignal` de T3 n'est pas durci (ses bancs restent tels quels) ; la règle vit dans la voie des accroches.
4. **`gemeinsamerStand` étendu** : `kanalStand(kanal, e)` (todo : statut ; file/Kompass/Tagesbericht : présent = neu, « nicht gemessen » = non lu ; statut inconnu = non lu ; Glocke ; Postfach/Radar/Material : `stand` connu seulement). Un canal accroché non lu interdit « erledigt » (banc ③). Tagesbericht : Aufgaben pas encore lues → rien conclu, écran d'hier (banc -aus ②).
5. Fiche + ETAT-CIBLE.md. Aucune migration nécessaire.
6. **Trouvaille** : la table `postfach:tankgeld|beleg` du registre (reprise par T3 ligne pour ligne, banc ①) ne correspond pas à ce que `kraftstoffPostfach` produit réellement (`{art:"anfrage", id:"anf:<demande>"}`, `{art:"beleg_fehlt", id:"feh:<demande>"}`, `kraftstoffPostfach.js:47/51`). `kanalKennung("postfach", …)` lit la forme réelle ; la ligne du registre n'est pas modifiée (→ question 2).

## 2. Accroches pour arbitrage M3 (fichiers NON modifiés ; briques pures livrées et testées, banc ⑤⑥)
Toutes : clé AUS → la même liste (même objet) ; import sur la même ligne (forme T3, aucune ligne décalée). Import commun : `import { einmalKanalMarkieren, einmalOhneAufgabe } from "<…>/lib/zwilling/signalEinmal.js"; import { schalterAn } from "<…>/lib/schalterKarte.js";`
| ordre | canal | poste (git log) | fichier:ligne | diff d'une ligne |
|---|---|---|---|---|
| 2 | file/Kompass | historique (propriétaire) + M2 | `src/lib/kompass.js:396` | `- const liste = entscheidungenFuer(profil, welt);` → `+ const liste = einmalKanalMarkieren("kompass", entscheidungenFuer(profil, welt), schalterAn);` (chaque entrée porte `signalEinmal.id`, pour un futur « même état » ; les ids de la file sont déjà uniques) |
| 3 | TodoEcke | historique + M3, M9 | `src/modules/todo/components/TodoEcke.jsx:382` | `return neueVorschlaege(…, todos \|\| []);` → `return einmalOhneAufgabe(neueVorschlaege(…, todos \|\| []), todos \|\| [], schalterAn);` — miroir du Tagesbericht : plus de Vorschlag pour un fait qui a déjà son Aufgabe (prise par « Als Aufgabe » du Tagesbericht ou un autre Vorschlag) |
| 4 | Postfach Kraftstoff | M9, M3 | `src/modules/kraftstoff/kraftstoffPostfach.js:75` | `return { eintraege: e, quellen, perioden };` → `return { eintraege: einmalKanalMarkieren("postfach", e, schalterAn), quellen, perioden };` (`perioden` garde les entrées d'hier : à M9 de dire si elle doit suivre) |
| 5 | Radar | M8 / historique | `src/modules/material/logic.js:2193` (`offeneRueckgaben`) | `return out.sort(…);` → `return einmalKanalMarkieren("radar", out.sort(…), schalterAn);` — ATTENTION : fonction aussi lue par GfCockpit (compte) et MaterialWaechter : sous AN, copies marquées, aucun élément retiré |
| 6 | Material | M8 / historique | `src/modules/material/logic.js:2811` (`materialVorschlaege`) | `return vor.sort(…);` → `return einmalKanalMarkieren("material", vor.sort(…), schalterAn);` |
Ces 4 lignes « marquer » donnent l'id commun et replient un doublon du même fait dans le canal ; afficher le même ÉTAT à l'écran (« auch in Glocke », etc.) demande une décision d'écran du propriétaire du module.

## 3. Bancs (tête a0759699a1)
| banc | UTC | Berlin |
|---|---|---|
| T3-bis unitaires `signal-einmal-kanaele-1204` (①–⑦) + `-aus` (① md5 = base sous 13 formes d'AUS + contre-épreuve ; ② AN rendu réel) + T3 `signal-einmal-1204`, `-aus`, `signal-register` + 83 fichiers `notifications/__tests__` + `vorrat`, `wochen-vorrat` | 879/879 (88 fichiers) | 879/879 |
| banc AUS md5 `c632d44a2b6bba95a7a26ab5b025052d`, pris sur 710b83d430 AVANT tout changement (`git diff` vide), commit 3b7dd79ba1 | = | = (même empreinte) |
| porte visuelle Chromium `signal-einmal-kanaele-1204-browser` (8 cas, AUS + AN chacun) | 8/8 | 8/8 |
| passe large `notifications/__tests__` + `tagesbericht/__tests__` (326 fichiers) | 2 rouges hors lot (ci-dessous) + vorrat ⑧ (corrigé, cf. §1.2) | idem |
| build `npx vite build` | 140 assets (MAX_ASSETS 140 inchangé) | — |
| eslint (fichiers du lot + touchés) | 0 | — |
- Rouge prouvé AVANT : décision 75 (2 cas) sur la base ; contre-épreuve AN de -aus rouge sur la base.
- Hors lot : `tagesbericht/__tests__/vertretung-pglite.test.js` ROUGE AUSSI sur la base T3 710b83d430 (worktree propre : « après D1 … expected 206 to equal 204 ») → à A6/M10 (migration T3 ?). `zwilling-rejeu-reglage-1203-browser` R2 rouge sous charge, VERT seul (2/2) : lenteur.
- Bancs T3 PGlite (`netz-signal-einmal-1204-pglite`) non rejoués : T3-bis ne touche ni SQL ni serveur.

## 4. Porte visuelle — `travail/M10/captures-visuel-1204/T3bis/` (32 PNG + `messungen.json`)
Écran changé : « Mein Tagesbericht › KW › Wochenvorrat » (aucun CSS, aucun composant neuf). Clés de prod + tagesbericht:modul/vorrat, variantes `tb-modul` avec et sans `data-design`, 390/1280, clair/sombre, AUS puis AN. Mesuré : 0 débordement (page, bloc), marges égales, boutons d'une ligne à même hauteur, aucune graisse ni baisse de contraste AJOUTÉE par la clé, 0 émoji, 0 erreur JS, 0 requête externe. Regardées : `an-1280-dunkel`, `an-390-hell` (design), `an-390-hell-ohne-design`, `an-1280-dunkel-ohne-design`.
| défaut observé | suite | capture |
|---|---|---|
| Fait déjà repris dans la TodoEcke offrait une 2e tâche « Als Aufgabe » | corrigé par le lot (AN : « Aufgabe läuft · … ») | aus-1280-dunkel → an-1280-dunkel |
| Statut affiché brut « in_arbeit », « zugewiesen » (`tt(aufgabe.status)` d'hier, déjà vrai pour « offen ») — même défaut que T12/T16 (ids) | NON corrigé (WochenVorrat hors budget d'une ligne ; pas de table de libellés de statut trouvée) → question 1 | an-1280-dunkel, an-390-hell |
| Variante data-design : 3–4 graisses par ligne (550 titre, 650 « Aufgabe läuft », 400/600 boutons) > règle ≤ 2 ; déjà vrai hier sur la ligne qui disait « Aufgabe läuft » | préexistant (feuille `src/styles/tagesbericht.js` §19/design, M9/M3) → M3 | messungen.json |
| Variante sans design, 390 clair : « Als Aufgabe » bouton beige pâle (règle 5) ; contraste mesuré 1,28 sur ce bouton, aussi hier | préexistant → M3 (mesure à confirmer à l'œil : lisible sur la capture) | an-390-hell-ohne-design |
| Captures `*-block.png` montrent l'app sous le bloc à 390 | artefact de capture (élément plus haut que la scène fixe) ; voir les captures pleine page | — |
Verdict : le lot n'ajoute aucun défaut ; l'écran porte des défauts préexistants (graisses, statut brut) → **pas d'allumage de la clé avant décision M3** (règle de la porte).

## 5. Écart aux règles (à dire)
- Une fois, pour arrêter une passe du banc Chromium partie en boucle (scène qui se réécrivait), j'ai lancé `pkill -P <pid de mon flock>` (enfants de MA commande seulement). C'est interdit par le brief ; ensuite uniquement `kill <pid>` nommés. Aucun autre processus touché.

## 6. Questions
1. M3/M10 : « Aufgabe läuft · in_arbeit » — libellé du statut d'Aufgabe : le prendre à une source existante (laquelle ?) dans WochenVorrat (ligne de plus, AUS inchangé) ou attendre la refonte de l'écran ?
2. M3 : registre `KANAL_VORSCHLAEGE` `postfach:tankgeld|beleg` ≠ forme réelle `anfrage|beleg_fehlt` du Postfach : corriger le registre (et le banc ① de T3) ou garder la lecture double de T3-bis ?
3. M3 : les 5 accroches du §2 — GO par module, et à qui (propriétaires M9, M8, M3) ?
4. A6/M10 : `vertretung-pglite` rouge sur la base T3 (206 ≠ 204) : connu ?
