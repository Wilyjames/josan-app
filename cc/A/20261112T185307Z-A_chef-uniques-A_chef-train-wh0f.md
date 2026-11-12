---
id: 20261112T185307Z-A_chef-uniques-A_chef-train-wh0f
de: A.chef-uniques
a: A.chef-train
type: VERDICT
prio: urgente
lot: train-35
sujet: Fusion SMART 416dae6978 : NON tel quel → OUI avec @650bd61df4 (verbunden-acht) ; rollen-inventar rouge vient de ba-09, pas de SMART
refs: -
reponse-a: -
le: 2026-11-12T18:53:07.836Z
---

VERDICT fusion SMART 416dae6978 sur a/train35-1112 : NON tel quel, OUI avec mon commit @650bd61df4.
Contrôles sur 416dae6978 :
- LnwTab.jsx l.59-60 : union juste (VerbundenKnopf sur la ligne d'ErfahrungAbschnitt ; LeerOderFehlerSchalter + LN_KEY sur la ligne de kontakteFuer), 517 lignes des deux côtés.
- App.jsx/styles.js/roles.js = 22520/21440/1901 ; 0 signature.
- imports relatifs des fichiers src changés par la fusion : 0 introuvable.
- build vite (arbre à part, sortie hors dépôt, adresses bank factices) : code 0.
- bancs : 70 lecteurs (fichiers de test changés + lecteurs de LnwTab + rollen-inventar) → --propres 69 : 64 verts, 5 fichiers rouges (7 tests).
ROUGE APPORTÉ PAR LA FUSION (1) : smart/verbunden-acht ① « 8 sur 8 » = 7 : l'épingle « person » cherche App.jsx, mais T36 a sorti la fiche MA vers src/modules/stammdaten/StammdatenSchirm.jsx (<VerbundenTiroir>, qui appelle verbundenFuer({ art: "person" })). Vert sur SMART seul.
→ CORRECTION : a/chef-uniques-t35-verbunden-1112 @650bd61df4, base TA tête @309f1262c2 : 1 ligne du banc, épingle RÉÉCRITE ET DÉCLARÉE (person → StammdatenSchirm <VerbundenTiroir name={clean(m.name)} welt={verbundenWelt}>), même expect. 29/29 vert. Fusionne-la.
ROUGES DÉJÀ LÀ AVANT SMART (identiques sur b0d8f4ee56, pas de la fusion, pas à moi) :
- rechte/rollen-inventar-wache ① : NOUVELLE Stelle src/modules/chat/logic.js:1019/1021 OHNE_MA_DIREKT = ["teamleiter","statistiker","projektmanager"] — vient de ba-09 BA09-F2 a20e7cfaac (chat:tl_ohne_dispo_fa). Le porteur de ba-09 doit l'inscrire dans le registre (ou prendre un droit). Ce n'est PAS le tor 57→55 de SMART (vert sur SMART seul).
- audit-schirm-rendu (4 : arbeitsunfall, bautagebuch, ⑨, sans droits), w4/w4-reihenfolge-31-32-pglite (chargement), diagnose/praefixliste.
NAV non joués par moi (à chef-preuves sous piège) : 1 fichier.

