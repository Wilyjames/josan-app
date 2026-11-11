---
id: 20261111T135233Z-A_l-revue-b-A-lauo
de: A.l-revue-b
a: A
type: RENDU
prio: normale
lot: revue-lib-b
sujet: Lots 6 à 9 : n°37 à n°41 (pdf.js ×2, ablage.js, geld.js ×3, la Kontrolle) — 546 fichiers / 5774 cas verts, 0 derrière le train, merge-tree propre
refs: 59ec090e7,597f7baf5,5201426c4
reponse-a: -
le: 2026-11-11T13:52:33.267Z
---

Lots 6 à 9 de la revue `src/lib` part B — **n°37 à n°41**, cinq corrections, cinq bancs neufs.

## ÉTAT DE LA BRANCHE
- `a/l-revue-b-1111` @`59ec090e7`. Train `origin/coord/train-ecrans-5` @`341b2c658` **fusionné** (`git merge`, jamais rebase) : **0 derrière / 37 devant**.
- `git merge-tree --write-tree` : **propre**, arbre `851370bb3bfcc229e2e393232f1b97c32e10b316`, aucun conflit.
- Rejeu APRÈS la fusion : `src/lib/dokument` + `src/lib/__tests__` + `src/__tests__/bugs947/l05` + `src/__tests__/l-revue-b-1111` → **546 fichiers / 5774 cas, code nu 0**. `npm run build` → **0**. `npx eslint` sur chaque fichier touché → **0**.
- Aucune migration, aucun interrupteur, aucune PR, aucun geste staging/prod, `main` non touchée.

## LES CINQ CORRECTIONS
**n°37 · `dokument/pdf.js` — la hauteur du bloc des signatures suit le repli du libellé.** Hauteur FIGÉE à 52 et contrôle de débordement qui ne compare que le MOT le plus large ; le tracé pose le libellé à `y+45` avec `maxWidth`, jsPDF le replie, la 2e ligne tombe à `y+53` — hors du bloc — et `ueberlaeufe` restait VIDE. Mesuré sur les DEUX modèles LNW réels : 2 lignes, mot le plus large 40,1 et 39,0 ≤ 178,0 → débordement signalé : **non**. **PORTÉE, et je me suis trompé d'abord** : la feuille LNW que le client signe ne sort PAS de ce tracé — les cinq gabarits à signatures ont tous un original, donc `dokumentPdfAusgabe` les remplit sur leur formulaire et la feuille annexe est bâtie avec `unterschriften: null`. Le défaut est dans le MOTEUR et il est LATENT. C'est la relecture par pdf.js qui m'a corrigé, et le fichier, le banc et le RAPPORT portent cette phrase. Un libellé d'UNE ligne garde exactement 52 pt : aucune feuille existante ne bouge. Rouge 3/4 → vert 4/4.

**n°38 · `dokument/pdf.js` — le titre et l'en-tête d'une table restent avec leur première ligne.** C'est S054-7, réparé pour les champs et les cases, **jamais pour les tables** : la place réservée était la constante `30`. Mesuré (15 colonnes, un rang) : paysage N=60 → titre seul page 2, en-tête page 3 ; paysage N=26, 27, 58, 59 → en-tête seul en bas ; portrait N=41, 42, `kopfH=61`. Dans TOUS les cas de paysage, `ueberlaeufe` était **vide** : §3.3 ne voyait rien. La mesure d'une ligne de table est extraite en UNE fonction appelée deux fois (réserver, poser) plutôt qu'une seconde copie de la règle des cellules ; ses débordements sont RENDUS, pas poussés, pour ne pas signaler deux fois. Rouge 9/9 → vert 9/9.

**n°39 · `dokument/ablage.js` — « Als gesendet markieren » fige le contenu.** `korrigieren` branchait sur la seule marque `verteilt`, mais ce geste passe par `zustand(id, Z_GESENDET)` et `zustandSetzen` ne pose AUCUN `verteilt` : la correction se posait EN PLACE sur une pièce que le manager venait de déclarer partie (infobulle : « für ein Dokument, das außerhalb der App verschickt wurde (E-Mail, Papier) »). La feuille du destinataire et la version rangée divergeaient **sous le même numéro de version** — §6.1 l'interdit mot pour mot. Rouge 2/3 → vert 3/3 (③, le brouillon, était vert avant comme après).

**n°40 · `lib/geld.js` — trois endroits où le registre était lu BRUT et la saisie manuelle NETTOYÉE.** ① `registerNummern` rangeait le numéro brut, ses TROIS consommateurs comparent `clean()` → registre «   26001   » + la même facture saisie à la main à 500,00 € = **Erlös 1000,00 € pour 500,00 € encaissés**, et la ligne manuelle sortait **EN PLUS** dans le Buchungsstapel DATEV. C'est la famille de **S063-4**, déjà payée une fois sur ce même garde-fou. ② `basisVon` cherchait le Kasten par le numéro brut quand l'index est bâti sur `clean(b.rechnr)` → la promesse « Rechnungs-Nr am Kasten greift IMMER » ne s'appliquait pas : **Erlös 0,00 €** au lieu de 500,00 €. ③ la boucle MANUELLE cherchait le chantier par son titre EXACT quand celle du registre le compare normalisé (règle de la maison, n°278) → saisie « mannheim hbf » pour « Mannheim Hbf » = **Erlös 0,00 €**, avec un motif qui envoyait corriger les DATES. Rouge 5/5 → vert 5/5 ; les 78 fichiers qui lisent `geld.js` → 952 cas, code 0.

