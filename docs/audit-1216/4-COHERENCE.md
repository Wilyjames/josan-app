# AUDIT 4 — Cohérence du jumeau numérique : ce qui n'est pas à sa place (16.12.2026)

Base : `reprise/planspiel-prod-1215` (prod + Planspiel de la nuit). Audit en **lecture seule** : aucun fichier de `src/` modifié, aucune clé basculée, aucune lecture/écriture en staging ou en prod, aucun fichier de paie lu.
Hors zone : les Abläufe et les signaux eux-mêmes (autres auditeurs).

## 0. Comment l'état des clés a été établi

- Liste des clés lues par le code : `src/modules/zwillingRegler/messung/schalterManifest.json` (1043 clés, 982 avec fiche) + recherche directe dans `src/`.
- État en prod : la carte de prod relevée le 15.12 à 01:45Z, gardée dans le dépôt (`src/__tests__/zahlen-1215/karte-prod-1215.json`, 1482 clés), plus la consigne de REPRISE : **toutes les `hotfix:*_1215` sont AN sauf `hotfix:entlasten_1215`**.
- Résultat pour le jumeau (clés `zwilling:*`, `concept:*`, `hotfix:*`, `netz:*`, `tagesbericht:*` lues par le code) :
  - **185 clés AN** dans la carte, **aucune** à « aus » ;
  - absentes de la carte (donc AUS au 15.12) : les 27 clés `hotfix:*_1215` (AN depuis, sauf `entlasten`), `concept:planspiel_1215`, `netz:qe_saisie_1202` (geste unique, voulu), `tagesbericht:datenschutz` et quelques clés de rangement local (`zwilling:sim_absicht`, `zwilling:netz_reiter`… : ce sont des tiroirs `sessionStorage`, pas des clés).
- Conséquence directe : **dans le jumeau, la branche « AUS = l'écran d'hier » de chaque clé 1201→1214 est du code mort en prod.** Plusieurs constats des auditeurs ont été recalés sur cet état (indiqué « recalé »).

Légende : gravité **B** = bloquant, **G** = gênant, **C** = cosmétique · effort **S / M / L**.

---

## 1. Fonctions en double

### 1.1 La « Kette der Stunde » est calculée par trois moteurs — G · L
- **Ce que voit l'utilisateur** : la même semaine donne des heures « Beauftragt », des Glieder mesurés et une « Lücke » différents entre le Leitstand (Lage) et Regler › Ziele / Kette.
- **Cause** :
  - moteur 1, base Wochenplan : `zwillingRegler/stundenKette.js:197-232` (`wocheMessen`) ;
  - moteur 2, « Wahrheit », base Soll du contrat : `zwillingRegler/kettePremium/wahrheit.js:415-433` (`ketteBerechnen`), utilisé par `reglerPremium/ZielePremium.jsx:59`, `components/StundenKette.jsx:115` et `ketteReste1214/KetteResteKarte.jsx:98` ;
  - moteur 3, base enveloppe LV au prorata : `zwillingRegler/leitstand/kette.js:97-200` (`ketteVoll`), utilisé par `leitstand/Leitstand.jsx:136` et `leitstandPremium/modell.js:23`.
- **Recalé** : `zwilling:regler_premium_1213` est AN. L'ancien onglet `etape7/KettenZiele.jsx:24-27`, qui appelait le moteur 1 sans la vérité, n'est donc plus montré. Il reste du code mort.
- **Correction** : une seule fonction de mesure (`ketteVoll` avec `wahr`) ; les deux autres deviennent des vues. Retirer `KettenZiele` et `wocheMessen` s'ils n'ont plus d'appelant vivant.

### 1.2 Sur la même Lage, deux cartes mesurent la chaîne sans la « vérité » — G · S
- **Ce que voit l'utilisateur** : le Leitstand et ses deux cartes repliées « Übung mit der Vorwoche » et « Die langsamen Takte » montrent des Glieder 4/5 différents pour la même semaine.
- **Cause** : le Leitstand passe `wahr: daten.wahr` (`leitstand/Leitstand.jsx:136`). En revanche, `q5t7/TempoKarte.jsx:69` et `uebung/vorwocheUebung.js:92` appellent `ketteVoll` **sans** `wahr`. Ils reviennent ainsi à la lecture que le correctif « Wahrheit » a déclarée fausse (`leitstand/kette.js:105-109`). Les deux cartes sont montées dans le Leitstand (`Leitstand.jsx:343`).
- **Correction** : passer `wahr` (et `historie`) aux deux appels, ou passer par un helper unique `ketteDesLeitstands(daten, fenster)`.

### 1.3 Deux « Lücke » pour le même Leitstand — G · S
- **Ce que voit l'utilisateur** : la tuile « Lücke » du Leitstand premium affiche la somme des pertes arrondies. « Mein Regelkreis » et « Die langsamen Takte » affichent la Lücke brute. L'écart va de quelques dixièmes d'heure à plusieurs heures.
- **Cause** : seul `leitstandPremium/modell.js:23` applique `verlustAngleichen` (`src/lib/hotfixChiffresLage1215.js:38-50`, clé `hotfix:chiffres_lage_1215`).
- **Correction** : faire l'ajustement dans `ketteVoll` lui-même. Il n'y aura plus qu'une Lücke.

