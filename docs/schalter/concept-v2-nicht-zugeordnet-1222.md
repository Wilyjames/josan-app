# concept:v2_nicht_zugeordnet_1222 — V2 · « Nicht zugeordnete Stunden » (concept §5.4, C2-KONZEPT-RESTE P6c)

**Clé** : `read_from["concept:v2_nicht_zugeordnet_1222"] = "an"` — AUS par défaut.

**Profil** : Büro-Profile (Karte ganz unten in der Lage); ein reines Mitarbeiter-Konto sieht sie nie.

**Rückweg** : clé ≠ "an" → l'élément de l'hôte est rendu lui-même, écran identique à hier, rien n'est chargé ni lu. Rien ne reste en base : la carte n'écrit rien.

**Empfehlung: an** — nur Lesen.

## Was die Karte zeigt
- **Schichten ohne sicheres Projekt** : heures prévues (4 dernières semaines et tout l'à-venir) qu'aucun projet ne reçoit, ou que plusieurs projets ou Lose peuvent recevoir ; candidats, ce qui manque, qui lève le doute. La règle est celle de l'app (`einsatzProjektLos`), jamais une seconde.
- **Personen** : nom porté par plusieurs fiches, nom absent des Stammdaten, ou nom seul sans Personalnummer. Un homonyme n'est jamais fusionné.
- **Fahrzeuge** : affectations sans Personalnummer.
- Source non lue : « nicht gelesen », jamais 0. Aucun montant.

- **Standardwerte** : Rückblick 4 Wochen (`RUECKBLICK_WOCHEN`), höchstens 12 Baustellen je Gruppe sichtbar (der Rest wird gezählt).
- **Lohn/Projekte : manuell, auf Wunsch des Chefs.** Die Karte ordnet nichts selbst zu.

Bancs : `src/lib/__tests__/v2-nicht-zugeordnet-1222.test.js`, `src/modules/v2/ansicht/stammqualitaet/__tests__/nicht-zugeordnet-1222.test.jsx`.
