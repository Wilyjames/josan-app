# 250300 · fe70f187c5 — UI Termine : ACCEPTÉ (part client)

- Aucun fichier client n'est modifié : le diff depuis f3a86631f4 ne contient que le SQL, le manifeste et le banc pglite.
- Vrai tap en dev, avec un stub en mémoire qui rejoue la règle 250300 (forme du fil sans `demo:`, qui doit commencer par `chat:konv:`, sinon 42501) :
  - `?dev=ma` (Fabian, Verwaltung) à 320, 390 et 1280 : Termin créé, Zusagen → « Zugesagt ✓ », Termin absagen → « abgesagt ». Clé envoyée : `chat:konv:a_verwaltung_fabian-nack` ; 1 zusagen et 1 absagen acceptés.
  - `?demo=ma` (Dorian) à 390 : même parcours, clé `chat:konv:a_einsatzleitung_dorian-hellmann`.
- Le client n'émet jamais `demo:chat:konv:`. Cette forme n'existe que côté serveur ; termine-form-pglite ② la couvre (constante `demo:chat:konv:s_w45_b0_t1`).
- termine-form-pglite + ma-chat-termin-ui : 8/8.
- Le SQL est jugé par C.aud-droits.
