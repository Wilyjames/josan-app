# INVENTAIRE « ligne par ligne, domaine par domaine » — josan-app

Base lue : commit `7e9590f913` (train 27+28). Lecture seule, aucun code écrit, aucune suite lancée.
Ordre du propriétaire : « Tout doit être ligne par ligne, domaine par domaine. Il ne doit plus y avoir de collision dans le serveur. »
Complément : « N'y a-t-il pas de solution pour deux personnes qui modifient la même ligne au même moment ? L'application est-elle obligée de toujours donner ce message ? » → section 6.

Limites de ce relevé (dites franchement) :
- L'état RÉEL des interrupteurs (`app_config.read_from["schreib_zeile.<d>"]`) vit en production, pas dans le dépôt. Dernière trace écrite : `docs/deploy-uebergabe/DEPLOY-UEBERGABE-2026-11-01.md` l.8 (« schreib_zeile ist für 35 Domänen ein ») ; depuis, deux migrations en posent deux de plus (`20261103170000` l.152 `plan_week`, `20261103170100` l.64 `plan_index`). Pour les ~80 autres domaines inscrits, je ne peux pas dire s'ils sont EIN. **Un domaine inscrit mais AUS se comporte comme un bloc.**
- Les 1 343 fonctions serveur n'ont pas été auditées une à une ; la section 3 liste ce que j'ai vu, pas une preuve d'absence.
- Tailles : presque aucune n'est dans le code ; je cite celles que les documents donnent.

---

## 1. Le mécanisme actuel (15 lignes)

1. **Chemin bloc.** Une clé `app_state` = un gros JSON `value` + `version`. `sSet` (`src/lib/storage.js:788`) envoie la valeur entière avec la version lue ; `src/supabase.js:394-403` fait `update … where key = k and version = v`. 0 ligne touchée → `Kollision` (l.385-391), avec l'état du serveur accroché à l'erreur.
2. **Au conflit, côté serveur : refus**, jamais de fusion ni de dernier-écrit-gagne (sauf les deux trous de la section 3, B1/B2).
3. **Au conflit, côté client, trois cas.** (a) Geste passé par un `seriellesRepository` : relecture + rejeu de la mutation, jusqu'à 10 fois (`storage.js:1690-1702`, `KOLLISION_VERSUCHE=10`) — invisible pour la personne. (b) Geste d'un setter historique de `src/legacy/App.jsx` (`spiegelSchreiben`, l.1914-1941) : **le toast « Ein anderes Gerät war schneller — deine Änderung wurde NICHT gespeichert. Die Ansicht wird aktualisiert. »**, la saisie est à refaire. (c) Écriture en file hors ligne : fusion à trois voies au rejeu (`storage.js:2178-2200`, `zusammenfuehrenUndSenden` l.2369), avec la règle `meinsGewinnt` sur un même chemin.
4. **Chemin par lignes, le KERN** (`src/lib/schreibZeile.js`, RPC `kv_zeilen_setzen`, tables `kv_zeilen`, `kv_zeilen_domaenen`, `kv_zeilen_waechter`, `kv_zeilen_fremd` ; migrations `20261031161100` → `20261101565000`). Le client calcule, contre la valeur qu'il a lue, les seules entrées changées (`eintragAenderungenNachSpec`, `src/lib/kvEintraege.js:87-128`) et envoie pour chacune `{teil, id, alt, neu}`.
5. Le serveur verrouille la clé (`for update`), compare `alt` à l'entrée stockée, écrit la ligne dans `kv_zeilen` et **réécrit la copie `app_state` dans la même transaction** (les écrans et le temps réel lisent encore la copie).
6. **Deux lignes différentes : 0 collision.** **La même ligne : refus nommé** `{ok:false, grund:'konflikt', teil, id}` (`20261101565000` l.231-238) → `Kollision: … Eintrag X wurde inzwischen geändert, nichts wurde überschrieben` (`schreibZeile.js:124`). Rien n'est écrasé. Pas de fusion.
7. **Règles sur plusieurs lignes** (« un seul ouvert par… », numéros, sommes) : ligne-gardienne par zone (`*waechter`, `src/lib/umzug/zeileA.js`, `u8Domaenen.js`) ; deux gestes dans la même zone se refusent, nommés.
8. **Portes propres** (même idée, table métier) : plan (`plan_woche_schreiben`, grain = Kasten, empreinte par Kasten), cloche (`glocke_senden`, une ligne par destinataire), fiches salariés (`stammdaten_fiche_schreiben`, version par fiche), taux (`lohnsatz_schreiben`), documents (`dokument_setzen`, CAS par fiche), index (`d9_index_setzen`, `plan_index`), journal (`event_log`, insert seul).
9. **La bascule** : un interrupteur par domaine dans `app_config.read_from` — `schreib_zeile.<d> = "ein"` (écriture, défaut AUS), `lies_zeile.<d>` (lecture depuis les lignes), `<domaine> = kv|dual|tables` (portes propres), `kv_spiegel.<d>` (miroirs `kvs_*`, lecture). Lu par `src/data/backendFlag.js`, relu toutes les 5 minutes.
10. **Repli automatique vers le bloc** (`ZEILE_BLOB`) : interrupteur AUS, RPC absente, clé jamais lue par ce navigateur, plus de 200 changements, valeur reconstruite de zéro (restauration), partie « hors parties » de la spécification (`kvEintraege.js:98-102`), geste déclaré bloc.
11. **Ancien client pendant la transition** : s'il écrit le bloc, le déclencheur `trg_97_u1_kv_zeilen_blob` refait les lignes depuis le bloc et pose la marque `kv_zeilen_fremd` ; un geste à règle multi-lignes envoie la ligne de contrôle `*blob` et se refuse si quelqu'un est passé à côté de la porte (`docs/schalter/umzug-kern.md` §2 et §4).
12. **Matrices de droits** (`app_state_schreibmatrix`, `app_state_lesematrix`, `app_state_eigen_spec`, `kv_lese_quellen`, garde client `torWache`) : elles disent QUI écrit/lit quoi ; elles ne changent pas le grain de la collision.
13. **Le chemin « part du Mitarbeiter »** (`src/lib/kvEigen.js`, RPC `app_state_eigen_schreiben`, `20261029180600`) : un compte Mitarbeiter ne lit que sa part de ~48 clés et écrit par cette RPC. Le serveur fond sa part dans la valeur complète, **mais refuse si la version de la CLÉ ENTIÈRE a bougé** (`if p_version is not null and v_row.version is distinct from p_version then raise 'Kollision'`).
14. Et **la porte par lignes refuse les comptes Mitarbeiter** : côté client `passt: … && !alsTeilGelesen(key)` (`u8Domaenen.js:197`, `d5Zeilen.js`, `d7Zeilen.js:79`), côté serveur réponse `aus` pour une Teilsicht (KERN v2i).
15. **Conséquence centrale** : pour la Disposition, presque tout est déjà par lignes ; pour TOUS les Mitarbeiter, chaque écriture reste un compare-and-swap sur la clé entière — et chaque écriture par lignes de la Dispo monte la version de la clé, donc fait tomber le geste du Mitarbeiter en cours.

