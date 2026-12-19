# I150k — les VERT-SUR-KOPIE de §1–§9 sur VRAIES données (COMPTE 2, 19.12.2026)

Source : BILAN-2 (`reprise/c2-bilan-2-1219` @ `34cce52ead`). Branche : `reprise/c2-seul-vsk-a-1219`, partie de `reprise/pose-1218-n-essai` @ `fd4be69fb7`.
Tests seulement : aucune ligne de `src/` hors `src/__tests__/c2-vsk-1219/`, aucune clé, aucun fichier de paie ouvert.

## Scène (commune aux trois lots)

- Les VRAIS écrans V2 : `V2LageVoll`, `V2Vergleich`, `V2Krise`, `V2Dossier`, `V2WochenplanBand` (react-dom/server, puis createRoot dans Chromium).
- Lecteur réel simulé : `appStandMelden(echtStand(…))` (comme le relais de l'app), droits `alsProfil` → `setRechteZeilen(standardZeilen())`.
- Clés : `concept:v2_echte_daten_1217` ET `fix:v2_sans_kopie_1219` « an » (+ toutes les clés V2 lues par src/, `c2Schluessel()`).
- Par ligne : **ECHT** (valeurs réelles, 0 `[data-v2-kopie]`, 0 marque de Kopie, aucun montant ni motif) · **FEHLT** (rien lu → « nicht gelesen », aucune valeur réelle inventée) · **MA** (profil mitarbeiter : aucun autre code, aucune Baustelle, aucune valeur réelle d'autrui) · **KOPIE forcée** (echte_daten retirée → copie rendue, le même contrôle ROUGE).
- Chromium A61 : `import * as` FaulerBildschirm.jsx / rechte.js / fixProfileSicht1216.js, porte appTor remplie, « faul est une fonction », « écran monté non vide », aucun réseau, aucune erreur de page.

## Lot A — §1.1, §1.2, §1.4, §2.3, §4.2

Monde (`faelle-a.js`) : `echtStand()` KW 51 ; le 16.12. seul MA-04 est disponible → le poste 150 d'Ost (6–14 Uhr) ne peut être pourvu.

| Ligne | Écrans | Valeurs réelles vérifiées |
|---|---|---|
| §1.1 | Lage, Vergleich | Umfang Nord/Ost/Süd/West ; « Posten offen: 1 · Teams vollständig: 4 von 5 » ; décision Ost v2·400e « Offene Rolle 1 × 150 » ; « Ohne diese Funktion kann das ganze Team nicht arbeiten (16 Std. betroffen) » ; P1 81 Std. |
| §1.2 | Lage, Krise, Dossier | blockiert 1 (Ost) · fragil 2 · bereit 0 ; « Was fehlt Ost · Mi 16.12.: 1 × 150 » ; 65 Std. ; MA-01 Nord · Süd |
| §1.4 | Vergleich, Krise | P0 65 Std. / 9 von 10 → P1 81 Std. / 10 von 10, « zu bestätigen », « 1 Verstärkung angenommen, nichts gespeichert » |
| §2.3 | Lage, Krise | Bedarfsdeckung 80,2 % ; Einsatzbereitschaft 0 % ; 81 Std. im Plan / 65 Std. möglich / 4 von 5 |
| §4.2 | Lage, Wochenplan, Dossier | même Kennung v2·400e Lage ↔ Wochenplan (« 150 · offen nicht möglich ») ↔ Objekte ; Nord v2·512c MA-01 doppelt |

Bancs : `vsk-a-1219.test.jsx` 22/22 et `vsk-a-1219-chromium.test.js` 6/6, en TZ=UTC et TZ=Europe/Berlin.
Écrans lus : aucun ne lit la Kopie sous echte_daten + sans_kopie AN → aucun défaut, aucun patch C1.
Constat (pas un défaut) : le moteur pourvoit un poste ouvert avec une personne sans titre « laut App nicht gesperrt » → « zu bestätigen » (§1.2 « à vérifier »).

## Défaut trouvé sur vraies données (lot B, scène MA de §6.3) et son correctif c2

Sous le Vergleich, `InverseEcht` (« Ziel suchen · echter Plan », clé `concept:v2_inverse_reel_1219`) était monté pour **tout** profil :
le Mitarbeiter lisait « Keine Berechtigung für den Wochenplan: hier wird nichts angezeigt. », puis la simulation de toute l'entreprise
(nuit la plus tendue, Einsätze protégés `KW51-2026|0|1…`, « Sparsam : 49 Std. », bouton « Vorschlag ins Mandat übernehmen »).
Contraire à « un MA ne voit que lui-même » et « pas de Planspiel pour le Mitarbeiter ».

- Clé **AUS** `fix:v2_inverse_sicht_1219` (fiche `docs/schalter/fix-v2-inverse-sicht-1219.md`, Empfehlung: an avec `concept:v2_inverse_reel_1219`) :
  AN → `mitInverseEcht` ne monte InverseEcht que si `aktuellerLeser().darf.plan` (sicht.js, mêmes droits que le Verlauf).
- Code : `inverse/reelSchalter.js` (+5 lignes : la clé et son lecteur), `inverse/InverseEcht.jsx` (2 lignes modifiées, 0 ajoutée).
- c2-cles-2bis : + la clé (71) ; fichenIndex.json régénéré par son script ; schalterManifest « aktuell ».
- Banc `inverse-sicht-1219.test.jsx` 13/13 (UTC, Berlin) : AUS = octet (absente / "aus" / "AN" / true) contre les empreintes de la
  tête `a5f889b827` (`ref/vergleich-tete-a5f889b827.json`, 8 profils × monde réel / rien lu × echte_daten AN / AUS) ; AN : MA, sans
  profil, disposition (sans droit plan dans la table standard) → aucun « Ziel suchen » ; chefin, einsatzleiter, master, statistiker,
  projektmanager → HTML identique à AUS.
- Le lot A en dépend aussi : son contrôle MA est renforcé (aucun « Ziel suchen », aucun `KW..|`, aucune « Std. möglich », aucun %) ;
  sans la clé, §1.1 et §1.4 rougissent (vérifié). Les scènes des trois lots posent la clé AN (`_serie.jsx` FIXES).

## Lot B — §6.2, §6.3, §6.4, §6.6, §6.7

Même monde que le lot A. Écran ajouté : `V2Tafel` (tableau de bord 6.4, que `tafelHost.jsx` charge à la demande sous la Lage).

| Ligne | Écrans | Valeurs réelles vérifiées |
|---|---|---|
| §6.2 | Tafel (relevé frais, puis relevé reçu il y a 2 Std.) | « Bedarfsdeckung · 80,2 % · aktuell trägt eine Entscheidung » → « veraltet (nur Geschichte) trägt keine Entscheidung » ; Wochenplan / Qualifikationen : aktuell |
| §6.3 | Lage, Vergleich | « (16 Std. betroffen) » ; « 8 Std. Teilteams · 40,5 Std. » ; P0 65 → P1 81 Std. ; « KW51-2026\|0\|1 und KW51-2026\|3\|3 bleiben geschützt » ; Sparsam 49 / Zusagen halten 33 Std. |
| §6.4 | Tafel | « 5 Einsätze » ; Bedarfsdeckung 32,5 von 40,5 Std. · 80,2 % · Basis Plan · fehlende Deckung 8 Std. ; Einsatzbereitschaft 0 von 40,5 Std., Teilteams 8 Std. ; Dokumentdeckung 0 von 5 |
| §6.6 | Tafel, Lage | « Gleicher Umfang (5 Einsätze, 4 Baustellen, Stand 2026-12-15, bis Glied „Geplant“) » ; les deux chiffres de départ gardés |
| §6.7 | Tafel, Krise, Lage | Nenner 40,5 Std. (union des fenêtres) ; 81 Std. de postes ; 65 Std. possibles ; Teilteams 8 Std. (direct) / 16 Std. (étendu) |

Bancs : `vsk-b-1219.test.jsx` 22/22, `vsk-b-1219-chromium.test.js` 6/6, en UTC et Berlin.
Constats (pas des défauts Kopie, à regarder par leur lot) : « Ziel suchen » dit « Qualifikationsregister nicht gelesen » alors que les
Qualifikationen sont relayées ; la Tafel garde les puces « Quellen … aktuell » quand les valeurs sont « veraltet ».
Rouge pré-existant, hors lot : `rollen-recht-1219` 34/36 sur la tête `1277b8f70f` aussi (`prognoseEcht.js` PROFILE).

## Lot C — §7.1, §9.1

Monde (`faelle-c.js` `weltC`) : l'exercice 9.1 déposé dans le lecteur réel (`echtStand(extra)` + parts Fuhrpark / Unterkünfte par
`appStandTeilMelden`). Lundi 14.12., 22–6 Uhr, « Los A/B/C » (le concept dit A, B, C ; « Baustelle A » est une marque de la Kopie) ;
équipes 150 (R) + 100 (SI) ; R-A = MA-01, R-B = MA-02, R-C = MA-03 libre, S1 = MA-04, S2 = MA-05 ; V-A disponible (MA-01),
V-B « werkstatt » (MA-02) ; Unterkunft à Los C : 1 place.

| Ligne | Écrans | Valeurs réelles vérifiées |
|---|---|---|
| §7.1 | Vergleich, Krise, Lage | P0 « nicht möglich … 16 Std. … 2 von 3 … 5 von 6 » (incompatibilité) ; P1 « 3 von 3 … 6 von 6 » mais toujours « nicht möglich » ; Was fehlt : Los B « 1 × Fahrzeug », Los C « 1 × 100, 1 × Unterkunft: Bett » ; « V-A: Im selben Zeitraum schon für einen anderen Einsatz vergeben » (mobilisable localement ≠ affectation de la semaine) ; « Fahrzeug: 2 von 3 … Unterkunft: 1 von 3 Schichten geprüft » (domaine) ; période 2026-12-14 – 2026-12-20 |
| §9.1 | Wochenplan, Krise, Lage | les trois Kästen tels que lus (150 · MA-01 / 100 · offen …) ; « 48 Std. … 16 Std. … 2 von 3 » ; « V-B: Fahrzeug in der Werkstatt (Panne) » ; blockiert 2 (Los B, Los C) ; « Quellen: 8 gelesen · 7 nicht gelesen » |

FEHLT : rien lu → « nicht gelesen » ; Fuhrpark non relayé → « Fahrzeug: 0 von 3 Schichten geprüft (Fahrzeuge nicht gelesen) ».
Aucun écran ne lit la Kopie : pas de nouveau défaut. Constat déjà noté : « Ziel suchen » dit « Qualifikationsregister nicht gelesen ».

## Paie ni lue ni chargée (règle C1 07:44Z, COORD2 08:08Z / 08:12Z)

Constat COORD2 : `_buehne.jsx` (R-série) et `anschluss/__tests__/_rechte.js` chargeaient la paie (lib/woche.js, lib/lohn.js,
lohnKontoProfile.js par rechteKatalog → roles). Correctif, bancs seulement (aucune ligne de src/ hors tests) :
- **Copies locales** : `_scene.jsx` (zeigen, karte, text, kopieMarken, KOPIE_SPUR, A61, SCHIRME + Tafel ; standardZeilen, alsProfil,
  rechteLeeren) et `_schluessel.js` (PAIE_NAME de d2-alt-spuren.mjs, `istPaie` = PAIE_NAME ou « lohn » en tête de segment sans casse ;
  c2Schluessel avec le nom testé AVANT toute lecture). `_buehne.jsx`, `_rechte.js` et `schluessel.js` ne sont plus importés.
- **Modules de paie du graphe des écrans** : `_ohnePaie.js` (importé EN PREMIER par chaque banc) les remplace par vi.mock →
  `_paieAttrappe.js` : chaque export lève à l'appel ; seule la pose d'un lecteur au chargement (`lohnEntscheideQuelle(schalterAn)`…,
  data/backendFlag.js) passe sans rien faire. lohnKontoProfile : la factory de b1497a8b1a (le profil seul). Bancs verts avec des
  attrappes qui lèvent ⇒ aucun chemin testé ne calcule avec la paie.
- **Chromium** : assemblage local (`buendelnOhnePaie`, mêmes options que mod-gemeinsam-1111) avec un greffon : un import vers la paie
  devient une attrappe générée (noms tirés des importeurs non-paie) ; un fichier de paie qui atteindrait le chargement natif de rolldown
  fait échouer l'assemblage (contre-épreuve faite : « fichier de paie atteint … lohnEntscheide1111.js »). La feuille styles.js est
  assemblée dans la page (sa part styles/refonte/lohn.js vaut "").
- **Banc `ohne-paie-1219.test.js`** : copies = originaux (texte) ; c2Schluessel = git grep avec PAIE_AUSSCHLUSS ; tout module de paie du
  graphe des bancs est dans `_ohnePaie.js` ; l'attrappe lève.
- **Surveillant** (`scripts/paie-garde*.mjs` de `reprise/c-paie-scripts-1219` @ 6389f71fe3, copiés hors dépôt) :
  `node --import paie-garde.wache.mjs vitest run <banc> --maxWorkers=1` → « [wache] N lectures, 0 paie » pour chaque banc (relevé dans le PRÊT).
