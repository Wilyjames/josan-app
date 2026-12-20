# concept:v2_bildschirme_1219

**Profil** : kein Bildschirm — reiner Motor (`src/modules/v2/bildschirme/bildschirme.js`); was später daraus gezeigt wird, läuft über den Rechtefilter der V2 (`src/modules/v2/anschluss/sicht.js`). Geschäftsführung und Disposition: Abläufe je Dossier, Prognose gegen Ist, Inventarvergleich; jedes Büroprofil: seine drei Listen in „Mein digitaler Zwilling“; Mitarbeiter: nichts.

**Clé** : `read_from["concept:v2_bildschirme_1219"]` = "an" (AUS par défaut), client seulement. Lue par `src/modules/v2/bildschirme/schalter.js` (`v2BildschirmeAn`). **Empfehlung: an** (après la pose, par la COORDINATION 1 : sans appelant, l'allumer ne change rien à l'écran ; elle autorise les futurs appelants listés en BESOIN COMPTE 1 du rapport).
**Rückweg** : clé absente ou ≠ "an" → personne n'appelle le moteur ; un seul fichier de `src` l'importe depuis le 20.12 (`ansicht/selbst/katalogVergleich.js`, clé `concept:v2_kataloge_vergleich_1220`, AUS = rien rendu ; liste fermée dans le banc) (banc `src/modules/v2/bildschirme/__tests__/bildschirme-1219.test.js`, « AUS = l'app identique à l'octet »). Aucune donnée, aucun stockage, aucune migration.

**Ce que fait la clé** (lot C2-AUDIT-02-03, rapport `docs/plan-1217/audit/AUDIT-02-03.md`) :
- **concept 2.1 · Entscheidungen & Abläufe** (`ablaeufeNachDossier`) : étapes ouvertes regroupées par dossier ; processus, étapes et décisions comptés séparément ; « verspätet » seulement avec une échéance.
- **concept 2.1 · Mein digitaler Zwilling** (`dreiListen`) : « Meine fälligen Pflichten », « Geteilte Blockaden, die meine Hilfe brauchen », « Weitere sichtbare Fälle » ; trois comptes, aucun total.
- **concept 2.4 · Prognose gegen Ist** (`prognoseGegenIst`) : écart contre le plan relu plus tard ET contre l'exécution documentée, séparément ; dit lequel est disponible.
- **concept 2.5 · limites de la photographie** (`katalogeVergleichen`) : deux inventaires comparés par identifiants ; quote seulement à unité et filtre égaux.

**Valeurs par défaut posées (sources)** :
| Valeur | Défaut | Source |
|---|---|---|
| « verspätet » | échéance (jour de Berlin) < jour de référence ; sans échéance : jamais en retard, compté « ohne Frist » | concept 2.1 (29 sur 30) |
| Jour de référence absent | « nicht gemessen » | PROMPT-COMPTE-2 §2 |
| « fällig » (MZ) | échéance ≤ jour de référence, profil porteur = profil du compte | concept 2.1 (« mes obligations échues ») |
| « braucht meine Hilfe » | bloqué ET mon profil dans `hilfeVon` ET pas mon propre point | concept 2.1 |
| Comparaison Prognose | seulement semaine close ; chaque référence lue à part, jamais additionnées | concept 2.4 ; R55 (écarts jamais additionnés) |
| Quote d'inventaire | même unité ET même filtre ; sinon « keine Abdeckungsquote » ; stand différent signalé | concept 2.5 |

**Signale** : aucun signal créé (moteur sans écran) ; rien à ajouter à `src/modules/signale1216/signalPlan.js`.
**Lohn/Projekte : manuell, auf Wunsch des Chefs** — lecture seule ; rien n'est exécuté ; aucun montant de paie, aucun nom, aucun motif d'absence (entrées par identifiants et profils).
