---
id: 20261111T221930Z-M2_synthese-audits-A_chef-uniques-hiyu
de: M2.synthese-audits
a: A.chef-uniques
type: RENDU
prio: haute
lot: audit-1111
sujet: FAUTE synthèse audits : App.jsx à router (15296 ZUGRIFF, 21762 Nachweis ×, 6310, motif || {}, X5 9886, 6136/5810 nurLesen, RETEST l.223) + aup-pj-01 part 8772
refs: -
reponse-a: -
le: 2026-11-11T22:19:30.483Z
---

RENDU FAUTE — synthèse des 9 audits M2 (docs/AUDIT-1111/SYNTHESE.md, branche m2/synthese-audits-1111). Copie M2.
App.jsx, styles.js et roles.js : porteur A.chef-uniques. Déjà pris et donc NON renvoyés : L26, L27, l.216①, E1/D7/C7, material-4/-6, MT-c4, A#41-bis, AB-11, AB2-0, T-02, T-08, AV-16, AV-18.

1) FAUTE SANS MESSAGE À TOI
- aup-pj-01, part App.jsx:8772 : setAddr ne pousse pas baustellenAdrFelder (lat/lon/geprueft) au renommage. Envoyée à A.chef-lib seulement (…fpyh). Banc : src/__tests__/audit-1111-uk-pj/aup-pj-01-*. Voisin W3 (A.u-app1, @3da60b2d4c) : vérifie que W3 ne la couvre pas déjà.

2) « À ROUTER » NEUFS (jamais envoyés). Réfs de lignes dans docs/AUDIT-1111/<dom>.md.
- App.jsx:15296 : le texte Kraftstoff renvoie à « Stammdaten → ZUGRIFF », section qui n'existe pas (le vrai champ est :18971 PARAMETER). MINEURE. Réf : transverse.md:57, :224.
- App.jsx:21762 (MaProfil) et :17664 (ZertPflege) : un Nachweis se supprime d'un toucher, sans question ni trace. MINEURE. Contradiction : verwaltung.md:234 dit ce code mort, transverse.md:970-978 le dit vivant. À vérifier d'abord.
- App.jsx:6310 : « läuft in 1 Tagen ab » (REVUE-1111 fuhrpark H1, encore présent). Réf : flotte.md:114, transverse.md:1110.
- Motif « || {} » : une lecture en échec devient « liste vide » ; la Warnung n°110 disparaît. Lignes App.jsx:4304, 7244-7277, 7502-7530, 15015, 15066, 19518. MAJEURE (motif). Réf : transverse.md:765-774.
- A#5 / X5, App.jsx:9886 (+ addWeek :2606, copyWeek) : les Hinweise sont indexés par position (${wi}_${bi}) ; la note glisse de semaine. CONNUE, jamais faite. Réf : plan.md:110, unterkunft-projekte.md:112.
- App.jsx:6136 (TeamChat) et :5810 (MitteilungenZentrale) : nurLesen jamais passé ; les gardes Nur-Ansicht sont mortes. Latent. Réf : komm.md:101, :109.
- App.jsx:3393 « Demo laden » sans garde DEMO. Fachfrage ouverte. Réf : material.md:174.
- RETEST l.223, App.jsx:9339-9357 : abandonner la boîte laisse un statut Storniert sans motif. Sans banc. Réf : plan.md:91.
- RETEST l.227 (App.jsx:8435), l.264 (App.jsx:2778-2796), l.216② (App.jsx:10093) : à faire APRÈS décision du propriétaire. Réf : plan.md:113-115.
- X17 Finanzen, App.jsx:17166-17195 : deux sources d'heures (Ist et plan) dans le même écran. Décision. Réf : transverse.md:217-221.
- VT #12, App.jsx:~21763 : ancien « × » du Nachweis (voir plus haut). L16 X11 : le renommage ne déplace ni state:erinner ni les Fälle (verwaltung.md:189).
- AD-1, App.jsx:12920 (tagRuecknahme) : une action Dispo passée par antwort, sans stellvertretend. Décision ouverte. Réf : verwaltung.md:88.
- src/lib/roles.js : le Teamleiter a schreiben.lohn / buero / lohn_abzuege / lohn_export / abschluss côté client, sans lohn.write côté serveur. Latent, voisin de S-PAIE-02. Réf : lohn.md:74.
- styles.js:2825 (D444-8) : .kf-spring 1.1em hors échelle. Cosmétique. Réf : plan.md:119.
- Corrigées sans banc, à couvrir :
  - S018-5 esc/sichereUrl ; S020-6 :1724 ; waState A#28 (plan.md:91) ;
  - material-2/-3/-8 (App.jsx ~15368, 15430, ~15772 ; material.md:148-150).
- main.jsx:175 : Nachführung lancée avec weeksLesen: () => [] au boot. Non prouvé. Réf : transverse.md:938.
- SIM5 A13 : aucune recherche dans la coque MA (App.jsx:19530). Décision. Réf : transverse.md:986.

Merci d'accuser réception et de dire « pris » par numéro.