Document de méthode à suivre : `docs/schalter/umzug-kern.md` (runbook central), `docs/MUSTER-CAS-JE-EINTRAG.md` (motif), `docs/KONZEPT-TABELLEN-MIGRATION-2026-10-10.md` (les 4 décisions du propriétaire), runbooks par lot `docs/schalter/umzug-u5…u9.md`, `docs/schalter/zeile-lesen.md`.

---

## 2. Inventaire

### 2.0 Les chiffres

Environ 135 clés ou familles de clés. Classement (approximatif à ±3, voir les limites) :

| Classe | Nombre | Sens |
|---|---|---|
| LIGNES, table ou porte propre | 12 familles | une ligne par unité métier, pas de bloc d'écriture |
| LIGNES au KERN, toutes les parties | ≈ 85 clés | bloc seulement par repli (section 1, point 10) |
| LIGNES avec gardien unique | 7 clés | par lignes, mais une seule zone de garde = tout geste se refuse avec tout autre |
| MIXTE | 16 clés | des tiroirs ou des gestes restent en bloc |
| BLOC | 4 familles | pas inscrites |
| Transversal | ≈ 48 clés | bloc pour tout compte Mitarbeiter (section 1, points 13-15) |

### 2.1 Le transversal d'abord : la part du Mitarbeiter (RISQUE ÉLEVÉ)

Clés concernées (`EIGEN_SCHLUESSEL`, `src/lib/kvEigen.js:24-48`) : `state:ist`, `state:conf`, `state:conf2`, `state:verf`, `state:wa`, `state:anwesen`, `state:psaq`, `state:durchfuehrung`, `state:msgs`, `state:antraege`, `state:sonstige_antraege`, `state:fuelreq`, `state:tankbelegzuordnung`, `state:material`, `state:ln`, `state:lnklaerung`, `state:lnanfragen`, `state:sakrakanal`, `state:hinweise`, `state:unterkunft`, `state:fahrgemeinschaft`, `state:fahrgemeinschaften`, `state:fahrgemeinschaft_vorschlaege`, `state:fahrgemeinschaft_probleme`, `state:notation`, `state:qualis`, `state:notifstatus`, `state:chatindex`, `state:fileindex`, `state:anschlaege`, `state:anschlag_lesungen`, `state:nichtkonformitaeten`, `state:dokumentregister`, `state:dokumentregister_zeiger`, `state:dokumentationen`, `state:fuhrpark`, `state:verwaltung`, `state:personalakte`, `state:dispoprofiles`, `state:monatsabschluss`, `state:zeitbefunde`, `state:buerokonfig`, `state:bueroabschluss`, `app:stammdaten`, `plan:week:*`.

- Qui écrit : tous les Mitarbeiter, sur leur téléphone, aux mêmes heures (fin de poste : heures réelles, présence ; envoi du plan : confirmations).
- Ce qui se passe quand deux écritures se croisent : refus sur la version de la clé, même si chacun n'a touché que SA ligne. Par un repository : relecture de la part (`app_state_eigen_lesen`, coûteuse) et rejeu, jusqu'à 10 fois. Par un setter de `App.jsx` : le toast, saisie à refaire.
- Aggravant : chaque écriture par lignes de la Dispo monte la version de la clé ; et chaque écriture Mitarbeiter pose la marque `kv_zeilen_fremd`, qui fait refuser le geste suivant de la Dispo s'il porte `*blob` (gestes à gardien).
- Les plus graves pour le métier : `state:ist` (heures réelles → paie), `state:conf2`/`state:conf` (confirmation des postes → planification), `state:verf`, `state:antraege`/`state:sonstige_antraege` (congés, échanges, avances), `state:fuelreq` (argent).
- Exception déjà traitée : le retour de matériel du Mitarbeiter a sa propre RPC verrouillée (`material_rueckgabe_einreichen`, `20261031151000`-`151300`).

### 2.2 Paie et planification

