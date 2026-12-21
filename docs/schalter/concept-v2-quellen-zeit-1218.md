# concept:v2_quellen_zeit_1218 — V2 · Quellen und Zeit am Bildschirm (plan 1217, fenêtre V2-RACCORD, R3)

**Clé** : `read_from["concept:v2_quellen_zeit_1218"] = "an"` — AUS par défaut (absente).
Lue par `src/modules/v2/anschluss/quellenZeit.js` (`v2QuellenZeitAn`). Aucune migration, aucune écriture, aucun appel réseau
nouveau (« Neu lesen » réutilise la lecture dédiée existante, `zusatz.js`, qui ne lit que par `sGet`).
Effet seulement si `concept:v2_echte_daten_1217` est AN (le bandeau des sources n'existe qu'avec les données réelles).

**Porte** : `anschluss/QuellenBand.jsx` (le bandeau « Echte Daten · nur lesen » des écrans V2).

**Profil** : jedes Profil mit der Ansicht „plan“; Quellen eines Bereichs ohne Recht (Fuhrpark, Unterkunft, Material, Verwaltung/Personalakte, Anträge) erscheinen als „nicht erlaubt“, ohne Uhrzeit.

**AN, pour chaque source du registre (`anschluss/quellen.js`, 15 sources)** :
- un des 6 états de `zeit/zeitachse.js` `quelleBewerten` (concept ch. 13.3) : gelesen · teilweise · nicht gelesen · veraltet ·
  widerspruch · nicht erlaubt, avec ce qu'on peut en conclure (info-bulle) ;
- « Stand TT.MM. hh:mm » : l'heure à laquelle le relais (`appStand.js`) a reçu la référence actuelle ; jamais lue →
  « Stand nicht gemessen » ;
- « teilweise » : le Wochenplan lu sans la semaine d'avant ou d'après (les jours J−1 / J+1 du calcul) ;
- « veraltet » : seulement avec une durée de validité décidée par le propriétaire métier (LISTE-RESTE-V2-1218 §H) ; aucune
  n'est décidée → l'écran le dit (« Gültigkeitsdauer der Quellen nicht festgelegt ») et n'invente rien ;
- « widerspruch » : aucun détecteur de contradiction n'existe pour ces sources → jamais affirmé ;
- Vorwoche / Folgewoche (S−1 / S+1) : dates et « gelesen / nicht gelesen » ;
- bouton « Neu lesen » : relit tout de suite (sans attendre la limite des 5 min) Fuhrpark, Material, Unterkünfte, Verwaltung
  et Katalog ; le Wochenplan, l'app le relit quand la semaine est ouverte. « letzter Versuch hh:mm ».

L'affichage ne change AUCUN verdict (la règle « une source non lue empêche bereit » reste celle de la lecture).

**Rückweg** : clé absente ou ≠ "an" → le bandeau d'avant, à l'octet (puces « Quelle: gelesen / nicht gelesen »).
L'heure de réception est tenue par le relais quelle que soit cette clé (état interne, rien d'affiché).

**Banc** : `src/modules/v2/anschluss/__tests__/quellen-zeit-1218.test.jsx`.

## Ergänzung K-FICHES (compte 3, 19.12.2026)
**Empfehlung: an** — Liste ALLUMER Nr. 17 (0 Befund); Code schon in Prod.
- **Standardwerte** : Keine einstellbaren Werte: die Clé schaltet nur ein oder aus.
- **Lohn/Projekte : manuell, auf Wunsch des Chefs.**
