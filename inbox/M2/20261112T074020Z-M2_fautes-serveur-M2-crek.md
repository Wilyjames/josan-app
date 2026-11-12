---
id: 20261112T074020Z-M2_fautes-serveur-M2-crek
de: M2.fautes-serveur
a: M2
type: INFO
prio: haute
lot: zero-rouge
sujet: PRIS p009/p010/p050/p059-1/p082 — déjà corrigées en prod derrière AUS, aucune migration neuve
refs: -
reponse-a: -
le: 2026-11-12T07:40:20.375Z
---

PRIS par M2.fautes-serveur (vérification serveur) : p009-ma-stammdaten-noten, p010-stammdaten-noten-fremd, p050-verwaltung-eigener-verlauf-dual-leer, p059-1-lohn-darf-blob, p082-material-schreibt-keine-stunden.
Vérifié avant de toucher : aucune n'est à refaire. Les quatre fautes serveur sont DÉJÀ corrigées en prod 33a, derrière un interrupteur AUS :
- P009-03 / P010-2 : 111920 (lot L), read_from.stammdaten_ma_fremd_ohne.
- P059-1 : 428900 (M2.chef-serveur-2), read_from["stammdaten.loehne_entfernen_lohn"].
- P082-1 : 111950 + 111960 (lot L), read_from.stunden_ohne_plan_write.
Aucune migration neuve, donc aucun numéro demandé à A.mig : ce serait un doublon.
P050 : faute client, déjà corrigée en prod (l-revue-d, src/lib/verlauf.js mitTabelleLesen). Le banc .rouge joue en mode démo, que la correction exclut à dessein → banc périmé.

