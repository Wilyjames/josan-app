# concept:v2_arbeit_1219

**Profil** : kein Bildschirm — reiner Motor für alle 15 Büro-Profile (Geschäftsführung, Teamleiter, Administrator, Einsatzleitung, Statistiker, Kraftstoff, Fuhrpark, Verwaltung, Lohnbuchhaltung, Materialwirtschaft, LN-Management, Projektmanager, Unterkunft, Fahrgemeinschaft, Qualitätsmanagement); sichtbar nur über die V2-Bildschirme, die ihn rufen.

**Empfehlung: an** (nach der Pose durch die COORDINATION 1).

**Clé** : `read_from["concept:v2_arbeit_1219"]` = "an" (AUS par défaut), client seulement.
**Rückweg** : clé absente ou ≠ "an" → les entrées `profil` et `alle` de `src/modules/v2/arbeit/index.js` rendent `null` ;
aucun fichier de l'app n'importe ce module (banc `schalter-reinheit.test.js`), l'app est identique à l'octet.
Aucune donnée écrite, aucun stockage, aucune migration, aucune permission créée (`rechteZusaetzlich` = []).

**Ce que fait la clé** : concept §11 (tableau des quinze profils) et §11.1 — pour chaque profil du bureau, la question du
jumeau, la première action ou preuve à produire, et le résultat suivi, avec leurs unités (« Std. », km, €, %, Tage, Anzahl).
« gelesen » reste séparé de « erledigt » ; seul le profil ou son suppléant habilité atteste (moteur `aufgabeStand` du
lot scénario, §11.1). Les §11.2 (jumeau du bureau, quatre listes) et §11.3 (passation, retour) restent dans
`src/modules/v2/szenario/profile.js` (clé `concept:v2_szenario_1216`), non refaits ici.

**Valeurs par défaut (eingestellt)** :
- Les 15 lignes (Frage, erste Aktion, verfolgtes Ergebnis) : texte du concept §11, tableau, `docs/v2-1216/concept/JOSAN-Jumeau-numerique-V2.md`.
- Ids et noms des profils : `DROLE_LABEL` de `src/lib/roles.js` (vérifié par banc, lu en texte).
- Aucun seuil ni délai : le tableau du concept n'en fixe aucun ; rien n'est inventé. Faits non lus → « nicht gelesen » ;
  grandeur absente → « nicht gemessen », jamais 0.
- Aucun signal créé : aucune entrée à ajouter dans `signalPlan.js`.

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Lohnbuchhaltung : Bearbeitungsstand seulement, aucun montant.
Projektmanager : aucune automatisation (`automatisch: false`). Verwaltung : motif privé masqué (aucun motif lu).
Jamais de montant de paie, de motif d'absence ni de ville : seuls les champs déclarés sortent (banc par profil).

**Bancs** : `src/modules/v2/arbeit/__tests__/profil-<id>.test.js` (un par profil, 15) + `schalter-reinheit.test.js`.
