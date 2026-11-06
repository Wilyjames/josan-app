# DISPOTEAM-AUDIO — Sprachnachrichten (composants isolés)

Branche `coord/dispoteam-audio`, depuis `origin/coord/dispoteam-alle` (c817a8a2d). Branchement dans le panneau : lot dispoteam-alle.

| date | état |
|---|---|
| 06.11.2026 | livré : `src/modules/dispoteam/audio/` — vertrag.js (contrat `art:"audio"`, `audioNachricht`, validation), aufnahme.js + AudioAufnahme.jsx (clic, durée, niveau, Abbrechen / Anhören / Senden, arrêt 2:00, webm/opus → mp4 → « nicht möglich », micro refusé expliqué, pistes arrêtées à l'envoi / annulation / démontage), audioSpeichern.js (prepFile/saveFile, 3 Mo, forme d'onde decodeAudioData + repli), wiedergabe.js + AudioBlase.jsx (une lecture à la fois, onde cliquable + flèches, 1× / 1,5× / 2×, lädt / nicht verfügbar), audioStil.js (jetons seulement). Banc `audio/__tests__/dispoteam-audio.test.jsx` 15/15, mutants 10/10. Captures 1440/390 clair/sombre dans `LAUF-4/dispoteam-audio/`. Portes liens 0, refus-motif-leer 0, build 0. |
