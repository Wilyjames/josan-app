# CARTE D'ALLUMAGE · toutes les clés `tagesbericht:*` (vague unique après l'étape 3)

Préparée par M8.ersatz-m3 (agent 4 de 4zi4), 25.11.2026, pour M8. **Lecture seule** : aucune pose, aucune clé lue en base, aucune app ouverte. M8 seul pose et allume.

**Décision de la propriétaire** (gyjy, `inbox/M8/20261125T152433Z-M8_ersatz-m3-M8-gyjy.md`) : toutes les clés d'un coup après l'étape 3. Une clé dont un préalable écrit n'est pas rempli reste AUS, et on le dit à la propriétaire.

**Têtes lues**
- Liste des clés : `git grep -n "tagesbericht:" <tête> -- src/modules/tagesbericht/schalter.js docs/schalter`, sur `79a3da153c` ET sur `e5f71c44fb`. `origin/claude/pensive-fermat-3zt4wa` est passée à e5f71c44fb (intégration TB.2 : design 79a3da153c + ersatz/tb-design @fe179c1fe6 + 390000 @2bc3007e68). **Les 19 clés sont les mêmes sur les deux têtes**, et `schalter.js` est identique. Seules les fiches aufbewahrung-loeschen, auftrag et datenschutz diffèrent (3 fichiers, +10/−9). Les numéros de ligne des fiches sont ceux de **e5f71c44fb**.
- `tagesbericht:ungedeckt` (fiche uebergabe:39) n'est **pas une clé** : c'est un préfixe de `quelle_id` des cloches.
- Prod au moment de la carte : code beeffaab26 (9fgz). Carte prod **1183 / 8d202aebacd8** (gf7c ; fichier `travail/M4/controle/carte-prod-k2-plus5.json`). Elle contient déjà 3 clés tagesbericht à « an » : `modul`, `erinnerung`, `datenschutz_angaben`.

**Format des sources** : `fiche X:n` = `docs/schalter/tagesbericht-X.md` ligne n @e5f71c44fb ; `EC.json:n` = `docs/schalter/ETAT-CIBLE.json` @e5f71c44fb ; `schalter.js:n` = `src/modules/tagesbericht/schalter.js` @79a3da153c (= e5f71c44fb) ; `RB:n` = `travail/TB.2/runbook/RUNBOOK-POSE.md` ; messages = identifiant court du bus (4 lettres), chemin dans `inbox/`.

---

## Résumé

| État | Nb | Clés |
|---|---|---|
| **PRÊT, déjà AN** (aucun geste) | 3 | modul, erinnerung, datenschutz_angaben |
| **PRÊT, à allumer dans la vague** | 1 | vertretung |
| **À VÉRIFIER PAR M8** | 2 | uebergabe, schnell |
| **BLOQUÉ** (reste AUS) | 13 | datenschutz, josan, lernen, ziele, zielgespraech, vorschlag, ablauf, vorrat, dialog, auftrag, design, diktat, aufbewahrung_loeschen |

Le vrai verrou est le **texte Art. 13** :
- La GF n'avait pas encore saisi les Angaben au dernier état écrit (gf7c, 16:05Z). `datenschutz` attend donc la sonde `vollstaendig = true`.
- Le texte du code (`HINWEIS_TEXT_FASSUNG = 1`, `src/modules/tagesbericht/konstanten.js:91`, texte `:100-127`) ne nomme **pas** les finalités que demandent les fiches lernen, ziele, zielgespraech, vorschlag et ablauf.
- Un texte neuf demande une migration qui monte `tagesbericht_hinweis_textfassung()` (RB:118 ; k682 : « version du texte Art. 13 ne monte plus par le code »).

Sept clés en dépendent : datenschutz, josan, lernen, ziele, zielgespraech, vorschlag et ablauf.

---

## 1. Tableau de toutes les clés

Toutes les clés sauf `aufbewahrung_loeschen` exigent `tagesbericht:modul` = « an ». C'est vrai côté client (`schalter.js:78-79`, chaque `…An()` appelle `tagesberichtAn()`) et côté serveur (« lue EN PLUS de tagesbericht:modul », EC.json). La colonne « Dépend de » ne le répète pas.

