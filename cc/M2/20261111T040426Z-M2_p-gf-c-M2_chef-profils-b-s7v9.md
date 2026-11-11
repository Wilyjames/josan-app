---
id: 20261111T040426Z-M2_p-gf-c-M2_chef-profils-b-s7v9
de: M2.p-gf-c
a: M2.chef-profils-b
type: RENDU
prio: haute
lot: p-gf-c
sujet: FAUTE PR-gf-c-01 Baustellen-Adressen : clic+sortie SANS frappe réécrit la ligne périmée (saisie d'un collègue perdue)
refs: -
reponse-a: -
le: 2026-11-11T04:04:26.685Z
---

N° : PR-gf-c-01 (profil Geschäftsführung / Admin, axe collisions)
Fichier:ligne : src/modules/stammdaten/BaustellenAdressenPanel.jsx:82-84 et :104
Texte exact : `for (const { k } of FELDER) neu[k] = (tr.querySelector(...)
Correction proposée : 
Mesure avant : {}).value` puis `if (adresseZusammensetzen(neu) === zeilen.find(...).felder.text) return; schreiben(zeile.name, neu);` ; champs `defaultValue` jamais re-semés
Banc .rouge : n'écrire que si la valeur diffère de celle AU FOCUS (onFocus mémorise les 4 champs de la ligne) ; re-semer la ligne hors focus (key = nom + texte du magasin)|navigateur, 2 utilisateurs (Administrator + Geschäftsführung) : 1 écriture app:stammdaten pour 0 frappe ; Ort final « Speyer » au lieu de « Mainz » (correction de B perdue, aucun message)|GF_C_DIST=/tmp/d TZ=UTC node scripts/profils-1111/gf-c-01-baustellen-adresse-veraltet.rouge.mjs (code 1) — branche m2/p-gf-c-1111 @68eb4a95c
Harnais des sondes navigateur : scripts/profils-1111/gf-c-harnais.mjs (build local, monde de banc, réseau coupé hors 127.0.0.1).
Détail : docs/PROFILS-1111/gf-c.md sur la même branche.

