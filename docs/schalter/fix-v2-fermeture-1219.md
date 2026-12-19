# fix:v2_fermeture_1219 — V2 · Fermeture des orphelines A46, A48, A49, A50 : Preis, Präferenzen, « zu prüfen », gemeinsame Prüfung (19.12)

**Clé** : `read_from["fix:v2_fermeture_1219"] = "an"` — AUS par défaut (absente), client seulement. **Empfehlung: an** (aucun chiffre inventé, quatre états du concept 1.2).
Lue par les écrans via `src/modules/v2/ansicht/fermeture.js` (`fermetureAn`, même lecteur que les clés d'écran) et, dans les moteurs purs,
dans la carte passée par l'appelant (`readFrom` / `kontext.readFrom`). Aucune migration.

**Profil** : wer die Lage, den Vergleich der Varianten oder die Auswahl sieht (Geschäftsführung, Disposition, Einsatzleitung). Kein Lohn, keine Projekte.

**Ce que fait la clé** :

| Orpheline | Fichier | Avant (AUS) | Après (AN) |
|---|---|---|---|
| A49 (concept 1.2, quatre états) | `ansicht/lage/gruppen4.js`, `modell.js` `einsatzListe`, `V2LageVoll.jsx`, `karte/modell.js` | trois groupes : blockiert · fragil (= à confirmer) · bereit | quatre groupes : blockiert · zu prüfen (à confirmer) · fragil (prêt avec points isolés `einzelpunkte`) · bereit ; sans aucune mesure des points isolés, « fragil » dit « nicht gemessen » |
| A50 (concept 2.3b) | `zeit/lage.js` `deckungUndMachbarkeit` | « gemeinsame Besetzung noch offen » dès que le résultat commun manque | dit seulement si le contrôle commun n'a pas tourné (`paar === false`) ; s'il a tourné sans résultat lu : « Ergebnis der gemeinsamen Prüfung nicht gelesen » ; inconnu : « gemeinsame Prüfung nicht gelesen » |
| A46 (prix, grave n° 7) | `ansicht/vergleich.js`, `V2Vergleich.jsx`, `ansicht/choix/choixWelt.js` | montants d'exemple et « nicht gemessen » | « Preis: nicht gelesen » pour chaque poste et le total : aucune source de prix n'est lue dans l'app |
| A48 (préférences n° 9) | `modell/ressourcen.js` `praeferenzen` | absentes, sans mention | `nichtGelesen` : Fahrzeug, Material, Projekt, Büro = « nicht gelesen » ; jamais devinées, jamais utilisées pour classer (`PRAEFERENZ_REIHE` inchangée) |

**Valeurs par défaut posées** : aucune valeur à régler ; source : `docs/plan-1217/audit/AUDIT-FINAL-V2.md` (section « Fermeture », lignes 95, 132, 184 ;
orphelines A46/A48/A49/A50 distribuées par la coordination) et le libellé déjà en prod `ansicht/libellen/modell.js` `machbarkeitLibell`.

**Rückweg** : clé absente ou ≠ "an" (« aus », « AN », « true », vide) → l'app est identique, à l'octet : trois groupes, mêmes phrases, mêmes
montants. En base : rien n'est écrit — après l'arrêt de la clé, rien ne reste.

**Banc** : `src/modules/v2/ansicht/__tests__/fermeture-1219.test.jsx` (UTC + Europe/Berlin).

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Aucun calcul de paie lu ni modifié ; la préférence « Projekt » est seulement dite « nicht gelesen ».
