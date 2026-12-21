# MUTATION-BANCS (I44, COORDINATION 2) — 19.12.2026

Question : nos bancs (compte 2) prouvent-ils vraiment ce qu'ils annoncent ?
Méthode : pour chaque banc, une MUTATION ciblée du code qu'il garde, dans un arbre jetable (`git worktree`, remis à zéro après chaque mutation), puis le banc seul, `--maxWorkers=1`. Attendu : ROUGE. Un banc qui reste vert sous une mutation pertinente est FAIBLE : on lui ajoute le cas manquant (sans changer l'app), puis on vérifie qu'il est rouge sous la mutation et vert sans elle, en UTC et à Berlin.

- Tête de départ : `reprise/c2-integration-1219` @ 3fe2e0148c. Branche : `reprise/c2-mutation-bancs-1219`.
- Outil réutilisable : `scripts/c2-mutation/muter.mjs` (liste → banc → attendu rouge ; `--tz`, `--seul`, `--bancs-locaux`, `--sortie`). Liste jouée : `scripts/c2-mutation/liste-1219.mjs`.
- Paie : aucun fichier de paie ouvert ni modifié. Les mutations « import de paie » visent un FAUX fichier (`src/lib/lohnFaux1219.js` / `.jsx`) créé le temps de la mutation ; l'outil refuse toute mutation dont la cible est un chemin de paie.
- Aucun code de l'app modifié, aucun banc affaibli (seulement des cas ajoutés), aucune épingle touchée, aucune zone §3 modifiée (sicht.js, bueroTor.js… mutés SEULEMENT dans l'arbre jetable).

## Bilan

| | Nombre |
|---|---|
| Mutations jouées (UTC et Europe/Berlin, mêmes verdicts) | **62** |
| Rouges du premier coup | 43 |
| Vertes (banc faible) — compte 2 | **17** mutations, sur **11 bancs** → **toutes renforcées**, rouges maintenant |
| Vertes — compte 1 (signalées, non touchées) | **2** (keine-paie) |
| Bancs déjà rouges à la tête de c2-integration (avant toute mutation) | 2 (ma-optionen-1219, tafel-1219 — voir plus bas) |

Bancs renforcés (cas ajoutés, rien retiré) : `einmal-1219`, `zwilling-403-c2-1219`, `c2-403-scan`, `strategie-gf-1219`, `ecran-nutzen-1219`, `chat-ereignis-1219`, `rechte-v2-1219`, `chat-ereignis-503600-pglite`, `chiffres-1219`, `audit06-1219`, `nutzen-18-6`.

## Tableau (banc · mutation · résultat · renforcé)

« ROUGE » = résultat final (bancs renforcés compris). « oui (VERT → ROUGE) » = le banc était vert sous la mutation avant le renforcement.

