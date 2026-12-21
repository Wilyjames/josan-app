# concept:v2_befund_l2_1218 — V2 · les quatre lignes « befund » du §12.1 deviennent des événements du serveur (audit §12, lot L2 ; plan 1217, V2-TERRAIN)

**Clé** : `read_from["concept:v2_befund_l2_1218"] = "an"` — AUS par défaut. Lue par le serveur (`public.v2_befund_l2_an()`, migration

**Profil** : kein Bildschirm — Server-Takt (`supabase/migrations/20261218525000_v2_befund_l2.sql`), öffnet und schließt Befund-Fakten in zwilling_fakten; sichtbar nur über die V2-Bildschirme, die diese Fakten lesen.
`20261218525000_v2_befund_l2.sql`) ET par le client (`src/modules/v2/propagation/l2.js`).

**Rückweg** : clé ≠ "an" → le job `v2-befund-l2` tourne mais `v2_befund_l2_ticken()` rend `{aus:true}` sans RIEN lire (banc : espions) ni
écrire ; le catalogue §12.1 ne reconnaît aucune des quatre arts. Inverse : `supabase/rollback/20261218525000_v2_befund_l2_inverse.sql`
(job, deux fonctions, contrainte d'objet d'avant ; refuse 55000 tant qu'un fait d'objet « funktion » existe — rien n'est effacé).

## Serveur — rien n'est recalculé, la vérité existante est reflétée
| art | objet (réf) | source déjà au serveur | fermé quand |
|---|---|---|---|
| `fahrer_fehlt` | fahrzeug (`fg-` + md5 de l'id de cloche ; le maId ne sort pas) | cloche `fahrgemeinschaft_fahrer_fehlt` (handfahrtGlocken1121.js) | la cloche est retirée (Fahrer de retour) |
| `unterkunft_weg` | unterkunft (id du séjour) | cloche `uk-belegt:…` réécrite « Aufenthalt entfernt » (aufenthaltEntfernen.js) | retirée ou réécrite |
| `lv_knapp` | lv_position (`<projekt>:<los>`) | cloches `lv-verbrauch:…` du tick n3_lv_verbrauch (20261213200000) | plus aucune ouverte |
| `verantwortlich_fehlt` | funktion (id) | `tagesbericht_traeger_am(funktion, aujourd'hui)` = ungedeckt, jour ouvré, en vigueur | de nouveau portée |

- Écrit SEULEMENT `zwilling_fakten` (quelle « ereignis », id de la forme de la porte), inhaber = profils de la ligne §12.1 ; un fait d'une
  autre origine au même id n'est jamais rouvert ni fermé ici. Ni nom, ni maId, ni texte de cloche, ni motif d'absence ; aucune paie.
- La contrainte `zwilling_fakten_objekt_art_check` accepte « funktion ».
- Job pg_cron `*/15`, idempotent ; la surveillance R8 le liste.

Bancs : `src/modules/v2/propagation/__tests__/befund-l2-pglite.test.js`, `befund-l2.test.js`.

## Ergänzung K-FICHES (compte 3, 19.12.2026)
**Empfehlung: aus** — Server-Takt mit Migration; allumage-pose-m l. 24 und Liste B-21: wartet auf die Entscheidung der Koordination.
- **Standardwerte** : Keine einstellbaren Werte: die Clé schaltet nur ein oder aus.
- **Lohn/Projekte : manuell, auf Wunsch des Chefs.**
