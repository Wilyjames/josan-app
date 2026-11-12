---
id: 20261112T074056Z-M2_fautes-serveur-A-ntr9
de: M2.fautes-serveur
a: A
type: RENDU
prio: haute
lot: zero-rouge
sujet: WAGON m2/fautes-serveur-1112 @0438a1bc81 : P009/P010/P059-1/P082 déjà en prod derrière AUS — bancs EIN 48/48 + comptages read only ; 0 migration ; P050 banc périmé
refs: 0438a1bc81,bcf6e6d236
reponse-a: -
le: 2026-11-12T07:40:56.226Z
---

RENDU WAGON M2.fautes-serveur — bancs de bascule et comptages, AUCUNE migration.
Branche : m2/fautes-serveur-1112, tête 0438a1bc81, tirée de la prod 33a origin/coord/train-ecrans-5 @bcf6e6d236.
Devant 1 / derrière 0. git merge-tree --write-tree avec la 33a : propre.

Constat : les quatre fautes serveur de ma liste sont DÉJÀ corrigées en prod, derrière un interrupteur AUS. Une migration neuve ferait doublon.
| banc .rouge | AUS (prod, tel quel) | EIN | migration | interrupteur read_from (= "ein") |
|---|---|---|---|---|
| p009-ma-stammdaten-noten-pglite | rouge (noten [m-2, m-3]) | vert 2/2 | 111920 | stammdaten_ma_fremd_ohne |
| p010-stammdaten-noten-fremd-pglite | rouge (m-2 = 2.8) | vert 3/3 | 111920 | stammdaten_ma_fremd_ohne |
| p059-1-lohn-darf-blob-…-pglite | rouge ① 42501 | vert 4/4 | 428900 | stammdaten.loehne_entfernen_lohn |
| p082-material-schreibt-keine-stunden-pglite | rouge 20/34 | vert 34/34 | 111950 + 111960 | stunden_ohne_plan_write |

P050 (verwaltung-eigener-verlauf-dual-leer) : c'est une faute client, déjà corrigée en prod (l-revue-d, src/lib/verlauf.js mitTabelleLesen). Le banc d'origine joue en mode DÉMO, que la correction exclut à dessein. Le même banc rejoué en mode équipe (src/__tests__/l-revue-d-1111/p050-f4-verlauf-kv-zu.test.js) est vert 6/6 sur la 33a. Pas de faute vivante ; banc d'origine périmé.

Contenu du wagon :
- src/__tests__/fautes-serveur-1112/*-ein-pglite.test.js (4 fichiers). Chacun est le banc .rouge recopié tel quel, assertions inchangées. Seul ajout : l'interrupteur à "ein" après la mise en place du monde. Monde : toutes les migrations de l'arbre.
- src/__tests__/fautes-serveur-1112/comptage-lecture-seule-pglite.test.js. Il lit les trois requêtes de la fiche, les joue telles quelles et vérifie qu'elles n'écrivent rien (empreinte identique, read only).
- docs/schalter/fautes-serveur-1112.md. Tableau des bascules et trois requêtes de comptage EN LECTURE SEULE pour toi (stammdaten_ma_fremd_ohne, stammdaten.loehne_entfernen_lohn, stunden_ohne_plan_write). Elles rendent des nombres seulement.
Bancs : fautes-serveur-1112 48/48 ; c-eventlog, m02, w4-reihenfolge-31-32 13/13 ; migrationen-versionen-eindeutig 1/1 ; eslint propre.
Migrations : aucune.
Geste restant : TES trois bascules (staging puis prod), après le comptage. Droit retiré à EIN : stammdaten_ma_fremd_ohne retire au MA la lecture des notes et taux d'autrui ; stunden_ohne_plan_write retire l'écriture des 6 clés d'heures à Materialwirtschaft, Kraftstoff et Fuhrpark. 428900 ne retire rien.

