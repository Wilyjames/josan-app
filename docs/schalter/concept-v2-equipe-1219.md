# concept:v2_equipe_1219

**Profil** : kein Bildschirm — reiner Motor, von keinem Profil direkt sichtbar (nur über die V2-Bildschirme, die ihn rufen). Namen der Mitarbeiter: jedes Büroprofil (Regel des Chefs vom 18.12) ; mit eingeschränkten Rechten nur die freigegebenen Baustellen.

**Clé** : `read_from["concept:v2_equipe_1219"]` = "an" (AUS par défaut), client seulement.
**Rückweg** : clé absente ou ≠ "an" → `teamPruefen` (`src/modules/v2/personal/equipe.js`) et `aenderungBeziffern` / `annahmenAB` (`src/modules/v2/szenario/equipe.js`) rendent `null` ; aucun écran n'importe ces fichiers, l'app est identique à l'octet. Aucune donnée, aucun stockage, aucune migration.

**Empfehlung: an** (ordre du Chef du 18.12, 21:20 : tout est eingestellt, la COORDINATION 1 l'allume après la pose).

**Ce que fait la clé** (lot C2-EQUIPE, compte 2 ; concept V2 7.6 et 7.7) — AJOUT SEULEMENT, le moteur `v2/personal` (aktiviert) rend exactement la même sortie (banc « même sortie qu'avant ») :
- 7.6 — sortie complète de chaque contrôle : postes demandés, tenus au plan, ouverts, gemeinsam besetzbar, confirmations manquantes, sans solution, blocs touchés, équipes complètes, Std. prêtes ; une affectation proposée reste « vorgeschlagen », jamais écrite ;
- 7.6 — preuve lisible du manque (groupe de postes simultanés avec moins de personnes distinctes admissibles que de postes), borne prouvée sur le manque, raison de l'arrêt ; un arrêt sans témoin ne prouve aucune impossibilité ;
- 7.6 — droits restreints : seulement les Baustellen autorisées, les textes qui nommeraient un autre site sont neutres ;
- 7.7 — variante sans solution : la modification proposée (renfort fictif ou autre date) est rejouée sur copie et chiffrée en Std. ; A/B : les hypothèses modifiées et l'effet sur les engagements protégés sont listés.
Absences : seulement « abwesend » / « nicht einsetzbar », jamais un motif.

**Valeurs par défaut posées (eingestellt)** :
| Valeur | Défaut | Source |
|---|---|---|
| Repos entre deux Schichten | 660 Min. (11 Std.) | `RUHE_STANDARD` de `v2/personal/motor.js` = `ARBZG_MINUTEN.ruhe` de la maison |
| Borne de la recherche | 200 000 Schritte | `GRENZE_KNOTEN` de `v2/personal/motor.js` |
| Rechte | alle Baustellen (Büroprofil) | Regel des Chefs vom 18.12 (Namen für jedes Büroprofil sichtbar) ; `erlaubteBaustellen` nur bei eingeschränkten Rechten |
| Renfort fictif (7.7) | 1 Person je fehlende Funktion, Nachweis gültig, Zusage fehlt (« zu bestätigen ») | concept 7.7 « obtenir un renfort pour lundi » ; `mitVerstaerkung` de `v2/personal/fragen.js` |
| Andere Termine (7.7) | die möglichen Termine der getesteten Spalten, der nächste zuerst | concept 7.7 « négocier un autre créneau » |

**Signal** (proposé à la COORDINATION 1, `signalPlan.js` n'est pas touché) : `team_posten_ohne_loesung` « Posten ohne Lösung » → `einsatzleiter`, `sofort`, à la détection puis 2 Werktage vor der Schicht si toujours ouvert (même rythme que `schicht_ohne_ersatz`, signalPlan.js « Bei der Ablehnung; wieder 2 Werktage vor der Schicht »).

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Rien ici ne touche la paie ; un nouveau chantier reste une simulation sur copie, aucun projet, Auftrag ou Angebot n'est créé.
