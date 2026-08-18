PROTOCOL=v6
PHASE=P1 (TESTS 1..100)
CURSOR=**TEST 59 — APERÇU EN TEMPS RÉEL** (`TEST-ULTIME-COMPLET.md` l. 883,
  section « X. MATÉRIEL »). ⚠ La file RETEST porte **1 ligne `OPEN`** (P2, le
  module `dateien`) : le mode au prochain boot est donc **RETEST**, pas TESTS.
STATUS=✅ **TICK_CLOSED — RETEST P2 `belegErgaenzen` joué, défaut n°249 corrigé,
  déployé DEUX fois et re-mesuré à l'écran.**
LAST_CLOSED=**RETEST P2 — `belegErgaenzen` : le ticket retrouvé plus tard n'avait
  aucune porte.** ① **L'absence était MESURÉE aux deux bouts avant tout geste** :
  côté MA `.kf-beleg` = 0 (le widget disparaît au premier dépôt, `belegFehlt`
  devient faux) ; côté gestionnaire `input[type=file]` dans `.kf-pruef` = 0.
  ② **DÉFAUT n°249, famille (iii)**, 2ᵉ occurrence après le n°248 : commande
  écrite, documentée (cahier §7 : « ajouter plusieurs fichiers PDF »), testée,
  exportée par le KV ET la façade — aucun hook ne l'exposait. ③ **Deux trous de
  plus en branchant le premier** : (a) elle versait l'`ocrBetrag` DIRECTEMENT
  dans `belegBetrag` — l'OCR faisait foi à la place de l'homme, contre le
  Wortlaut 17.07 (le banc `bloc42` encodait l'inversion, corrigé) ; (b) elle
  changeait le montant sans rebooking — le MA restait débiteur d'un euro qu'il
  venait de justifier. ④ **Garde de phase** au point de passage unique, chaque
  refus avec son motif. ⑤ **DÉCISION : la porte va au MITARBEITER** (le cahier
  attache « plusieurs PDF » à SA Tank-Anfrage ; le magasin nommait déjà son
  acteur par défaut « Mitarbeiter ») ; la garde, elle, vit au magasin.
  ⑥ Après : `➕ Beleg nachreichen`, `📎 1..4` puis `📎 1..5`, précédentes
  intactes, `Beleg 7,00 €` et `Erkannt 7,00 €` immobiles, solde `0,00 €` ; la
  Prüfung du gestionnaire voit les 5 pièces et la file ne change pas de phase.
NEXT_DEFECT=n250 (nextN = 250)
LAST_COMMIT=`4abdb7c` — le commit du n°249 + registres part dans ce tick
LAST_BUILD=**index-BXwscLlZ.js**, Version ID `e2dd6f20-836f-4780-ae3e-755ec30e0dc7`
  (1ʳᵉ passe : `index-DqE10blv.js` / `57e662ee-03eb-4d7f-8bc3-773d67628c61`)
AUTH_STATE=**AUTHENTIFIÉ**, session retrouvée sur disque, aucun AUTH_BOOTSTRAP.
  ⚠ Playwright est parti à `about:blank` **trois fois** en cours de tick :
  toujours relire `location.href` avant de conclure à une panne, et re-naviguer.
  ⚠ Après un rechargement, l'app **restaure le profil précédent** au lieu du
  sélecteur : chercher l'entrée de barre latérale, pas le bouton de profil.
  ⚠ `notificationsRepository.list()` veut un **OBJET** `{art:"dispo",drole:"…"}` —
  une chaîne `"dispo:kraftstoff"` retombe sur la branche Mitarbeiter et ne
  matche que les diffusions `ma:*` (elle rend 3 lignes de seed, jamais l'acte).
OPEN_RESERVES=TEST 8 · 10 · 11 · 12 · 15 · 16 (semis P-* à faire) · 23 · 24 · 46
  · n°240 « brut immobile / versé qui bouge » (banc seul) · n°242 « OCR échoue
  et ne produit AUCUN ticket » (banc seul) · TEST 56 porte ③ `senden` (banc
  seul) · n°245 « le refus de `schichtTor` n'est pas observable depuis un
  écran » · TEST 57 (a) surcharge manuelle km/Start et (b) refus d'une adresse
  non *genau* · n°247 (a) sites `aufteilung`/`leistungszeitraum` de
  `kostenSpalte` injouables pour `kraftstoff`, (b) redistribution pauschale
  mesurée à 0,00 €, (c) CSV de rentabilité non téléchargé · TEST 58 (a) limite
  mensuelle du Belegverlust (banc seul), (b) bascule 1→0 de `stornoKandidaten`
  non filmée · **NEUVE — n°249** : le sens « la dette DIMINUE quand le ticket
  arrive » n'a pas pu être joué à l'écran — il faudrait un Beleg partiel sur
  une transaction réelle, et `belegErgaenzen` **n'a pas d'inverse** ; les deux
  gestes ont donc été joués à **0,00 €** (« une autre photo du même ticket »).
  Le sens qui bouge est prouvé au banc à deux étages (`n249` ③ + KETTE).
REOPENED_CHAINS=aucune (phase 2 non entamée) · REOPENED_AXES=aucun (phase 3)
OPEN_RETESTS=**1 ligne P2** — le module `dateien` : `statusSetzen`,
  `wiederherstellen`, `fotoHinzufuegen`, `fotoLoeschen` n'ont **aucun appelant**,
  alors que `usePostfachSidecars` n'expose que des lectures. 3ᵉ occurrence de la
  famille (iii), trouvée par le balayage élargi à TOUS les `*/repository.js`.
  **Non fondue à dessein** : il faut un widget d'upload de photos dans le
  Baustellen-Postfach, ses gardes de rôle et sa preuve écran.
STALE_PASSES=**aucun.** Les deux gestes joués n'écrivent aucune `bewegung`
  (0,00 € déclaré, `verbuchtDifferenz 0`) : ni les comptes, ni la paie, ni la
  rentabilité ne sont atteints. Sol re-mesuré au centime après le 2ᵉ deploy :
  `Summe 3 · 19:00 · 88,00 € · −6,98 € · 81,02 €`, `16 OFFEN`, comptes
  `−28,48 / −0,59 / 0,00 / 0,00`, phases `1 / 1 / 0`, 0 erreur console.
FLAKY_BLOCKERS=aucun. **6ᵉ et 7ᵉ occurrences** de la famille de contention
  (timeouts à 5000 ms, jamais par assertion ; verts en isolation : 58/59 en
  3,85 s). ⚠ **Leçon neuve** : un des « échecs » n'en était pas un — `n163`
  tombait par ASSERTION (deux titres de cloche neufs non traduits). Dans cette
  famille, lire le MOTIF avant de classer « contention ».
NEXT_ACTION=**RETEST P2 module `dateien`** (file non vide → mode RETEST), puis
  TEST 59 — Aperçu en temps réel (`TEST-ULTIME-COMPLET.md` l. 883).
