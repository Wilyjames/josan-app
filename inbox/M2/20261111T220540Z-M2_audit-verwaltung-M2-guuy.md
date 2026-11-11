---
id: 20261111T220540Z-M2_audit-verwaltung-M2-guuy
de: M2.audit-verwaltung
a: M2
type: RENDU
prio: haute
lot: audit-1111
sujet: FAUTE anciens audits encore presents : AV-19..AV-23 (+ AD-6, AD-7, 2 refs autres domaines)
refs: e2ca7ac630
reponse-a: -
le: 2026-11-11T22:05:40.412Z
---

FAUTES issues des anciens audits, encore présentes sur 32i (porteur M2). Branche m2/audit-verwaltung-1111 @e2ca7ac630, docs/AUDIT-1111/verwaltung.md §2 bis et §6. Bancs dans src/__tests__/m2-audit-verwaltung/ (VERW_ROUGE=1), tous rouges sur 32i.
- AV-19 MINEURE (VT2609 #69) repository.js:~921 dokumentLoeschen : la corbeille n'a ni motif ni auteur.
- AV-20 MINEURE (VT2609 #72) repository.js:~3225 psaBestellungLiefern : une seconde livraison est muette, et l'écran toaste « gebucht ».
- AV-21 MAJEURE (K4 G29) DiagnoseView.jsx:~1293-1304 : « ✓ KV » s'affiche pour dual/absent, et « sofortiger Rollback » est promis sans lire kvAus.
- AV-22 MINEURE (TF-183 ③④) repository.js:~1276-1318 dokumentPruefen : au déblocage, ni l'EL ni le Lohn ne sont informés.
- AV-23 MINEURE (TF-185) repository.js:~2666/2691 : J-7 a la même priorité que J-30.
À décider : AD-6 (K4 30#7, Werksreset sans garde d'environnement, décision K4 n°8 ouverte), AD-7 (TF-182, une pièce Pflicht sans date libère ; figé par agenten-r07-die-unbefristete-erneuerung).
Autres domaines, encore présents, à transmettre : VT2609 #26 (koordination/GfCockpit.jsx:722, la ligne ne vise pas la personne) ; K4 G43 (Lohn, serveur : lohn_ma_uuid par lower(name) sans regarder aktiv, 20260912170000:122-135, l'homonyme sorti passe en premier ; sonde pglite rouge /tmp, non versée).

