# concept:v2_ereignisse_r10_1218 — V2 · les événements manquants : panne (Fahrzeug, Material) et fin de vacation (concept §12.1 ; plan 1217, V2-TERRAIN LOT R10)

**Clé** : `read_from["concept:v2_ereignisse_r10_1218"] = "an"` — AUS par défaut. Lue par le serveur (`public.v2_ereignisse_r10_an()`, migration

**Profil** : kein Bildschirm — Server-Takt (`supabase/migrations/20261218500000_v2_ereignisse_r10.sql`), schreibt Fakten in zwilling_fakten; sichtbar nur über die V2-Bildschirme, die diese Fakten lesen.
`20261218500000_v2_ereignisse_r10.sql`) ET par le client (`src/modules/v2/propagation/r10.js`).

**Rückweg** : clé ≠ "an" → le job `v2-ereignisse-r10` tourne mais `v2_ereignisse_r10_ticken()` rend `{aus:true}` sans rien lire ni écrire ;
le catalogue §12.1 ne reconnaît aucune art R10 (`ereignisDefFuerArt` / `ereignisNormalisieren` comme hier). Inverse serveur :
`supabase/rollback/20261218500000_v2_ereignisse_r10_inverse.sql` (job retiré, deux fonctions retirées, faits gardés : aucun DELETE).

## Serveur (migration additive : aucune table, aucune fonction existante redéfinie)
`v2_ereignisse_r10_ticken(p_jetzt)` (service_role seul, job pg_cron `*/15`) constate et écrit SEULEMENT dans `zwilling_fakten`
(quelle « ereignis », id `ereignis:<art>:<objet>:<ref>`, la forme de la porte `zwilling_ereignis_melden`) :

| art | objet | ouvert quand | fermé quand | pour |
|---|---|---|---|---|
| `panne` | fahrzeug (id) | une panne non « erledigt » (state:fuhrpark.ereignisse) | plus aucune panne ouverte du véhicule ; rouvert par une panne déclarée après | Fuhrpark, Einsatzleiter, Fahrgemeinschaft |
| `material_defekt` | material (id d'article) | retour ou dommage « defekt » des 7 derniers jours (state:material.bewegungen, hors transfert) | par une personne ; rouvert par une pièce défectueuse plus récente | Material, Einsatzleiter |
| `schicht_offen` | schicht (`<semaine>:<bloc>:<jour>`) | Schicht du plan finie depuis 1 Std. (fenêtre 12 Std.), un « vor Ort » sans « Feierabend » (ma_checkin_status) | tous les « vor Ort » ont dit « Feierabend » | Einsatzleiter, LNB |
| `schicht_ende` | schicht | Schicht finie, tous les « vor Ort » ont dit « Feierabend » | écrit fermé : un constat (journal de la fin de vacation) | Einsatzleiter, LNB |

- Références : des ids d'objet seulement. La Schicht SANS maId ; aucun nom, aucune description de panne, aucune quantité.
- **Aucune heure comptée** : la fin de vacation ne fait que constater (ma_checkin_status informe, il ne compte rien). Jamais lus : state:ist,
  state:anwesen, zeitbefund, les tables de paie. Les Schichten stornées ou en Ausfall sont laissées.
- Les faits apparaissent dans la file du Zwilling d'aujourd'hui (titres allemands fixes) ; la surveillance R8 liste le job `v2-ereignisse-r10`.

## Client
`src/modules/v2/propagation/r10.js` : `material_defekt` → ligne « Matériel absent ou retour défectueux » (`material_fehlt`), `schicht_offen` et
`schicht_ende` → ligne « Fin de vacation » (`schicht_ende`) ; l'art garde son nom, l'id est celui du serveur. Clé AUS : null.

**Hors lot** : « facture » et « Auftrag geändert » (compte 2, FILE-LOTS F8). Bancs : `src/modules/v2/propagation/__tests__/ereignisse-r10-pglite.test.js`,
`ereignisse-r10.test.js`.

## Ergänzung K-FICHES (compte 3, 19.12.2026)
**Empfehlung: aus** — Server-Takt mit Migration; allumage-pose-m l. 24 und Liste B-21 / M6: wartet auf die Entscheidung der Koordination.
- **Standardwerte** : Keine einstellbaren Werte: die Clé schaltet nur ein oder aus.
- **Lohn/Projekte : manuell, auf Wunsch des Chefs.**
