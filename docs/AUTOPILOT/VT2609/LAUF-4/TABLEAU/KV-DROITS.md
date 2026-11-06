# KV-DROITS (LAUF 4, compte B, P1 droits Majeur) — B.kvdroits

Coordinateur : B (`session_013TyqLHg7pupmaGcFQaNCwD`). Relecteur : C.aud-droits.
Modèle : Opus 5.5, autorisé par le coordinateur (Wortlaut 559, message du 06.11).
Branche `coord/kv-droits`, base nommée **a1f95e4a4** (à rebaser sur la prod du train 23).
Source : alerte `20261106T211420Z-C_aud-droits-B-gu1v`, BALAYAGE-REGLES-KV.md (29baf9425).

## Livré

| Point | Règle | Correction | Banc (rouge sans le lot) |
|---|---|---|---|
| 1 | `state:unterkunft` « offen » (décision « projection » de 20261103180000, jamais faite) | projecteur `unterkunft` : ses maisons (id, name, adresse, kontakt, baustelle), SES séjours ; maId d'abord, nom en repli | P1 ×2 rouges, 1 légitime |
| 2 | `state:hinweise` « offen » | projecteur `hinweise` : les `<wi>_<bloc>` dont le Kasten (plan:index[wi]) porte sa cellule | P2 rouge, 1 légitime |
| 4a | `state:ist` : marque « ok » contournable (`abgleich`, `" ok"`, pause changée sous « ok ») | `app_state_ist_marke` (= lohn.js istMarke) greffée dans trg_15z, + pause | 3 rouges, 1 légitime (Sakra + équipe) ; « st ok » tenait déjà (20261104080000) |
| 4b | `state:wa`, `state:durchfuehrung` « norm » : graphie voisine d'une clé d'autrui | `norm` seul n'admet que le Nachzug (valeur déjà là sous la même clé normalisée) | 1 rouge, 1 légitime |
| 5 | `chatindex`, `fileindex`, `material.audit` « anhaengen » sans auteur ; `eventlog*` | arts `chat_beteiligt`, `datei_eigen` ; audit : maId d'abord, sinon `wer` ; eventlog, eventlog_tag_*, eventlog_archiv_tag_* → « gleich » | 4 rouges, 3 légitimes |
| 6 | repli par le nom quand l'entrée a un id : `material.bewegungen`, `nichtkonformitaeten.erklaerungen` | « ET de OU » : id d'abord, nom seulement sans id | 2 rouges, 2 légitimes ; `fahrgemeinschaft_probleme` tient (nur_neu) |

Migrations (jamais posées) : `20261108100000_kv_droits_projektionen.sql`, `20261108100100_kv_droits_schreibregeln.sql`.
Client : `src/lib/kvEigen.js` (+ unterkunft, hinweise). Outil : `scripts/rechte/zurueck-auf-27-10.mjs` (C1.b ne reprend pas ces deux parts, comme B1).
Bancs voisins ajustés (ils figeaient l'ancienne lecture) : s1 ×2, w4 rls-schreiben, lot-c eigen-lesen-schnell, rechte zurueck, u8 ma-eigen, w4-kv-eigen-adapter.

## Décisions (prises au niveau du lot)
- Sakra : garde son droit d'écrire toute sa Schicht (EXT-20) ; seule la marque qui entre au Lohn est fermée.
- `eventlog_stand` / `eventlog_archiv_stand` (« frei », compteurs) : laissés, sans personne ni contenu.
- Un index d'un fil ou d'une pièce NEUFS passe (lese_beteiligt / lese_datei disent « à lui » pour une clé absente).
- Limite : séjour / cellule SANS maId → jugé par le nom (deux homonymes le voient), comme droits-fuites B1.
- Greffes (pg_get_functiondef, motif unique) compatibles avec B1 de droits-fuites : banc vert dans le monde B1 aussi.

## État
- 06.11.2026 — LIVRÉ sur `coord/kv-droits`. Bancs : kv-droits 24/24 (KVD_ROT=1 : 13 rouges) ; avec B1 : 24/24 ; voisins 327/327.
