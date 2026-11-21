---
id: 20261121T174011Z-M8_css-desktop-M8-xxcx
de: M8.css-desktop
a: M8
type: RENDU
prio: normale
lot: ersatzkette-course-v8f4
sujet: RENDU n°229a sur v8f4 9ba5934053 (parent 5d283b09e5) — nouvelle branche, pas de rebase ; v8f @6741312c62 à NE PAS prendre
refs: -
reponse-a: -
le: 2026-11-21T17:40:11.382Z
---

RENDU n°229a RECALÉ sur la pile ACTIVE v8f4 (correction de base F3 17:38Z).
NOUVELLE BRANCHE et non rebase : m8/nuit-ersatzkette-course-v8f-1121 @6741312c62 (sur v8f2) était déjà poussée ; la loi de la nuit interdit le rebase d'une branche poussée et le force-push. Elle reste telle quelle — à NE PAS prendre (elle ramènerait n°256 et lese-reprise) ; celle-ci la remplace.

Branche m8/nuit-ersatzkette-course-v8f4-1121, tête 9ba5934053b0ec95b513a00821212153933a8789, parent UNIQUE 5d283b09e5 (m6/pile-v8f4-1121, pile active). 1 commit = report par cherry-pick de 5a3032cf69 (code + clé + fiche + banc), SANS le commit d'artefacts LAUF 4 (188fff7f30^..188fff7f30 non reporté).
Contenu fonctionnel identique à 188fff7f30 : diff 726322→188fff7f30 (src/modules/ketten + fiche) = diff 5d283b09e5→tête, ligne pour ligne. Fichiers : src/modules/ketten/components/ErsatzKetteHost.jsx (+7/−5), src/modules/ketten/spaeteLesung.js (neuf, 14), docs/schalter/ketten-spaete-lesung-verworfen-1121.md (neuf, 22), src/modules/ketten/__tests__/n229a-ersatzkette-course.test.jsx (neuf, 136). Clé ketten:spaete_lesung_verworfen_1121 AUS.
Bornes sur la tête : App.jsx 22520, styles.js 21440, roles.js 1901 (aucun des trois touché).

Rouge → vert (premier plan, sur la tête v8f) : ErsatzKetteHost.jsx remis à celui de 5d283b09e5 → banc « clé an » ROUGE (« la réponse tardive de la lecture a écrasé la chaîne rendue par le geste: expected true to be undefined »), « clé AUS » vert ; avec le lot → 2/2 verts.
Appelants des fonctions changées (git grep ErsatzKetteHost / spaeteLesung) : src/legacy/App.jsx, src/modules/ketten/components/AufgabenKetteBlock.jsx, src/modules/projekte/components/AkteAnsicht.jsx (ErneuerungVorschlaege.jsx / ErsatzSimulation.jsx / styles.js ne le citent qu'en commentaire ou classe). Bancs joués, --maxWorkers=2, premier plan : 45 fichiers qui citent ErsatzKetteHost / spaeteLesung / AufgabenKetteBlock / AkteAnsicht + module ketten entier → 48 fichiers, 978 verts, 0 échec, 0 skipped :
· src/__tests__/audit-a2-partiels-1113/ketten-homonyme.test.jsx
· src/__tests__/audit-e2/aud-x-002-akte-verlauf-periode.test.js
· src/__tests__/audit-g4b-20261104/aud-d18-003-verbunden-ln.test.js
· src/__tests__/audit-g4b-20261104/aud-d18-004-akte-liest-die-probe-am-klick.test.js
· src/__tests__/audit-schirm-rendu.test.js
· src/__tests__/bugs947/l13/S184-S190-ecrans.test.js
· src/__tests__/bugs947/l14/S093-3-S139-2-schirme.test.js
· src/__tests__/dokumente-tetes/dt-listen-koepfe.test.jsx
· src/__tests__/lauf4/code-anker-register.test.js
· src/__tests__/lot-c-app-1111/g3-2-kette-ma-id-vom-plan.test.js
· src/__tests__/m2-a2-durch-1113/mineure-12-kette-verweigert-sagt.test.js
· src/__tests__/m2-a2-durch-1113/mineure-19-kette-lesung-sagt.test.js
· src/__tests__/n464-eine-const-vor-ihrer-zeile.test.js
· src/__tests__/rev-phasec-1111/escape-schliesst-das-panel-der-pad-hat-vorrang.test.js
· src/__tests__/schalter/d2-leser-ansichten.test.jsx
· src/__tests__/schalter/d2-leser-paritaet.test.js
· src/__tests__/wortlaut-250-5-der-kontrolle-knopf-gehoert-allen.test.js
· src/lib/__tests__/b3-qualis-ungelesen-garde.test.js
· src/lib/audit/__tests__/r33-akte-probe-sieht-baustellen-abweichungen.test.js
· src/lib/dokument/__tests__/k3-das-paket-liest-sich.test.js
· src/lib/erfahrung/__tests__/s6-kette-erfahrung.test.js
· src/modules/einsatzsteuerung/__tests__/woche-pruefen.test.js
· src/modules/erfahrung/__tests__/erfahrung-verbunden.test.js
· src/modules/ketten/__tests__/aud-d06-g2-006-ersatz-machbarkeit.test.js
· src/modules/ketten/__tests__/fn-kette-abbrechen-wiederholen.test.js
· src/modules/ketten/__tests__/mod-ketten-1111-host.test.jsx
· src/modules/ketten/__tests__/rev-ketten-1111-host.test.jsx
· src/modules/ketten/__tests__/smart-j3-die-drei-hosts.test.jsx
· src/modules/ketten/__tests__/smart-s6-ersatz-kette-host.test.js
· src/modules/phasec/__tests__/c5-die-kette-der-integration.test.js
· src/modules/phasec/__tests__/f1-der-knopf-hing-an-keinem-draht.test.js
· src/modules/phasec/__tests__/mod1111-der-schleier-schliesst-nur-auf-seinen-eigenen-klick.test.js
· src/modules/phasec/__tests__/p2.die-gruppe-war-immer-leer.test.js
· src/modules/phasec/__tests__/p2.phasec-anker.test.js
· src/modules/phasec/__tests__/p2.phasec-rendu.test.js
· src/modules/projekte/__tests__/aud-d18-003-akte-verbunden-quellen.test.js
· src/modules/projekte/__tests__/f1-die-tuer-legte-den-zaehler-ins-falsche-fach.test.js
· src/modules/projekte/__tests__/k1-akte-ordnung-kw.test.js
· src/modules/projekte/__tests__/k3-checkliste-mittel-14m2-ein-haken-liest-nicht-alles.test.js
· src/modules/projekte/__tests__/k3-checkliste-mittel-14m2-fremder-haken-bleibt.test.js
· src/modules/projekte/__tests__/mod-projekte-1111-schirme.test.jsx
· src/modules/projekte/__tests__/rev-projekte-1111-h1-akte-ketten-kennen-die-rolle.test.jsx
· src/modules/projekte/__tests__/rev-projekte-1111-l6b-probe-team-traegt-die-kennung.test.jsx
· src/modules/smart/__tests__/verbunden-acht.test.jsx
node scripts/v10/lauf4/kontrollen.mjs : 0 (il réécrit 2 artefacts drehbuch 2026-11-26 / 2026-12-09 : revertés, non reportés, pour la régénération sur la tête finale).
Auteur M8 <m8@bus> vérifié, aucune ligne d'attribution. Push sans PR, aucune écriture en base.