### 1.4 La Frist d'une étape s'écrit par deux chemins, dans deux tables — **B** · M
- **Ce que voit l'utilisateur** : la Geschäftsführung peut régler « Schritt N → x Werktage » à deux endroits :
  - (a) dans Cockpit › Expertenansicht › « Einstellung testen » ;
  - (b) dans Regler › Ziele › détail d'un Ablauf.

  Si un réglage (b) existe, un réglage fait ensuite par (a) ne change pas la Frist affichée par le Regler. La décision est masquée sans un mot. Les deux aperçus n'ont pas non plus les mêmes « zu spät ».
- **Cause** :
  - (a) `tagesbericht/components/NetzRegelTest.jsx:37` → `netz_reglage_anwenden`, qui écrit `tagesbericht_ablaeufe.schritte[].frist_werktage` (`supabase/migrations/20261204100010_netz_reglage_schutz_2.sql:66-75`) ;
  - (b) `zwillingRegler/reglerPremium/ZielDetailPremium.jsx:59,64` → `zwilling_frist_setzen`, qui écrit dans la table `zwilling_frist` (`supabase/migrations/20261213730400_q6_weitere_uebernehmen.sql:26-28`) ;
  - `zwilling_frist_wert` donne la priorité à `zwilling_frist` (`supabase/migrations/20261213090000_zwilling_regler.sql:140-165`).
- **Correction** : une seule source de vérité. Soit (a) retire la ligne `zwilling_frist` du même élément, soit (a) renvoie vers (b). Au minimum, les deux écrans affichent la Frist qui vaut et son origine.

### 1.5 « Jemand fällt aus » : deux calculs — G · S
- **Ce que voit l'utilisateur** : pour la même absence, le Cockpit montre les étapes bloquées (sans titulaire ni Vertretung). Le Regler › Szenarien et la bande « Was wäre wenn? » ne les montrent pas, et comptent donc moins d'étapes touchées.
- **Cause** : `tagesbericht/components/NetzCockpit.jsx:595` → `ausfallKomplett` (`tagesbericht/wasWaereKomplett.js:449`, clé `zwilling:was_waere_komplett_1204` AN). Mais `zwillingRegler/leitstand/simulator.js:15,150-152` et `etape5/WasWaerePanel.jsx:171` appellent toujours `ausfallSzenario` (`tagesbericht/wasWaere.js:99`).
- **Correction** : `simulator.js` et `WasWaerePanel` appellent `ausfallKomplett`, et `ausfallSzenario` est retiré.

### 1.6 « Vertretung » : trois écrans écrivent la même chose, un quatrième utilise le mot pour autre chose — G · M
- **Ce que voit l'utilisateur** : la Vertretung d'un profil se règle à quatre endroits :
  - Mein digitaler Zwilling › Verteilung ;
  - Regler › Einstellen ;
  - Regler › Übersicht ;
  - un Szenario accepté.

  Dans Digitaler Zwilling › Vertretung, le même mot désigne la Vertretung d'une **personne** par fonction.
- **Cause** :
  - la même RPC `zwilling_vertretung_setzen` (`zwillingRegler/laden.js:122-123`) est appelée depuis `components/VerteilungRegler.jsx:148,166`, `q6/Einstellen.jsx:55` et `eineSeite/eineSeite.js:12` ;
  - l'autre notion vient de `tagesbericht/components/Vertretungsplan.jsx`.
- **Correction** : un seul écran d'édition (Regler › Übersicht) ; les autres sont en lecture avec un lien. Renommer les deux notions en « Profil-Vertretung » et « Vertretung je Funktion ».

### 1.7 App Mitarbeiter : deux « Mein digitaler Zwilling » qui se contredisent — G · S
- **Ce que voit l'utilisateur** : sur Heute, une carte dit « Dir ist keine Funktion zugeordnet… werden im Büro geführt ». Au même moment, le menu de l'avatar propose « Mein digitaler Zwilling — Alles, was dich betrifft », avec ses fils, ses gestes et ses blocages. Les deux clés sont AN en prod.
- **Cause** : `maHeute/components/MeinZwillingPlatz.jsx:27-31` (`zwilling:mein_zwilling_ma_1205`, monté dans `ma-design/MaHeute.jsx:502`) et `zwillingMa/schalter.js:28` (`zwilling:ma_erweitert_1208` + `ma:mein_zwilling_sichtbar_1214`, entrée dans `ma-design/MaKopfTor.jsx:146`).
- **Correction** : ne plus monter `MeinZwillingPlatz` quand `maErweitertAn()`.

### 1.8 « Mein Zwilling » : quatre rendus et une copie dans la Lage — C · M (recalé)
- **Ce que voit l'utilisateur** : en prod, le rendu Fokus (`zwilling:mein_fokus_1208` AN). Les trois autres (`premium/MeinZwillingD1.jsx`, `MeinZwillingPremium.jsx`, la base) ne sont jamais montrés. Le même contenu est aussi recopié dans le pli « Mein Zwilling » de la Lage.
- **Cause** : la cascade de `tagesbericht/components/MeinZwilling.jsx:152-158`, la copie de `raccord7/ZwillingAccueil.jsx:107` (montée par `smart/components/Lage.jsx:436`), et l'enveloppe double de `tagesbericht/index.js:19` (`mitPlanspiel(mitGemeinsamerListe(...))`).
- **Correction** : garder Fokus et retirer les trois autres. Dans la Lage, mettre un résumé avec « Öffnen ».