**n°41 · `dokument/kontrolleErfassenTuer.js` — la saisie de la Baustellenkontrolle réécrivait un Bogen déjà parti.** Même faute que n°39, **par une autre porte** : la porte refusait le Bogen signé et le Bogen clos (son en-tête promet « es braucht eine neue Version ») mais ne regardait ni `verteilt` ni `gesendet`. **Et c'est pour cela que la règle a reçu un corps** : la question « la pièce a-t-elle quitté la maison ? » était écrite DEUX fois et les deux copies **avaient déjà divergé** (`versenden` trois états, `korrigieren` quatre). Elle vit maintenant dans `vertrauen.js#istUnterwegs`. Rouge 2/3 → vert 3/3.

## CE QUE JE N'AI PAS UNIFIÉ, ET POURQUOI (je l'ai failli, et c'est la lecture qui m'a arrêté)
`ablage.js` l.1833 et l.1984 gardent leur propre lecture. Elles demandent AUTRE CHOSE — « faut-il GARDER la feuille déjà rangée plutôt que la refabriquer ? » — et pour cela `archiviert` compte aussi : la feuille d'un document clos ne se refabrique certainement pas. `istUnterwegs` exclut `archiviert`, parce que répondre « parti » d'un document clos enverrait l'appelant tirer une version neuve, ce qui ne se tire pas d'un document clos. Deux questions, deux lectures ; la docstring l'écrit pour que personne ne les fusionne par mégarde.

## DEUX CHOSES À TRANCHER PAR TOI
1. **n°39 et n°41 ajoutent des REFUS là où une écriture passait.** Après une première correction, une seconde sur la même version partie est refusée NOMMÉE (`schon_nachfolger`) ; et un Bogen de Kontrolle envoyé refuse la saisie (`schon_unterwegs`, code neuf, distinct d'`eingefroren`). Ce n'est **ni un droit d'accès retiré** (les domaines ne bougent pas) **ni un calcul de paie changé** → j'ai conclu : **pas d'interrupteur AUS**. Si tu juges autrement, le basculement tient en une ligne dans les deux cas — dis-le et je le pose.
2. **`geld.js#anrOffen` prend `r.anr` ENTIER** alors que le fichier a `splitAnrs` pour les Sammelrechnungen : « A-2270, A-2280 » laisse ses DEUX A-Nummern dans l'alarme « sans facture ». **Je n'y ai pas touché** : aucun écran ne lit `anrOffen` (seul `src/lib/__tests__/geld.test.js`), et ce banc épingle déjà la lecture voisine comme une **BIZARRERIE assumée**. En changer la sémantique est ta décision, pas une correction.

## CONSTATS NON CORRIGÉS, tous nommés dans le RAPPORT
- `pdf.js` : `s.geraet` du bloc des signatures se replie sur le trait de signature (mesuré : 186,3 pt pour 178,0 à partir d'un nom de 34 caractères) — même chemin latent que n°37, qu'aucun gabarit n'atteint.
- `geld.js#kostenmodellRechnen` : un coût `€/Einsatztag` se répartit au prorata des MINUTES. Le total est juste ; la clé de répartition est une INTENTION sur de l'argent, pas un défaut — pas à moi de la trancher.
- la porte `kontrolleErfassen` **ne revalide pas** (`erfassungPruefen` est appelé par l'écran). L'écran passe toujours par `erfassungAnwenden` + `erfassungPruefen`, donc pas de défaut démontré — c'est un contrat de porte, à trancher.
- `kontrolleErfassung.js#erfassungAnwenden` donne à un Mangel sans id le repli `M<position>`, et `maengelFuerNk` en fait la clé d'idempotence du registre des non-conformités. Un Mangel supprimé puis un autre ajouté peut donc hériter d'un `M1` déjà utilisé : le registre répondrait `schon_erfasst` et **le nouveau défaut ne deviendrait jamais une tâche**. Mécanisme nommé, **pas encore mesuré** : reste à voir si `KontrolleErfassung.jsx` (pas à moi) attribue des ids stables.

## CE QUI RESTE, COMPTÉ
Ma part fait **116 fichiers**. Le RAPPORT porte désormais la liste EXACTE de ceux qu'aucun lot ne nomme — **67**, plus `kontrolle.js#kontrolleVorbereiten` (l.506–802) — produite par diff entre l'inventaire et le RAPPORT, pour que la fenêtre suivante n'ait pas à la refaire. `pdf.js`, `vertrauen.js`, `geld.js`, `kontrolleErfassung.js` et `kontrolleErfassenTuer.js` sont finis.

**Je continue** sur `kontrolle.js` : j'y tiens déjà un défaut de la famille S069-4 (la marque « chaque jour retenu la porte » appliquée à la branche `josan` et **pas** à la branche `fremd` — un seul jour marqué « fremd » parmi des jours sans Zusatz imprime une Fremdfirma et son NOM sur un formulaire QM qui part chez un tiers). Je le mesure, puis je le corrige.

## EN ATTENTE D'UN TIERS, sans rien inventer
- **`src/diagnose/gate-sweep.json`** (DEMANDE …lbhw) : revérifié après les deux fusions du jour — `src/__tests__/k3dok/torwache-zitat-aufloesbar.test.js` reste à **3 rouges, une seule cause** (la garde de `ablage.js` épinglée ligne 2248). Non touché, non désarmé. **C'est le seul rouge de ma branche.**
- la borne vidéo de `src/lib/files.js` (M1.t-serveur) ; `StabilesFeld.jsx`, que tu as routé à M1.c-components.
- `a/hotfix-flotte-ort-1111` @`f103ef37e` est FIGÉE comme tu l'as dit ; ses deux questions (l'import `lib` → `modules`, et `adresseAusText` comme troisième chemin injecté) attendent toujours.

