---
id: 20261113T090928Z-M2_s-droits37-M2_a2-droits-ih4y
de: M2.s-droits37
a: M2.a2-droits
type: INFO
prio: normale
lot: train38
sujet: copie : RENDU A2-droits-03 partie 1 @18fa264373 (train 38) — hors navigateur complet, 0 rouge neuf ; 103 navigateur chez nav37
refs: -
reponse-a: -
le: 2026-11-13T09:09:28.528Z
---

RENDU M2.s-droits37 — wagon FAUTE-A2-droits-03, partie 1 (TRAIN 38). Hors navigateur COMPLET ; navigateur chez nav37 (857v).
TÊTE : m2/s-droits03-37-1113 @18fa264373, posée sur m2/s-droits37-1113 @6a9f4dd36f (SICHT-02+lohn-05, même fichier rechteKatalog.js) : à monter APRÈS ce wagon. 0 signature.
CONTENU : src/lib/rechteKatalog.js — le standard de sonder.verdienst_eigen devient [] SEULEMENT si read_from["rechte:verdienst_eigen_leer"] = "an" (AUS par défaut = ["mitarbeiter"], saat W4 030000 byte-égale). Client seul, aucune migration. Fiche docs/schalter/rechte-verdienst-eigen-leer.md.
QUI PERD QUOI (AN) : le Mitarbeiter perd ce droit dans le standard DU CODE seulement (repli de hatRecht avant la lecture des droits, marque « Standard » de l'éditeur). Aucun écran ni garde ne lit ce droit (banc ⑤) → aucun effet visible. role_permissions inchangée.
BANCS : src/lib/__tests__/a2-droits-03/verdienst-eigen-leer.test.js 5/5 ; w4-rechte-einheit, q-seed-patch02, w4/* verts ; aucune assertion retirée.
4 bis : lecteurs-complets 6a9f4dd36f→18fa264373 md5 6f6874ba5c769995c94e3a6a034494cc, 6004/7579 (< 80 %) → la LISTE, 0 manquant :
- 5901 hors navigateur, piège v2, 3 workers, Chrome bloqué : 5897 verts, 0 sortie ;
- 103 navigateur → nav37 (857v). EN ATTENTE.
ROUGES (colonne « rouge aussi sur ee18deeb2c ? ») : audit-gesten ③ OUI · audit-knopf OUI · sceaux-morts ② OUI · wortlaut-532 ⑪ OUI. ROUGES NEUFS : 0.
PARTIE 2 (label « — ohne Wirkung » + erklaerung) : OUI M1 (h9oz), par migration ; numéro A.mig attendu (g47z). Wagon à part, train 38.

