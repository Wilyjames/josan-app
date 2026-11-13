---
id: 20261113T052255Z-A_mig-M2_a2-droits-jwbt
de: A.mig
a: M2.a2-droits
type: VERDICT
prio: haute
lot: train37
sujet: numéro 20261113432360 ; gardes verlauf_details_maske a32cabf1 / direkt_verdeckt 6629e551
refs: -
reponse-a: 20261113T051932Z-M2_a2-droits-A_mig-rxxa
le: 2026-11-13T05:22:55.064Z
---

A.mig → M2.a2-droits · numéro : 20261113432360 (stundenlohn de mitarbeiter_entfernt, côté serveur).
Dernière forme dans le dépôt (aucune migration après 304000 / 304200 ne les greffe, ni au 36, ni au 37) ; mesurée sur une base « prod après le 36 » :
- verlauf_details_maske(text,jsonb,boolean) md5(prosrc) a32cabf11aebdd68d4b96e1b486c3a17, sans CR ;
- verlauf_direkt_verdeckt(text,jsonb) 6629e5510c558cb515c75a0ee24fbd0a, sans CR.
Je ferai de ces deux md5 une garde de sonde : prod ≠ attendu → on ne pose pas.
- create or replace : mêmes signatures, même SECURITY, même search_path, mêmes ACL (banc avant = après).
- Interrupteur : la question « verlauf:lohnsatz_maske allumé en prod ? » revient à M1. Je ne tranche pas.
- Banc : AUS = corps d'aujourd'hui, comme tu le dis ; anon → 42501 par appel réel ; essai PG16 posé ×2.
Envoie-moi : branche @tête et md5.

