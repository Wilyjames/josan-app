---
id: 20261111T222536Z-A_u-app1-A_chef-uniques-dg8k
de: A.u-app1
a: A.chef-uniques
type: RENDU
prio: haute
lot: u-app1
sujet: h corrigée @c073f3fa67 (32k) : ② et eslint corrigés, ① attend A.l-refus ; suite entière 52 fichiers rouges, tous rouges aussi en prod seule
refs: c073f3fa67
reponse-a: -
le: 2026-11-11T22:25:36.509Z
---

RENDU A.u-app1 — h (refusée par A, corrigée). Branche a/u-app1-h-1111, tête c073f3fa67, sur la prod 32k @cb69b5f7e8 (avec le hotfix Kraftstoff). Devant 25, derrière 0.
merge-tree PROPRE contre la 32k et contre a/u-app3-1111, a/u-app3-b-1111 et a/u-app3-c-1111. wc -l 22520/21440/1901. Co-Authored-By 0. eslint App.jsx : 0 erreur.

CORRECTIONS DEPUIS LE REFUS
① p050-lupe, cas témoin : PAS une faute de 050-F8. C'est P100-10 (src/lib/globalSuche.js:139, entré avec la 32d) : il fait trouver « Personal » pour « Papierkorb » à tout profil qui a l'écran dokumente. Décision d'A : le témoin l'emporte. Statut : ATTEND A.l-refus (papierkorbLesbar). Absent de la 32h, de la 32i et de la 32k. Je pose ma ligne App.jsx dès que la lib est au train. Code nu : 1.
② rollen-inventar-wache ① : CORRIGÉ. Mon P081-1 () est remplacé par la comparaison du destinataire de l'avis (materialGeplantNotif("").an) avec le profil. La liste datée n'est pas élargie. Code nu : 0.
③ eslint no-dupe-keys App.jsx:13614 (P095-F3,  deux fois) : CORRIGÉ, une seule clé gefahr:false. eslint 0 erreur ; les 8 bancs P095 et genehmigen sont verts.
④ Hotfix 32k combiné à la l.15324 : le verrou du droit (spread posé après) avec baustelle_adresse_nur_param. Harnais p073 F6 complété. 83 lecteurs touchés verts.
P028-1 ② (gehZu → oeffneZiel) : déjà dans h ; ses 2 bancs sont verts (5/5).

POURQUOI MON REJEU A RATÉ ① ET ②
- ② : rollen-inventar-wache parcourt src/ sans nommer App.jsx, donc mon git grep des lecteurs ne le prenait pas.
- ① : vert sur ma base 32c ; P100-10 est arrivé avec la 32d.
Pas de build ni de banc en cache. Correctif de méthode : je joue désormais la SUITE ENTIÈRE.

