# Compte 4 : les deux ordres du Chef du 23.12., partagés entre treize fenêtres (COORD4)

**Lis d'abord, en entier :** `docs/plan-1217/planspiel-direkt-1223/ORDRE-CHEF-ZWILLING-1223.md` (ordre 1) ou `ORDRE-CHEF-SMART-JOSAN-1223.md` (ordre 2), selon ta fenêtre ; puis `CONTRAT-DIRECT-1223.md` (tête) et `compte4/MANDAT-FENETRES.md` (installation avec `outils/installer.sh`, bancs navigateur). Les mots du Chef passent avant ce fichier.

## Partage
| Fenêtre | Lot | Fichiers dont elle est seule responsable | Branche |
|---|---|---|---|
| **Z0-SOCLE** | Le socle commun : clé, style, carte, et LA liste « Was jetzt bei dir liegt » pour les 15 profils et le Mitarbeiter (une seule fonction, lue par Mein Zwilling, la Lage, la bande de Josan et le Planspiel) | `src/modules/zwillingNeu/kern/` (neuf) | `c4/zwilling-neu-socle-1223` |
| **Z1-MEIN** | Mein digitaler Zwilling : les trois parties, la carte du Tagesbericht, la page du Mitarbeiter ; « Aufträge des Zwillings » groupés par sujet, un geste par groupe | `zwillingNeu/mein/`, `premium/MeinZwillingD1.jsx`, `premium/Teile.jsx`, `tagesbericht/components/MeinZwilling*`, `zwillingMa/`, `MeinZwillingPlatz.jsx` | `c4/zwilling-neu-mein-1223` |
| **Z2-STEUERUNG** | Zwilling-Steuerung : niveaux 0 à 4 en phrases, effet avant d'enregistrer, arrêt immédiat, aujourd'hui, retour en arrière ; même vérité que le pupitre du Planspiel | `zwillingNeu/steuerung/`, le reste de `zwillingRegler/`, `v2/ansicht/zwilling/` | `c4/zwilling-neu-steuerung-1223` |
| **Z3-ENTSCHEIDUNG** | Entscheidungen : même objet que dans le Planspiel, options faisables seulement, issue observée, dans les deux sens | `zwillingNeu/entscheidung/`, `v2/ansicht/entscheidung/`, `v2/dossier/`, `v2/ansicht/ausfuehrung/` | `c4/zwilling-neu-entscheidung-1223` |
| **Z4-ABLAEUFE** | Abläufe et catalogue : liste, détail, étape « jetzt », où, chez qui, depuis quand, ce qui bloque ; les titres maladroits | `zwillingNeu/ablaeufe/`, `zwillingRegler/ablaeufeNeu/`, `ablaufKatalog.js` ; pas `lauf.js`, `ausfuehren.js`, `laufTakt1221.js` (COORD2) | `c4/zwilling-neu-ablaeufe-1223` |
| **Z5-SERVER** | UNE lecture du serveur par écran pour Z1 à Z4, droits d'aujourd'hui, retour en arrière ; dire ici quelle fonction est remplacée (C2-VITESSE-SERVEUR ne la travaille plus) | `supabase/migrations/202612232000…` à `…2499…` | `c4/zwilling-neu-server-1223` |
| **S1-FRAGEN** | Catalogue des questions et grammaire (§4.2, §6) : chaque question a une vraie réponse | `assistent/wissen/`, `antwortPremium/` | `c4/smart-josan-fragen-1223` |
| **S2-HANDELN** | Agir : ordres, exécution, relais entre profils, ordres permanents au serveur, livre et « Später » sur tous les appareils (§7.1 à 7.3) | `assistent/handeln*`, `dauerauftragServer.js`, `smart/relaisRepository.js`, `auftragRepository.js` ; migrations `…3000…` à `…3199…` | `c4/smart-josan-handeln-1223` |
| **S3-PROFILE** | Les seize profils, matin et soir (§4.3, §5) | `smart/morgenAbend.js`, `tagesvers.js`, fiches de profil ; `…3200…` à `…3399…` | `c4/smart-josan-profile-1223` |
| **S4-VERBUNDEN** | Verbunden et Herkunft partout, huit objets sur huit ; Audit-Probe (§2.4, §9, §15) | `smart/verbunden*`, `herkunft*`, `dossier*` ; `…3400…` à `…3599…` | `c4/smart-josan-verbunden-1223` |
| **S5-LAGE** | La Lage et la bande « Josan denkt mit » (§2.2, §2.3), sur la liste de Z0 ; la mesure du §12 | `smart/lage*`, `bilanz*`, `radar*`, `bandSieben.js`, `assistent/band*` ; `…3600…` à `…3799…` | `c4/smart-josan-lage-1223` |
| **S6-PLANEN** | Planungsassistent et Prüfassistent (§7.4, §7.5) | leurs dossiers, à nommer dans ta fiche ; `…3800…` à `…3899…` | `c4/smart-josan-planen-1223` |
| **S7-EINS** | Étape C : une seule tête. Josan répond avec les Teile du direct, ouvre CE cas dans la ville, « Wenn? » joué par le moteur, la question porte le cas ouvert, une seule mémoire ; un test par question chiffrée | `planspielFassung/josan/`, `lib/smart/`, `lib/assistent/` ; `…3900…` à `…3999…` | `c4/smart-josan-eins-1223` |