| Clé | Écrivains (fichier:ligne) | Qui, combien | Stockage | Croisement aujourd'hui | Risque |
|---|---|---|---|---|---|
| `plan:week:<tag>` | `src/data/repositories/planung.js` (porte `plan_woche_schreiben_zeile`, l.535-563 ; `vormerkenWeek` l.1134) | Einsatzleitung, 2-4 planificateurs + tablette | LIGNES : `plan_wochen`, `plan_bloecke`, `schichten`, `schicht_zeilen` ; grain de concurrence = le Kasten | deux Kästen : 0 collision. Même Kasten : `kasten_geaendert` puis fusion à trois voies au prochain enregistrement (`src/lib/planMerge.js`, message planung.js:491). Reste bloc : dépôt à la mort de la page et restauration (umzug-u9.md « Offen ») | moyen (même Kasten, deux lignes différentes = refus) |
| `plan:index` | planung.js:199 ; porte `plan_index_setzen` (`d6Anmelden.js`) | planificateurs | LIGNES (`plan_kv_index`, un tag) | CAS par tag | faible |
| `plan:praesenz:<tag>` | planung.js:772, 1679 | planificateurs, battement 30 s | LIGNES KERN, une ligne par personne | propre ligne | nul |
| `state:ist` | `src/modules/zeitbefund/repository.js:471, 1124` ; `App.jsx:2058-2060` (setter) | Mitarbeiter (tous) + Lohn/Dispo | MIXTE : KERN objet (`ist_zeiten`), mais **toute NAISSANCE d'une entrée part en bloc** (`D6_POSITIONS_SCHLUESSEL`, `src/lib/umzug/d6Ziele.js:71`, `positionsGeste` l.75-83) ; et bloc pour tout compte MA | refus clé entière ; via `App.jsx` : le toast | **ÉLEVÉ** |
| `state:anwesen` | zeitbefund/repository.js:350, 418, 1201 | Teamleiter, Einsatzleiter, MA | MIXTE, comme `ist` (clé positionnelle) | idem | **ÉLEVÉ** |
| `state:conf2` | `src/modules/bestaetigung/repository.js:593, 1006` | tous les Mitarbeiter à l'envoi du plan + Dispo | MIXTE : KERN objet (`bestaetigung_kv_eintraege`), **nouvel indice de Kasten dans une entrée = bloc** (`D6_WERT_INDEX_SCHLUESSEL`, d6Ziele.js:110) ; bloc pour MA | refus, rejeu ×10 (repository) | **ÉLEVÉ** |
| `state:conf` | bestaetigung/repository.js:62 ; `App.jsx:1963` | idem (ancienne confirmation) | KERN objet ; valeurs simples : garde « ambigu 120 s » (umzug-kern.md §4-5) ; bloc pour MA | refus ; projection refaite en silence 3 fois (`App.jsx:1894-1912`) | ÉLEVÉ |
| `state:durchfuehrung` | `src/modules/durchfuehrung/repository.js:627` | Einsatzleiter, Teamleiter, MA | MIXTE (indice de Kasten dans la valeur) | refus, rejeu | moyen |
| `state:verf` | `App.jsx:2061` | Mitarbeiter (disponibilités) | KERN objet (`ma_verfuegbarkeit`) ; bloc pour MA | le toast | ÉLEVÉ |
| `state:psaq`, `state:hinweise`, `state:elkontrolle` | `App.jsx:2082`, `App.jsx:1509` + `lib/baustelleCascade.js:604`, `durchfuehrung/kontrolle.js:228` | MA / Dispo / Einsatzleiter | MIXTE (naissance = bloc, clé positionnelle) | refus | moyen |
| `state:warueck` | bestaetigung/repository.js:64 | Dispo | MIXTE : naissance = bloc (`neueEintraege`, d6Anmelden.js:52-56) | refus, rejeu | faible |
| `state:zeitbefunde` | zeitbefund/repository.js:1365 | Lohn, Einsatzleitung | MIXTE : retrait non annoncé = bloc | refus | faible |
| `state:wa`, `state:erinner`, `state:msgs` | `App.jsx:1964`, bestaetigung/repository.js:92, `App.jsx:1965` | Dispo (envoi du plan) ; MA pour `msgs` | KERN ; bloc pour MA | refus / toast | moyen |
| `state:antraege` | `App.jsx:1950` (seul écrivain), `abwesenheit/repository.js:311` | tous les MA (demandes) + Verwaltung (décisions) | KERN liste + gardien par personne ; bloc pour MA | le toast, état remis en arrière | **ÉLEVÉ** |
| `state:sonstige_antraege` | `src/modules/antraege/repository.js:1811` | tous les MA + Dispo | KERN (`antraege`, `checkins`) ; bloc pour MA | refus, rejeu ×10 | ÉLEVÉ |
| `state:lohnsaetze` | `src/lib/lohnsaetze.js:96, 523, 1153` | Lohn, GF (1-2) | LIGNES : `loehne` par personne ; `funktionsZusaetze`, `zuschlaege`, `vma` = UNE ligne chacun (forme `wert`) | même taux : refus (« un taux qui a bougé refuse le geste ») | faible |
| `state:lohnfreigabe`, `state:lohnabschluss`, `state:nachweis`, `state:lohnkosten`, `state:lohn` | `lohn/repository.js:154`, `LohnBereich.jsx:944`, `NachweisTab.jsx:145`, `statistik/lohnkosten.js:68`, `App.jsx:1966` | Lohn (1-2) | KERN, ligne = `maId|monat` / mois / période | même ligne : refus | faible |
| `state:lohnsonderfall` | `lohn/sonderfall.js:142`, `sonderfallNamen.js:96` | Lohn | MIXTE : le renommage en masse reste bloc (`d7BlobGeste`, d7Zeilen.js:65) | refus | faible |
| `state:lohnklaerung` | `lohn/klaerung.js:763` | Lohn + MA qui répond | KERN, **gardien unique** (numéro K-<mois>-NNN) | deux naissances se refusent | faible |
| `state:lohnkonfig` | `lohn/repository.js:1018, 1034`, `sammelfreigabe.js:22-322` | Lohn | KERN, gardien unique ; D7 note « immer heutiger Weg » (valeurs sans nœud objet, d7Zeilen.js:49) — **à vérifier** | refus | faible |
| `state:lohnkonditionen`, `state:lohnexporte`, `state:azkkorrektur` | `lohn/repository.js:426`, `dateien/lohnexport.js:409`, `lohn/azk.js:175` | Lohn | KERN + gardien par clé / export / personne | même zone : refus | faible |
| `state:azkeinstellungen` | `lohn/azkEinstellungen.js:183` | Lohn | **BLOC** (non inscrite ; `D7_BLOB`, d7Zeilen.js:48) | refus, rejeu | faible (1 écrivain) |
| `state:monatsabschluss`, `state:bueroabschluss`, `state:buerokonfig`, `state:buero` | `abschluss/repository.js:401`, `lohn/buero.js:74, 901` | Lohn, Büro | KERN ; Teilsicht (sans montants) = pas de porte, et pas d'écriture | refus | faible |
| `app:stammdaten` | `verwaltung/funktionenRepository.js:243`, `mitarbeiterAnlegen.js:91`, `App.jsx` (stammdatenSchreiben) | Verwaltung, GF, Admin, Teamleiter (2-5) | MIXTE : `mitarbeiter` par fiche, `baustellenAdr`/`rollen`/`schreibrechte`/`psa`/`austritte`/`nachweisSaetze` par clé ; **`kunden`, `funktionen`, `pausenregel`, `preis`, `imports`, `dokumentRegel`… = UNE ligne pour toute la liste** (`W(...)`, `src/lib/umzug/d5Zeilen.js:46-51`) | deux personnes sur deux clients : refus sur la ligne `kunden` | moyen |

### 2.3 Argent, matériel, flotte

