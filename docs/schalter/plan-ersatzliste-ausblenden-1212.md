# plan:ersatzliste_ausblenden_1212

- **Ordre** : propriétaire, 12.12.2026 — « cet écran n'est pas nécessaire, je ne veux pas le voir ».
- **Effet AN** : la carte « Ersatz in dieser Woche » (src/modules/einsatzsteuerung/components/ErsatzListe.jsx, QCM PK.1) n'est plus rendue au plan. Rien d'autre ne change : les colonnes gemeldet/abgerechnet du plan, le LN et la paie lisent toujours les mêmes données.
- **AUS** : l'écran d'avant à l'octet (banc ersatzliste-ausblenden-1212.test.jsx).
- **Retour** : remettre la clé à « aus ».
