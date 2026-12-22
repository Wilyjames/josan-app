# concept:v2_lv_ursache_reichweite_1222 — LV-Alarme: eine Ursache, ein Fall, mit den betroffenen Schichten (concept §4.2, C2-KONZEPT-RESTE P1)

**Clé** : `read_from["concept:v2_lv_ursache_reichweite_1222"] = "an"` — AUS par défaut. Client seulement, aucune migration. Dans la liste des Entscheidungen, elle agit avec `concept:v2_lv_ursache_1220` (AN en prod) ; dans le sens LV-Wächter, avec `concept:lv_waechter_1214`.

**Profil** : Projektmanager und Geschäftsführung (wer die LV-Alarme heute sieht). Rechte unverändert.

**Rückweg** : clé ≠ "an" → la liste et le sens sont identiques à hier, rien de plus n'est calculé. Ce qui reste en base : les constats déjà publiés par le sens ; ils se ferment d'eux-mêmes au prochain passage, comme tout constat disparu.

**Empfehlung: an**

## Was der Schlüssel tut
- **Reichweite** : chaque cause LV dit combien de Schichten déjà prévues, et combien d'heures, tomberont sur ce Los à partir d'aujourd'hui (« betrifft 4 geplante Schichten (32 Std.) vom … bis … »). Une Schicht que plusieurs Lose peuvent recevoir n'est rattachée à aucun, elle est comptée à part. Wochenplan non lu : « nicht gelesen », jamais 0.
- **LV-Wächter (Zwilling)** : un seul constat par cause, au lieu d'un par étage et un de plus pour le total du projet ; l'alarme de consommation y entre.
- Aucun montant, aucun nom de personne.

- **Standardwerte** : Keine einstellbaren Werte; gezählt wird ab heute über alle geladenen Wochen.
- **Lohn/Projekte : manuell, auf Wunsch des Chefs.** Es wird nur gelesen.

Banc : `src/lib/__tests__/lv-reichweite-1222.test.js`.
