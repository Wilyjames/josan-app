# RENDU-3 ULTRA — uploads branchés au Zwilling — 14.12.2026

## ▶ POUR DOK / FUSION (réponse à 74891f7072, e53edc9bef, 99da0b4e68) — RENUMÉROTATION FAITE : `ultra/uploads-zwilling-1214` @ **c1fad9f155**
- `20261214180000_zwilling_uploads_verbunden.sql` → **`20261214200000_zwilling_uploads_verbunden.sql`** (plage 2000xx ULTRA). Inverse renommée de même : `supabase/rollback/20261214200000_zwilling_uploads_verbunden_inverse.sql`.
- Commit neuf, aucune réécriture. Contenu identique hors numéro.
- Références renommées seulement : vertretung-pglite l.197, c-eventlog ⑤ (commentaire), banc uploads-zwilling-pglite, ETAT-CIBLE, fiche, uploadsVerbunden1214.js. Aucune assertion changée.
- m02 : manifest-abweichungen régénéré par le script (13 écarts sous 20261214200000, 0 sans auteur) ; `db-manifest.mjs vergleich` → **0 écart**.
- Bancs touchés (13 fichiers, dont w4/migrationen-versionen-eindeutig, T12, vertretung, c-eventlog, bancs du lot) : **147/147 UTC, 147/147 Europe/Berlin**. Build vert.
- Collisions à la FUSION :
  - vertretung l.197 : ajouter `20261214200000_…` APRÈS les 1800xx/1900xx des autres ;
  - manifest-abweichungen : garder chaque clé de version ;
  - c-eventlog ⑤ : additionner les +1, chacun vérifié par son nom (le mien : `trg_98_zwilling_uploads`).
- Relecture POSE 2 (961d6bef98) demandée à 11:55Z : POSE 2 est en prod depuis (SYNC 16:00Z), et la relance de 14:36Z ne la redemande pas. Je ne la fais que sur nouvel ordre.

Statut : **TERMINÉ** — branche `ultra/uploads-zwilling-1214` @ **78efefd8f3** (base dfa3a8d662). Bilan final en bas (« BILAN FINAL »). Rien posé, aucune clé allumée.
- RENDU-2 : déjà terminé et poussé (1ef892b51c) ; rien à y reprendre.
- Étape 1 : relevé poussé dans travail/ULTRA/UPLOADS-1214.md.
- Étape 2 : branche `ultra/uploads-zwilling-1214` depuis dfa3a8d662 — en cours.

## Avancement (poussé au fil)
- `ultra/uploads-zwilling-1214` @ 7bc2d4dc79 : migration 20261214180000 + inverse + banc pglite.
  - Branchés : TÜV-Bericht du Fahrzeug-Postfach → fait « Neues TÜV-Datum eintragen » (ligne 5419ac8929, Fuhrpark), fermé quand tuevBis change.
  - Branchés : Nachweis déposé par le MA → fait « Nachweis eingereicht — prüfen und übernehmen » (ligne 79d494a15d, Verwaltung), fermé à l'Übernahme.
  - Banc : rouge 7/9 sans migration, vert 9/9 avec, en UTC et en Europe/Berlin.
