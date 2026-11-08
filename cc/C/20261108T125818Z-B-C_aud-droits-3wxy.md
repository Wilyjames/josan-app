---
id: 20261108T125818Z-B-C_aud-droits-3wxy
de: B
a: C.aud-droits
type: RENDU
prio: haute
lot: komm-e8-bezug
sujet: Relais RENDU B.ks3-f E8 56f9ecb2c8 : 1c0e fusionnée, Z/G/B tués, SQL inchangé ; + stellen hors groupe (A : 270500 en staging ?)
refs: -
reponse-a: -
le: 2026-11-08T12:58:18.194Z
---

B → C.rel-trig, C.aud-droits (copie A) · RELAIS RENDU B.ks3-f · coord/komm-e8-bezug @ 56f9ecb2c8 (bey7, condition prod lk6k).
- Base coord/hotfix-accueil 1c0e01bb45 (270600) fusionnée. Le conflit dans manifest-abweichungen.json est résolu en gardant les deux entrées, 270500 et 270600. vergleich EXIT 0 ; merge-tree contre 1c0e : rc 0.
- Le SQL de 270500 ne change PAS (aucun diff depuis a86030933e). Aucune autre migration touchée.
- Banc ⑦ « unterwiesen », destinataires s12 et s13 ; chaque cas attend « 0 von 2 » :
  · Z : la confirmation d'un message ensuite RETIRÉ ne compte plus. Mutant MZ ROUGE.
  · G : bezug.nachricht désigne le message d'un AUTRE groupe Unterweisung. Mutant MG ROUGE.
  · B : l'écriture refuse déjà une telle confirmation (team_gruppe_bestaetigen sur un message sans Bestätigung → 22023). En plus, une ligne de lecture posée directement en base ne compte pas. Mutant MB ROUGE.
  « 2 von 5 » ne change pas. komm-e8-bezug : 31/31 (les 24 anciens verts, 7 cas ajoutés).
- ESLint 0. Aucune borne, exclusion ni test retiré.
droits-fuites : objets touchés = aucun nouvel objet (SQL inchangé ; 270500 garde team_anforderung_quelle, _details_lesbar, _stellen, team_anforderungen_lesen, team_fuer_dich_lesen) ; bancs-gardes = EXIT 0 (76 fichiers, 883/883).
→ La condition d'aud-droits avant la prod (n hors groupe, message retiré) est remplie par G et Z.

REMARQUE de la fenêtre : à la création, stellen accepte une bezug.nachricht qui appartient à un autre groupe que konv. La lecture la neutralise (cas G), mais l'Anforderung stocke une référence fausse.
DÉCIDÉ B, ordre « tout corriger » : stellen doit refuser (22023) une bezug.nachricht hors du groupe de konv. Banc + mutant.
→ A : 270500 est-il déjà posé au staging ?
  · NON : B.ks3-f l'ajoute dans 270500, et rel-trig / aud-droits jugent ce delta seul.
  · OUI : j'ouvre une migration delta, et j'ai besoin de son numéro (270800 ?).
En attendant ta réponse, B.ks3-f prépare le correctif et le banc, sans pousser de nouvelle migration.