### 1.9 Deux fichiers `LeitstandPremium.jsx`, deux fichiers `lesbarHf1215.js` — C · S/M
- **Ce que voit l'utilisateur** : rien, mais personne ne sait lequel est vivant.
- **Cause** :
  - `leitstand/Leitstand.jsx:341` choisit `leitstandPremium/LeitstandPremium.jsx`, et `zwilling:leitstand_premium_1213` est AN. Le second, `premium/LeitstandPremium.jsx`, n'est montré que si cette clé est AUS (`Leitstand.jsx:151`, `zwilling:premium_ueberall_1213`) : c'est du **code mort en prod** ;
  - `tagesbericht/lesbarHf1215.js` et `zwillingRegler/leitstandPremium/lesbarHf1215.js` portent le même nom pour des contenus sans rapport.
- **Correction** : supprimer `premium/LeitstandPremium.jsx` et renommer les deux `lesbarHf1215`.

### 1.10 Des moteurs de texte en double : « h → Std. » corrigé deux fois après coup — G · M
- **Ce que voit l'utilisateur** : en général « Std. », parce que la réécriture tourne. Mais tout texte que la réécriture n'atteint pas garde « h » : le Planspiel est dessiné en 3D, les exports et les champs de saisie ne sont pas réécrits.
- **Cause** :
  - `src/lib/hotfixTexte1214.js:4-12` le dit lui-même : « L'unité "h" n'a PAS de formateur commun… écrite en dur dans ~80 fichiers ». Un `MutationObserver` réécrit donc le DOM après l'affichage (`modules/gemeinsam/hfTexte1214.js:3,86-91`), sous la clé `hotfix:texte_1214` AN. Le même passage change aussi « im Regler » en « in der Zwilling-Steuerung » ;
  - une seconde regex fait le même travail : `src/lib/hotfixChiffresEinsatz1215.js:163-165` ;
  - le texte source reste faux, par exemple `zwillingRegler/verhalten/planZwilling.js:179` (12 « h » dans ce fichier) et `verhalten/periodeZwilling.js:74` (« h geleistet, … Std. noch geplant »).
- **Correction** : un formateur commun (`STD` / `einheitText()` de `zwillingRegler/premium/zahlen.js:7`) appliqué aux sources. Retirer ensuite les deux réécritures.

### 1.11 Code mort jamais monté — C · S
- `tagesbericht/components/KommAutopilotKarte.jsx` n'est importé que par ses bancs.
- `tagesbericht/verteilungDienst.js` n'a plus d'écran depuis le retrait de sa carte (`NetzCockpit.jsx:45`).
- Les fonctions de remplacement de `planspiel1215/host/leser.js:20-26` (`lesen*Faktisch`) ne servent plus depuis la fusion de O1–O4.
- Le repli « 8 h par cas » (`zwillingRegler/etape4/profilRegelkreis.js:96-112`, `leitstand/ziele.js:188-191`) est inactif, parce que `fix:stundenkette_wahrheit_1213` est AN. Mais la valeur fausse reste le **défaut** si la clé saute. Il faut l'inverser : sans heures portées par le fait, afficher « Std. unbekannt ».
- **Correction** : supprimer ce code ; pour le repli « 8 h », inverser le défaut.

Vérifiés, **pas** des doublons :
- `lageHf1214`, `chiffresLage1215` et `digzwLage` ;
- `wasWaereKomplett` et le Was-wäre du Planspiel ;
- `rejeuReglage` et `zwillingRechner/rejeu*`, qui sont des couches d'un même calcul ;
- Kennzahlen et CockpitMetier.

---

## 2. Les clés

### 2.1 ~185 clés AN dont la branche AUS est morte : un empilement illisible — G · L
- **Ce que voit l'utilisateur** : rien directement. Mais chaque écran du jumeau est une cascade « si clé X alors rendu X sinon (si clé Y…) l'écran d'hier ».
  - Exemple : `leitstand/Leitstand.jsx:340-350`, sept clés sur une seule ligne de 1 500 caractères (`leitstand_premium_1213`, `concept:planspiel_1215`, `vorwoche_uebung_1213`, `q5_t7_1213`, `q6_konzept_1213`, `q1_konzept_1213`, `hotfix:leitstand_schnell_1214`, `n3:q2_reste_1213`).
  - 163 lignes de plus de 400 caractères dans les modules du jumeau (record : `tagesbericht/components/NetzCockpit.jsx:514`, 1 443 caractères).
- **Familles AN superposées pour la même fonction** (toutes AN en prod) :
  - « Was wäre wenn » : `zwilling:was_waere_1203` → `was_waere_komplett_1204` → `was_waere_ueberall_1213`, + le Planspiel ;
  - Verteilung : `zwilling:verteilung_1204`, `netz:verteilung_1204`, `netz:profil_verteilung_1207`, `zwilling:katalog_verteilung_1213`, `zwilling:eine_verteilung_1213`, `zwilling:verteilung_sofort_1213` ;
  - Katalog : `zwilling:katalog_1204`, `zwilling:katalog_ueberall_1213`, `zwilling:schliessen_katalog_1213` ;
  - Leitstand : `zwilling:leitstand_1201`, `leitstand_voll_1213`, `leitstand_premium_1213`, `premium_ueberall_1213`, `leitstand_reste_1214`, `concept:kette_im_leitstand_1214`, `concept:leitstand_kette_reste_1214`, `hotfix:leitstand_schnell_1214`, puis `hotfix:chiffres_lage_1215` et `hotfix:lesbar_1215` ;
  - Regler : `zwilling:regler_1213`, `regler_premium_1213`, `regler_eine_seite_1213`, `eine_seite_rueckbau_1213`, `hotfix:chiffres_regler_1215`, `hotfix:regler_messung_1215`.