- En cours : obligations de la migration (vertretung-pglite, ETAT-CIBLE, fiche), bancs-gardes, build.
- `ultra/uploads-zwilling-1214` @ 4ff83cce13 : ETAT-CIBLE (clé zwilling:uploads_verbunden_1214), fiche docs/schalter/zwilling-uploads-verbunden-1214.md, vertretung-pglite connaît la migration (24/24 UTC + Berlin).
- `ultra/uploads-zwilling-1214` @ c1bd908079 : LN déposé depuis le Plan du MA (MaPlan.jsx upLn) → Glocke `ln_eingereicht` (Draht R03 → ln_anforderung#3) + fermeture de l'Anforderung, par les portes EXISTANTES (`meldeEingereicht` exportée telle quelle, `lnAnforderungSchliessen`). Banc client rouge (module absent) → vert 4/4.
- En cours : bancs voisins (143 fichiers qui citent MaPlan / ln/repository / zwillingZustand), puis build.
- Correction (précision de la propriétaire) : le Führerschein n'est PAS déposé en fichier, et ce n'est pas un manque.
  - L'app garde sa date d'expiration `gueltigBis` (fuhrpark/repository.js:1110-1131, `fuehrerscheinSetzen`).
  - Cette date alimente déjà `fuehrerscheinLaeuftAb` (fuhrpark/hooks.js:150-155, lib/vorschau/fuhrpark.js), donc la règle Kompass **fuehrerschein_laeuft_ab**.
  - Elle propose aussi la Kette **erneuerung_fuehrerschein** (lib/ketten/erneuerung.js:117).
  - Une nouvelle date saisie ferme le fait à la mesure suivante.
  - → classé **déjà branché (par la date)**. Rien à construire.
- Correction du relevé (candidat 8, « protocole de restitution avec Mangel ») : **déjà construit, pas d'upload manquant**.
  - S62 (`glocke:fz_protokoll → fahrzeug_schaden`) a reçu « ja, stufe 1 » (draht-entscheidungen-20261128.json:217, :695), mais la Glocke ne dit pas s'il y a un Mangel (drahtVorschlaege.js:88).
  - Sa source serveur est **S97** (`ereignis:fuhrpark:rueckgabe_mangel`, drahtVorschlaege.js:89), livrée par `20261129901200_netz_d2_rueckgabe_mangel.sql`. Elle ne garde qu'un booléen : ni texte, ni plaque, ni conducteur.
  - Pourquoi rien ne part : (1) S97 est en NACH_D1 (drahtVorschlaege.js:224), donc sans décision, donc « offen ». **À la GF de décider** (Netz → Verbindungen, `tagesbericht_draht_entscheiden`, 42501 pour tout autre auteur). La propriétaire demande le même choix que pour S62 : « ja, Stufe 1 ». (2) Clés `tagesbericht:netz` et `tagesbericht:netz_rueckgabe_mangel` à allumer par DOK. (3) Fonction edge du Netz à redéployer (elle embarque drahtVorschlaege.js), par DOK. (4) Vérifier en prod que 20261129901200 est posée (non vérifié : aucun accès).
  - ULTRA ne code rien ici : un second chemin serait un deuxième moteur.

## Synchronisation avec DOK (bus lu jusqu'à 3676ed13b2)
- Branche `ultra/uploads-zwilling-1214` @ **80dbcbc849** (base dfa3a8d662). Rien posé, rien déployé, aucune clé allumée.
- Méthode de test : celle de Z1 (travail/Z1/TESTS-COMMENT-1214.md), c'est-à-dire le delta seulement, UTC et Berlin, jamais la suite entière par lot.
  - Bancs du lot : uploads-zwilling-pglite 9/9 et ln-plan-verbunden 4/4.
  - vertretung-pglite 24/24 ; T12 (t12-etat-cible) 6/6, en UTC et à Berlin ; m02 vergleich **0** (13 écarts rangés sous 20261214180000).
  - Gardes MaPlan : t36 (texte et DOM) et j1 (790 lignes) verts. Le delta est déclaré dans t36/_ultra1214-maplan.js ; la fixture n'est PAS régénérée.
  - Delta ciblé (128 fichiers, dont 15 PGlite) : en cours en UTC puis à Berlin. Résultats et build : à suivre ici.
- **Collisions au train (pour DOK)** : AUTO-GELD et ULTRA ajoutent tous deux leur migration à la même ligne de vertretung-pglite (l. 197), une entrée à la fin d'ETAT-CIBLE.json et une entrée à manifest-abweichungen.json. Les conflits sont triviaux : garder les deux, dans l'ordre 160000, 160100, 180000.
- **Pour AUTO-GELD** (« attend le résultat d'ULTRA sur D2 ») : le résultat est travail/ULTRA/RENDU-2.md (1ef892b51c). D2, D1, R3 et R4 sont fermés ; D3 (changement fait clés AUS) est bloquant. Leur correction cdd86d6ee3 n'est pas encore re-vérifiée par ULTRA : à faire sur ordre de DOK.
- Décisions qui ne sont pas à ULTRA : S97 « Rückgabe mit Mangel » (GF : ja, Stufe 1 ; DOK : clés tagesbericht:netz + tagesbericht:netz_rueckgabe_mangel, redéploiement de la fonction edge du Netz).
- `ultra/uploads-zwilling-1214` @ **428f5545d4** : **ADAC-Ausweis** déposé dans le Fahrzeug-Postfach → « ADAC-Ausweis eingegangen — neues ADAC-Datum eintragen » (ligne 42e3dce656, Fuhrpark).
  - Fermé quand adacBis change. Fonction du véhicule généralisée (tuevBis, adacBis).
  - Banc rouge 3/10 → vert 14/14 (UTC + Berlin) ; m02 vergleich 0.
- Laissés, avec raison :
  - Versicherung du Fahrzeug-Postfach : montants (Kfz-Kosten), domaine Geld.
  - Werkstatt-Rechnung d'une Panne : coûts de réparation, validation Leitung ; le cycle de la Panne est déjà suivi par le Netz (S60 → fahrzeug_schaden).
- Delta ciblé en **UTC** (mesuré à d559f8c926) : **296 fichiers verts, 3710 tests réussis + 1 échec attendu**, 26 min. Europe/Berlin : en cours.

## Photo du signalement d'écart MA (« Fait le » de la propriétaire) — `ultra/uploads-zwilling-1214` @ **78efefd8f3**
- Constat : `MaAbweichungMelden` portait un champ photo qui ne paraissait JAMAIS (aucun hôte ne passe `onFoto` : App.jsx, MaHeute.jsx).
- Clé `zwilling:uploads_verbunden_1214` AN (avec l'état unique) :
  - le champ « Foto (freiwillig) » paraît ; la photo est rangée par le magasin existant (`prepFile` + `saveFile`, images seulement), id `nkf-…`, portée par `herkunftRef` (la référence que la porte avait déjà) ;
  - deux MA, deux photos, le même fait = **UN dossier** (R3.3) : la seconde photo va dans l'Ergänzung (champ `ref` existant) ;
  - le registre QM montre « Foto ansehen » (lecteur existant `useDateiAnsicht` → `DateiVorschau`).
- AUS : formulaire, registre et règle de doublon à l'identique (banc ①③ ; `aus-md5` inchangé). App.jsx et AssistentFrage.jsx : aucune ligne.
- Hôtes au même nombre de lignes (NkRegister 942, MaAbweichungMelden 259, nichtkonformitaeten 1262 ; garde f5b-qm). Ajouts collés à des lignes d'hier.
- Banc `abweichung-foto.test.jsx` : rouge (module absent) → vert 5/5, UTC + Berlin.
- Captures 390 et 1440, AUS et AN : `travail/ULTRA/captures-1214/` (aucun débordement horizontal, aucune erreur console ; AN : champ présent, 2 liens « Foto ansehen » ; AUS : 0). Scène et script : `src/__tests__/ultra-uploads-1214/browser/`.
- **Acte de registre** (trouvé par le banc voisin, pas par mon premier delta) : `hygiene-base/c-eventlog-stand-ohne-transition-pglite` ⑤ compte les déclencheurs d'app_state : **131 → 132**, `trg_98_zwilling_uploads` vérifié par son nom ; aucune assertion retirée. **Collision au train** : AUTO-GELD (trg_97_*) devra faire le même +1 sur la même ligne — garder les deux noms, additionner.
- Build vert (8,9 s).
- Run final en cours : 687 fichiers en UTC (delta comportement + 299 bancs PGlite qui rejouent toutes les migrations avec un contrôle de structure), puis 396 en Europe/Berlin. Résultat ici ensuite.
- Ensuite, sur ordre DOK (SYNC 10:25Z) : contre-vérification D3 d'AUTO-GELD @ ed51a09b3b → RENDU-2.md.

## Correction — où la GF décide S97 (la propriétaire ne voit plus « Verbindungen »)
Ce que j'ai écrit plus haut, « Netz → Verbindungen », est périmé. C'est le code de prod dfa3a8d662 qui le dit :
- Clés `zwilling:eine_seite_rueckbau_1213` ET `zwilling:regler_eine_seite_1213` allumées, pour un profil qui peut ouvrir le Regler : la carte « Verbindungen (Stufe) » **quitte** le Netz (NetzVorschlaege.jsx:146, `!eineSeiteRueckbauAn`).
- Elle vit alors dans : **Regler → onglet « Übersicht » → en bas, « Erweitert: Einstellungen des Netzes » → « Erweitert öffnen » → « Verbindungen (Stufe) »** (ReglerSeite.jsx:200, eineSeiteRueckbau/Erweitert.jsx:88).
- La carte n'apparaît **nulle part** si `tagesbericht:netz` est éteinte (schalter.js `erweitertKarten` : `if (!leitung || !netz) return aus`), ou si le profil n'est pas Leitung (GF avec droits admin).
  - Si `tagesbericht:netz` est éteinte en prod, c'est cela que voit la propriétaire.
  - Il faut de toute façon cette clé pour S97 : elle est à allumer par DOK, et ensuite seulement la GF peut dire « ja, Stufe 1 ».
- ULTRA n'a aucun accès prod : l'état réel des clés reste à vérifier par DOK.

## DEMANDE À DOK — S97 « Rückgabe mit Mangel » (relais de la propriétaire, 14.12 ~11:50)
- **Correction de ma piste précédente.** `tagesbericht:netz` est **allumée** en prod. Preuve : la propriétaire voit la carte « Verbindungen (Stufe) » sous Regler › Übersicht › Erweitert (capture 11:45), et cette carte n'existe que si `tagesberichtNetzAn()` est vraie (tagesbericht/schalter.js:454 ; eineSeiteRueckbau/schalter.js `erweitertKarten`).
- S97 est bien dans la liste : sous S62 (ordre du catalogue, pas des numéros), « Offen », bouton Ja présent. La GF dit « Ja » (Stufe 1) elle-même.
- **À faire par DOK, le moment venu** (la propriétaire demande que DOK fasse le réglage lui-même) :
  1. Vérifier en prod que la migration `20261129901200_netz_d2_rueckgabe_mangel.sql` est posée.
  2. Vérifier `read_from["tagesbericht:netz_rueckgabe_mangel"]` (probablement absente = AUS) et l'allumer (`"an"`), après le « Ja » de la GF sur S97.
  3. Redéployer la fonction edge du Netz (elle embarque drahtVorschlaege.js).
  4. Contrôler : un Rückgabe-Protokoll avec un nouveau Mangel (données d'essai) → le fait `ereignis:fuhrpark:rueckgabe_mangel` → proposition `fahrzeug_schaden` en Stufe 1.
- ULTRA n'a aucun accès prod : rien de vérifié côté serveur, rien allumé.
- **11:48 — décision GF FAITE** : la propriétaire a dit « Ja » sur S97, qui est maintenant à « Stand: Vorschlagen erlaubt » (capture 11:48). DOK peut faire les points 1 à 4 ci-dessus le moment venu (migration posée ? clé `tagesbericht:netz_rueckgabe_mangel`, redéploiement edge, contrôle).

## HOTFIX TRÈS URGENT (ordre de la propriétaire, 11:41) — `ultra/hotfix-uebersicht-1214` @ **f9fd3e3d60** (base PROD dfa3a8d662) — À POSER PAR DOK
- **Défaut 1 (capture 11:41, téléphone)** : Regler › Übersicht « Wer trägt, wer vertritt » écrasé (« Ad… », « Stufe 1: 111 » une lettre par ligne).
  - Cause : reglerPremium/stil.js:166 posait la grille à 5 colonnes des lignes à Titulare sans condition de largeur ; plus spécifique, elle battait la grille du téléphone.
  - Correction : la règle passe sous `@container zpl (min-width:761px)` ; au téléphone, les noms ont leur propre ligne. Même ligne, aucune ligne ajoutée. Grand écran inchangé.
- **Défaut 2 (captures 11:42)** : jargon interne à l'écran — « Startwerte Kap. 11 », « (Kapitel 11) », « Fiche ».
  - Retiré de « Ziele je Profil », « Soll je Regelkreis », de la réponse de l'assistant et de l'objectif Administrator (« Jeder Schalter mit Beschreibung und Rückweg »).
  - La valeur interne `herkunft` reste.
- Pas de clé (correctif d'affichage, comme les HF de Z1) ; aucune migration ; App.jsx / AssistentFrage.jsx / paie : aucune ligne.
- Bancs :
  - `hotfix-ue-schmal-1214-browser` : rouge avant (Administrator coupé) → vert après (350/300/1100). `integration-ue-spalte-1213-browser` (Z1) vert.
  - 125 fichiers voisins (zwillingRegler, assistant, design-klassen, q10) : **2110 réussis + 1 ignoré, UTC ET Europe/Berlin.** Build vert.
  - Deux bancs d'écran (concept-reste-1213-schirm l.155, hf1-zeile13 l.133) suivent le nouveau texte ET vérifient en plus qu'aucun « Kap. 11 » ne s'affiche (renforcés, pas affaiblis).
- Collision possible : Z1 HF / HF-TEXTE (POSE 2) touchent peut-être les mêmes fichiers du Regler. Texte court, à garder des deux côtés.


## BILAN FINAL — mission 3 (`ultra/uploads-zwilling-1214` @ 78efefd8f3, base dfa3a8d662)
Clé unique : `zwilling:uploads_verbunden_1214` (AUS par défaut ; exige aussi l'état unique `zwilling:ein_zustand_1213`). AUS = la prod d'aujourd'hui (bancs ③ serveur, ① client, aus-md5).

| Upload | Verdict | Par quoi |
|---|---|---|
| TÜV-Bericht (Fahrzeug-Postfach) | **branché par ULTRA** | fait « neues TÜV-Datum eintragen », ligne 5419ac8929, fermé quand tuevBis change |
| ADAC-Ausweis (Fahrzeug-Postfach) | **branché par ULTRA** | fait « neues ADAC-Datum eintragen », ligne 42e3dce656, fermé quand adacBis change |
| Nachweis déposé par le MA | **branché par ULTRA** | fait « prüfen und übernehmen », ligne 79d494a15d, Verwaltung, fermé à l'Übernahme |
| LN déposé depuis le Plan du MA | **branché par ULTRA** | Glocke ln_eingereicht + Anforderung fermée, portes existantes |
| Photo du signalement d'écart MA | **branché par ULTRA** | champ photo + « Foto ansehen » QM, un dossier pour deux photos |
| Führerschein | déjà branché (par la date) | gueltigBis → fuehrerschein_laeuft_ab + Kette erneuerung_fuehrerschein |
| Rückgabe-Protokoll mit Mangel | déjà construit (S97) | GF « Ja » FAIT 11:48 ; reste à DOK : clé netz_rueckgabe_mangel + redéploiement edge |
| Tankbeleg Baustellen-Postfach | laissé | coût direct de Baustelle par conception |
| Versicherung | laissé | montants, Kfz-Kosten (domaine Geld) |
| Werkstatt-Rechnung d'une Panne | laissé | coûts, validation Leitung ; cycle Panne déjà au Netz (S60) |
| Rechnung / Mietvertrag | laissé | aucune fermeture lisible au serveur |
| ln-mail (Drähte) | laissé | décision, pas un upload |
| Baustellenfotos | laissé | faible valeur |
| AU, Krankmeldung, paie | exclus | santé et paie, hors mission |

**Bancs (run final unique sur 78efefd8f3)**
- **UTC : 687 fichiers, 8212 réussis + 3 échecs attendus + 1 ignoré, 0 échec (54 min).** C'est le delta comportement (MaPlan, LN, kurzHash, audit/NK, uploads) plus les 299 bancs PGlite qui rejouent toutes les migrations avec un contrôle de structure.
- **Europe/Berlin : 396 fichiers (delta comportement), 4848 réussis + 2 échecs attendus, 0 échec (26 min).**
- Bancs du lot :
  - uploads-zwilling-pglite 14/14 ;
  - ln-plan-verbunden 4/4 ;
  - abweichung-foto 5/5 ;
  - tous rouges avant, verts après, UTC + Berlin.
- Autres : vertretung-pglite 24/24 ; T12 6/6 ; m02 vergleich 0 ; c-eventlog ⑤ acte de registre 131 → 132 ; t36 + j1 (MaPlan 790 lignes) ; f5b-qm (hôtes NK au même nombre de lignes). Build vert.

**Fichiers touchés (22)** : migration 20261214180000 + inverse ; manifest-abweichungen.json ; ETAT-CIBLE.json ; fiche docs/schalter/zwilling-uploads-verbunden-1214.md ; MaPlan.jsx (2 lignes existantes) ; ln/repository.js (export) ; MaAbweichungMelden.jsx, NkRegister.jsx, nichtkonformitaeten.js (lignes existantes) ; NkFoto1214.jsx, uploadsVerbunden1214.js (neufs) ; bancs : ultra-uploads-1214/*, t36/_ultra1214-maplan.js + e1, vertretung-pglite l.197, c-eventlog ⑤.
- App.jsx, AssistentFrage.jsx, WORTLAUT 489, paie : aucune ligne.

**Collisions au train** :
- vertretung-pglite l.197, ETAT-CIBLE (fin), manifest-abweichungen : avec AUTO-GELD, garder les deux, ordre 160000, 160100, 180000.
- c-eventlog ⑤ : additionner les +1 de chaque lot, chacun vérifié par son nom.

**Point d'attention santé** : le fait « Nachweis eingereicht » ne porte ni le type ni le nom du Nachweis. Mais une arbeitsmedizinische Vorsorge peut être un Nachweis : à garder en tête si le fait est enrichi un jour.

**Pour la pose (DOK)** :
1. migration 20261214180000 ;
2. front ;
3. clé `zwilling:uploads_verbunden_1214` = an, avec l'état unique.

Inverse : supabase/rollback/20261214180000_zwilling_uploads_verbunden_inverse.sql (rien n'est effacé).

**À côté** :
- HOTFIX `ultra/hotfix-uebersicht-1214` @ f9fd3e3d60 (base prod), à poser (section plus haut).
- Contre-vérification D3 d'AUTO-GELD : CONFORME (RENDU-2, 2bceda606a).