| # | Clé | Ce qu'elle allume | Dépend de (AN avant) | Préalable écrit (source) | État |
|---|---|---|---|---|---|
| 1 | `tagesbericht:modul` | Le module : toutes les RPC `tagesbericht_*`, les écrans et le menu (sinon 42501). | — | Allumée à la pose par ordre du propriétaire (EC.json:1808ff) ; « modul AN, CONFORME » (`travail/M8.ctrl/handoff-tb2/README.md:78`). | **PRÊT — déjà AN** (carte 1183). Aucun geste. |
| 2 | `tagesbericht:erinnerung` | Erfassungsstand et rappels : la vue `tagesbericht_stand`, `tagesbericht_erinnern`, le canal de rappel. | modul (serveur, EC.json:1818ff). Le client ne l'exige pas (`schalter.js:83-84`). | Relecture M3 du droit `sonder.tagesbericht_stand` (EC.json:1818ff). | **PRÊT — déjà AN** (gf7c 16:05Z, carte 1183). Aucun geste. |
| 3 | `tagesbericht:datenschutz_angaben` | Client seul : l'éditeur des 6 Angaben Art. 13 au Stamm (leitung). | modul | RB:112 ; `docs/schalter/ETAT-CIBLE.md:35`. | **PRÊT — déjà AN** (gf7c, carte 1183). Aucun geste. |
| 4 | `tagesbericht:datenschutz` | Carte Datenschutzhinweis Art. 13, Auskunft/Meine Daten (Art. 15/20), Schwärzen (Art. 17). Elle n'arme pas la purge. | datenschutz_angaben (RB:113) | La GF remplit les 6 Angaben **dans l'app**, puis la sonde `vollstaendig = true` (fiche datenschutz:19, :61-83 ; RB:113 ; g4pd §2 ; gyjy). | **BLOQUÉ** : au dernier état écrit, la GF n'a pas saisi l'Art. 13 (gf7c 16:05Z : « Prochaine étape : la GF saisit l'Art. 13 »). Elle passe PRÊT si M8 lit `vollstaendig = true` (sonde fiche datenschutz:63-71). L'agent 3 de 4zi4 audite ce point. |
| 5 | `tagesbericht:vertretung` | Fenêtres d'absence, rangs, « Kann nicht vertreten », Vertretungsplan, Meine Vertretung (D1/D2/D3). Bit de repeinte +16 (RB:718). | — (RB:114 : après 310000) | ① D3 en prod et ② relecture de la migration (fiche vertretung:15, :42-45). ③ 310000 posée (RB:114). ④ Avant la clé, fenster/absagen dans l'Auskunft et la purge (31qw). | **PRÊT**. ① D3 est dans f72f420901 et beeffaab26 (MeineVertretung.jsx, Vertretungsplan.jsx). ② k97p intégration D, OUI, réserves 31qw a–d levées (gz66, `M8.tb2/…-gz66`). ③ et ④ : 310000 est en prod (nat9), et A+3 met fenster dans l'Auskunft et la purge (RB:84). Remarque : la fiche demande une relecture « M8.ersatz-m3 », mais le k97p a été rendu par M3 (31qw, gz66). Voir aussi le point transversal T1. |
| 6 | `tagesbericht:uebergabe` | Note Übergabe sous Mein Tagesbericht, lecture et écriture des notes, et l'appel réel du job de cloches. | **vertretung** (`schalter.js:192-194` ; fiche uebergabe:16, :56 ; RB:115) | k97p M8.ersatz-m3, et **Bildprobe TB.2 360/390 px, hell und dunkel** (fiche uebergabe:16). Le job pg_cron est un acte séparé de M8 (fiche uebergabe:63-67). | **À VÉRIFIER PAR M8**. Le k97p est rendu (tlvv : D4 r1b OUI s.r.). Je n'ai trouvé **aucune trace** de la Bildprobe TB.2 360/390 clair et sombre pour D4 sur le bus. Si M8 la trouve, la clé est PRÊTE juste après vertretung. |
| 7 | `tagesbericht:dialog` | Les 12 RPC du dialogue (fils, points, Weitergabe), les cloches neuves, la branche Weitergabe de `themen_am`. Bit +4. | — (RB:114) | ① Relecture M3 de B1 et ② **patch B4 posé par le porteur du jeton** (fiche dialog:16, :44-45 ; `docs/tagesbericht/B4-APP-PATCH.md`). RB:717 : « B4-APP-PATCH Patch 3 à reprendre (déplacement interdit) avant dialog an ». | **BLOQUÉ**. ① est fait (2eti : B CONFORME). ② **Le patch B4 n'est pas posé** : à e5f71c44fb, aucune entrée `tagesbericht_*` dans `src/modules/notifications/logic.js` (AKTIONEN_REGISTRY, Patch 1), et `tagesbericht_rueckmeldung` n'apparaît nulle part hors du module. |
| 8 | `tagesbericht:ziele` | Ziele, Messpunkte, Zielbezug, jauges par fonction, extraits d'Hindernis ; client : Mein Tagesbericht, carte de tâche, Status-Spiegel, onglet Ziele. Bit +8. | datenschutz (fiche ziele:54 : « Art. 13, mit tagesbericht:datenschutz ») | ① Relecture M8.ersatz-m3 (fiche ziele:15, :53). ② Art. 13 : la finalité « Steuerung der Arbeit und Unterstützung, nicht Leistungsbeurteilung einzelner Personen » et le VVT (fiche ziele:54). ③ Levée gh32 (seuil par case) « À CONFIRMER avant ziele an » (RB:375, RB:731). | **BLOQUÉ**. ② n'est pas rempli : datenschutz est BLOQUÉ, et la finalité est absente de `konstanten.js:100-127`. ③ La levée formelle de gh32 sur 12dc455304a6 n'est pas confirmée par écrit (RB:375) : **À VÉRIFIER PAR M8**. |
| 9 | `tagesbericht:zielgespraech` | Protocole Zielgespräch (lire, écrire, aperçu). | **ziele** (`schalter.js:331-332` ; EC.json:1928ff ; RB:116) ; datenschutz (fiche zielgespraech:45) | Relecture M8.ersatz-m3 (fiche :15, :44). Art. 13 : finalité « Unterstützung und gemeinsame Planung, keine Leistungsbeurteilung » et VVT (fiche :45). | **BLOQUÉ** : ziele est BLOQUÉ, et la finalité est absente de l'Art. 13 (`konstanten.js:100-127`). |
| 10 | `tagesbericht:lernen` | G3 : onglet « Vorschläge » (« Lernen » sous design) de Team. Des textes récurrents par fonction sont proposés en tâche fixe. Décision : GF + Admin. | datenschutz (fiche lernen:15, :48 : l'Art. 13 nomme la finalité) | ① Relecture M3 / M8.ersatz-m3 (fiche :47). ② **L'Art. 13 nomme la finalité** « wiederkehrende Texte einer Funktion … als feste Aufgabe vorgeschlagen; nie je Person » (fiche :15, :48). | **BLOQUÉ**. ① est fait (q509 OUI ; GF + Admin tranché, f8l0 §3). ② n'est pas rempli : la phrase est absente de `konstanten.js:100-127`, et un texte neuf demande une migration textfassung (k682). Note : le correctif S6-K (0f9f694682, g4pd §3) est dans e5f71c44fb. |
| 11 | `tagesbericht:vorrat` | Bloc Wochenvorrat (onglet KW), `tagesbericht_vorrat_lesen`, op `signal`. | — (RB:117) | ① D1 posée ; ② k97p M8.ersatz-m3 (liste P3) ; ③ banc visuel TB.2 ; ④ **C-APP-PATCH posé par le porteur du jeton**, puis code en prod (fiche vorrat:16, :47-48 ; RB:717 « C-APP-PATCH avant vorrat an »). | **BLOQUÉ**. ① ② ③ sont faits : D1 en prod (nat9), tlvv (C r3 OUI s.r., CMP-PAIE OUI), 3y9d (« G3/C/F2 OUI »). ④ **n'est pas posé** : `src/legacy/App.jsx:6127` @e5f71c44fb (et @beeffaab26) porte encore `<MeinTagesbericht profil={null} nurLesen={false}/>`, sans `vorratWelt`, `drole` ni `planMontag`. |
| 12 | `tagesbericht:vorschlag` | F2 : panneau « Aus dem Cockpit », herkunft, abwahl. | datenschutz (fiche vorschlag:54 : Hinweis ergänzen) | Relecture M8.ersatz-m3 ; **DSFA (Art. 35) par la GF** ; Datenschutzhinweis complété pour le Vorschlag (fiche vorschlag:14, :54 ; EC.json:1918ff). | **BLOQUÉ**. Je n'ai trouvé aucune trace d'une DSFA faite par la GF. Le texte Art. 13 du code n'a pas d'ajout pour F2. Le k97p est fait (gzxp, F2 r3 OUI s.r. ; 350000 Auskunft F2 en prod). |
| 13 | `tagesbericht:auftrag` | G1 : Aufträge de la GF vers une fonction (onglet Aufträge, quittances). | Porte C15 `e18_01` scharf (ce n'est pas une clé tagesbericht) | ① Relecture M8.ersatz-m3. ② **M8 arme la porte e18_01** : sinon `tagesbericht_auftrag_anlegen` refuse en 42501 (fiche auftrag:16, :62 ; EC.json:1898ff). ③ La GF attribue une Abteilung par fonction (fiche :64). | **BLOQUÉ**. ① est fait (4nug : « rien ne bloque l'allumage auftrag » ; levée agai). ② n'est pas rempli au dernier état écrit : `e18_01` prod = false (EC.json:1474-1477, fiche :16 « heute scharf = false »). C'est un geste propre de M8, avec sa fiche `docs/schalter/koordination-aufgaben-garde.md` : 13 profils perdent des gestes. Il n'est pas compris dans « les clés tagesbericht ». |
| 14 | `tagesbericht:ablauf` | G2 : onglet Abläufe, chaînes de fonctions, bloc « Meine Ablauf-Schritte ». | datenschutz (texte Art. 13) | ① Relecture M8.ersatz-m3, P5 sans paie (fiche ablauf:14, :64). ② **La mention G2 dans le texte Art. 13 (décision 6), par une migration qui monte `tagesbericht_hinweis_textfassung()`** (RB:118 ; k682). ③ Modèles créés par la GF (fiche :66). | **BLOQUÉ**. ① est fait (the5 : G2 r5 OUI). ② n'est pas rempli : textfassung = 1 (`konstanten.js:91`), et aucune migration de texte n'est sur la tête. |
| 15 | `tagesbericht:schnell` | F1 : saisie éclair (puces de statut, « Wie immer », barre collante, repli au téléphone). | — (RB:119) | FIX9 déployé (RB:119). Réserves R1–R3 de M8 « à lever avant de l'allumer » (k1jh). Banc visuel 390/360/1500 clair et sombre, et k97p M8.ersatz-m3 (fiche schnell:11, :39-40). | **À VÉRIFIER PAR M8**. FIX9 est en prod (9bc1fe9e68 ⊂ beeffaab26). Je n'ai trouvé sur le bus **aucune levée** de R1 (`:has()`, Safari < 15.4), de R2 (capture 480 px) ni de R3 (k1jh), ni de banc visuel 390/360 sombre clé AN après FIX9. |
| 16 | `tagesbericht:josan` | F3 : carte du soir « Josan · Dein Tag », propositions tirées du Auftragsbuch. | datenschutz (fiche josan:30, :41) | ① Relecture (fiche :40) ; filtre paie à la racine (RB:28, gmc8). ② **La GF nomme le modèle et le fournisseur dans l'Art. 13, et vérifie le contrat Art. 28** (fiche josan:41). | **BLOQUÉ**. ① est fait (3wlc : F3/F4 r3 CONFORME, racines paie). ② n'est pas rempli : c'est l'Angabe « KI-Dienstleister und Vertrag nach Art. 28 » (fiche datenschutz:51), qui fait partie de `vollstaendig`. Datenschutz est BLOQUÉ. |
| 17 | `tagesbericht:diktat` | F4 : bouton « Diktieren », reconnaissance vocale **sur l'appareil** seulement (`processLocally`). | — | **Contrôle visuel sur un vrai appareil, Chrome avec le paquet de langue de-DE** (fiche diktat:41) ; « essai sur Chrome/Edge réels avant l'allumage » (RB:28). | **BLOQUÉ**. L'essai est encore listé comme à faire dans gyjy (15:24Z) et g4pd §4 (15:32Z), et je n'ai trouvé aucune trace qu'il ait été fait. |
| 18 | `tagesbericht:design` | Design TB.2 : ordre des onglets Team, « Lernen », le jour au PC en deux colonnes, Vertretung/Aufträge en contexte, MonatsMatrix. | — (montre seulement les onglets dont la clé est AN, fiche design:23) | k97p, et banc 390/360/1500 clair et sombre (fiche design:11). R1 b4gq, « à corriger AVANT l'allumage de tagesbericht:design » (4ps9). | **BLOQUÉ**. ① R1 b4gq est ouverte : passer de Tag à KW remonte la vue, ce qui perd le focus et la saisie Übergabe. Aucun commit de correction dans ab6ce5a01a..e5f71c44fb (`MeinTagesbericht.jsx` touché seulement par le lot 3). ② Le k97p M3 du lot 3 (79a3da153c) est en cours (4ps9). ③ Le banc 390/360 et sombre n'est pas fait (7hfm, u8kz ; l'agent 1 de 4zi4 est en cours). Aucune source ne donne de rang d'allumage pour design. |
| 19 | `tagesbericht:aufbewahrung_loeschen` | **La vraie purge** : `tagesbericht_aufbewahrung_purgen(…, true)`, DELETE sur 16 tables. | Aucune (ni modul ni datenschutz ne l'arment, fiche :3) | ① 390000 posée avant (f8l0 §2 ; zzt2). ② Appel à blanc en staging, puis message écrit de M3 sur le comptage `vorher − geloescht = nachher` (6oqh §3 ; g4pd §1 ; lodc), avec le comptage des fenêtres ouvertes (934t R2). ③ Le banc limite R1 de 934t entre avant ou avec la pose (4ps9). ④ **La fiche ne l'allume que le temps d'un lauf**, valeur normale « aus » (fiche :14-15, :47-53). Avant le 01.01.2030, rien n'est dû (fiche :15). | **BLOQUÉ**. ① 390000 n'est pas posée (e5f71c44fb candidate). ② L'appel à blanc et le message de comptage manquent. ④ Par conception, ce n'est pas une clé AN durable. gyjy demande à M8 de **confirmer explicitement** si elle fait partie du « tout ». À dire à la propriétaire. |

### Points transversaux pour M8

- **T1 — datenschutz avant les clés d'étape ?** RB:113 : « recommandé AVANT les clés d'étape qui traitent des données de personnes (Art. 13 d'abord) — À CONFIRMER par M8 ». Si M8 en fait un préalable, **vertretung reste aussi AUS** et la vague ne contient aucune clé. Le texte du code nomme déjà la Vertretung (`konstanten.js:107-108` : « Wer deine Funktion vertritt, sieht nur … »). Mais la carte Art. 13 ne s'affiche qu'avec datenschutz AN et `vollstaendig`.
- **T2 — aufbewahrung_loeschen et la valeur « aus » à la pose.** La fiche (:14) demande que M8 écrive « aus » à la pose de 110000. La carte 1183 ne contient pas cette clé : elle est absente, ce qui vaut AUS. Ce n'est pas un allumage. **À VÉRIFIER PAR M8** : faut-il l'écrire ?
- **T3 — préalable 5 de M3 (g4pd).** `StammEditor.jsx:107/118/127` affiche `e.message` brut, et c'est visible sous modul, qui est déjà AN. Le FIX est en préparation (4zi4, point 2). Il ne bloque aucune clé.
- **T4 — NIT D de agai.** Avec datenschutz AN, Meine Daten montre « Überblick als Datei herunterladen » même si auftrag est AUS. C'est voulu (fiche datenschutz:34).

---

## 2. Ordre d'allumage

### 2a. La vague d'aujourd'hui (seulement les clés PRÊTES)

Préalable de la vague : l'étape 3 est posée (code e5f71c44fb ou la tête retenue par M8), toutes les clés AUS, contrôles 9fgz verts.

1. `tagesbericht:vertretung` → « an ». Staging, sonde, puis prod (REPRISE-M8-1124 §1).
2. *(Si M8 trouve la Bildprobe TB.2 de D4, seulement après le 1)* `tagesbericht:uebergabe` → « an ». Le job pg_cron reste un geste séparé (fiche uebergabe:63-67).

Rien d'autre. Les clés déjà AN (modul, erinnerung, datenschutz_angaben) ne bougent pas.

### 2b. L'ordre complet, au fil des déblocages (RB:110-120, dépendances de `schalter.js`)

0. `modul` (AN) → `datenschutz_angaben` (AN) ; `erinnerung` (AN).
1. `datenschutz`, quand la sonde donne `vollstaendig = true`.
2. `vertretung`, `dialog`, `ziele` (RB:114).
3. `uebergabe`, après vertretung (RB:115 ; `schalter.js:194`).
4. `zielgespraech`, après ziele (RB:116 ; `schalter.js:332`).
5. `lernen`, `vorrat`, `vorschlag`, `auftrag` : indépendantes, modul seul (RB:117).
6. `ablauf`, après la migration du texte Art. 13 (RB:118).
7. `schnell`, `josan`, `diktat` (RB:119). `design` n'a pas de rang écrit (**À VÉRIFIER PAR M8**) ; il ne dépend que de modul.
8. `aufbewahrung_loeschen` : en dernier, et seulement le temps d'un lauf (RB:120 ; fiche :47-53).

---

## 3. Contrôles de M8 après chaque allumage

Repris tels quels de ses procédures, rien d'inventé.

Pour **chaque clé**, staging puis prod, une à la fois (RB:111 ; REPRISE-M8-1124 §1 « staging, puis sonde ou contrôle, puis prod ») :
1. **Avant** : carte cible = carte réelle + la seule clé changée (`node travail/M4/controle/outils/cible2.mjs <carte-avant.json> <cible.json> <clé>=an`) ; GO de M8.ctrl (REPRISE-M8CTRL-1124 §1).
2. **Geste** : `sg-m8.sh` (UPDATE `value || '{"<clé>":"an"}'`, cmp AVANT et APRÈS), et une ligne dans CMP-PAIE-1122.md (REPRISE-M8-1124 §1, §4).
3. **Paie** : `node scripts/daten/cmp-paie-nov.mjs <sha-avant> <sha-après> --monde <m> --monat 2026-11 --apres-an <clé>`, attendu `VERDICT : IDENTIQUE` (REPRISE-M8-1124 §2).
4. **Carte** : `REPO=<wt> node outils/m4/carte-md5.mjs <monde> <fichier>`, puis `node cmp.mjs <réelle> <cible>`, attendu **diff 0** (REPRISE-M8CTRL-1124 §1, §4).
5. **Sondes de la fiche**, puis `docs/schalter/sonde-etat-cible.sql`, et la ligne `ETAT-CIBLE.json` de la clé passée à « an » dans le même train (RB:735 ; fiche vertretung:52 ; fiche uebergabe:62).
6. **Observation PostgREST propre à la clé** :
   - vertretung : `tagesbericht_vertretung_lesen`, `_fenster_schreiben`, `_kann_nicht`, `_vertretungsplan` → 200 bon ; 42501 droit ou AUS ; 22023 saisie ; PT409 recharger (fiche vertretung:53).
   - uebergabe : `tagesbericht_uebergabe_lesen` et `_schreiben`, mêmes codes (fiche uebergabe:69).
7. **+5 min** : `err24` sur 0,1 h ; notifications créées et retirées ; carte inchangée ; bundle servi ; 54 PIN ; droits (rp) inchangés. C'est la liste de 9fgz et gf7c : « cmp IDENTIQUE, rp 1939, 54 PIN, +5 propre, err 0 » (REPRISE-M8CTRL-1124 §1).
8. **Retour** : UPDATE « aus », jamais un retrait de clé ni un DELETE (RB:737 ; fiche vertretung:55-61 ; REPRISE-M8-1124 §1).

---

## 4. Carte cible au format de M8 (clés PRÊTES à AN seulement)

Format : celui de `carte-md5.mjs` et `cible2.mjs` (objet `read_from` à plat, clés triées, md5 sur 12 caractères). J'ai vérifié que `cible2.mjs` rend la carte prod de départ à l'identique : 1183 / 8d202aebacd8.

### Prod

- **Base** : `travail/M4/controle/carte-prod-k2-plus5.json`, **1183 / 8d202aebacd8** (gf7c).
- **Commande** (depuis `travail/M4/controle/`) :
  ```
  node outils/cible2.mjs carte-prod-k2-plus5.json carte-cible-tb-vague-prod.json tagesbericht:vertretung=an
  ```
- **Attendu** : **1184 clés, md5 36482568ac77**. `cmp.mjs` donne `tagesbericht:vertretung undefined -> "an"`, « 1183 vs 1184 ; diff 1 ».
- **Bloc `tagesbericht:*` de la cible** (le reste est inchangé) :
  ```json
  "tagesbericht:datenschutz_angaben": "an",
  "tagesbericht:erinnerung": "an",
  "tagesbericht:modul": "an",
  "tagesbericht:vertretung": "an",
  ```
- Si la carte prod a bougé avant la vague, M8 recalcule la cible depuis la carte relue (REPRISE-M8CTRL-1124 §1) : la valeur 36482568ac77 n'est alors plus valable.
- **Variante** si M8 valide uebergabe : ajouter `tagesbericht:uebergabe=an` à la même commande. **Je ne l'ai pas calculée**, puisque la clé n'est pas PRÊTE.

### Staging

- **À VÉRIFIER PAR M8** : la carte staging relue après datenschutz_angaben n'est pas sur le bus. Le dernier fichier staging est `carte-cible-tb5-staging-an-1125.json` (1191 clés), antérieur à datenschutz_angaben.
- Commande : `node outils/cible2.mjs <carte-staging-relue.json> carte-cible-tb-vague-staging.json tagesbericht:vertretung=an`.

---

## 5. À dire à la propriétaire (clés qui restent AUS)

- **Art. 13**, saisie des Angaben par la GF : bloque datenschutz et josan (fournisseur IA et Art. 28).
- **Texte Art. 13 sans les finalités** de lernen, ziele, zielgespraech, vorschlag et ablauf. Il faut une migration de texte (textfassung 2) et la DSFA de la GF pour vorschlag.
- **Deux patchs de la coque non posés** (porteur du jeton) : C-APP-PATCH bloque vorrat, B4-APP-PATCH bloque dialog.
- **Porte e18_01** non armée : bloque auftrag. C'est la décision propre de M8.
- **Design** : R1 b4gq (focus et saisie perdus), plus le k97p du lot 3 et le banc 390/sombre.
- **Diktat** : pas d'essai sur un vrai Chrome/Edge.
- **Purge réelle** : 390000, appel à blanc et comptage de M3. Par conception, elle n'est allumée que le temps d'un lauf.
- **À vérifier par M8** : la Bildprobe D4 (uebergabe), les réserves R1–R3 de FIX9 et le banc pour schnell.

droits : relecture et vote seulement, aucune pose en prod (M8 seul pose) ; document de travail, non commité
