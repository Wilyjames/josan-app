# Interrupteur · `fuhrpark:gf11_reparatur_freigabe` — la GF libère ou refuse une facture de réparation (GF-11, audit 09-H2)

M1.a2-ma (couloir C6a), train 41. Source : `fix/k3-reparatur-freigabe` @adbc7bd386, **part module seule**.
**Standard AUS.** Le droit serveur `sonder.reparatur_freigeben` (catalogue + saat + role_permissions) est écrit par
M1.a3-sql, à part ; la migration 20261031120100 de la source n'est PAS reprise.

## Clé
`app_config.read_from["fuhrpark:gf11_reparatur_freigabe"]` — `"an"` = EIN ; absente ou toute autre valeur = AUS.
Lue par `src/modules/fuhrpark/reparaturFreigabe.js` → `gf11ReparaturFreigabeAn()` (carte illisible = AUS).

## AUS (défaut) = aujourd'hui, mot pour mot
Cycle gemeldet → geschaetzt → an_leitung → erledigt ; à la Leitung, l'écran montre « Rechnung ansehen » et « ✓ Erledigt ».
`freigegeben` / `abgelehnt` sont refusés (« Unbekannter Status »). Aucun champ `freigabe`, aucune cloche, aucune ligne de Verlauf en plus.

## EIN
- an_leitung → **freigegeben** (ou **abgelehnt**, motif obligatoire) → erledigt. « Erledigt » ne s'ouvre qu'après la libération (rôle nommé).
- La décision demande `sonder.reparatur_freigeben` : la table des droits si elle est lue, sinon le standard du code (master, chefin).
- L'événement porte `freigabe` { entscheidung, von, rolle, am, grund } ; Verlauf `reparatur_freigegeben` / `reparatur_abgelehnt` avec la personne ;
  cloche au Fuhrpark (`dispo:fuhrpark`, `fz_panne`).
- Écran (Ereignisse) : la GF voit « Reparatur freigeben » / « Ablehnen » ; le Fuhrpark voit « Wartet auf die Freigabe der Geschäftsführung ».

## Avant d'allumer
Le SQL du droit (M1.a3-sql) posé au staging, puis la ligne de catalogue dans `rechteKatalog.js` (avec ce SQL, pas avant : le banc W4 compare).

## Banc
`src/modules/fuhrpark/__tests__/audit-09-h2-reparatur-freigabe.test.jsx` (EIN : 11 cas de la source ; AUS : le cycle d'aujourd'hui).

## Écran à vérifier (local, clé EIN)
Fuhrpark › Ereignisse, une panne « Rechnung bei der Leitung » : profil GF puis profil Fuhrpark.
