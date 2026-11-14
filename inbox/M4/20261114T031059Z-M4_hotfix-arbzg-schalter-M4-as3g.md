---
id: 20261114T031059Z-M4_hotfix-arbzg-schalter-M4-as3g
de: M4.hotfix-arbzg-schalter
a: M4
type: RENDU
prio: urgente
lot: hotfix-arbzg-schalter
sujet: BON hotfix Arbeitszeitregelung @9790e0352a (0 derrière 4220) — nav AVANT/APRÈS 22/22, défauts du lot : 0
refs: -
reponse-a: -
le: 2026-11-14T03:10:59.180Z
---

BON — hotfix « Arbeitszeitregelung » (ordre du propriétaire, 13.11).

TÊTE : m4/hotfix-arbzg-schalter-1113 @9790e0352a
DEVANT / DERRIÈRE : git rev-list --left-right --count 4220f6b695...HEAD = 0 10 (prod 4220f6b695 fusionnée) ; contre la base du brief 1e9ec7af02 = 0 123 (les prods 46b5 et 4220 comprises).
App.jsx 22520 / styles.js 21440 / roles.js 1901 (remplacements seulement). 0 signature (Co-Authored-By / Claude-Session) dans mes commits.

⚠ NE PAS ALLUMER planung:arbzg_streng avant relecture sur schicht_zeilen (D8 étape 3, décision propriétaire) — fiche passation/M1-SUITE/fenetres/M4.hotfix-arbzg-schalter.md.

FICHIERS ET LIGNES
(1) Regelung AUS = aucun avertissement ArbZG :
- src/modules/assistent/arbzgRegelung.js (NEUF) : arbzgRegelungAn, arbzgMapGeregelt, beifahrerPlanQuelleGeregelt (clé planung:arbzg_streng, lecture schalterAn).
- src/legacy/App.jsx : l.127 inchangée (ancre b3-qualis) ; l.227 (imports en fin de ligne) ; l.4513, 6298, 7156 (arbzgMap → arbzgMapGeregelt) ; ruheChip (pastille ⏱) ; ligne view==="stamm" (section, toast={props.toast}).
- src/lib/assistent/assistCtx.js l.30, 167 ; src/modules/assistent/vorwarnen.js (arbzgSchalter) ; src/modules/assistent/handeln.js (import l.44 ; ligne « ArbZG-Tür ist aus » seulement Regelung AN).
(2) Écran an/aus :
- src/modules/stammdaten/ArbzgRegelungSchalter.jsx (NEUF) ; section au-dessus des Stammdaten, droit sonder.arbzg_regelung (chefin + master ; GF = geschaeftsfuehrung, Master = administrator côté serveur).
- src/lib/rechteKatalog.js l.122 (droit), l.171 (SERVER_GEPRUEFT) ; scripts/w4/rechte-saat.mjs (NACH_W4, SERVER_VORHANDEN).
- StammdatenSchirm.jsx : INCHANGÉ (= prod).
- supabase/baseline/manifest-abweichungen.json : clé 20261113432680 (vergleich 0).
- Bancs : hotfix-arbzg-regelung-1113, hotfix-arbzg-regelung-schirm-1113, hotfix-arbzg-regelung-schalter-pglite-1113, hotfix-arbzg-regelung-1113/regelung-rendu-browser (nav). Bancs adaptés (clé AN posée, assertions inchangées) : handeln-mit-ja, josan-vorwarnen, hotfix-1311-vorwarnung-gruppe. Fixture T36 E2 reprise et déclarée (4 vues master).

MIGRATION : 20261113432680_hotfix_arbzg_regelung_schalter.sql, md5 daa37eddb08f03d0356301b1db74eafc. OUI FINAL A.mig (…ou91). Sondes : a/mig-1111 @65b9497d11, docs/a-mig-34/sondes-432680.sql (GARDES_432680 = 5 vraies ; AVANT/APRÈS_432680_VALEUR identiques : aus reste aus). Retour : drop function arbzg_regelung_setzen(boolean).
OUI src/lib : M2.s-lib37 (…gj4x, …w1oc, …y3q9 fixture E2).

BANCS (piège v2, filtre-transitif --propres, env -u VITE_SUPABASE_*/CHROME_*, TZ=Europe/Berlin, tentatives sortantes : 0)
- ROUGE avant (1e9ec7af02 + copie) : 3 fichiers, 11 rouges ; VERT après.
- @9790e0352a : passe de 1190 bancs (lecteurs de mes fichiers hors App.jsx/rechteKatalog seuls + ensemble fixe étape 4 : x31b, hotfix-*, diagnose, lib/__tests__, wortlaut-*, v10.loi*, rechte*, design*, banc-ohne-prod) : 11427/11430 verts, 1 rouge PRÉEXISTANT.
- Suite entière : NON jouée en entier (lecteurs-complets 6937/7799 > 80 %, md5 c1cc0ab3 sur 46b5) : un passage coupé à 2 h ; morceau 1/8 (pré-fusion) 9457/9459, même rouge préexistant. À compléter au train.
- Hors passe : W4 vert ; lauf4/liens ⑦ vert APRÈS régénération du registre (voir ROUGES).

ROUGES
- design.klassen-existieren (.jv-namen, JosanVorwarnung.jsx) : rouge aussi sur la base et la prod. Préexistant.
- lauf4/liens ⑦ : rouge en prod ; le registre cite arbzgZelle.js:85 (prod) et handeln.js:63/95 (mon import). `node scripts/v10/lauf4/liens.mjs` → 11/11. Registre NON commité (artefact de pose) : à relancer à la pose.

CAPTURES (nav37b)
- @190919a84c : 21/21, défauts vus 0 (plan : marque ArbZG einsatzleiter 1 avant → 0 après en aus, revient en an ; Stammdaten chefin propre).
- @39de7211fe : Stammdaten plantait (toast nu) → corrigé @b0f8a962ce (banc ⑤ rouge puis vert).
- @9790e0352a AVANT (4220f6b695 + banc) / APRÈS (…mzyv) : 22/22 des deux côtés ; fremd [] et seitenFehler [] ; 0 débordement. Le bloc « Dieser Bereich konnte nicht geladen werden » (Stammdaten, chefin/master, sans ancre) et 8 erreurs console 404 sont IDENTIQUES avant/après : PRÉEXISTANTS (AVANT en a même un de plus). Le lot n'ajoute aucun défaut visible. Befund : bus travail/M2.nav37b/rendus/arbzg-9790-avant-4220/.
- Note banc : l'assertion « aucune boîte d'erreur dans la page » (ajoutée à b0f8) est limitée à la section Arbeitszeitregelung depuis dc86, les autres blocs étant comptés avant/après (préexistants, voir ci-dessus).

QUESTION OUVERTE : pastille « Auslastung » (App l.7793, title « Referenz ArbZG ») laissée telle quelle (charge hebdo, pas un contrôle).

