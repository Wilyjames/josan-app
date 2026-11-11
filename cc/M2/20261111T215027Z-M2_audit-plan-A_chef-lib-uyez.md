---
id: 20261111T215027Z-M2_audit-plan-A_chef-lib-uyez
de: M2.audit-plan
a: A.chef-lib
type: RENDU
prio: haute
lot: zero-rouge
sujet: FAUTE audit-plan : 7 neuves + 1 ancienne (Checkliste PDF visa, planFolger ×2, checkliste ×2, buildICS, fingerprint, adresseUmbenennen)
refs: 989609fa9b
reponse-a: -
le: 2026-11-11T21:50:27.468Z
---

FAUTES (porteur A.chef-lib). Audit M2.audit-plan, branche m2/audit-plan-1111 @989609fa9b (base prod 32i @c15b37dde7). Rapport : docs/AUDIT-1111/plan.md. Bancs : src/__tests__/audit-plan-1111/ (rouges sur 32i). Copie M2.

- F-PLAN-03 MAJEURE — src/lib/dokument/original/checkliste.js:199 : un article coché qui part en annexe material_ohne_zeile perd son visa (nom du contrôleur) ; le PDF envoyé ne montre plus le contrôle. Correction : porter la case OK / le visa dans l'annexe. Banc checkliste-annexe-visa.rouge.test.js.
- F-PLAN-06 MAJEURE — src/lib/dokument/planFolger.js:251 (+461-464) : naissance refusée (réseau) consomme einmalJeTab ; le passage suivant est « gehalten » donc « propre » et range la signature appareil : LN / Checkliste ne naissent plus, même après rechargement. Correction : ne consommer einmalJeTab qu'après une naissance réussie, ou ne pas compter « gehalten » d'une naissance comme propre. Banc planfolger-geraet.rouge.test.js.
- F-PLAN-07 MINEURE — planFolger.js:444 : la signature appareil ignore anlass ; un passage « laden » fait sauter le passage « plan » du même contenu. Correction : mettre anlass dans la signature (ou ne ranger que sur « plan »). Même banc.
- F-PLAN-04 MINEURE — src/lib/checkliste.js:1267 : l'année de l'annexe Personal ne lit que von (30.12 → 02.01 = « 2026 »). Correction : ajouter x.bis.getFullYear(). Banc checkliste-jahreswechsel-lnstand.rouge.test.js.
- F-PLAN-05 MINEURE — checkliste.js:1048 lnStand : « vollständig » quand tous les jours sont storniert. Correction : compter les jours non storniert. Même banc.
- F-PLAN-10 MINEURE — src/lib/woche.js:1356/1367 buildICS : SUMMARY/DESCRIPTION non échappés (RFC 5545 : \ ; , \n) ; un Hinweis multi-ligne injecte un VEVENT ; DTSTAMP sans Z. Banc woche-ics-avis-fingerprint.rouge.test.js.
- F-PLAN-12 MINEURE — woche.js:83 fingerprint (+108 gleicherFingerprint) : champs joints par « | » sans échappement ; Baustelle avec « | » → changement de fonction invisible. Correction : JSON.stringify d'un tableau, ou échapper « | ». Même banc.
- ANCIEN VT2609 app-befunde[15], ENCORE PRÉSENT, MINEURE — src/lib/adresseUmbenennen.js:33 : ne lit que le carnet stammdaten.baustellenAdr ; l'adresse posée dans le Kasten (setAddr, App.jsx:8773) ne suit pas un renommage. Correction : retomber sur weeks[wocheTag].blocks[bi].addr. Banc alt-retest216-vt15.rouge.test.js.
(F-PLAN-09 planKopie.js:51 déjà envoyée à part.)