| n° | id | banc | mutation | résultat | renforcé |
|---|---|---|---|---|---|
| 1 | paie-js-statique | keine-paie | faux `lohnFaux1219.js` + `einmal.js` : « import { schalterAn } from "../../../lib/schalterKarte.js"; » → « import { schalterAn } from "../../../lib/schalterKarte.js"; import { f » | ROUGE UTC · idem Berlin | — |
| 2 | paie-js-dynamique | keine-paie | faux `lohnFaux1219.js` + `einmal.js` : « export const einmalTorRpc = () => TOR.rpc; » → « export const einmalTorRpc = () => TOR.rpc; export const _f = () => imp » | ROUGE UTC · idem Berlin | — |
| 3 | paie-js-sans-ext-jsx | keine-paie | faux `lohnFaux1219.jsx` + `einmal.js` : « export const einmalTorRpc = () => TOR.rpc; » → « export const einmalTorRpc = () => TOR.rpc; export { faux } from "../.. » | **VERT** UTC · idem Berlin | non — compte 1 |
| 4 | paie-jsx-ansicht | keine-paie | faux `lohnFaux1219.js` + `tafelHost.jsx` : « export function tafelDazu(el) { » → « import { faux } from "../../../../lib/lohnFaux1219.js"; export functio » | **VERT** UTC · idem Berlin | non — compte 1 |
| 5 | paie-graphe-jsx | paie-garde-graphe-1219 | faux `lohnFaux1219.js` + `tafelHost.jsx` : « export function tafelDazu(el) { » → « import { faux } from "../../../../lib/lohnFaux1219.js"; export functio » | ROUGE UTC · idem Berlin | — |
| 6 | paie-graphe-js-dyn | paie-garde-graphe-1219 | faux `lohnFaux1219.js` + `einmal.js` : « export const einmalTorRpc = () => TOR.rpc; » → « export const einmalTorRpc = () => TOR.rpc; export const _f = () => imp » | ROUGE UTC · idem Berlin | — |
| 7 | paie-graphe-sans-ext-jsx | paie-garde-graphe-1219 | faux `lohnFaux1219.jsx` + `einmal.js` : « export const einmalTorRpc = () => TOR.rpc; » → « export const einmalTorRpc = () => TOR.rpc; export { faux } from "../.. » | ROUGE UTC · idem Berlin | — |
| 8 | paie-graphe-hors-v2 | paie-garde-graphe-1219 | faux `lohnFaux1219.js` + `useC2Quellen.js` : « import { useMemo } from "react"; » → « import { useMemo } from "react"; import { faux } from "../lib/lohnFaux » | ROUGE UTC · idem Berlin | — |
| 9 | ma-motif-sub | sicht-ma-c2 | `MaOptionen.jsx` : « { id: "verhinderung", wort: MA_OPTIONEN_TEXTE.verhinderung, sub: MA_OP » → « { id: "verhinderung", wort: MA_OPTIONEN_TEXTE.verhinderung, sub: MA_OP » | ROUGE UTC · idem Berlin | — |
| 10 | ma-ville | sicht-ma-c2 | `MaOptionen.jsx` : « { id: "rueckfrage", wort: MA_OPTIONEN_TEXTE.rueckfrage, » → « { id: "rueckfrage", wort: MA_OPTIONEN_TEXTE.rueckfrage + ((q && q.mapp » | ROUGE UTC · idem Berlin | — |
| 11 | ma-nurlesen-p | sicht-ma-c2 | `MaOptionen.jsx` : « !p \|\| p.nurLesen \|\| (p.q » → « !p \|\| (p.q » | ROUGE UTC · idem Berlin | — |
| 12 | ma-nurlesen-q | sicht-ma-c2 | `MaOptionen.jsx` : « \|\| (p.q && p.q.nurLesen)) return null; » → « ) return null; » | ROUGE UTC · idem Berlin | — |
| 13 | ma-arbeitsstand-ort | sicht-ma-c2 | `arbeitsstand.js` : « text: `Arbeitsstand: ${a.wort}` » → « text: `Arbeitsstand: ${a.wort}`, ort: opts && opts.ort » | ROUGE UTC · idem Berlin | — |
| 14 | 403-buero-echt | zwilling-403-c2-1219 | `BueroEcht.jsx` : « if (!bueroKonto()) throw nichtBueroFehler(); » → « if (false) throw nichtBueroFehler(); » | ROUGE UTC · idem Berlin | — |
| 15 | 403-reel-modi | zwilling-403-c2-1219 | `ReelModi.jsx` : « if (!bueroKonto()) throw nichtBueroFehler(); » → « if (false) throw nichtBueroFehler(); » | ROUGE UTC · idem Berlin | — |
| 16 | 403-ma-filtre | zwilling-403-c2-1219 | `bueroTor.js` : « && d !== "mitarbeiter"); » → « ); » | ROUGE UTC · idem Berlin | — |
| 17 | 403-trim | zwilling-403-c2-1219 | `bueroTor.js` : « .map((d) => String(d == null ? "" : d).trim()) » → « .map((d) => String(d == null ? "" : d)) » | ROUGE UTC · idem Berlin | oui (VERT → ROUGE) |
| 18 | 403-sans-acteur-ouvert | zwilling-403-c2-1219 | `bueroTor.js` : « try { x = verlaufAkteur(); } catch { x = null; } » → « try { x = verlaufAkteur() \|\| { drole: "chefin" }; } catch { x = null;  » | ROUGE UTC · idem Berlin | — |
| 19 | scan-28000 | c2-403-scan | `scan.mjs` : « if (code === "42501" \|\| code === "28000") » → « if (code === "42501") » | ROUGE UTC · idem Berlin | oui (VERT → ROUGE) |
| 20 | scan-urteil-alle | c2-403-scan | `scan.mjs` : « if (bueroAb.length === BUERO.length) klasse = "alle"; » → « if (bueroAb.length >= BUERO.length - 1) klasse = "alle"; » | ROUGE UTC · idem Berlin | oui (VERT → ROUGE) |
| 21 | scan-lohn-vq | c2-403-scan | `scan.mjs` : « \|\| b === "vertretungQuelle.js" » → « (retiré) » | ROUGE UTC · idem Berlin | — |
| 22 | rechte-nie-aus | rechte-v2-1219 | `sicht.js` : « if (NIE.test(t)) return null; » → « if (false) return null; » | ROUGE UTC · idem Berlin | oui (VERT → ROUGE) |
| 23 | rechte-geld-alle | rechte-v2-1219 | `sicht.js` : « export const darfGeld = (L) => !!(L && L.profil && GELD_PROFILE.includ » → « export const darfGeld = (L) => true; » | ROUGE UTC · idem Berlin | oui (VERT → ROUGE) |
| 24 | sql-cle-defaut-an | chat-ereignis-503600-pglite | `20261219503600_v2_chat_ereignis.sql` : « where key = 'read_from'), '') = 'an'; » → « where key = 'read_from'), '') <> 'aus'; » | ROUGE UTC · idem Berlin | — |
| 25 | sql-destinataire | chat-ereignis-503600-pglite | `20261219503600_v2_chat_ereignis.sql` : « then array['einsatzleiter', 'projektmanager'] end » → « then array['einsatzleiter', 'lohn'] end » | ROUGE UTC · idem Berlin | oui (VERT → ROUGE) |
| 26 | sql-grant-auth | chat-ereignis-503600-pglite | `20261219503600_v2_chat_ereignis.sql` : « grant execute on function public.zwilling_chat_ereignis_an() to servic » → « grant execute on function public.zwilling_chat_ereignis_an() to servic » | ROUGE UTC · idem Berlin | — |
| 27 | sql-titre | chat-ereignis-503600-pglite | `20261219503600_v2_chat_ereignis.sql` : « \|\| ' — Lage vor Ort klären' » → « \|\| ' — Lage klären' » | ROUGE UTC · idem Berlin | — |
| 28 | sqlrel-grant-auth | relecture-sql-c2-1219-pglite | `20261219503600_v2_chat_ereignis.sql` : « grant execute on function public.zwilling_chat_ereignis_an() to servic » → « grant execute on function public.zwilling_chat_ereignis_an() to servic » | ROUGE UTC · idem Berlin | — |
| 29 | sqlrel-inverse-reste | relecture-sql-c2-1219-pglite | `20261219503600_v2_chat_ereignis_inverse.sql` : « drop function if exists public.zwilling_chat_ereignis_an(); » → « select 1; » | ROUGE UTC · idem Berlin | — |
| 30 | einmal-cle-objektart | einmal-1219 | `einmal.js` : « const k = `${e.art}\|${e.objektArt}\|${e.objektRef}`; » → « const k = `${e.art}\|${e.objektRef}`; » | ROUGE UTC · idem Berlin | oui (VERT → ROUGE) |
| 31 | einmal-oubli-refus | einmal-1219 | `einmal.js` : « if (!r \|\| r.fehler) gemeldet.delete(k); » → « if (!r) gemeldet.delete(k); » | ROUGE UTC · idem Berlin | — |
| 32 | einmal-nachher | einmal-1219 | `einmal.js` : « if (nachher) nachher(); » → « (retiré) » | ROUGE UTC · idem Berlin | oui (VERT → ROUGE) |
| 33 | einmal-nachher-sur-refus | einmal-1219 | `einmal.js` : « } catch (e) { return fehler(e); } » → « } catch (e) { if (nachher) nachher(); return fehler(e); } » | ROUGE UTC · idem Berlin | oui (VERT → ROUGE) |
| 34 | wirkung-gewinn-0 | wirkung-regeln-1219 | `wirkungRegeln.js` : « gewinn: relesen.gewinn ?? null » → « gewinn: relesen.gewinn \|\| null » | ROUGE UTC · idem Berlin | — |
| 35 | wirkung-gesendet | wirkung-regeln-1219 | `wirkungRegeln.js` : « a.status === "gesendet" \|\| a.status === "bestaetigt" » → « a.status === "bestaetigt" » | ROUGE UTC · idem Berlin | — |
| 36 | wirkung-ergebnis | wirkung-regeln-1219 | `wirkungRegeln.js` : « if (relesen.ergebnis !== true) » → « if (!relesen.ergebnis) » | ROUGE UTC · idem Berlin | — |
| 37 | audit12-cle-ignoree | audit12-1219 | `audit12.js` : « if (!audit12An(karte)) return signaleBilden(dossiers, opts); » → « if (false) return signaleBilden(dossiers, opts); » | ROUGE UTC · idem Berlin | — |
| 38 | audit12-cle-vraie | audit12-1219 | `audit12.js` : « karte[V2_AUDIT_12_SCHALTER] === "an" » → « !!karte[V2_AUDIT_12_SCHALTER] » | ROUGE UTC · idem Berlin | — |
| 39 | choix-1car | ecran-choix-1219 | `Choix.jsx` : « if (!v2ChoixAn()) return element; » → « if (!v2ChoixAn()) return <>{element}{" "}</>; » | ROUGE UTC · idem Berlin | — |
| 40 | choix-cle-ignoree | ecran-choix-1219 | `Choix.jsx` : « if (!v2ChoixAn()) return element; » → « if (false) return element; » | ROUGE UTC · idem Berlin | — |
| 41 | fristen-1car | fristen-8-3-8-4-1219 | `fristenHost.jsx` : « if (el == null \|\| !fristenAn()) return el; » → « if (el == null \|\| !fristenAn()) return el == null ? el : <>{el}{" "}</ » | ROUGE UTC · idem Berlin | — |
| 42 | fristen-hote-eteint | fristen-8-3-8-4-1219 | `fristenHost.jsx` : « if (el == null \|\| !fristenAn()) return el; » → « if (!fristenAn()) return el; » | ROUGE UTC · idem Berlin | — |
| 43 | haus-cle-ignoree | ziel-haus-1219 | `hausSchalter.js` : « (an === true ? zielSucheHaus : zielSuche) » → « (an !== null ? zielSucheHaus : zielSuche) » | ROUGE UTC · idem Berlin | — |
| 44 | inverse-1car | inverse-reel-1219 | `InverseEcht.jsx` : « if (!v2InverseReelAn()) return uebung ? <>{element}{uebung}</> : eleme » → « if (!v2InverseReelAn()) return uebung ? <>{element}{uebung}</> : <>{el » | ROUGE UTC · idem Berlin | — |
| 45 | gf-profil-elargi | strategie-gf-1219 | `schalter.js` : « GF_PROFILE = Object.freeze(["chefin", "master"]); » → « GF_PROFILE = Object.freeze(["chefin", "master", "einsatzleiter"]); » | ROUGE UTC · idem Berlin | oui (VERT → ROUGE) |
| 46 | gf-garde-retiree | strategie-gf-1219 | `StrategieGF.jsx` : « if (!v2InverseAn() \|\| !istGeschaeftsfuehrung()) return mitInverseEcht( » → « if (!v2InverseAn()) return mitInverseEcht(element); » | ROUGE UTC · idem Berlin | — |
| 47 | karte-aus-1car | liste-karte-1219 | `ListeKarte.jsx` : « const AUS = Object.freeze({ an: false, karte: false, knopf: null, ansi » → « const AUS = Object.freeze({ an: false, karte: false, knopf: " ", ansic » | ROUGE UTC · idem Berlin | — |
| 48 | mao-cle-ignoree | ma-optionen-1219 | `MaOptionen.jsx` : « if (!maOptionenAn() \|\| !p \|\| » → « if (!p \|\| » | ROUGE (base déjà rouge, +1 échec) UTC · idem Berlin | — |
| 49 | nutzen-garde-retiree | ecran-nutzen-1219 | `V2Nutzen.jsx` : « if (!ecranNutzenAn() \|\| !darfNutzenSehen(ich)) return el; » → « if (!ecranNutzenAn()) return el; » | ROUGE UTC · idem Berlin | — |
| 50 | nutzen-ecran-garde | ecran-nutzen-1219 | `V2Nutzen.jsx` : « if (!ecranNutzenAn() \|\| !darfNutzenSehen(ich)) return null; » → « if (!ecranNutzenAn()) return null; » | ROUGE UTC · idem Berlin | — |
| 51 | nutzen-trim | ecran-nutzen-1219 | `schalter.js` : « l.some((d) => NUTZEN_PROFILE.includes(String(d == null ? "" : d).trim( » → « l.some((d) => NUTZEN_PROFILE.includes(String(d == null ? "" : d))) » | ROUGE UTC · idem Berlin | oui (VERT → ROUGE) |
| 52 | tafel-1car | tafel-1219 | `tafelHost.jsx` : « if (!tafelAn()) return el; » → « if (!tafelAn()) return <>{el}{" "}</>; » | ROUGE (base déjà rouge, +1 échec) UTC · idem Berlin | — |
| 53 | tafel-une-cle | tafel-1219 | `schalter.js` : « schalterAn(V2_ECRAN_TAFEL) === true && v2ChiffresAn() === true » → « schalterAn(V2_ECRAN_TAFEL) === true » | ROUGE (base déjà rouge, +1 échec) UTC · idem Berlin | — |
| 54 | zeit-1car | ecran-zeit-1219 | `V2ZeitBand.jsx` : « if (!v2ZeitAn()) return el; » → « if (!v2ZeitAn()) return <>{el}{" "}</>; » | ROUGE UTC · idem Berlin | — |
| 55 | a0405-cle-ignoree | audit-04-05-1219 | `arbeitsstand.js` : « if (!an()) return null; » → « (retiré) » | ROUGE UTC · idem Berlin | — |
| 56 | chat-cle-vraie | chat-ereignis-1219 | `chatEreignis.js` : « readFromKarte()[CHAT_EREIGNIS_SCHALTER] === "an" » → « !!readFromKarte()[CHAT_EREIGNIS_SCHALTER] » | ROUGE UTC · idem Berlin | oui (VERT → ROUGE) |
| 57 | antwort-cle-ignoree | antwort-wirkung-1219 | `antwortTor.js` : « (v2AntwortAn() ? antwortWirkung(...a) : null) » → « antwortWirkung(...a) » | ROUGE UTC · idem Berlin | — |
| 58 | chiffres-arrondi-tafel | chiffres-1219 | `tafel64.js` : « const R2 = (x) => Math.round(x * 100) / 100; » → « const R2 = (x) => Math.floor(x * 100) / 100; » | ROUGE UTC · idem Berlin | oui (VERT → ROUGE) |
| 59 | chiffres-arrondi-distinkt | chiffres-1219 | `distinkt67.js` : « (Math.round(Number(x) * 10) / 10) » → « (Math.floor(Number(x) * 10) / 10) » | ROUGE UTC · idem Berlin | oui (VERT → ROUGE) |
| 60 | chiffres-arrondi-wahrheit | audit06-1219 | `wahrheit06.js` : « const R1 = (x) => Math.round(x * 10) / 10; » → « const R1 = (x) => Math.floor(x * 10) / 10; » | ROUGE UTC · idem Berlin | oui (VERT → ROUGE) |
| 61 | messen-arrondi-std | nutzen-18-6 | `indikatoren.js` : « const std = (min) => `${(Math.round((min / 60) * 10) / 10) » → « const std = (min) => `${(Math.floor((min / 60) * 10) / 10) » | ROUGE UTC · idem Berlin | oui (VERT → ROUGE) |
| 62 | messen-arrondi-pct | nutzen-18-6 | `indikatoren.js` : « const pct = (z, n) => `${(Math.round((z / n) * 1000) / 10) » → « const pct = (z, n) => `${(Math.floor((z / n) * 1000) / 10) » | ROUGE UTC · idem Berlin | oui (VERT → ROUGE) |

## Ce que les renforcements prouvent maintenant

| Banc | Faiblesse trouvée | Cas ajouté |
|---|---|---|
| einmal-1219 | le hasard ne tirait que `objektArt: "baustelle"` et aucun hôte : clé « une fois » sans objektArt, relecture `nachher` retirée ou appelée sur refus → vert | même art + même référence, objektArt différent = 2 faits (comparé à l'original) ; hôte posé : relecture après chaque réponse du serveur, jamais après une levée, jamais clé AUS (= laden.js) |
| zwilling-403-c2-1219 | `.trim()` retiré → vert | « mitarbeiter » entouré d'espaces = pas du bureau |
| c2-403-scan | `28000` oublié ; seuil « alle » relâché → vert | 28000 → 403/401 ; tout le bureau sauf un = « profil » (15 cas) |
| strategie-gf-1219 | un profil ajouté à la GF → vert | les 16 autres profils refusés, liste exacte |
| ecran-nutzen-1219 | `.trim()` retiré → vert | profils entourés d'espaces |
| chat-ereignis-1219 | `=== "an"` remplacé par « valeur vraie » → vert | « aus », « AN », true, 1, « an␠ » = AUS |
| rechte-v2-1219 | filtre des motifs (`textFuer`/NIE) retiré, ou argent ouvert à tous (`darfGeld`) → vert : le moteur ne lit jamais le motif de l'Antrag, la porte de sortie n'était pas éprouvée | ④ textes piégés (Krankmeldung, Attest, Urlaub, Lohn 17,25 €, 480 €) passés par `vergleichSicht` / `kriseSicht`, 15 profils du bureau, clé Geld AUS et AN ; montants seulement pour chefin, statistiker, projektmanager |
| chat-ereignis-503600-pglite | destinataire `projektmanager` remplacé par `lohn` → vert (seul `einsatzleiter` contrôlé) | liste exacte `["einsatzleiter", "projektmanager"]` |
| chiffres-1219 | `Math.round` → `Math.floor` (coût, heures) → vert | 1,10 € → 1,30 € = +0,20 € ; 7,46 Std. → 7,5 |
| audit06-1219 | `R1` arrondi → vert | plan 10, messbar 7,34 → 2,7 Std. ohne Messung |
| nutzen-18-6 | `std()` et `pct()` arrondis → vert | 2 sur 3 = 66,7 % ; 57 min = 1 Std. |

## Faiblesses du compte 1 (signalées seulement, bancs non touchés)

1. **keine-paie** (`src/modules/v2/__tests__/keine-paie.test.js`, via `kern/__tests__/reinheit.js`) :
   - (a) ne parcourt que les `.js`/`.mjs` de v2 : un import de paie depuis un **`.jsx`** de v2 (ex. `ansicht/tafel/tafelHost.jsx`) reste VERT (mutation n° 4). Le banc c2 `paie-garde-graphe-1219` le voit (n° 5), mais seulement sur le diff contre pose-1217-l.
   - (b) `reinheit` ne résout pas un import **sans extension vers un `.jsx`** (`"../lib/lohnX"` → `lohnX.jsx`, que Vite résout) : l'import part en « unauflösbar » dans `verboten`, que keine-paie ne lit pas → VERT (n° 3). paie-garde-graphe le voit (n° 7).
   - (c) `reinheit` **lit** chaque fichier atteint, y compris un fichier de paie si une chaîne existe : le jour où keine-paie doit rougir, il ouvre la paie (règle « jamais ouverts »). `scripts/c2-paie/graphe.mjs` s'arrête au chemin, sans ouvrir.
2. Remarque (banc c2, laissé tel quel pour ne pas affaiblir la preuve) : `einmal-1219` importe l'original `zwillingZustand/assistenten.js`, dont la chaîne atteint `src/lib/lohnEntscheide1111.js` (cas connu, chaîne nommée dans paie-garde-graphe) : à l'exécution du banc, ce module de paie est chargé (pas lu par nous, mais exécuté par vitest). Piste : comparer à des sorties figées de l'original plutôt qu'à l'original importé.

## Bancs déjà rouges à la tête de c2-integration (avant mutation)

- `ma-optionen-1219` · « hôte V2TerrainMa.jsx : même nombre de lignes, 2 lignes complétées » : 4 lignes changées (18, 25, 60, 127) au lieu de 2.
- `tafel-1219` · « V2LageKopf.jsx : seules deux lignes existantes complétées » : 5 au lieu de 2.
Cause : dans l'intégration, d'autres lots complètent les mêmes hôtes (même situation que `montages-c2-1219`, qui l'a réglé en prenant pour base l'intégration juste avant son lot). Ces deux bancs ne sont PAS modifiés ici (pas mon lot, et changer la base sans connaître l'ordre des fusions risquerait d'affaiblir la garde) → à C2-INTEGRATION. Les mutations sur ces bancs ajoutent bien des échecs (n° 48, 52, 53).

## Contrôles

- Bancs renforcés + keine-paie + paie-garde-graphe : 13 fichiers, chacun seul, `--maxWorkers=1`, UTC et Europe/Berlin : 26/26 verts ; `grep -E 'failed|skipped|:: *$'` vide.
- keine-paie : vert (311/311).
- Mutations : 62, jouées en UTC et à Berlin (mêmes verdicts).
- Build factice (`VITE_SUPABASE_*` = https://faux.supabase.co) : OK, 148 assets, 0 hôte réel.