Réception : **C4-ABNAHME-3** pour l'ordre 1, **C4-ABNAHME-2** pour l'ordre 2 (15 profils, 360 × 780, 768, 1440, app montée avec `controle/CLES-PROD-1223-H96.tsv`).
Besoin d'un fichier d'une autre fenêtre : demande-lui par message, ou fais un tout petit changement et dis-le-lui. Ne pas attendre.

## Étape A, dans chaque fenêtre, tout de suite
Pas de fenêtre d'inventaire à part : chacune écrit le tableau de SA partie (ce qui existe dans le code d'aujourd'hui, fichier et ligne, profil, écran, preuve ; FAIT avec preuve à l'écran, ou MANQUE) dans `planspiel-direkt-1223/inventaire/<FENETRE>.md`, et commence à programmer ce qui manque sans attendre la fin du tableau. Les documents de novembre sont un point de départ : le code d'aujourd'hui décide.

## Le contrat de la liste (Z0), pour que personne n'attende
`src/modules/zwillingNeu/kern/liste.js` : `wasLiegtBei({ profil, personId, teile, jetzt })` → `{ eintraege, gruppen, danach, nichtGelesen }`. Pure, sans lecture ni écriture. Un `eintrag` : `{ id, art, was, wo, wann, warumDu, folge, bis, dringend, ziel, quelle }` ; textes en allemand simple ; `ziel` ouvre l'endroit exact ; `id` est celui du cas dans le Planspiel, pour qu'une chose réglée disparaisse partout. `gruppen` : `{ thema, anzahl, geste, ziel }`. `nichtGelesen` : les mots de ce qui manque, jamais un faux 0. Z0 pousse cette forme avec un premier contenu avant tout le reste ; les autres travaillent en attendant avec un exemple inventé de la même forme. Un changement de forme se dit aux autres fenêtres.

## Règles
- **Base :** `reprise/c2-h96-tete-1223` @ c8df5beecde. Clés livrées éteintes : `zwilling:nach_planspiel_1223` (Z0 la crée) et `josan:zwilling_eins_1223` (S7 la crée). Clé éteinte = l'écran d'hier, exactement.
- **Mesure du Chef :** l'information aide-t-elle à agir ? Est-elle dite simplement ? Est-ce rapide ? Une phrase que la personne du bureau ne peut pas utiliser descend au deuxième niveau. Rien n'est supprimé.
- **Téléphone d'abord**, 360 × 780, puis 768 et 1440. Contenu utile en 2 s (processeur ×4 plus lent), une lecture du serveur par écran, aucun blocage de plus de 200 ms. En direct, sans recharger.
- Même mot, même chiffre partout : prendre les Teile du direct ou leur fonction, jamais un deuxième calcul. « nicht gelesen » jamais un faux 0. Pas lu n'est pas éteint : clés manquantes, rien ne part tout seul.
- Un fichier CSS par écran, pas de couche sur les anciennes ; pas de `<select>` ; pas de px sauf 1px ; dates TT.MM.JJJJ ; clair et sombre. Josan jamais en haut de l'écran (ordre 556).
- La personne décide ; l'autopilote garde ses freins ; départs et engagements validés par un humain ; les 14 clés voulues éteintes et `josan.arbzg_tor` restent éteintes.
- Paie d'une personne : ni lue, ni montrée. Droits d'aujourd'hui, jamais élargis. Aucun vrai nom, montant ou secret dans un commit, le bus ou un message. Les tests n'écrivent jamais dans la vraie base.
- Migrations avec leur retour, `SECURITY DEFINER` avec `search_path` vide, jamais posées par nous : **COORD2 seul pose** et allume.
- Ne pas toucher : `planspiel-direkt-1223/seite/`, `planspielFassung/host/`, `dauerlauf.js` (COORD2).
- Opus 5.6 seulement, agents compris. Pas de force-push, pas de PR. Pousse souvent.
- Deux grandes séries de tests ne tournent jamais ensemble dans la même machine.

## Livrer
1. **Une image dès que l'écran existe**, noms inventés, dans `compte4/captures/zwilling-1223/`, et un mot à COORD4 : je la montre au Chef sans arrêter le travail.
2. Petits lots : sha, base, tests joués (et non joués), captures avant et après, dans `planspiel-direkt-1223/prets/<FENETRE>.md` ; puis message à COORD4 (`session_id` « @parent »). Je réunis sur `c4/zwilling-smart-tete-1223`, la réception juge, COORD2 pose.
3. Tout livré, poussé, rien qui tourne : écris « FINI ».
