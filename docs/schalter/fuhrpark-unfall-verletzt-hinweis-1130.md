# `fuhrpark:unfall_verletzt_hinweis_1130` — un Unfall de véhicule renvoie le blessé au Verbandbuch

**Lot** audit L6 (30.11.2026) · branche `m3/lot-l6` · client seul, **aucune migration**.
**État livré** ÉTEINT (clé absente).

| | AUS | AN |
|---|---|---|
| `SchadenMelden.jsx` (carte MEIN FAHRZEUG du MA), art « Unfall » | l'écran d'hier | une note : « Wurde jemand verletzt? Bitte zusätzlich unter „Problem melden“ → „Arbeitsunfall / Verletzung“ melden … » (ou, sans `ma:arbeitsunfall`, « … sofort die Verwaltung anrufen ») ; la confirmation la répète |

Rien de médical n'entre dans la Schadenmeldung (elle se lit au Fuhrpark) : la blessure se déclare par la voie du
Verbandbuch (`lesen.verbandbuch`). **Banc** : `src/__tests__/audit-l6/l6-unfall-verletzt-und-stand.test.js`.

**Profil** : Sichtbar für: nur Mitarbeiter — in der Mitarbeiter-App; Büro-Profile sehen es nur in der geliehenen Ansicht „als Mitarbeiter“ (Nur-Ansicht). Beleg: `src/legacy/App.jsx:3292` (`screen==="ma"`), `src/legacy/App.jsx:3275` (`viewAsMa`), `src/legacy/App.jsx:20045` (`ProfilMaquette`).