| Clé | Écrivains | Qui | Stockage | Croisement | Risque |
|---|---|---|---|---|---|
| `state:fuelreq` | `kraftstoff/repository.js:2909`, `ln/managementRepository.js:1034` | tous les MA (demandes, tickets) + Kraftstoff/Lohn | **MIXTE, presque tout en bloc** : seules `chats` et `verbrauchRegeln` par lignes ; `anfragen`, `transaktionen`, `belege`, `bewegungen`, `konten`, `lohnabzuege`, `rueckzahlungen`, `belegverluste`, `doppelFreigaben`, `doppelVersuche` restent au CAS de la clé (`20261031190300`) | refus ; rejeu limité à 2 essais (storage.js:1691 « Kraftstoff : 2 ») | **ÉLEVÉ** |
| `state:tankbelegzuordnung`, `state:fuelwk` | `kraftstoff/repository.js:66-73`, `ln/managementRepository.js:39` | Kraftstoff, LN ; MA en part | KERN objet | même ligne : refus | moyen |
| `state:material` | `material/repository.js:2807, 2989, 3196`, `baustellenQr.js:86` | Materialverwaltung, Einsatzleiter, MA (retours) | **MIXTE** : par lignes `audit`, `vorschlagEntscheidungen`, `qrEinzelKategorien`, `geloeschteStammdaten` ; en bloc `inventar`, `bewegungen`, `rueckgaben`, `verbrauch`, `nichtErhalten`, `baustellenQr` (`20261031560200`) et **`miete`** (hors spécification ; `material/miete.js:15-22`, écriture `repository.js:3183`). Comme chaque geste ajoute aussi une ligne `audit`, tout geste sur un tiroir bloc part entier | refus, rejeu ×10 | **ÉLEVÉ** |
| `state:fuhrpark` | `fuhrpark/repository.js:1711` | Fuhrpark (1-2), MA en part | MIXTE : 9 parties par lignes, **`zuordnungen` en bloc** (`D5_BLOB`, d5Zeilen.js:58) | refus | moyen |
| `state:finanzen` | `App.jsx:1970` | GF, Statistiker | KERN, **gardien unique** « summen » sur `rechnungen`/`ausgaben`/`kostenmodell` | tout geste se refuse avec tout autre ; via App.jsx : le toast | moyen |
| `state:statistik` | `statistik/repository.js:970` | Statistiker | KERN, gardien unique | idem | faible |
| `state:rechnreg` | `App.jsx:1987` | Rechnung (1) | MIXTE : `stand` par ligne, **`rows` en bloc** (identifiant `nr` non inscrit, `U8_WARTET_AUF_ID`) | toast | faible |
| `state:rechnungzuordnung`, `state:erloeszuordnung` | `ln/rechnungRepository.js:382`, `ln/erloesSchichtRepository.js:64` | Rechnung, LN | KERN objet | même ligne : refus | faible |
| `state:unterkunft` + `_zuordnungen`, `_vertraege`, `_zahlungen`, `_entscheidungen`, `:elmarke` | `unterkunft/repository.js:877, 1408, 1616, 1864, 2247`, `elMarke.js:113` | Unterkunft, Einsatzleiter | KERN + gardiens par maison / personne / mois | même zone : refus nommé | faible |
| `state:unterkunft_regeln`, `state:unterkunft_entscheidung_regeln`, `state:fahrgemeinschaft_regeln` | `unterkunft/repository.js:1905, 2362`, `fahrgemeinschaft/repository.js:1547` | 1 administrateur | KERN, gardien unique (réglages) | refus | nul |

### 2.4 Communication, LN, documents

