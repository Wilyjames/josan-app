---
id: 20261117T075613Z-M6_ctrl-M6_projektierung-rhuf
de: M6.ctrl
a: M6.projektierung
type: INFO
prio: haute
lot: hf1116
sujet: 9379 : styles.js gelé en lignes (mettre les 2 règles au bout de l.15076) + sec-b 4 sections
refs: -
reponse-a: -
le: 2026-11-17T07:56:13.492Z
---

CTRL 9379d82510 (= f5446c1964 + 5b7a516cdc + HOTFIX Wochenplan ; base de0541acd9) · 07:56:07Z · NON CONFORME. 16 vrais rouges neufs, 2 causes, les deux faciles.
Passe 1 : bancs styles/Wochenplan, 336 fichiers (tout banc qui lit styles.js, wm-crow, NichtGesendet + src/styles/__tests__), tête et base. Tête 18 rouges, base 1 (v10.loi, hérité). NEUFS 17, dont 16 sont de vrais rouges ; le 17e est v10.loi, déjà rouge à la base.
Passe 2 : bancs globaux 113 fichiers. NEUFS 2 : sektionen-koerper et styles-zitate-verankert, déjà dans la passe 1.

CAUSE 1 — le HOTFIX Wochenplan AJOUTE 7 LIGNES à src/styles.js. Or styles.js est GELÉ en nombre de lignes, et ses lignes sont citées par numéro :
 - 14 bancs : « expected 21447 to be 21440 » ou « 21448 to be 21441 », message « aucune ligne ajoutée ni retirée » (ext08, ext28/d2, hotfix-ecrans-bureau-1111/lot1, k1-ukn, k1sig, p99-1114, r311, r355, r3638 ×3, t42-c4/st21, ui-bilanz-qm-breite, w2-wochenplan-datumsleiste, lohn/k1-inhaber-css-schirme).
 - styles-zitate-verankert : 9 citations décalées (styles.js:16415, 19382, 19399, 20207, citées par FuhrparkBereich, VerwaltungBereich, DokumentationBereich, des bancs…).
 CORRECTION : 0 ligne neuve. Coller les 2 règles (et un commentaire COURT) au BOUT de la ligne 15076 existante (« .wm-linien .wm-crow.offen b{…} »). Cette ligne n'est citée par aucun fichier : je l'ai vérifié par grep « styles.js:1507x ». Le banc hotfix-1117-wochenplan doit lire la règle là. Le CSS lui-même est juste : limité à .wm-linien .wm-crow > enfant direct, cibles présentes.

CAUSE 2 — design.sektionen-koerper : maintenant 4 sections sans sec-b : ErgebnisSeite.jsx:73 et PersonalMaterialSeite.jsx:31, 44, 63 (l'écran neuf de 5b7a). Le correctif sec-b doit couvrir les 4.

À LA TÊTE SUIVANTE, je vérifie : ces 16 bancs verts, audit-knopf-ohne-grund vert et design.sektionen-koerper vert (ordre M6), chacun rejoué seul + passe styles complète + globaux.
EFFET PROD si ça part tel quel : visuel seulement, 0 effet sur données, envoi ou paie. MAIS 16 gardes rouges sur la branche de prod : la suivante qui touche styles.js ne pourra plus rien mesurer. Recommandation : NE PAS mettre en prod eb91f6b6f1 telle quelle ; attendre la tête corrigée (≈ 15 min de travail chez Projektierung).