- **Correction (CONSOLIDER, sans rien éteindre)** : par famille, figer le chemin AN comme seul chemin, supprimer le rendu AUS et ses bancs « à l'octet », puis retirer la clé de la carte une fois le code livré. Commencer par les familles Leitstand et Mein Zwilling, où vit le code mort cité en 1.8 et 1.9.

### 2.2 Hotfix sur hotfix sur concept : la correction d'un chiffre dépend de 3 à 4 clés — G · M
- **Ce que voit l'utilisateur** : un texte ou un chiffre juste seulement si toute la pile est allumée.
- **Exemples** :
  - l'unité « Std. » est corrigée par `hotfix:texte_1214` (le DOM), `hotfix:chiffres_lage_1215` (L2), `hotfix:chiffres_einsatz_1215` (③ et ⑦), `hotfix:chiffres_regler_1215` et `hotfix:hebel_beleg_1215`, dans 5 fichiers `src/lib/hotfix*.js` ;
  - `hotfix:rest_1215` dépend de `hotfix:lesbar_1215` (fiche `docs/schalter/hotfix-rest-1215.md`), qui dépend lui-même du Leitstand premium ;
  - ces 27 modules `src/lib/hotfix*1215.js` font 2 632 lignes et touchent chacun 7 à 15 fichiers (lesbar 11, chiffres_lage 15, chiffres_zwilling 11).
- **Correction** : les 1215 sont AN en prod. Il faut **fondre** chaque hotfix dans sa source (le formateur, le modèle), puis retirer la clé. Un hotfix ne doit pas vivre plus d'un train.

### 2.3 Clés AUS dont le code est fini

