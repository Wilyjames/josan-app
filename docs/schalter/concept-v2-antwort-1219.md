# concept:v2_antwort_1219

**Profil** : kein Bildschirm — reiner Motor (Disposition, Einsatzleitung, Bauleitung lesen ihn später über die V2-Bildschirme, die ihn rufen). Namen der Mitarbeiter: jedes Büroprofil (Regel des Chefs vom 18.12) ; ein Mitarbeiterkonto sieht nur sich selbst.

**Clé** : `read_from["concept:v2_antwort_1219"]` = "an" (AUS par défaut), client seulement.
**Empfehlung: an** (ordre du Chef du 18.12, 21:20 : tout est eingestellt ; moteur pur, calcul sur copie, rien n'est écrit ; la COORDINATION 1 l'allume après la pose).

**Rückweg** : clé absente ou ≠ "an" → `antwortPruefen` (`src/modules/v2/personal/antwortTor.js`) rend `null` ; aucun écran n'importe `antwortTor.js` ni `antwortWirkung.js` (banc `src/modules/v2/personal/__tests__/antwort-wirkung-1219.test.js`), l'app est identique à l'octet. `personalPruefen` (aktiviert) rend exactement la même sortie (même banc). Aucune donnée, aucun stockage, aucune migration.

**Ce que fait la clé** (audit C2-AUDIT-07, concept V2 7.4 5e point et 7.6 « seconde simulation explicitement conditionnelle ») :
- pour chaque personne SANS RÉPONSE (candidate admissible, « Verfügbarkeit nicht erklärt » ou renfort simulé non confirmé), deux calculs sur copie : **Zusage** (les jours deviennent déclarés) et **Absage** (les jours deviennent « nein » ; un renfort simulé disparaît) ;
- pour chacun : Std. prêtes sur Std. demandées (comparées à l'état lu), postes manquants, engagements dont le verdict change ;
- la personne n'est jamais comptée « sûre » tant qu'elle n'a pas répondu (le moteur la garde « zu bestätigen »).
Absences : aucun motif lu ni écrit. Textes allemands, « Std. », jamais « h ».

**Valeurs par défaut posées (eingestellt)** :
| Valeur | Défaut | Source |
|---|---|---|
| Personnes calculées par demande | 6 (12 calculs), les autres « Nicht gerechnet », nommées | même borne que les paires d'options de `concept:v2_faisable_1219` (`STANDARD.paareBis` = 6, `szenario/anfrage.js`) ; mesure F13 : p95 réaliste 229 ms par calcul → ≈ 2,8 s au plus |
| Ordre des personnes | la plus sollicitée d'abord (nombre de postes où elle est candidate sans réponse), puis l'identifiant | concept 7.2 ⑥ « commencer par ce qui a le moins d'alternatives » |
| Repos, borne de recherche | ceux de l'entrée (`RUHE_STANDARD` 660 Min., `GRENZE_KNOTEN` 200 000) | `v2/personal/motor.js`, inchangés |

**Signal** (proposé à la COORDINATION 1, `signalPlan.js` n'est pas touché) : aucun nouveau type ; l'effet complète le signal existant de la demande de disponibilité (le texte « Bei Zusage / Bei Absage » peut accompagner la relance).

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Rien ici ne touche la paie ni un projet.
