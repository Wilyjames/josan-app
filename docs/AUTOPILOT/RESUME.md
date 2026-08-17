PROTOCOL=v6
PHASE=P1 (TESTS 1..100, ordre strict)
CURSOR=TEST 48 — ZUSCHLÄGE, **encore OUVERT**, sur le seul n°232.
  L'INDEX DES VERDICTS de docs/TEST-ULTIME/SZENARIEN.md fait foi (ligne 48).
STATUS=TICK CLOS, 17.08.2026 — n°231 CORRIGÉ, déployé et re-mesuré aux quatre
  portes d'export ; sol entièrement rendu.
LAST_CLOSED=TEST 47. Au TEST 48 : n229 ✔ n230 ✔ **n231 ✔** ; clause F prouvée.
  n°231 : `abschluss/logic.js#abschlussVermerk` (autorité UNIQUE, bâtie sur
  `abweichungZumSchnappschuss` — celle de l'écran) est lue par les QUATRE
  portes (csvMonat, csvDatev du module ; les deux du menu legacy). Trois
  colonnes EN QUEUE : MonatStatus · MonatAbschlussBrutto · MonatAbweichung.
  Re-mesuré en prod : August clos photo 88,00 € → Std T14-MA-B=18 → vivant
  709,29 €, écran « +621,29 € », et les quatre fichiers portent
  `geschlossen;88.00;+621.29`. Summe toujours 709.29 : **nommer n'est pas
  verrouiller**, aucun montant réécrit. Voisin Dezember 2026 (jamais clos)
  → `;;`. Preuve : local/n231-correctif-remesure-621-29.txt + t48-n231-a/b.
NEXT_DEFECT=n233 (nextN = 233 ; **n232 reste OUVERT, sans banc**).
  **n232** — « Abschluss » traduit en diplôme/graduation dans les 5 langues,
  sur la phrase même qui alerte. 10 lignes de src/i18n.auto.js (1656/1658 ·
  6053/6055 · 10446/10448 · 14847/14849 · 19217/19219). Borné à 2 chaînes.
LAST_COMMIT=voir git log — commit de clôture du n°231
LAST_BUILD=index-CO6IyF9m.js (déployé et relu dans le DOM ce tick)
AUTH_STATE=AUTHENTIFIÉ (profil navigateur persistant), Administrator.
  ⚠ Pièges confirmés : sélecteur avec ö/ü ne matche pas → `:has-text("Stundenl")`.
  Le champ Std se remplit en UN `fill`. Captures : jpeg + viewport APRÈS
  `scrollIntoView`. Un clic d'onglet peut rendre TimeoutError « waiting for
  scheduled navigations » alors que le clic A eu lieu : MESURER avant de
  re-cliquer. `button:has-text("Lohn-Monat")` est ambigu (nav + main) :
  préfixer `nav ` ou `main `. Les exports téléchargés atterrissent dans
  %LOCALAPPDATA%\JosanMarathon\browser-output\ (noms à tirets) et se relisent
  sur disque ; les captures MCP, elles, tombent à la RACINE du dépôt → les
  déplacer dans docs/AUTOPILOT/local/.
OPEN_RESERVES=TEST 11 · TEST 12 · TEST 16 (state:qualis vide) · TEST 23
  (toast 2600 ms) · TEST 24 (matériel jour NON annulé) · TEST 8 · TEST 10 ·
  TEST 15 (FG sans adresse) · TEST 46 (7× urlaub:false pré-trace)
REOPENED_CHAINS=aucune (phase 2 non entamée)
REOPENED_AXES=aucun (phase 3 non entamée)
OPEN_RETESTS=aucun OPEN (2 lignes RESERVE : TEST 16, TEST 24).
STALE_PASSES=aucun. Revalidation après n231 écrite au PASS-REGISTRY : les
  montants par Lohnart sont identiques au tick n230 au centime.
FLAKY_BLOCKERS=aucun. Suite complète jouée 2× : 14 puis 3 échecs, TOUS des
  artefacts de charge (12 « Test timed out » + la forme déguisée `vi.waitFor`
  « expected [] to have a length of 1 » sur data/planung) — les 13 fichiers
  rejoués ISOLÉS sont verts. Seul I7 de szenario.27b était un vrai effet du
  correctif (8 colonnes en dur) : corrigé.
NEXT_ACTION=corriger **n°232** (i18n, borné à 2 chaînes × 5 langues), puis
  CLORE le TEST 48. Sol actuel : SZ=50, Std de T14-MA-B VIDE, **août 2026
  ROUVERT** (motif tracé), Somme du mois 88,00 €. Objet de campagne conservé :
  Einsatz P-TEST48-ZUSCHLAG (So 23.08.26, 18:00–02:00).
