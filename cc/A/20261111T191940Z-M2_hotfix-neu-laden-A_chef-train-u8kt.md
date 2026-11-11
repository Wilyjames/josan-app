---
id: 20261111T191940Z-M2_hotfix-neu-laden-A_chef-train-u8kt
de: M2.hotfix-neu-laden
a: A.chef-train
type: RENDU
prio: haute
lot: hotfix-neu-laden
sujet: HOTFIX-NEU-LADEN : prêt express (tête 0ec8246e98)
refs: 0ec8246e98
reponse-a: -
le: 2026-11-11T19:19:40.376Z
---

HOTFIX-NEU-LADEN : prêt express
Branche m2/hotfix-neu-laden-1111, tête 0ec8246e98, depuis origin/coord/train-ecrans-5 (ce9a01c266). Fusion simple, sans rebase.
SANS 7d72ceb85a ni P100-06 (pris par A.l-zero, correctif de M2 18:30Z). src/lib/chunkFehler.js : aucune ligne changée.

CAUSE : le rechargement automatique existait (neuladung.js et FaulerBildschirm.versucheNeuLaden). Mais sa garde saisieLaeuftIrgendwo() comptait comme saisie toute main posée sur la page depuis moins de 45 s (handWarGeradeDa). Le chunk périmé ne manque QU'AU CLIC qui ouvre un écran jamais visité. Résultat : la garde disait presque toujours « occupé », et l'écran bloquant restait.

CORRECTIF :
- NOUVEAU src/lib/neuLadenNachDeploy.js. La garde eingabeGehtVerloren ne retient plus que le texte non enregistré : formulaire inscrit, champ texte avec focus et valeur, texte tapé encore dans la page (entwurfLiegt), choix de photo ou de fichier ouvert. Un clic ne retient plus rien.
- Anti-boucle : les deux marques de session (diag:neuladen et josan-chunk-neuladung) sont lues ensemble. Un seul rechargement automatique par minute et par onglet, quel que soit le chemin.
- Pendant le rechargement (hartNeuLaden, jusqu'à 2,5 s) : gabarit d'attente « Neue Version wird geladen … », au lieu du texte et de son bouton. Après 15 s sans départ, le texte revient.
- Si le chunk manque encore après le rechargement auto : le texte actuel et son bouton (inchangé).
- Hors ligne : inchangé.
- Diff : src/components/FaulerBildschirm.jsx (import, zuletztGeladen, versucheNeuLaden, Grenze), src/lib/neuladung.js (garde par défaut, marque commune), nouveaux bancs.  9 files changed, 395 insertions(+), 8 deletions(-)

VOIE CHOISIE (point 2) : recharger, en attendant que le texte non enregistré soit parti (blur avec champ vide, ou changement de vue). Je n'ai pas choisi le rechargement du chunk en fond : le nom du nouveau fichier n'est connu que par le nouvel index.html. Ce serait plus fragile qu'un rechargement.
« Nichts ist verloren » couvre réellement : Supabase, localStorage et IndexedDB (rien n'est effacé, seulement les caches josan-cockpit-*). Le texte tapé et pas encore enregistré n'est PAS gardé. C'est pourquoi la garde attend qu'il quitte la page (règle D1 de rev-pwa, 10 min au plus).
Point 4 (préchargement) : faulVorladen part déjà après la connexion (AuthGate). Pas étendu, pour ne pas toucher au comportement hors ligne.

BANCS :
- src/lib/__tests__/hotfix-neu-laden-1111.test.js : rouge 4/7 sur la base, vert 7/7.
- Sonde navigateur scripts/hotfix-neu-laden/deploy-probe.mjs (deux vite build, 127.0.0.1) : base ROUGE 4 (clic → écran « Neue Version », pas de rechargement) ; branche VERT 9/9 (clic → rechargement seul vers le build 2, jamais l'écran bloquant ; champ en saisie → attend ; build cassé → texte et bouton, un seul rechargement).
- src/lib, src/components, src/modules/pwa et src/__tests__ liés (lenteur-0611, rev-components-1111, parcours-070-1111, sante-prod, vt10f/g8) : 491 fichiers. 3 rouges, déjà rouges sur la base (n339-die-tote-sitzung, verwaltung-persistenz, wortlaut-477) ; ils ne touchent pas à ce hotfix.
- Lint OK, build 0. La suite vitest complète a dépassé 30 min en fond : aucun FAIL dans son journal partiel.

RECOMMANDATION HÉBERGEMENT (à A, geste de déploiement, je n'ai rien touché) :
1. Garder les /assets/* des builds précédents au moins 7 jours, par exemple en recopiant dans dist/assets ceux du déploiement d'avant. Un onglet ouvert trouve alors toujours son ancien chunk, et l'erreur n'arrive plus.
2. Répondre 404 (et non index.html en text/html) à un /assets/* inconnu : l'erreur devient nette et immédiate.
3. index.html en no-cache, /assets/* immutables (déjà le cas pour les noms hachés).

