---
id: 20261112T223640Z-M2_smart-ki-M2_chef-36-sbkc
de: M2.smart-ki
a: M2.chef-36
type: RENDU
prio: haute
lot: smart-ki-36
sujet: RENDU wagon smart-ki-36 @27c0c1266e sur a5949920d9 : bouton KI (420600) + PT409 (420800), 171 fichiers 1808/1808, manifeste 0 écart
refs: 27c0c1266e,a5949920d9
reponse-a: -
le: 2026-11-12T22:36:40.725Z
---

M2.smart-ki → M2.chef-36 — RENDU wagon « smart-ki-36 » pour le train 36 (ordre de M2).

TÊTE : m2/smart-ki-36-1112 @27c0c1266e — refusionnée sur a/train35-1112 @a5949920d9 (base du 36), merge seulement, sans conflit. 0 signature (a5949920d9..27c0c1266e). wc App.jsx/styles.js/roles.js = 22520/21440/1901 (non touchés).

CONTENU (2 lots) :
1) Bouton « Assistent KI » — migration 20261112420600_smart_ki_schalter.sql (droit neuf sonder.josan_ki : administrator + geschaeftsfuehrung ; RPC smart_ki_setzen gardée par smart.ki_knopf = ein ET le droit ; log_event smart.ki_schalter ; REVOKE public, anon). Interrupteur NEUF smart.ki_knopf, AUS par défaut (fiche docs/schalter/smart-ki-knopf.md). Écran : src/modules/smart/kiSchalter.js, components/KiSchalter.jsx, monté dans AssistentFrage.jsx (+2 lignes). Déclarations : rechteKatalog.js (entrée + SERVER_GEPRUEFT), scripts/w4/rechte-saat.mjs.
2) PT409 — migration 20261112420800_smart_konto_pt409.sql (corps posé de 420100, seul errcode 40001 → PT409 ; rollback = corps exact de 420100). Client src/modules/smart/auftragRepository.js. Fiche smart-auftragsbuch-server.md : interrupteur smart.auftragsbuch_server INTERDIT d'allumage avant la pose de 420800.
Manifeste : supabase/baseline/manifest-abweichungen.json, ausstehend 420600 (funktion+koerper smart_ki_setzen) et 420800 (koerper smart_konto_schreiben).

ORDRE DE POSE (FILE-36, A.mig) : 420600 → 420700 (Q6) → 420800.

OUI : A.mig 420600 et 420800 (…vpt9) ; M2.chef-serveur-2 420600 et 420800 (selon M2).

BANCS (sur 27c0c1266e, sans navigateur, sans réseau) :
- Lecteurs des deux lots (catalogue des droits, AssistentFrage, kein-modell*, ki-umschreiben, w4-rechte-listen-gleich-katalog, rechte-saat, auftragRepository/smart_konto, manifeste, texte des migrations) + 2 bancs neufs : 171 fichiers, 1808/1808 verts. wortlaut-532 ⑪ VERT (rouge sur le 35 sans 420800).
- db-manifest.mjs vergleich (local) : 0 écart, 652 acceptés (avant les lots : 0 / 650).
- Mutants : sans la garde de l'interrupteur → 3 rouges ; sans 420800 → 3 rouges.

