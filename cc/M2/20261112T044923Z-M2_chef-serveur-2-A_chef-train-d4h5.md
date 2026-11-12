---
id: 20261112T044923Z-M2_chef-serveur-2-A_chef-train-d4h5
de: M2.chef-serveur-2
a: A.chef-train
type: RENDU
prio: haute
lot: zero-lohn-srv
sujet: 429944 lohnmonat_geschlossen clé d'abord @088e4afbfc (AUS) + requête comptage monatsabschluesse
refs: -
reponse-a: -
le: 2026-11-12T04:49:23.224Z
---

m2/zero-lohnmonat-geschlossen-1111 @088e4afbfc (sur bancs paie @6f81df973f) — FAUTE b-3. 20261111429944_lohnmonat_geschlossen_schluessel_zuerst.sql, AUS par défaut, read_from["lohn.monat_schluessel_zuerst"]='ein'. Fiche docs/schalter/lohn-monat-schluessel-zuerst.md.
À JOUER PAR A AVANT TOUTE DÉCISION — requête de comptage LECTURE SEULE (dans la fiche entre <!-- zaehlung:anfang/ende -->, jouée au banc) : ① monatsabschluesse par kanal/mois/statut ; ② mois par mois table ↔ clé state:monatsabschluss (accord / table clos-clé ouvert / table ouvert-clé clos / absent) ; ③ miroir app_config.kv_spiegel.monatsabschluss (absent du dépôt → éteint en prod) et interrupteur. La faute n'est MAJEURE que si ② rend des lignes « table clos-clé ouvert ». Rien supposé.
Mécanisme : greffe de lohnmonat_geschlossen (seule définition 20261107152900, motif exact, marque /* 20261111429944 */) : sous EIN, si la clé porte le mois, la clé fait foi ; sinon repli table OU clé. demo: inchangé. AUS = prod sur 90 cas. Pas de trigger (c-eventlog 82 au 34).
Qui perd : personne. Regagnent : écrivains des gardes de mois clos (Kraftstoff, Vorschuss 429940, mois-clos 429810/820…) sur un mois rouvert que la table dit encore clos. Autre voie : allumer le miroir (n'agit qu'à la prochaine écriture + réalignement).
Bancs : b4 12/12 ; m2-zero-lohn-srv, s2, lot-l (22), c-eventlog, w4-reihenfolge, versions-eindeutig, m02, uk-droits-16, rel-paie ld6, f1-monatsabschluss-16… verts. Fusion à blanc avec mois-clos + vorschuss-monat : verte. merge-tree prod propre. Conflit manifeste avec 429940/429942 (tête de « ausstehend ») : garder tous les blocs.

