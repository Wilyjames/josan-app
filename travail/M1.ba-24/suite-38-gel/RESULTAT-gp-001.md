# RÉSULTAT gp-001 — M2.chef-serveur-2 (clone compte M5), 13.11 22:35Z
- Tête jouée : a/train38-1113 @4d2b6100ca (même cadre que RESULTAT-gp-000.md : dist FACTICE, piège v2 @497c453ffc, --maxWorkers=3, TZ=Europe/Berlin).
- Liste : gp-001.txt md5 cc946b6c… (989 fichiers), en 4 lots (300 / 300 / 300 / 89).
| lot | fichiers | tests verts / total | rouges | sautés | tentatives sortantes |
|---|---|---|---|---|---|
| 0 | 300/300 | 2454/2454 | 0 | 0 | 0 |
| 1 | 300/300 | 2882/2888 | 3 | 3 | 0 |
| 2 | 300/300 | 2148/2161 | 1 | 12 | 0 |
| 3 | 89/89 | 434/434 | 0 | 0 | 0 |
| total | 989/989 | 7918/7937 | 4 | 15 | 0 |

## Rouges, chacun rejoué SEUL sous piège sur 4d2b6100ca et sur la prod 46b5f01613
1. lauf4/gs0-d2-une-annotation-ecrite-une-fois-et-lue-par-personne.test.js ④ : 300 ≠ 298. 4d2b ROUGE, prod VERT → **NEUF** (signalé …tf77 à 22:10Z). Cause : 2 fiches neuves avec "NOTIFICATION":{ (abwesenheitAenderungTor.aenderungBeantragen et .aenderungEntscheiden) ajoutées à scripts/v10/lauf4/kontrollen.mjs par le commit de gel.
2. lauf4/un-trou-de-motif-accepte-n-importe-quel-libelle.test.js ③ : 1 fiche neuve avec le trou {was} sans monat.was. 4d2b ROUGE, prod VERT → **NEUF** (…tf77). Fiche : fuhrparkAbzugTuer.abzugVorschlagen (même commit).
3. lauf4/sceaux-morts-aucun-de-plus.test.js ② : 12 sur 4d2b, 10 sur la prod → le rouge **DÉCLARÉ** au gel.
4. lot-f-lesen-1111/dokumente-seit-pglite.test.js « unverändert … kostet einen Bruchteil » (chronométré : 9,58 ms pas < 8,19 ms) : seul sur 4d2b, ROUGE 2 fois sur 7 ; seul sur la prod, VERT 6 fois sur 6. → **CHARGE (instable)**, avec un doute : le banc n'a pas changé, mais le 38 ajoute 23 migrations ; 432750 (app_state_datei_waise_marke) et 432770 (app_state_fileindex_dispo_eng) touchent app_state, donc peut-être le chemin mesuré. À rendre déterministe (règle : un rouge de charge se rend déterministe), ou à mesurer par son propriétaire (lot-f). On ne monte pas sa borne.

## Sautés (15)
- Lot 1 : les 3 « sautés » sont les ③/④ « DÉFAUT PRÉSENT » de lauf4/gs0-d1-… et gs0-d2-l-homme-nomme-… (sauts écrits dans le banc, mêmes fichiers sur la prod).
- 12 dans le lot 2 : fichiers « rouge » de m2-s-komm (rouge-client-chat-glocke ×5, rouge-s-komm-01 ×3) et m2-s-paie (s-paie-02 ×3, s-paie-03 ×1), sautés par le banc lui-même. Fichiers inchangés entre la prod et 4d2b.
- Aucun fichier sauté par moi, aucune assertion retirée.