| Clé | État | Ce qu'elle fait | Proposition |
|---|---|---|---|
| `concept:planspiel_1215` | AUS par défaut (fiche `docs/schalter/concept-planspiel-1215.md:3`) ; état réel à lire sur /bus | l'onglet « Planspiel » de Mein Zwilling + les « Ausnahmen » du Leitstand (`Leitstand.jsx:341`) | **allumer seulement après** les corrections 3.1 et 6.1 (le Planspiel montre aujourd'hui des noms de fichiers et 57 réglages non programmés) |
| `hotfix:entlasten_1215` | AUS (seule 1215 éteinte) | replier les blocs du Wochenplan et de la Lage (`einsatzsteuerung/components/DispoFalten.jsx:26,51`, `Leitstand.jsx:342`) | **allumer** : elle répond à la demande « l'app est surchargée » ; aucun calcul ni écriture |
| `tagesbericht:datenschutz` | AUS | la mention Art. 13 dans Mein Tagesbericht | hors jumeau ; ordre de la fiche (`datenschutz_angaben` d'abord) |
| `netz:qe_saisie_1202` | AUS (geste unique, voulu) | bouton « Q-E anlegen » | **retirer** clé et bouton si Q-E est déjà saisi |

### 2.4 Clés mortes ou mal documentées — C · S
- **`zwilling:material_klassement_1213`** : sa fiche (`docs/schalter/zwilling-material-klassement-1213.md:6`) dit qu'elle commande le classement du radar Material. Le code lit en réalité `zwilling:q3_konzept_1213` (`src/modules/material/vorschlagEffekt.js:3,20`, « l'ancienne material_klassement_1213 n'allume plus rien »). La fiche ment : il faut **la retirer** ou la réécrire.
- **Clés AN sans fiche** (manifeste `ohneFiche`) qui touchent le jumeau : `hotfix:anzeige_1214`, `netz:eskalation_katalog_1213`, `autopilot:terrain_1214`, `zwilling:lohn_pruefung_1213`. Il faut **écrire la fiche** ou consolider. Pour la dernière, ce point ne concerne que la documentation, pas le contenu de la paie.
- **Fiches sans Rückweg** (manifeste `ohneRueckweg`) : `tagesbericht:stand_letzte_7_tage_1201`, `tagesbericht:stand_monat_erster_1201`.
- **Tiroirs locaux nommés comme des clés** : `zwilling:sim_absicht`, `zwilling:netz_reiter`, `zwilling:projekt_vorlage` et `zwilling:q1_regelschleife` (`sessionStorage`/`localStorage`, `zwillingRegler/q6/weitere.js:16-17`, `q6/simAbsicht.js:10`). Le même préfixe « zwilling: » que les vraies clés trompe tout inventaire. **Renommer** en `v2:…`.
- **`zwilling:sim_absicht`** est déclaré deux fois (`q6/simAbsicht.js:10` et `ablaeufeNeu/schalter.js:22`).

### 2.5 Clés qui se contredisent — G · S
- **`zwilling:alt_rueckbau_1213`** (AN) annonce « Seul le catalogue décide qui reçoit quoi ». Pourtant l'ancien chemin existe toujours dans le code, et `zwilling:eine_verteilung_1213` (AN) répare un écart entre le serveur et le navigateur que le retrait aurait dû faire disparaître. Il faut **consolider** : retirer l'ancien chemin et la clé.
- **`zwilling:premium_ueberall_1213` contre `zwilling:leitstand_premium_1213`** (les deux AN) : la première promet le premium « partout ». La seconde la court-circuite dans le Leitstand (`Leitstand.jsx:151` contre `:341`), sans message. Voir 1.9.
- **`tagesbericht:modul`** est la condition cachée du menu « Regler » (`tagesbericht/schalter.js:332,354`), que la fiche de `zwilling:regler_1213` ne mentionne pas. Les deux clés sont AN, donc rien n'est visible aujourd'hui, mais éteindre le Tagesbericht ferait disparaître le Regler. Il faut **sortir** le Regler de cette garde.
- **Instantané figé de la carte des clés dans le Planspiel** : `planspiel1215/host/planspiel.gen.js:17` embarque « carte des clés lue en production… stand 15.12.2026, 16:37 UTC » (215 clés). L'hôte relit pourtant la carte vivante (`host/quellen.js:49`). Deux vérités qui divergeront au premier basculement. Il faut ne garder que la lecture vivante.

---

## 3. Le texte

### 3.1 Le Planspiel montre des noms de fichiers, de clés et des notes de développement — **B** · M
- **Ce que voit l'utilisateur** :
  - « Im Code: q1Konzept.js#sollLuecken · kettePremium/wahrheit.js#ketteWahrRechnen » ;
  - « Konzept sagt: programmiert » ;
  - « Datei: src/modules/… » ;
  - « Schalter: zwilling:regler_1213 » ;
  - « Mautschranke », « hinter einem Schlüssel », « ohne Tür », « Draht S25 ».
- **Cause** : `planspiel1215/host/planspiel.gen.js` :
  - `:929` et `:1015` (« Im Code » / « Konzept sagt », 21 faits) ;
  - `:935` (« Schalter ») ;
  - `:2443`, `:2479-2484`, `:3687` (« Datei ») ;
  - côté lecteurs : `planspiel1215/lesen/fiche.js:316`, `lesen/geschichten.js:351` et `lesen/wasWaere.js:111-243` (champs `quelle` = noms de RPC et de fichiers).

  Ces textes sont dessinés sur des panneaux 3D : la réécriture DOM (1.10) ne les atteint pas.
- **Correction** : dans la source de la maquette, réserver ces faits au profil master ou les retirer. Étendre `lesen/hilfe/ficheSaeubern.js` pour rejeter `\.jsx?\b`, `#\w+` et `\w+:\w+_\d{4}`. **Prérequis** : le générateur `scripts/planspiel-1215/app-bauen.mjs` et la maquette **ne sont pas sur cette branche** (seuls `app-pruefen.mjs`, `fiche-auszug.cjs` et `tel-premium-stil.mjs` y sont). Il faut les rapatrier depuis `reprise/planspiel-maquette-1215`.

### 3.2 Vouvoiement (« Sie / Ihr ») dans une interface qui tutoie — G · S
- **Ce que voit l'utilisateur** :
  - « Prüfen Sie den Unterschied, dann „Übernehmen“ » ;
  - « Hier entscheiden Sie… » ;
  - « …in Ihrem Teil des Netzes » ;
  - « Die Kette, bevor Sie Ja sagen ».
- **Cause** :
  - `tagesbericht/components/NetzSteuerung.jsx:144,198` ;
  - `NetzVerbindungen.jsx:138,156` ;
  - `NetzVorschlaege.jsx:140` ;
  - `NetzLeitstand.jsx:89` ;
  - `tagesbericht/netzLeitstand.js:20` ;
  - `tagesbericht/netzLeitung.js:25` ;
  - `ketten/wortlaut.js:174`.

  Une ambiguïté en plus : `components/VerteilungRegler.jsx:517` « Ihre Aufgaben bleiben beim Profil » (= « ses », mais se lit « vos »).
- **Correction** : passer au « du » (environ 10 chaînes).

### 3.3 « h », « WT », « T » au lieu de « Std. », « Werktage », « Tage » — G · S
- **Ce que voit l'utilisateur** : en prod, la réécriture DOM (1.10) remplace « h » par « Std. » à l'écran. Restent visibles :
  - « WT » et « T » (`reglerPremium/VergleichPremium.jsx:137,149`) ;
  - tout « h » dessiné sur une image ou un canvas, ou envoyé dans un export.
- **Cause (source)** :
  - `zwillingRegler/verhalten/planZwilling.js:179,208,296-332` ;
  - `verhalten/periodeZwilling.js:74` ;
  - `eineSeite/SollZiele.jsx:17` ;
  - `etape5/WasWaerePanel.jsx:107` ;
  - `q1Konzept/RegelSchleife.jsx:32` ;
  - `premium/RegelkreisPremium.jsx:24-25`.
- **Correction** : écrire « Std. », « Werktage » et « Tage » dans la source, avec le formateur commun (voir 1.10).

### 3.4 Un même concept nommé de plusieurs façons — G · L

| Concept | Noms en circulation (exemples) |
|---|---|
| valeur cible | « Soll » (≈214 chaînes, `eineSeite/SollZiele.jsx:109`) / « Ziel » (≈142, `SollZiele.jsx:116`). Les deux dans une même phrase : `SollZiele.jsx:122` |
| maillon de la chaîne des heures | « Glied » (`leitstand/ReglerF2b.jsx:134`) / « Schritt » (`premium/kachelHf1214.jsx:17`) / « Bahnhof » (`planspiel1215/lesen/fiche.js:264`). « Schritt » désigne aussi l'étape d'un Ablauf |
| temps d'attente | « Totzeit » (`conceptReste/KetteReste.jsx:182`, `q6/Beobachter.jsx:43`) / « Wartezeit » (`leitstandPremium/lageHf1214.js:95-133`) |
| écran de réglage | « Regler » (`tagesbericht/schalter.js:102`) / « Regler & Simulation » (`etape7/ReglerSeite.jsx:29`) / « Zwilling-Steuerung » (`src/lib/navOrdnungPremium1214.js:31`) / « Steuerung des Netzes » (`NetzSteuerung.jsx:302`) / « Netz-Cockpit » (`eineSeiteRueckbau/schalter.js:53`) |
| vue de pilotage | « Leitstand » (heures) / « Leitstand des Netzes » (Abläufe, `NetzLeitstand.jsx:54`) / « Leitstand » Kraftstoff / « Cockpit » / « Team-Cockpit » |
| chaîne | « Kette der Stunde » / « Kette » (Ersatzkette, `ketten/wortlaut.js:182`) / « Eskalationskette » / « Ablauf » |
| le jumeau | « Mein Zwilling » / « Mein digitaler Zwilling » / « Digitaler Zwilling » ; qui propose : « das Netz » / « der Motor » / « der Zwilling » |
| essai sans effet | « Probe » / « Übung » / « Simulation » / « Szenario » / « nachgespielt » / « Was wäre wenn? » / « Planspiel » |

- **Correction** : un glossaire court, posé en constantes partagées :
  - Ziel ;
  - Schritt (heures) contre Ablauf-Schritt ;
  - Wartezeit ;
  - Zwilling-Steuerung ;
  - Leitstand / Cockpit ;
  - « Durchspielen » ;
  - « der Zwilling » ;
  - titres en « Mein… » et phrases en « du ».

  Le plus rapide : rendre permanentes et sans clé les tables qui existent déjà (`lageHf1214.js`, `kachelHf1214.jsx`, `navOrdnungPremium1214.js`), puis les étendre.

### 3.5 Mots de développeur et de pipeline visibles — G · S/M
- **« Verteilung v2 »** : `tagesbericht/components/NetzLeitstand.jsx:74`, `MeineSchritteV2.jsx:22`, `planspiel1215/lesen/ablaeufe.js:193-194`. Il faut retirer « v2 ».
- **Écran du master** :
  - « Schalter hotfix:…: keine Fiche », « Fiche ohne Rückweg » (`zwillingRegler/leitstand/quellenF2b.js:79`, `messung/laden.js:69-70`) ;
  - un code d'erreur brut, « (PGRST…) » (`quellenF2b.js:72`).

  Il faut écrire « Einstellung ohne Beschreibung », sans clé ni code dans la phrase.
- **Exception brute** : `tagesbericht/components/MeinZwilling.jsx:77,146` affiche `e.message` (« TypeError: Failed to fetch »). Il faut passer par `klartextBreit`. **Recalé** : la clé `netz:audit_fix_1208` est AN, ce texte ne s'affiche plus en prod. C'est du code mort à retirer.
- **« nicht gelesen » (≈181), « nicht geladen » (49), « nicht übergeben »** à côté de « nicht gemessen » (≈187). Exemple : « Ob „Mein Regelkreis“, „Mein Zwilling“ und das Cockpit montiert sind, wurde nicht übergeben. » (`planspiel1215/lesen/laeuft.js:317`). Il faut deux formules seulement, « Noch keine Daten » et « nicht gemessen », dans une constante partagée.

### 3.6 Anglais, français et jargon — C/G · S/M
- **Guillemets français « »** : `tagesbericht/wasWaere.js:211,255`, `wasWaereKomplett.js:279,348`, `zwillingRegler/premium/BilanzPremium.jsx:42`. Il faut „…“.
- **Anglicismes et gallicismes** :
  - « Radar » (`premium/R36Premium.jsx:102-107`) ;
  - « Audit-Probe » (`ketten/wortlaut.js:58`) ;
  - « LV-Tracker » (`kettePremium/wahrheit.js:159`) ;
  - « Datencenter » (`verhalten/AlarmZwilling.jsx:63`) ;
  - « Konstat » (`reglerPremium/modell.js:26`).
- **Jargon** :
  - « Grundgesamtheit », « Median · Mittel · Schlechtester », « keine Tür im System » (`kennzahlenSchirm/KennzahlenSchirm.jsx:32,33,47`) ;
  - « Die Tür hat den Vorgang nicht angenommen. » (`ketten/steuerung.js:52`).
- **Phrases trop longues** :
  - 33 mots : `verhalten/appZwilling.js:314` ;
  - 27 mots : `leitstand/ReglerF2b.jsx:135`.
- **Titre cassé** : « Das Netz lernt, Was wäre, wenn? und weitere Werkzeuge · anzeigen » (`tagesbericht/components/NetzCockpit.jsx:711`). Il faut « Weitere Werkzeuge anzeigen ».

---

## 4. La navigation

### 4.1 Le Leitstand, cœur du jumeau, n'est pas dans le menu du Zwilling — G · M
- **Ce que voit l'utilisateur** : le groupe de menu « Zwilling » (Digitaler Zwilling, Mein digitaler Zwilling, Regler) ne mène pas au Leitstand. Celui-ci n'existe qu'en tête de la Lage (groupe SMART), pour chefin et master.
- **Cause** : `smart/components/Lage.jsx:432` est le seul point de montage ; le menu est construit dans `tagesbericht/schalter.js:353-378`.
- **Correction** : ajouter une entrée « Leitstand » au groupe Zwilling. La Lage garde un résumé et un lien.

### 4.2 « Was wäre, wenn? » et « Einstellung testen » : 3 clics, un pli, puis du défilement — G · S
- **Cause** : menu Digitaler Zwilling → onglet Abläufe (`TagesberichteTeam.jsx:165,469`) → « Expertenansicht » (`AblaufVerwaltung.jsx:349-352`, `NetzCockpit.jsx:187`). Les cartes `:494`, `:498` et `:499` sont gardées par `!expertenZu`.
- **Correction** : sortir « Was wäre, wenn? » du pli, ou faire de la bande « Was wäre wenn? » (`etape5/ZwillingModulBand.jsx:161`) l'entrée unique vers Regler › Szenarien.

### 4.3 Le même Regler sous trois noms et deux formes (page et voile) — C · S
- **Cause** :
  - l'entrée de menu « Regler » (`tagesbericht/schalter.js:102`), renommée « Zwilling-Steuerung » par `navOrdnungPremium1214.js:31` ;
  - le titre de la page, « Regler & Simulation » (`etape7/ReglerSeite.jsx:29`) ;
  - la carte dans Mein Zwilling qui ouvre le **même** écran en voile plein écran (`ReglerSeite.jsx:140-150`) au lieu de naviguer.
- **Correction** : un seul nom. La carte devient un lien vers la vue pour qui a l'entrée de menu.

### 4.4 Doublons de menu et d'accès vers « Mein Zwilling » — C · S
- **Ce que voit l'utilisateur** : « Mein Zwilling » se trouve à trois endroits pour le bureau :
  - par le menu ;
  - dans le pli de la Lage ;
  - dans le Planspiel, en onglet.

  Pour le Mitarbeiter, voir 1.7.
- **Correction** : un seul écran ; partout ailleurs, un résumé et un lien.

Aucune impasse sans retour relevée dans ce passage (le voile du Regler se ferme ; les vues passent par `go()`) ; à confirmer par un parcours réel.

---

## 5. Hors de l'app mais montré comme si l'app le faisait

| # | Gravité · effort | Ce que voit l'utilisateur | Ce que l'app fait vraiment | Cause | Correction |
|---|---|---|---|---|---|
| 5.1 | G · S | Leitstand › « Problem mit einer Schicht » › **« Kunde informieren »** | ouvre Projekte, où rien ne prévient le client. L'ancre du catalogue (`6671fab705`) est « An Auftraggeber:in melden », une réponse **interne** | `zwillingRegler/leitstand/ausnahmen.js:20`, `q1Konzept/aktoren.js:12` ; repris dans `planspiel.gen.js:740` | « Kundeninformation vorbereiten (Aufgabe) », relié à `8aa3402575`, ou retirer |
| 5.2 | G · S | Material : « Rückgaben am Baustellenende **ausgelöst** » | rien n'est déclenché, l'app liste les retours dus. La migration le dit : « le signal Baustelle beendet reste à l'écran seul » (`supabase/migrations/20261130110000_l2_fristen_glocken_server.sql:27-28`) | `verhalten/materialZwilling.js:88,90`, `etape5/modulKarte.js:65-66`, `verhalten/register.js:27-28` | « …angezeigt, überfällige zuerst » |
| 5.3 | C · S | Fuhrpark : « ein Schaden… **ordnet die Fahrten neu** » | les trajets ressortent ouverts, avec un véhicule libre **proposé** | `etape5/modulKarte.js:54`, `verhalten/fuhrparkZwilling.js:122` | « …Fahrten offen gemeldet, freies Fahrzeug vorgeschlagen » |
| 5.4 | G · S | Cockpit : « Alles, was Menschen, Geld oder eine **Unterschrift** betrifft, fragt dich vorher » | à la Stufe 3, la bande demande seule la signature manquante (Glocke + push, irrécupérable) | `tagesbericht/netzCockpit.js:87` contre `verhalten/bandHandlungLn.js:38-70`, et `verhalten/bandHandeln.js:48-53` (pas de « Unterschrift » dans `BAND_HANDELN_NIE_*`) | mettre `ln_unterschrift_fehlt` dans `BAND_HANDELN_NIE_REGEL` (clic obligatoire) ou corriger la promesse |
| 5.5 | C · S | « Check-in **per Telefon** » | c'est le statut « Ich bin vor Ort » de l'app MA | `verhalten/planIstAbgleich.js:139-140`, `PlanIstAbgleich.jsx:147`, `register.js:83` | « Check-in in der App („vor Ort“) » |
| 5.6 | C · S | Leitstand : « Projekt informieren », « Rückfrage stellen » | aucun geste derrière, ou seulement sur une autre chose (le chat d'une transaction) | `leitstand/ausnahmen.js:31,33`, `q1Konzept/aktoren.js:23,25` | relier à une vraie porte ou retirer |
| 5.7 | C · S | « Aufgabe übernehmen », avec comme preuve « Fakt: Delegieren » | la ligne citée fait l'inverse | `q1Konzept/aktoren.js:26` (`d2ce10573c`) | relier à la ligne « Übernehmen » |

Vérifiés honnêtes :
- Lexoffice (edge réelle, « läuft nie automatisch ») ;
- le rappel WhatsApp, qui ne fait que proposer un moment ;
- « Unterschrift anfordern », une vraie Glocke ;
- `tagesbericht/demo.js`, monté seulement en démo ;
- « Arbeitsunfall an die GF », une distribution serveur réelle.

---

## 6. Fonctions annoncées mais vides

| # | Gravité · effort | Ce que voit l'utilisateur | Cause | Correction |
|---|---|---|---|---|
| 6.1 | G · M | Planspiel › Einstellen : **57 réglages en pointillés**. Au clic : « Noch nicht programmiert: im Konzept vorgesehen, die App kennt diese Einstellung noch nicht. » Exemples : « Zeit-Schieber », « Planspiel B/C/D », « Gemeinsames Ja » | `planspiel1215/host/planspiel.gen.js:3994` (`ZS_STELL`, 57 × `prog:false`), `:15130` | filtrer `prog:false` à la génération : ne montrer que les réglages qui ont un geste dans `planspiel1215/gesten/index.js` |
| 6.2 | C · S/M | Planspiel : un suivi de chantier interne, « 15 Korrekturen: 6 korrigiert… in Arbeit », « Korrektur 7/10/13 » | `planspiel.gen.js:85-87`, `:2920` (texte daté du 15.12) | retirer |
| 6.3 | C · S | Regler › Selbstständigkeit : un bouton « 5 · **bald** » grisé sur chaque ligne | `etape7/ReglerSeite.jsx:455-458` (`[1,2,3,4,5]` sans condition) ; aussi `selbst/SelbstWahl.jsx:50`, `planspiel.gen.js:15134` | n'afficher le 5 que si la Stufe 5 est ouverte pour la ligne ; sinon s'arrêter à 4 |
| 6.4 | C · S | Dokumentation : la bande affiche « Nachweise und **Leitfäden** » avec une pastille « geplant » permanente, alors que l'app ne gère pas de Leitfäden | `etape5/modulKarte.js:79`, `verhalten/register.js:76,159-161` | retirer `dokumentation_leitfaeden` de la vue |
| 6.5 | C · S | Zwilling MA, vue Büro : « 2 nicht lesbar » à chaque ouverture, par construction. Côté MA : « Dokumente noch nicht geladen — „Heute“ öffnen » | `zwillingMa/quellen.js:237-246`, `ZwillingMaAnsicht.jsx:100,123` | Büro : ne pas compter ces deux domaines comme manquants. MA : lire les documents directement |
| 6.6 | C · S | carte « Kommunikation · Heute automatisch erledigt » annoncée (AUTO-KOMM 14.12) mais introuvable | `tagesbericht/components/KommAutopilotKarte.jsx`, jamais monté | la monter ou la retirer (voir 1.11) |

Rien trouvé : aucun `onClick` vide, `alert`, `console.log`, TODO ou FIXME visible dans les JSX du jumeau.

---

## TOP 10 pour la Chefin

1. **Une même Frist peut être réglée à deux endroits, et le deuxième réglage peut être ignoré sans prévenir.** Il faut un seul endroit pour régler la Frist d'une étape (1.4).
2. **Le Planspiel montre des noms de fichiers, de clés et des notes de développement.** Il faut les retirer avant d'allumer l'onglet pour tout le monde. L'outil qui le fabrique doit d'abord être rapatrié sur la bonne branche (3.1).
3. **Le Planspiel montre 57 réglages qui n'existent pas dans l'app.** C'est contraire à ta règle : ils doivent disparaître (6.1).
4. **Les heures de la chaîne sont calculées par trois moteurs.** Le Leitstand et le Regler peuvent donc donner des chiffres différents pour la même semaine. Il faut en garder un seul (1.1 à 1.3).
5. **Le jumeau dit que l'app fait des choses qu'elle ne fait pas** : « Kunde informieren », « Rückgaben ausgelöst », « Fahrten neu geordnet ». Il faut corriger ces mots (5.1 à 5.3).
6. **Le Cockpit promet « une signature te sera toujours demandée avant ».** Pourtant le jumeau envoie seul la demande de signature à la Stufe 3. Il faut changer soit la règle, soit la phrase (5.4).
7. **Presque toutes les clés du jumeau (environ 185) sont allumées depuis des jours.** Leur ancien écran « éteint » est resté dans le code. Il faut les fondre famille par famille pour que le comportement redevienne lisible (2.1, 2.2).
8. **La même chose porte plusieurs noms** : Soll ou Ziel, Regler ou Zwilling-Steuerung, Totzeit ou Wartezeit, Glied, Schritt ou Bahnhof. Il faut un petit glossaire et une seule façon de dire chaque chose (3.4).
9. **Quelques écrans vouvoient (« Prüfen Sie… ») et quelques textes gardent « h », « WT », « T ».** Ce sont dix petites corrections dans la source (3.2, 3.3).
10. **Il faut trois clics et un pli caché pour arriver au Leitstand et à « Was wäre, wenn? ».** Le Leitstand mérite sa propre entrée dans le menu Zwilling. « Was wäre, wenn? » doit sortir du pli « Expertenansicht » (4.1, 4.2).

Clé à allumer sans attendre : `hotfix:entlasten_1215`, qui replie les écrans surchargés. Clé à **ne pas** allumer avant les points 2 et 3 : `concept:planspiel_1215`.
