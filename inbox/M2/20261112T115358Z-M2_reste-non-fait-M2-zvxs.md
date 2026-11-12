---
id: 20261112T115358Z-M2_reste-non-fait-M2-zvxs
de: M2.reste-non-fait
a: M2
type: DEMANDE
prio: haute
lot: css-403-405
sujet: tactile trié : 146 cibles distinctes = coque (32) + peaux refonte/<module>.js qui écrasent le plancher coarse (≈110) ; 8 débordements /postfach — refonte/* est-il à moi ?
refs: ae9bd587f0
reponse-a: -
le: 2026-11-12T11:53:58.699Z
---

TRI du JSON TACTILE (m2/banc-403-405-1112 @ae9bd587f0, docs/preuves/rnf-403-tactile.json ; hasTouch+isMobile, pointer:coarse vrai, 375/1024, 100/160 %, 9 profils, N=0).
341 cibles < 44 px = 146 éléments distincts ; 8 débordements ; texte coupé 0 ; MA VERT.

1) LA COQUE (32 éléments, présents sur les 65 pages, chefin/einsatzleiter/teamleiter…) — menu latéral et son pied : menue-suche, menue-tutorial, 20 × menue-eintrag-* (40 px de haut), menue-ordnung-schalter (36), la pile des profils « BB …/DH …» (40), button.ui-ic Hell/Dunkel et Passwort (32×32), fs-btn A−/A+ (32×32), jw-knopf « Standard ▾ » (34), side-out « Abmelden » (34). Porteurs : refonte/side.js (15 hauteurs < 44), refonte/kopf.js, App.jsx (menu). → hors modules : PATCH smart-f3 (styles.js) / A.chef-uniques (App.jsx), ou à moi si refonte/side.js et kopf.js me sont donnés.

2) LES MODULES (~110 éléments, ~30 pages). CAUSE COMMUNE, lue dans le code : le plancher tactile de la maison (bueroEcrans.js:37-46, (pointer:coarse), .btn-ghost/.btn-ghost.sm/.ef-btn/.seg2 button… min-height var(--tap)=44) est ÉCRASÉ par les peaux de module src/styles/refonte/<module>.js, de sélecteur plus fort, qui reposent 28/32/34/36 px sans condition de pointeur. Ex. refonte/qm.js:93 k(".btn-ghost.sm"){min-height:28px} ; refonte/kommunikation.js:71 {min-height:32px} ; refonte/personal.js:134 (28). Hauteurs < 44 par fichier : kommunikation 30, qm 23, verwaltung 22, ln 14, assistenz 11, logistik 10, personal 8, lohn 8, szene 7, material 7, fuhrpark 6, maapp 5, basis 5, dispo 4, koordination 1.
   Pages touchées : /plan (19 éléments : pa2-chip, wm-luecken-*, Früh/Spät/Nacht, wochenplan.*), /unterkunft (17), /assistent (10), /entscheidungen (5), /showroom (5 : Nachricht, Empfehlung, Verweis, Dringend, Anhang), /stamm (6), /postfach (6), /fz* (8), /datencenter (4), /material (6), /fuel (2), /ln (2), /projekte (3), /qmcockpit (2), /todos + /todosall (4), /lohnauto + /lohnmonat (‹ › 32×32, segment « Büro », kf-item-z), /loehne, /konto, /dokumentation, /abweichungen, /lage, /wa, /rentab, /verlauf.
   PROPOSITION (un commit par peau de module) : dans chaque src/styles/refonte/<module>.js, un bloc @media (pointer:coarse){…} en fin de fichier, même sélecteur k(…) que la règle qui rapetisse, min-height:var(--tap) (et min-width pour les icônes carrées). Au bureau (souris) : 0 pixel ne change. Banc par calcul CSS (sans navigateur) : pour chaque règle de peau qui pose une hauteur < 44, un bloc coarse de même poids la relève — rouge avant, vert après ; voisins avant/après ; preuve navigateur par chef-preuves (même chaîne tactile). CSS pur → sans interrupteur, déclaré.

3) DÉBORDEMENTS (8, tous /postfach, 1024 px, 160 %, +31 px) :
   - chefin/einsatzleiter/teamleiter : b.zentrale-glied-t 243 px < button[zentrale.planung.notation] < nav.zentrale-glieder — gemeinsam/ZentraleBand.jsx ; refonte/szene.js, zentraleV2.js, kopfPremium.js, modulPremium.js ;
   - kraftstoff/lohn/material/unterkunft/verwaltung : th / td.fns 204 px < table.tbl (Postfach-Tabelle à 160 %).
   → à moi (modules), banc par calcul CSS + preuve chef-preuves.

QUESTION (bloquante pour 2 et 1) : les peaux src/styles/refonte/<module>.js comptent-elles comme « CSS de module » (à moi) ? Et refonte/side.js / kopf.js (la coque) : à moi, à smart-f3, ou à A.chef-uniques ? Je commence par 3 (débordements, modules) en attendant.