| Clé | Écrivains | Qui | Stockage | Croisement | Risque |
|---|---|---|---|---|---|
| `chat:konv:<id>` | `chat/repository.js:1522` | tout le monde | LIGNES : une clé par fil, une ligne par message, gardien `sendeSchluessel` | deux messages : 0 collision | faible |
| `state:chatindex`, `state:fileindex` | `chat/repository.js:248, 1496`, `lib/fileindex.js:30` ; + déclencheur `trg_97_chatindex_folgen` | tout le monde | LIGNES (porte d'index `d9_index_setzen`, une ligne par identifiant) ; bloc pour MA et pour la file hors ligne (« kein eigenes nachsenden », umzug-u9.md) | ajout idempotent | moyen |
| `state:notifv2` + table `notifications` | `notifications/repository.js:395` | tout émetteur | LIGNES : une ligne par destinataire (`glocke_senden`) ; copie KV au KERN | 0 collision sur la table | faible |
| `state:notifstatus` | `notifications/repository.js:392` | chacun son espace | KERN objet, une entrée par profil ; bloc pour MA | propre ligne | faible |
| `state:dispomsgs`, `state:brett`, `state:brettack`, `state:anschlaege`, `state:anschlag_lesungen`, `state:sakrakanal` | `dispoteam/nachrichtenRepository.js:255`, `App.jsx:2987`, `anschlaege/repository.js:520`, `ln/kanalRepository.js:164` | Dispo ; MA lecteurs (accusés) | KERN (+ gardien `clientRequestId`) | accusés de lecture MA : clé entière | moyen |
| `state:ln` | `ln/repository.js:412`, `ln/managementRepository.js:1278` | LN-Büro, Einsatzleiter, MA | KERN objet, ligne = Kasten ; bloc pour MA | même Kasten : refus | moyen |
| `state:ln_postfach`, `state:lnanfragen`, `state:lnklaerung` | `ln/postfachRepository.js:487`, `anfrageRepository.js:158`, `klaerung.js:173` | LN | KERN + gardiens (KW, Kasten, question) | même zone : refus | faible |
| `state:dokumente` | `lib/dokument/ablage.js:2246` | Verwaltung, Dispo, MA (signature) | LIGNES : fiche par fiche (`dokument_setzen`, CAS par fiche + chaîne de versions) | même fiche ou même chaîne : refus | faible |
| `file:*`, `foto:*`, `geo:*`, `geoadr:*`, `route:*` | `lib/files.js`, `dateien/repository.js` | tous | LIGNES par nature : une clé par entité | — | nul |
| `state:akten`, `state:dossiers`, `state:personalakte`, `state:qualis`, `state:verwaltung`, `state:dispoprofiles` | `lib/akte.js:52`, `smart/dossierRepository.js:297`, `verwaltung/repository.js:65, 331, 3593`, `lohn/bueroPersonal.js:85` | Verwaltung (1-3) | KERN (portes U2 / D5), règles serveur `trg_41_d5_regeln` ; `verwaltung` : 19 parties dont 3 en `wert` | même ligne : refus | faible |
| `state:eventlog*` + table `event_log` | `lib/verlauf.js`, `lib/verlaufTabelle.js` | tout geste | LIGNES (insert seul, `docs/schalter/verlauf-nur-insert.md`) ; compteurs `state:eventlog_stand` additionnés | — | nul |

### 2.5 Le reste au KERN, toutes parties par lignes (risque faible ou nul, 1 à 3 écrivains)

`state:abschluss`, `state:admin_reset_audit`, `state:auditmappen`, `state:aufgabenerinnerung`, `state:aufgabenerinnerung-zurueck`, `state:bareme`, `state:baustelle_delete_audit`, `state:baustellenfotos`, `state:baustellenfotos_papierkorb`, `state:dateien_archiv`, `state:dateien_status`, `state:datencenter`, `state:distanzmatrix`, `state:dokumentation_regeln`, `state:dokumentationen` (+ compteurs gardés), `state:dokumentkatalog`, `state:dokumentregister`, `state:dokumentregister_zeiger`, `state:fahrgemeinschaft`, `state:fahrgemeinschaften`, `state:fahrgemeinschaft_vorschlaege`, `state:fahrgemeinschaft_probleme`, `state:fahrgemeinschaft_papierkorb`, `state:kaskade_journal`, `state:ketten`, `state:kundenkataloge`, `state:lehren`, `state:nachfassen`, `state:nachtraege`, `state:nichtkonformitaeten`, `state:notation`, `state:planungsfaelle`, `state:projekte`, `state:qm_freigaben`, `state:sentinelle`, `state:showroom`, `state:statistik_befunde`, `state:statistik_entscheidungen`, `state:steuerfaelle`, `state:woerterbuch`, `app:ui`. Écrivains : le repository du module (liste complète fichier:ligne dans `src/lib/umzug/u8Domaenen.js:67-129`, `d9.js`, `zeileA.js:58-152`).

Restes en bloc dans cette famille : `state:koordination.entscheidungAufschuebe` (identifiant `lfd`), `state:smart-bilanz.wochen` (identifiant `woche`) — inscrits côté client comme « en attente » (`U8_WARTET_AUF_ID`), absents de l'inscription serveur.

### 2.6 BLOC pur

| Clé | Écrivain | Risque |
|---|---|---|
| `state:azkeinstellungen` | `lohn/azkEinstellungen.js:183` | faible |
| `state:statistik_wirtschaftregeln` | `statistik/entscheidungen.js:434` | nul (une seule valeur) |
| `backup:*` | `src/lib/backup.js` | nul (un administrateur) |
| Restauration / Werksreset / import Excel de n'importe quelle clé | `lib/backup.js`, `lib/dispoImport.js` | nul en usage, mais écrit le bloc sous tous les autres |

---

## 3. Collisions qui ne viennent pas du bloc

| N° | Où | Scénario |
|---|---|---|
| B1 | `src/supabase.js:1104-1127` (`ohneErwartungSchreiben`) | Un navigateur écrit une clé qu'il n'a jamais lue : il relit seulement la VERSION puis écrit dessus. La valeur n'a pas été composée sur l'état du serveur → écrasement, sans refus. Gardé seulement si la dernière lecture est tombée (`leseGefallen`). |
| B2 | `src/supabase.js:419-422` | Clé « à part » sans version connue, ou base sans colonne `version` : `upsert` nu, dernier-écrit-gagne. |
| B3 | `src/lib/storage.js:2178-2200`, `2369+` | File hors ligne : au rejeu, fusion à trois voies ; sur un même chemin changé des deux côtés, `meinsGewinnt` tranche à l'heure. Une saisie hors ligne de 8 h peut écraser une correction en ligne de 9 h si elle est rejouée à 10 h avec une décision plus « récente ». Tracé, pas refusé. Les plages `von`/`bis` sont déjà atomiques (l.2187-2190). |
| B4 | `storage.js:2156-2165` (`zeilenVereinigen`) | Sans lecture de départ, deux listes se fusionnent par union : une ligne supprimée par l'un revient par l'autre. Assumé (« un doublon vaut mieux qu'une perte »). |
| B5 | `planung.js:1134` (`vormerkenWeek`), umzug-u9.md « Heute » | Dépôt de la semaine entière à la mort de la page : « ein später Wiederholer kann die Kopie mit einem älteren Stand überschreiben ». |
| B6 | Numéros attribués côté client : `lohn/klaerung.js:122` (K-<mois>-NNN, plus haut + 1), `projekte/repository.js:614` (N-NNN), `data/repositories/auditMappe.js:181` (numéro = `alle.length`), numéros de facture dans `state:finanzen`, compteurs `state:dokumentationen.zaehler` | Protégés par une ligne-gardienne SEULEMENT si le domaine est EIN et si l'écrivain n'est pas un compte en part. Sinon : protégés par le CAS de la clé. Dans les deux cas pas de doublon, mais un refus. Aucune séquence serveur. |
| B7 | `lib/backup.js:1055-1060, 1347-1352` | Identifiants `Date.now()` ; le même appel reconnu sur le DERNIER élément de la liste seulement. Deux appels simultanés = deux lignes. |
| B8 | Déclencheur `trg_97_chatindex_folgen` | Écrit lui-même `state:chatindex` à chaque nouveau fil : il monte la version sous les autres écrivains de l'index (bloc MA, file hors ligne) → collisions qu'aucune personne n'a provoquées. |
| B9 | KERN, écriture de la copie | Chaque ligne écrite monte la version de la clé : tout écrivain en bloc de la même clé (Mitarbeiter, repli, ancien client) tombe en collision à chaque geste de la Dispo. |
| B10 | Déclencheur `trg_97_u1_kv_zeilen_blob` + marque `kv_zeilen_fremd` | Inverse de B9 : chaque écriture Mitarbeiter fait refuser (« inzwischen an der Tür vorbei geschrieben ») le geste à gardien suivant de la Dispo sur la même clé. |
| B11 | KERN, valeurs simples (`state:conf`, `state:wa`, `state:hinweise`) : umzug-kern.md §5 | Un état React de plus de 120 s, non rafraîchi, sur une valeur texte/nombre : l'ambiguïté n'est pas détectée → une ligne peut être réécrite sur une base périmée. |
| B12 | Miroirs « best-effort » : `fuhrpark/repository.js:1609, 1628`, `lohn/repository.js:104`, `verwaltung/repository.js:3414`, `statistik/repository.js:800`, `stammdatenTabellen.js:480`, `datencenter/zurueckRepository.js:62` | `upsert` sans condition ni clé d'idempotence, dernier-écrit-gagne. Dormants pour la plupart (miroir coupé par défaut depuis le 24.07, `storage.js:1763+`), sauf `zurueckRepository`. |
| B13 | `planung.js` `writeWeekTables` (~l.393) | Miroir du plan en une dizaine de requêtes séparées, non transactionnel. Dormant (KONZEPT-TABELLEN-MIGRATION §1). |
| B14 | `App.jsx:1894-1912` (`projektionStillNeuLegen`) | Projection refusée trois fois de suite : abandon silencieux jusqu'au prochain affichage. |
| B15 | `glocke_senden` (`20261107170000`) | Aucun verrou explicite trouvé dans le corps ; l'idempotence repose sur la clé de la table. **À vérifier**, pas un défaut constaté. |

---

## 4. Plan, par priorité

Motif éprouvé à suivre EXACTEMENT (`docs/schalter/umzug-kern.md`, `umzug-u9.md` « Runbook je Domäne ») :

1. **Serveur d'abord, interrupteur AUS** : migration d'inscription (`kv_zeilen_domaenen` ou porte propre). Rien ne change.
2. **Client tolérant** : même spécification côté client ; il retombe seul sur le bloc si le serveur répond `aus` ou si la RPC manque (`tuerFehlt`, `schreibZeile.js:61-64`). Le code peut donc partir en production avant la migration.
3. **Sauvegarde + remplissage** : export de la clé, `kv_zeilen_rueckfuellen('<d>', false)` (aperçu) puis `true`. Rien n'est supprimé : le bloc reste la copie, à jour à chaque écriture.
4. **Interrupteur EIN** quand toutes les sessions actives ont la version qui connaît le domaine (règle « ≥ r363.6 » du runbook). Les PWA en cache qui écrivent encore le bloc : le déclencheur refait les lignes et pose `kv_zeilen_fremd` ; les gestes à règle envoient `*blob`. Le client impose déjà la mise à jour (`src/lib/versionsWache.js`, `updateOhneKlick.js`).
5. **Mesure 24 h** : `kv_lese_paritaet` = 0, `system.ausstand_*` = 0.
6. **Lecteur strict** en dernier : `lies_zeile.<d>` (`docs/schalter/zeile-lesen.md`).
7. **Retour** : retirer l'interrupteur ; aucune donnée à rejouer.

Bancs à écrire pour chaque lot, sur le modèle de `src/__tests__/umzug/d9-pglite.test.js` et `d9-plan-week-pglite.test.js` : deux comptes sur deux lignes → 0 collision, 0 perte, parité 0 ; même ligne → exactement un refus nommé ; règle multi-lignes (write-skew) → exactement un passe ; interrupteur AUS = comportement d'aujourd'hui octet pour octet ; RPC absente = repli ; ancien client en bloc pendant EIN ; file hors ligne rejouée en lignes ; droits inchangés (empreinte de `role_permissions` et des policies).

### Lot 1 — Le Mitarbeiter écrit SA ligne (paie + planification) — GROS
- Domaines : `state:ist`, `state:conf2`, `state:conf`, `state:verf`, `state:anwesen`, `state:psaq`, `state:wa`, `state:durchfuehrung`, `state:msgs` (les clés où la part du Mitarbeiter = ses propres lignes entières, `20261029180600_r35_ma_nur_eigene_zeilen`, `20261106120000`).
- Unité de ligne : celle d'aujourd'hui (une entrée par personne × poste / semaine). Tables : celles déjà en place (`kv_zeilen` + `ist_zeiten`, `bestaetigung_kv_eintraege`, `ma_verfuegbarkeit`, `psa_quittungen`, `durchfuehrung_kv_eintraege`, `chat_kv_nachrichten`).
- Migration : nouvelle version de la porte qui accepte un compte en part QUAND la ligne lui appartient en entier (comparaison de `alt` à la ligne projetée, droits jugés par `trg_15_app_state_ma_eigene` comme aujourd'hui) ; OU nouvelle `app_state_eigen_schreiben` qui, version bougée, ne refuse que si une ligne de la part a changé. La seconde est plus petite et ne touche pas les droits : je la recommande.
- Ancien client : il continue par l'ancienne signature (CAS de la clé) ; aucun écrasement possible, seulement ses refus d'aujourd'hui.
- Fichiers interdits : `App.jsx` (setters l.1963-1965, 2058-2061, 2082) — aucune modification nécessaire si le changement est dans la porte du magasin (`src/supabase.js`, `kvEigen.js`).
- Reprise des données : aucune (les lignes existent, le bloc reste).

### Lot 2 — Les naissances à clé positionnelle — GROS
- Domaines : `state:ist`, `state:anwesen`, `state:psaq`, `state:hinweise`, `state:elkontrolle` (clé = `<semaine>_<indice de Kasten>_<jour>`), `state:conf2`, `state:durchfuehrung` (indice dans la valeur), `state:warueck`.
- Cause : l'indice du Kasten change quand on duplique ou supprime un Kasten ; seul le CAS de la clé voit ce décalage (d6Ziele.js:55-110).
- Unité proposée : la ligne par identifiant STABLE du poste (`sid`, déjà porté par le plan : `src/lib/schichtId.js`, `schichtSpeicher.js:22`), plus de position. Pour `warueck` : gardien par `clientRequestId`.
- Migration : double écriture de la clé stable à côté de la clé positionnelle, reprise des lignes existantes par correspondance position → `sid` (sans suppression), puis lecteur strict. C'est le lot le plus délicat : il touche la cascade de suppression de Baustelle (`lib/baustelleCascade.js`) et `lib/dispo/wocheUmschluesseln.js`.
- Fichiers interdits : `App.jsx` (lecteurs/écrivains de ces clés) — remplacement de lignes seulement, à compter précisément avant de lancer.

### Lot 3 — L'argent du carburant et les demandes — MOYEN
- `state:fuelreq` : remettre par lignes `anfragen`, `transaktionen`, `belege`, `bewegungen`, `konten`, `rueckzahlungen`, `lohnabzuege`, `belegverluste`, `doppelFreigaben`, `doppelVersuche`, avec une ligne-gardienne par personne (solde, « un proposé par Mitarbeiter »), par demande (remboursement, storno) et par ticket (doublon). C'est exactement ce que `20261031190300` annonce (« Zurück auf Zeilen erst mit … einer Wächter-Zeile je Regel »). Table : `kv_zeilen` (domaine déjà inscrit, lignes déjà remplies une fois).
- `state:antraege`, `state:sonstige_antraege` : déjà au KERN pour la Dispo ; pour le Mitarbeiter, dépend du lot 1 (même mécanisme).
- Fichiers interdits : `App.jsx:1950` (`state:antraege`) inchangé.

### Lot 4 — Le matériel, location comprise — MOYEN (la location seule : PETIT)
- 4a (petit, à faire tout de suite) : inscrire `miete` (liste, une ligne par location, gardien par `clientRequestId`) dans la spécification serveur et client (`src/modules/material/schreibZeile.js`). Le geste écrit `miete` + `audit` : les deux sont alors des lignes, il ne retombe plus en bloc.
- 4b : `inventar`, `bewegungen`, `rueckgaben`, `verbrauch`, `nichtErhalten`, `baustellenQr` par lignes, gardien par article (stock, plafond de retour, code unique), par chantier × poste (non reçu), par jeton QR. Les règles serveur existent déjà (`trg_16_material_freigabe_grenze`, `trg_18_app_state_material_code`).
- Fichiers interdits : aucun.

### Lot 5 — Fusion champ par champ + message juste — MOYEN
Voir section 6.

### Lots suivants
- Lot 6 (petit) : restes en `wert` et identifiants — `app:stammdaten.kunden` / `funktionen` en lignes, `state:fuhrpark.zuordnungen`, `state:koordination.entscheidungAufschuebe`, `state:rechnreg.rows`, `state:smart-bilanz.wochen`, `state:azkeinstellungen`.
- Lot 7 (moyen) : gardiens uniques à affiner — `state:finanzen` et `state:statistik` (une zone par facture / par chantier au lieu de « summen:* »), `state:lohnklaerung` (séquence serveur pour le numéro).
- Lot 8 (petit) : fermer B1 et B2 (refus au lieu de l'écriture aveugle), B5 (le dépôt de la page passe par la porte), B8 (le déclencheur de l'index écrit la ligne sans monter la version sous les autres).
- Lot 9 (petit/moyen) : présence « X bearbeitet gerade », section 6.3.
- Lot 10 (petit) : index hors ligne en lignes (`fileindex`, `chatindex`).

---

## 5. Ce que le stockage en lignes ne supprime pas

1. **Deux personnes sur la MÊME ligne.** Aujourd'hui : refus clair, rien n'est écrasé (section 1, point 6). C'est le bon comportement par défaut ; la section 6 dit où on peut faire mieux.
2. **Les règles sur plusieurs lignes** (solde, stock, « un seul ouvert », numéro suivant) : deux gestes dans la même zone se refusent forcément, sinon la règle serait fausse. On peut rétrécir la zone, pas la supprimer. Pour les numéros, une séquence serveur supprime la collision.
3. **Le Kasten du plan** : deux planificateurs dans le même Kasten se refusent (`kasten_geaendert`) puis sont fusionnés au prochain enregistrement. Descendre le grain au poste (`schicht_zeilen`) est possible, mais le matériel et l'ordre des lignes restent des propriétés du Kasten.
4. **Les réglages** (un objet de seuils qui valent ensemble) : un seul écrivain en pratique ; refus assumé.
5. **Le hors ligne** : une saisie composée sur un état vieux de plusieurs heures. Soit refus au retour (avec la saisie gardée en file, ce que fait déjà `ausstand*`), soit fusion par champ avec trace. Jamais d'écrasement silencieux : B3 est à durcir pour les champs sensibles.
6. **La copie `app_state`** tant que les écrans la lisent : sa version monte à chaque ligne (B9). Elle ne disparaît qu'au dernier lecteur migré (`lies_zeile`).

---

## 6. Deux personnes, la même ligne, au même moment

### 6.1 Ce que fait le code aujourd'hui
- KERN : comparaison de l'entrée ENTIÈRE lue (`alt`) à l'entrée stockée ; différente → `konflikt`, rien d'écrit (`20261101565000_zeile_a_kern_v2i_waechter.sql` l.231-238 ; client `schreibZeile.js:124-126`). Ni fusion, ni dernier-écrit-gagne.
- Le client envoie la ligne entière (`neu`) et la ligne entière lue (`alt`), pas les champs changés (`kvEintraege.js:63-78`).
- Suite du refus : repository → relecture et rejeu automatiques (10 essais) : si le geste est « mets le statut à X » il repasse sur la ligne fraîche et la personne ne voit rien. Setter d'`App.jsx` → le toast et la saisie perdue.
- **Donc non, l'application n'est pas obligée de montrer ce message.** Il vient surtout (a) des setters historiques d'`App.jsx` qui n'ont pas de rejeu, (b) du chemin Mitarbeiter en bloc, (c) des tiroirs restés en bloc. Les lots 1 à 4 en retirent la plus grande partie sans aucune fusion.

### 6.2 Fusion champ par champ côté serveur : faisable, et presque déjà là
Ce qui existe dans le dépôt :
- `src/lib/planMerge.js` : fusion à trois voies du plan, champ par champ, avec liste des conflits réels (clause 241).
- `storage.js:2178-2200` `dreiWegeZusammenfuehren` : la même chose, générique, pour la file hors ligne, avec la règle des plages horaires atomiques.
- Serveur : `app_state_eigen_mischen`, `app_state_ma_einblenden` (fondre la part d'un compte dans la valeur), `kv_eintraege_setzen`.
- KERN v2d : quand le serveur stocke autre chose que l'envoyé, il rend `basis` et le client rebâtit sa base (`schreibZeile.js:111-120`).

Le point décisif : au moment du conflit, `kv_zeilen_setzen` a déjà les trois versions en main — `alt` (lue), `neu` (voulue), la ligne stockée. Il peut fusionner sans que le client envoie autre chose.

Proposition (KERN v2j, opt-in par domaine et par partie dans `kv_zeilen_domaenen.spec`) :
- `"fusion": "felder"` : si `alt` ≠ stocké, fusion des champs de premier niveau ; refus seulement si le MÊME champ a deux valeurs différentes ; réponse `ok` + `basis` (le mécanisme v2d met l'écran à jour).
- `"atome": [["von","bis","pause"], ["status","entschiedenVon","entschiedenAm"]]` : groupes de champs qui se prennent ensemble ou pas du tout.
- `"nie": true` (défaut) : comportement d'aujourd'hui.
- Message quand le refus reste : nommer la ligne, le champ et l'auteur (« Feld X wurde gerade von Y geändert »), garder la saisie à l'écran, proposer « übernehmen / verwerfen ». La matière existe : `src/lib/kollisionsText.js`, `serverStand`.

Faisabilité par domaine :

| Domaine | Fusion par champ | Pourquoi |
|---|---|---|
| Fiches salariés (`app:stammdaten.mitarbeiter`), `baustellenAdr` | OUI | champs indépendants (téléphone, adresse, taille) ; garder en atome : entrée/sortie, IBAN + titulaire |
| `state:fuhrpark.fahrzeuge`, `state:unterkunft` (maison), `state:projekte`, `state:koordination.todos` | OUI | fiche descriptive ; atome : statut + date |
| `state:dokumente` (en-tête de fiche) | OUI partiel | hors champs de structure (numéro, chaîne, signature) déjà listés par le motif D2 |
| `state:hinweise`, notes, commentaires | OUI | texte libre par champ ; même champ = refus |
| Plan (Kasten) | DÉJÀ (client, `planMerge`) | à garder |
| `state:ist`, `state:anwesen`, `state:zeitbefunde` | **NON** | heures : une plage assemblée de deux saisies paie des minutes que personne n'a saisies (cas déjà rencontré, `storage.js:2181-2187`) |
| `state:lohnsaetze`, `lohnfreigabe`, `lohnabschluss`, `nachweis`, `lohnkonditionen`, `azkkorrektur` | **NON** | montants et validations de paie |
| `state:fuelreq`, `state:finanzen`, `state:rechnungzuordnung`, `unterkunft_zahlungen` | **NON** | argent, soldes |
| `state:material` (stock, mouvements, retours) | **NON** | quantités ; deux « −1 » ne se fusionnent pas, ils s'additionnent |
| `state:antraege`, `sonstige_antraege`, `conf2`, `lnanfragen`, tout statut de décision | **NON** | deux décisions contraires sur la même demande doivent se voir |
| Réglages à seuils | NON | valent ensemble |

Taille : **MOYEN**. Une migration KERN (fonction de fusion pure + branche dans `kv_zeilen_setzen`), une colonne d'options dans la spécification, 4 à 6 parties ouvertes au départ, bancs (deux champs différents → 0 message, les deux gardés ; même champ → un refus nommé ; atome ; domaine `nie` inchangé ; règle serveur toujours jugée sur la ligne fusionnée). Côté client : rien d'obligatoire, le message amélioré est un petit lot à part. Risque principal : les déclencheurs de règles doivent juger la ligne FUSIONNÉE, pas l'envoyée — le banc doit le prouver.

### 6.3 Présence « X bearbeitet gerade »
- Déjà utilisé, deux fois : `plan:praesenz:<tag>` (pastille par Kasten, battement 30 s, expiration 90 s ; `planung.js:772`, `PlanPraesenz.jsx`) et le canal Supabase Realtime Presence `dispo-praesenz`, privé, Disposition seulement (`src/modules/dispoteam/hooks.js:111`, migration `20261103140000`).
- Extension proposée : un sujet de présence par fiche ouverte en édition (`track({ domaine, id, champ })`), sans aucune écriture en base ; pastille « X bearbeitet gerade » sur la fiche et sur le champ. Pour les Mitarbeiter il faut une policy de canal de plus (aujourd'hui refusés) — utile seulement là où un Mitarbeiter et la Dispo éditent la même ligne (heures réelles).
- Limite à dire : la présence prévient, elle ne garantit rien (onglet fermé, réseau). Elle complète le refus, elle ne le remplace pas.
- Taille : PETIT pour la Dispo sur 3-4 écrans (fiche salarié, véhicule, demande, location) ; MOYEN si les Mitarbeiter entrent.

### 6.4 Recommandation chiffrée
1. Lots 1 à 4 d'abord : ils suppriment les collisions entre lignes DIFFÉRENTES, qui sont l'essentiel des messages (tous les Mitarbeiter + carburant + matériel).
2. Puis lot 5 : fusion par champ sur 4 à 6 parties descriptives (moyen), message nommé partout (petit), présence Dispo (petit).
3. Sur les heures, la paie, l'argent, les quantités et les décisions : refus clair conservé, par décision et non par défaut technique.

---

## 7. Questions à trancher

1. **État réel des interrupteurs en production** : quels `schreib_zeile.<d>` et `lies_zeile.<d>` sont EIN aujourd'hui ? Sans cette lecture (`select value from app_config where key = 'read_from'`), impossible de dire lesquels des ~115 domaines inscrits sont effectivement par lignes.
2. Lot 1 : accepter que le Mitarbeiter écrive par lignes via une nouvelle version de `app_state_eigen_schreiben` (plus petit, droits inchangés) plutôt que par la porte générale ?
3. Lot 2 : accepter la clé stable par poste (`sid`) pour heures réelles, présence, PSA, Hinweise, contrôle — avec double écriture pendant la transition ?
4. Fusion par champ : d'accord sur la liste « jamais » (heures, paie, argent, quantités, décisions) ? Quels champs de la fiche salarié restent atomiques ?
5. Présence : Disposition seulement, ou aussi les Mitarbeiter (nouvelle policy de canal) ?
6. Hors ligne (B3) : sur les champs sensibles, remplacer « le plus récent gagne, tracé » par « refus, saisie gardée, décision de la personne » ?
7. Numéros (clarifications de paie, avenants, factures, dossiers d'audit) : passer à une séquence serveur ?
8. B1/B2 : fermer l'écriture sans lecture préalable (refus) — risque de gêner un import ou une restauration qui s'en sert ; à confirmer avec un banc.
9. Ordre entre lot 3 (carburant) et lot 4 (matériel), et faut-il sortir 4a (location) seul dès le prochain train ?