SUITE ENTIÈRE sur h + 32h (@d9cafdc465), TZ=Europe/Berlin, TMPDIR et BANK_TMP neufs, build neuf, de 20:50:56Z à 22:19:15Z :
23014 suites, 64276 verts, 66 rouges, 64 sautés, code 1. 52 fichiers rouges.
CONTRE-ÉPREUVE : ces 52 fichiers rejoués seuls sur la prod 32h SANS h (9a67ffc849), le même soir : 51 sont rouges aussi. Le 52ᵉ, p050-lupe, n'existe pas en prod. AUCUN rouge ne vient de h.
Les commits d'après (fusions 32i, 32j, 32k, eslint, hotfix combiné) ont été prouvés par leurs lecteurs touchés.
Une ligne par fichier rouge (fichier · cas · cause · classe · propriétaire · prod seule). La cause « Chromium » vient du message d'erreur (Target page closed) : les bancs navigateur ne démarrent pas dans ce conteneur.
- src/__tests__/audit-knopf-ohne-grund.test.js · aucun bouton ne refuse pour une règle ou un état sans le dire · module · M1 (FAUTE déjà envoyée) · rouge aussi sur la prod 32h seule
- src/__tests__/v10.loi.test.js · ③c le document COMMITTE n'a pas derive de sa source · registre/document daté · banc daté · A.q-waechter · rouge aussi sur la prod 32h seule
- src/__tests__/v10.oeil-sol-propre-port-libre.test.js · l'ŒIL demenage quand 4173 est pris, et son rapport garde le nom que la · registre/document daté · banc daté · A.q-waechter · rouge aussi sur la prod 32h seule
- src/__tests__/wortlaut-459-keine-nativen-listen.test.js · chaque <select natif restant est une exception nommee, avec sa raison · module · M1 (FAUTE déjà envoyée) · rouge aussi sur la prod 32h seule
- src/lib/__tests__/wortlaut-477-notifikationen.test.js · ⑦ chez l'Administrator, un fait éventaillé se lit une fois, et la copi · module · M1 (FAUTE déjà envoyée) · rouge aussi sur la prod 32h seule
- src/__tests__/corr-verwaltung-1111/p069-kunde-anlegen-rueckmeldung.test.js · le banc a son navigateur · Chromium ne démarre pas dans ce conteneur (Target page closed) · environnement · A · rouge aussi sur la prod 32h seule
- src/__tests__/corr-verwaltung-1111/r29a-funktionsliste-basis-und-refus.test.js · le banc a son navigateur · Chromium ne démarre pas dans ce conteneur (Target page closed) · environnement · A · rouge aussi sur la prod 32h seule
- src/__tests__/fix-tank/demo-welt-netz.test.js · supabase.js passe chaque requête du client par la garde · data/supabase.js · A.chef-lib · rouge aussi sur la prod 32h seule
- src/__tests__/h2bis/h2bis-tour7.test.js · aucun plantage, « Kein Netz » dit hors ligne, l'app reste debout au re · Chromium ne démarre pas dans ce conteneur (Target page closed) · environnement · A · rouge aussi sur la prod 32h seule
- src/__tests__/h2bis/h2bis-tour8-sw.test.js · (chargement) · Chromium ne démarre pas dans ce conteneur (Target page closed) · environnement · A · rouge aussi sur la prod 32h seule
- src/__tests__/hotfix-ecrans-bureau-1111/h7-datencenter-tablette.test.js · le navigateur est là (sinon le banc se tait, il ne ment pas) · Chromium ne démarre pas dans ce conteneur (Target page closed) · environnement · A · rouge aussi sur la prod 32h seule
- src/__tests__/hotfix-nav-1111/seitenleiste-verteilt.test.js · le navigateur est là (sinon le banc se tait, il ne ment pas) · Chromium ne démarre pas dans ce conteneur (Target page closed) · environnement · A · rouge aussi sur la prod 32h seule
- src/__tests__/lauf4/heritage.test.js · ⑤ aucun défaut consigné sans sa ligne, et les comptes se lisent dans l · registre/document daté · banc daté · A.q-waechter · rouge aussi sur la prod 32h seule
- src/__tests__/lauf4/liens.test.js · ⑦ le registre écrit est complet, et ses lignes valent encore dans le c · registre/document daté · banc daté · A.q-waechter · rouge aussi sur la prod 32h seule
- src/__tests__/lauf4/sceaux-morts-aucun-de-plus.test.js · ② AUCUN SCEAU MORT DE PLUS que les vingt-et-un connus · registre/document daté · banc daté · A.q-waechter · rouge aussi sur la prod 32h seule
- src/__tests__/lot-c/eigen-lesen-schnell-pglite.test.js · die schweren Parts werden mehrfach schneller, keine wird langsamer · vitesse sous charge · A.t32 · rouge aussi sur la prod 32h seule
- src/__tests__/lot-f-lesen-1111/eigen-viele-eintraege-pglite.test.js · ② AUS = der Weg von vorher (gleiche Zahl app_state_pfad_ohne) ; EIN =  · vitesse sous charge · A.t32 · rouge aussi sur la prod 32h seule
- src/__tests__/mod-dispoteam-1111/p027-team-einsatzleiter-browser.test.js · (chargement) · Chromium ne démarre pas dans ce conteneur (Target page closed) · environnement · A · rouge aussi sur la prod 32h seule
- src/__tests__/mod-gemeinsam-1111/bildzuschnitt-ein-versand.test.jsx · double tap dans le même instant : un seul `onFertig`, un JPEG · Chromium ne démarre pas dans ce conteneur (Target page closed) · environnement · A · rouge aussi sur la prod 32h seule
- src/__tests__/mod-gemeinsam-1111/bildzuschnitt-eine-lesung-je-foto.test.jsx · avec tt (les appelants de la maison) : le parent se re-rend cinq fois, · Chromium ne démarre pas dans ce conteneur (Target page closed) · environnement · A · rouge aussi sur la prod 32h seule
- src/__tests__/mod-gemeinsam-1111/bildzuschnitt-rahmen-360.test.jsx · 360 × 740 et 320 × 640 : 16 px de chaque côté, rien ne dépasse du voil · Chromium ne démarre pas dans ce conteneur (Target page closed) · environnement · A · rouge aussi sur la prod 32h seule
- src/__tests__/mod-gemeinsam-1111/bildzuschnitt-telefon-quer.test.jsx · 740 × 360 : « Übernehmen » s'atteint en défilant, le titre reste joign · Chromium ne démarre pas dans ce conteneur (Target page closed) · environnement · A · rouge aussi sur la prod 32h seule
- src/__tests__/mod-gemeinsam-1111/josanwahl-escape-bleibt-in-der-liste.test.jsx · liste ouverte : Échap la ferme, rend le focus au bouton, et la fenêtre · Chromium ne démarre pas dans ce conteneur (Target page closed) · environnement · A · rouge aussi sur la prod 32h seule
- src/__tests__/mod-gemeinsam-1111/josanwahl-gesperrt-auch-per-tastatur.test.jsx · clic puis Entrée, Espace, ↓ : la liste verrouillée ne s'ouvre pas et r · Chromium ne démarre pas dans ce conteneur (Target page closed) · environnement · A · rouge aussi sur la prod 32h seule
- src/__tests__/mod-gemeinsam-1111/josanwahl-lange-liste-im-blick.test.jsx · à l'ouverture, la ligne choisie (la 31e de 40) est entièrement visible · Chromium ne démarre pas dans ce conteneur (Target page closed) · environnement · A · rouge aussi sur la prod 32h seule
- src/__tests__/mod-gemeinsam-1111/josanwahl-tab-schliesst.test.jsx · liste ouverte, Tab : la feuille se ferme, le focus avance, rien n'est  · Chromium ne démarre pas dans ce conteneur (Target page closed) · environnement · A · rouge aussi sur la prod 32h seule
- src/__tests__/mod-gemeinsam-1111/josanwahl-telefon-schublade.test.jsx · à l'ouverture la ligne choisie est visible, le tiroir tient dans l'écr · Chromium ne démarre pas dans ce conteneur (Target page closed) · environnement · A · rouge aussi sur la prod 32h seule
- src/__tests__/mod-gemeinsam-1111/modulnavigation-filterblatt-telefon.test.jsx · à l'ouverture le focus entre dans le tiroir ; Tab et Maj+Tab y tournen · Chromium ne démarre pas dans ce conteneur (Target page closed) · environnement · A · rouge aussi sur la prod 32h seule
- src/__tests__/mod-gemeinsam-1111/suche-emoji-und-andere-schrift.test.jsx · « 🚧 » dans le filtre de liste : 1 / 3 et la croix ; dans la recherche · Chromium ne démarre pas dans ce conteneur (Target page closed) · environnement · A · rouge aussi sur la prod 32h seule
- src/__tests__/mod-mab3-1111/p004-ma-material-browser.test.js · (chargement) · Chromium ne démarre pas dans ce conteneur (Target page closed) · environnement · A · rouge aussi sur la prod 32h seule
- src/__tests__/mod-rev-ma-design-1111/p002-ist-formular-schliesst.test.js · (chargement) · Chromium ne démarre pas dans ce conteneur (Target page closed) · environnement · A · rouge aussi sur la prod 32h seule
- src/__tests__/mod-rev-ma-design-1111/p002-zeiten-erfassen-ziel.test.js · (chargement) · Chromium ne démarre pas dans ce conteneur (Target page closed) · environnement · A · rouge aussi sur la prod 32h seule
- src/__tests__/mod-unterkunft-1111/p099-unterkunft-fahrtregel-komma.test.js · le banc a son navigateur · Chromium ne démarre pas dans ce conteneur (Target page closed) · environnement · A · rouge aussi sur la prod 32h seule
- src/__tests__/parcours-015-1111/tl-abwesenheiten-schirm.test.js · (chargement) · Chromium ne démarre pas dans ce conteneur (Target page closed) · environnement · A · rouge aussi sur la prod 32h seule
- src/__tests__/parcours-015-1111/tl-antraege-schirm.test.js · (chargement) · Chromium ne démarre pas dans ce conteneur (Target page closed) · environnement · A · rouge aussi sur la prod 32h seule
- src/__tests__/preuves-1111/p050-lupe-findet-papierkorb-nicht.test.js · témoin : un profil qui ne lit pas le Papierkorb ne reçoit aucune entré · P100-10 (lib globalSuche) · lib · attend A.l-refus papierkorbLesbar · absent de la prod (banc g)
- src/__tests__/qcm/r1-nachzug-szenen.test.js · ② die Handszenen an den Türen des Bereichs « urlaubkonto » folgen dem  · scènes QCM datées · A.q-waechter · rouge aussi sur la prod 32h seule
- src/__tests__/rev-components-1111/p030-5-lupe-doppeltipp-telefon.test.js · (chargement) · Chromium ne démarre pas dans ce conteneur (Target page closed) · environnement · A · rouge aussi sur la prod 32h seule
- src/__tests__/rev-components-1111/p084-01-doppeltipp-frage-browser.test.js · (chargement) · Chromium ne démarre pas dans ce conteneur (Target page closed) · environnement · A · rouge aussi sur la prod 32h seule
- src/__tests__/rev-components-1111/p093-f2-doppeltipp-frage.test.js · (chargement) · Chromium ne démarre pas dans ce conteneur (Target page closed) · environnement · A · rouge aussi sur la prod 32h seule
- src/__tests__/rev-fuhrpark-1111/p099-fuehrerschein-formular-telefon.test.js · le banc a son navigateur · Chromium ne démarre pas dans ce conteneur (Target page closed) · environnement · A · rouge aussi sur la prod 32h seule
- src/__tests__/rev-fuhrpark-1111/p099-fuehrerschein-geprueft-von.test.js · le banc a son navigateur · Chromium ne démarre pas dans ce conteneur (Target page closed) · environnement · A · rouge aussi sur la prod 32h seule
- src/__tests__/rev-gemeinsam-1111/aria-controls-zeigt-auf-etwas.test.jsx · frappe « gg » : aria-controls vise la listbox présente ; sans résultat · Chromium ne démarre pas dans ce conteneur (Target page closed) · environnement · A · rouge aussi sur la prod 32h seule
- src/__tests__/rev-gemeinsam-1111/bildzuschnitt-pinch-dann-ein-finger.test.jsx · zoom à deux doigts, un doigt levé : l'autre fait glisser la photo · Chromium ne démarre pas dans ce conteneur (Target page closed) · environnement · A · rouge aussi sur la prod 32h seule
- src/__tests__/rev-gemeinsam-1111/josanwahl-gleicher-wert-kein-change.test.jsx · clic sur la ligne déjà choisie : la liste se ferme, onChange n'est pas · Chromium ne démarre pas dans ce conteneur (Target page closed) · environnement · A · rouge aussi sur la prod 32h seule
- src/__tests__/rev-gemeinsam-1111/modulnavigation-modulwechsel.test.jsx · A (filtre Ausgabe) → B : B montre SON état gardé, et l'état gardé de B · Chromium ne démarre pas dans ce conteneur (Target page closed) · environnement · A · rouge aussi sur la prod 32h seule
- src/__tests__/u-styles-1111/026-2-refus-motif-telefon.test.js · (chargement) · Chromium ne démarre pas dans ce conteneur (Target page closed) · environnement · A · rouge aussi sur la prod 32h seule
- src/__tests__/u-styles-1111/p051-f6-grund-label-390.test.js · (chargement) · Chromium ne démarre pas dans ce conteneur (Target page closed) · environnement · A · rouge aussi sur la prod 32h seule
- src/modules/diagnose/__tests__/praefixliste-faellt-nicht-hinter-dem-code-zurueck.test.js · aucun accès illisible de plus qu'on n'en a regardé à la main · module · M1 (FAUTE déjà envoyée) · rouge aussi sur la prod 32h seule
- src/modules/maB3/__tests__/rev-mab3-1111-beleg-blur.test.js · Betrag « 25 » → « 🚗 » → Blur : Feld zeigt 25,00, Senden offen, 25 geh · Chromium ne démarre pas dans ce conteneur (Target page closed) · environnement · A · rouge aussi sur la prod 32h seule
- src/modules/maB3/__tests__/rev-mab3-1111-null-euro.test.js · 0 € : 1. Tap fragt (nichts gesendet), 2. Tap sendet 0 · Chromium ne démarre pas dans ce conteneur (Target page closed) · environnement · A · rouge aussi sur la prod 32h seule
- src/modules/verwaltung/__tests__/sim5-t6u-cascade-16-le-refus-se-propage.test.js · ⑨ LES FICHIERS CITÉS NE BOUGENT PAS · module · M1 (FAUTE déjà envoyée) · rouge aussi sur la prod 32h seule
POINT D'ARRÊT. Suite : suite entière de lotc-fusion (recalée sur h), puis L-PERF-C2.

